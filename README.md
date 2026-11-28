# black-friday-deal-finder-gb

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/dtai93/black-friday-deal-finder-gb/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/dtai93/black-friday-deal-finder-gb/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bargain Ledger is a checked list of 42 real Black Friday deals at 4 stores (Amazon, Best Buy, Walmart, and Woot), read by the agent on 28 Nov 2026 UTC. Each row has a store link, sale price, usual price, discount, check time, source, and a verdict that separates a true low from a routine or inflated sale. Search, category, store, discount, and verdict filters narrow the list, the same item can be compared across stores, and the layout works on a phone. The site is static HTML, CSS, and ES modules in app/, with the deals in app/data/deals.js. main.ts copies that site and writes the make.fun dossier.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node serve.ts  # then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=57606m4t&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
