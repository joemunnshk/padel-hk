// Run node _tools/build.mjs after changing venue details. No runtime dependencies.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { clubs } from "../clubs.js";
const zh = process.argv.includes("--zh");
globalThis.location = { search: zh ? "?lang=zh" : "" };
const { enrich, t, tr, publicFirst } = await import("../data.js");
const { membership, cover } = await import("../planner.js");
const { coach } = await import("../visit.js");
const { pages } = await import("../pages.js");
const { reading } = await import("../reading.js");
const base = "https://playpadelhk.com/";
const venue = (c) => "courts/" + c.slug + "/";
const path = (slug, cn = zh) => (cn ? "zh/" + slug : slug || "courts/");
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const dir = path("");
const list = clubs
  .map(enrich)
  .sort((a, b) => publicFirst(a, b) || a.price / (a.minutes || 60) - b.price / (b.minutes || 60));
const links = list
  .map(
    (c) =>
      `<li><a href="${base + path(venue(c))}">${esc(c.name)}</a> · ${tr(c.area)}</li>`,
  )
  .join("");
const { guides: extra, arrival } = await import("../play.js");
const { sportGuides } = await import("../sports.js");
const additional = sportGuides(list, extra(list));
const { joinName, sessions } = await import("../discovery.js");
additional.join = `<h1>${joinName()}</h1><p>${t("Join padel and pickleball sessions in Hong Kong without a partner. Check places and dates with each club.","個人報名香港板式網球及匹克球活動。請向球會確認日期及名額。")}</p><ul>${[...new Map(sessions().map(s=>[s.url,s])).values()].map(s=>`<li><a href="${s.url}">${s.venue} · ${s.name}</a></li>`).join("")}</ul>`;
const topics = ["join","rules","guide", "ratings", "history", "local", "coaching", "equipment"];
const home = base + (zh ? "?lang=zh" : "");
const title = t("Hong Kong padel courts", "香港板式網球場地");
const guides = topics.map((key) => [
  key,
  additional[key] || reading(key, pages),
]);
const contents =
  `<ul>${links}</ul>` +
  guides
    .map(
      ([key, html]) =>
        `<p><a href="${base + path(key + "/")}">${html.match(/<h1>(.*?)<\/h1>/)[1]}</a></p>`,
    )
    .join("");
function write(slug, name, desc, html, schema, photo = "harbour") {
  const current = path(slug);
  mkdirSync(current, { recursive: true });
  const prefix = "../".repeat(current.split("/").length - 1);
  const url = base + current;
  const shell = readFileSync("index.html", "utf8");
  const header = shell
    .slice(shell.indexOf('<a href="#content"'), shell.indexOf("<main"))
    .trim()
    .replaceAll("assets/", prefix + "assets/");
  const footer = shell
    .slice(shell.indexOf("<dialog"), shell.indexOf("</body>"))
    .trim();
  const route =
    photo !== "harbour" ? "club/" + photo : slug.slice(0, -1) || "courts";
  writeFileSync(
    current + "index.html",
    `<!doctype html>
<html lang="${t("en-HK", "zh-Hant-HK")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)} | Rally852</title>
<meta name="description" content="${esc(desc.replace(/\s+/g, " ").trim())}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-HK" href="${base + path(slug, false)}">
<link rel="alternate" hreflang="zh-Hant-HK" href="${base + path(slug, true)}">
<meta property="og:description" content="${esc(desc.replace(/\s+/g, " ").trim())}"><meta property="og:image" content="${base}assets/${photo}.webp"><meta property="og:title" content="${esc(name)} | Rally852">
<link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}planning.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", name, url, ...schema })}</script></head>
<body>${header}
<main id="content" tabindex="-1"><div class="reading wrap"><h1>${esc(name)}</h1>${html}<hr><a href="${home}#courts">${t("Compare courts", "比較球場")}</a> · <a href="${base + dir}">${title}</a></div></main>${footer}
<script>
const root=new URL("${prefix}",location.href);
root.search=location.search;
if(${zh}&&!root.searchParams.has("lang"))root.searchParams.set("lang","zh");
root.hash=location.hash||"${route}";
history.replaceState(null,"",root);
import(new URL("app.js",root)).finally(() => document.documentElement.classList.remove("starting"));</script></body></html>`,
  );
}
write(
  "",
  title,
  t(
    "Venue guides, booking requirements and directions.",
    "場地資料、預約須知及交通。",
  ),
  contents,
  {
    "@type": "ItemList",
    itemListElement: list.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: base + path(venue(c)),
    })),
  },
);
for (const [key, html] of guides) {
  const heading = html.match(/<h1>(.*?)<\/h1>/)[1];
  write(
    key + "/",
    heading,
    html
      .replace(/<[^>]*>/g, " ")
      .trim()
      .slice(0, 148),
    html
      .replace(/<h1>.*?<\/h1>/, "")
      .replaceAll('href="#', 'href="' + home + "#"),
    { "@type": "Article", headline: heading },
  );
}
for (const c of list) {
  const rate = "HK$" + (c.price * 60) / (c.minutes || 60);
  const intro = tr(c.access) + " · " + tr(c.size) + " · " + c.hours;
  const body = `<p>${intro}</p><p><a class="primary cta" href="${home}#club/${c.id}">${t("Booking & travel planner", "預訂及交通")}</a></p>
 <figure class="game"><img src="${prefixFor(c)}assets/${c.id}.webp" alt="${esc(c.name)}"></figure>
 <h2>${t("Court hire", "場租")}</h2><p>${t("From ", "低至 ")}${rate} ${t("per court per hour", "每場每小時")} · ${c.rate}</p>
${c.id === "sk" ? "<p>HK$480 / 90 min</p>" : ""}
 <p>${arrival(c)}</p><p>${membership(c)}</p><p>${c.book}</p><p>${c.policy}</p>
 <h2>${t("Getting there", "交通")}</h2><p>${c.address} · ${c.travel}</p>
 <h2>${t("Facilities and equipment", "設施及器材")}</h2><p>${cover(c)}</p><p>${c.gear}</p><p>${c.extra}</p><p>${coach(c)}</p>
 <h2>${t("Sources · 29 Dec 2026", "資料來源 · 2026年12月29日")}</h2><ul>${c.sources.map(([label, url]) => `<li><a href="${esc(url)}">${tr(label)}</a></li>`).join("")}</ul>`;
  write(
    venue(c),
    c.name,
    c.address + " · " + intro,
    body,
    {
      "@type": "SportsActivityLocation",
      address: c.address,
      sport: "Padel",
      image: base + "assets/" + c.id + ".webp",
      geo: {
        "@type": "GeoCoordinates",
        latitude: c.coords[0],
        longitude: c.coords[1],
      },
    },
    c.id,
  );
}
function prefixFor() {
  return zh ? "../../../" : "../../";
}
if (!zh) {
  const index = readFileSync("index.html", "utf8");
  writeFileSync(
    "index.html",
    index.replace(
      /<!--directory-->[\s\S]*?<!--\/directory-->/,
      "<!--directory-->" + contents + "<!--/directory-->",
    ),
  );
  execFileSync(process.execPath, [fileURLToPath(import.meta.url), "--zh"]);
  const urls = [
    "",
    ...["", ...clubs.map(venue), ...topics.map((k) => k + "/")].flatMap((k) => [
      path(k, false),
      path(k, true),
    ]),
  ];
  writeFileSync(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => "<url><loc>" + base + u + "</loc></url>").join("\n")}
</urlset>`,
  );
}
