// HK retail snapshots, 1 January 2027. Keep one canonical shop link per model.
const lab = "https://www.padellabasia.com/products/";
const smash = "https://smashpoint.212hk.com/products/";

function models(l) {
  return {
    padel: [
      ["Adidas Match 3.4 (2027)", 449, lab + "adidas-padel-racket-adidas-match-3-4",
        l("First racket", "第一支球拍", "第一支球拍", "初めての一本", "Primera pala"),
        l("The teardrop shape and even balance suit casual doubles. At 360–375 g, try a few quick volleys to see if it feels light enough.",
          "水滴形，重心均衡，適合休閒雙打。重量 360–375 克，試幾次快速截擊，看看會否太重。",
          "水滴形，重心均衡，适合休闲双打。重量 360–375 克，试几次快速截击，看看会否太重。",
          "しずく形でバランスが良く、気軽なダブルス向き。360〜375 gなので、速いボレーで重さを確認しましょう。",
          "Para dobles ocasionales. Tiene forma de lágrima y balance medio. Pesa 360–375 g, así que prueba varias voleas rápidas.")],
      ["NOX Equation Soft Advanced (2027)", 949, lab + "nox-padel-racket-equation-soft-advanced-2027",
        l("Comfort & control", "舒適控球", "舒适控球", "柔らかさと操作性", "Comodidad y control"),
        l("If you often miss the centre when defending off the glass, try this round, soft racket. Its lower balance makes it easy to turn in tight spaces.",
          "玻璃反彈球經常打偏？這款圓拍手感柔和，重心偏低，在角落也容易轉拍。",
          "玻璃反弹球经常打偏？这款圆拍手感柔和，重心偏低，在角落也容易转拍。",
          "ガラスの跳ね返りで芯を外しやすい人に。柔らかな丸形で重心が低めなので、コーナーでも振りやすい一本です。",
          "Si te cuesta centrar la pelota al salir del cristal, prueba esta pala redonda y blanda. El balance medio-bajo facilita el giro en la esquina.")],
      ["Bullpadel Vertex 05 (2026)", 1599, lab + "bullpadel-vertex-05-2026-juan-tello",
        l("Advanced attack", "進階強攻", "进阶强攻", "上級者の攻撃向き", "Ataque avanzado"),
        l("A 365–375 g diamond racket for players who finish points overhead. Test a low defensive block too, especially if you usually play with a round racket.",
          "365–375 克鑽石形球拍，適合擅長高壓扣殺的球手。平時用圓拍的話，試拍時也要試試低位擋球。",
          "365–375 克钻石形球拍，适合擅长高压扣杀的球手。平时用圆拍的话，试拍时也要试试低位挡球。",
          "スマッシュで決める人向けのダイヤ形、365〜375 g。普段は丸形なら、低い球をブロックする感覚も確認しましょう。",
          "Diamante de 365–375 g para rematadores. Prueba también un bloqueo bajo en defensa, sobre todo si sueles jugar con una pala redonda.")],
      ["Adidas Metalbone CTRL (2026)", 1849, lab + "adidas-padel-racket-metalbone-ctrl-2026",
        l("Precise placement", "精準落點", "精准落点", "コース重視", "Colocación"),
        l("For regular players who like a firm feel on volleys. Compare this round carbon racket with the softer NOX by aiming at the same corner.",
          "適合喜歡截擊手感扎實的常客。用這支碳纖維圓拍和較軟的 NOX 瞄準同一角落，比較準繩度。",
          "适合喜欢截击手感扎实的常客。用这支碳纤维圆拍和较软的 NOX 瞄准同一角落，比较准确度。",
          "硬めのボレーが好みの人に。カーボンの丸形と柔らかいNOXで同じコーナーを狙ってみましょう。",
          "Para quienes prefieren un tacto firme en la volea. Apunta al mismo rincón con esta pala redonda de carbono y con la NOX más blanda.")],
    ],
    pickleball: [
      ["UVO Magenta UI700", 399, "https://www.uvopickleball.com/",
        l("First paddle", "第一支球拍", "第一支球拍", "初めての一本", "Primera pala"),
        l("A low-cost starting point from a Hong Kong brand. If you’ve been borrowing a paddle, compare the grip with the one you already like. Look for Magenta under featured products.",
          "香港品牌的入門選擇。若平日借拍打球，可比較握把和慣用球拍是否相近。在主打產品中找 Magenta。",
          "香港品牌的入门选择。若平日借拍打球，可比较握把和惯用球拍是否相近。在主打产品中找 Magenta。",
          "香港ブランドの手頃な一本。借りて使っているパドルとグリップを比べてみましょう。注目商品でMagentaを探してください。",
          "Una opción económica de Hong Kong. Compara la empuñadura con la de tu pala prestada favorita. Busca Magenta en productos destacados.")],
      ["Friday Pickle Aura Pro", 1099, smash + "friday-pickle-aura-pro-pickleball-paddle",
        l("Fast counters", "快速反擊", "快速反击", "速いカウンター", "Contraataques"),
        l("For intermediate players who drive hard. Try the elongated version for reach or the hybrid for quick exchanges. Check that you can still land a soft shot just over the net.",
          "適合喜歡大力抽球的中級球手。長形拍增加觸球範圍，混合形適合快打。也試試能否輕放近網球。",
          "适合喜欢大力抽球的中级球手。长形拍增加触球范围，混合形适合快打。也试试能否轻放近网球。",
          "強いドライブを打つ中級者に。リーチなら長形、速い打ち合いならハイブリッド。ネット際に短く落とせるかも確認しましょう。",
          "Para jugadores intermedios con golpes potentes. Prueba la alargada para ganar alcance o la híbrida para intercambios rápidos. Comprueba también el toque corto.")],
      ["Facolos Nexx", 1665, smash + "facolos-nexx-pickleball-racket",
        l("All-round doubles", "全能雙打", "全能双打", "ダブルス全般", "Dobles versátiles"),
        l("For doubles players who alternate soft shots and drives. Try three short dinks, then a fast return, and see whether you can switch pace without changing your grip.",
          "適合經常轉換節奏的雙打球手。先輕放三球，再快速回擊，看看能否不換握法就變速。",
          "适合经常转换节奏的双打球手。先轻放三球，再快速回击，看看能否不换握法就变速。",
          "緩急を使うダブルス向き。短いディンクを3本打ってから速く返し、握りを変えずに対応できるか試しましょう。",
          "Para alternar golpes suaves y potentes en dobles. Juega tres bolas cortas y luego una devolución rápida sin cambiar la empuñadura.")],
      ["Selkirk Omni", 2386, smash + "selkirk-omni-pickleball-paddle",
        l("Custom balance", "自訂平衡", "自定义平衡", "バランス調整", "Balance ajustable"),
        l("For experienced players who already know where they want extra weight. Choose widebody or elongated, then try the adjustable weights before spending this much.",
          "適合清楚自己想在哪裏加重的球手。有闊面和長形兩款，購買前先試調整配重。",
          "适合清楚自己想在哪里加重的球手。有宽面和长形两款，购买前先试调整配重。",
          "重くしたい位置が分かる経験者に。幅広か長形を選び、購入前にウェイト調整を試しましょう。",
          "Para jugadores expertos que saben dónde añadir peso. Elige entre cara ancha y alargada y prueba los pesos ajustables antes de gastar tanto.")],
    ],
  };
}

