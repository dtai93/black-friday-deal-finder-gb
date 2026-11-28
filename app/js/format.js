// One job: turn prices, times, and text into the strings the page shows.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function money(n) {
  const cents = Math.round(Number(n) * 100);
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const rest = abs % 100;
  const body = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const tail = rest ? "." + String(rest).padStart(2, "0") : "";
  return (neg ? "-$" : "$") + body + tail;
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
  }[c]));
}

function parts(iso) {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return { d, hh, mm };
}

export function checkedLabel(iso) {
  const { d, hh, mm } = parts(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${hh}:${mm} UTC`;
}

export function checkedPhrase(iso) {
  return `Checked ${checkedLabel(iso)}`;
}

export function sourceBit(offer) {
  if (offer.read_at === "store page") return "Store page";
  return `via ${offer.source}`;
}

export function windowLabel(startIso, endIso) {
  const a = parts(startIso);
  const b = parts(endIso);
  const sameDay = a.d.toDateString() === b.d.toDateString();
  const day = `${a.d.getUTCDate()} ${MONTHS[a.d.getUTCMonth()]}`;
  if (sameDay) return `${day} ${a.hh}:${a.mm}–${b.hh}:${b.mm} UTC`;
  const endDay = `${b.d.getUTCDate()} ${MONTHS[b.d.getUTCMonth()]}`;
  return `${day} ${a.hh}:${a.mm}–${endDay} ${b.hh}:${b.mm} UTC`;
}

export function pctOff(offer) {
  if (!offer.usual) return 0;
  return Math.round(((offer.usual - offer.sale) / offer.usual) * 100);
}

export function dollarsOff(offer) {
  return offer.usual - offer.sale;
}

export function relativeTo(iso, nowIso) {
  const min = Math.round((new Date(nowIso) - new Date(iso)) / 60000);
  if (min <= 0) return "just checked";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  return `${h} h ago`;
}
