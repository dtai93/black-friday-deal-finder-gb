// One job: wire the ledger page to the URL and the deal data.

import { DEALS } from "../data/deals.js";
import { buildProducts } from "./group.js";
import { readState, writeState, blankFilters } from "./state.js";
import { filterProducts, sortProducts } from "./filter.js";
import { renderStats, renderRealSwitch } from "./render-stats.js";
import { renderFilters, renderChips, renderToolbar, activeCount } from "./render-filters.js";
import { renderCards } from "./render-cards.js";
import { renderList } from "./render-list.js";
import { renderDetail } from "./render-detail.js";
import { renderCompare } from "./render-compare.js";
import { renderFlags } from "./render-flags.js";

const PRODUCTS = buildProducts(DEALS);
const $ = (id) => document.querySelector(id);
const statsEl = $("#stats");
const realEl = $("#real");
const realCountEl = $("#real-count");
const searchEl = $("#q");
const filtersEl = $("#filters");
const chipsEl = $("#chips");
const toolbarEl = $("#toolbar");
const listEl = $("#list");
const compareEl = $("#compare");
const flagsEl = $("#flags");
const detailEl = $("#detail");
const scrimEl = $("#scrim");
const toggleEl = $("#filter-toggle");
const tabEls = [...document.querySelectorAll("#tabs [data-tab]")];

let state = readState();
let scrollY = 0;
let openId = "";

function paint() {
  const rows = sortProducts(filterProducts(PRODUCTS, state), state);
  renderStats(statsEl, PRODUCTS, DEALS);
  renderRealSwitch(realCountEl, PRODUCTS, state);
  realEl.checked = state.real;
  if (searchEl.value !== state.q) searchEl.value = state.q;
  renderFilters(filtersEl, PRODUCTS, state);
  renderChips(chipsEl, state);
  listEl.hidden = state.tab !== "deals";
  compareEl.hidden = state.tab !== "compare";
  flagsEl.hidden = state.tab !== "flags";
  if (state.tab === "deals") {
    renderToolbar(toolbarEl, state, rows.length, PRODUCTS.length);
    if (state.view === "list") renderList(listEl, rows, state);
    else renderCards(listEl, rows, state);
  } else if (state.tab === "compare") {
    const n = rows.filter((p) => p.storeCount > 1).length;
    toolbarEl.innerHTML = `<p class="tally">${n} products at 2 or more stores</p>`;
    renderCompare(compareEl, rows);
  } else {
    toolbarEl.innerHTML = `<p class="tally">Routine and inflated prices in this filter</p>`;
    renderFlags(flagsEl, PRODUCTS, state);
  }
  const product = PRODUCTS.find((p) => p.group === state.product) || null;
  const justOpened = Boolean(product) && state.product !== openId;
  if (justOpened) scrollY = window.scrollY;
  renderDetail(detailEl, product, state);
  scrimEl.hidden = !product;
  document.body.classList.toggle("has-deal", Boolean(product));
  if (!product && openId) window.scrollTo(0, scrollY);
  if (justOpened) {
    const close = detailEl.querySelector("[data-act=close]");
    if (close) close.focus({ preventScroll: true });
  }
  openId = product ? state.product : "";
  filtersEl.classList.toggle("is-open", state.sheet);
  toggleEl.textContent = state.sheet ? "Hide filters" : `Filters (${activeCount(state)})`;
  toggleEl.setAttribute("aria-expanded", state.sheet ? "true" : "false");
  for (const tab of tabEls) tab.setAttribute("aria-pressed", tab.dataset.tab === state.tab ? "true" : "false");
  writeState(state);
}

function setState(partial) {
  state = { ...state, ...partial };
  paint();
}

const CLEAR = { q: "", cat: "", store: "", min: 0, verdict: "", real: false, multi: false, max: 0 };

document.querySelector("#finder").addEventListener("submit", (event) => event.preventDefault());
searchEl.addEventListener("input", () => setState({ q: searchEl.value }));
realEl.addEventListener("change", () => setState({ real: realEl.checked }));

document.body.addEventListener("change", (event) => {
  if (event.target.id === "sort") setState({ sort: event.target.value });
  if (event.target.id === "multi") setState({ multi: event.target.checked });
});

document.body.addEventListener("click", (event) => {
  const t = event.target.closest("[data-act], [data-tab]");
  if (event.target === scrimEl) {
    setState({ product: "" });
    return;
  }
  if (!t) return;
  const act = t.dataset.act || "";
  if (t.dataset.tab) {
    setState({ tab: t.dataset.tab });
    return;
  }
  if (act === "product") setState({ product: t.dataset.id, sheet: false });
  else if (act === "close") setState({ product: "" });
  else if (act === "clear") setState(blankFilters());
  else if (act === "sheet" || act === "sheet-close") setState({ sheet: act === "sheet" ? !state.sheet : false });
  else if (act === "view") setState({ view: t.dataset.view === "list" ? "list" : "cards" });
  else if (act === "unset") setState({ [t.dataset.k]: CLEAR[t.dataset.k] });
  else if (act === "set") {
    const key = t.dataset.k;
    let value = t.dataset.v;
    if (key === "min" || key === "max") value = Number(value) || 0;
    const same = String(state[key]) === String(value);
    if (same && value !== "" && value !== 0) value = key === "min" || key === "max" ? 0 : "";
    setState({ [key]: value });
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (state.product) setState({ product: "" });
  else if (state.sheet) setState({ sheet: false });
});

window.addEventListener("popstate", () => {
  state = readState();
  paint();
});

paint();