export function buyingGuide(sport, l, focused = false) {
  const rows = models(l)[sport];
  return `<section class="buyGuide"><h3>${l("What to buy in Hong Kong", "香港球拍選購", "香港球拍选购", "香港での購入ガイド", "Qué comprar en Hong Kong")}</h3>
${focused ? "" : `<p><a href="/${l("", "zh/", "", "", "")}${sport === "padel" ? padelKey : pickleKey}/${l("", "", "?lang=zh-CN", "?lang=ja", "?lang=es")}">${guideTitle(sport,l)} →</a></p>`}
  <p>${l("Shop prices checked 1 Jan 2027. Some include discounts. Check stock and the final price before travelling.", "2027年1月1日核對店舖價格，部分為優惠價。到店前請確認存貨及售價。", "2027年1月1日核对店铺价格，部分为优惠价。到店前请确认存货及售价。", "2027年1月1日確認の店頭・通販価格。セール品も含みます。来店前に在庫と価格をご確認ください。", "Precios consultados el 1 de enero de 2027. Algunos incluyen descuentos. Confirma precio y existencias antes de ir.")}</p>
  ${rows.map(([name, price, url, fit, note], i) => {
    if (focused && (sport === "padel" ? price >= 1000 : i !== 0 && i !== 3)) return "";
    const item = sport + "-" + (i + 1);
    const shop = url.startsWith(lab) ? "Padel Lab Asia" : url.startsWith(smash) ? "SmashPoint · 212HK" : "UVO";
    return `<article><strong>${fit}</strong><div><h4>${name}</h4><b>HK$${price.toLocaleString("en-HK")}</b></div><p>${note}</p><a href="${url}" data-item="${item}" aria-label="${name} · ${shop}">${shop} ↗</a> · ${offers(name,sport,item,l)}</article>`;
  }).join("")}</section>`;
}

