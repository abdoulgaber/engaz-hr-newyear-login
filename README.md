# engaz-hr-newyear-login

New Year theme for the Engaz HR login page. This is a design prototype: it is not connected to real login, and nothing typed into it is sent.

Plain HTML, CSS and JavaScript. No libraries and no build step.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page markup |
| `winter.css` | Layout, colours and type |
| `winter.js` | Copy (English and Arabic), snow, party hat, form and the 2027 ending |
| `assets/` | Logo, illustrations, ribbons and ornaments |

## What it does

- Snow patches on both fields and the Login button brush away with a cursor or a finger, then slowly build back
- The party hat on the logo hops on hover, and pops confetti on click
- The hanging ornaments swing when the cursor passes
- The snowflake button turns the snow off and remembers the choice
- After login, the "A" in the wordmark draws 2027 as a ribbon
- Visitors with reduced motion turned on get a still version

## Before it goes live

- [ ] Connect the real login request. The spot is marked `PRODUCTION:` in `winter.js`
- [ ] Remove the "Design prototype" line and the `noindex` tag from `index.html`
- [ ] Have a native speaker check the Arabic copy
- [ ] Get brand sign-off on the hat on the logo
- [ ] Check text contrast on the Login button
- [ ] Decide when the party hat and ornaments come down

To remove the hat, delete the `<svg class="hat">` element and `#hat-hit` in `index.html`, then the hat code in `winter.js`.
