# أسرار القرآن · حلقات المصحف — Web & mobile app (PWA)

A standalone version of the أسرار القرآن podcast page. It runs in any browser,
installs to the iPhone and Android home screen, and opens offline (the videos
themselves need internet).

## What's inside
- `index.html`, `styles.css`, `app.js` — the app
- `episodes.js` — the episode list: `[page, YouTube id, surah, from verse, to verse]`
- `manifest.webmanifest`, `icons/` — install name, colours and icons
- `sw.js` — offline support
- `fonts/`, `fonts.css` — Cairo, Amiri and Aref Ruqaa, bundled (SIL Open Font License)

## Adding or changing episodes
1. Add a row to `episodes.js`.
2. In `sw.js`, raise `VERSION` (for example `asrar-v1` → `asrar-v2`) so installed copies update.
3. Upload the folder again.

## Putting it online
It is a plain static site: upload this whole folder to any static host
(Netlify, Cloudflare Pages, GitHub Pages, Vercel, or your own server) over **https**.
Install and the in-app video player both need https and a real web address;
opening `index.html` straight from the disk will not play videos.

## Notes
- Videos play inside the app through YouTube's privacy-enhanced player
  (youtube-nocookie.com). If a video's owner has turned off embedding, a small
  link under the player opens it on YouTube instead.
- Watch progress is saved on each device (browser storage), so it does not move
  between phones, and progress from the Claude page does not carry over.

## Smart search

The first search button, بحث ذكي, takes a word, part of a verse, a reference such as البقرة 255 or 2:255, or a page number. It ignores harakat and hamza spelling. The Quran text in quran.json is the Tanzil Quran Text (Simple, version 1.0.2), Copyright (C) 2008-2010 Tanzil.net, under Creative Commons Attribution 3.0. It is used unchanged and its full notice is in quran-text-LICENSE.txt and inside quran.json. Page numbers follow the Madani mushaf (604 pages).

## Small player and picture-in-picture
- Closing an episode while it plays keeps it going in a small window in the corner; ⤢ brings it back, ✕ stops it.
- The YouTube iframe allows picture-in-picture and full screen. On phones, the system's floating window comes from full screen: tap full screen in the player, then the picture-in-picture button (iPhone) or go to the Home screen (Android Chrome). Whether it keeps playing outside the app is up to the browser and YouTube.
