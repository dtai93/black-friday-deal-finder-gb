// One job: paint the product drawer and its store comparison.

import { esc, money, pctOff, dollarsOff, checkedPhrase, sourceBit } from "./format.js";
import { headOffer } from "./filter.js";
import { dealBits, VERDICT_LABEL, VERDICT_COPY } from "./score.js";

function vsCheap(offer, cheapest) {
  const gap = offer.sale - cheapest;
  if (gap <= 0.009) return "Cheapest";
  return `+${money(gap)}`;
}

function offerRow(offer, cheapest) {
  return `<tr>
    <th scope="row">${esc(offer.store)}<span class="sub">${esc(sourceBit(offer))}</span></th>
    <td class="num" data-label="Sale">${esc(money(offer.sale))}</td>
    <td class="num" data-label="Usual"><s title="${esc(offer.usual_basis)}">${esc(money(offer.usual))}</s></td>
    <td class="num" data-label="Off">-${pctOff(offer)}%</td>
    <td data-label="Vs cheapest">${esc(vsCheap(offer, cheapest))}</td>
    <td data-label="Verdict"><span class="badge badge-${esc(offer.verdict)}">${esc(VERDICT_LABEL[offer.verdict])}</span></td>
    <td data-label="Checked">${esc(checkedPhrase(offer.checked_utc))}</td>
    <td data-label="Link"><a href="${esc(offer.url)}" rel="noopener">View</a></td>
  </tr>`;
}

function extras(offers) {
  const rows = [];
  for (const offer of offers) {
    if (offer.condition) rows.push(`${offer.store}: ${offer.condition}`);
    if (offer.code) rows.push(`${offer.store} code: ${offer.code}`);
    if (offer.ends) rows.push(`${offer.store} ends: ${offer.ends}`);
  }
  if (!rows.length) return "";
  return `<h3>Condition or code</h3><ul>${rows.map((line) => `<li>${esc(line)}</li>`).join("")}</ul>`;
}

export function renderDetail(el, product, state) {
  if (!product) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  const head = headOffer(product, state);
  const bits = dealBits(head, product);
  const cheap = product.offers[0].sale;
  const single = product.storeCount < 2
    ? `<p>This is a single-store check. No second store was in the sources we read.</p>`
    : "";
  const prior = product.priorLow == null
    ? "No earlier low was recorded in this check."
    : `A source also noted a prior low of ${money(product.priorLow)}.`;
  const proofs = product.offers.map((o) => `<li><strong>${esc(o.store)}.</strong> ${esc(o.evidence)}</li>`).join("");
  el.hidden = false;
  el.innerHTML = `
    <div class="detail-bar">
      <button type="button" class="btn" data-act="close">Close</button>
    </div>
    <h2 id="detail-title">${esc(product.product)}</h2>
    <p class="meta">${esc(product.brand)} · ${esc(product.category)}</p>
    <p class="price">
      <span class="sale">${esc(money(head.sale))}</span>
      <s class="usual" title="${esc(head.usual_basis)}">${esc(money(head.usual))}</s>
      <span class="off">-${pctOff(head)}%</span>
      <span class="save">save ${esc(money(dollarsOff(head)))}</span>
      <span class="badge badge-${esc(head.verdict)}">${esc(VERDICT_LABEL[head.verdict])}</span>
    </p>
    <h3>Store comparison</h3>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Store</th><th>Sale</th><th>Usual</th><th>Off</th><th>Vs cheapest</th><th>Verdict</th><th>Checked</th><th>Link</th></tr></thead>
        <tbody>${product.offers.map((o) => offerRow(o, cheap)).join("")}</tbody>
      </table>
    </div>
    <h3>Is it really a deal?</h3>
    <p>${esc(VERDICT_COPY[head.verdict] || "")}</p>
    ${single}
    <ul class="proofs">${proofs}</ul>
    <p>${esc(prior)} Usual price basis: ${esc(head.usual_basis)}.</p>
    <h3>Why this score</h3>
    <p>Deal score ${bits.score} of 100, from the price on this card.</p>
    <ul>${bits.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
    ${extras(product.offers)}`;
}
