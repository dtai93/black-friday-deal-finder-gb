const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function money(n) {
  const v = Math.round(Number(n));
  const abs = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (v < 0 ? "-$" : "$") + abs;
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
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${hh}:${mm} UTC`;
}

export function checkedPhrase(iso) {
  return `Checked ${checkedLabel(iso)}`;
}

export function relativeTo(iso, nowIso) {
  const min = Math.round((new Date(nowIso) - new Date(iso)) / 60000);
  if (min <= 0) return "just checked";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  return `${h} h ago`;
}

export function windowLabel(startIso, endIso) {
  const a = parts(startIso);
  const b = parts(endIso);
  const day = `${a.d.getUTCDate()} ${MONTHS[a.d.getUTCMonth()]} ${a.d.getUTCFullYear()}`;
  return `${day}, ${a.hh}:${a.mm}–${b.hh}:${b.mm} UTC`;
}
