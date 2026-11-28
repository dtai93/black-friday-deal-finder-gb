import { esc, money, checkedPhrase, relativeTo } from "./format.js";
import { discountPct, savings, dealScore, VERDICT_LABEL } from "./score.js";
import { alsoText, matesOf } from "./compare.js";
import { CHECK_RUN } from "../data/deals.js";

function glyph(category) {
  return `<span class="glyph" aria-hidden="true">${esc(category.slice(0, 1))}</span>`;
}

function card(deal, deals) {
  const pct = discountPct(deal);
  const also = alsoText(deal, deals);
  const several = matesOf(deal, deals).length > 1;
  const extra = [
    deal.condition ? `<p class="cond">${esc(deal.condition)}</p>` : "",
    deal.code ? `<p class="cond">Code ${esc(deal.code)}</p>` : "",
    also ? `<p class="also">${esc(also)}</p>` : "",
  ].join("");
  return `<article class="card">
    <div class="card-kicker">
      <span class="stamp">${esc(deal.store)}</span>
      <span class="cat">${glyph(deal.category)} ${esc(deal.category)}</span>
      <span class="badge badge-${esc(deal.verdict)}">${esc(VERDICT_LABEL[deal.verdict] || deal.verdict)}</span>
    </div>
    <h2 class="product">${esc(deal.product)}</h2>
    <p class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">-${pct}%</span>
      <span class="save">save ${money(savings(deal))}</span>
    </p>
    <p class="scoreline">Deal score ${dealScore(deal, deals)}</p>
    <p class="evidence">${esc(deal.evidence)}</p>
    <p class="checked">${esc(checkedPhrase(deal.checked_utc))} · ${esc(relativeTo(deal.checked_utc, CHECK_RUN.finished_utc))} · via ${esc(deal.source)}</p>
    ${extra}
    <div class="card-actions">
      <button type="button" class="texty" data-open="${esc(deal.id)}">${several ? "Compare stores" : "Price check"}</button>
      <a class="go" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
    </div>
  </article>`;
}

export function renderList(root, rows, deals) {
  if (!rows.length) {
    root.innerHTML = `<p class="empty">Nothing in the ledger matches. Clear a filter, or search a brand such as Sony or Dyson.</p>`;
    return;
  }
  root.innerHTML = rows.map((deal) => card(deal, deals)).join("");
}
