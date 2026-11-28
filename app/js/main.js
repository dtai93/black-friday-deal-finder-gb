import { DEALS, CHECK_RUN } from "../data/deals.js";
import { readState, writeState } from "./state.js";
import { filterDeals, sortDeals } from "./filter.js";
import { renderFilters, renderToolbar } from "./render-filters.js";
import { renderList } from "./render-list.js";
import { renderDetail } from "./render-detail.js";
import { windowLabel } from "./format.js";

const statsEl = document.querySelector("#stats");
const searchEl = document.querySelector("#q");
const filtersEl = document.querySelector("#filters");
const toolbarEl = document.querySelector("#toolbar");
const listEl = document.querySelector("#list");
const detailEl = document.querySelector("#detail");
const scrimEl = document.querySelector("#scrim");
const toggleEl = document.querySelector("#filter-toggle");

let state = readState();

function statsLine() {
  const stores = new Set(DEALS.map((deal) => deal.store)).size;
  const lows = DEALS.filter((deal) => deal.verdict === "new-low").length;
  const when = windowLabel(CHECK_RUN.started_utc, CHECK_RUN.finished_utc);
  return `${DEALS.length} deals checked · ${stores} stores · ${lows} new lows · <span class="when">checked ${when}</span>`;
}

function paint() {
  const rows = sortDeals(filterDeals(DEALS, state), state.sort, DEALS);
  statsEl.innerHTML = statsLine();
  if (searchEl.value !== state.q) searchEl.value = state.q;
  renderFilters(filtersEl, DEALS, state);
  renderToolbar(toolbarEl, state, rows.length, DEALS.length);
  renderList(listEl, rows, DEALS);
  const open = DEALS.find((deal) => deal.id === state.deal) || null;
  renderDetail(detailEl, open, DEALS);
  scrimEl.hidden = !open;
  document.body.classList.toggle("has-deal", Boolean(open));
  filtersEl.classList.toggle("is-open", state.view === "filters");
  toggleEl.setAttribute("aria-expanded", state.view === "filters" ? "true" : "false");
  toggleEl.textContent = state.view === "filters" ? "Hide filters" : "Filters";
  writeState(state);
}

function setState(partial) {
  state = { ...state, ...partial };
  paint();
}

document.querySelector("#finder").addEventListener("submit", (event) => event.preventDefault());
searchEl.addEventListener("input", () => setState({ q: searchEl.value }));

document.body.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-open]");
  if (opener) {
    setState({ deal: opener.dataset.open });
    return;
  }
  if (event.target.closest("[data-close]") || event.target === scrimEl) {
    setState({ deal: "" });
    return;
  }
  if (event.target.closest("#filter-toggle")) {
    setState({ view: state.view === "filters" ? "" : "filters" });
    return;
  }
  if (event.target.closest("[data-clear]")) {
    setState({ q: "", cat: "", store: "", min: 0, verdict: "" });
    return;
  }
  const chip = event.target.closest("[data-k]");
  if (!chip) return;
  const key = chip.dataset.k;
  let value = chip.dataset.v;
  if (key === "min") {
    value = Number(value) || 0;
    if (state.min === value) value = 0;
  } else if (state[key] === value) {
    value = "";
  }
  setState({ [key]: value });
});

document.body.addEventListener("change", (event) => {
  if (event.target.id === "sort") setState({ sort: event.target.value });
});

paint();
