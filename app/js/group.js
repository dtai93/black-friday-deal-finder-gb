// One job: fold store offers into one product per group.

const RANK = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };

function byPrice(a, b) {
  return a.sale - b.sale
    || (RANK[a.verdict] ?? 9) - (RANK[b.verdict] ?? 9)
    || a.store.localeCompare(b.store);
}

export function buildProducts(deals) {
  const buckets = new Map();
  for (const offer of deals) {
    const key = offer.group || offer.id;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(offer);
  }
  const products = [];
  for (const [group, raw] of buckets) {
    const offers = raw.slice().sort(byPrice);
    const head = offers[0];
    const stores = [];
    for (const offer of offers) {
      if (!stores.includes(offer.store)) stores.push(offer.store);
    }
    let newest = offers[0].checked_utc;
    let oldest = offers[0].checked_utc;
    let prior = null;
    for (const offer of offers) {
      if (offer.checked_utc > newest) newest = offer.checked_utc;
      if (offer.checked_utc < oldest) oldest = offer.checked_utc;
      if (prior == null && offer.prior_low != null && offer.prior_low !== "") prior = offer.prior_low;
    }
    const top = offers[offers.length - 1].sale;
    products.push({
      group,
      product: head.product,
      brand: head.brand,
      category: head.category,
      offers,
      stores,
      storeCount: stores.length,
      spread: top - head.sale,
      newest,
      oldest,
      priorLow: prior,
    });
  }
  products.sort((a, b) => a.product.localeCompare(b.product));
  return products;
}

export function flagOffers(products) {
  const rows = [];
  for (const product of products) {
    for (const offer of product.offers) {
      if (offer.verdict === "routine" || offer.verdict === "inflated") {
        rows.push({ product, offer });
      }
    }
  }
  return rows;
}
