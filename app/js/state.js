const SORTS = new Set(["score", "pct", "save", "price", "recent"]);

export function readState() {
  const p = new URLSearchParams(location.search);
  const min = Number(p.get("min") || 0);
  const sort = p.get("sort") || "score";
  return {
    q: p.get("q") || "",
    cat: p.get("cat") || "",
    store: p.get("store") || "",
    min: Number.isFinite(min) && min > 0 ? min : 0,
    verdict: p.get("verdict") || "",
    sort: SORTS.has(sort) ? sort : "score",
    deal: p.get("deal") || "",
    view: p.get("view") === "filters" ? "filters" : "",
  };
}

export function writeState(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat) p.set("cat", state.cat);
  if (state.store) p.set("store", state.store);
  if (state.min) p.set("min", String(state.min));
  if (state.verdict) p.set("verdict", state.verdict);
  if (state.sort && state.sort !== "score") p.set("sort", state.sort);
  if (state.deal) p.set("deal", state.deal);
  if (state.view) p.set("view", state.view);
  const qs = p.toString();
  const next = location.pathname + (qs ? `?${qs}` : "") + location.hash;
  const now = location.pathname + location.search + location.hash;
  if (now !== next) history.replaceState(null, "", next);
}
