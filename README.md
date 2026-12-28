# Bagley's page

The public page that shows Bagley. Plain HTML, CSS and JavaScript, with no build step and no libraries. It is live at https://eshwarallampally.github.io/meet-bagley/. The app's own code is private.

`node serve.js`, then open http://localhost:4173. `node serve.js wifi` also opens it to phones on the same Wi-Fi.

The page is one small 3D world, drawn by `page.js` with WebGL and no library. A camera travels through it as you scroll, and the words themselves are the objects: they are heaped up, said, sorted, and typed.

- `T` is the place in the story, counted in beats. Everything on screen follows from it, so scrolling back works too.
- `PLACES` are the coloured floors. Each has a function that draws what stands on it (`drawHeap`, `drawKeys`, `drawSentence`, `drawCube`, `drawTower`, `drawCrop`, `drawStrip`, `drawTown`, `drawNight`).
- `stops` in `measure` are the camera's positions. Each one fits its subject into the free space next to the text, on any screen.
- The few lines of text are in `index.html`. `data-from` and `data-to` say when each one shows.
- `mini.js` is the small copy of the app's window. It is written for this page and shares no code with the app. Its content is made up.
- Browsers without WebGL 2 get the same words as a plain page.

The rules it follows:

- The picture explains. A line of text only names what it shows.
- Nothing asks people to talk unless it really listens.
- Facts come from the app itself. Check them when the app changes.

## The story page

`blog.html` and `blog.js` tell how Bagley was made, in twelve chapters. Each chapter stands on its own tile, and the twelve tiles are Bagley's logo, which the camera shows at the end.

- `world.js` is the 3D engine both pages use.
- `ROOM` holds the colours of the chapters, `near` the camera for each, and `SCENES` the function that draws each.
- The words are in `blog.html`. `data-at="4 0 1.1"` means: chapter 4, shown from beat 0 to 1.1.
- The facts and quotes come from the real work on 27 and 28 December 2026. Don't add any that didn't happen.
- Each chapter has two captions: what I wanted, then what happened and why. Every chapter starts from where the last one ended. Keep it that way.
- `HOURS` in `blog.js` is the small clock in the corner. The times are the real ones.

## The free limits

`drawFree` in `page.js` shows Groq's free plan: 240 blocks, one for each minute. The numbers (2 hours and 100 requests a day for each of two models) are from https://console.groq.com/docs/rate-limits?tab=free, checked on 28 December 2026, and match the app. If Groq changes them, change the words in `index.html` and the blocks together.

## For search engines and AI tools

- They read the plain HTML, so every word must be in `index.html` or `blog.html`, never only in a script.
- `index.md` and `story.md` are the pages as text. Run `node make-text.js` after changing any words. `llms.txt` is a short summary, written by hand.
- `?text` after either address shows the words without 3D, for screen readers and anyone who prefers it.
- The address of the site is in the head of both pages, in `llms.txt`, `sitemap.xml` and `make-text.js`.
- `googlea096d7d0df8f42e7.html` proves to Google Search Console who owns the site. Keep it, or the proof is lost.
- There's no `robots.txt`: it only counts at the root of a domain, and without one everything may be read.

## Being fair to others

- Bagley began from Voxa by bennettc, whose code has no licence, and was written again. Say so, and keep the thanks on both pages.
- Keep the small print at the bottom of both pages: free, unofficial, the name belongs to Ubisoft, no cookies or tracking. If something is added that makes it untrue, change it.
- No pictures, sounds or clips from the game.

`mark.js` is a copy from the app: it draws the logo.

See [LICENSE](LICENSE) before reusing anything here.
