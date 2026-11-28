import { esc } from "./format.js";
import { matches, countBy } from "./filter.js";
import { discountPct, VERDICT_LABEL } from "./score.js";

const VERDICTS = ["new-low", "strong", "routine", "inflated"];
const MINS = [0, 10, 20, 30, 40, 50];
const SORTS = [
  ["score", "Deal score"],
  ["pct", "Biggest % off"],
  ["save", "Biggest $ saved"],
  ["price", "Lowest price"],
  ["recent", "Recently checked"],
];

function pool(deals, state, clear) {
  const relaxed = { ...state, ...clear };
  return deals.filter((deal) => matches(deal, relaxed));
}

function chip(key, value, label, count, on) {
  return `<button type="button" class="chip${on ? " on" : ""}" data-k="${key}" data-v="${esc(value)}" aria-pressed="${on ? "true" : "false"}">${esc(label)} <span class="count">${count}</span></button>`;
}

export function renderFilters(root, deals, state) {
  const cats = countBy(pool(deals, state, { cat: "" }), "category");
  const stores = countBy(pool(deals, state, { store: "" }), "store");
  const verdicts = Object.fromEntries(countBy(pool(deals, state, { verdict: "" }), "verdict"));
  const minPool = pool(deals, state, { min: 0 });
  const catChips = chip("cat", "", "All", cats.reduce((n, row) => n + row[1], 0), !state.cat)
    + cats.map(([name, n]) => chip("cat", name, name, n, state.cat === name)).join("");
  const storeChips = chip("store", "", "All", stores.reduce((n, row) => n + row[1], 0), !state.store)
    + stores.map(([name, n]) => chip("store", name, name, n, state.store === name)).join("");
  const verdictChips = VERDICTS.map((key) => chip("verdict", key, VERDICT_LABEL[key], verdicts[key] || 0, state.verdict === key)).join("");
  const minChips = MINS.map((n) => {
    const count = minPool.filter((deal) => discountPct(deal) >= n).length;
    const label = n === 0 ? "Any" : `${n}%+`;
    return chip("min", String(n), label, count, state.min === n);
  }).join("");
  root.innerHTML = `
    <section class="facet"><h2>Category</h2><div class="chips">${catChips}</div></section>
    <section class="facet"><h2>Store</h2><div class="chips">${storeChips}</div></section>
    <section class="facet"><h2>Minimum discount</h2><div class="chips">${minChips}</div></section>
    <section class="facet"><h2>Verdict</h2><div class="chips">${verdictChips}</div></section>`;
}

function activeChip(key, label) {
  return `<button type="button" class="chip on" data-k="${key}" data-v="">${esc(label)} ×</button>`;
}

export function renderToolbar(root, state, shown, total) {
  const chips = [];
  if (state.q) chips.push(activeChip("q", state.q));
  if (state.cat) chips.push(activeChip("cat", state.cat));
  if (state.store) chips.push(activeChip("store", state.store));
  if (state.min) chips.push(activeChip("min", `${state.min}%+`));
  if (state.verdict) chips.push(activeChip("verdict", VERDICT_LABEL[state.verdict] || state.verdict));
  const options = SORTS.map(([value, label]) => `<option value="${value}"${state.sort === value ? " selected" : ""}>${label}</option>`).join("");
  const clear = chips.length ? `<button type="button" class="clear" data-clear="1">Clear all</button>` : "";
  root.innerHTML = `
    <p class="tally">${shown} of ${total} deals</p>
    <div class="active">${chips.join("")}${clear}</div>
    <div class="sort"><label>Sort <select id="sort">${options}</select></label></div>`;
}
