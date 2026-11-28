// One job: fill the tally line and the real-deals switch label.

import { windowLabel } from "./format.js";
import { hiddenByReal } from "./filter.js";

export function renderStats(el, products, deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  const flagged = deals.filter((d) => d.verdict === "routine" || d.verdict === "inflated").length;
  const times = deals.map((d) => d.checked_utc).sort();
  const when = windowLabel(times[0], times[times.length - 1]);
  el.textContent = `${products.length} products · ${deals.length} offers · ${stores} stores · ${lows} new lows · ${flagged} flagged routine/inflated · checked ${when}`;
}

export function renderRealSwitch(countEl, products, state) {
  const n = hiddenByReal(products, state);
  if (!n) countEl.textContent = "";
  else countEl.textContent = state.real ? `${n} set aside` : `hides ${n} products`;
}
