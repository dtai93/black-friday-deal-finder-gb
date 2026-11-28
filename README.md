# black-friday-deal-finder-gb

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/dtai93/black-friday-deal-finder-gb/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/dtai93/black-friday-deal-finder-gb/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bargain Ledger is a checked list of 93 products and 131 offers at 14 stores, read on 28 Nov 2026 between 03:40 and 04:00 UTC. Each card shows the product, store, sale price, usual price, discount, a store link, and the time that price was checked. A verdict separates a real cut from a routine or inflated sale. New low means the source called that price the lowest it has recorded. Strong means the dollars match a real gap under the printed usual price. Routine means a small cut of the kind stores run often. Inflated means the usual price looks like a soft list price, so the percent can overstate the bargain. Search, category, store, discount, verdict, and price filters narrow the list. The same product can be compared across stores. The layout works on a phone.

Most prices were read from deals roundups (CNET, The Verge, 9to5Toys, and Tom's Guide), not from the store page itself. One offer, Sonos Play, was read on the Sonos store page. Prices change within hours. The discount on each card is the gap between the two prices that source printed. There is no price history here, and no lowest-ever claim unless that source said so.

The site is static HTML, CSS, and ES modules in app/, with the deals in app/data/deals.js. Opening the page does not request the network. main.ts copies the site and the screenshots and writes the make.fun dossier.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node serve.ts  # then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=57606m4t&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
