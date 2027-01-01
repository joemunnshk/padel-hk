import { spanishPages } from "./es.js";
import { calendar } from "./events.js";
import { zh, t, locale } from "./data.js";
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
    r.cells[1].innerHTML = `<details class="player"><summary><img loading="lazy" src="/assets/pro/${slug}.webp" alt="">${names[i]}</summary><small>${right ? t("Right side", "右區") : t("Left side", "左區")}<br>${t("2026 partner", "2026 年拍檔")} · ${names[i ^ 1]}<br>${racket}</small></details>`;
  });
  if (zh || locale === "ja" || locale === "es")
    root
      .querySelectorAll("th")
      .forEach(
        (el, i) =>
          (el.textContent = (
            locale === "ja"
              ? ["順位", "選手", "国", "ポイント"]
              : locale === "es"
                ? ["Puesto", "Jugador", "País", "Puntos"]
                : ["排名", "球手", "國家", "積分"]
          )[i % 4]),
      );
  return root.innerHTML;
}
const jaPages = {
  guide: `<h1>香港で初めてのパデル</h1><h2>旅行中でも予約できる？</h2><p><a href="#club/gp">GO PARK</a> は入会不要。ダブルス用のコートは通常時間帯で1時間約HK$300。Playbypointに登録し、支払い前に総額を確認しましょう。</p><p><a href="#club/mw">馬湾</a>でも有料会員登録やテーマパークの入場券は不要です。香港島なら<a href="#club/tp">太古坊</a>のゲスト条件を確認してみてください。</p><h2>何人必要？</h2><p>1人ならProgramsでペアを交代するAmericanoを探し、<a href="#ratings">レベル</a>と参加費を確認。2人なら公開試合かレッスンに参加できます。4人なら20×10mのダブルスコートを1面予約します。</p><h2>支払う前に</h2><p>ラケットの本数、ボール代、キャンセル期限、雨天時の返金条件を確認しましょう。屋根付きでも横から雨が吹き込む場合があります。</p><h2>サーブと得点</h2><p>サービスラインの後ろで一度バウンドさせ、腰以下の高さで対角に打ちます。サーブは2回まで。ガラスに当たった球は2度目のバウンド前に返します。得点は15、30、40、ゲーム。デュース後のルールは開始前に決めておきましょう。</p><a href="#tools/rules">ルールと得点記録</a>`,
  ratings: `<h1>2.0と5.0は一緒にプレーできる？</h1><p>友人同士なら可能です。強い2人を別のチームに分けましょう。公開試合や大会は主催者の参加条件を確認してください。</p><h2>数字の目安</h2><p>2.0はラリーを続けられてもガラスの跳ね返りには不慣れなことがあります。5.0なら跳ね返りを予測し、低い球とロブを使い分けてペアで前に出られます。</p><h2>最初の評価</h2><p>予約アプリによって方式が異なります。PlaybypointのNPRPは自己評価です。試合中に安定してできることを回答します。勝っても自動的には上がりません。</p><p>Playtomicでは最初の試合前に経験と技術の質問に回答します。結果画面を閉じる前に初期値を上下0.5まで調整できます。</p><h2>なぜ変動する？</h2><p>Playtomicでは競技試合後に双方が確認したスコアを入力。親善試合は対象外です。2.0同士のペアが2.8のペアに大勝すると、1.8のペアに僅差で勝つより上がりやすくなります。負ければ下がることもあります。4人の戦績と点差で変動幅が異なり、試合数が増えると安定します。</p><h2>4.5〜5.5限定の試合に参加するには？</h2><p>Request a spotで申請し、参加者全員の同意後に支払います。別のアプリの数値は主催者に確認してください。</p>`,
  history: `<h1>テニスコートが入らなかった庭から</h1><h2>1969年 · メキシコ</h2><p>アカプルコの自宅の庭にテニスコートが収まらず、エンリケ・コルクエラは高さ3mの壁で囲った20×10mのコートを造りました。妻ビビアナが最初のルールをまとめて誕生日に贈りました。</p><h2>1970年代 · スペインとアルゼンチン</h2><p>アルフォンソ・デ・ホーエンローエがマルベーリャにコートを建設。フリオ・メンディテギがアルゼンチンに伝えました。</p><h2>1991〜92年 · 国際連盟</h2><p>アルゼンチン、スペイン、ウルグアイがマドリードで国際パデル連盟を設立。翌年マドリードとセビリアで初の世界選手権を開催。</p><h2>1994年 · 北米</h2><p>ヒューストンでメキシコ、カナダ、米国の3か国が対戦。</p><h2>1997年 · ルール統一</h2><p>スペインとアルゼンチンがバルセロナでルールと名称を統一しました。</p><h2>2022〜23年 · スウェーデン</h2><p>コートが供給過剰に。2023年9月のSVTによると2022年上半期以降に113施設が破産しました。</p><h2>2026年 · スターポイント</h2><p>Premier Padelでは2度のアドバンテージ後に再びデュースになると次の1点で決着。同年秋、香港の太古坊に6面が加わりました。</p>`,
  events: `<h1>アジアの大会</h1><p>大会名から申込期限や出場者、組み合わせを確認できます。渡航前に最新の日程を確認してください。</p>`,
};