const omni = "https://asia.selkirk.com/en-hk/products/selkirk-omni-pickleball-paddle";
const beginner = "https://asia.selkirk.com/en-hk/collections/pickleball-paddles/beginner";

function ebay(name, sport, item) {
  const query = name.replace(/ \(\d{4}\)$/, "") + (sport === "padel" ? " padel racket" : " pickleball paddle");
  const params = new URLSearchParams({
    _nkw: query, mkcid: "1", mkrid: "711-53200-19255-0", siteid: "0",
    campid: "5339272604", customid: "rally852-" + item, toolid: "10001", mkevt: "1"
  });
  return "https://www.ebay.com/sch/i.html?" + params.toString().replaceAll("&", "&amp;");
}

function offers(name, sport, item, l) {
  const direct = name === "Selkirk Omni" ? `<a href="${omni}" data-item="${item}">Selkirk Asia ↗</a> · ` : "";
  const disclosure = l("We may earn a commission if you buy through our eBay link.",
    "經此 eBay 連結購物，我們可能獲得佣金。","通过此 eBay 链接购物，我们可能获得佣金。",
    "この eBay リンクから購入すると、当サイトが紹介料を受け取る場合があります。",
    "Podemos recibir una comisión si compras a través de este enlace de eBay.");
  return `${direct}<a href="${ebay(name,sport,item)}" data-item="${item}" rel="sponsored noopener" aria-label="${name} · eBay">${l("Compare on eBay","在 eBay 比價","在 eBay 比价","eBay で比較","Comparar en eBay")} ↗</a><p class="caption">${disclosure}</p>`;
}

const padelKey = "padel-rackets-under-1000";
const pickleKey = "pickleball-paddle-guide";
function guideTitle(sport,l) {
  return sport === "padel"
    ? l("Best padel rackets under HK$1,000","千元以下板式網球拍推介","千元以下板式网球拍推荐","1,000香港ドル未満のおすすめパデルラケット","Las mejores palas de pádel por menos de 1.000 HK$")
    : l("Your first pickleball paddle or a Selkirk upgrade?","首支匹克球拍怎樣選？何時升級 Selkirk？","首支匹克球拍怎样选？何时升级 Selkirk？","初めての一本と Selkirk への買い替え","Tu primera pala de pickleball y cuándo pasar a Selkirk");
}

