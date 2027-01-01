import {mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {languages, localPaths, localPage} from "../local-pages.js";
import {setLocale,enrich} from "../data.js";
import {clubs} from "../clubs.js";

export function buildLocal(base) {
  const template=readFileSync("courts/index.html","utf8");
  const shell=template.slice(template.indexOf('<a href="#content"'),template.indexOf("<main")).replaceAll('../assets/','/assets/').replaceAll('href="#','href="/#').replace('href="/#content"','href="#content"');
  const footer=template.slice(template.indexOf("<dialog"), template.lastIndexOf("<script>"));
  const codes={en:"en-HK",zh:"zh-Hant-HK","zh-CN":"zh-Hans",es:"es",ja:"ja"};
  const escape=s=>s.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
  const urls=[];
  for(const [locale,prefix] of Object.entries(languages)){
    setLocale(locale);
    const list=clubs.map(enrich);
    for(const key of localPaths(list)){
      const path=prefix+key, url=base+path, {title,desc,html,schema}=localPage(key,list);
      const alternates=Object.entries(languages).map(([lang,dir])=>`<link rel="alternate" hreflang="${codes[lang]}" href="${base+dir+key}">`).join("\n");
      const data={"@context":"https://schema.org",url,name:title,description:desc,...schema};
      mkdirSync(path,{recursive:true});
      writeFileSync(path+"index.html",`<!doctype html>
<html lang="${codes[locale]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} | Rally852</title>
<meta name="description" content="${escape(desc)}">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="${base}assets/harbour.webp">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/planning.css">
<script type="application/ld+json">${JSON.stringify(data).replaceAll("<","\\u003c")}</script></head>
<body data-route="places" data-place="${key}">${shell}
<main id="content" tabindex="-1"><div class="reading wrap">${html}</div></main>${footer}
<script>import("/app.js").finally(()=>document.documentElement.classList.remove("starting"));</script></body></html>`);
      urls.push(path);
    }
  }
  setLocale("en");
  return urls;
}
