# Just Nate Kane-McClaren: instructions for Claude

Nate's personal site, live at https://natekanemcclaren.com. Plain HTML, CSS and
JavaScript published by GitHub Pages from the default branch (Pages runs its default
Jekyll pass; there is no package manager or local build to run). Page list and file layout: @README.md

Nate is not technical. Explain changes in plain words, with step-by-step
instructions when he has to click something.

## How changes ship
- Never push to the default branch. Make a branch named `claude/<topic>`, open a PR, and Nate merges it himself.
- Show Nate a preview (screenshot or private artifact) before asking him to merge anything he will see on the site.
- After a merge, Pages takes about a minute. If a Pages run sits "queued" for a long time, a tiny follow-up PR triggers a fresh build.

## Words on the site
- Always "Nate" (nav, footers, alt text, copy). Never "Nathan". Full name: Nate Kane-McClaren.
- Site title everywhere (tab titles, `_config.yml`): "Just Nate Kane-McClaren".
- Nate lives in Phoenix, AZ. Do not say California or Agoura Hills.
- Riley (Nate's tan and white pit mix) has passed away. Speak of him in the past tense, warmly, not sadly. Use the "checked by Riley" joke sparingly.
- Do not invent career facts (title, employer, dates, numbers). If something is not confirmed, leave a visible placeholder with a yellow `.ask` note instead.

## Shared code
- Every page loads `css/nk.css`, `js/nk.js` (and `js/konami.js` where used). After editing one, bump its `?v=YYYYMMDDHHMM` tag in every page that loads it, or visitors keep the old cached copy.
- Fonts: Aptos, falling back to Segoe UI and system-ui. IBM Plex Mono (Google Fonts) for labels and numbers.
- Palette is turquoise / sky / periwinkle / mint (`--tq`, `--sky`, `--peri` …). The sunset gradient is only for primary buttons and the contact call to action.
- The style is business plus minimal with a "Californian tech" UI. Avoid gimmicks like a house with rooms or numbered rooms; Nate rejected those as looking AI-built.

## Gotchas
- `404.html` uses absolute `/css/...` paths; other pages use relative paths.
- `media-globe/` is only a redirect to globe.natekanemcclaren.com (a private page). Do not put the globe or other private data back in this public repo.
- From Claude's cloud sandbox, Last.fm, Open-Meteo and the GitHub Pages API are blocked. Test those features with mocked responses.
- The Last.fm API key in `cool.html` is a read-only public key and is meant to be there.

Page and photo specific rules live in `.claude/rules/` and load when those files are touched.
