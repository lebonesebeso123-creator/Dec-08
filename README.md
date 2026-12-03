# 💖 Happy Birthday Website

A cute, highly animated birthday surprise. No build step: just HTML, CSS and JS.

## What's inside
- 🔒 **Password screen**: she types the password (set in `config.js`), then flowers of many kinds bloom from the centre out to the edges
- ✨ **Main page**: gold-foil "Happy Birthday" title, arched portrait and a birthday message, with petals falling
- 🎵 **Her favourite song** starts the moment she unlocks it
- 💫 **Live countdown** to her birthday
- 📸 **Photo gallery** with gold frames; tap to open full screen (swipe on phones)
- 💌 **"Reasons I love you" flip cards**
- 🌷 **Our story timeline**
- 🎈 **Pop the foil balloons**: each hides a sweet message or coupon
- 🎂 **Cake with candles**: tap them or *blow into the mic* to blow them out → confetti
- 💌 **Wax-sealed envelope + love letter** that types itself out
- Floating hearts, a sparkle trail that follows her finger or mouse, and optional background music

## Make it hers
Everything personal lives in `private/`, which is never uploaded (see `.gitignore`):
1. **Edit `private/config.js`**: names, password, birthday date, captions, reasons, timeline, balloon messages and the letter.
2. **Photos** go in `private/photos/`, **music** in `private/music/`.
3. **Run `node build.js`**. It scrambles the photos, song and messages with the password into `vault/`. Only someone who types the password can unscramble them; the password itself is not on the site.
4. Commit and push `vault/` (and any code changes).

## Preview
Serve the folder over http (for example `npx serve .`) and open it. Opening `index.html` directly from disk won't load the vault.
## Publish free with GitHub Pages
Repo → **Settings → Pages** → Source: *Deploy from a branch* → pick the branch and `/ (root)` → Save.
After a minute you get a link like `https://<username>.github.io/<repo>/` to send her. 💕
