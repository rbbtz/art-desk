# Art Desk

**Five tools for the work behind the art.**

[Open the live page](https://rbbtz.github.io/art-desk/)

[![Test](https://github.com/rbbtz/art-desk/actions/workflows/test.yml/badge.svg)](https://github.com/rbbtz/art-desk/actions/workflows/test.yml)

![The back of a painting, with a label for each tool](docs/screenshot.png)

Hanging, lending, selling and shipping art all run on small calculations that are easy to get wrong. Sample works are invented. Nothing you type leaves your browser.

## The tools

| Tool | Who needs it | Sample answer |
|---|---|---|
| [How long can it stay on the wall?](https://rbbtz.github.io/art-desk/studies/light-budget.html) | A registrar planning a show | 180 days uses 130% of a year's light |
| [Where does the nail go?](https://rbbtz.github.io/art-desk/studies/hang-the-wall.html) | An art handler or an artist hanging a row | First nail 43 in from the left and 66 in up |
| [Who pays for the discount?](https://rbbtz.github.io/art-desk/studies/who-pays-the-discount.html) | An artist and a gallery agreeing on terms | The artist gets $4,500 or $5,700 |
| [What the ownership history leaves out](https://rbbtz.github.io/art-desk/studies/provenance-gaps.html) | A researcher checking a provenance | Research 1936 to 1948 first |
| [You are paying to ship air](https://rbbtz.github.io/art-desk/studies/crate-and-ship.html) | Anyone shipping a framed work | It weighs 45 pounds and is billed as 132 |

## How the design works

The first page is the back of a painting, where registrars and dealers leave their labels. Each tool then uses the real object:

- **Light** is a picture under a lamp that gets brighter as you raise the level
- **Hanging** is a wall with a chalk line and a person for scale
- **Discounts** are three copies of one invoice
- **Provenance** is the canvas back, with a label for each owner
- **Shipping** is a crate with its lid off

Each one also has a tray for comparing results and a link that holds the settings.

## What else they do

- Light says how many works must take turns to fill one spot all year
- Hanging works in inches or centimeters, reorders by dragging and prints a nail sheet
- Discounts gives the sentence to put in the agreement
- Provenance writes the research list
- Shipping compares one crate for several works with separate crates and flags the UPS Large Package fee

## Decisions

- **The nail position comes first.** Most hanging guides explain the center line and leave the last subtraction to the person on the ladder.
- **All three discount answers show at once.** The tool should start a conversation and not take a side.
- **Provenance gaps are marked for research.** The page never calls a work stolen or clean.

## Sources

- Light limits: [Museums Galleries Scotland](https://www.museumsgalleriesscotland.org.uk/advice-article/conservation-and-lighting/)
- Package limits, the 139 divisor and the Large Package rules: [UPS](https://www.ups.com/us/en/support/shipping-support/shipping-dimensions-weight)

Both were checked on December 23, 2026.

## Limits

- Light guides differ, and some set stricter limits. A conservator should decide for real work.
- Carrier rules change. Check before booking.
- The discount page is not legal or tax advice.
- Not tested with users yet.

## Run it

Open `index.html` in a browser. There is nothing to install.

```
git clone https://github.com/rbbtz/art-desk
cd art-desk
npm test
```

## Quality checks

GitHub Actions runs these on every change:

| Check | Tool |
|---|---|
| Code style and common mistakes | [Biome](https://biomejs.dev) |
| Calculations | Node's built-in test runner |
| Every page in a real browser, at desktop and phone size | [Playwright](https://playwright.dev) |
| Accessibility rules, WCAG 2.1 AA | [axe](https://github.com/dequelabs/axe-core) |

```
npm install
npm run lint
npm test
npm run e2e
```

## About

I'm [Rob Betz](https://github.com/rbbtz), a product manager in Brooklyn. I studied art history and museum studies, and I have worked in galleries and at a museum.

MIT license.
