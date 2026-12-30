# Engaz Books New Year login and overview

Design prototype in plain HTML, CSS and JavaScript. It is not connected to real sign-in, sends nothing, and all names and numbers are made up. Arabic is the default language, as in the product.

| File | What it holds |
| --- | --- |
| `index.html`, `books.css`, `books.js` | Login: opening, live feed panel, snow, form and the 2026 to 2027 ending |
| `dashboard.html`, `dashboard.css`, `dashboard.js` | Overview: side menu, banner, cards, collection chart and claims |
| `hat.js` | The Santa hat on the logo |
| `assets/` | Logo files from the live product |

## Kept from the live login

- The digits that turn into the logo: same grid, colours and 3.2 second timing. English uses the same grid with the mark on the left
- The feed panel: same cards, wording and 26 second loop
- Layout, colours and copy

## Added for the season

- Digits outside the logo let go and become the falling snow, then the logo moves to its place above the form
- Snow on the fields, the button and the feed cards. It brushes off and slowly builds back
- After sign in, 2026 rolls over to 2027 and the overview opens after 5 seconds. Change `WAIT` in `books.js` and `drain` in `books.css` together
- `?static` skips the opening. Visitors with reduced motion get a still version

## Before it goes live

- [ ] Connect sign-in, the banner and the chart. The spots are marked `PRODUCTION:`
- [ ] Play the opening once per tab, as the live page does
- [ ] Remove the hat, snow and ornaments after the season
