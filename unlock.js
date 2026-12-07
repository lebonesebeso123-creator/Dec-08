/* Password screen. The photos, song and messages live in vault/ scrambled with the
   password (see build.js). Typing the right password unscrambles them in the browser;
   the password itself is not stored anywhere on the site. */
(() => {
  const $ = (s) => document.querySelector(s);
  document.body.classList.add("locked");
  const lock = $("#lock"), pw = $("#pw"), msg = $("#lock-msg"), btn = $("#lock-form .btn"), music = $("#music");
  const fine = matchMedia("(pointer: fine)").matches;
  if (fine) setTimeout(() => pw.focus(), 1200);

  const fetched = {}; // downloads already started, so nothing is fetched twice
  const getBytes = (url) => fetched[url] || (fetched[url] = (async () => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Could not load ${url}`);
    return new Uint8Array(await r.arrayBuffer());
  })().catch((e) => { delete fetched[url]; throw e; }));
  const lockInfo = fetch("vault/lock.json").then((r) => r.json());
  const content = getBytes("vault/content.bin");
  lockInfo.catch(() => {}); content.catch(() => {});
  /* Until her birthday the password box is replaced by a countdown.
     Add #preview to the link (or open it on this computer) to get in early. */
  const early = /preview/.test(location.hash) || ["localhost", "127.0.0.1"].includes(location.hostname);
  const form = $("#lock-form"), wait = $("#lock-wait"), sub = $("#lock-sub");
  lockInfo.then((info) => {
    const opens = new Date(info.opensAt || "");
    if (early || isNaN(opens) || Date.now() >= opens) return;
    form.hidden = true; wait.hidden = false;
    sub.textContent = `Your surprise opens on ${opens.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;
    const el = { d: $("#w-d"), h: $("#w-h"), m: $("#w-m"), s: $("#w-s") };
    const pad = (n) => String(n).padStart(2, "0");
    (function tick() {
      const left = Math.max(0, Math.floor((opens - Date.now()) / 1000));
      if (left === 0) {
        wait.hidden = true; form.hidden = false;
        sub.textContent = "It's your day. Enter the password to open your surprise";
        if (fine) pw.focus();
        return;
      }
      el.d.textContent = pad(Math.floor(left / 86400));
      el.h.textContent = pad(Math.floor((left % 86400) / 3600));
      el.m.textContent = pad(Math.floor((left % 3600) / 60));
      el.s.textContent = pad(left % 60);
      setTimeout(tick, 1000);
    })();
  }).catch(() => {});

  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const open = (key, bytes) => crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, key, bytes.subarray(12));
  // A silent clip played during the tap, so the browser lets the song start once it's unscrambled
  const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

  let tries = 0, busy = false, opened = false;
  function wrong(hint) {
    tries++;
    msg.textContent = tries > 1 ? (hint || "Hint: it's what I call you") : "Not quite, try again, my love";
    lock.classList.remove("shake"); void lock.offsetWidth; lock.classList.add("shake");
    pw.value = "";
    if (fine) pw.focus();
  }

  $("#lock-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy || opened) return;
    if (!window.crypto || !crypto.subtle) { msg.textContent = "Please open the https:// link to see your surprise"; return; }
    busy = true;
    if (!music.src) { music.src = SILENT; music.play().catch(() => {}); }
    const label = btn.textContent;
    btn.textContent = "Opening…"; btn.disabled = true;
    try {
      const info = await lockInfo;
      const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw.value.trim().toLowerCase()), "PBKDF2", false, ["deriveKey"]);
      const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(info.salt), iterations: info.iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      const sealed = await content;
      let C;
      try { C = JSON.parse(new TextDecoder().decode(await open(key, sealed))); }
      catch { wrong(info.hint); return; }

      const urls = {}, types = C.assets || {};
      // Photos and the song open now; videos are big, so each one opens only when it's about to play
      await Promise.all(Object.entries(types).filter(([, type]) => !type.startsWith("video/")).map(async ([name, type]) => {
        urls[name] = URL.createObjectURL(new Blob([await open(key, await getBytes(name))], { type }));
        delete fetched[name]; // the unlocked copy is all that's needed now
      }));
      window.vaultFetch = (name) => getBytes(name).catch(() => {});
      window.vaultOpen = async (name) => {
        const url = URL.createObjectURL(new Blob([await open(key, await getBytes(name))], { type: types[name] }));
        delete fetched[name];
        return url;
      };
      const swap = (v) => typeof v === "string" ? (urls[v] || v)
        : Array.isArray(v) ? v.map(swap)
        : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)]))
        : v;
      C = swap(C);
      delete C.assets;

      opened = true;
      music.pause(); music.removeAttribute("src");
      pw.blur();
      window.startBirthday(C);
    } catch (err) {
      console.error(err);
      msg.textContent = "Something went wrong opening it. Please refresh and try again.";
    } finally {
      busy = false; btn.textContent = label; btn.disabled = false;
    }
  });
})();
