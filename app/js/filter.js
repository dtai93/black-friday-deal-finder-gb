// One job: decide which products match, how they sort, and live filter counts.

import { discountPct, dealScore } from "./score.js";

const REAL = new Set(["new-low", "strong"]);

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

export function offerHit(offer, state) {
  if (state.store && offer.store !== state.store) return false;
  if (state.verdict && offer.verdict !== state.verdict) return false;
  if (state.min && discountPct(offer) < state.min) return false;
  if (state.max && offer.sale > state.max) return false;
  if (state.real && !REAL.has(offer.verdict)) return false;
  return true;
}

export function textHit(product, q) {
  if (!q) return true;
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [
    product.product, product.brand, product.category,
    ...product.offers.flatMap((o) => [o.store, o.evidence, o.source, o.condition, o.code]),
  ].join(" ").toLowerCase();
  return words.every((word) => hay.includes(word));
}

export function productMatches(product, state) {
  if (!textHit(product, state.q)) return false;
  if (state.cat && product.category !== state.cat) return false;
  if (state.multi && product.storeCount < 2) return false;
  return product.offers.some((offer) => offerHit(offer, state));
}

export function filterProducts(products, state) {
  return products.filter((product) => productMatches(product, state));
}

export function shownOffers(product, state) {
  return product.offers.filter((offer) => offerHit(offer, state));
}

export function headOffer(product, state) {
  const rows = shownOffers(product, state);
  return rows[0] || product.offers[0];
}

export function sortProducts(products, state) {
  const scoreOf = (p) => dealScore(headOffer(p, state), p.offers);
  const saleOf = (p) => headOffer(p, state).sale;
  const list = products.slice();
  list.sort((a, b) => {
    const headA = headOffer(a, state);
    const headB = headOffer(b, state);
    if (state.sort === "pct") return discountPct(headB) - discountPct(headA) || saleOf(a) - saleOf(b);
    if (state.sort === "save") return (headB.usual - headB.sale) - (headA.usual - headA.sale) || saleOf(a) - saleOf(b);
    if (state.sort === "price") return saleOf(a) - saleOf(b) || scoreOf(b) - scoreOf(a);
    if (state.sort === "stores") return b.storeCount - a.storeCount || scoreOf(b) - scoreOf(a);
    if (state.sort === "recent") {
      const recent = (p) => shownOffers(p, state).reduce((m, o) => (o.checked_utc > m ? o.checked_utc : m), "");
      return recent(b).localeCompare(recent(a)) || scoreOf(b) - scoreOf(a);
    }
    return scoreOf(b) - scoreOf(a) || saleOf(a) - saleOf(b) || a.product.localeCompare(b.product);
  });
  return list;
}

export function hiddenByReal(products, state) {
  const off = filterProducts(products, { ...state, real: false }).length;
  const on = filterProducts(products, { ...state, real: true }).length;
  return off - on;
}

function names(products, pick) {
  const set = new Set();
  for (const product of products) {
    const value = pick(product);
    if (Array.isArray(value)) value.forEach((item) => set.add(item));
    else set.add(value);
  }
  return [...set];
}

function countWith(products, state) {
  return filterProducts(products, state).length;
}

export function countFacets(products, state) {
  const categories = names(products, (p) => p.category)
    .map((name) => [name, countWith(products, { ...state, cat: name })])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const stores = names(products, (p) => p.stores)
    .map((name) => [name, countWith(products, { ...state, store: name })])
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const mins = [0, 10, 20, 30, 40, 50].map((n) => [n, countWith(products, { ...state, min: n })]);
  const verdicts = ["", "new-low", "strong", "routine", "inflated"]
    .map((n) => [n, countWith(products, { ...state, verdict: n })]);
  const maxes = [0, 50, 100, 250, 500, 1000].map((n) => [n, countWith(products, { ...state, max: n })]);
  const multi = countWith(products, { ...state, multi: true });
  const openCat = countWith(products, { ...state, cat: "" });
  const openStore = countWith(products, { ...state, store: "" });
  return { categories, stores, mins, verdicts, maxes, multi, openCat, openStore };
}
