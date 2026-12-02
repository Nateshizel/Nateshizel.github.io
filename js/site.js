/* ==========================================================================
   Nathan's House — shared site script
   Every page loads this. It builds the shared header, room map, pager and
   footer, and wires up the interactions that connect the pages together.
   To rename a room or change its blurb, edit the ROOMS list below.
   ========================================================================== */
(() => {
  "use strict";

  // ---- The rooms of the house (one page each) ---------------------------
  // rect = [x, y, width, height] on the floor plan (viewBox 800 x 580)
  const ROOMS = [
    { n: 1, slug: "housing",  room: "The Office",         title: "Affordable Housing", kicker: "Professional",
      blurb: "Five years in real estate, helping locate homes for people experiencing homelessness.", rect: [40, 40, 240, 160] },
    { n: 2, slug: "build",    room: "The Workshop",       title: "Building My Home",   kicker: "Professional",
      blurb: "Learning the trades in Agoura Hills so I can build my own house from the ground up.", rect: [40, 200, 260, 160] },
    { n: 3, slug: "code",     room: "The Studio",         title: "Web Development",    kicker: "Professional",
      blurb: "Bootcamp projects, the tools I'm learning, and how this site was built.", rect: [280, 40, 240, 160] },
    { n: 4, slug: "riley",    room: "The Yard",           title: "Riley",              kicker: "Pets",
      blurb: "My co-pilot from Arizona to California. Professional sniffer, cake destroyer.", rect: [40, 400, 340, 140], outside: true },
    { n: 5, slug: "outdoors", room: "The Garden",         title: "Bamboo & Outdoors",  kicker: "Hobbies",
      blurb: "A bamboo project that got out of hand, plus the trails and beaches of SoCal.", rect: [400, 400, 360, 140], outside: true },
    { n: 6, slug: "sports",   room: "The Gym",            title: "Gym & Game Day",     kicker: "Sports",
      blurb: "Training, personal records, and the teams I cheer for.", rect: [540, 200, 220, 160] },
    { n: 7, slug: "music",    room: "The Listening Room", title: "On Repeat",          kicker: "Music",
      blurb: "The record shelf: artists, albums and songs I keep coming back to.", rect: [520, 40, 240, 160] },
    { n: 8, slug: "movies",   room: "The Theater",        title: "Movies & Games",     kicker: "Movies",
      blurb: "My top three films (with strong opinions) and Halo 2 on system link.", rect: [300, 200, 240, 160] },
  ];
  const ORDER = [...ROOMS].sort((a, b) => a.n - b.n);
  const href = r => `${r.slug}.html`;

  const page = document.body.dataset.room || "home";
  const current = ROOMS.find(r => r.slug === page) || null;

  // ---- Safe storage (works even when storage is blocked) ----------------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("nh:" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("nh:" + k, JSON.stringify(v)); } catch { /* ignore */ } },
  };

  // ---- Tour progress -----------------------------------------------------
  let visited = store.get("visited", []).filter(s => ROOMS.some(r => r.slug === s));
  let tourJustFinished = false;
  if (current && !visited.includes(current.slug)) {
    visited.push(current.slug);
    store.set("visited", visited);
    if (visited.length === ROOMS.length) tourJustFinished = true;
  }

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");

  // ---- Floor plan (SVG) --------------------------------------------------
  function planSVG(opts = {}) {
    const rooms = ROOMS.map(r => {
      const [x, y, w, h] = r.rect;
      const isCur = current && current.slug === r.slug;
      const seen = visited.includes(r.slug);
      return `
      <a href="${href(r)}" class="room${isCur ? " current" : ""}${seen ? " seen" : ""}" data-slug="${r.slug}"
         aria-label="Room ${pad(r.n)}: ${esc(r.room)}, ${esc(r.title)}${isCur ? " (you are here)" : ""}">
        <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2"></rect>
        <text class="num" x="${x + 16}" y="${y + 30}">${pad(r.n)}</text>
        ${seen ? `<circle class="check" cx="${x + w - 20}" cy="${y + 22}" r="5"></circle>` : ""}
        <text class="name" x="${x + 16}" y="${y + h - 38}">${esc(r.room)}</text>
        <text class="sub" x="${x + 16}" y="${y + h - 17}">${esc(r.title)}</text>
        ${isCur ? `<text class="here" x="${x + w - 16}" y="${y + h - 17}" text-anchor="end">you are here</text>` : ""}
      </a>`;
    }).join("");

    // bamboo clumps in the garden, a doghouse in the yard
    const bamboo = [[690, 430], [720, 455], [700, 485], [735, 505], [665, 505]]
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="9"></circle><circle cx="${cx}" cy="${cy}" r="3"></circle>`).join("");

    return `
    <svg class="plan${opts.mini ? " mini" : ""}" viewBox="0 0 800 580" role="group" aria-label="Floor plan of the house — each room is a page">
      <defs>
        <pattern id="hatch-${opts.id || "p"}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" class="hatch-line"></line>
        </pattern>
      </defs>
      <g class="deco">
        ${bamboo}
        <path d="M300 445 L325 425 L350 445 V480 H300 Z"></path>
        <path d="M390 402 V545" class="walk"></path>
      </g>
      <g class="rooms">${rooms}</g>
      <g class="walls" aria-hidden="true">
        <path class="iwall" d="M280 40 V95 M280 135 V200 M520 40 V95 M520 135 V200
                               M40 200 H150 M190 200 H400 M440 200 H630 M670 200 H760
                               M300 200 V255 M300 295 V360 M540 200 V255 M540 295 V360"></path>
        <path class="wall" d="M372 360 H40 V40 H760 V360 H408"></path>
        <path class="door" d="M372 360 L372 396 A36 36 0 0 0 408 360"></path>
        <rect class="fence" x="40" y="400" width="340" height="140"></rect>
        <rect class="fence" x="400" y="400" width="360" height="140"></rect>
      </g>
      <a href="index.html" class="front-door" aria-label="Front door (home page)">
        <text x="390" y="568" text-anchor="middle">front door ↑</text>
      </a>
    </svg>`;
  }

  // Make labels readable: on small renderings show only room numbers.
  function watchPlanSize(svg) {
    const fit = () => svg.classList.toggle("compact", svg.getBoundingClientRect().width < 520);
    fit();
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(svg);
  }

  function mountPlans() {
    document.querySelectorAll("[data-plan]").forEach((host, i) => {
      host.innerHTML = planSVG({ mini: host.dataset.plan === "mini", id: "p" + i });
      const svg = host.querySelector("svg");
      watchPlanSize(svg);
      const info = host.dataset.info && document.querySelector(host.dataset.info);
      if (info) wirePlanInfo(svg, info);
    });
  }

  // Home page: hovering/focusing a room previews it in the side panel.
  function wirePlanInfo(svg, panel) {
    const nextUnseen = ORDER.find(r => !visited.includes(r.slug));
    const fill = (r, idle) => {
      panel.innerHTML = `
        <div class="kicker">${idle ? (nextUnseen ? "Suggested next room" : "Tour complete") : "Room " + pad(r.n) + " · " + esc(r.kicker)}</div>
        <div class="info-num">${pad(r.n)}</div>
        <h3>${esc(r.room)}</h3>
        <p class="info-title">${esc(r.title)}</p>
        <p>${esc(r.blurb)}</p>
        <a class="btn solid" href="${href(r)}">Enter ${esc(r.room)} →</a>
        ${visited.includes(r.slug) ? `<p class="seen-note">● You've been here</p>` : ""}`;
    };
    const idle = () => fill(nextUnseen || ORDER[0], true);
    idle();
    svg.querySelectorAll(".room").forEach(a => {
      const r = ROOMS.find(x => x.slug === a.dataset.slug);
      a.addEventListener("mouseenter", () => fill(r));
      a.addEventListener("focus", () => fill(r));
    });
    svg.addEventListener("mouseleave", idle);
  }

  // ---- Shared header -----------------------------------------------------
  function header() {
    const logo = `<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 38 L22 6 L40 38 Z"/><path d="M14 38 V24 L30 38 V24"/></svg>`;
    document.body.insertAdjacentHTML("afterbegin", `
      <a class="skip" href="#main">Skip to content</a>
      <header class="site-header">
        <a class="logo" href="index.html" aria-label="Home — the front door">${logo}</a>
        <nav aria-label="Site">
          <button class="tour-chip" type="button" data-open-plan aria-label="Tour progress: ${visited.length} of ${ROOMS.length} rooms visited. Open the floor plan.">
            <span class="dots">${ORDER.map(r => `<i class="${visited.includes(r.slug) ? "on" : ""}${current && current.slug === r.slug ? " cur" : ""}"></i>`).join("")}</span>
            <span>${visited.length}/${ROOMS.length}</span>
          </button>
          <button class="link-btn" type="button" data-open-plan>Rooms</button>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <dialog class="plan-dialog" aria-label="Floor plan">
        <div class="dialog-head">
          <div><div class="kicker">The house</div><h2>Pick a room</h2></div>
          <button class="link-btn" type="button" data-close>Close ✕</button>
        </div>
        <div class="dialog-body">
          <div class="plan-frame" data-plan="dialog"></div>
          <ol class="room-index compact-index">
            <li><a href="index.html"><span class="ri-num">00</span><span class="ri-title">Front Door</span><span class="ri-room">Home</span></a></li>
            ${ORDER.map(r => `<li><a href="${href(r)}"${current && current.slug === r.slug ? ' aria-current="page"' : ""}>
              <span class="ri-num">${pad(r.n)}</span><span class="ri-title">${esc(r.title)}</span><span class="ri-room">${esc(r.room)}</span></a></li>`).join("")}
          </ol>
        </div>
      </dialog>`);

    const dlg = document.querySelector(".plan-dialog");
    document.querySelectorAll("[data-open-plan]").forEach(b => b.addEventListener("click", () => {
      if (typeof dlg.showModal === "function") dlg.showModal(); else location.href = "index.html#tour";
    }));
    dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  }

  // ---- Pager: previous / next room --------------------------------------
  function pager() {
    const host = document.querySelector("[data-pager]");
    if (!host || !current) return;
    const i = ORDER.indexOf(current);
    const prev = ORDER[i - 1], next = ORDER[i + 1];
    const cell = (r, dir) => r
      ? `<a class="pager-${dir}" href="${href(r)}" rel="${dir}"><span class="kicker">${dir === "prev" ? "← Previous room" : "Next room →"}</span>
           <span class="pager-title">${esc(r.room)}</span><span class="pager-sub">${pad(r.n)} · ${esc(r.title)}</span></a>`
      : `<a class="pager-${dir}" href="index.html"><span class="kicker">${dir === "prev" ? "← Back outside" : "Tour complete →"}</span>
           <span class="pager-title">The Front Door</span><span class="pager-sub">00 · Home</span></a>`;
    host.innerHTML = cell(prev, "prev") + cell(next, "next");
  }

  // ---- Shared footer -----------------------------------------------------
  function footer() {
    document.body.insertAdjacentHTML("beforeend", `
      <footer class="site-footer wrap" id="contact">
        <hr class="rule">
        <div class="footer-cta">
          <h2>Come say hello.</h2>
          <p>Real estate, construction, web projects, or a good movie debate. My door's open.</p>
          <a class="btn solid" href="mailto:natekane97@icloud.com">Email me</a>
        </div>
        <div class="footer-field" aria-hidden="true"><canvas></canvas></div>
        <div class="footer-row">
          <nav aria-label="Elsewhere">
            <a href="mailto:natekane97@icloud.com">Email</a>
            <a href="https://github.com/Nateshizel">GitHub</a>
            <a href="index.html">Front door</a>
          </nav>
          <div class="signature">Nathan</div>
        </div>
        <p class="kbd-hint">Tip: press <kbd>1</kbd>–<kbd>8</kbd> to jump to a room, <kbd>←</kbd> <kbd>→</kbd> to walk through, <kbd>0</kbd> for the front door.</p>
      </footer>`);
  }

  // ---- Missing-photo placeholders ---------------------------------------
  // <img src="assets/photos/x.jpg" data-ph="What goes here"> shows a labelled
  // blueprint-style box until that file exists. Drop the file in and it appears.
  function placeholders() {
    document.querySelectorAll("img[data-ph]").forEach(img => {
      const swap = () => {
        const d = document.createElement("div");
        d.className = "ph";
        d.setAttribute("role", "img");
        d.setAttribute("aria-label", img.alt || img.dataset.ph);
        d.innerHTML = `<span class="ph-plus" aria-hidden="true">+</span><span class="ph-label">${esc(img.dataset.ph)}</span><code>${esc(img.getAttribute("src"))}</code>`;
        img.replaceWith(d);
      };
      if (img.complete && img.naturalWidth === 0) swap();
      else img.addEventListener("error", swap, { once: true });
    });
  }

  // ---- Build tracker: progress bar from phase statuses -------------------
  function phases() {
    document.querySelectorAll("[data-phases]").forEach(list => {
      const items = [...list.querySelectorAll("[data-status]")];
      const score = items.reduce((s, li) => s + ({ done: 1, active: 0.5 }[li.dataset.status] || 0), 0);
      const pct = Math.round((score / items.length) * 100);
      const bar = document.querySelector(list.dataset.phases);
      if (bar) {
        bar.querySelector(".bar-fill").style.width = pct + "%";
        bar.querySelector(".bar-pct").textContent = pct + "%";
      }
      items.forEach(li => {
        const label = { done: "Done", active: "In progress", planned: "Planned" }[li.dataset.status] || "Planned";
        li.insertAdjacentHTML("beforeend", `<span class="status s-${li.dataset.status}">${label}</span>`);
      });
    });
  }

  // ---- Riley: pet counter -----------------------------------------------
  function petButton() {
    const btn = document.querySelector("[data-pet]");
    if (!btn) return;
    const out = document.querySelector("[data-pet-count]");
    if (!out) return;
    let count = store.get("pets", 0);
    const show = () => { out.textContent = count === 1 ? "1 pet so far" : `${count} pets so far`; };
    show();
    btn.addEventListener("click", e => {
      count += 1; store.set("pets", count); show();
      const heart = document.createElement("span");
      heart.className = "heart"; heart.textContent = "♥";
      const r = btn.getBoundingClientRect();
      heart.style.left = (e.clientX || r.left + r.width / 2) + "px";
      heart.style.top = (e.clientY || r.top) + "px";
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1100);
    });
  }

  // ---- Toast -------------------------------------------------------------
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.innerHTML = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 4200);
  }

  // ---- Keyboard: walk the house -----------------------------------------
  function keyboard() {
    document.addEventListener("keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t.closest && t.closest("input, textarea, select, [contenteditable], video")) return;
      if (document.querySelector(".plan-dialog[open]") && e.key !== "Escape") {
        if (!/^[0-8]$/.test(e.key)) return;
      }
      if (/^[1-8]$/.test(e.key)) location.href = href(ORDER[+e.key - 1]);
      else if (e.key === "0") location.href = "index.html";
      else if (current && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const i = ORDER.indexOf(current) + (e.key === "ArrowRight" ? 1 : -1);
        location.href = ORDER[i] ? href(ORDER[i]) : "index.html";
      }
    });
  }

  // ---- Line field (footer art): marks turn toward the pointer -----------
  function lineField(canvas, spacing) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, pts = [], mouse = null, visible = true;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      const cols = Math.max(2, Math.floor(w / spacing)), rows = Math.max(2, Math.floor(h / spacing));
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
        pts.push({ x: (w / cols) * (i + .5), y: (h / rows) * (j + .5), a: 0 });
    }
    function draw(t) {
      if (visible || reduce) {
        const color = getComputedStyle(document.body).color;
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent");
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1.2; ctx.lineCap = "round";
        const len = spacing * 0.32;
        for (const p of pts) {
          const target = mouse ? Math.atan2(mouse.y - p.y, mouse.x - p.x)
            : Math.sin(p.x * 0.012 + t * 0.0004) * 1.6 + Math.cos(p.y * 0.015 - t * 0.0003) * 1.2;
          let d = Math.atan2(Math.sin(target - p.a), Math.cos(target - p.a));
          p.a += reduce ? d : d * 0.08;
          ctx.strokeStyle = mouse && Math.hypot(mouse.x - p.x, mouse.y - p.y) < spacing * 2.2 ? accent : color;
          const dx = Math.cos(p.a) * len, dy = Math.sin(p.a) * len;
          ctx.beginPath(); ctx.moveTo(p.x - dx, p.y - dy); ctx.lineTo(p.x + dx, p.y + dy); ctx.stroke();
        }
      }
      if (!reduce) requestAnimationFrame(draw);
    }
    window.addEventListener("pointermove", e => {
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX > r.left - 150 && e.clientX < r.right + 150 && e.clientY > r.top - 150 && e.clientY < r.bottom + 150;
      mouse = inside ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
      if (reduce) draw(0);
    });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
    window.addEventListener("resize", () => { resize(); if (reduce) draw(0); });
    resize();
    requestAnimationFrame(draw);
  }

  // ---- Reveal on scroll --------------------------------------------------
  function reveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(el => el.classList.add("in")); return;
    }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -10% 0px" });
    els.forEach(el => io.observe(el));
  }

  // ---- Home: room index list built from ROOMS ---------------------------
  function homeIndex() {
    const host = document.querySelector("[data-room-index]");
    if (!host) return;
    host.innerHTML = ORDER.map(r => `
      <li class="reveal"><a href="${href(r)}">
        <span class="ri-num">${pad(r.n)}</span>
        <span class="ri-title">${esc(r.title)}</span>
        <span class="ri-room">${esc(r.room)}${visited.includes(r.slug) ? ' <i class="seen-dot" title="Visited"></i>' : ""}</span>
        <span class="ri-arrow" aria-hidden="true">→</span>
      </a></li>`).join("");
  }

  // ---- Boot --------------------------------------------------------------
  header();
  homeIndex();
  pager();
  footer();
  mountPlans();
  placeholders();
  phases();
  petButton();
  keyboard();
  reveal();
  lineField(document.querySelector(".footer-field canvas"), 40);
  if (tourJustFinished) toast("🏠 You've toured the whole house. Thanks for visiting!");
})();
