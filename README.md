# BirdieDice

A dice side game for a golf round. Created by Bryant Park, published by Allcow.
Owned jointly by Bryant Park and Allcow Trading Company Ltd.

Plain HTML, CSS and JavaScript. No build step, no server, no framework.
Bryant's handover spec (`../Birdie-Dice-handover.md`) describes the game and still applies.

## Files

| File | What it does |
|---|---|
| `index.html` | The website front page. |
| `play.html` | The game (served at /play). Bryant's file with the changes below. |
| `privacy.html` | Privacy page. |
| `sw.js` | Offline copy, so the game opens with no signal on the course. |
| `manifest.webmanifest`, `icons/` | Home Screen install and icons. |
| `fonts/` | Fraunces and IBM Plex Sans, served from the site (OFL licences included). |
| `vercel.json` | Cache and security headers. |
| `api/` | Stripe checkout, verify and restore, plus the price for each country (Vercel functions, no packages). |
| `rules.html`, `terms.html` | How to play; terms of sale for the Clubhouse. |

## Changes from Bryant's Netlify version (20 Dec 2026)

1. Dice use `crypto.getRandomValues` with no bias. Falls back to `Math.random` on very old phones.
2. Fonts served from the site. No call to Google.
3. Bottom padding cut from 120px (Netlify badge) to 32px plus the safe area.
4. Offline worker, manifest and icons.
5. Footer: "Created by Bryant Park. Published by Allcow." and a privacy link.
6. Imports a game carried from the old address in the link (`#import=`). Names and numbers are checked and cleaned. If the phone already has a game, it asks first.
7. Bogey warning reads "1 bogey. One more wipes the total."
8. Vercel Web Analytics script (works once analytics is switched on in the Vercel project).

Saved games still use the key `birdie-dice-v1`, so nothing about saving has changed.

## v2 (20 Dec 2026): end of game summary and Jim's bogey rule

- **Rule change (Jim, 20 Dec):** a bogey stays live until a birdie. Two net bogeys without a birdie in between wipe the total, even with pars in between. The Par button is gone, because a par no longer changes anything. The setup rules and the bogey warning say so.
- **End game** button under the cards opens a summary: a leaderboard (birdies, doubles, wipes, best birdie), a chart of running totals through the round, and a card per player logging every birdie (with its rolls), bogey and wipe, with the time and the running total.
- **Share results** opens the phone's share sheet (or copies the text). **Back to the game** returns to play. **Start new round** asks first.
- Each player now keeps a `log` of taps. Undo and Redo keep it in step (`logFuture`). Games saved before v2 load fine; their summary shows totals without a log.

## v3 (20 Dec 2026): The Final Countdown

- The results page has a **The Final Countdown** button (two or more players). The screen opens with an original brass fanfare made by the phone (Web Audio, after the tap only; nothing from the song) and a title flourish, then reveals each player.
- Every pair of players settles the difference between their dots. Each card shows the player's net and the line against every other player. Net = players x own dots - all dots.
- **Settle up** lists the fewest hand-overs (biggest debtor pays biggest creditor until square). Dots only, by Jim's decision: no money in the app.
- **Share the Final Countdown** opens the share sheet (WhatsApp, Mail, Messages). Without a share sheet it copies the text and shows WhatsApp and Email links.

## v4 (20 Dec 2026): the Clubhouse upgrade and standard wording

- **Clubhouse** (one-off £4.99 including VAT, Stripe product prod_VqNy0LZJbcmN0v, price price_1UohCYPNGM6yegi0PEYXtpvi, Stripe Tax on, GB registration only): saved players (tap a name on setup), every finished round kept on the phone (`birdie-dice-history`), lifetime Final Countdown table, records, a card per player with stats, nemesis, favourite customer and head to head.
- Every finished round is recorded for everyone, paid or not, so a buyer sees their past at once.
- **Upgrade pop-up** at the start and the end of every game for players who have not paid. "Not now" or Escape closes it.
- **Payment**: `api/checkout.js` creates a Stripe Checkout Session; Stripe returns to `/?paid={CHECKOUT_SESSION_ID}`; `api/verify.js` confirms it and the phone unlocks (`birdie-dice-pro`). `api/restore.js` unlocks a new phone by the email the buyer paid with.
- Vercel environment variables: `STRIPE_SECRET_KEY` (Jim adds: a restricted key with Checkout Sessions write), `STRIPE_PRICE_ID`, optional `SITE_URL`.
- The unlock lives in the browser. Someone who edits their browser storage could unlock it free; at £4.99 that risk is accepted.
- **Wording**: every score is net; "bogey" and "bogeys"; **Wipeout** is the one name for a second net bogey before the next birdie. New `rules.html` and `terms.html`; privacy page covers Stripe.

## v5 (20 Dec 2026): eagles and Jim's rules wording

- **Eagle** button between Birdie and Bogey. A net eagle earns two rolls; a double on either roll earns its usual extra roll. The second roll shows "Eagle! Second roll". Eagles clear a bogey warning. Logged as "Eagle", counted in the summary and the Clubhouse (net eagles).
- Rules page wording is Jim's edit of 20 Dec (one fix: "Every roll adds").
- Clubhouse player cards add net eagles, dots per round and dots in all.

