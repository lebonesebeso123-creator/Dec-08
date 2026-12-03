// Locks the private content of the site with the password.
//
//   node build.js
//
// Reads private/config.js, private/photos and private/music (never uploaded: see .gitignore)
// and writes scrambled copies to vault/. Only someone who types the password on the site
// can unscramble them. Run it again after changing anything in private/.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { webcrypto: crypto } = require("crypto");

const ROOT = __dirname;
const PRIVATE = path.join(ROOT, "private");
const VAULT = path.join(ROOT, "vault");
const ITERATIONS = 600000;
const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm" };

(async () => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(PRIVATE, "config.js"), "utf8"), sandbox);
  const config = sandbox.window.BIRTHDAY;
  const password = String(config.password || "").trim().toLowerCase();
  if (!password) throw new Error("Set a password in private/config.js");
  const hint = config.passwordHint || "";
  delete config.password;
  delete config.passwordHint;

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const seal = async (bytes) => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
    const out = new Uint8Array(12 + ct.length);
    out.set(iv); out.set(ct, 12);
    return out;
  };
  const randomName = () => Buffer.from(crypto.getRandomValues(new Uint8Array(8))).toString("hex") + ".bin";

  fs.rmSync(VAULT, { recursive: true, force: true });
  fs.mkdirSync(VAULT);

  // Every string in the config that names a file in private/ is replaced by a scrambled copy.
  const assets = {};
  const done = new Map();
  async function walk(v) {
    if (typeof v === "string") {
      const file = path.join(PRIVATE, v);
      if (!v || !fs.existsSync(file) || !fs.statSync(file).isFile()) return v;
      if (!done.has(v)) {
        const name = "vault/" + randomName();
        fs.writeFileSync(path.join(ROOT, name), await seal(fs.readFileSync(file)));
        assets[name] = MIME[path.extname(v).toLowerCase()] || "application/octet-stream";
        done.set(v, name);
      }
      return done.get(v);
    }
    if (Array.isArray(v)) { const a = []; for (const x of v) a.push(await walk(x)); return a; }
    if (v && typeof v === "object") { const o = {}; for (const k of Object.keys(v)) o[k] = await walk(v[k]); return o; }
    return v;
  }
  const locked = await walk(config);
  locked.assets = assets;

  fs.writeFileSync(path.join(VAULT, "content.bin"), await seal(new TextEncoder().encode(JSON.stringify(locked))));
  fs.writeFileSync(path.join(VAULT, "lock.json"), JSON.stringify({ salt: Buffer.from(salt).toString("base64"), iterations: ITERATIONS, hint, opensAt: config.birthday || "" }, null, 2) + "\n");
  console.log(`Locked ${Object.keys(assets).length} files into vault/.`);
})().catch((e) => { console.error(e.message); process.exit(1); });
