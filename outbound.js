// Only send the destination host and an optional catalogue code. Never send
// query strings, link text, the referring URL or a visitor identifier.
export function outbound(event) {
  if (event.defaultPrevented || (event.type === "auxclick" ? event.button !== 1 : event.button !== 0)
      || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  const a = event.target.closest?.("a[href]");
  if (!a || !["http:", "https:"].includes(a.protocol) || a.hostname === location.hostname) return;
  fetch("https://rally852-clicks.munnsy98.workers.dev/click", {
    method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer",
    body: a.hostname + "|" + (a.dataset.item || "other")
  }).catch(() => {});
}

export const privacy = l => l(
  "We count outbound clicks by day, site and product using Cloudflare, without analytics cookies. Retailers may use cookies to credit referrals.",
  "我們透過 Cloudflare 按日期、網站及產品統計外連點擊，不使用分析 Cookie。商戶可能用 Cookie 記錄轉介。",
  "我们通过 Cloudflare 按日期、网站及产品统计外链点击，不使用分析 Cookie。商户可能用 Cookie 记录推荐。",
  "Cloudflare で日別・サイト別・商品別に外部リンクのクリックを集計します。解析用 Cookie は使いません。販売店が紹介確認に Cookie を使う場合があります。",
  "Contamos clics externos por día, sitio y producto con Cloudflare sin cookies de análisis. Las tiendas pueden usar cookies para atribuir comisiones."
);
