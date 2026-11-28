// One job: list routine and inflated offers with a wait-or-skip line.

import { esc, money, pctOff, checkedPhrase, sourceBit } from "./format.js";
import { productMatches, offerHit } from "./filter.js";
import { VERDICT_LABEL } from "./score.js";

const ADVICE = {
  routine: "Wait or skip. This cut is the kind stores run often.",
  inflated: "Skip the headline percent. The usual price looks soft, so the percent can overstate the bargain.",
};

export function renderFlags(el, products, state) {
  const relaxed = { ...state, real: false };
  const rows = [];
  for (const product of products) {
    if (!productMatches(product, { ...relaxed, verdict: "" })) continue;
    for (const offer of product.offers) {
      if (offer.verdict !== "routine" && offer.verdict !== "inflated") continue;
      if (!offerHit(offer, relaxed)) continue;
      rows.push({ product, offer });
    }
  }
  rows.sort((a, b) => pctOff(b.offer) - pctOff(a.offer) || a.product.product.localeCompare(b.product.product));
  if (!rows.length) {
    el.innerHTML = `<div class="empty"><p>No routine or inflated prices match these filters.</p><button type="button" class="btn" data-act="clear">Clear filters</button></div>`;
    return;
  }
  const note = state.real ? `<p class="flag-note">Real deals only is on. These are the prices that switch hides.</p>` : "";
  el.innerHTML = note + `<div class="flags">${rows.map(({ product, offer }) => `<article class="flag">
    <header class="card-top">
      <button type="button" class="name" data-act="product" data-id="${esc(product.group)}">${esc(product.product)}</button>
      <span class="badge badge-${esc(offer.verdict)}">${esc(VERDICT_LABEL[offer.verdict])}</span>
    </header>
    <p class="price"><span class="sale">${esc(money(offer.sale))}</span> <s>${esc(money(offer.usual))}</s> <span class="off">-${pctOff(offer)}%</span> at ${esc(offer.store)}</p>
    <p class="evidence">${esc(offer.evidence)}</p>
    <p class="advice">${esc(ADVICE[offer.verdict])}</p>
    <p class="checked">${esc(checkedPhrase(offer.checked_utc))} · ${esc(sourceBit(offer))}</p>
    <p class="actions"><a class="btn" href="${esc(offer.url)}" rel="noopener">View at ${esc(offer.store)}</a></p>
  </article>`).join("")}</div>`;
}
