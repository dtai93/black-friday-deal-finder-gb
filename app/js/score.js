const BASE = { "new-low": 76, strong: 58, routine: 34, inflated: 20 };

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong",
  routine: "Routine",
  inflated: "Inflated",
};

export const VERDICT_COPY = {
  "new-low": "The deals page called this the lowest price it has recorded. Confirm it on the store page before you buy.",
  strong: "The sale sits well under the usual price that source printed, and the dollar savings match that gap.",
  routine: "The cut is real but modest. Stores often sell this close to the sale price.",
  inflated: "The percent off leans on a high list price. The sale may still be fair, but the discount can overstate the bargain.",
};

export function discountPct(deal) {
  if (!deal.usual) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savings(deal) {
  return deal.usual - deal.sale;
}

function mates(deal, deals) {
  if (!deal.group) return [deal];
  const rows = deals.filter((d) => d.group === deal.group);
  return rows.length ? rows : [deal];
}

export function dealScore(deal, deals) {
  const group = mates(deal, deals);
  const pct = discountPct(deal);
  let score = (BASE[deal.verdict] ?? 40) + Math.min(16, Math.round(pct * 0.2));
  if (group.length > 1) {
    const cheapest = Math.min(...group.map((d) => d.sale));
    if (deal.sale <= cheapest) {
      const others = group.filter((d) => d.id !== deal.id).map((d) => d.sale);
      const gap = Math.min(...others) - deal.sale;
      score += gap > 0 ? Math.min(8, 3 + Math.round((gap / deal.sale) * 20)) : 2;
    } else {
      const gap = deal.sale - cheapest;
      score -= Math.min(10, 3 + Math.round((gap / cheapest) * 25));
    }
  }
  if (deal.verdict === "inflated") score = Math.min(score, 32);
  if (deal.verdict === "new-low") score = Math.max(score, 84);
  return Math.max(1, Math.min(99, Math.round(score)));
}

export function dealBits(offer, product) {
  const mates = product.offers || [offer];
  return {
    score: dealScore(offer, mates),
    notes: scoreNotes(offer, mates),
  };
}

export function scoreNotes(deal, deals) {
  const group = mates(deal, deals);
  const notes = [];
  if (deal.verdict === "new-low") notes.push("A source called this a new low, so the score starts high.");
  else if (deal.verdict === "strong") notes.push("A solid cut versus the stated usual price.");
  else if (deal.verdict === "routine") notes.push("A modest, everyday markdown.");
  else notes.push("The usual price looks soft, so the headline percent is held down.");
  notes.push(`${discountPct(deal)}% off the stated usual price adds a little.`);
  if (group.length > 1) {
    const cheapest = Math.min(...group.map((d) => d.sale));
    const tied = group.some((d) => d.id !== deal.id && d.sale === deal.sale);
    if (deal.sale <= cheapest && tied) notes.push("Tied for the lowest price among stores in this check.");
    else if (deal.sale <= cheapest) notes.push("Cheapest store in this check for this item.");
    else notes.push("Another store in this check is cheaper.");
  }
  if (deal.verdict === "inflated") notes.push("A wide list-price gap cannot outrank a straightforward cut.");
  return notes;
}
