---
paths:
  - "*.html"
  - "css/**"
  - "js/**"
---

# Editing pages

- Nav order on every page: Nate (home), Work, Projects, About me, Cool Stuff, Contact, then the Search (⌘K) button. Mark the current page with `aria-current="page"`.
- Each section is its own page. Do not merge pages into one long scrolling page.
- A new page needs: the same `<head>` block as the others (title, description, canonical, og/twitter tags with `assets/og-card.jpg`, the NK favicon links and `site.webmanifest`), the nav, the footer, and an entry in `sitemap.xml`.
- Home map classes are prefixed `pm-`. Do not reuse short SVG class names such as `.b1`, `.b2`, `.b3`; page CSS already styles them.
- Cool Stuff themes can be previewed with `?theme=midnight|monsoon|sunset|saguaro|neon`.
- Check the page at phone width (about 390px) as well as desktop before opening the PR.
