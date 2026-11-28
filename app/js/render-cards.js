// One job: paint one card per product, led by the cheapest matching offer.

import { esc, money, pctOff, dollarsOff, checkedPhrase, sourceBit } from "./format.js";
import { headOffer } from "./filter.js";
import { dealBits } from "./score.js";

function meter(offer, prior) {
  const usual = Number(offer.usual) || 1;
  const saleAt = Math.max(0, Math.min(100, (offer.sale / usual) * 100));
  let tick = "";
  if (prior != null && prior !== "") {
    const at = Math.max(0, Math.min(100, (Number(prior) / usual) * 100));
    tick = `<span class="tick" style="left:${at}%" title="Prior low ${esc(money(prior))}"></span>`;
  }
  const label = `Sale is ${money(offer.sale)} of the ${money(offer.usual)} usual price`;
  return `<div class="meter" role="img" aria-label="${esc(label)}"><span class="meter-pay" style="width:${saleAt}%"></span>${tick}</div>`;
}

function alsoLine(product, head) {
  const rest = product.offers.filter((o) => o.id !== head.id);
  if (!rest.length) return "";
  const bits = rest.map((o) => {
    const title = `${checkedPhrase(o.checked_utc)} · ${sourceBit(o)}`;
    return `<a href="${esc(o.url)}" rel="noopener" title="${esc(title)}">${esc(o.store)} ${esc(money(o.sale))}</a>`;
  });
  return `<p class="also">Also at: ${bits.join(" · ")}</p>`;
}

function chips(offer) {
  const items = [];
  if (offer.condition) items.push(["Condition", offer.condition]);
  if (offer.code) items.push(["Code", offer.code]);
  if (offer.ends) items.push(["Ends", offer.ends]);
  if (!items.length) return "";
  return `<p class="chips">${items.map(([k, v]) => `<span class="chip">${esc(k)}: ${esc(v)}</span>`).join("")}</p>`;
}

function card(product, state) {
  const head = headOffer(product, state);
  const { score } = dealBits(head, product);
  const off = pctOff(head);
  const compare = product.storeCount > 1
    ? `<button type="button" class="btn ghost" data-act="product" data-id="${esc(product.group)}">Compare ${product.storeCount} stores</button>`
    : "";
  return `<article class="card">
    <header class="card-top">
      <button type="button" class="name" data-act="product" data-id="${esc(product.group)}">${esc(product.product)}</button>
      <span class="badge badge-${esc(head.verdict)}">${esc(badgeWord(head.verdict))}</span>
    </header>
    <p class="meta">${esc(product.brand)} · ${esc(product.category)} · score ${score}</p>
    <p class="price">
      <span class="sale">${esc(money(head.sale))}</span>
      <s class="usual" title="${esc(head.usual_basis)}">${esc(money(head.usual))}</s>
      <span class="off">-${off}%</span>
      <span class="save">save ${esc(money(dollarsOff(head)))}</span>
    </p>
    ${meter(head, product.priorLow)}
    <p class="evidence">${esc(head.evidence)}</p>
    <p class="checked">${esc(checkedPhrase(head.checked_utc))} · ${esc(sourceBit(head))}</p>
    ${alsoLine(product, head)}
    ${chips(head)}
    <p class="actions">
      <a class="btn" href="${esc(head.url)}" rel="noopener">View at ${esc(head.store)}</a>
      ${compare}
    </p>
  </article>`;
}

function badgeWord(verdict) {
  if (verdict === "new-low") return "New low";
  if (verdict === "strong") return "Strong";
  if (verdict === "routine") return "Routine";
  return "Inflated";
}

export function renderCards(el, products, state) {
  if (!products.length) {
    el.innerHTML = `<div class="empty"><p>No deals match these filters.</p><button type="button" class="btn" data-act="clear">Clear filters</button></div>`;
    return;
  }
  el.innerHTML = `<div class="grid">${products.map((p) => card(p, state)).join("")}</div>`;
}
