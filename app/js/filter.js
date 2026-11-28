import { discountPct, dealScore } from "./score.js";

export function matches(deal, state) {
  if (state.q) {
    const hay = `${deal.product} ${deal.brand} ${deal.store} ${deal.category}`.toLowerCase();
    const words = state.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.every((word) => hay.includes(word))) return false;
  }
  if (state.cat && deal.category !== state.cat) return false;
  if (state.store && deal.store !== state.store) return false;
  if (state.verdict && deal.verdict !== state.verdict) return false;
  if (state.min && discountPct(deal) < state.min) return false;
  return true;
}

export function filterDeals(deals, state) {
  return deals.filter((deal) => matches(deal, state));
}

export function sortDeals(deals, sort, all) {
  const score = (deal) => dealScore(deal, all);
  return deals.slice().sort((a, b) => {
    if (sort === "pct") return discountPct(b) - discountPct(a) || a.sale - b.sale;
    if (sort === "save") return (b.usual - b.sale) - (a.usual - a.sale) || a.sale - b.sale;
    if (sort === "price") return a.sale - b.sale || score(b) - score(a);
    if (sort === "recent") {
      return b.checked_utc.localeCompare(a.checked_utc) || score(b) - score(a) || a.product.localeCompare(b.product);
    }
    return score(b) - score(a) || a.sale - b.sale || a.product.localeCompare(b.product);
  });
}

export function countBy(deals, key) {
  const map = new Map();
  for (const deal of deals) map.set(deal[key], (map.get(deal[key]) || 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}
