// One job: paint products sold at two or more stores, widest price gap first.

import { esc, money } from "./format.js";

export function compareRows(products) {
  return products
    .filter((p) => p.storeCount > 1)
    .slice()
    .sort((a, b) => b.spread - a.spread || a.product.localeCompare(b.product));
}

function prices(product) {
  const cheap = product.offers[0].sale;
  return product.offers.map((o) => {
    const mark = o.sale <= cheap + 0.009 ? " is-cheap" : "";
    const note = o.sale <= cheap + 0.009 ? "Cheapest" : `+${money(o.sale - cheap)}`;
    return `<a class="price-pill${mark}" href="${esc(o.url)}" rel="noopener">${esc(o.store)} ${esc(money(o.sale))} <span>${esc(note)}</span></a>`;
  }).join("");
}

export function renderCompare(el, products) {
  const rows = compareRows(products);
  if (!rows.length) {
    el.innerHTML = `<div class="empty"><p>No product in this filter is listed at two stores.</p><button type="button" class="btn" data-act="clear">Clear filters</button></div>`;
    return;
  }
  el.innerHTML = `<div class="compare">${rows.map((p) => `<article class="compare-row">
    <button type="button" class="name" data-act="product" data-id="${esc(p.group)}">${esc(p.product)}</button>
    <p class="spread">${esc(money(p.spread))} spread · ${p.storeCount} stores · cheapest ${esc(p.offers[0].store)}</p>
    <div class="pills">${prices(p)}</div>
  </article>`).join("")}</div>`;
}
