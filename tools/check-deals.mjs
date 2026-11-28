// Checks app/data/deals.js for the v2 offer schema and prints a summary.
import { DEALS, CHECK_RUN } from "../app/data/deals.js";

const KEYS = [
  "id", "product", "brand", "category", "store", "url", "link_kind",
  "sale", "usual", "usual_basis", "checked_utc", "read_at", "source",
  "source_url", "verdict", "evidence", "prior_low", "code", "condition",
  "ends", "group",
];
const VERDICTS = new Set(["new-low", "strong", "routine", "inflated"]);
const BASIS = new Set(["store's regular price", "list price / MSRP"]);
const WINDOW_START = Date.parse("2026-11-27T00:42:00Z");
const now = Date.now();
const errors = [];
const ids = new Set();
const groupStore = new Set();
const productGroups = new Map();

function norm(name) {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

for (const deal of DEALS) {
  for (const key of KEYS) {
    if (!(key in deal)) errors.push(`${deal.id || "?"} missing ${key}`);
  }
  if (!deal.group) errors.push(`${deal.id} empty group`);
  if (ids.has(deal.id)) errors.push(`duplicate id ${deal.id}`);
  ids.add(deal.id);
  const gs = `${deal.group}@@${deal.store}`;
  if (groupStore.has(gs)) errors.push(`duplicate group+store ${gs}`);
  groupStore.add(gs);
  if (!(deal.sale < deal.usual)) errors.push(`${deal.id} sale ${deal.sale} not under usual ${deal.usual}`);
  if (!String(deal.url).startsWith("https://")) errors.push(`${deal.id} url not https`);
  if (!String(deal.source_url).startsWith("https://")) errors.push(`${deal.id} source_url not https`);
  if (!VERDICTS.has(deal.verdict)) errors.push(`${deal.id} bad verdict ${deal.verdict}`);
  if (deal.link_kind !== "product" && deal.link_kind !== "search") errors.push(`${deal.id} bad link_kind`);
  if (deal.read_at !== "store page" && deal.read_at !== "deals source") errors.push(`${deal.id} bad read_at`);
  const basisOk = BASIS.has(deal.usual_basis) || String(deal.usual_basis).startsWith("typical street price per ");
  if (!basisOk) errors.push(`${deal.id} bad usual_basis`);
  if (String(deal.evidence || "").length > 110) errors.push(`${deal.id} evidence ${deal.evidence.length} chars`);
  if (deal.prior_low !== null && typeof deal.prior_low !== "number") errors.push(`${deal.id} prior_low`);
  const checked = Date.parse(deal.checked_utc);
  if (Number.isNaN(checked) || checked < WINDOW_START || checked > now) {
    errors.push(`${deal.id} checked_utc ${deal.checked_utc}`);
  }
  const name = norm(deal.product);
  if (!productGroups.has(name)) productGroups.set(name, new Set());
  productGroups.get(name).add(deal.group);
}

for (const [name, groups] of productGroups) {
  if (groups.size > 1) errors.push(`product "${name}" groups: ${[...groups].join(", ")}`);
}

const by = (key) => {
  const map = new Map();
  for (const deal of DEALS) map.set(deal[key], (map.get(deal[key]) || 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
};
const groups = new Map();
for (const deal of DEALS) {
  if (!groups.has(deal.group)) groups.set(deal.group, new Set());
  groups.get(deal.group).add(deal.store);
}
const multi = [...groups.values()].filter((stores) => stores.size >= 2).length;
const storePage = DEALS.filter((deal) => deal.read_at === "store page").length;
const share = DEALS.length ? (storePage / DEALS.length) : 0;

console.log(`offers ${DEALS.length}`);
console.log(`products ${productGroups.size}`);
console.log(`groups ${groups.size}`);
console.log(`groups with 2+ stores ${multi}`);
console.log(`store-page reads ${storePage} (${(share * 100).toFixed(1)}%)`);
console.log(`check run sources ${CHECK_RUN.sources} ${CHECK_RUN.started_utc} -> ${CHECK_RUN.finished_utc}`);
console.log("category");
for (const [name, n] of by("category")) console.log(`  ${n} ${name}`);
console.log("store");
for (const [name, n] of by("store")) console.log(`  ${n} ${name}`);
console.log("verdict");
for (const [name, n] of by("verdict")) console.log(`  ${n} ${name}`);
if (errors.length) {
  console.log(`FAIL ${errors.length}`);
  for (const err of errors.slice(0, 40)) console.log(`  ${err}`);
  process.exit(1);
}
console.log("PASS");
