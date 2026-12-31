import { simplify } from "./data.js";
import { origins } from "./transit.js";

const localNames = {
  ...Object.fromEntries(Object.values(origins).map(([en, zh]) => [en, zh])),
  "Tai Po": "大埔",
  "Chek Lap Kok": "赤鱲角 香港國際機場",
  "Ta Kwu Ling": "打鼓嶺",
  "Tsui Lam": "翠林",
  "Sai Sha": "西沙",
  Kowloon: "九龍",
  "New Territories": "新界",
  "Hong Kong Island": "香港島 港島",
};
export function normalizeSearch(value = "") {
  return simplify(value.normalize("NFKD").toLowerCase())
    .replace(/[^\p{L}\p{N}]/gu, "")
    .replaceAll("台", "臺");
}
// One substitution, adjacent transposition or missing/extra character.
function closeWord(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return closeWord(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
export function searchIndex(c, extra = []) {
  const fields = [
    {
      mw: "馬灣體育 馬灣運動場 挪亞方舟",
      gp: "西沙體育 西沙運動",
      db: "愉景灣康樂會",
    }[c.id],
    c.name,
    c.area,
    localNames[c.area],
    c.district,
    c.region,
    localNames[c.region],
    c.aliases,
    c.address,
    ...extra,
  ].filter(Boolean);
  return {
    text: normalizeSearch(fields.join(" ")),
    words: [
      ...new Set(
        [...fields, ...fields.flatMap((f) => f.split(/[\s·-]+/))].map(
          normalizeSearch,
        ),
      ),
    ],
  };
}
export function matchingRows(rows, q, index) {
  const key = normalizeSearch(q);
  if (!key) return rows;
  const parts = q.trim().split(/\s+/).map(normalizeSearch).filter(Boolean);
  const indexed = rows.map((row) => [row, index(row)]);
  const exact = indexed.filter(
    ([, v]) => v.text.includes(key) || parts.every((t) => v.text.includes(t)),
  );
  if (exact.length) return exact.map(([r]) => r);
  const eligible = (t) =>
    /^[a-z]{5,}$/.test(t) || /^\p{Script=Han}{4,}$/u.test(t);
  const similar = (t, v) => eligible(t) && v.words.some((w) => closeWord(t, w));
  return indexed
    .filter(
      ([, v]) =>
        similar(key, v) ||
        parts.every((t) => v.text.includes(t) || similar(t, v)),
    )
    .map(([r]) => r);
}
