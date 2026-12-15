// =====================================================================
// Portfolio village: an original top-down pixel world drawn with canvas.
// Walk (arrows/WASD), click/tap to path-find, or use the Jump-to buttons.
// Each building opens one portfolio section in a window.
// =====================================================================
(() => {
  const W = 480, H = 320, CS = 8;                 // world size, path-grid cell size
  const canvas = document.getElementById("map");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  // ---------- Buildings (each maps to a section of the portfolio) ----------
  const BW = 80, BH = 64;
  const buildings = [
    { id: "about",   label: "About",        title: "About Me",              x: 40,  y: 24,  roof: "#3b6ea5", roofD: "#2f5886", wall: "#eadfca", el: () => document.getElementById("top") },
    { id: "skills",  label: "Skills",       title: "Skills Library",        x: 200, y: 24,  roof: "#2e8b6e", roofD: "#23705a", wall: "#e6dcc3", el: () => document.getElementById("skills") },
    { id: "works",   label: "Sample Works", title: "Sample Works",          x: 360, y: 24,  roof: "#c9792b", roofD: "#a45f1f", wall: "#eadbbd", el: () => document.getElementById("projects") },
    { id: "docs",    label: "Documents",    title: "Documentation Archive", x: 40,  y: 176, roof: "#b8434f", roofD: "#933540", wall: "#efe0d6", el: () => document.getElementById("writing") },
    { id: "edu",     label: "Education",    title: "School: Education",     x: 200, y: 176, roof: "#7a4fa3", roofD: "#613c84", wall: "#e3d9ea", el: () => document.getElementById("education") },
    { id: "contact", label: "Contacts",     title: "Post Office: Contacts", x: 360, y: 176, roof: "#2b3a67", roofD: "#1f2b4d", wall: "#dfe4ee", el: () => document.getElementById("contact") },
  ];
  buildings.forEach(b => {
    b.w = BW; b.h = BH; b.cx = b.x + BW / 2;
    b.trigger = { x: b.cx - 14, y: b.y + BH, w: 28, h: 14 };   // spot below the door
    b.mark = document.createComment(b.id);
  });
  const byId = Object.fromEntries(buildings.map(b => [b.id, b]));

  // ---------- Scenery ----------
  const treePos = [[10,28],[10,62],[128,28],[176,30],[288,30],[292,62],[340,32],[456,28],[456,62],
    [10,130],[10,158],[10,190],[10,224],[130,134],[186,150],[290,150],[340,136],[458,185],[458,222],
    [130,190],[182,214],[290,190],[342,214],[14,288],[96,296],[300,292],[390,290],[448,294]];
  const trees = treePos.map(([x, y]) => ({ x, y }));
  const pond = { x: 392, y: 128, w: 64, h: 40 };
  const fountain = { x: 228, y: 138, w: 24, h: 20 };

  const obstacles = [
    ...buildings.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h })),
    ...trees.map(t => ({ x: t.x + 2, y: t.y + 5, w: 12, h: 11 })),
    pond, fountain,
  ];
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const inBounds = (x, y) => x >= 8 && x <= W - 8 && y >= 12 && y <= H - 4;
  const collides = (x, y) => !inBounds(x, y) || obstacles.some(o => hit({ x: x - 4, y: y - 3, w: 8, h: 6 }, o));

  // ---------- Tiny deterministic random for the grass ----------
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rand = rng(7);

  // ---------- Pre-rendered static background ----------
  function mk(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; }

  function drawCobble(g, x, y, w, h) {
    g.fillStyle = "#c9a37a"; g.fillRect(x, y, w, h);
    g.fillStyle = "#b58b62";
    for (let j = y; j < y + h; j += 8) for (let i = x; i < x + w; i += 8) {
      g.fillRect(i, j, 8, 1); g.fillRect(i + ((j / 8) % 2 ? 4 : 0), j, 1, 8);
    }
    g.fillStyle = "#d9b88f";
    for (let k = 0; k < w * h / 90; k++) g.fillRect(x + (rand() * w | 0), y + (rand() * h | 0), 2, 1);
  }

  function drawBuilding(g, b) {
    const { x, y, w, h, cx } = b;
    // wall
    g.fillStyle = b.wall; g.fillRect(x, y + 24, w, h - 24);
    g.fillStyle = "rgba(0,0,0,.10)"; g.fillRect(x, y + h - 4, w, 4);
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x, y + 24, 2, h - 24);
    // roof with stripes and overhang
    g.fillStyle = b.roof; g.fillRect(x - 3, y, w + 6, 26);
    g.fillStyle = b.roofD; for (let j = y + 4; j < y + 26; j += 6) g.fillRect(x - 3, j, w + 6, 2);
    g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(x - 3, y, w + 6, 2);
    g.fillStyle = "rgba(0,0,0,.30)"; g.fillRect(x - 3, y + 26, w + 6, 3);
    // sign plaque
    g.fillStyle = "#5a4632"; g.fillRect(cx - 29, y + 30, 58, 12);
    g.fillStyle = "#f4ead0"; g.fillRect(cx - 28, y + 31, 56, 10);
    g.fillStyle = "#2b2118"; g.font = "bold 7px monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(b.label, cx, y + 36.5);
    // windows
    [x + 8, x + w - 22].forEach(wx => {
      g.fillStyle = "#5a4632"; g.fillRect(wx, y + 46, 14, 12);
      g.fillStyle = "#ffe7a1"; g.fillRect(wx + 1, y + 47, 12, 10);
      g.fillStyle = "#5a4632"; g.fillRect(wx + 6, y + 47, 2, 10); g.fillRect(wx + 1, y + 51, 12, 1);
    });
    // door and doormat
    g.fillStyle = "#3b2a1c"; g.fillRect(cx - 9, y + h - 21, 18, 21);
    g.fillStyle = "#7b5636"; g.fillRect(cx - 7, y + h - 19, 14, 19);
    g.fillStyle = "#f3c64a"; g.fillRect(cx + 3, y + h - 10, 2, 2);
    g.fillStyle = "#8a2f2f"; g.fillRect(cx - 12, y + h + 1, 24, 5);
    g.fillStyle = "#a94444"; g.fillRect(cx - 12, y + h + 1, 24, 1);
  }

  function buildBackground() {
    const [c, g] = mk(W, H);
    // grass
    const greens = ["#3f7d3a", "#3a7536", "#448540"];
    for (let j = 0; j < H; j += 4) for (let i = 0; i < W; i += 4) { g.fillStyle = greens[(rand() * 3) | 0]; g.fillRect(i, j, 4, 4); }
    for (let k = 0; k < 260; k++) { g.fillStyle = rand() > .5 ? "#2f6a2e" : "#5ea457"; g.fillRect((rand() * W) | 0, (rand() * H) | 0, 1, 2); }
    for (let k = 0; k < 40; k++) { g.fillStyle = ["#f6e27a", "#f4a6c0", "#ffffff"][(rand() * 3) | 0]; g.fillRect((rand() * W) | 0, (rand() * H) | 0, 2, 2); }
    // roads
    drawCobble(g, 0, 92, W, 24);
    drawCobble(g, 0, 244, W, 24);
    drawCobble(g, 148, 116, 24, 128);
    drawCobble(g, 308, 116, 24, 128);
    drawCobble(g, 228, 116, 24, 14);
    drawCobble(g, 220, 126, 40, 40);
    // pond
    g.fillStyle = "#2a5d8f"; g.fillRect(pond.x, pond.y, pond.w, pond.h);
    g.fillStyle = "#3a78b4"; g.fillRect(pond.x + 2, pond.y + 2, pond.w - 4, pond.h - 4);
    g.fillStyle = "#6fb0e6"; for (let k = 0; k < 14; k++) g.fillRect(pond.x + 4 + ((rand() * (pond.w - 14)) | 0), pond.y + 4 + ((rand() * (pond.h - 8)) | 0), 5, 1);
    g.fillStyle = "#2f8f4f"; g.fillRect(pond.x + 10, pond.y + 24, 7, 5); g.fillRect(pond.x + 40, pond.y + 10, 7, 5);
    g.fillStyle = "#f4a6c0"; g.fillRect(pond.x + 13, pond.y + 25, 2, 2);
    // buildings
    buildings.forEach(b => drawBuilding(g, b));
    return c;
  }
  const bg = buildBackground();

  // ---------- Sprites for depth-sorted things ----------
  function buildTree() {
    const [c, g] = mk(16, 20);
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(2, 17, 12, 3);
    g.fillStyle = "#5a3b22"; g.fillRect(6, 12, 4, 7);
    g.fillStyle = "#245c2a"; g.fillRect(3, 6, 10, 8); g.fillRect(1, 4, 14, 6); g.fillRect(4, 1, 8, 5);
    g.fillStyle = "#2f7a36"; g.fillRect(4, 3, 6, 4); g.fillRect(2, 6, 4, 3);
    g.fillStyle = "#4aa152"; g.fillRect(5, 2, 3, 2); g.fillRect(3, 6, 2, 2);
    return c;
  }
  function buildFountain() {
    const [c, g] = mk(24, 24);
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(1, 19, 22, 4);
    g.fillStyle = "#8c929c"; g.fillRect(0, 10, 24, 11);
    g.fillStyle = "#b3b9c4"; g.fillRect(0, 10, 24, 2);
    g.fillStyle = "#3a78b4"; g.fillRect(2, 12, 20, 6);
    g.fillStyle = "#6fb0e6"; g.fillRect(4, 13, 6, 1); g.fillRect(14, 15, 5, 1);
    g.fillStyle = "#8c929c"; g.fillRect(10, 3, 4, 10);
    g.fillStyle = "#cfe9ff"; g.fillRect(11, 0, 2, 5);
    return c;
  }
  const treeSprite = buildTree(), fountainSprite = buildFountain();

  function drawPlayer(g, x, y, dir, step) {
    x = Math.round(x); y = Math.round(y);
    const lift = step ? 1 : 0;
    g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x - 5, y - 1, 10, 3);
    // legs
    g.fillStyle = "#1d2b3a";
    g.fillRect(x - 3, y - 6, 3, 6 - lift); g.fillRect(x, y - 6, 3, 5 + lift);
    g.fillStyle = "#0e0e12"; g.fillRect(x - 3, y - 1 - lift, 3, 1); g.fillRect(x, y - 1 + lift, 3, 1);
    // shirt, arms
    g.fillStyle = "#f2f2f2"; g.fillRect(x - 4, y - 13, 8, 8);
    g.fillStyle = "#dcdcdc"; g.fillRect(x - 5, y - 12, 1, 5); g.fillRect(x + 4, y - 12, 1, 5);
    if (dir === "down") { g.fillStyle = "#111"; g.fillRect(x - 1, y - 13, 2, 6); }
    // head
    g.fillStyle = "#d9a074"; g.fillRect(x - 4, y - 20, 8, 7);
    g.fillStyle = "#2a1a14";
    if (dir === "up") { g.fillRect(x - 5, y - 22, 10, 9); }
    else {
      g.fillRect(x - 5, y - 22, 10, 4); g.fillRect(x - 5, y - 20, 2, 4); g.fillRect(x + 3, y - 20, 2, 4);
      g.fillRect(x - 3, y - 23, 3, 1); g.fillRect(x + 1, y - 23, 3, 1);
      if (dir === "down") { g.fillRect(x - 2, y - 17, 1, 1); g.fillRect(x + 1, y - 17, 1, 1); }
      if (dir === "left") { g.fillRect(x - 3, y - 17, 1, 1); g.fillRect(x - 5, y - 20, 3, 5); }
      if (dir === "right") { g.fillRect(x + 2, y - 17, 1, 1); g.fillRect(x + 2, y - 20, 3, 5); }
    }
  }

  // ---------- State ----------
  const player = { x: 240, y: 296, dir: "up", step: 0, anim: 0, moving: false };
  const keys = new Set();
  let path = [];                // list of {x,y} waypoints
  let goal = null;              // building id we auto-walk to
  let armed = true;             // allowed to auto-open the door we are standing at
  let modalOpen = false;
  let lastFocus = null;
  const visited = new Set();
  const flies = Array.from({ length: 16 }, () => ({ x: rand() * W, y: rand() * H, p: rand() * 6.28, s: .15 + rand() * .2 }));

  // ---------- Path-finding on an 8px grid (4-neighbour BFS) ----------
  const COLS = W / CS, ROWS = H / CS;
  const blocked = new Uint8Array(COLS * ROWS);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) blocked[j * COLS + i] = collides(i * CS + CS / 2, j * CS + CS / 2) ? 1 : 0;
  const cellOf = (x, y) => [Math.min(COLS - 1, Math.max(0, (x / CS) | 0)), Math.min(ROWS - 1, Math.max(0, (y / CS) | 0))];

  function findPath(tx, ty) {
    const [si, sj] = cellOf(player.x, player.y);
    const start = sj * COLS + si, seen = new Int32Array(COLS * ROWS).fill(-2);
    const q = [start]; seen[start] = -1;
    let best = start, bestD = Infinity;
    for (let h = 0; h < q.length; h++) {
      const c = q[h], ci = c % COLS, cj = (c / COLS) | 0;
      const d = (ci * CS + 4 - tx) ** 2 + (cj * CS + 4 - ty) ** 2;
      if (d < bestD) { bestD = d; best = c; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = ci + di, nj = cj + dj;
        if (ni < 0 || nj < 0 || ni >= COLS || nj >= ROWS) continue;
        const n = nj * COLS + ni;
        if (seen[n] !== -2 || blocked[n]) continue;
        seen[n] = c; q.push(n);
      }
    }
    const out = [];
    for (let c = best; c !== -1 && c !== start; c = seen[c]) out.push({ x: (c % COLS) * CS + 4, y: ((c / COLS) | 0) * CS + 4 });
    return out.reverse();
  }

  const inZone = b => { const t = b.trigger; return player.x >= t.x && player.x <= t.x + t.w && player.y >= t.y && player.y <= t.y + t.h + 6; };
  const zoneNow = () => buildings.find(inZone);

  function walkTo(x, y, id) { path = findPath(x, y); goal = id || null; if (id) armed = true; }
  function jumpTo(id) {
    const b = byId[id];
    if (inZone(b)) { openBuilding(id); return; }
    walkTo(b.cx, b.y + b.h + 6, id);
    canvas.focus({ preventScroll: true });
  }

  // ---------- HUD / toast / sound ----------
  const $ = id => document.getElementById(id);
  const toast = $("toast"); let toastT;
  function say(msg, ms = 2200) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("show"), ms); }
  function updateHud() {
    $("lvl").textContent = visited.size + 1;
    $("questCount").textContent = visited.size + "/" + buildings.length;
    $("xpFill").style.width = (visited.size / buildings.length * 100) + "%";
  }

  let soundOn = false, ac = null;
  function tone(f, d, delay = 0, type = "square", vol = .04) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
  $("soundBtn").addEventListener("click", () => {
    soundOn = !soundOn; $("soundBtn").textContent = soundOn ? "Sound on" : "Sound off"; tone(660, .1); tone(880, .12, .09);
  });

  // ---------- Modal: moves the real section into a window and back ----------
  const modal = $("modal"), modalBody = $("modalBody");
  let current = null;
  function openBuilding(id) {
    if (modalOpen) return;
    const b = byId[id], el = b.el();
    current = b; modalOpen = true; path = []; goal = null; keys.clear();
    el.parentNode.insertBefore(b.mark, el);
    modalBody.appendChild(el);
    $("modalTitle").textContent = b.title;
    modal.hidden = false; modalBody.scrollTop = 0;
    lastFocus = document.activeElement; $("modalClose").focus();
    const first = !visited.has(id); visited.add(id); updateHud();
    tone(523, .09); tone(784, .12, .08);
    if (first && visited.size === buildings.length) setTimeout(() => { say("Quest complete! You explored the whole village."); [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, i * .12)); }, 400);
  }
  function closeModal() {
    if (!modalOpen) return;
    const el = current.el(); current.mark.parentNode.insertBefore(el, current.mark);
    modal.hidden = true; modalOpen = false; armed = false;
    if (lastFocus && lastFocus.focus) lastFocus.focus(); canvas.focus({ preventScroll: true });
    tone(392, .1);
  }
  $("modalClose").addEventListener("click", closeModal);
  modal.addEventListener("mousedown", e => { if (e.target === modal) closeModal(); });
  // links like "Contact me" inside a window jump to the matching building
  modal.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    const map = { "#contact": "contact", "#skills": "skills", "#writing": "docs", "#projects": "works", "#education": "edu", "#top": "about" };
    const id = map[a.getAttribute("href")]; if (!id) return;
    closeModal(); setTimeout(() => jumpTo(id), 30);
  });

  // ---------- Input ----------
  const dirKeys = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
  addEventListener("keydown", e => {
    if (!document.body.classList.contains("mode-game")) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (modalOpen) return;
    if (e.target.closest && e.target.closest("button") && (e.key === "Enter" || e.key === " ")) return;
    if (dirKeys[e.key]) { e.preventDefault(); keys.add(dirKeys[e.key]); path = []; goal = null; }
    else if (e.key === "Enter") { const b = zoneNow(); if (b) openBuilding(b.id); }
  });
  addEventListener("keyup", e => { if (dirKeys[e.key]) keys.delete(dirKeys[e.key]); });
  addEventListener("blur", () => keys.clear());

  canvas.addEventListener("pointerdown", e => {
    if (modalOpen) return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    const b = buildings.find(b => x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y && y <= b.y + b.h + 6);
    canvas.focus({ preventScroll: true });
    if (b) jumpTo(b.id); else walkTo(x, y);
  });
  document.querySelectorAll(".jump button").forEach(btn => btn.addEventListener("click", () => jumpTo(btn.dataset.b)));

  // ---------- View switching ----------
  function setMode(m) {
    document.body.classList.toggle("mode-game", m === "game");
    document.body.classList.toggle("mode-plain", m === "plain");
    if (m === "plain") { closeModal(); keys.clear(); scrollTo(0, 0); }
    else canvas.focus({ preventScroll: true });
    try { history.replaceState(null, "", m === "plain" ? "?view=plain" : location.pathname); } catch (e) {}
  }
  $("plainBtn").addEventListener("click", () => setMode("plain"));
  $("playBtn").addEventListener("click", () => setMode("game"));
  if (new URLSearchParams(location.search).get("view") === "plain") setMode("plain");

  // ---------- Main loop ----------
  const SPEED = 80;     // pixels per second
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (document.body.classList.contains("mode-game")) { update(dt, now); draw(now); }
    requestAnimationFrame(frame);
  }

  function update(dt, now) {
    player.moving = false;
    if (!modalOpen) {
      let dx = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0);
      let dy = (keys.has("down") ? 1 : 0) - (keys.has("up") ? 1 : 0);
      if (dx || dy) {
        const n = Math.hypot(dx, dy), sx = dx / n * SPEED * dt, sy = dy / n * SPEED * dt;
        if (!collides(player.x + sx, player.y)) player.x += sx;
        if (!collides(player.x, player.y + sy)) player.y += sy;
        player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
        player.moving = true;
      } else if (path.length) {
        const t = path[0], vx = t.x - player.x, vy = t.y - player.y, d = Math.hypot(vx, vy), s = SPEED * dt;
        if (d <= s) { player.x = t.x; player.y = t.y; path.shift(); }
        else { player.x += vx / d * s; player.y += vy / d * s; }
        if (d > .01) player.dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? "right" : "left") : (vy > 0 ? "down" : "up");
        player.moving = true;
      }
      // fine-walk the last few pixels onto the door step after auto-walking
      if (!path.length && goal && !zoneNow()) {
        const b = byId[goal], vx = b.cx - player.x, vy = b.y + b.h + 6 - player.y, d = Math.hypot(vx, vy);
        if (d > 1) { player.x += vx / d * Math.min(d, SPEED * dt); player.y += vy / d * Math.min(d, SPEED * dt); }
      }
      if (player.moving) { player.anim += dt * 8; player.step = (player.anim | 0) % 2; if ((player.anim | 0) !== (player.lastTick | 0)) tone(110, .03, 0, "triangle", .03); player.lastTick = player.anim; }
      else player.step = 0;

      const z = zoneNow();
      if (!z) armed = true;
      else if (armed && !path.length && (goal === z.id || !goal)) { goal = null; openBuilding(z.id); }
    }
  }

  function draw(now) {
    ctx.drawImage(bg, 0, 0);
    // depth-sorted entities
    const list = trees.map(t => ({ y: t.y + 19, draw: () => ctx.drawImage(treeSprite, t.x, t.y) }));
    list.push({ y: fountain.y + 20, draw: () => ctx.drawImage(fountainSprite, fountain.x - 0, fountain.y - 4) });
    list.push({ y: player.y, draw: () => drawPlayer(ctx, player.x, player.y, player.dir, player.step) });
    list.sort((a, b) => a.y - b.y).forEach(e => e.draw());

    // markers above doors: "!" = not visited, check = visited
    const bob = Math.sin(now / 250) * 1.5;
    buildings.forEach(b => {
      const x = b.cx, y = b.y - 10 + bob, done = visited.has(b.id);
      ctx.fillStyle = "#1b1500"; ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = done ? "#3ddc97" : "#f3c64a"; ctx.fillRect(x - 5, y - 5, 10, 10);
      ctx.fillStyle = "#1b1500";
      if (done) { ctx.fillRect(x - 3, y, 2, 2); ctx.fillRect(x - 1, y + 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2); ctx.fillRect(x + 3 - 1, y - 3, 2, 2); }
      else { ctx.fillRect(x - 1, y - 3, 2, 4); ctx.fillRect(x - 1, y + 2, 2, 2); }
    });
    // "press Enter" hint when standing on a door
    const z = zoneNow();
    if (z && !modalOpen) { ctx.fillStyle = "#0b0f26"; ctx.fillRect(z.cx - 34, z.y + z.h + 22, 68, 11); ctx.fillStyle = "#fff"; ctx.font = "bold 7px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Enter to open", z.cx, z.y + z.h + 27.5); }
    // fireflies
    flies.forEach(f => {
      f.x += Math.cos(f.p) * f.s; f.y += Math.sin(f.p * .7) * f.s; f.p += .02;
      if (f.x < 0) f.x = W; if (f.x > W) f.x = 0; if (f.y < 0) f.y = H; if (f.y > H) f.y = 0;
      ctx.globalAlpha = .35 + .5 * Math.abs(Math.sin(now / 500 + f.p * 3));
      ctx.fillStyle = "#fff6a8"; ctx.fillRect(f.x | 0, f.y | 0, 2, 2); ctx.globalAlpha = 1;
    });
  }

  updateHud();
  say("Welcome! Walk to a door, or use Jump to.", 3500);
  requestAnimationFrame(frame);

  // exposed for testing / debugging
  window.__village = { jumpTo, player, visited, openBuilding, closeModal };
})();
