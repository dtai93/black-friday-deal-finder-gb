import { esc, money, checkedPhrase } from "./format.js";
import { discountPct, savings, dealScore, VERDICT_LABEL } from "./score.js";
import { alsoText, matesOf } from "./compare.js";

function glyph(category) {
  return `<span class="glyph" aria-hidden="true">${esc(category.slice(0, 1))}</span>`;
}

function card(deal, deals) {
  const pct = discountPct(deal);
  const also = alsoText(deal, deals);
  const several = matesOf(deal, deals).length > 1;
  const note = [deal.condition, deal.code ? `code ${deal.code}` : ""].filter(Boolean).join(", ");
  const extra = [
    also ? `<p class="also">${esc(also)}${note ? ` · ${esc(note)}` : ""}</p>` : "",
    !also && note ? `<p class="cond">Note: ${esc(note)}</p>` : "",
  ].join("");
  return `<article class="card">
    <div class="card-kicker">
      <span class="stamp">${esc(deal.store)}</span>
      <span class="cat">${glyph(deal.category)} ${esc(deal.category)}</span>
      <span class="badge badge-${esc(deal.verdict)}" title="Deal score ${dealScore(deal, deals)}">${esc(VERDICT_LABEL[deal.verdict] || deal.verdict)} ${dealScore(deal, deals)}</span>
    </div>
    <h2 class="product">${esc(deal.product)}</h2>
    <p class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="pct">-${pct}%</span>
    </p>
    <p class="was-row">
      <span class="usual">was ${money(deal.usual)}</span>
      <span class="save">save ${money(savings(deal))}</span>
    </p>
    <p class="evidence">${esc(deal.evidence)}</p>
    <p class="checked">${esc(checkedPhrase(deal.checked_utc))} · via ${esc(deal.source)}</p>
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
