// One job: paint filter choices, active chips, and the sort/view bar.

import { esc } from "./format.js";
import { countFacets } from "./filter.js";
import { VERDICT_LABEL } from "./score.js";

const MIN_LABEL = { 0: "Any", 10: "10%+", 20: "20%+", 30: "30%+", 40: "40%+", 50: "50%+" };
const MAX_LABEL = { 0: "Any", 50: "Under $50", 100: "Under $100", 250: "Under $250", 500: "Under $500", 1000: "Under $1,000" };
const SORTS = [
  ["score", "Best deal score"],
  ["pct", "Biggest % off"],
  ["save", "Biggest $ saved"],
  ["price", "Lowest price"],
  ["stores", "Most stores"],
  ["recent", "Newest check"],
];

function opt(key, value, label, count, on) {
  return `<button type="button" class="opt${on ? " is-on" : ""}" data-act="set" data-k="${esc(key)}" data-v="${esc(value)}" aria-pressed="${on ? "true" : "false"}">${esc(label)} <span class="n">${count}</span></button>`;
}

function group(title, html) {
  return `<fieldset><legend>${esc(title)}</legend><div class="opts">${html}</div></fieldset>`;
}

export function renderFilters(el, products, state) {
  const f = countFacets(products, state);
  const shown = (name, n, key) => n > 0 || state[key] === name;
  const cats = f.categories.filter(([name, n]) => shown(name, n, "cat")).map(([name, n]) => opt("cat", name, name, n, state.cat === name)).join("");
  const stores = f.stores.filter(([name, n]) => shown(name, n, "store")).map(([name, n]) => opt("store", name, name, n, state.store === name)).join("");
  const live = (count, selected) => count > 0 || selected;
  const mins = f.mins.filter(([n, c]) => n === 0 || live(c, state.min === n)).map(([n, c]) => opt("min", n, MIN_LABEL[n], c, state.min === n)).join("");
  const verdicts = f.verdicts.filter(([key, c]) => key === "" || live(c, state.verdict === key)).map(([key, c]) => opt("verdict", key, key ? VERDICT_LABEL[key] : "Any", c, state.verdict === key)).join("");
  const maxes = f.maxes.filter(([n, c]) => n === 0 || live(c, state.max === n)).map(([n, c]) => opt("max", n, MAX_LABEL[n], c, state.max === n)).join("");
  const multiOn = state.multi ? "true" : "false";
  el.innerHTML = `
    <div class="sheet-head">
      <h2>Filters</h2>
      <button type="button" class="btn ghost" data-act="sheet-close">Close</button>
    </div>
    ${group("Category", opt("cat", "", "Any", f.openCat, !state.cat) + cats)}
    ${group("Store", opt("store", "", "Any", f.openStore, !state.store) + stores)}
    ${group("Minimum discount", mins)}
    ${group("Verdict", verdicts)}
    ${group("Max price", maxes)}
    <label class="switch row-switch">
      <input type="checkbox" id="multi" ${state.multi ? "checked" : ""}>
      At 2+ stores <span class="hides">${f.multi}</span>
    </label>`;
}

function chip(key, label) {
  return `<button type="button" class="active-chip" data-act="unset" data-k="${esc(key)}">${esc(label)} <span aria-hidden="true">×</span></button>`;
}

export function renderChips(el, state) {
  const chips = [];
  if (state.q) chips.push(chip("q", state.q));
  if (state.cat) chips.push(chip("cat", state.cat));
  if (state.store) chips.push(chip("store", state.store));
  if (state.min) chips.push(chip("min", MIN_LABEL[state.min]));
  if (state.verdict) chips.push(chip("verdict", VERDICT_LABEL[state.verdict] || state.verdict));
  if (state.max) chips.push(chip("max", MAX_LABEL[state.max]));
  if (state.real) chips.push(chip("real", "Real deals only"));
  if (state.multi) chips.push(chip("multi", "At 2+ stores"));
  const clear = chips.length ? `<button type="button" class="btn ghost" data-act="clear">Clear all</button>` : "";
  el.innerHTML = chips.join("") + clear;
}

export function renderToolbar(el, state, shown, total) {
  const options = SORTS.map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`).join("");
  el.innerHTML = `
    <p class="tally">${shown} of ${total} products</p>
    <label class="sort">Sort <select id="sort">${options}</select></label>
    <div class="views" role="group" aria-label="Layout">
      <button type="button" data-act="view" data-view="cards" aria-pressed="${state.view !== "list"}">Cards</button>
      <button type="button" data-act="view" data-view="list" aria-pressed="${state.view === "list"}">List</button>
    </div>`;
}

export function activeCount(state) {
  return ["q", "cat", "store", "min", "verdict", "max", "real", "multi"].filter((k) => state[k]).length;
}