## v6 (20 Dec 2026): friends' codes, Home Screen card, member look, the website

- **The game moved to `/play`** (`play.html`, served by a rewrite in `vercel.json`). `index.html` is now the website front page. Phones opened from the Home Screen skip the front page and go straight to the game; `#import=` and `?paid=` links are passed on to `/play`. The manifest starts at `/play`. Saved games are untouched (same site, same storage).
- **Friends' codes**: Stripe coupon P7HoSBg2 (100% off the Clubhouse, 100 uses) with promotion codes BRYANTSMATES and JIMSMATES, 50 uses each. Vercel env `BIRDIE_CODES` maps code to promotion code ID. The code box sits on the upgrade pop-up and the Clubhouse page; a code runs a £0 Stripe Checkout that takes the email, so restore by email works for code users too.
- **Home Screen card** on the setup screen until dismissed or installed: iPhone steps, Android steps, or an Install button where the browser offers one.
- **Member look**: paid phones show a gold "Clubhouse member" badge and a gold title.
- **Website**: front page with screenshots of the real game, rules, the Final Countdown, the Clubhouse and golf days (Contact us to jim@allcow.com). Open Graph image `img/og.jpg`, `robots.txt`, `sitemap.xml`. Vercel Web Analytics on every page.
- Privacy and terms: contact is a Contact us button to jim@allcow.com. Company details sit on the terms page (company websites must show them); privacy names the controller and links there.
- Footer: "Inspiration by Bryant Park, built by Allcow."

## v7 (20 Dec 2026): Add to Home Screen button, "double dice"

- **Add to Home Screen** is a button: on the setup card, under every game, and on the website (`/play?install=1`). Where the browser can install (Android, Chrome on a computer) it installs at once. iPhones cannot be installed by a website, so the button opens a numbered guide matched to the phone: Safari on iOS 26 (three-dot button, Share, Add to Home Screen, keep Open as Web App on), older Safari (Share button), Chrome on iPhone (Share in the address bar), other iPhone browsers (open in Safari).
- **Wording**: "double" never stands alone. It is "double dice" for the dice and "double bogey" for the score, in the app, the rules and the website.

## Every release

Change `VERSION` at the top of `sw.js`. Phones then fetch the new files.
Without it, phones that have played before keep the old copy.

## Deploy

1. Create a private GitHub repo `jimharvey-source/birdie-dice` and push this folder.
2. Vercel: new project from the repo, framework "Other", no build command, no output directory.
3. Add the domain. Switch on Web Analytics.

## Moving players off Netlify

`../netlify-move-banner.html` holds a script for the old Netlify copy. Set `NEW_URL`,
paste it above `</body>`, redeploy on Netlify. Players see a gold bar; one tap opens the
new address with their game. Undo history does not travel.

## Tests

113 browser checks plus API checks run (v7) in a phone-sized Chromium on 20 Dec 2026, all passed: Bryant's checklist,
offline reopen, import, the banner link, fonts, 320px width, and an even spread of
faces over 60,000 rolls, plus the summary, the new bogey rule, undo and redo of the log, sharing, games saved before v2, and the Final Countdown sums from Jim's four-player example, the upgrade pop-ups, payment return, restore, saved players and the Clubhouse.

## v8, 22 Dec 2026: Clubhouse Scoreboard look
Scorecard cream, ink black, Allcow yellow (#ffd23f), leaderboard red (#c8102e) for birdies and green (#1b5e20) for bogeys and wipeouts. Oswald (OFL, self-hosted) for names, totals and headings. Black dice with white golf-ball dots. New yellow app icon and link-preview image. Styles sit in a "Clubhouse Scoreboard skin" block at the end of each page's CSS.

## v9, 25 Dec 2026: selling outside the UK
- Paid checkouts go through **Stripe Managed Payments**: Stripe's company Link is the seller, and it charges, files and pays the VAT or sales tax. Buyers see "Sold through Link" on the receipt.
- One Stripe price, price_1UqWf0PNGM6yegi0gOihzhvb: £4.99 inc VAT, €5.99 inc VAT, $5.99 plus sales tax. Other countries pay the pound price, converted by Stripe.
- `api/_market.js` holds the prices shown and the country rules. `api/price.js` tells the pages what to show, from Vercel's country header.
- If Managed Payments refuses a checkout, UK buyers fall back to the old checkout (Allcow sells, UK VAT). Buyers elsewhere see "Checkout is not available right now", because we are registered for VAT in the UK only. The Vercel log says "managed checkout failed".
- Friends' codes always use the old checkout at £0.
- Off switch: set `MANAGED_PAYMENTS` to `off` in Vercel and redeploy. Everyone then gets the old £4.99 checkout. The terms page would need changing back too.
- `STRIPE_MANAGED_PRICE_ID` in Vercel overrides the price in the code. It is not needed today.
