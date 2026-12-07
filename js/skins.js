/* Theme flourishes. Each skin gets one signature interaction:
   d (Drafting Table): cursor coordinates, like CAD software.
   o (Open House): a scrolling ticker of Gazette headlines.
   p (Porch Light): the porch light follows your cursor. */
(() => {
  const root = document.documentElement;
  const skin = () => root.getAttribute("data-skin");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Drafting Table: coordinates readout
  const coords = document.createElement("div");
  coords.className = "coords"; coords.setAttribute("aria-hidden", "true");
  coords.textContent = "X 0000  Y 0000";
  document.body.appendChild(coords);

  // Open House: ticker under the header
  let data = { posts: [] };
  try { data = JSON.parse(document.getElementById("site-data").textContent); } catch (e) {}
  const items = data.posts.filter(p => p.section === "Gazette");
  if (items.length) {
    const t = document.createElement("div");
    t.className = "ticker"; t.setAttribute("aria-label", "Latest Gazette headlines");
    const track = document.createElement("div"); track.className = "ticker-track";
    const make = hidden => items.forEach(p => {
      const a = document.createElement("a"); a.href = p.url; a.textContent = "Breaking: " + p.title;
      if (hidden) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
      track.appendChild(a);
    });
    make(false); make(true);
    t.appendChild(track);
    const header = document.querySelector(".site-header");
    if (header) header.after(t);
  }

  // Pointer: coordinates (d) and porch glow (p)
  let raf = 0, last = null;
  window.addEventListener("pointermove", e => {
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const s = skin();
      if (s === "d") {
        const x = String(Math.round(last.clientX)).padStart(4, "0"), y = String(Math.round(last.pageY)).padStart(4, "0");
        coords.textContent = `X ${x}  Y ${y}`;
      } else if (s === "p" && !reduce) {
        root.style.setProperty("--mx", last.clientX + "px");
        root.style.setProperty("--my", last.clientY + "px");
      }
    });
  }, { passive: true });
})();

/* Site Plan skin (c): crosshair cursor lines, UCS icon and a CAD command line. */
(() => {
  const root = document.documentElement;
  const mk = (cls, html, tag) => { const e = document.createElement(tag || "div"); e.className = cls; if (html) e.innerHTML = html; document.body.appendChild(e); return e; };
  const x = mk("cad-x"), y = mk("cad-y");
  [x, y].forEach(e => e.setAttribute("aria-hidden", "true"));
  const ucs = mk("cad-ucs", '<svg width="46" height="46" viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 40V6M6 40h34M2 10l4-6 4 6M36 36l6 4-6 4"/><text x="12" y="10" font-size="9" fill="currentColor" stroke="none" font-family="monospace">Y</text><text x="34" y="33" font-size="9" fill="currentColor" stroke="none" font-family="monospace">X</text></svg>');
  ucs.setAttribute("aria-hidden", "true");
  const isHome = !!document.querySelector(".home-hero");
  const room = document.body.getAttribute("data-room") || "home";
  const cmd = mk("cad-cmdline",
    `<button type="button" aria-label="Open the command bar">Command: <b>${isHome ? "OPEN" : "ZOOM"}</b> ${isHome ? "NATHAN.DWG" : "LAYER " + room.toUpperCase()} &nbsp;›&nbsp; press / to jump anywhere <i>_</i></button>` +
    '<span class="xy">0.0000, 0.0000</span><span class="modes"><span>SNAP</span><span>GRID</span><span>ORTHO</span><span class="off">OSNAP</span></span>');
  cmd.querySelector("button").addEventListener("click", () => { const b = document.querySelector("[data-cmd-open]"); if (b) b.click(); });
  const xy = cmd.querySelector(".xy");
  let raf = 0, ev = null;
  window.addEventListener("pointermove", e => {
    ev = e;
    if (raf || root.getAttribute("data-skin") !== "c") return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      root.style.setProperty("--cx-pos", ev.clientX + "px");
      root.style.setProperty("--cy-pos", ev.clientY + "px");
      xy.textContent = (ev.clientX / 12).toFixed(4) + ", " + ((innerHeight - ev.clientY + scrollY) / 12).toFixed(4);
    });
  }, { passive: true });
})();

/* Site Plan skin (c): a survey-style lot drawing behind the home page hero. */
(() => {
  const hero = document.querySelector(".home-hero");
  if (!hero) return;
  const svg = `<svg class="cad-site" viewBox="0 0 600 460" aria-hidden="true" fill="none">
  <g class="c-topo">${[0,1,2,3,4,5].map(i => `<path d="M${-20+i*8} ${120+i*52} C 140 ${60+i*58}, 300 ${200+i*40}, 640 ${90+i*60}"/>`).join("")}</g>
  <path class="c-lot" d="M70 70 L520 30 L575 360 L120 425 Z"/>
  <path class="c-bldg" d="M210 150 h150 v70 h-60 v90 h-90 z"/>
  <path class="c-bldg2" d="M222 162 h126 v46 h-60 v90 h-66 z"/>
  <g class="c-dim"><path d="M70 52 L520 12 M70 46 v12 M520 6 v12"/><text x="250" y="22" transform="rotate(-5 295 30)">N 84°55'12" E  451.78'</text>
  <text x="560" y="210" transform="rotate(80 560 210)">S 09°26'40" E  334.6'</text></g>
  <g class="c-tree">${[[470,110],[500,290],[150,350],[130,110]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="18"/><circle cx="${x}" cy="${y}" r="2"/>`).join("")}</g>
  <g class="c-north" transform="translate(540 400)"><circle r="18"/><path d="M0 -26 L7 6 L0 0 L-7 6 Z"/><text x="-4" y="-30">N</text></g>
  <text class="c-label" x="120" y="338">PROPOSED RESIDENCE</text><text class="c-label c-sub" x="120" y="352">(NATHAN, EVENTUALLY)</text>
  <text class="c-label c-pt" x="76" y="66">PT 1</text><text class="c-label c-pt" x="128" y="440">FD 1" IP, RILEY SNIFFED</text>
</svg>`;
  hero.insertAdjacentHTML("afterbegin", svg);
})();
