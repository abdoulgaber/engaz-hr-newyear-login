# Engaz CRM festive login and dashboard

Design prototype. Plain HTML, CSS and JS, no build step. It sends no data.

- `index.html` markup, with the CRM mark, wordmark as inline SVG
- `crm.css` layout, the bottom-to-top opening and the ending (`.done`)
- `crm.js` copy (English and Arabic), snow, brushing and the form
- `hat.js` the flat Santa hat on the logo, shared by both pages
- `dashboard.html`, `dashboard.css`, `dashboard.js` the dashboard: banner, menu snow (it settles on the menu floor), Delay List tabs and Arabic. All people, phone numbers and figures are made up
- `assets/` the logo files (dark for the login, white for the menu), the 3D snow, the plush hat and snow cap for the 3D logo, and the ornaments
- `fonts/` Area Inktrap and Snaga Arabic Text as WOFF2, cut down to the characters these pages need. These are commercial fonts used under Engaz's licence: do not reuse them elsewhere. Figtree and Readex Pro are the fallbacks.

After login the dashboard opens by itself after 5 seconds (`WAIT` in `crm.js`, with the matching `drain` time in `crm.css`).

Before launch: connect the real login, the dashboard address and the lead list (marked `PRODUCTION:` in the code), remember when someone closes the banner, and have a native speaker check the Arabic.
