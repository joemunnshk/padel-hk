// Run node _tools/build.mjs after changing venue details. No runtime dependencies.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { clubs } from "../clubs.js";
const zh = process.argv.includes("--zh");
globalThis.location = { search: zh ? "?lang=zh" : "" };
const { hourly } = await import("../pickle-prices.js");
const {buildLocal}=await import("./local-build.mjs");
const {picklePath,guideLinks,districtLinks}=await import("../local-pages.js");
const { enrich, t, tr, publicFirst } = await import("../data.js");
const { membership, cover } = await import("../planner.js");
const { coach } = await import("../visit.js");
const { pages } = await import("../pages.js");
const { reading } = await import("../reading.js");
const base = "https://playpadelhk.com/";
const venue = (c) => "courts/" + c.slug + "/";
const path = (slug, cn = zh) => ((cn ? "zh/" : "") + slug);
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const dir = path("courts/");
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
const { sportGuides, venues, pickleAccess } = await import("../sports.js");
const additional = sportGuides(list, extra(list));
const { joinName, sessions, courtAnswers } = await import("../discovery.js");
additional.join = `<h1>${joinName()}</h1><p>${t("Join padel and pickleball sessions in Hong Kong without a partner. Check places and dates with each club.","個人報名香港板式網球及匹克球活動。請向球會確認日期及名額。")}</p><ul>${[...new Map(sessions().map(s=>[s.url,s])).values()].map(s=>`<li><a href="${s.url}">${s.venue} · ${s.name}</a></li>`).join("")}</ul>`;
const { shoppingPages } = await import("../gear.js");
const { label } = await import("../sports.js");
const shopping = shoppingPages(label);
Object.assign(additional, shopping);
const topics = [...Object.keys(shopping), "events","join","rules","guide", "ratings", "history", "local", "coaching", "equipment"];
const home = base + (zh ? "?lang=zh" : "");
const title = t("Hong Kong padel courts", "香港板式網球場地");
const guides = topics.map((key) => [
  key,
  additional[key] || reading(key, pages),
]);
const directoryTitle = t("Hong Kong padel and pickleball courts", "香港板式網球及匹克球場地");
const pickleTitle = t("Hong Kong pickleball courts by district", "香港各區匹克球場");
const directories = `<p><a href="${base + dir}">${title}</a> · <a href="${base + path("pickleball/")}">${pickleTitle}</a></p>`;
const contents = directories + `<p>${guideLinks()}</p><p>${districtLinks()}</p>` +
  `<ul>${links}</ul>` +
  guides
    .map(
      ([key, html]) =>
        `<p><a href="${base + path(key + "/")}">${html.match(/<h1>(.*?)<\/h1>/)[1]}</a></p>`,
    )
    .join("");
