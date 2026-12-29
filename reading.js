import { calendar } from "./events.js";
import { zh, t } from "./data.js";
const profiles = [
  ["arturo-coello", 1, "HEAD Coello Pro"],
  ["agustin-tapia", 0, "NOX Genius 18K Alum"],
  ["ale-galan", 0, "Adidas Metalbone HRD+"],
  ["fede-chingotto", 1, "Bullpadel Neuron 02"],
  ["juan-lebron", 1, "Babolat Viper Juan Lebrón 3.1"],
  ["leo-augsburger", 0, "Siux Fenix Pro Glow"],
  ["gemma-triay", 0, "Bullpadel Elite W"],
  ["delfi-brea", 1, "Bullpadel Vertex 05 W"],
  ["bea-gonzalez", 0, "Bullpadel Pearl"],
  ["paula-josemaria", 1, "HEAD Extreme Motion"],
  ["andrea-ustero", 1, "HEAD Gravity Motion"],
  ["ari-sanchez", 0, "Adidas Arrow Hit CTRL"],
];
function players(html) {
  const root = document.createElement("div");
  root.innerHTML = html;
  const rows = [...root.querySelectorAll("tbody tr")];
  const names = rows.map((r) => r.cells[1].textContent);
  rows.forEach((r, i) => {
    const [slug, right, racket] = profiles[i];
    const country = r.cells[2].textContent;
    r.cells[2].textContent =
      (country === "Spain" ? "🇪🇸 " : "🇦🇷 ") +
      t(country, country === "Spain" ? "西班牙" : "阿根廷");
    r.cells[1].innerHTML = `<details class="player"><summary><img loading="lazy" src="assets/pro/${slug}.webp" alt="">${names[i]}</summary><small>${right ? t("Right side", "右區") : t("Left side", "左區")}<br>${t("2026 partner", "2026 年拍檔")} · ${names[i ^ 1]}<br>${racket}</small></details>`;
  });
  if (zh)
    root
      .querySelectorAll("th")
      .forEach(
        (el, i) => (el.textContent = ["排名", "球手", "國家", "積分"][i % 4]),
      );
  return root.innerHTML;
}
const cn = {
  guide: `<h1>在香港第一次打板式網球</h1><h2>來港短遊，去哪裏打？</h2><p><a href="#club/gp">西沙 GO PARK</a> 有標準雙打場，毋須付費入會。非繁忙時間每場每小時約 HK$300，在 Playbypoint 註冊後請確認總額。</p><p>在馬灣可到<a href="#club/mw">挪亞方舟</a>，毋須購買公園門票或付費入會，可能需要註冊 Playbypoint 帳戶。住港島可考慮<a href="#club/tp">太古坊</a>，出發前先查詢訪客安排。</p><h2>幾多人打？</h2><p>單人可在 Programs 查看社交局。Americano 會輪換拍檔，報名前先看<a href="#ratings">球手級別</a>及個人收費。</p><p>兩人可加入公開賽局或約教練上課。單人場供練習用，標準雙打場長20米、闊10米。四人只需訂一個場，先問清楚由誰付款。</p><h2>付款前</h2><p>問清楚可租多少支球拍、是否包球、取消期限及雨天退款安排。有上蓋亦可能有雨水從側面吹入。</p><h2>發球及計分</h2><p>站在發球線後，先讓球落地彈一次，在腰部或以下擊球，斜線打進對角發球區。每次有兩次發球機會。來球落地後可撞玻璃，第二次落地前必須回球。除非對手截擊，回球必須先在對方場內落地才可碰牆。</p><p>按15、30、40、局計分。開打前約定平分後採用一分定勝負，或連贏兩分才勝出。</p><a href="https://padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel-1.pdf">官方規則</a>`,
  ratings: `<h1>2.0 可以跟 5.0 一起打嗎？</h1><p>可以。私下約友誼賽時，可把兩位較強的球員分到不同隊。公開場次和比賽則要先看主辦方的級別限制。</p><h2>數字代表甚麼？</h2><p>例如來球落在底線附近，2.0 球手可能能穩定對打，卻未掌握玻璃反彈。5.0 球手通常能預判反彈，決定打低球或高吊球，再與拍檔一起上網。單靠一球不能判斷級別。</p><h2>第一次評級</h2><p>Playbypoint 和 Playtomic 都是預訂球場和參加球局的應用程式。兩者的評級方式不同，報名前請確認球友使用哪個平台。</p><p>Playbypoint 的 National Padel Rating Program（NPRP） 採用自評問卷。按比賽中能穩定做到的動作回答。勝出一場不會自動加分，球會亦可能另設評核。</p><p>在 Playtomic 選板式網球，加入首場比賽前先填經驗和技術問卷。關閉結果畫面前可把初始評級上調或下調最多0.5。</p><h2>為甚麼級別會升跌？</h2><p>在 Playtomic 競技賽後輸入雙方確認的比分，休閒賽不影響級別。假設你和拍檔都是2.0，大勝兩位2.8通常比險勝兩位1.8加得更多。輸給1.8亦可能扣得更多。</p><p>系統會考慮比分、拍檔、對手及四人的比賽紀錄。初期波動大，累積更多紀錄後會趨穩。同隊兩人升跌幅度可以不同。</p><h2>想加入4.5至5.5的公開場次？</h2><p>選 Request a spot，待所有已加入的球手同意後付款。其他平台的分數未必相通，請先問主辦方。</p>`,
  history: `<h1>由一個放不下網球場的花園開始</h1><h2>1969 · 墨西哥</h2><p>Enrique Corcuera 在阿卡普爾科的花園放不下標準網球場，便建了長20米、闊10米、四周有三米高圍牆的球場。太太 Viviana 把首份規則寫成生日禮物送給他。</p><h2>1970年代 · 西班牙與阿根廷</h2><p>Alfonso de Hohenlohe 到訪後，在西班牙馬貝拉興建球場。Julio Menditeguy 再把運動帶到阿根廷。</p><h2>1991–92 · 國際組織成立</h2><p>阿根廷、西班牙和烏拉圭在馬德里成立國際板式網球總會。翌年馬德里與西維爾合辦首屆世界錦標賽。</p><h2>1994 · 休斯敦</h2><p>墨西哥、加拿大和美國球隊在德州參加三國賽。</p><h2>1997 · 統一規則</h2><p>西班牙和阿根廷在巴塞隆拿協定統一規則，名稱亦統一為 Padel。</p><h2>2022–23 · 瑞典熱潮降溫</h2><p>瑞典球館供過於求。據 SVT 於2023年9月報道，自2022年上半年後已有113間球館破產。</p><h2>2026 · 平分新例</h2><p>Premier Padel 引入 Star Point，兩次佔先後再平分，下一分決勝。10月總會估計全球球手已超過四千萬。同年秋天，香港太古坊增設六個球場。</p>`,
};
export function reading(page, pages) {
  const html = pages[page],
    refs = html.slice(html.lastIndexOf('<div class="links">'));
  if (page === "sources")
    return (
      (zh
        ? "<h1>資料來源與鳴謝</h1><p>2026年12月29日核對。每場每小時港幣收費，會籍、訪客及器材費另計。標準場以營運方的專業或比賽級描述為準。收藏只儲存在此瀏覽器。</p>"
        : html) +
      `<p>${t("Weather · nearby station temperature and district maximum rainfall over the reported hour. Times are Hong Kong time.", "天氣：鄰近測站氣溫及區內一小時最高雨量，時間為香港時間。")} <a href="https://www.hko.gov.hk/">Hong Kong Observatory</a></p><p>${t("Venue photographs", "場地相片")} · <a href="https://courts.theground.io/">Courts</a> · UNIPADEL</p><p>${t("Journey estimates use MTR station sequences, adult Octopus fares and selected Transport Department connections. Allow 3 minutes for the first train and 5 per change. Train times, walking, waits and taxi distances are estimates. Check service hours and temporary changes before leaving. Light Rail and High Speed Rail are excluded.","車程估算採用港鐵站序、成人八達通票價及部分運輸署接駁路線。首程候車約3分鐘，轉車約5分鐘。車程、步行、候車及的士距離均為估算。請於出發前確認服務時間及臨時改動。不包括輕鐵及高鐵。")} <a href="https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv">MTR</a> · <a href="https://opendata.mtr.com.hk/data/mtr_lines_fares.csv">${t("Fares","車費")}</a> · <a href="https://data.gov.hk/en-data/dataset/hk-td-tis_11-pt-headway-en">${t("Transport Department","運輸署")}</a></p><p>${t("Player photos and equipment", "球手相片及器材")} · <a href="https://padelusa.com/pages/pros">Padel USA</a> · <a href="https://www.padeladdict.com/en/?s=ustero">Padel Addict</a> · <a href="https://www.head.com/en_DK/athletes/padel/andrea-ustero">HEAD</a></p>`
    );
  if (page === "pros") {
    const out = players(html),
      hint = t(
        "Select a player for their 2026 partner, playing side and signature racket.",
        "按球手姓名查看2026年拍檔、站位及代言球拍。",
      );
    const mensRanking = (table) =>
      `<div class="mensRanking">${table}<aside><strong>${t("Spain + Argentina", "西班牙 × 阿根廷")}</strong><p>${t("All three top men’s pairs in December 2026 had one Spanish and one Argentine player. Tour partners can also come from the same country.", "2026年12月排名最高的三對男子組合，全部由一名西班牙球手和一名阿根廷球手組成。巡迴賽也容許同一國家的球手配對。")}</p></aside></div>`;
    if (!zh)
      return out
        .replace("<h2>", `<p>${hint}</p><h2>`)
        .replace(/<table>.*?<\/table>/s, mensRanking);
    const tables = out.match(/<table>.*?<\/table>/gs);
    return `<h1>誰是世界第一？</h1><p>Lebrón 和 Augsburger 在2026年總決賽擊敗 Coello 和 Tapia，但後兩人仍並列年終第一。排名計算全年成績。</p><p>${hint}</p><h2>男子 · 2026年12月28日</h2>${mensRanking(tables[0])}<h2>女子 · 2026年12月28日</h2>${tables[1]}<a href="https://www.padelfip.com/fip-rankings/">最新世界排名</a><h2>積分屬於誰？</h2><p>2026年 FIP 個人排名計算過去52週最佳22項成績，舊成績到期可令排名下跌。年度競賽則由一月開始計算。種子排名把兩人的積分相加，Triay 和 Brea 合共29,570分。更換拍檔後各自保留個人積分，與 ATP 雙打相似。羽毛球則按組合排名，新組合另有規則。</p><h2>拍檔須來自同一國家嗎？</h2><p>巡迴賽可跨國配對，例如西班牙的 Coello 和阿根廷的 Tapia。國家隊賽事則各自代表所屬國家。</p>${refs}`;
  }
  if (!zh)
    return page === "events"
      ? html.replace("<!--calendar-->", calendar())
      : html;
  if (page === "events")
    return (
      "<h1>亞洲賽事</h1><p>2027年國際板式網球總會精選賽事。按賽事名稱查看報名期限、參賽名單及籤表。訂機票前請確認賽程。</p>" +
      calendar() +
      '<p>印尼主辦城市待定。Promises 為青少年賽，Beyond 須查閱年齡組別。銅級及銀級是賽事級別。</p><h2>本地賽事</h2><a href="https://padelplus.com.hk/en/locations/hong-kong/">西貢 PADEL+ 聯賽</a> · <a href="https://mawansports.playbypoint.com/">馬灣輪換拍檔賽</a>'
    );
  return cn[page] + (html.includes('<div class="links">') ? refs : "");
}
