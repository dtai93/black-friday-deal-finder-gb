# Bargain Ledger

## 2026-11-28 phase 2
Done: receipt-style Bargain Ledger in app/ (no starter page files). Search, category, store, minimum discount, and verdict filters with counts, removable chips, and sort. Deal score puts the two new lows first and caps inflated list-price gaps. Detail panel shows the check record, price breakdown, and same-item prices across stores. Checked in Chrome at 1280x800 (cover, ?q=sony&min=30, ?deal=airpods-pro-3-amazon) and 390x844 with filters open. main.ts still copies app/ and writes dossier.json.
Next: screenshots/ are still the starter renders. Replace them with real Bargain Ledger shots (cover, a filter, a deal panel, a phone frame), each under 256 KiB. Glance at type when the cover is shrunk to 768x480.

## 2026-11-28 V2 phase A data
Done: re-fetched the v1 roundups (CNET main, Best Buy, Walmart, headphones, TVs, 9to5Toys) plus The Verge Apple and main lists and Tom's Guide PS5. deals.js now has 131 offers, 93 products, 14 stores, 26 groups at 2+ stores, 14 categories. Window 2026-11-28T03:39:58Z to 2026-11-28T04:00:00Z, 10 source pages. Verdicts: 100 strong, 23 routine, 6 inflated, 2 new-low. Store-page share 0.8% (Sonos Play only). B&H and Dell pages were blocked or redirected; Govee's lamp page showed $79.99, not the $54 sale, so those stayed "deals source".
Dropped from v1 because the new fetch did not show that price again: Echo Dot at Best Buy, AirPods 4 at Best Buy, Dyson V9 at Best Buy, MacBook Pro 14 M5 Pro at Best Buy. Dyson Amazon stayed but is "strong", not "new-low": the CNET page says 55% off the usual $600, not an all-time low. AirPods Pro 3 at Best Buy moved from $180 to $150. Alienware Aurora 16 at Walmart is now $1,299 / $2,000.
Next: phase B site UI should read `group` and compare the same product across stores. Category labels changed (Headphones & audio, Vacuums & home, and the new ones). Store-page reads are still thin; retry Woot, Best Buy, and brand shops that are not behind a block page.

## 2026-11-28 V2 phase B site
Done: Bargain Ledger now shows one card per product (93), cheapest offer first, with also-at links, compare, verdict, meter, and check line. URL restores q, cat, store, min, verdict, real, multi, max, sort, view, product, tab, and the phone filter sheet. Compare tab sorts by price spread. Flags tab lists routine and inflated offers with a wait-or-skip line. Detail drawer compares every store. Checked in Chrome at 1280, 1024, and 390, including ?q=sony&min=30, ?real=1&sort=pct, ?multi=1&store=Best%20Buy, ?view=list, ?product=beats-studio-pro, ?tab=compare, ?tab=flags.
Next: phase C should replace screenshots/ with real renders (cover, a filter, a 3-store product, a phone frame). Code without deals.js is about 51 KB; deals.js is about 86 KB. Store-page reads are still thin.

## 2026-11-28 V2 phase C
Done: deal check passed (131 offers, 93 products). Spot-checked AirPods Pro 3, Arlo, Beats Studio Pro, Elden Ring, Sonos Play, and Fire TV Stick 4K Plus against the pages fetched this session; prices still match. Desktop grid now shows two complete rows. Store links use rel="noopener". Zero-count filters stay hidden. Screenshots replaced: 1-cover (20%+), 2-filter (tv + Best Buy + 30%), 3-compare (Beats Studio Pro), 4-phone. main.ts writes a clean out/ with those four shots. README counts updated.
Next: none for this bounty pass. Prices will drift within hours. Store-page reads are still one row (Sonos Play).
