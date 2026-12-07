(() => {
  const $= (s, r = document) => r.querySelector(s);
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GOLDS = ["#f3dfaf", "#d8b36a", "#b98a3e", "#fff4d6", "#e9a8b9", "#f4d3da", "#c98a9b", "#fbf4ec"];

  /* =================== CONFETTI (foreground) =================== */
  const canvas = $("#fx");
  const ctx = canvas.getContext("2d");
  let W, H, DPR;
  const parts = [];
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    bokehCanvas.width = W; bokehCanvas.height = H;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.3);
    c.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s, 0, -s * 0.45);
    c.bezierCurveTo(s * 0.5, -s, s, -s * 0.4, 0, s * 0.3);
    c.fill();
  }
  function addPart(x, y, vx, vy, o = {}) {
    parts.push({
      x, y, vx, vy,
      g: o.g ?? 0.14,
      size: o.size ?? rand(5, 10),
      color: o.color ?? pick(GOLDS),
      shape: o.shape ?? pick(["ribbon", "ribbon", "ribbon", "dot", "heart"]),
      rot: rand(0, Math.PI * 2), vr: rand(-0.15, 0.15),
      tilt: rand(0, Math.PI * 2), vt: rand(0.05, 0.14),
      life: o.life ?? rand(160, 240), age: 0,
    });
  }
  function burst(x, y, n = 120, power = 9) {
    if (reduceMotion) n = Math.round(n / 4);
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(power * 0.25, power);
      addPart(x, y, Math.cos(a) * sp, Math.sin(a) * sp - power * 0.35);
    }
    run();
  }
  function cannons() {
    const n = reduceMotion ? 20 : 80;
    for (let i = 0; i < n; i++) {
      addPart(0, H, rand(5, 14), rand(-17, -9));
      addPart(W, H, -rand(5, 14), rand(-17, -9));
    }
    run();
  }
  function rain(ms = 3500) {
    if (reduceMotion) return;
    const end = performance.now() + ms;
    (function drop() {
      for (let i = 0; i < 3; i++) addPart(rand(0, W), -20, rand(-0.6, 0.6), rand(1, 2.5), { g: 0.04, life: 480 });
      run();
      if (performance.now() < end) requestAnimationFrame(drop);
    })();
  }
  function petals(ms = 4000) {
    if (reduceMotion) return;
    const end = performance.now() + ms;
    const pinks = ["#f7b8cb", "#ffd3e0", "#f3a6bd", "#fff1f5", "#e48aa6", "#f3dfaf"];
    (function drop() {
      if (Math.random() < 0.55) addPart(rand(-20, W + 20), rand(-60, -10), rand(-0.9, 0.9), rand(0.3, 1.8), { g: rand(0.008, 0.03), life: 700, shape: "petal", size: rand(8, 13), color: pick(pinks) });
      run();
      if (performance.now() < end) requestAnimationFrame(drop);
    })();
  }
  function heartsBurst(x, y, n = 24) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(1.5, 6);
      addPart(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 2.5, { shape: "heart", size: rand(8, 14), color: pick(["#e9a8b9", "#f4d3da", "#f3dfaf", "#d8b36a"]) });
    }
    run();
  }
  let running = false;
  function run() { if (!running) { running = true; requestAnimationFrame(tick); } }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += p.g; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.tilt) * 0.4; p.y += p.vy; p.rot += p.vr; p.tilt += p.vt; p.age++;
      if (p.age > p.life || p.y > H + 40) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, (p.life - p.age) / 50);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "ribbon") { ctx.scale(1, Math.cos(p.tilt)); ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3); }
      else if (p.shape === "dot") { ctx.beginPath(); ctx.arc(0, 0, p.size / 3.2, 0, Math.PI * 2); ctx.fill(); }
      else if (p.shape === "petal") { ctx.scale(1, 0.6 + Math.cos(p.tilt) * 0.4); ctx.beginPath(); ctx.ellipse(0, 0, p.size * 0.55, p.size * 0.32, 0, 0, Math.PI * 2); ctx.fill(); }
      else heartPath(ctx, p.size);
      ctx.restore();
    }
    if (parts.length) requestAnimationFrame(tick); else { running = false; ctx.clearRect(0, 0, W, H); }
  }

  /* =================== BOKEH (background gold lights) =================== */
  const bokehCanvas = $("#bokeh");
  const bctx = bokehCanvas.getContext("2d");
  resize();
  addEventListener("resize", resize);
  function sprite(rgb) {
    const s = document.createElement("canvas"); s.width = s.height = 64;
    const c = s.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.25, `rgba(${rgb},.55)`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    return s;
  }
  const sprites = [sprite("243,214,150"), sprite("255,236,200"), sprite("233,168,185")];
  const motes = Array.from({ length: innerWidth < 600 ? 34 : 60 }, () => ({
    x: rand(0, innerWidth), y: rand(0, innerHeight),
    r: Math.random() < 0.15 ? rand(18, 40) : rand(2, 7),
    vy: rand(0.08, 0.35), vx: rand(-0.12, 0.12),
    ph: rand(0, Math.PI * 2), sp: rand(0.005, 0.02),
    s: pick(sprites), a: rand(0.25, 0.8),
  }));
  let lastBokeh = 0;
  const bokehHidden = () => {
    if (document.hidden) return true;
    const st = document.getElementById("walk-stage");
    if (!st) return false;
    const r = st.getBoundingClientRect();
    return r.top <= 0 && r.bottom >= innerHeight;
  };
  (function drawBokeh(now = 0) {
    if (!reduceMotion) requestAnimationFrame(drawBokeh);
    if (now - lastBokeh < 32 || bokehHidden()) return;
    const k = lastBokeh ? Math.min(3, (now - lastBokeh) / 16.7) : 1; // keep the same speed at the lower frame rate
    lastBokeh = now;
    bctx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y -= m.vy * k; m.x += m.vx * k; m.ph += m.sp * k;
      if (m.y < -50) { m.y = H + 50; m.x = rand(0, W); }
      if (m.x < -50) m.x = W + 50; if (m.x > W + 50) m.x = -50;
      const tw = (Math.sin(m.ph) + 1) / 2;
      bctx.globalAlpha = m.a * (m.r > 15 ? 0.18 : 0.35 + tw * 0.65);
      const d = m.r * 2;
      bctx.drawImage(m.s, m.x - m.r, m.y - m.r, d, d);
    }
  })();

  /* =================== SPARKLE TRAIL =================== */
  let lastSpark = 0;
  addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (reduceMotion || now - lastSpark < 40) return;
    lastSpark = now;
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
    s.style.setProperty("--dx", rand(-24, 24) + "px");
    s.style.setProperty("--dy", rand(10, 44) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }, { passive: true });

  /* =================== SCROLL PROGRESS + TIMELINE LINE =================== */
  const progress = $("#progress"), tlFill = $("#tl-fill"), tlEl = $("#timeline");
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const r = tlEl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / r.height));
    tlFill.style.transform = `scaleY(${p})`;
  }
  let scrollQueued = false;
  addEventListener("scroll", () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; onScroll(); });
  }, { passive: true });

  /* Everything below needs her content, which unlock.js unscrambles after the password */
  window.startBirthday = (C) => {
  /* =================== MUSIC =================== */
  const music = $("#music");
  const musicBtn = $("#music-btn");

  /* Built-in music box: a soft "Happy Birthday to You" (public domain melody),
     synthesised live with Web Audio, so no audio file is needed. */
  const MusicBox = (() => {
    const F = { F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
                C3: 130.81, F3: 174.61, G3: 196 };
    const melody = [
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
      ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
      ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
      ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
    ];
    const bass = [[1, "C3"], [4, "G3"], [7, "G3"], [10, "C3"], [13, "C3"], [16, "F3"], [19, "C3"], [21, "G3"], [22, "C3"]];
    const BEAT = 0.62, REST = 2.5;
    let ac = null, out = null, timer = null, on = false;
    function tone(t, freq, len, vol) {
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
      o1.type = "sine"; o1.frequency.value = freq;
      o2.type = "sine"; o2.frequency.value = freq * 3;
      g2.gain.value = 0.12;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + len + 1.4);
      o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(out);
      o1.start(t); o2.start(t); o1.stop(t + len + 1.5); o2.stop(t + len + 1.5);
    }
    function playOnce(start) {
      let t = start, beats = 0;
      melody.forEach(([n, b]) => { tone(t, F[n], b * BEAT, 0.16); t += b * BEAT; beats += b; });
      bass.forEach(([beat, n]) => tone(start + (beat - 1) * BEAT, F[n], 2 * BEAT, 0.07));
      return beats * BEAT + REST;
    }
    function loop() {
      if (!on) return;
      const len = playOnce(ac.currentTime + 0.1);
      timer = setTimeout(loop, len * 1000);
    }
    return {
      start() {
        if (on) return;
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        ac.resume();
        out = ac.createGain(); out.gain.value = 0.9;
        const delay = ac.createDelay(), fb = ac.createGain();
        delay.delayTime.value = 0.28; fb.gain.value = 0.22;
        out.connect(ac.destination); out.connect(delay); delay.connect(fb); fb.connect(delay); fb.connect(ac.destination);
        on = true; loop();
      },
      stop() {
        on = false; clearTimeout(timer);
        if (out) { out.gain.setTargetAtTime(0, ac.currentTime, 0.08); out = null; }
      },
      get playing() { return on; },
    };
  })();

  let useFile = !!C.music;
  let useBox = !useFile && C.musicBox !== false;
  if (useFile) music.src = C.music;
  if (useFile || useBox) musicBtn.hidden = false;
  function isPlaying() { return useFile ? !music.paused : MusicBox.playing; }
  function setMusic(on) {
    if (useFile) {
      if (on) music.play().then(() => musicBtn.classList.add("playing")).catch(() => {});
      else { music.pause(); musicBtn.classList.remove("playing"); }
    } else if (useBox) {
      try { on ? MusicBox.start() : MusicBox.stop(); } catch { return; }
      musicBtn.classList.toggle("playing", on);
    }
  }
  musicBtn.addEventListener("click", () => setMusic(!isPlaying()));
  let wantMusic = false;
  musicBtn.addEventListener("click", () => { wantMusic = isPlaying(); });
  // If the song file can't be loaded, quietly switch to the built-in music box
  music.addEventListener("error", () => {
    if (!useFile) return;
    const wasWanted = wantMusic || musicBtn.classList.contains("playing");
    useFile = false; useBox = C.musicBox !== false;
    musicBtn.classList.remove("playing");
    if (useBox && wasWanted) setMusic(true);
  });
  // Pause while she's in another app/tab, resume when she comes back
  document.addEventListener("visibilitychange", () => {
    if (!wantMusic) return;
    setMusic(!document.hidden);
  });

  /* =================== TEXT SETUP =================== */
  const nick = C.nickname || C.herName || "my love";
  const initial = (nick[0] || "♡").toUpperCase();
  $("#lock-seal").textContent = initial;
  $("#seal-letter").textContent = initial;
  $("#monogram").textContent = initial;
  $("#footer-text").textContent = `Made with all my love, for ${nick}`;
  document.title = `Happy Birthday, ${C.herName || nick}`;

  const line1 = $("#hb-line1");
  line1.innerHTML = "";
  "Happy Birthday".split(" ").forEach((word, i) => {
    const w = document.createElement("span");
    w.className = "w"; w.textContent = word; w.style.setProperty("--i", i);
    line1.append(w, " ");
  });
  $("#hb-name").textContent = C.herName || "My Love";
  $("#subtitle").textContent = C.subtitle || "";
  $("#hero-msg").textContent = C.heroMessage || "";

  const target = new Date(C.birthday || "2026-12-08T00:00:00");
  if (!isNaN(target)) $("#hero-date").textContent = target.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  if (C.heroPhoto) {
    const hi = $("#hero-img");
    hi.onload = () => { $("#hero-frame").hidden = false; };
    hi.src = C.heroPhoto;
    hi.alt = C.herName || "";
  }
  // Gentle tilt of the hero portrait with the pointer
  const frame = $("#hero-frame");
  frame.addEventListener("animationend", () => frame.classList.add("settled"));
  $("#hero").addEventListener("pointermove", (e) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const rx = (e.clientY / innerHeight - 0.5) * -8, ry = (e.clientX / innerWidth - 0.5) * 10;
    frame.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });

  /* =================== INTRO: UNLOCKED =================== */
  const intro = $("#intro"), lock = $("#lock");
  setMusic(true);
  wantMusic = true;
  lock.classList.add("gone");
  setTimeout(bloomGarden, 450);

  /* =================== INTRO: FLOWER GARDEN =================== */
  const NS = "http://www.w3.org/2000/svg";
  // Shared gradients for every flower
  const defs = document.createElementNS(NS, "svg");
  defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.style.position = "absolute";
  const grad = (id, stops) => `<radialGradient id="${id}" cx=".5" cy="1" r="1.05">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</radialGradient>`;
  defs.innerHTML = `<defs>
    ${grad("g-sakura", [[0, "#f27aa0"], [.35, "#ffc9d9"], [1, "#fff4f7"]])}
    ${grad("g-daisy", [[0, "#d9c9bd"], [.4, "#fbf6f1"], [1, "#ffffff"]])}
    ${grad("g-peony", [[0, "#d9668b"], [.5, "#f6b3c6"], [1, "#ffe6ed"]])}
    ${grad("g-peony2", [[0, "#a8305a"], [.6, "#e7839f"], [1, "#f9c8d5"]])}
    ${grad("g-rose", [[0, "#5e0f26"], [.55, "#a3254a"], [1, "#d9587c"]])}
    ${grad("g-rose2", [[0, "#470a1c"], [.6, "#8a1c3c"], [1, "#c13d63"]])}
    ${grad("g-dahlia", [[0, "#8f2a5c"], [.5, "#e07aa5"], [1, "#ffd0e1"]])}
    ${grad("g-lily", [[0, "#e7b871"], [.45, "#f8e6c4"], [1, "#fffaf1"]])}
    ${grad("g-lav", [[0, "#5c3fa0"], [.5, "#a98ae0"], [1, "#efe7ff"]])}
    ${grad("g-coral", [[0, "#c9503f"], [.5, "#f29b82"], [1, "#ffe0d2"]])}
    <radialGradient id="g-center" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff3c8"/><stop offset=".6" stop-color="#e0b459"/><stop offset="1" stop-color="#9c6d26"/></radialGradient>
    <linearGradient id="g-leaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#20402c"/><stop offset=".6" stop-color="#3f7350"/><stop offset="1" stop-color="#7fb27f"/></linearGradient>
  </defs>`;
  document.body.appendChild(defs);

  function petal(kind, L, w) {
    if (kind === "notch") return `M0 0C${w} ${-L * .35} ${w * 1.1} ${-L * .95} ${w * .32} ${-L}L0 ${-L * .86}L${-w * .32} ${-L}C${-w * 1.1} ${-L * .95} ${-w} ${-L * .35} 0 0Z`;
    if (kind === "point") return `M0 0C${w} ${-L * .4} ${w * .55} ${-L * .82} 0 ${-L}C${-w * .55} ${-L * .82} ${-w} ${-L * .4} 0 0Z`;
    return `M0 0C${w} ${-L * .3} ${w * 1.05} ${-L * .92} 0 ${-L}C${-w * 1.05} ${-L * .92} ${-w} ${-L * .3} 0 0Z`; // round
  }
  const ring = (n, L, w, kind, fill, rot = 0) =>
    Array.from({ length: n }, (_, i) => `<path d="${petal(kind, L, w)}" fill="url(#${fill})" transform="rotate(${rot + (i * 360) / n})"/>`).join("");
  const dots = (n, r, size) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${size}" fill="#fff1c4"/>`;
  }).join("");
  const center = (r) => `<circle r="${r}" fill="url(#g-center)"/>`;
  const KINDS = {
    sakura: () => [ring(5, 42, 24, "notch", "g-sakura"), center(5) + dots(7, 9, 1.6)],
    daisy: () => [ring(16, 46, 7, "round", "g-daisy"), ring(12, 34, 6, "round", "g-daisy", 15), center(11)],
    peony: () => [ring(8, 46, 26, "round", "g-peony"), ring(7, 36, 22, "round", "g-peony", 25), ring(6, 26, 17, "round", "g-peony2", 10), ring(5, 15, 11, "round", "g-peony2", 36) + center(4)],
    rose: () => [ring(6, 44, 28, "round", "g-rose"), ring(6, 34, 22, "round", "g-rose", 30), ring(5, 24, 17, "round", "g-rose2", 12), ring(4, 13, 11, "round", "g-rose2", 45)],
    dahlia: () => [ring(16, 48, 11, "point", "g-dahlia"), ring(14, 36, 10, "point", "g-dahlia", 12), ring(10, 22, 8, "point", "g-peony2", 6), center(6)],
    lily: () => [ring(3, 48, 20, "point", "g-lily", 0), ring(3, 44, 18, "point", "g-lily", 60), `<g stroke="#c58d3d" stroke-width="1.4">${Array.from({ length: 6 }, (_, i) => `<line x1="0" y1="0" x2="0" y2="-24" transform="rotate(${i * 60 + 30})"/>`).join("")}</g>` + dots(6, 24, 2.4) + center(4)],
    aster: () => [ring(22, 44, 5, "round", "g-lav"), ring(16, 32, 5, "round", "g-lav", 8), center(9)],
    poppy: () => [ring(4, 44, 34, "round", "g-coral"), ring(4, 36, 28, "round", "g-coral", 45), `<circle r="9" fill="#2a1420"/>` + dots(10, 11, 1.5)],
  };
  const kindNames = Object.keys(KINDS);
  function leaves() {
    const n = Math.random() < 0.5 ? 2 : 3, base = rand(0, 360);
    return `<g class="leaves">${Array.from({ length: n }, (_, i) =>
      `<path d="${petal("point", 58, 16)}" fill="url(#g-leaf)" transform="rotate(${base + (i * 360) / n + rand(-20, 20)})"/>`).join("")}</g>`;
  }
  function flowerSVG(kind) {
    const layers = KINDS[kind]();
    const body = layers.map((l, i) => `<g class="layer" style="--li:${i}">${l}</g>`).join("");
    return `<svg viewBox="-62 -62 124 124">${Math.random() < 0.55 ? leaves() : ""}${body}</svg>`;
  }

  function bloomGarden() {
    const garden = $("#garden");
    intro.classList.add("blooming");
    const w = innerWidth, h = innerHeight;
    const step = Math.max(w < 600 ? 96 : 128, Math.sqrt((w * h) / 150));
    const cx = w / 2, cy = h / 2, maxD = Math.hypot(cx, cy);
    const spots = [{ x: cx, y: cy, s: step * 2.1 }];
    for (let y = -step / 3; y < h + step / 2; y += step * 0.82) {
      for (let x = -step / 3; x < w + step / 2; x += step * 0.9) {
        const px = x + rand(-step, step) * 0.3, py = y + rand(-step, step) * 0.3;
        if (Math.hypot(px - cx, py - cy) < step * 0.9) continue; // leave room for the centre flower
        spots.push({ x: px, y: py, s: step * rand(1.05, 1.6) });
      }
    }
    // Draw outer flowers first so the centre ones sit on top
    spots.sort((a, b) => Math.hypot(b.x - cx, b.y - cy) - Math.hypot(a.x - cx, a.y - cy));
    const frag = document.createDocumentFragment();
    let last = 0;
    spots.forEach((p, i) => {
      const d = Math.hypot(p.x - cx, p.y - cy) / maxD;
      const delay = reduceMotion ? 0 : d * 2.6 + rand(0, 0.25);
      last = Math.max(last, delay);
      const f = document.createElement("div");
      f.className = "flower";
      f.style.left = p.x + "px"; f.style.top = p.y + "px";
      f.style.setProperty("--s", p.s.toFixed(0) + "px");
      f.style.setProperty("--fd", delay.toFixed(2) + "s");
      f.style.setProperty("--r", rand(-30, 30).toFixed(0) + "deg");
      f.innerHTML = flowerSVG(i === spots.length - 1 ? "peony" : pick(kindNames));
      frag.appendChild(f);
    });
    garden.appendChild(frag);

    const holdUntil = (last + 2.2) * 1000;
    setTimeout(() => {
      intro.classList.add("leaving", "gone");
      document.body.classList.remove("locked");
      $("#hero").classList.add("go");
      petals(4500);
    }, holdUntil);
    setTimeout(() => { garden.innerHTML = ""; intro.classList.add("done"); }, holdUntil + 2500);
    setTimeout(cannons, holdUntil + 3200);
  }

  /* =================== COUNTDOWN =================== */
  const cd = { d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
  const msg = $("#cd-msg");
  function setNum(el, v) {
    const str = String(v).padStart(2, "0");
    if (el.textContent !== str) {
      el.textContent = str;
      el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
    }
  }
  function updateCountdown() {
    const now = new Date();
    let diff = target - now;
    const dayEnd = new Date(target); dayEnd.setDate(dayEnd.getDate() + 1);
    if (diff <= 0 && now < dayEnd) {
      $("#countdown-box").style.display = "none";
      msg.textContent = `It's today. Happy birthday, ${nick}.`;
      return;
    }
    if (diff <= 0) { diff = now - target; msg.textContent = "…and I'll keep celebrating you, every single day."; }
    else msg.textContent = "until the world gets to celebrate you.";
    const s = Math.floor(diff / 1000);
    setNum(cd.d, Math.floor(s / 86400));
    setNum(cd.h, Math.floor((s % 86400) / 3600));
    setNum(cd.m, Math.floor((s % 3600) / 60));
    setNum(cd.s, s % 60);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =================== GALLERY =================== */
  function placeholder(i) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#5a1a30'/><stop offset='1' stop-color='#22101a'/></linearGradient></defs><rect width='400' height='500' fill='url(#g)'/><text x='200' y='260' font-size='28' font-family='Georgia' font-style='italic' fill='#d8b36a' text-anchor='middle'>photo ${i + 1}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  const photos = C.photos || [];
  const grid = $("#gallery-grid");
  photos.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "photo";
    b.style.setProperty("--d", (i % 4) * 110 + "ms");
    const img = new Image();
    img.loading = i < 6 ? "eager" : "lazy";
    img.decoding = "async";
    img.alt = p.caption || `Photo ${i + 1}`;
    img.onerror = () => { img.onerror = null; img.src = placeholder(i); };
    img.src = p.src;
    b.appendChild(img);
    if (p.caption) {
      const cap = document.createElement("span");
      cap.className = "cap"; cap.textContent = p.caption;
      b.appendChild(cap);
    }
    b.addEventListener("click", () => openLB(i));
    grid.appendChild(b);
  });

  const lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), lbCount = $("#lb-count");
  let lbIndex = 0;
  function showLB(i) {
    lbIndex = (i + photos.length) % photos.length;
    lbImg.src = grid.children[lbIndex].querySelector("img").src;
    lbImg.alt = photos[lbIndex].caption || "";
    lbCap.textContent = photos[lbIndex].caption || "";
    lbCount.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
    const fig = lb.querySelector("figure");
    fig.style.animation = "none"; void fig.offsetWidth; fig.style.animation = "";
  }
  function openLB(i) { showLB(i); lb.hidden = false; document.body.classList.add("locked"); }
  function closeLB() { lb.hidden = true; document.body.classList.remove("locked"); }
  $("#lb-close").onclick = closeLB;
  $("#lb-prev").onclick = () => showLB(lbIndex - 1);
  $("#lb-next").onclick = () => showLB(lbIndex + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLB(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") showLB(lbIndex - 1);
    if (e.key === "ArrowRight") showLB(lbIndex + 1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) showLB(lbIndex + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* =================== REASONS =================== */
  const cards = $("#cards");
  const heartSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.3 2.4 4 6.4 4c2.3 0 3.9 1.3 5.6 3.3C13.7 5.3 15.3 4 17.6 4c4 0 6 4.3 4.4 7.7C19.5 16.4 12 21 12 21z"/></svg>`;
  (C.reasons || []).forEach((r, i) => {
    const b = document.createElement("button");
    b.className = "card";
    b.style.setProperty("--d", (i % 4) * 100 + "ms");
    b.innerHTML = `<div class="card-inner">
        <div class="card-face card-front"><small>No.</small><div class="num">${String(i + 1).padStart(2, "0")}</div><div class="tap">tap to reveal</div></div>
        <div class="card-face card-back"><span></span>${heartSvg}</div>
      </div>`;
    b.querySelector(".card-back span").textContent = r;
    b.addEventListener("click", (e) => {
      b.classList.toggle("flipped");
      if (b.classList.contains("flipped")) heartsBurst(e.clientX, e.clientY, 10);
    });
    cards.appendChild(b);
  });

  /* =================== TIMELINE =================== */
  (C.timeline || []).forEach((t) => {
    const item = document.createElement("div");
    item.className = "tl-item";
    item.innerHTML = `<div class="tl-card"><p class="eyebrow"></p><h3></h3><p class="tl-text"></p></div>`;
    item.querySelector(".eyebrow").textContent = t.date;
    item.querySelector("h3").textContent = t.title;
    item.querySelector(".tl-text").textContent = t.text;
    if (t.photo) {
      const im = new Image();
      im.className = "tl-photo"; im.loading = "lazy"; im.alt = t.title;
      im.onerror = () => im.remove();
      im.src = t.photo;
      item.querySelector(".tl-card").prepend(im);
    }
    tlEl.appendChild(item);
  });

  /* =================== CUTE TOUCHES =================== */
  // Soft hearts drifting up behind everything
  const fh = document.createElement("div");
  fh.className = "float-hearts"; fh.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 14; i++) {
    const h = document.createElement("span");
    h.textContent = "♥";
    h.style.setProperty("--x", rand(2, 96).toFixed(1) + "%");
    h.style.setProperty("--s", rand(10, 22).toFixed(0) + "px");
    h.style.setProperty("--t", rand(16, 30).toFixed(1) + "s");
    h.style.setProperty("--d", -rand(0, 30).toFixed(1) + "s");
    h.style.setProperty("--c", pick(["#e9a8b9", "#f4d3da", "#f3dfaf", "#ff9fbc"]));
    fh.appendChild(h);
  }
  document.body.appendChild(fh);
  // A tap anywhere lets out a few little hearts
  addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, input, .walk-stage, .lightbox, .envelope, .card, .cake")) return;
    heartsBurst(e.clientX, e.clientY, 6);
  }, { passive: true });

  /* =================== FOIL BALLOONS =================== */
  const field = $("#balloon-field");
  const sBox = $("#surprise-box"), sList = $("#surprise-list"), sCount = $("#surprise-count"), sEmpty = $("#surprise-empty");
  const bMsgs = C.balloonMessages || [];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // The message pops out of the balloon, hangs in the air, then drops into its place in the list
  async function release(balloonRect, text, li) {
    const fly = document.createElement("div");
    fly.className = "flyer";
    fly.textContent = text;
    document.body.appendChild(fly);
    const fw = fly.offsetWidth, fh = fly.offsetHeight;
    const sx = balloonRect.left + balloonRect.width / 2 - fw / 2;
    const sy = balloonRect.top + balloonRect.height / 2 - fh / 2;
    fly.style.left = sx + "px"; fly.style.top = sy + "px";
    if (reduceMotion) { fly.remove(); li.classList.remove("pending"); return; }
    await fly.animate([
      { transform: "translateY(0) scale(.15) rotate(-8deg)", opacity: 0, filter: "blur(6px)" },
      { transform: "translateY(-90px) scale(1.12) rotate(2deg)", opacity: 1, filter: "blur(0)", offset: 0.55 },
      { transform: "translateY(-70px) scale(1) rotate(0)", opacity: 1, filter: "blur(0)" },
    ], { duration: 800, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }).finished;
    await fly.animate([
      { transform: "translateY(-70px) scale(1)" }, { transform: "translateY(-80px) scale(1.03)" }, { transform: "translateY(-70px) scale(1)" },
    ], { duration: 1100, easing: "ease-in-out", fill: "forwards" }).finished;
    const t = li.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (sx + fw / 2), dy = t.top + t.height / 2 - (sy + fh / 2);
    const sc = Math.min(1.2, Math.max(0.6, t.height / fh));
    await fly.animate([
      { transform: "translate(0, -70px) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.35}px, ${-70 + (dy + 70) * 0.15}px) scale(1.05)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: 0.2 },
    ], { duration: 950, easing: "cubic-bezier(.55,0,.35,1)", fill: "forwards" }).finished;
    fly.remove();
    li.classList.remove("pending");
    const r = li.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) burst(r.left + r.width / 2, r.top + r.height / 2, 18, 4);
  }
  // Latex balloons: [light, main, shadow] colours
  const foils = [
    ["#ffd6e2", "#f27aa0", "#a8325c"], // pink
    ["#fff7f2", "#f3e6e4", "#b9a3a3"], // pearl white
    ["#fff0c9", "#e6b65c", "#8d6427"], // gold
    ["#ffe0ea", "#f6a9c0", "#c0587b"], // blush
    ["#ffd0d6", "#e2475f", "#8e1a33"], // red
    ["#f3e2ff", "#c9a2f0", "#7c55a8"], // lilac
  ];
  const balloonSVG = (i, [c1, c2, c3]) =>
    `<svg viewBox="0 0 100 190" aria-hidden="true"><defs>` +
    `<radialGradient id="bl${i}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="${c1}"/><stop offset=".45" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>` +
    `<radialGradient id="bh${i}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="bs${i}"><stop offset=".55" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="56" cy="74" rx="44" ry="52" fill="url(#bs${i})"/>` +
    `<path class="b-string" d="M50,124 c-7,10 7,16 0,26 c-7,10 7,16 0,26 c-5,7 2,10 -1,14" fill="none" stroke="rgba(243,223,175,.75)" stroke-width="1.2"/>` +
    `<path d="M50,4 C78,4 96,26 96,52 C96,84 70,112 53,118 L50,119 L47,118 C30,112 4,84 4,52 C4,26 22,4 50,4 Z" fill="url(#bl${i})"/>` +
    `<path d="M14,64 C18,92 38,110 50,116" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="33" cy="30" rx="12" ry="17" transform="rotate(-28 33 30)" fill="url(#bh${i})"/>` +
    `<ellipse cx="29" cy="25" rx="3.5" ry="6" transform="rotate(-28 29 25)" fill="#fff" opacity=".9"/>` +
    `<path d="M44,124 L50,117 L56,124 Q50,127 44,124 Z" fill="${c3}"/></svg>`;
  // Little bits of rubber flying off a popped balloon
  function shreds(r, color) {
    if (reduceMotion) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.32;
    for (let k = 0; k < 9; k++) {
      const p = document.createElement("i");
      p.className = "shred";
      p.style.background = color;
      p.style.left = cx + "px"; p.style.top = cy + "px";
      document.body.appendChild(p);
      const a = (k / 9) * Math.PI * 2 + rand(-0.3, 0.3), d = rand(40, 90);
      p.animate([
        { transform: "translate(-50%,-50%) rotate(0) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 60}px)) rotate(${rand(-300, 300)}deg) scale(.7)`, opacity: 0 },
      ], { duration: rand(700, 1100), easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" }).finished.then(() => p.remove());
    }
  }
  let poppedCount = 0;
  bMsgs.forEach((m, i) => {
    const b = document.createElement("button");
    b.className = "pop-balloon";
    b.setAttribute("aria-label", "Pop balloon");
    const n = bMsgs.length;
    const rows = innerWidth < 700 ? 2 : 1;
    const cols = Math.ceil(n / rows);
    const row = i % rows, col = Math.floor(i / rows);
    const half = innerWidth < 600 ? 29 : 38;
    b.style.left = `calc(${((col + 0.5 + row * 0.5) / (cols + (rows - 1) * 0.5)) * 100}% - ${half}px)`;
    const tint = foils[i % foils.length];
    b.innerHTML = balloonSVG(i, tint);
    b.style.setProperty("--c2", tint[1]);
    b.style.setProperty("--y", -(rows === 2 ? (row ? rand(40, 70) : rand(170, 200)) : rand(90, 220)) + "px");
    b.style.setProperty("--t", rand(4, 6).toFixed(1) + "s");
    b.style.setProperty("--d", -rand(0, 4).toFixed(1) + "s");
    b.addEventListener("click", async (e) => {
      if (b.classList.contains("popped")) return;
      const rect = b.getBoundingClientRect();
      b.classList.add("popped");
      burst(e.clientX, e.clientY, 40, 6);
      shreds(rect, b.style.getPropertyValue("--c2"));
      const k = ++poppedCount;
      sEmpty.hidden = true;
      const li = document.createElement("li");
      li.className = "surprise pending";
      li.style.setProperty("--k", k);
      li.innerHTML = `<span class="s-no">No. ${String(k).padStart(2, "0")}</span><span class="s-text"></span>`;
      li.querySelector(".s-text").textContent = m;
      sList.appendChild(li);
      sCount.textContent = `${k} of ${n} surprises found`;
      await release(rect, m, li);
      if (k === n) {
        await wait(500);
        sBox.classList.add("complete");
        sCount.textContent = `All ${n} surprises, just for you`;
        const r = sBox.getBoundingClientRect();
        heartsBurst(r.left + r.width / 2, Math.max(80, r.top + 30), 30);
        setTimeout(cannons, 300);
      }
    });
    field.appendChild(b);
  });

  /* =================== CAKE =================== */
  // A two-tier buttercream cake drawn in SVG, with number candles for her age
  const cakeEl = $("#cake-el"), candlesEl = $("#candles");
  const AGE = String(C.age || 22);
  (function drawCake() {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const arc = (cx, cy, rx, ry, x) => cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
    const side = (cx, cy, rx, ry, h, fill) =>
      `<path d="M${cx - rx},${cy} L${cx - rx},${cy + h} A${rx},${ry} 0 0 0 ${cx + rx},${cy + h} L${cx + rx},${cy} Z" fill="${fill}"/>`;
    // Icing on top, running over the edge in drips
    function drip(cx, cy, rx, ry, fill, n, maxLen) {
      let d = `M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx},${cy}`;
      const xs = [];
      for (let i = 0; i < n; i++) xs.push(cx + rx - (rx * 2 * (i + 0.5)) / n + (rnd() - 0.5) * (rx / n));
      const base = 7;
      for (const x of xs) {
        const w = 6 + rnd() * 5, len = 6 + rnd() * maxLen * (0.5 + 0.5 * Math.cos(((x - cx) / rx) * 1.3));
        const y0 = arc(cx, cy, rx, ry, x) + base;
        d += ` L${x + w / 2},${arc(cx, cy, rx, ry, x + w / 2) + base}`;
        d += ` C${x + w / 2},${y0 + len * 0.6} ${x + w / 2 + 0.5},${y0 + len} ${x},${y0 + len + w * 0.35}`;
        d += ` C${x - w / 2 - 0.5},${y0 + len} ${x - w / 2},${y0 + len * 0.6} ${x - w / 2},${arc(cx, cy, rx, ry, x - w / 2) + base}`;
      }
      d += ` L${cx - rx},${cy + base * 0.6} Z`;
      return `<path d="${d}" fill="${fill}" filter="url(#ck-soft)"/>`;
    }
    // A row of piped buttercream shells along the front edge
    function piping(cx, cy, rx, ry, r, fill, count) {
      let s = "";
      for (let i = 0; i <= count; i++) {
        const t = Math.PI * (i / count), x = cx - rx * Math.cos(t), y = cy + ry * Math.sin(t);
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}"/>` +
          `<path d="M${(x - r * 0.6).toFixed(1)},${(y - r * 0.1).toFixed(1)} q${r * 0.6},${-r * 0.9} ${r * 1.2},0" stroke="rgba(255,255,255,.75)" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
      }
      return s;
    }
    function sprinkles(cx, top, rx, h, count) {
      const cols = ["#ffffff", "#f7c6d4", "#ffd98a", "#c9e6ff", "#e7b6ff"];
      let s = "";
      for (let i = 0; i < count; i++) {
        const u = rnd() * 2 - 1, x = cx + u * rx * 0.92, y = top + 22 + rnd() * (h - 34), a = rnd() * 180;
        s += `<rect x="${(x - 3).toFixed(1)}" y="${(y - 0.9).toFixed(1)}" width="6" height="1.8" rx=".9" fill="${cols[i % cols.length]}" opacity="${(0.65 + 0.35 * (1 - Math.abs(u))).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
      return s;
    }
    function strawberry(x, y, s) {
      let seeds = "";
      for (let i = 0; i < 6; i++) seeds += `<ellipse cx="${(x + (rnd() - 0.5) * 9 * s).toFixed(1)}" cy="${(y + (rnd() * 9 - 1) * s).toFixed(1)}" rx=".7" ry="1" fill="#ffe39a"/>`;
      return `<g><path d="M${x},${y + 12 * s} C${x - 9 * s},${y + 6 * s} ${x - 9 * s},${y - 4 * s} ${x - 3 * s},${y - 5 * s} C${x},${y - 6 * s} ${x},${y - 6 * s} ${x + 3 * s},${y - 5 * s} C${x + 9 * s},${y - 4 * s} ${x + 9 * s},${y + 6 * s} ${x},${y + 12 * s} Z" fill="url(#ck-berry)"/>` +
        seeds + `<path d="M${x - 5 * s},${y - 5 * s} l3,${2 * s} l2,-${3 * s} l2,${3 * s} l3,-${2 * s} l-2,${3.5 * s} h-6 Z" fill="#5fa35a"/></g>`;
    }
    function pearl(x, y, r) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#ck-pearl)"/>`; }

    const T = { cx: 160, cy: 128, rx: 78, ry: 12, h: 70 }, B = { cx: 160, cy: 198, rx: 124, ry: 18, h: 90 };
    let ledge = [];
    for (let i = 0; i < 9; i++) {
      const t = Math.PI * (0.08 + 0.84 * (i / 8)), x = 160 - 101 * Math.cos(t), y = 198 + 14 * Math.sin(t) - 5;
      ledge.push(i % 2 ? pearl(x.toFixed(1), (y + 3).toFixed(1), 3.4) : strawberry(x, y - 2, 0.95));
    }
    const svg = `
<svg class="cake-svg" viewBox="0 0 320 360" aria-hidden="true">
  <defs>
    <linearGradient id="ck-pink" x1="0" x2="1"><stop offset="0" stop-color="#d9849b"/><stop offset=".22" stop-color="#f6b9c8"/><stop offset=".42" stop-color="#ffd9e2"/><stop offset=".62" stop-color="#f8c3d0"/><stop offset=".88" stop-color="#e293a8"/><stop offset="1" stop-color="#c8738b"/></linearGradient>
    <linearGradient id="ck-cream" x1="0" x2="1"><stop offset="0" stop-color="#e6cdb9"/><stop offset=".25" stop-color="#fbeee2"/><stop offset=".45" stop-color="#fff8f1"/><stop offset=".7" stop-color="#f7e6d7"/><stop offset="1" stop-color="#d9bba4"/></linearGradient>
    <linearGradient id="ck-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f3e7e9"/></linearGradient>
    <linearGradient id="ck-pinkdrip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2d1"/><stop offset="1" stop-color="#ef8fab"/></linearGradient>
    <radialGradient id="ck-berry" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a8a"/><stop offset=".6" stop-color="#e0263f"/><stop offset="1" stop-color="#9c1027"/></radialGradient>
    <radialGradient id="ck-pearl" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1e3d4"/><stop offset="1" stop-color="#c9ad8f"/></radialGradient>
    <linearGradient id="ck-stand" x1="0" x2="1"><stop offset="0" stop-color="#cfc3c8"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".6" stop-color="#f3eef0"/><stop offset="1" stop-color="#bdb0b6"/></linearGradient>
    <linearGradient id="ck-gold" x1="0" x2="1"><stop offset="0" stop-color="#8d6427"/><stop offset=".4" stop-color="#f3dfaf"/><stop offset=".7" stop-color="#c99a4b"/><stop offset="1" stop-color="#8d6427"/></linearGradient>
    <radialGradient id="ck-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(255,214,140,.55)"/><stop offset="1" stop-color="rgba(255,214,140,0)"/></radialGradient>
    <filter id="ck-soft" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#7a3a4c" flood-opacity=".25"/></filter>
  </defs>
  <ellipse cx="160" cy="350" rx="120" ry="8" fill="rgba(0,0,0,.35)" filter="blur(4px)"/>
  <!-- cake stand -->
  <ellipse cx="160" cy="342" rx="54" ry="9" fill="url(#ck-stand)"/>
  <path d="M146,306 C150,322 146,334 136,341 L184,341 C174,334 170,322 174,306 Z" fill="url(#ck-stand)"/>
  <path d="M10,296 L10,302 A150,20 0 0 0 310,302 L310,296 Z" fill="url(#ck-gold)"/>
  <ellipse cx="160" cy="296" rx="150" ry="20" fill="url(#ck-stand)"/>
  <ellipse cx="160" cy="294" rx="140" ry="16" fill="rgba(255,255,255,.5)"/>
  <!-- bottom tier: pink buttercream, white drip -->
  ${side(B.cx, B.cy, B.rx, B.ry, B.h, "url(#ck-pink)")}
  <path d="M${B.cx - B.rx},${B.cy + B.h - 22} A${B.rx},${B.ry} 0 0 0 ${B.cx + B.rx},${B.cy + B.h - 22}" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/>
  ${sprinkles(B.cx, B.cy, B.rx, B.h, 46)}
  <ellipse cx="${B.cx}" cy="${B.cy}" rx="${B.rx}" ry="${B.ry}" fill="#fff6f8"/>
  ${drip(B.cx, B.cy, B.rx, B.ry, "url(#ck-white)", 15, 26)}
  ${piping(B.cx, B.cy + B.h, B.rx, B.ry, 6.2, "#fbe3ea", 22)}
  <!-- top tier: vanilla cream, pink drip -->
  ${side(T.cx, T.cy, T.rx, T.ry, T.h, "url(#ck-cream)")}
  ${sprinkles(T.cx, T.cy, T.rx, T.h - 6, 22)}
  <ellipse cx="${T.cx}" cy="${T.cy}" rx="${T.rx}" ry="${T.ry}" fill="#ffd3de"/>
  ${drip(T.cx, T.cy, T.rx, T.ry, "url(#ck-pinkdrip)", 10, 20)}
  ${piping(T.cx, T.cy + T.h, T.rx, T.ry, 5, "#fff3ea", 16)}
  ${ledge.join("")}
  <!-- the top: little pearls and the warm candle glow -->
  ${[-58, -40, 40, 58].map((dx, i) => pearl(T.cx + dx, T.cy + (i % 3 ? 4 : 1), 2.8)).join("")}
</svg><div class="cake-glow"></div>`;
    cakeEl.insertAdjacentHTML("afterbegin", svg);
  })();

  // Number candles, one per digit (2 and 2), standing on the top tier
  const digits = AGE.split("");
  const N_CANDLES = digits.length;
  let litCount = N_CANDLES;
  digits.forEach((dg, i) => {
    const c = document.createElement("button");
    c.className = "candle num";
    c.style.setProperty("--i", i - (digits.length - 1) / 2);
    c.setAttribute("aria-label", `Blow out the ${dg} candle`);
    c.innerHTML =
      `<svg viewBox="0 0 60 80" aria-hidden="true"><defs>` +
      `<linearGradient id="cn-g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0ea"/><stop offset=".45" stop-color="#f59ab4"/><stop offset="1" stop-color="#d9668a"/></linearGradient>` +
      `<pattern id="cn-s${i}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".7" fill="#fff" opacity=".85"/><circle cx="4.5" cy="4.2" r=".5" fill="#ffe7a6" opacity=".8"/></pattern></defs>` +
      `<text x="30" y="77" text-anchor="middle" class="cn-t" fill="url(#cn-g${i})" stroke="#f3dfaf" stroke-width="3" paint-order="stroke">${dg}</text>` +
      `<text x="30" y="77" text-anchor="middle" class="cn-t" fill="url(#cn-s${i})">${dg}</text></svg>` +
      `<i class="wick"></i><span class="flame"><b></b></span><span class="smoke"></span>`;
    c.addEventListener("click", () => blowOut(c));
    candlesEl.appendChild(c);
  });
  function blowOut(c) {
    if (c.classList.contains("out")) return;
    c.classList.add("out");
    if (--litCount === 0) { cakeEl.classList.add("unlit"); wishMade(); }
  }
  function wishMade() {
    stopMic();
    const w = $("#wish-msg");
    w.textContent = `Your wish is on its way. Happy ${AGE}${(/1[123]$/.test(AGE) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[AGE.slice(-1)] || "th")} birthday, ${nick}.`;
    w.classList.remove("show"); void w.offsetWidth; w.classList.add("show");
    $("#cake-sub").textContent = "I hope it was a good one.";
    const r = cakeEl.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 40, 180, 11);
    setTimeout(cannons, 300);
    setTimeout(() => rain(3500), 700);
    setTimeout(() => {
      candlesEl.querySelectorAll(".candle").forEach((c) => c.classList.remove("out"));
      cakeEl.classList.remove("unlit");
      litCount = N_CANDLES;
      $("#mic-btn").textContent = "Blow with your mic";
    }, 9000);
  }
  let micStream = null, micRAF = null;
  function stopMic() {
    if (micRAF) cancelAnimationFrame(micRAF);
    if (micStream) micStream.getTracks().forEach((t) => t.stop());
    micStream = null; micRAF = null;
  }
  $("#mic-btn").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    if (micStream) { stopMic(); btn.textContent = "Blow with your mic"; return; }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const an = ac.createAnalyser();
      an.fftSize = 512;
      ac.createMediaStreamSource(micStream).connect(an);
      const data = new Uint8Array(an.fftSize);
      btn.textContent = "Blow now · tap to stop";
      let loud = 0;
      (function listen() {
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) { const x = (v - 128) / 128; sum += x * x; }
        if (Math.sqrt(sum / data.length) > 0.18) {
          if (++loud > 6) {
            loud = 0;
            const lit = candlesEl.querySelector(".candle:not(.out)");
            if (lit) blowOut(lit);
          }
        } else loud = Math.max(0, loud - 1);
        if (micStream) micRAF = requestAnimationFrame(listen);
      })();
    } catch {
      btn.textContent = "Mic unavailable · tap the candles";
    }
  });

  /* =================== LETTER =================== */
  const env = $("#envelope"), paper = $("#paper"), ptext = $("#paper-text"), sign = $("#sign");
  let letterOpened = false;
  env.addEventListener("click", (e) => {
    if (letterOpened) return;
    letterOpened = true;
    env.classList.add("open");
    heartsBurst(e.clientX, e.clientY, 24);
    $(".env-tap").style.visibility = "hidden";
    paper.classList.add("show");
    requestAnimationFrame(() => requestAnimationFrame(() => paper.classList.add("open")));
    setTimeout(() => {
      paper.scrollIntoView({ behavior: "smooth", block: "start" });
      typeLetter(C.letter || "");
    }, 1000);
  });
  function typeLetter(text) {
    const caret = document.createElement("span");
    caret.className = "caret";
    const node = document.createTextNode("");
    ptext.append(node, caret);
    let i = 0;
    (function type() {
      if (i < text.length) {
        const ch = text[i++];
        node.textContent += ch;
        setTimeout(type, ch === "\n" ? 280 : /[.,!?—]/.test(ch) ? 200 : rand(24, 52));
      } else {
        caret.remove();
        sign.textContent = `Forever yours, ${C.yourName || ""}`;
        sign.classList.add("show");
        const r = sign.getBoundingClientRect();
        heartsBurst(r.left + r.width / 2, r.top, 30);
      }
    })();
  }

  /* =================== PERSONAL MESSAGE =================== */
  const pm = C.personalMessage || {};
  const noteCard = $("#note-card");
  if (!pm.body) $("#note").remove();
  else {
    $("#note-greeting").textContent = pm.greeting || "";
    const bodyEl = $("#note-body");
    let si = 0;
    String(pm.body).split(/\n\s*\n/).forEach((para) => {
      const pEl = document.createElement("p");
      // each sentence fades in one after another
      (para.match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g) || [para]).forEach((sentence) => {
        const span = document.createElement("span");
        span.className = "s"; span.style.setProperty("--i", si++);
        span.textContent = sentence;
        pEl.appendChild(span);
      });
      bodyEl.appendChild(pEl);
    });
    $("#note-sign").textContent = pm.signoff || "";
    // A long message reveals faster per sentence, so the last line never waits too long
    const step = Math.min(0.55, 9 / Math.max(1, si));
    noteCard.style.setProperty("--step", step.toFixed(2) + "s");
    noteCard.style.setProperty("--sd", (0.8 + si * step).toFixed(2) + "s");
    let celebrated = false;
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      noteCard.classList.add("in"); obs.disconnect();
      if (!celebrated) {
        celebrated = true;
        setTimeout(() => { const r = noteCard.getBoundingClientRect(); heartsBurst(r.left + r.width / 2, Math.max(60, r.bottom - 60), 30); }, (1.2 + si * step) * 1000);
      }
    }, { threshold: 0.2 }).observe(noteCard);
  }

  /* =================== GALLERY WALK (3D) ===================
     Scrolling: stand outside the gallery door, the doors open, walk in past every photo,
     the black curtains at the end part, and you're led down to a seat in a little cinema.
     Drag (or turn the phone) to look around; tap a frame and the camera walks up to it. */
  const walkTrack = $("#walk-track"), walkStage = $("#walk-stage"), walkWorld = $("#walk-world");
  const walkHint = $("#walk-hint"), walkUI = $("#walk-ui"), walkCount = $("#walk-count"), gyroBtn = $("#walk-gyro");
  const walkTitle = $("#walk-title"), cinemaUI = $("#cinema-ui");
  const P = 760; // perspective distance: where the eye sits in front of the screen
  walkStage.style.perspective = P + "px";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  let walk = null;
  const eye = { x: 0, y: 0, z: 900, yaw: 0, pitch: 0 }; // camera, in gallery coordinates
  let look = { yaw: 0, pitch: 0 };                   // where she has dragged/turned to look
  let gyro = { yaw: 0, pitch: 0 };
  let mode = "walk", focusIndex = -1, tween = null;
  const SCROLL = { door: 1300, curtain: 900, cinema: 1300 }; // scroll distance of each part, in px

  function buildWalk() {
    if (!photos.length) { $("#walk").remove(); return; }
    const halfW = Math.round(clamp(innerWidth * 0.42, 240, 520));
    const halfH = Math.round(clamp(innerHeight * 0.4, 250, 380));
    const fw = Math.round(Math.min(halfH * 0.95, halfW * 0.95)), fh = Math.round(fw * 1.36);
    const gap = Math.round(fw * 1.05), start = 620;
    const Lh = start + photos.length * gap + 500; // hallway length; the curtains hang here
    const Lc = 1900;                                // cinema length
    walkWorld.innerHTML = "";
    const add = (cls, w, h, transform, html = "") => {
      const el = document.createElement("div");
      el.className = cls; el.style.width = w + "px"; el.style.height = h + "px"; el.style.transform = transform;
      el.innerHTML = html; walkWorld.appendChild(el); return el;
    };
    // A room (walls, floor, ceiling) from z0 to z1, in short pieces so pieces behind the camera can be hidden
    const segs = [];
    function room(z0, z1, kind) {
      for (let a = z0; a < z1; a += 700) {
        const len = Math.min(700, z1 - a);
        segs.push({ far: -(a + len), kind, els: [
          add(`walk-wall left ${kind}`, len, halfH * 2, `translate3d(${-halfW}px, ${-halfH}px, ${-a}px) rotateY(90deg)`),
          add(`walk-wall right ${kind}`, len, halfH * 2, `translate3d(${halfW}px, ${-halfH}px, ${-(a + len)}px) rotateY(-90deg)`),
          add(`walk-floor ${kind}`, halfW * 2, len, `translate3d(${-halfW}px, ${halfH}px, ${-a}px) rotateX(-90deg)`),
          add(`walk-ceiling ${kind}`, halfW * 2, len, `translate3d(${-halfW}px, ${-halfH}px, ${-a}px) rotateX(-90deg)`),
        ] });
      }
    }
    room(0, Lh, "hall");
    room(Lh, Lh + Lc, "cine");

    // Outside: the front of the gallery, its doors, and the path up to them
    const doorW = Math.round(halfW * 1.15), doorH = Math.round(halfH * 1.32), faceW = halfW * 9, faceTop = -halfH * 2.2;
    const doorTop = halfH - doorH;
    const outside = [
      add("walk-outside-floor", faceW, 1600, `translate3d(${-faceW / 2}px, ${halfH}px, 1600px) rotateX(-90deg)`),
      add("walk-path", doorW * 1.15, 1600, `translate3d(${-doorW * 0.575}px, ${halfH - 1}px, 1600px) rotateX(-90deg)`),
      add("walk-facade", faceW / 2 - doorW / 2, halfH - faceTop, `translate3d(${-faceW / 2}px, ${faceTop}px, 0)`),
      add("walk-facade", faceW / 2 - doorW / 2, halfH - faceTop, `translate3d(${doorW / 2}px, ${faceTop}px, 0)`),
      add("walk-facade top", doorW, doorTop - faceTop, `translate3d(${-doorW / 2}px, ${faceTop}px, 0)`,
        `<div class="walk-sign"><small>Welcome to</small><span>Our Gallery</span><small>of you, ${nick}</small></div>`),
      add("walk-pillar", 70, halfH - faceTop, `translate3d(${-doorW / 2 - 110}px, ${faceTop}px, 2px)`),
      add("walk-pillar", 70, halfH - faceTop, `translate3d(${doorW / 2 + 40}px, ${faceTop}px, 2px)`),
      add("walk-topiary", 120, 230, `translate3d(${-doorW / 2 - 300}px, ${halfH - 230}px, 60px)`),
      add("walk-topiary", 120, 230, `translate3d(${doorW / 2 + 180}px, ${halfH - 230}px, 60px)`),
    ];
    const leafL = add("walk-door left", doorW / 2, doorH, "", `<i></i><b></b>`);
    const leafR = add("walk-door right", doorW / 2, doorH, "", `<i></i><b></b>`);
    // The inside of the front wall, around the door, seen when looking back from the hall
    add("walk-inner-front", halfW - doorW / 2, halfH * 2, `translate3d(${-halfW}px, ${-halfH}px, -1px)`);
    add("walk-inner-front", halfW - doorW / 2, halfH * 2, `translate3d(${doorW / 2}px, ${-halfH}px, -1px)`);
    add("walk-inner-front", doorW, doorTop + halfH, `translate3d(${-doorW / 2}px, ${-halfH}px, -1px)`);

    // The photos
    const yTop = -fh / 2 - halfH * 0.08;
    const frames = photos.map((p, i) => {
      const z = -(start + i * gap), left = i % 2 === 0;
      const b = document.createElement("button");
      b.className = "walk-frame";
      b.setAttribute("aria-label", `Walk up to photo: ${p.caption || i + 1}`);
      b.style.width = fw + "px"; b.style.height = fh + "px";
      b.style.transform = left
        ? `translate3d(${-halfW + 3}px, ${yTop}px, ${z}px) rotateY(90deg)`
        : `translate3d(${halfW - 3}px, ${yTop}px, ${z - fw}px) rotateY(-90deg)`;
      b.innerHTML = `<span class="wf-wash"></span><span class="wf-lamp"></span>` +
        `<span class="wf-frame"><span class="wf-mat"><span class="wf-pic"><img alt="" /></span><span class="wf-glass"></span></span></span>` +
        `<span class="wf-plaque"><small>No. ${String(i + 1).padStart(2, "0")}</small><span></span></span>`;
      const img = b.querySelector("img");
      img.src = grid.children[i]?.querySelector("img")?.src || p.src;
      img.alt = p.caption || "";
      b.querySelector(".wf-plaque span").textContent = p.caption || "";
      b.addEventListener("click", (e) => { e.stopPropagation(); if (!dragged) focusFrame(i); });
      walkWorld.appendChild(b);
      return { el: b, left, cz: z - fw / 2, cy: yTop + fh * 0.47 };
    });

    // The black curtains at the end of the hall, with a gold pelmet above
    add("walk-pelmet", halfW * 2, Math.round(halfH * 0.28), `translate3d(${-halfW}px, ${-halfH}px, ${-Lh + 2}px)`,
      `<span>Our little cinema</span>`);
    const curL = add("walk-curtain left", halfW, halfH * 2, `translate3d(${-halfW}px, ${-halfH}px, ${-Lh}px)`);
    const curR = add("walk-curtain right", halfW, halfH * 2, `translate3d(0px, ${-halfH}px, ${-Lh}px)`);

    // The cinema: she walks down the aisle between the rows to the front row, close enough
    // that the screen fills most of the view with nothing in front of it
    const scrW = Math.round(halfW * 1.84), scrH = Math.round(scrW * 9 / 16);
    const seatDist = Math.round(clamp(Math.max((scrW * P) / (innerWidth * 0.8), (scrH * P) / (innerHeight * 0.72)), 420, Lc * 0.6));
    const seatZ = -(Lh + Lc) + seatDist, seatEyeY = Math.round(halfH * 0.32);
    const sw = 64, sh = Math.round(halfH * 0.55), perRow = Math.floor((halfW * 2 - 60) / (sw + 10));
    const cineEls = [];
    for (let r = 0; r < 5; r++) {
      const z = seatZ + 90 + r * 230;
      if (z > -Lh - 300) break;
      for (let s = 0; s < perRow; s++) {
        const x = -halfW + 30 + s * (sw + 10) + (r % 2 ? 18 : 0);
        if (x + sw > halfW - 20 || Math.abs(x + sw / 2) < 62) continue; // keep the middle aisle clear
        const seat = add("walk-seat", sw, sh, `translate3d(${x}px, ${halfH - sh}px, ${z}px)`,
          `<i class="s-back"><b>♥</b></i><i class="s-cush"></i><i class="s-arm l"></i><i class="s-arm r"></i><small>${String.fromCharCode(65 + r)}${s + 1}</small>`);
        seat._z = z;
        cineEls.push(seat);
      }
    }
    const scrY = -halfH + Math.round(halfH * 0.12);
    const screen = add("walk-screen", scrW, scrH, `translate3d(${-scrW / 2}px, ${scrY}px, ${-(Lh + Lc) + 4}px)`,
      `<video playsinline preload="none"></video>` +
      `<div class="scr-leader" data-n="3"><i></i></div><div class="scr-card"></div><div class="scr-credits"></div>` +
      `<p class="scr-caption"></p><div class="scr-progress"><i></i></div><div class="scr-grain"></div>`);
    // The screen wall: dark velvet, red drapes either side, a scalloped valance on top
    const endZ = -(Lh + Lc);
    const drapeW = Math.round(halfW - scrW / 2 + 26);
    cineEls.push(
      add("walk-endwall", halfW * 2, halfH * 2, `translate3d(${-halfW}px, ${-halfH}px, ${endZ}px)`),
      add("walk-drape left", drapeW, halfH * 2, `translate3d(${-halfW}px, ${-halfH}px, ${endZ + 12}px)`),
      add("walk-drape right", drapeW, halfH * 2, `translate3d(${halfW - drapeW}px, ${-halfH}px, ${endZ + 12}px)`),
      add("walk-valance", halfW * 2, Math.max(40, scrY + halfH + 4), `translate3d(${-halfW}px, ${-halfH}px, ${endZ + 14}px)`),
    );
    // Warm wall lamps down both sides, and little step lights along the aisles
    for (let z = Lh + 260; z < Lh + Lc - 200; z += 420) {
      cineEls.push(add("walk-sconce", 60, 200, `translate3d(${-halfW + 1}px, ${-halfH * 0.55}px, ${-z}px) rotateY(90deg)`),
        add("walk-sconce", 60, 200, `translate3d(${halfW - 1}px, ${-halfH * 0.55}px, ${-z - 60}px) rotateY(-90deg)`));
    }
    cineEls.push(add("walk-steps", 10, Lc - 40, `translate3d(${-halfW + 14}px, ${halfH - 1}px, ${-Lh - 20}px) rotateX(-90deg)`),
      add("walk-steps", 10, Lc - 40, `translate3d(${halfW - 24}px, ${halfH - 1}px, ${-Lh - 20}px) rotateX(-90deg)`));
    cineEls.push(screen, add("walk-screen-glow", halfW * 2, 900, `translate3d(${-halfW}px, ${halfH - 2}px, ${-(Lh + Lc) + 900}px) rotateX(-90deg)`));

    const hallTravel = Lh - 760;
    SCROLL.hall = Math.round(hallTravel * 0.85);
    walkTrack.style.height = `calc(100vh + ${SCROLL.door + SCROLL.hall + SCROLL.curtain + SCROLL.cinema + 500}px)`; // +500: room to stay seated
    walk = {
      frames, segs, halfW, halfH, fw, fh, Lh, Lc, hallTravel, outside, leafL, leafR, doorW, doorH, doorTop,
      curL, curR, cineEls, screen, scrY, scrH, seatZ, seatEyeY,
    };
    setupScreen();
    if (mode === "walk") followScroll(); else render();
  }

  // How far she has scrolled into the gallery, split into its parts (each 0 to 1)
  function phases() {
    const s = Math.max(0, -walkTrack.getBoundingClientRect().top);
    const d = clamp(s / SCROLL.door, 0, 1);
    const h = clamp((s - SCROLL.door) / SCROLL.hall, 0, 1);
    const c = clamp((s - SCROLL.door - SCROLL.hall) / SCROLL.curtain, 0, 1);
    const m = clamp((s - SCROLL.door - SCROLL.hall - SCROLL.curtain) / SCROLL.cinema, 0, 1);
    return { s, d, h, c, m };
  }
  // Where the camera stands on the path for the current scroll position
  function pathPose() {
    const { d, h, c, m } = phases();
    const lookYaw = clamp(look.yaw + gyro.yaw, -85, 85), lookPitch = clamp(look.pitch + gyro.pitch, -20, 20);
    let z, y = 0, pitch = 0;
    if (h === 0) z = lerp(1150, -40, ease(d));
    else if (c === 0) z = -40 - h * walk.hallTravel;
    else if (m === 0) z = lerp(-40 - walk.hallTravel, -walk.Lh + 230, ease(c));
    else {
      const t = ease(m);
      z = lerp(-walk.Lh + 230, walk.seatZ, t);
      y = lerp(0, walk.seatEyeY, clamp((m - 0.35) / 0.65, 0, 1)); // sit down
      const scrCY = walk.scrY + walk.scrH / 2, dist = walk.Lh + walk.Lc + walk.seatZ;
      pitch = lerp(0, (Math.atan2(y - scrCY, dist) * 180) / Math.PI, t); // look up at the screen
    }
    return { x: 0, y, z, yaw: lookYaw, pitch: clamp(pitch + lookPitch, -25, 25) };
  }
  // Where the camera stands to look straight at frame i, close enough that it fills the view
  function framePose(i) {
    const f = walk.frames[i];
    const d = Math.max((walk.fh * P) / (innerHeight * 0.8), (walk.fw * P) / (innerWidth * 0.86));
    return { x: f.left ? -walk.halfW + d : walk.halfW - d, y: f.cy, z: f.cz, yaw: f.left ? -90 : 90, pitch: 0 };
  }

  // Writes a style only when it changes (the gallery has a lot of pieces)
  const setVis = (el, v) => { if (el._vis !== v) { el._vis = v; el.style.visibility = v; } };
  const setOp = (el, v) => { if (el._op !== v) { el._op = v; el.style.opacity = v; } };
  function render() {
    if (!walk) return;
    const inHall = eye.z < 0 && eye.z > -walk.Lh;
    const bob = mode === "walk" && inHall ? Math.sin(-eye.z / 240) * 3 : 0;
    walkWorld.style.transform =
      `translateZ(${P}px) rotateX(${eye.pitch}deg) rotateY(${eye.yaw}deg) translate3d(${-eye.x}px, ${-eye.y + bob}px, ${-eye.z}px)`;
    const { d, c } = phases();
    // Doors swing inward as she reaches them
    const open = mode === "walk" ? ease(clamp((d - 0.12) / 0.5, 0, 1)) : 1;
    walk.leafL.style.transform = `translate3d(${-walk.doorW / 2}px, ${walk.doorTop}px, 0) rotateY(${open * 105}deg)`;
    walk.leafR.style.transform = `translate3d(0px, ${walk.doorTop}px, 0) rotateY(${-open * 105}deg)`;
    // Curtains part (gathered to the sides) as she reaches the end of the hall
    const part = ease(clamp(c / 0.7, 0, 1));
    walk.curL.style.transform = `translate3d(${-walk.halfW}px, ${-walk.halfH}px, ${-walk.Lh}px) scaleX(${1 - part * 0.86})`;
    walk.curR.style.transform = `translate3d(0px, ${-walk.halfH}px, ${-walk.Lh}px) scaleX(${1 - part * 0.86})`;
    walk.curL.style.setProperty("--fold", part.toFixed(2)); walk.curR.style.setProperty("--fold", part.toFixed(2));

    // Hide what's behind the camera (and, up close on a narrow screen, the wall it stands in)
    const beyond = eye.x > walk.halfW - 4 ? "right" : eye.x < -walk.halfW + 4 ? "left" : "";
    const pastCurtains = eye.z < -walk.Lh + 100, beforeCurtains = c === 0 && mode === "walk";
    for (const s of walk.segs) {
      const behind = s.far > eye.z + 40 || (s.kind === "hall" && pastCurtains && s.far > eye.z + 900);
      const hiddenRoom = s.kind === "cine" && beforeCurtains && eye.z > -walk.Lh + 1200;
      s.els.forEach((el, k) => {
        const side = k === 0 ? "left" : k === 1 ? "right" : "";
        setVis(el, behind || hiddenRoom || (side && side === beyond) ? "hidden" : "");
      });
    }
    const outsideHidden = eye.z < -300;
    for (const el of walk.outside) setVis(el, outsideHidden ? "hidden" : "");
    const leaves = eye.z < -walk.doorW ? "hidden" : "";
    setVis(walk.leafL, leaves); setVis(walk.leafR, leaves);
    for (const el of walk.cineEls) setVis(el, (beforeCurtains && eye.z > -walk.Lh + 1200) || el._z > eye.z - 30 ? "hidden" : "");
    walk.frames.forEach((f, i) => {
      setVis(f.el, (beyond && (f.left ? "left" : "right") === beyond) || pastCurtains ? "hidden" : "");
      const dist = Math.hypot((f.left ? -walk.halfW : walk.halfW) - eye.x, f.cz - eye.z);
      const o = mode === "walk" ? clamp(1 - (dist - 1400) / 1800, 0.08, 1) : (i === focusIndex ? 1 : clamp(1 - (dist - 900) / 900, 0.15, 0.9));
      setOp(f.el, o.toFixed(2));
      f.el.classList.toggle("focused", i === focusIndex && mode === "focus");
    });
  }
  // As soon as she reaches the gallery, download the movie's clips in order in the background
  let videosWarming = false;
  async function warmVideos() {
    if (videosWarming || typeof window.vaultFetch !== "function") return;
    videosWarming = true;
    for (const v of (C.videos || [])) {
      const src = typeof v === "string" ? v : v && v.src;
      if (src && src.startsWith("vault/")) await window.vaultFetch(src);
    }
  }
  function followScroll() {
    if (!walk || mode !== "walk") return;
    if (!videosWarming && walkTrack.getBoundingClientRect().top < innerHeight * 1.5) warmVideos();
    Object.assign(eye, pathPose());
    render();
    const { d, c, m } = phases();
    walkTitle.style.opacity = clamp(1 - d * 3.5, 0, 1).toFixed(2);
    walkHint.classList.toggle("gone", d > 0.06 && c === 0 ? d > 0.95 : c > 0);
    walkHint.textContent = d < 0.95 ? "Scroll to open the doors" : "Scroll to walk · drag to look around";
    walkStage.classList.toggle("outside", d < 0.9);
    walkStage.classList.toggle("in-cinema", c > 0.6);
    seated(m > 0.96);
  }

  /* ---------- The cinema screen: a little movie ---------- */
  // Intro titles, then each clip (fading through black, with its date), then "The End" and the credits.
  const videos = (C.videos || []).filter(Boolean).map((x) => (typeof x === "string" ? { src: x } : x)).filter((x) => x.src);
  const M = C.movie || {};
  const playBtn = $("#cinema-play"), skipBtn = $("#cinema-next");
  const movie = { started: false, done: false, paused: false, skip: false, token: 0, inClip: false, loaded: {} };
  let musicWasOn = false;
  let scr = null; // the screen's layers

  function setupScreen() {
    const s = walk.screen;
    scr = {
      s, v: s.querySelector("video"), card: s.querySelector(".scr-card"), leader: s.querySelector(".scr-leader"),
      credits: s.querySelector(".scr-credits"), caption: s.querySelector(".scr-caption"), bar: s.querySelector(".scr-progress i"),
    };
    scr.card.innerHTML = videos.length
      ? `<p class="eyebrow">Now showing</p><p class="screen-title">${M.title || "Us"}</p><p class="screen-sub">Take a seat, the movie is about to start</p>`
      : `<p class="eyebrow">Coming soon</p><p class="screen-title">Happy birthday, ${nick}</p>`;
    scr.card.classList.add("show");
    scr.credits.innerHTML = creditsHTML();
    // The gallery was rebuilt (screen resized): start the movie again from the top
    movie.token++; Object.assign(movie, { started: false, done: false, paused: false, inClip: false, seated: undefined });
    setButtons();
  }
  function creditsHTML() {
    const rows = [
      ["Starring", M.starring || C.fullName || nick],
      ["Written and directed by", M.director || "Me"],
      ["Filmed on location", "Wherever you were"],
      ["Cinematography", "Two phones and a lot of love"],
      ["Soundtrack", "Your laugh"],
      ["Catering", "Every date we ever went on"],
      ["Special thanks", "Every single day with you"],
    ];
    return `<div class="roll"><p class="roll-head">${M.title || "Us"}</p>` +
      rows.map(([k, v]) => `<p class="roll-k">${k}</p><p class="roll-v">${v}</p>`).join("") +
      `<p class="roll-tbc">To be continued…</p></div>`;
  }

  const stopped = (tok) => tok !== movie.token;
  // Waits ms of movie time: stands still while paused, ends early on Skip
  function hold(ms, tok, skippable = true) {
    return new Promise((res) => {
      let left = ms;
      (function tick() {
        if (stopped(tok)) return res();
        if (skippable && movie.skip) { movie.skip = false; return res(); }
        if (!movie.paused) left -= 100;
        if (left <= 0) return res();
        setTimeout(tick, 100);
      })();
    });
  }
  async function card(html, ms, tok, cls = "") {
    if (stopped(tok)) return;
    scr.card.className = `scr-card ${cls}`;
    scr.card.innerHTML = html;
    void scr.card.offsetWidth;
    scr.card.classList.add("show");
    movie.skip = false; // a Skip pressed during the fade before doesn't count for this scene
    await hold(ms, tok);
    scr.card.classList.remove("show");
    await hold(800, tok, false);
  }
  const progress = (k) => { scr.bar.style.width = `${(k / (videos.length + 2)) * 100}%`; };

  function loadVideo(i) {
    const path = videos[i]?.src;
    if (!path) return Promise.resolve("");
    if (!movie.loaded[path]) {
      movie.loaded[path] = (typeof window.vaultOpen === "function" && path.startsWith("vault/") ? window.vaultOpen(path) : Promise.resolve(path))
        .catch(() => "");
    }
    return movie.loaded[path];
  }

  // Plays clip i; resolves when it ends, is skipped, or can't play on this device
  async function clip(i, tok) {
    const v = scr.v;
    const slow = setTimeout(() => {
      scr.card.className = "scr-card intro";
      scr.card.innerHTML = `<p class="screen-sub">One moment, the next scene is on its way…</p>`;
      void scr.card.offsetWidth; scr.card.classList.add("show");
    }, 1500);
    const src = await loadVideo(i);
    clearTimeout(slow);
    scr.card.classList.remove("show");
    loadVideo(i + 1); // get the next one ready while this one plays
    if (stopped(tok) || !src) return;
    v.src = src;
    const ok = await new Promise((res) => {
      if (v.readyState >= 2) return res(true);
      const done = (r) => { v.removeEventListener("loadeddata", y); v.removeEventListener("error", n); res(r); };
      const y = () => done(true), n = () => done(false);
      v.addEventListener("loadeddata", y); v.addEventListener("error", n);
    });
    if (!ok || stopped(tok)) return;
    if (isPlaying()) { musicWasOn = true; setMusic(false); }
    movie.inClip = true;
    try { if (!movie.paused) await v.play(); }
    catch (e) {
      // The browser wants a tap before sound plays: wait for Play
      movie.paused = true; setButtons();
      await new Promise((res) => { (function w() { if (stopped(tok) || !movie.paused) return res(); setTimeout(w, 150); })(); });
      if (stopped(tok)) return;
      try { await v.play(); } catch { movie.inClip = false; return; }
    }
    const d = videos[i].date;
    scr.caption.innerHTML = `<small>Scene ${i + 1}</small>${d ? `<span>${d}</span>` : ""}`;
    movie.skip = false;
    scr.s.classList.add("playing", "captioned");
    clearTimeout(movie.capTimer);
    movie.capTimer = setTimeout(() => scr.s.classList.remove("captioned"), 3800);
    await new Promise((res) => {
      const fin = () => { v.removeEventListener("ended", fin); v.removeEventListener("error", fin); res(); };
      v.addEventListener("ended", fin); v.addEventListener("error", fin);
      (function w() { if (stopped(tok)) return fin(); if (movie.skip) { movie.skip = false; return fin(); } setTimeout(w, 150); })();
    });
    scr.s.classList.remove("playing", "captioned");
    await hold(900, tok, false); // fade through black
    v.pause();
    movie.inClip = false;
  }

  async function runMovie() {
    const tok = ++movie.token;
    Object.assign(movie, { started: true, done: false, paused: false, skip: false });
    scr.s.classList.add("rolling");
    scr.s.classList.remove("finished");
    walkStage.classList.add("movie-on");
    setButtons();
    scr.card.classList.remove("show");
    progress(0);
    await hold(900, tok, false);

    // Opening: film-leader countdown, then the titles
    scr.leader.classList.add("show");
    for (const n of [3, 2, 1]) {
      if (stopped(tok)) return;
      scr.leader.dataset.n = n; movie.skip = false;
      scr.leader.classList.remove("tick"); void scr.leader.offsetWidth; scr.leader.classList.add("tick");
      await hold(1000, tok);
    }
    scr.leader.classList.remove("show");
    await card(`<p class="presents">${M.presents || "With love"}</p>`, 2600, tok, "intro");
    await card(`<p class="eyebrow">${M.tagline || "A little movie"}</p><p class="screen-title big">${M.title || "Us"}</p>`, 3600, tok, "intro");
    await card(`<p class="eyebrow">Starring</p><p class="screen-title">${M.starring || C.fullName || nick}</p>`, 2800, tok, "intro");
    progress(1);

    for (let i = 0; i < videos.length; i++) {
      if (stopped(tok)) return;
      await clip(i, tok);
      progress(i + 2);
    }
    if (stopped(tok)) return;

    // Ending: The End, the credits roll, then her birthday card
    if (musicWasOn && !isPlaying()) setMusic(true);
    await card(`<p class="screen-title big">The End</p><p class="screen-sub">…or really, just the beginning</p>`, 3400, tok, "intro");
    if (stopped(tok)) return;
    scr.credits.classList.remove("roll-on"); void scr.credits.offsetWidth;
    scr.credits.classList.add("roll-on");
    await hold(17000, tok);
    scr.credits.classList.remove("roll-on");
    if (stopped(tok)) return;
    progress(videos.length + 2);
    scr.card.className = "scr-card intro";
    scr.card.innerHTML = `<p class="eyebrow">Fin</p><p class="screen-title">Happy birthday, ${nick}</p><p class="screen-sub">I love you so much</p>`;
    void scr.card.offsetWidth; scr.card.classList.add("show");
    movie.done = true;
    walkStage.classList.remove("movie-on");
    scr.s.classList.add("finished");
    setButtons();
  }

  function setButtons() {
    if (!videos.length) { playBtn.hidden = skipBtn.hidden = true; return; }
    playBtn.hidden = movie.done;
    skipBtn.hidden = !movie.started;
    playBtn.textContent = !movie.started ? "▶ Start the movie" : movie.paused ? "▶ Play" : "❚❚ Pause";
    skipBtn.textContent = movie.done ? "↺ Watch again" : "Skip ›";
  }
  function setPaused(p) {
    movie.paused = p;
    scr.s.classList.toggle("paused", p);
    if (movie.inClip) {
      if (p) scr.v.pause();
      else { if (isPlaying()) { musicWasOn = true; setMusic(false); } scr.v.play().catch(() => {}); }
    }
    setButtons();
  }

  async function seated(on) {
    if (!scr || on === movie.seated) return;
    movie.seated = on;
    cinemaUI.hidden = !on || !videos.length;
    walkStage.classList.toggle("seated", on);
    document.body.classList.toggle("at-movie", on); // no hearts or confetti drifting over the film
    if (!videos.length) return;
    if (on) {
      if (!movie.started) runMovie();
      else if (!movie.done && movie.autoPaused) { movie.autoPaused = false; setPaused(false); }
    } else if (movie.started && !movie.done && !movie.paused) {
      // She stood up: pause, and carry on when she sits back down
      movie.autoPaused = true; setPaused(true);
      if (musicWasOn && !isPlaying()) setMusic(true);
    }
  }
  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!movie.started) { runMovie(); return; }
    movie.autoPaused = false;
    setPaused(!movie.paused);
  });
  skipBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (movie.done) { runMovie(); return; }
    if (movie.paused) setPaused(false);
    movie.skip = true;
  });
  setButtons();

  /* ---------- Walking up to a frame ---------- */
  function animateTo(pose, ms, done) {
    cancelAnimationFrame(tween);
    const from = { ...eye }, t0 = performance.now();
    if (reduceMotion) ms = 1;
    (function step(now) {
      const t = ease(Math.min(1, (now - t0) / ms));
      for (const k of ["x", "y", "z", "yaw", "pitch"]) eye[k] = from[k] + (pose[k] - from[k]) * t;
      render();
      if (t < 1) tween = requestAnimationFrame(step); else done && done();
    })(t0);
  }
  function alignStage() {
    // Bring the whole gallery onto the screen before looking around or walking up to a frame
    const r = walkTrack.getBoundingClientRect();
    if (r.top > 0) scrollTo({ top: scrollY + r.top, behavior: "instant" });
  }
  function focusFrame(i) {
    if (!walk) return;
    alignStage();
    if (mode === "walk") Object.assign(eye, pathPose());
    i = (i + photos.length) % photos.length;
    const first = mode === "walk";
    mode = "flying"; focusIndex = i;
    walkStage.classList.add("focusing");
    walkUI.hidden = false;
    walkCount.textContent = `${String(i + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
    animateTo(framePose(i), first ? 1500 : 1250, () => { mode = "focus"; render(); });
  }
  function stepBack() {
    if (mode === "walk") return;
    mode = "flying";
    look = { yaw: 0, pitch: 0 };
    walkUI.hidden = true;
    walkStage.classList.remove("focusing");
    animateTo(pathPose(), 1300, () => { mode = "walk"; focusIndex = -1; followScroll(); });
  }
  $("#walk-close").addEventListener("click", (e) => { e.stopPropagation(); stepBack(); });
  $("#walk-prev").addEventListener("click", (e) => { e.stopPropagation(); focusFrame(focusIndex - 1); });
  $("#walk-next").addEventListener("click", (e) => { e.stopPropagation(); focusFrame(focusIndex + 1); });
  walkStage.addEventListener("click", () => { if (mode === "focus" && !dragged) stepBack(); });

  // While standing at a frame, the page doesn't scroll: the wheel moves between frames instead
  let wheelGate = 0;
  addEventListener("wheel", (e) => {
    if (mode === "walk") return;
    e.preventDefault();
    if (mode !== "focus" || performance.now() < wheelGate || Math.abs(e.deltaY) < 10) return;
    wheelGate = performance.now() + 900;
    focusFrame(focusIndex + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  addEventListener("touchmove", (e) => { if (mode !== "walk") e.preventDefault(); }, { passive: false });
  addEventListener("keydown", (e) => {
    if (mode === "walk") return;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
    if (mode !== "focus") return;
    if (e.key === "Escape") stepBack();
    if (e.key === "ArrowRight" || e.key === "ArrowDown") focusFrame(focusIndex + 1);
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") focusFrame(focusIndex - 1);
  });

  // Drag to look around (a little up and down too with a mouse); swipe between frames when close up
  let drag = null, dragged = false;
  walkStage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".walk-ui button, .walk-gyro, .cinema-ui button")) return;
    alignStage();
    drag = { x: e.clientX, y: e.clientY, yaw: look.yaw, pitch: look.pitch, mouse: e.pointerType === "mouse" };
    dragged = false;
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) dragged = true;
    if (mode !== "walk" || !dragged) return;
    walkStage.classList.add("dragging");
    look.yaw = clamp(drag.yaw - dx * 0.22, -85 - gyro.yaw, 85 - gyro.yaw);
    if (drag.mouse) look.pitch = clamp(drag.pitch + dy * 0.12, -20, 20);
    followScroll();
  });
  addEventListener("pointerup", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (mode === "focus" && Math.abs(dx) > 50) focusFrame(focusIndex + (dx < 0 ? 1 : -1));
    drag = null;
    walkStage.classList.remove("dragging");
    setTimeout(() => { dragged = false; }, 0);
  });
  addEventListener("pointercancel", () => { drag = null; dragged = false; walkStage.classList.remove("dragging"); });

  // On a phone: turn the phone to look around, like wearing VR glasses
  let gyroBase = null;
  function onTilt(e) {
    if (e.alpha == null) return;
    if (gyroBase === null) gyroBase = { a: e.alpha, b: e.beta };
    let da = e.alpha - gyroBase.a;
    if (da > 180) da -= 360; if (da < -180) da += 360;
    gyro = { yaw: clamp(-da, -85, 85), pitch: clamp((e.beta - gyroBase.b) * 0.6, -20, 20) };
    followScroll();
  }
  if (window.DeviceOrientationEvent && matchMedia("(pointer: coarse)").matches) {
    gyroBtn.hidden = false;
    gyroBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (gyroBtn.classList.contains("on")) {
        removeEventListener("deviceorientation", onTilt);
        gyroBtn.classList.remove("on"); gyroBtn.textContent = "Look around by moving your phone";
        gyro = { yaw: 0, pitch: 0 }; gyroBase = null; followScroll();
        return;
      }
      try {
        if (typeof DeviceOrientationEvent.requestPermission === "function" &&
            (await DeviceOrientationEvent.requestPermission()) !== "granted") return;
      } catch { return; }
      gyroBase = null;
      addEventListener("deviceorientation", onTilt);
      gyroBtn.classList.add("on"); gyroBtn.textContent = "Moving the phone looks around · tap to stop";
    });
  }

  buildWalk();
  let walkQueued = false;
  addEventListener("scroll", () => {
    if (walkQueued) return;
    walkQueued = true;
    requestAnimationFrame(() => {
      walkQueued = false;
      const r = walkTrack.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
      followScroll();
    });
  }, { passive: true });
  let walkResize = null;
  addEventListener("resize", () => { clearTimeout(walkResize); walkResize = setTimeout(buildWalk, 200); });

  // In the full-screen photo view, the mouse wheel moves between photos too
  let wheelLock = 0;
  lb.addEventListener("wheel", (e) => {
    e.preventDefault();
    const now = performance.now();
    if (now < wheelLock || Math.abs(e.deltaY) < 12) return;
    wheelLock = now + 450;
    showLB(lbIndex + (e.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  $("#again-btn").addEventListener("click", () => { cannons(); rain(2500); });

  /* =================== PAUSE WHAT'S OFF SCREEN =================== */
  const offIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle("off-screen", !en.isIntersecting));
  }, { rootMargin: "300px 0px" });
  document.querySelectorAll("main > section, main > footer").forEach((el) => offIO.observe(el));

  /* =================== SCROLL REVEALS =================== */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal, .photo, .card, .tl-item").forEach((el) => io.observe(el));
  onScroll();
  };
})();
