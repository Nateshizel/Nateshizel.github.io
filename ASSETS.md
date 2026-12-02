# How to update Nathan's House

GitHub Pages rebuilds the site about a minute after every change you push or edit on GitHub.
You can make every change below in the GitHub website or app: open the file, tap the ✏️, and commit.

## Write a Porch Gazette story (satire)

Create a new file in `_posts/` named `YYYY-MM-DD-short-title.md`, e.g.
`_posts/2026-12-15-local-man-buys-sixth-drill.md`:

```markdown
---
title: "Local Man Buys Sixth Drill, Says This One Is Different"
categories: gazette
tags: [Local, Home & Garden]
dek: A one-line subtitle under the headline.
riley: "Riley's take, shown in a box at the end (optional)."
correction: A joke correction at the end (optional).
image: /assets/photos/gazette-drill.jpg      # optional photo
caption: Photo caption (optional).
---
AGOURA HILLS, CA. Write the story here. Blank lines start new paragraphs.
*Italics* and **bold** work.
```

It appears on the Gazette front page, the home page, the RSS feed and the command bar.
New tags automatically become section buttons on the Gazette front page.

## Add a build-log entry (real news, The Workshop)

Same thing, with `categories: build` and no tags:

```markdown
---
title: Framing class, week one
categories: build
dek: Short subtitle (optional).
---
What I learned this week...

![Job site](/assets/photos/framing-1.jpg)
```

Update the build tracker's phases (`data-status="done" | "active" | "planned"`) in `build.html`.

## Update the "Now" note
Edit `_data/now.yml`, and change `updated:` to today's date.

## Log a site change
Add an entry at the top of `_data/renovations.yml`. It shows on /renovations/.

## Rename a room or change its blurb
Edit `_data/rooms.yml`. The floor plan, menus, doorways and command bar all update.

## Photos still needed (`assets/photos/`)

Every empty photo slot shows a striped box with its filename. Save a photo with **exactly**
that name and it appears automatically.

| Room | File | What to put there | Shape |
|---|---|---|---|
| 01 The Office | `work-portrait.jpg` | A professional photo of you | tall |
| 01 The Office | `work-property.jpg` | A property or neighborhood from your housing work | tall |
| 02 The Workshop | `build-1.jpg`, `build-2.jpg` | Job site photos | wide |
| 02 The Workshop | `build-3.jpg` | Your tools / workbench | wide |
| 03 The Studio | `workspace.jpg` | Your desk / coding setup | tall |
| 04 The Yard | `riley-hero.jpg` | Riley's best portrait | tall |
| 04 The Yard | `riley-1.jpg` … `riley-4.jpg` | Adventure, goofy, asleep, Riley + you | square |
| 05 The Garden | `bamboo-1.jpg`, `bamboo-2.jpg` | Your bamboo (wide shot + close-up) | tall |
| 05 The Garden | `outdoors-1.jpg` … `outdoors-3.jpg` | Favorite hike, beach day, a great view | wide |
| 06 The Gym | `gym-1.jpg` | You at the gym | tall |
| 06 The Gym | `game-day.jpg` | At a game or in your jersey | tall |
| 07 The Listening Room | `album-1.jpg` … `album-4.jpg` | Covers of 4 favorite albums | square |
| 08 The Theater | `game-night.jpg` | Your game night setup | tall |

## Details still needed (shown in *italics* on the site)

- **The Office:** job title at HOM Inc., years worked, LinkedIn URL (optional)
- **The Workshop:** date of the water-systems video; status of each build phase
- **The Studio:** what you're learning next
- **The Yard:** Riley's breed and age
- **The Garden:** bamboo start date, variety, number of plants, tallest height; favorite trail, beach and view (+ photo captions)
- **The Gym:** training split, favorite lift, current goal, PRs, favorite teams + athlete
- **The Listening Room:** 4 albums + artists, song on repeat, gym anthem, job-site staple, guilty pleasure, favorite genre, Spotify playlist link
- **The Theater:** 2 more favorite games, what you're playing now, 3 honorable-mention movies

## Turning on the guestbook (one-time, ~3 minutes)

The guestbook uses giscus, which stores entries as GitHub Discussions on this repo.

1. On GitHub: repo **Settings → General → Features → ✅ Discussions**.
2. In the repo's **Discussions** tab, create a category named **Guestbook**
   (format: *Announcement*, so only giscus can start the thread and visitors reply in it).
3. Install the giscus app: https://github.com/apps/giscus → choose this repo only.
4. Go to https://giscus.app, enter `Nateshizel/Nateshizel.github.io`, pick the *Guestbook* category,
   and copy `data-repo-id` and `data-category-id` into `_config.yml` under `guestbook:`.

Until those two IDs are filled in, the guestbook shows a "sign by email" note instead.

## Preview locally (optional)

```bash
bundle install
bundle exec jekyll serve
```
Then open http://localhost:4000.
