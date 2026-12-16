# David's Barber Shop: demo site

A demo website concept for **David's Barber Shop**, 3010 Williams Dr #228, Georgetown, TX 78628 ((512) 930-1870).
The shop has no working website (the old davidsbarbershopgtx.com domain no longer resolves); online it only shows up on directory listings.

Plain HTML, CSS and JS, no build step. Preview with `python3 -m http.server` and open http://localhost:8000.

## What it does
- **Walk-in first:** the shop runs on "take a number", so the main actions are *Call* and *Directions*, not an online booking form.
- **Posted prices:** reviewers complained about price rises with no notice, so the price board sits high on the page with an "updated" date.
- **Live open/closed pill** and today's row highlighted in the hours table, both computed in Georgetown time (America/Chicago).
- **Motion:** staggered scroll reveals, count-up stats and ticket number, animated barber-pole footer. All off under `prefers-reduced-motion`.
- **Accessibility:** semantic landmarks, skip link, keyboard menu (Escape closes), real alt text, AA contrast. axe-core: 0 violations (normal and reduced motion).
- **Security:** strict CSP (no inline script/style, no third-party hosts), self-hosted fonts, headers in `_headers` (Netlify/Cloudflare) and `vercel.json`.

## Look
Big Shoulders Display (signage headlines), Hanken Grotesk (text), DM Mono (ticket and price board). Colors come from the shop itself: navy flags, barber-station red, blue-and-black checkerboard floor, pale-blue walls.

## To confirm with the shop before launch (marked as guesses)
- **Prices:** only the $28 haircut is confirmed (Google review, Nov 2026). Every price with `*` is a placeholder.
- **Barbers:** Johnny, Tim, Mark and Don are named in Google reviews; reviews say some barbers left in 2024.
- **Years in business:** "20+" is based on reviewers who say they've come for about two decades.
- **Photos:** taken from the shop's public Google Maps listing (owner and customer uploads). Replace with the shop's own photos, or get permission, before launch.

Fonts are under the SIL Open Font License (see `assets/fonts/OFL-LICENSE.txt`).
