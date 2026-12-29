import { t } from "./data.js";
// Optional editorial placements. No tracking and no influence on price order.
// Entries: venue ID -> {name, url, from, until} with ISO dates inclusive.
const placements = new Map();
export function partner(id) {
  const p = placements.get(id);
  if (!p) return "";
  const date = new Date(Date.now() + 28800000).toISOString().slice(0, 10);
  if (
    !p.from ||
    !p.until ||
    date < p.from ||
    date > p.until ||
    !p.url.startsWith("https://")
  )
    return "";
  const a = document.createElement("a");
  a.rel = "sponsored noopener";
  a.href = p.url;
  a.textContent = t("Sponsored by ", "贊助：") + p.name;
  return "<p>" + a.outerHTML + "</p>";
}
