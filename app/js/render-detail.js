import { esc, money, checkedLabel, relativeTo } from "./format.js";
import { discountPct, savings, dealScore, scoreNotes, VERDICT_LABEL, VERDICT_COPY } from "./score.js";
import { matesOf } from "./compare.js";
import { CHECK_RUN } from "../data/deals.js";

function row(label, value) {
  return `<tr><th>${esc(label)}</th><td>${value}</td></tr>`;
}

export function renderDetail(root, deal, deals) {
  if (!deal) {
    root.hidden = true;
    root.innerHTML = "";
    return;
  }
  const pct = discountPct(deal);
  const notes = scoreNotes(deal, deals).map((note) => `<li>${esc(note)}</li>`).join("");
  const group = matesOf(deal, deals);
  const low = Math.min(...group.map((item) => item.sale));
  const compare = group.length < 2
    ? `<p>No other store in this check carried the same item.</p>`
    : `<table class="compare"><caption>Same item in this check</caption><thead><tr><th>Store</th><th>Price</th><th>Checked</th><th></th></tr></thead><tbody>${group.map((item) => `<tr class="${item.sale === low ? "is-cheap" : ""}"><td>${esc(item.store)}${item.sale === low ? " · cheapest" : ""}</td><td>${money(item.sale)}</td><td>${esc(checkedLabel(item.checked_utc))}</td><td><a href="${esc(item.url)}" target="_blank" rel="noopener">View</a></td></tr>`).join("")}</tbody></table>`;
  const extras = [
    deal.code ? `<p>Code <strong>${esc(deal.code)}</strong></p>` : "",
    deal.condition ? `<p>Condition: ${esc(deal.condition)}</p>` : "",
  ].join("");
  root.hidden = false;
  root.innerHTML = `<div class="detail">
    <div class="detail-top">
      <span class="stamp">${esc(deal.store)}</span>
      <button type="button" class="close" data-close="1">Close</button>
    </div>
    <h2>${esc(deal.product)}</h2>
    <p><span class="badge badge-${esc(deal.verdict)}">${esc(VERDICT_LABEL[deal.verdict] || deal.verdict)}</span></p>
    <p class="price-row"><span class="sale">${money(deal.sale)}</span><span class="usual">${money(deal.usual)}</span><span class="pct">-${pct}%</span><span class="save">save ${money(savings(deal))}</span></p>
    <p class="scoreline">Deal score ${dealScore(deal, deals)} of 100</p>
    <h3>Why this score</h3>
    <ul class="why">${notes}</ul>
    <h3>Price breakdown</h3>
    <table class="breakdown">
      ${row("Sale price", money(deal.sale))}
      ${row("Usual price", `${money(deal.usual)} (${esc(deal.usual_basis)})`)}
      ${row("You save", `${money(savings(deal))} · ${pct}%`)}
    </table>
    <h3>Is it really a deal?</h3>
    <p>${esc(VERDICT_COPY[deal.verdict] || "")}</p>
    <p class="evidence">${esc(deal.evidence)}</p>
    <h3>Across stores</h3>
    ${compare}
    <h3>Check record</h3>
    <p>${esc(checkedLabel(deal.checked_utc))} · ${esc(relativeTo(deal.checked_utc, CHECK_RUN.finished_utc))}.</p>
    <p>Read at ${esc(deal.read_at)} · via ${esc(deal.source)}.</p>
    <p><a href="${esc(deal.source_url)}" target="_blank" rel="noopener">Open the ${esc(deal.source)} page we read</a></p>
    ${extras}
    <a class="go store-go" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
  </div>`;
}
