# janlouisbolze.com

Personal site of Jan-Louis Bolze. Plain HTML, CSS and JS, no build step.

## Files

- `index.html` – the site, German only (one clean screen: greeting, circuit board with two cards, footer with the 1:1 application, contact dialog)
- `assets/site.js` – texts, cards, numbers, circuit animation, chart
- `assets/bg/` – animated background: finished layers moved by CSS, adapts to slow devices (see `core.js`)
- `assets/fonts.css`, `assets/fonts/` – self-hosted fonts (no Google requests)
- `impressum.html`, `datenschutz.html` – legal pages (German)
- `danke.html` – page after the contact form was sent
- `og.png` – preview image for links on WhatsApp, iMessage, X etc.
- `netlify.toml` – Netlify settings (pretty URLs, headers, www → root)

## Change things

- Rotating lines: `LINES` at the top of `assets/site.js`
- Cards (name, colour, text, link, place): `CARDS` in `assets/site.js`
- Numbers: UGC popover in `popHTML`, `PAY` and `BON` in `assets/site.js`
- Contact form goes to `jan-louis@bolze.de` via FormSubmit. The very first message triggers an activation email from FormSubmit, confirm it once.

## Deploy (Netlify)

1. Netlify → Add new site → Import an existing project → GitHub → this repo.
2. Build command: empty. Publish directory: `.`
3. Domain management → Add domain `janlouisbolze.com`.
4. At Namecheap (Advanced DNS) only change the records for `@` and `www` to what Netlify shows.
   Keep every other record (e.g. `app` for Growth OS, Brevo/DKIM/TXT records for email).
