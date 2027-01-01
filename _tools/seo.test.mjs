import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const root = "https://playpadelhk.com/";
const urls = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const page = url => read(url.slice(root.length) + "index.html");
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);

test("Search landing pages have stable canonicals and reciprocal language links", () => {
  assert.ok(read("robots.txt").includes("Sitemap: " + root + "sitemap.xml"));
  assert.equal(new Set(urls).size, urls.length);
  const titles = new Set();
  for (const url of urls) {
    assert.ok(url.startsWith(root) && !/[?#]/.test(url));
    const html = page(url);
    assert.ok(html.includes(`rel="canonical" href="${url}"`), url);
    assert.equal(schema(html).url, url);
    assert.doesNotMatch(html, /history\.replaceState|\[object Object\]|\bundefined\b/);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const lang = html.match(/<html lang="([^"]+)"/)[1];
    assert.ok(!titles.has(title+lang), title);
    titles.add(title+lang);
    const path = url.slice(root.length).replace(/^(zh|zh-cn|es|ja)\//, "");
    for (const prefix of (html.includes("data-place=")?["","zh/","es/","ja/","zh-cn/"]:["", "zh/"])) {
      const alternate = root + prefix + path;
      assert.ok(urls.includes(alternate));
      assert.ok(html.includes(`hreflang="${({"zh/":"zh-Hant-HK","zh-cn/":"zh-Hans","es/":"es","ja/":"ja"})[prefix] || "en-HK"}" href="${alternate}"`), url);
    }
  }
});

test("The public pickleball directory lists the same venues in HTML and structured data", () => {
  for (const prefix of ["", "zh/"]) {
    const html = page(root + prefix + "pickleball/");
    const {itemListElement, numberOfItems} = schema(html);
    assert.equal(itemListElement.length, numberOfItems);
    assert.equal(html.match(/<h3>/g).length, numberOfItems);
    for (const {item} of itemListElement) {
      assert.ok(html.includes(">" + item.name.replaceAll("&","&amp;") + "</a></h3>"), item.name);
      assert.match(item.url, /^https?:\/\//);
    }
  }
});