const descriptions = {
  ...Object.fromEntries(Object.entries(shopping).map(([key,html]) => [key,html.match(/<p>(.*?)<\/p>/)[1]])),
  coaching: t("Find beginner clinics, private lessons and coached games for padel and pickleball in Hong Kong, with venue and booking links.", "查找香港板式網球及匹克球入門班、私人教練、對賽指導、上課地點及預約連結。"),
  equipment: t("Compare padel rackets and pickleball paddles by Hong Kong price, playing style and skill level. Find local retailers and online shops.", "按香港售價、打法及程度比較板式網球拍及匹克球拍，查找本地店舖及網店。"),
  events: t("Find padel and pickleball tournaments in Hong Kong and across Asia. Check dates, age groups, entry status and organiser links.", "查找香港及亞洲各地的板式網球和匹克球比賽、日期、年齡組別、報名狀態及主辦方連結。"),
  guide: t("Plan your first padel game in Hong Kong. Learn what to bring, how to book a doubles court and what to do on court.", "準備在香港第一次打板式網球？了解所需裝備、雙打訂場方法及基本打法。"),
  history: t("How padel started in Acapulco, Mexico, and spread to Spain, Argentina and the international tour.", "了解板式網球如何在墨西哥阿卡普爾科誕生，再傳至西班牙、阿根廷及國際巡迴賽。"),
  join: t("Looking for a game without a partner? Find Hong Kong padel and pickleball sessions by date, level and cost per player.", "沒有固定球友？按日期、程度及每人費用查找可單人報名的香港板式網球及匹克球活動。"),
  local: t("Compare hourly court fees, rental costs, indoor options and travel routes for a padel game in Hong Kong.", "比較香港板式網球場每小時收費、球拍租金、室內選擇及交通路線。"),
  ratings: t("Learn how to get your first padel rating, why it changes after matches and when players of different levels can play together.", "了解如何取得首次板式網球評級、賽後分數如何變化，以及不同級別的球手何時可以一起打球。"),
  rules: t("Learn to serve, score and play doubles in padel and pickleball. Practise keeping score with the interactive scorer.", "學習板式網球與匹克球的發球、計分及雙打規則，使用互動計分器練習。"),
};
const titles = {
  join: t("Join padel & pickleball games in Hong Kong", "香港板式網球及匹克球約球活動"),
  events: t("Asia padel & pickleball tournaments and registration", "亞洲板式網球及匹克球賽事及報名"),
  rules: t("Padel & pickleball rules and scoring", "板式網球及匹克球規則及計分"),
  equipment: t("Padel rackets & pickleball paddles in Hong Kong | Prices", "香港板式網球拍及匹克球拍價格與選購"),
  coaching: t("Padel & pickleball lessons in Hong Kong", "香港板式網球及匹克球教練與課程"),
  guide: t("How to start playing padel in Hong Kong", "香港板式網球新手指南"),
  ratings: t("Padel player ratings and match levels explained", "板式網球球員評級及比賽級別"),
  history: t("The origins and history of padel", "板式網球的起源及歷史"),
};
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
  const sport = slug === "pickleball/" ? "pickleball" : slug.startsWith("courts/") ? "padel" : "";
  const route = photo !== "harbour" ? "club/" + photo : sport ? "courts" : slug.slice(0,-1) || "home";
  const seoTitle = photo !== "harbour" ? name + t(" padel court hire & booking", "板式網球場租及預訂") : titles[route] || name;
  writeFileSync(
    current + "index.html",
    `<!doctype html>
<html lang="${t("en-HK", "zh-Hant-HK")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(seoTitle)} | Rally852</title>
<meta name="description" content="${esc(desc.replace(/\s+/g, " ").trim())}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-HK" href="${base + path(slug, false)}">
<link rel="alternate" hreflang="zh-Hant-HK" href="${base + path(slug, true)}">
<meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:description" content="${esc(desc.replace(/\s+/g, " ").trim())}"><meta property="og:image" content="${base}assets/${photo}.webp"><meta property="og:title" content="${esc(seoTitle)} | Rally852">
<link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}planning.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", name, url, ...schema })}</script></head>
<body data-route="${route}" data-sport-default="${sport}">${header}
<main id="content" tabindex="-1"><div class="reading wrap"><h1>${esc(name)}</h1>${html}<hr>${directories}</div></main>${footer}
<script>
import("/app.js").finally(() => document.documentElement.classList.remove("starting"));</script></body></html>`,
  );
}
if (zh) write("", directoryTitle, "比較香港板式網球及匹克球場租、會籍要求及交通，查找約球活動和新手指南。", courtAnswers() + contents, {"@type":"CollectionPage"});
const pickle = venues(list).filter(c => c.pickle).sort((a,b) => a.district.localeCompare(b.district) || a.name.localeCompare(b.name));
const districtRows = pickle.map((c,i) => {
  const p = c.pickle;
  const heading = pickle[i-1]?.district === c.district ? "" : `<h2>${esc(tr(c.district))}</h2>`;
  return `${heading}<h3><a href="${base+path(picklePath(c))}">${esc(c.name)}</a></h3><p>${esc(tr(c.area))} · ${esc(tr(p.type))} · ${esc(pickleAccess(p))} · ${esc(hourly(p))}</p><p>${esc(c.address || c.area)} · <a href="${esc(p.url)}">${t("Venue or booking details", "場地或預訂詳情")}</a></p>`;
}).join("");
const accessCount = pickle.filter(c=>c.pickle.public).length;
const intro = t(`Compare ${pickle.length} Hong Kong pickleball venues by district. ${accessCount} list access without paid membership. A booking account may still be required.`,`按地區比較香港 ${pickle.length} 個匹克球場地，其中 ${accessCount} 個毋須付費會籍，預訂時仍可能需要登記帳戶。`);
write("pickleball/", pickleTitle, intro, `<p>${intro}</p>${districtRows}`, {
  "@type":"ItemList", numberOfItems:pickle.length,
  itemListElement:pickle.map((c,i)=>({"@type":"ListItem",position:i+1,item:{
    "@type":"SportsActivityLocation",name:c.name,address:c.address || c.area,url:c.pickle.url,sport:"Pickleball"
  }}))
});
write(
  "courts/",
  title,
  t(
    "Compare Hong Kong padel courts by hourly price, membership requirements, indoor or outdoor play and transport. Find each venue’s booking link.",
    "比較香港板式網球場每小時場租、會籍要求、室內外設施及交通，查找各場地預訂連結。",
  ),
  courtAnswers() + contents,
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
    descriptions[key],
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
      "<!--directory-->" + courtAnswers() + contents + "<!--/directory-->",
    ),
  );
  execFileSync(process.execPath, [fileURLToPath(import.meta.url), "--zh"]);
  const urls = [
    "",
    "zh/",
    ...buildLocal(base),
    ...["courts/", "pickleball/", ...clubs.map(venue), ...topics.map((k) => k + "/")].flatMap((k) => [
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
