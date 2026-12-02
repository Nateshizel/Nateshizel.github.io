/* ==========================================================================
   Nathan's House — interactive layer
   The pages are complete HTML without this file. This script adds the extras:
   tour memory, floor-plan previews, the room picker, the command bar, the
   light switch, blueprint mode, keyboard walking, Riley, and a few secrets.
   Room data comes from _data/rooms.yml via the #site-data JSON in the footer.
   ========================================================================== */
(() => {
  "use strict";

  const DATA = (() => { try { return JSON.parse(document.getElementById("site-data").textContent); } catch { return { base: "/", rooms: [], posts: [] }; } })();
  const ROOMS = DATA.rooms.slice().sort((a, b) => a.n - b.n);
  const page = document.body.dataset.room || "home";
  const current = ROOMS.find(r => r.slug === page) || null;
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const go = url => { location.href = url; };

  // ---- Safe storage (works even when storage is blocked) ----------------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("nh:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("nh:" + k, JSON.stringify(v)); } catch { /* ignore */ } },
  };
  const session = {
    get(k) { try { return sessionStorage.getItem("nh:" + k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem("nh:" + k, v); } catch { /* ignore */ } },
  };

  // ---- Toast -------------------------------------------------------------
  function toast(msg) {
    $$(".toast").forEach(t => t.remove());
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 3800);
  }

  // ---- Tour memory -------------------------------------------------------
  let visited = store.get("visited", []).filter(s => ROOMS.some(r => r.slug === s));
  if (current && !visited.includes(current.slug)) {
    visited.push(current.slug);
    store.set("visited", visited);
    if (visited.length === ROOMS.length) setTimeout(() => toast("🏠 You've toured the whole house. Thanks for visiting!"), 600);
  }
  function paintVisited() {
    $$(".tour-chip i").forEach(i => i.classList.toggle("on", visited.includes(i.dataset.slug)));
    $$(".tour-count b").forEach(b => { b.textContent = visited.length; });
    $$(".tour-chip").forEach(c => c.setAttribute("aria-label", `Tour progress: ${visited.length} of ${ROOMS.length} rooms visited. Open the floor plan.`));
    $$(".plan .room").forEach(a => a.classList.toggle("seen", visited.includes(a.dataset.slug)));
    $$(".room-index li[data-slug]").forEach(li => li.classList.toggle("seen", visited.includes(li.dataset.slug)));
  }

  // ---- Plans: compact labels on small renderings ------------------------
  function sizePlans() {
    $$("svg.plan").forEach(svg => {
      const fit = () => svg.classList.toggle("compact", svg.getBoundingClientRect().width < 520);
      fit();
      if ("ResizeObserver" in window) new ResizeObserver(fit).observe(svg);
    });
  }

  // ---- Home: hovering a room previews it in the side panel --------------
  function planPreview() {
    const host = $("[data-plan-info]");
    if (!host) return;
    const panel = $(host.dataset.planInfo);
    const nextUnseen = ROOMS.find(r => !visited.includes(r.slug));
    const fill = (r, idle) => {
      const label = idle
        ? (visited.length === 0 ? "Suggested first room" : nextUnseen ? "Suggested next room" : "Tour complete. Revisit a favorite")
        : "Room " + pad(r.n) + " · " + esc(r.kicker);
      panel.innerHTML = `
        <div class="kicker">${label}</div>
        <div class="info-num">${pad(r.n)}</div>
        <h3>${esc(r.room)}</h3>
        <p class="info-title">${esc(r.title)}</p>
        <p>${esc(r.blurb)}</p>
        <a class="btn solid" href="${r.url}">Enter ${esc(r.room)} →</a>
        ${visited.includes(r.slug) ? `<p class="seen-note">● You've been here</p>` : ""}`;
    };
    const idle = () => fill(nextUnseen || ROOMS[0], true);
    idle();
    $$(".room", host).forEach(a => {
      const r = ROOMS.find(x => x.slug === a.dataset.slug);
      a.addEventListener("mouseenter", () => fill(r));
      a.addEventListener("focus", () => fill(r));
    });
    $("svg", host).addEventListener("mouseleave", idle);
  }

  // ---- Room picker dialog -------------------------------------------------
  const planDialog = $(".plan-dialog");
  function openPlan() {
    if (!planDialog || !planDialog.showModal) return false;
    closeCmd(); planDialog.showModal(); return true;
  }
  function wirePlanDialog() {
    if (!planDialog) return;
    $$("[data-open-plan]").forEach(a => a.addEventListener("click", e => { if (openPlan()) e.preventDefault(); }));
    $("[data-close]", planDialog).addEventListener("click", () => planDialog.close());
    planDialog.addEventListener("click", e => { if (e.target === planDialog) planDialog.close(); });
  }

  // ---- Light switch & blueprint mode -----------------------------------------
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => (root.dataset.theme || (systemDark.matches ? "dark" : "light")) === "dark";
  function paintLights() {
    root.classList.toggle("lights-off", isDark());
    $$("[data-light]").forEach(b => {
      b.setAttribute("aria-pressed", String(!isDark()));
      b.title = isDark() ? "Turn the lights on (light mode)" : "Turn the lights off (dark mode)";
    });
  }
  function toggleLights() {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next; store.set("theme", next); paintLights();
    toast(next === "dark" ? "🌙 Lights off." : "💡 Lights on.");
  }
  function toggleBlueprint() {
    const on = root.classList.toggle("blueprint");
    store.set("blueprint", on);
    toast(on ? "📐 Blueprint mode on. Turn it off from the command bar ( / )." : "Blueprint mode off.");
  }

  // ---- Command bar ---------------------------------------------------------
  let cmdEl = null, cmdItems = [], cmdSel = 0;
  function commands() {
    const stories = DATA.posts.filter(p => p.section === "Gazette");
    const list = [{ label: "Front door", hint: "Home", keys: "home index", run: () => go(DATA.base) }];
    ROOMS.forEach(r => list.push({ label: `${pad(r.n)} ${r.room}: ${r.title}`, hint: "Room", keys: r.slug + " " + r.kicker, run: () => go(r.url) }));
    DATA.posts.forEach(p => list.push({ label: p.title, hint: p.section, keys: p.date, run: () => go(p.url) }));
    list.push(
      { label: isDark() ? "Turn the lights on" : "Turn the lights off", hint: "Action", keys: "theme dark light mode switch", run: toggleLights },
      { label: root.classList.contains("blueprint") ? "Exit blueprint mode" : "Blueprint mode", hint: "Action", keys: "blueprint wireframe drawing", run: toggleBlueprint },
      { label: "Random Gazette story", hint: "Action", keys: "surprise satire news", run: () => { if (stories.length) go(stories[Math.floor(Math.random() * stories.length)].url); } },
      { label: "Call Riley", hint: "Action", keys: "dog woof pet", run: () => rileyRun(true) },
      { label: "Copy my email address", hint: "Action", keys: "contact mail", run: () => copy(DATA.email, "📋 Email copied.") },
      { label: "Sign the guestbook", hint: "Page", keys: "comment note", run: () => go(DATA.base + "#guestbook") },
      { label: "Renovations (changelog)", hint: "Page", keys: "history version updates", run: () => go(DATA.base + "renovations/") },
      { label: "RSS feed", hint: "Page", keys: "subscribe feed", run: () => go(DATA.base + "feed.xml") },
      { label: "View the source on GitHub", hint: "Link", keys: "code repo", run: () => go(DATA.repo) },
      { label: "Reset my tour progress", hint: "Action", keys: "clear visited", run: () => { visited = []; store.set("visited", []); paintVisited(); toast("Tour reset. Fresh eyes!"); } },
    );
    return list;
  }
  function score(item, q) {
    if (!q) return 1;
    const hay = (item.label + " " + (item.keys || "") + " " + item.hint).toLowerCase();
    const at = hay.indexOf(q);
    const bonus = item.hint === "Room" ? 60 : 0;
    if (at !== -1) return 200 - Math.min(at, 150) + bonus;
    let i = 0;
    for (const ch of hay) { if (ch === q[i]) i++; if (i === q.length) return 10; }
    return 0;
  }
  function buildCmd() {
    cmdEl = document.createElement("dialog");
    cmdEl.className = "cmd";
    cmdEl.setAttribute("aria-label", "Command bar");
    cmdEl.innerHTML = `
      <div class="cmd-input-row"><span aria-hidden="true">/</span>
        <input type="text" placeholder="Go to a room, find a story, flip the lights…" aria-label="Command" autocomplete="off" spellcheck="false"
          role="combobox" aria-expanded="true" aria-controls="cmd-list"></div>
      <ul id="cmd-list" role="listbox"></ul>
      <div class="cmd-foot"><span>↑↓ choose</span><span>↵ go</span><span>esc close</span></div>`;
    document.body.appendChild(cmdEl);
    const input = $("input", cmdEl), ul = $("ul", cmdEl);
    const render = () => {
      const q = input.value.trim().toLowerCase();
      cmdItems = commands().map((c, i) => ({ c, s: score(c, q), i })).filter(x => x.s > 0)
        .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 40).map(x => x.c);
      cmdSel = Math.min(cmdSel, Math.max(0, cmdItems.length - 1));
      ul.innerHTML = cmdItems.length
        ? cmdItems.map((c, i) => `<li role="option" id="cmd-${i}" aria-selected="${i === cmdSel}" data-i="${i}"><span class="cmd-label">${esc(c.label)}</span><small>${esc(c.hint)}</small></li>`).join("")
        : `<li class="cmd-empty">Nothing in the house matches “${esc(input.value)}”.</li>`;
      input.setAttribute("aria-activedescendant", cmdItems.length ? "cmd-" + cmdSel : "");
      const sel = $(`[data-i="${cmdSel}"]`, ul);
      if (sel) sel.scrollIntoView({ block: "nearest" });
    };
    const run = i => { const c = cmdItems[i]; if (!c) return; closeCmd(); c.run(); };
    input.addEventListener("input", () => { cmdSel = 0; render(); });
    input.addEventListener("keydown", e => {
      const n = Math.max(1, cmdItems.length);
      if (e.key === "ArrowDown") { cmdSel = (cmdSel + 1) % n; render(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { cmdSel = (cmdSel - 1 + n) % n; render(); e.preventDefault(); }
      else if (e.key === "Enter") { run(cmdSel); e.preventDefault(); }
    });
    ul.addEventListener("click", e => { const li = e.target.closest("[data-i]"); if (li) run(+li.dataset.i); });
    ul.addEventListener("mousemove", e => { const li = e.target.closest("[data-i]"); if (li && +li.dataset.i !== cmdSel) { cmdSel = +li.dataset.i; render(); } });
    cmdEl.addEventListener("click", e => { if (e.target === cmdEl) closeCmd(); });
    cmdEl._render = render;
  }
  function openCmd() {
    if (!cmdEl) buildCmd();
    if (planDialog && planDialog.open) planDialog.close();
    const input = $("input", cmdEl);
    input.value = ""; cmdSel = 0; cmdEl._render();
    if (cmdEl.showModal) cmdEl.showModal(); else cmdEl.setAttribute("open", "");
    input.focus();
  }
  function closeCmd() { if (cmdEl && cmdEl.open) cmdEl.close(); }

  // ---- Keyboard ------------------------------------------------------------
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konami = 0, typed = "";
  function keyboard() {
    document.addEventListener("keydown", e => {
      const typing = !!(e.target.closest && e.target.closest("input, textarea, select, [contenteditable]"));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); openCmd(); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

      // Secrets
      konami = e.key === KONAMI[konami] ? konami + 1 : (e.key === KONAMI[0] ? 1 : 0);
      if (konami === KONAMI.length) { konami = 0; haloMode(); return; }
      if (/^[a-z]$/i.test(e.key)) { typed = (typed + e.key.toLowerCase()).slice(-5); if (typed === "riley") { rileyRun(true); return; } }

      if ((cmdEl && cmdEl.open) || (e.target.closest && e.target.closest("video, .giscus-frame"))) return;
      if (planDialog && planDialog.open && !/^[0-9]$/.test(e.key)) return;

      // Walking the house
      if (/^[1-9]$/.test(e.key) && ROOMS[+e.key - 1]) go(ROOMS[+e.key - 1].url);
      else if (e.key === "0") go(DATA.base);
      else if (current && konami === 0 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const i = ROOMS.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
        go(ROOMS[i] ? ROOMS[i].url : DATA.base);
      }
    });
  }

  // ---- Easter eggs ------------------------------------------------------
  function haloMode() {
    root.classList.add("halo");
    toast("🟢 Spartan Riley reporting for duty. Finish the fight.");
    setTimeout(() => root.classList.remove("halo"), 10000);
  }
  function rileyRun(force) {
    if ((reduceMotion && !force) || $(".riley-run")) return;
    const b = document.createElement("button");
    b.className = "riley-run"; b.type = "button"; b.textContent = "🐕";
    b.setAttribute("aria-label", "Riley is running by. Click to give Riley a pet.");
    if (reduceMotion) b.style.animationDuration = "20s";
    b.addEventListener("click", () => {
      const n = store.get("pets", 0) + 1; store.set("pets", n);
      toast(`🐾 Riley says hi. That's ${n} pet${n === 1 ? "" : "s"} so far.`);
      b.remove(); updatePetCount();
    });
    b.addEventListener("animationend", () => b.remove());
    document.body.appendChild(b);
  }
  function scheduleRiley() {
    if (reduceMotion || session.get("riley")) return;
    setTimeout(() => { if (document.hidden) return; session.set("riley", "1"); rileyRun(); }, 25000);
  }
  function consoleArt() {
    try {
      console.log("%c\n      /\\\n     /  \\      Nathan's House\n    /____\\     Built with Jekyll, plain CSS and vanilla JS.\n    | [] |     Looking under the hood? I like you.\n    |____|     Try the Konami code, type \"riley\", or press /\n",
        "font-family: monospace; color: #b8532c");
    } catch { /* ignore */ }
  }

  // ---- Missing-photo placeholders ---------------------------------------
  function placeholders() {
    $$("img[data-ph]").forEach(img => {
      const swap = () => {
        const d = document.createElement("div");
        d.className = "ph"; d.setAttribute("role", "img"); d.setAttribute("aria-label", img.alt || img.dataset.ph);
        const path = (img.getAttribute("src") || "").replace(/^.*?\/?(assets\/)/, "$1");
        d.innerHTML = `<span class="ph-plus" aria-hidden="true">+</span><span class="ph-label">${esc(img.dataset.ph)}</span><code>${esc(path)}</code>`;
        img.replaceWith(d);
      };
      if (img.complete && img.naturalWidth === 0) swap();
      else img.addEventListener("error", swap, { once: true });
    });
  }

  // ---- Build tracker -------------------------------------------------------
  function phases() {
    $$("[data-phases]").forEach(list => {
      const items = $$("[data-status]", list);
      const total = items.reduce((s, li) => s + ({ done: 1, active: 0.5 }[li.dataset.status] || 0), 0);
      const pct = Math.round((total / items.length) * 100);
      const bar = $(list.dataset.phases);
      if (bar) { $(".bar-fill", bar).style.width = pct + "%"; $(".bar-pct", bar).textContent = pct + "%"; }
      items.forEach(li => {
        const label = { done: "Done", active: "In progress", planned: "Planned" }[li.dataset.status] || "Planned";
        li.insertAdjacentHTML("beforeend", `<span class="status s-${li.dataset.status}">${label}</span>`);
      });
    });
  }

  // ---- Riley: pet counter ---------------------------------------------------
  function updatePetCount() {
    const out = $("[data-pet-count]");
    if (!out) return;
    const n = store.get("pets", 0);
    out.textContent = n === 1 ? "1 pet so far" : `${n} pets so far`;
  }
  function petButton() {
    const btn = $("[data-pet]");
    if (!btn) return;
    updatePetCount();
    btn.addEventListener("click", e => {
      store.set("pets", store.get("pets", 0) + 1); updatePetCount();
      const heart = document.createElement("span");
      heart.className = "heart"; heart.textContent = "♥";
      const r = btn.getBoundingClientRect();
      heart.style.left = (e.clientX || r.left + r.width / 2) + "px";
      heart.style.top = (e.clientY || r.top) + "px";
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1100);
    });
  }

  // ---- Gazette: section filter -------------------------------------------
  function gazetteFilter() {
    const btns = $$(".section-btn");
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => x.classList.toggle("active", x === b));
      const f = b.dataset.filter;
      $$(".paper .story").forEach(s => {
        s.hidden = f !== "all" && !s.dataset.tags.split(" ").includes(f);
        s.classList.add("in");
      });
    }));
  }

  // ---- Copying -------------------------------------------------------------
  function copy(text, msg) {
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => toast(msg), () => prompt("Copy this:", text));
    else prompt("Copy this:", text);
  }
  function copyLink() {
    $$("[data-copy-link]").forEach(b => {
      b.hidden = false;
      b.addEventListener("click", () => copy(location.href.split("#")[0], "🔗 Link copied."));
    });
  }

  // ---- Line field (footer art) ----------------------------------------------
  function lineField(canvas, spacing) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, pts = [], mouse = null, visible = true;
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      const cols = Math.max(2, Math.floor(w / spacing)), rows = Math.max(2, Math.floor(h / spacing));
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) pts.push({ x: (w / cols) * (i + .5), y: (h / rows) * (j + .5), a: 0 });
    }
    function draw(t) {
      if (visible || reduceMotion) {
        const color = getComputedStyle(document.body).color;
        const accent = getComputedStyle(root).getPropertyValue("--accent");
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1.2; ctx.lineCap = "round";
        const len = spacing * 0.32;
        for (const p of pts) {
          const target = mouse ? Math.atan2(mouse.y - p.y, mouse.x - p.x)
            : Math.sin(p.x * 0.012 + t * 0.0004) * 1.6 + Math.cos(p.y * 0.015 - t * 0.0003) * 1.2;
          const d = Math.atan2(Math.sin(target - p.a), Math.cos(target - p.a));
          p.a += reduceMotion ? d : d * 0.08;
          ctx.strokeStyle = mouse && Math.hypot(mouse.x - p.x, mouse.y - p.y) < spacing * 2.2 ? accent : color;
          const dx = Math.cos(p.a) * len, dy = Math.sin(p.a) * len;
          ctx.beginPath(); ctx.moveTo(p.x - dx, p.y - dy); ctx.lineTo(p.x + dx, p.y + dy); ctx.stroke();
        }
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    }
    window.addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX > r.left - 150 && e.clientX < r.right + 150 && e.clientY > r.top - 150 && e.clientY < r.bottom + 150;
      mouse = inside ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
      if (reduceMotion) draw(0);
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
    window.addEventListener("resize", () => { resize(); if (reduceMotion) draw(0); });
    resize();
    requestAnimationFrame(draw);
  }

  // ---- Reveal on scroll -------------------------------------------------------
  function reveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(el => el.classList.add("in")); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(el => io.observe(el));
  }

  // ---- Boot ---------------------------------------------------------------------
  root.classList.add("js");
  $$("[data-cmd-open], [data-light]").forEach(b => { b.hidden = false; });
  $$("[data-cmd-open]").forEach(b => b.addEventListener("click", openCmd));
  $$("[data-light]").forEach(b => b.addEventListener("click", toggleLights));
  if (systemDark.addEventListener) systemDark.addEventListener("change", paintLights);
  paintLights();
  paintVisited();
  sizePlans();
  planPreview();
  wirePlanDialog();
  placeholders();
  phases();
  petButton();
  gazetteFilter();
  copyLink();
  keyboard();
  reveal();
  lineField($(".footer-field canvas"), 40);
  scheduleRiley();
  consoleArt();
})();
