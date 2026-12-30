# engaz-hr-newyear-login

Christmas and New Year theme for the Engaz HR login page and dashboard. This is a design prototype: it is not connected to real login, nothing typed into it is sent, and all dashboard data is made up.

Plain HTML, CSS and JavaScript. No libraries and no build step.

The Engaz Books version is in [`books/`](books/README.md).

## Run it

Open `index.html` (login, which leads into the dashboard) or `dashboard.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Files

| File | What it holds |
| --- | --- |
| `index.html`, `winter.css`, `winter.js` | Login: copy (English and Arabic), snow, form and the 2027 ending |
| `dashboard.html`, `dashboard.css`, `dashboard.js` | Dashboard: layout, banner, snowfall and Arabic copy |
| `hat.js` | The Santa hats, shared by both pages |
| `assets/` | Logo, illustrations, ribbons and ornaments; `assets/dash/` holds the dashboard icons from Figma |

## What it does

- Snow patches on both fields and the Login button brush away with a cursor or a finger, then slowly build back
- The Santa hat on the logo hops on hover, and shakes off snow on click
- The hanging ornaments swing when the cursor passes
- The snowflake button turns the snow off and remembers the choice
- After login, the "A" in the wordmark draws 2027 as a ribbon, then the dashboard opens. The button counts down 7 seconds (`WAIT` in `winter.js`, `drain` in `winter.css`), and a click skips the wait
- Snow falls in the dashboard banner and down the side menu, and settles on the Need Help button, where it brushes off
- Visitors with reduced motion turned on get a still version

## Using the snow in React

`Snowfall` in `dashboard.js` takes a canvas plus `count`, `duration`, `color`, `size`, `stars`, `quiet` and `alpha`. It rebuilds the look of the reference `Snowfall` component, whose package is not on the public npm registry. If your team has that package, use it in the banner with `count={57} duration={7}`.

## Before it goes live

- [ ] Connect the real login request. The spot is marked `PRODUCTION:` in `winter.js`
- [ ] Remove the "Design prototype" line and the `noindex` tag from `index.html`
- [ ] Have a native speaker check the Arabic copy
- [ ] Get brand sign-off on the hat on the logo
- [ ] Check text contrast on the Login and Need Help buttons
- [ ] Remember per person when the dashboard banner is closed. The spot is marked `PRODUCTION:` in `dashboard.js`
- [ ] Decide when the hats and ornaments come down

To remove the hats, delete the `<svg class="hat">` elements and `#hat-hit` in both HTML files, then `hat.js` and the code that calls it.

## CRM login and dashboard

The festive Engaz CRM login and dashboard live in [`crm/`](crm/), with its own files and README.