const cn = {
  guide: `<h1>在香港第一次打板式網球</h1><h2>來港短遊，去哪裏打？</h2><p><a href="#club/gp">西沙 GO PARK</a> 有標準雙打場，毋須付費入會。非繁忙時間每場每小時約 HK$300，在 Playbypoint 註冊後請確認總額。</p><p>在馬灣可到<a href="#club/mw">挪亞方舟</a>，毋須購買公園門票或付費入會，可能需要註冊 Playbypoint 帳戶。住港島可考慮<a href="#club/tp">太古坊</a>，出發前先查詢訪客安排。</p><h2>幾多人打？</h2><p>單人可在 Programs 查看社交局。Americano 會輪換拍檔，報名前先看<a href="#ratings">球手級別</a>及個人收費。</p><p>兩人可加入公開賽局或約教練上課。單人場供練習用，標準雙打場長20米、闊10米。四人只需訂一個場，先問清楚由誰付款。</p><h2>付款前</h2><p>問清楚可租多少支球拍、是否包球、取消期限及雨天退款安排。有上蓋亦可能有雨水從側面吹入。</p><h2>發球及計分</h2><p>站在發球線後，先讓球落地彈一次，在腰部或以下擊球，斜線打進對角發球區。每次有兩次發球機會。來球落地後可撞玻璃，第二次落地前必須回球。除非對手截擊，回球必須先在對方場內落地才可碰牆。</p><p>按15、30、40、局計分。開打前約定平分後採用一分定勝負，或連贏兩分才勝出。</p><a href="https://padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel-1.pdf">官方規則</a>`,
  ratings: `<h1>2.0 可以跟 5.0 一起打嗎？</h1><p>可以。私下約友誼賽時，可把兩位較強的球員分到不同隊。公開場次和比賽則要先看主辦方的級別限制。</p><h2>數字代表甚麼？</h2><p>例如來球落在底線附近，2.0 球手可能能穩定對打，卻未掌握玻璃反彈。5.0 球手通常能預判反彈，決定打低球或高吊球，再與拍檔一起上網。單靠一球不能判斷級別。</p><h2>第一次評級</h2><p>Playbypoint 和 Playtomic 都是預訂球場和參加球局的應用程式。兩者的評級方式不同，報名前請確認球友使用哪個平台。</p><p>Playbypoint 的 National Padel Rating Program（NPRP） 採用自評問卷。按比賽中能穩定做到的動作回答。勝出一場不會自動加分，球會亦可能另設評核。</p><p>在 Playtomic 選板式網球，加入首場比賽前先填經驗和技術問卷。關閉結果畫面前可把初始評級上調或下調最多0.5。</p><h2>為甚麼級別會升跌？</h2><p>在 Playtomic 競技賽後輸入雙方確認的比分，休閒賽不影響級別。假設你和拍檔都是2.0，大勝兩位2.8通常比險勝兩位1.8加得更多。輸給1.8亦可能扣得更多。</p><p>系統會考慮比分、拍檔、對手及四人的比賽紀錄。初期波動大，累積更多紀錄後會趨穩。同隊兩人升跌幅度可以不同。</p><h2>想加入4.5至5.5的公開場次？</h2><p>選 Request a spot，待所有已加入的球手同意後付款。其他平台的分數未必相通，請先問主辦方。</p>`,
  history: `<h1>由一個放不下網球場的花園開始</h1><h2>1969 · 墨西哥</h2><p>Enrique Corcuera 在阿卡普爾科的花園放不下標準網球場，便建了長20米、闊10米、四周有三米高圍牆的球場。太太 Viviana 把首份規則寫成生日禮物送給他。</p><h2>1970年代 · 西班牙與阿根廷</h2><p>Alfonso de Hohenlohe 到訪後，在西班牙馬貝拉興建球場。Julio Menditeguy 再把運動帶到阿根廷。</p><h2>1991–92 · 國際組織成立</h2><p>阿根廷、西班牙和烏拉圭在馬德里成立國際板式網球總會。翌年馬德里與西維爾合辦首屆世界錦標賽。</p><h2>1994 · 休斯敦</h2><p>墨西哥、加拿大和美國球隊在德州參加三國賽。</p><h2>1997 · 統一規則</h2><p>西班牙和阿根廷在巴塞隆拿協定統一規則，名稱亦統一為 Padel。</p><h2>2022–23 · 瑞典熱潮降溫</h2><p>瑞典球館供過於求。據 SVT 於2023年9月報道，自2022年上半年後已有113間球館破產。</p><h2>2026 · 平分新例</h2><p>Premier Padel 引入 Star Point，兩次佔先後再平分，下一分決勝。10月總會估計全球球手已超過四千萬。同年秋天，香港太古坊增設六個球場。</p>`,
};
export function reading(page, pages) {
  const html = pages[page],
    refs = html.slice(html.lastIndexOf('<div class="links">'));
  if (locale === "es" && page === "events")
    return (
      spanishPages.events +
      calendar() +
      `<p>Las ciudades de Indonesia están por confirmar. Promises es para menores. En Beyond comprueba la edad de la categoría. Bronze y Silver indican la categoría del torneo.</p><h2>¿Quieres jugar en Hong Kong?</h2><p>Consulta la <a href="https://padelplus.com.hk/en/locations/hong-kong/">liga de PADEL+</a> en Sai Kung o busca un Americano en <a href="https://mawansports.playbypoint.com/">Ma Wan Sports</a>. Pregunta si puedes inscribirte sin pareja.</p>`
    );
  if (locale === "es" && page !== "sources" && spanishPages[page])
    return (
      spanishPages[page] + (html.includes('<div class="links">') ? refs : "")
    );
  if (locale === "ja" && jaPages[page])
    return (
      jaPages[page] +
      (page === "events"
        ? calendar() +
          '<p>Promisesはジュニア大会です。Beyondは年齢区分をご確認ください。</p><h2>香港の大会</h2><a href="https://padelplus.com.hk/en/locations/hong-kong/">西貢リーグ</a> · <a href="https://mawansports.playbypoint.com/">馬湾 Americano</a>'
        : html.includes('<div class="links">')
          ? refs
          : "")
    );
  if (page === "sources")
    return (
      (locale === "es"
        ? spanishPages.sources
        : locale === "ja"
          ? "<h1>出典とクレジット</h1><p>2026年12月29日確認。1面1時間の香港ドル料金です。会費、ゲスト料金、用具は別途。お気に入りはブラウザ内に保存されます。</p>"
          : zh
            ? "<h1>資料來源與鳴謝</h1><p>2026年12月29日核對。每場每小時港幣收費，會籍、訪客及器材費另計。標準場以營運方的專業或比賽級描述為準。收藏只儲存在此瀏覽器。</p>"
            : html) +
      `<p>${t("Weather · nearby station temperature and district maximum rainfall over the reported hour. Times are Hong Kong time.", "天氣：鄰近測站氣溫及區內一小時最高雨量，時間為香港時間。")} <a href="https://www.hko.gov.hk/">Hong Kong Observatory</a></p><p>${t("Venue photographs", "場地相片")} · <a href="https://courts.theground.io/">Courts</a> · UNIPADEL</p><p>${t("Journey estimates use MTR station sequences, adult Octopus fares and selected Transport Department connections. Allow 3 minutes for the first train and 5 per change. Train times, walking, waits and taxi distances are estimates. Check service hours and temporary changes before leaving. Light Rail and High Speed Rail are excluded.", "車程估算採用港鐵站序、成人八達通票價及部分運輸署接駁路線。首程候車約3分鐘，轉車約5分鐘。車程、步行、候車及的士距離均為估算。請於出發前確認服務時間及臨時改動。不包括輕鐵及高鐵。")} <a href="https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv">MTR</a> · <a href="https://opendata.mtr.com.hk/data/mtr_lines_fares.csv">${t("Fares", "車費")}</a> · <a href="https://data.gov.hk/en-data/dataset/hk-td-tis_11-pt-headway-en">${t("Transport Department", "運輸署")}</a></p><p>${t("Player photos and equipment", "球手相片及器材")} · <a href="https://padelusa.com/pages/pros">Padel USA</a> · <a href="https://www.padeladdict.com/en/?s=ustero">Padel Addict</a> · <a href="https://www.head.com/en_DK/athletes/padel/andrea-ustero">HEAD</a></p>`
    );
  if (page === "pros") {
    const out = players(html),
      hint = t(
        "Select a player for their 2026 partner, playing side and signature racket.",
        "按球手姓名查看2026年拍檔、站位及代言球拍。",
      );
    const mensRanking = (table) =>
      `<div class="rankingNote">${table}<aside><strong>${t("Spain + Argentina", "西班牙 × 阿根廷")}</strong><p>${t("All three top men’s pairs in December 2026 had one Spanish and one Argentine player. Tour partners can also come from the same country.", "2026年12月排名最高的三對男子組合，全部由一名西班牙球手和一名阿根廷球手組成。巡迴賽也容許同一國家的球手配對。")}</p></aside></div>`;
    const womensRanking = (table) => {
      const title = t("Why the 90-point gap?", "為何相差90分？");
      const explanation = t(
        "Triay and Brea entered the Barcelona Finals tied on 14,740 points. Brea withdrew injured. Triay played with Alejandra Salazar and gained 90 points in the individual rankings.",
        "巴塞隆拿總決賽前，Triay 和 Brea 同得14,740分。Brea 因傷退賽，Triay 改與 Alejandra Salazar 拍檔，個人排名積分增加90分。",
      );
      return `<div class="rankingNote">${table}<aside><strong>${title}</strong><p>${explanation}</p><p><a href="https://www.padelfip.com/2026/12/triay-and-salazar-reunite-as-triazar-for-the-finals-fate-has-brought-them-back-together-giving-them-a-second-chance/">FIP</a> · <a href="https://padelwire.co.uk/es/news/fip-rankings-14-december-2026">Padel Wire</a></p></aside></div>`;
    };
    const tables = out.match(/<table>.*?<\/table>/gs);
    if (locale === "es")
      return `<h1>¿Quién lidera el ranking mundial?</h1><p>Lebrón y Augsburger ganaron las Finales de 2026, pero Coello y Tapia acabaron el año empatados en el primer puesto.</p><p>${hint}</p>
<h2>Masculino · 28 dic 2026</h2>${mensRanking(tables[0])}
<h2>Femenino · 28 dic 2026</h2>${womensRanking(tables[1])}
<h2>¿Cómo se cuentan los puntos?</h2><p>En 2026 la FIP contaba los 22 mejores resultados válidos de cada jugador en 52 semanas. Al caducar un buen resultado puedes bajar incluso sin jugar. La Race cuenta desde enero.</p><p>Para determinar los cabezas de serie se suman los puntos de ambos jugadores. Triay y Brea suman 29.570. Al cambiar de pareja cada una conserva sus puntos, como en la clasificación individual de dobles de la ATP. En bádminton la BWF clasifica a las parejas.</p>
<h2>¿Pueden jugar juntos dos compatriotas?</h2><p>Sí. En el circuito también pueden formar pareja jugadores de distintos países. En los campeonatos de selecciones representan a su país.</p>${refs}`;
    if (locale === "ja") {
      return `<h1>世界ランキング1位は？</h1><p>2026年のファイナルではレブロンとアウグスブルガーが優勝。年間成績ではコエジョとタピアが同率首位です。</p><p>${hint}</p><h2>男子 · 2026年12月28日</h2>${mensRanking(tables[0])}<h2>女子 · 2026年12月28日</h2>${womensRanking(tables[1])}<a href="https://www.padelfip.com/fip-rankings/">最新ランキング</a><h2>ポイントは誰のもの？</h2><p>2026年のFIP個人順位は過去52週の上位22成績で決まります。シードは2人の合計点。ペアを変えても個人の得点は残ります。同じ大会で組み続ければ同点になることもあります。</p><h2>国籍の制限は？</h2><p>ツアーでは同国同士でも異なる国同士でも組めます。国別対抗戦ではそれぞれの代表として出場します。</p>${refs}`;
    }
    if (!zh)
      return out
        .replace("<h2>", `<p>${hint}</p><h2>`)
        .replace(tables[0], () => mensRanking(tables[0]))
        .replace(tables[1], () => womensRanking(tables[1]));
    return `<h1>誰是世界第一？</h1><p>Lebrón 和 Augsburger 在2026年總決賽擊敗 Coello 和 Tapia，但後兩人仍並列年終第一。排名計算全年成績。</p><p>${hint}</p><h2>男子 · 2026年12月28日</h2>${mensRanking(tables[0])}<h2>女子 · 2026年12月28日</h2>${womensRanking(tables[1])}<a href="https://www.padelfip.com/fip-rankings/">最新世界排名</a><h2>積分屬於誰？</h2><p>2026年 FIP 個人排名計算過去52週最佳22項成績，舊成績到期可令排名下跌。年度競賽則由一月開始計算。種子排名把兩人的積分相加，Triay 和 Brea 合共29,570分。更換拍檔後各自保留個人積分，與 ATP 雙打相似。羽毛球則按組合排名，新組合另有規則。</p><h2>拍檔須來自同一國家嗎？</h2><p>巡迴賽可跨國配對，例如西班牙的 Coello 和阿根廷的 Tapia。國家隊賽事則各自代表所屬國家。</p>${refs}`;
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
