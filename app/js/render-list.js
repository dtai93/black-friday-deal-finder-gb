// One job: paint the dense one-row list of products.

import { esc, money, pctOff, checkedLabel } from "./format.js";
import { headOffer } from "./filter.js";
import { VERDICT_LABEL } from "./score.js";

function row(product, state) {
  const head = headOffer(product, state);
  const stores = product.stores.join(", ");
  return `<article class="list-row">
    <button type="button" class="name" data-act="product" data-id="${esc(product.group)}">${esc(product.product)}</button>
    <span class="sale">${esc(money(head.sale))}</span>
    <s class="usual" title="${esc(head.usual_basis)}">${esc(money(head.usual))}</s>
    <span class="off">-${pctOff(head)}%</span>
    <span class="badge badge-${esc(head.verdict)}">${esc(VERDICT_LABEL[head.verdict] || head.verdict)}</span>
    <span class="stores" title="${esc(stores)}">${product.storeCount} ${product.storeCount === 1 ? "store" : "stores"}</span>
    <span class="checked">${esc(checkedLabel(head.checked_utc))}</span>
    <a class="btn" href="${esc(head.url)}" rel="noopener">View at ${esc(head.store)}</a>
  </article>`;
}

export function renderList(el, products, state) {
  if (!products.length) {
    el.innerHTML = `<div class="empty"><p>No deals match these filters.</p><button type="button" class="btn" data-act="clear">Clear filters</button></div>`;
    return;
  }
  el.innerHTML = `<div class="list" role="table" aria-label="Deals">
    <div class="list-head" role="row">
      <span>Product</span><span>Sale</span><span>Usual</span><span>Off</span><span>Verdict</span><span>Stores</span><span>Checked</span><span>Link</span>
    </div>
    ${products.map((p) => row(p, state)).join("")}
  </div>`;
}
