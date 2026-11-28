// One job: read and write the finder’s view in the URL query.

const SORTS = new Set(["score", "pct", "save", "price", "stores", "recent"]);
const TABS = new Set(["deals", "compare", "flags"]);
const MAXES = new Set([0, 50, 100, 250, 500, 1000]);
const MINS = new Set([0, 10, 20, 30, 40, 50]);

function num(value, allowed) {
  const n = Number(value);
  return allowed.has(n) ? n : 0;
}

export function readState() {
  const p = new URLSearchParams(location.search);
  const sort = p.get("sort") || "score";
  const tab = p.get("tab") || "deals";
  return {
    q: p.get("q") || "",
    cat: p.get("cat") || "",
    store: p.get("store") || "",
    min: num(p.get("min"), MINS),
    verdict: p.get("verdict") || "",
    real: p.get("real") === "1",
    multi: p.get("multi") === "1",
    max: num(p.get("max"), MAXES),
    sort: SORTS.has(sort) ? sort : "score",
    view: p.get("view") === "list" ? "list" : "cards",
    product: p.get("product") || "",
    tab: TABS.has(tab) ? tab : "deals",
    sheet: p.get("sheet") === "1",
  };
}

export function writeState(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat) p.set("cat", state.cat);
  if (state.store) p.set("store", state.store);
  if (state.min) p.set("min", String(state.min));
  if (state.verdict) p.set("verdict", state.verdict);
  if (state.real) p.set("real", "1");
  if (state.multi) p.set("multi", "1");
  if (state.max) p.set("max", String(state.max));
  if (state.sort && state.sort !== "score") p.set("sort", state.sort);
  if (state.view === "list") p.set("view", "list");
  if (state.product) p.set("product", state.product);
  if (state.tab && state.tab !== "deals") p.set("tab", state.tab);
  if (state.sheet) p.set("sheet", "1");
  const qs = p.toString();
  const next = location.pathname + (qs ? `?${qs}` : "") + location.hash;
  const now = location.pathname + location.search + location.hash;
  if (now !== next) history.replaceState(null, "", next);
}

export function blankFilters() {
  return { q: "", cat: "", store: "", min: 0, verdict: "", real: false, multi: false, max: 0 };
}