export function shoppingPages(l) {
  const compare = l("For eBay listings, check the model year, condition, shipping to Hong Kong and return costs. The HK$ prices shown are from local shops.",
    "標價來自香港店舖。在 eBay 購買前請核對年份、狀況、運港費用及退貨成本。",
    "标价来自香港店铺。在 eBay 购买前请核对年份、状况、运港费用及退货成本。",
    "表示価格は香港の店頭価格です。eBay では年式、状態、香港への送料と返品費用を確認しましょう。",
    "Los precios son de tiendas locales. En eBay, comprueba el año, el estado y los gastos de envío a Hong Kong y devolución.");
  const page = (sport, intro, drill, extra = "") => `<h1>${guideTitle(sport,l)}</h1>
    <p>${intro}</p><h2>${l("Try this before buying","購買前試一試","购买前试一试","購入前の試し方","Prueba antes de comprar")}</h2>
    <p>${drill}</p>${extra}<p>${compare}</p>${buyingGuide(sport,l,true)}
    <p><a href="#equipment/${sport}">${l("All equipment and shops","所有裝備及店舖","所有装备及店铺","用具とショップ一覧","Todo el material y tiendas")} →</a></p>`;
  return {
    [padelKey]: page("padel",
      l("Start with the HK$449 Adidas Match for casual doubles. The NOX Equation Soft costs HK$500 more. Spend the difference only if the softer feel helps you place the ball under pressure.",
      "偶爾打雙打，先試 HK$449 的 Adidas Match。NOX Equation Soft 貴 HK$500，只有在受壓時軟拍能讓你更準確落點才值得加錢。",
      "偶尔打双打，先试 HK$449 的 Adidas Match。NOX Equation Soft 贵 HK$500，只有在受压时软拍能让你更准确控制落点才值得加钱。",
      "気軽なダブルスには HK$449 の Adidas Match から。速い球でも柔らかい打感で狙いやすくなるなら、HK$500 高い NOX Equation Soft を検討しましょう。",
      "Para dobles ocasionales, empieza con la Adidas Match de 449 HK$. Paga los 500 HK$ extra por la NOX Equation Soft solo si su tacto te ayuda a colocar la bola bajo presión."),
      l("Borrow both if possible. Block ten volleys with each towards the same corner, then play five lobs from the back glass. Count how many land deep. If the scores are close, keep the HK$500 for court time.",
      "如能借拍，每支向同一角落截擊十球，再從後玻璃打五個高球。數數落在後場的球，成績相近就把 HK$500 留作訂場。",
      "如能借拍，每支向同一角落截击十球，再从后玻璃打五个高球。数数落在后场的球，成绩相近就把 HK$500 留作订场。",
      "各ラケットで同じ隅へボレーを10本、後ろのガラス際からロブを5本。深く入った数が近ければ、差額はコート代に。",
      "Con cada pala, bloquea diez voleas hacia la misma esquina y juega cinco globos desde el cristal de fondo. Si entran casi las mismas bolas profundas, guarda la diferencia para la pista.")),
    [pickleKey]: page("pickleball",
      l("For a first paddle, compare the HK$399 UVO with Selkirk’s beginner range. Check how many paddles a bundle includes. The HK$2,386 Omni makes sense once you can say what you want to change about your balance or reach.",
      "第一支拍可比較 HK$399 的 UVO 和 Selkirk 入門系列。套裝要看包含幾支拍。清楚自己想改變平衡點或觸球距離時，才考慮 HK$2,386 的 Omni。",
      "第一支拍可比较 HK$399 的 UVO 和 Selkirk 入门系列。套装要看包含几支拍。清楚自己想改变平衡点或触球距离时，才考虑 HK$2,386 的 Omni。",
      "最初は HK$399 の UVO と Selkirk の入門用を比較。セットの本数も確認しましょう。バランスやリーチの希望が明確になったら HK$2,386 の Omni を検討しましょう。",
      "Compara la UVO de 399 HK$ con la gama inicial de Selkirk. Cuenta las palas incluidas en cada pack. Considera la Omni de 2.386 HK$ cuando sepas qué cambiar del equilibrio o alcance."),
      l("Try ten soft crosscourt shots with a widebody, then an elongated paddle. Count balls that pop up. Repeat with quick backhand blocks. Choose the shape that keeps the ball low without a tight grip.",
      "用闊面和長形拍各打十個斜線輕球，再試快速反手擋球。數數冒高球，選握拍放鬆也能壓低球的拍形。",
      "用宽面和长形拍各打十个斜线轻球，再试快速反手挡球。数数冒高球，选握拍放松也能压低球的拍形。",
      "幅広と長形でクロスに10本ずつ軽く打ち、速いバックのブロックも試します。強く握らずに浮く球が少ない形を選びましょう。",
      "Prueba diez golpes suaves cruzados con una pala ancha y otra alargada. Repite con bloqueos rápidos de revés. Elige la que mantenga la bola baja sin apretar el puño."),
      `<p><a data-item="beginner" href="${beginner}">Selkirk Asia · ${l("Beginner paddles","入門球拍","入门球拍","入門用パドル","Palas para principiantes")} ↗</a></p>`)
  };
}
