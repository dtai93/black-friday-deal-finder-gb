import { money } from "./format.js";

export function matesOf(deal, deals) {
  if (!deal || !deal.group) return deal ? [deal] : [];
  const rows = deals.filter((row) => row.group === deal.group);
  const list = rows.length ? rows : [deal];
  return list.slice().sort((a, b) => a.sale - b.sale || a.store.localeCompare(b.store));
}

export function alsoText(deal, deals) {
  const others = matesOf(deal, deals).filter((row) => row.id !== deal.id);
  if (!others.length) return "";
  return "also at " + others.map((row) => `${row.store} ${money(row.sale)}`).join(" · ");
}
