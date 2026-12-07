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
