import { locale, simplify, tr } from "./data.js";
import { venues, districts, districtName, label, sportNames, pickleAccess, artwork } from "./sports.js";

import {languages,slug,picklePath} from "./place-paths.js";
export {languages,picklePath};
const l = (en,zh,ja,es) => label(en,zh,simplify(zh),ja,es);
const areaPath = area => "districts/" + slug(area) + "/";
const href = path => "/" + languages[locale] + path;
const link = (path,text) => `<a href="${href(path)}">${text}</a>`;
const esc = text => text.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
const layout = (title,desc,body,schema={ "@type":"WebPage" }) =>
  ({title,desc,html:`<h1>${esc(title)}</h1><p>${esc(desc)}</p>${body}`.replace(/[ \t]+$/gm,""),schema});
export const districtLinks = () => districts.map(d=>link(areaPath(d),districtName(d))).join(" · ");
export const guideLinks = () => ["padel","pickleball"].map(s=>link("play/"+s+"/", sportNames()[s])).join(" · ");
export const guidesTitle = () => l("Where to play in Hong Kong","香港打球指南","香港でプレーする場所","Dónde jugar en Hong Kong");
const price = p => p.price === 0 ? l("Free","免費","無料","Gratis") : p.price ? l("From","低至","最低","Desde")+" HK$"+p.price+" "+l("per court per hour","每場每小時","コート1面・1時間","por pista y hora") : l("Check the price with the venue","向場地確認收費","料金は施設に確認","Consulta el precio con el centro");
const details = c => [tr(c.pickle.type),pickleAccess(c.pickle),price(c.pickle)].join(" · ");
const directory = (list,s) => list.length ? '<ul class="placeList">'+list.map(c=>`<li>${s==="pickleball"? link(picklePath(c),esc(c.name)):`<a href="/${locale==="zh"?"zh/":""}courts/${c.slug}/?lang=${locale}">${esc(c.name)}</a>`} · ${tr(c.area)}<br>${s==="pickleball"?details(c):tr(c.type)+" · "+tr(c.access)}</li>`).join("")+"</ul>" : "";
export function localPaths(clubs) {
  return [...venues(clubs).filter(c=>c.pickle).map(picklePath),...districts.map(areaPath),"play/padel/","play/pickleball/"];
}
export function localPage(path,clubs) {
  const all=venues(clubs), names=sportNames(), pb=all.filter(c=>c.pickle);
  const nearby=l("Other venues in this district","同區其他場地","同じ地区の施設","Otros centros del distrito");
  const districtNav=`<h2>${guidesTitle()}</h2><p>${guideLinks()}</p><p>${districtLinks()}</p>`;
  if(path.startsWith("pickleball/")){
    const c=pb.find(c=>picklePath(c)===path), p=c.pickle;
    const address=c.address||c.area;
    const map="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.name+", "+address+", Hong Kong");
    const others=pb.filter(v=>v.district===c.district && v!==c).sort((a,b)=>Number(b.area===c.area)-Number(a.area===c.area)).slice(0,4);
    const note = p.note && !/^https?:/.test(p.note) && (locale==="en"||!/^Select |^Check |^Sign in |^Confirm /.test(p.note)) ? `<p>${p.note}</p>` : "";
    return layout(c.name+" · "+names.pickleball, [c.name,tr(c.area),districtName(c.district),details(c)].join(" · "),
      `<svg class="localArt" viewBox="0 0 222 64" aria-hidden="true"><use href="/assets/neighbourhoods.svg#${artwork(c)}"/></svg>
      <p>${esc(address)} · ${link(areaPath(c.district),districtName(c.district))}</p>
      <p><a href="${map}">${l("Directions","路線","経路","Cómo llegar")} ↗</a></p>
      <h2>${l("How to play here","如何入場","利用方法","Cómo jugar aquí")}</h2>
      ${p.count?`<p>${l("Courts","球場數目","コート数","Pistas")} · ${p.count}</p>`:""}${note}
      <p><a class="primary cta" href="${esc(p.url)}">${l("Check access and booking","查看入場及預訂詳情","利用条件・予約","Acceso y reservas")} ↗</a></p>
      ${p.source&&p.source!==p.url?`<p><a href="${esc(p.source)}">${l("Access information","入場資料","利用情報","Información de acceso")} ↗</a></p>`:""}
      ${c.padel?"<h2>"+names.padel+"</h2>"+directory([c],"padel"):""}${others.length?`<h2>${nearby}</h2>${directory(others,"pickleball")}`:""}
      <p>${link("play/pickleball/",guidesTitle())}</p>`,
      {"@type":"SportsActivityLocation",name:c.name,sport:"Pickleball",address:address+", Hong Kong",});
  }
  if(path.startsWith("districts/")){
    const area=districts.find(d=>areaPath(d)===path);
    const list=pb.filter(c=>c.district===area), padel=all.filter(c=>c.padel&&c.district===area);
    const count=list.filter(c=>c.pickle.public).length;
    return layout(districtName(area)+" · "+names.pickleball+" & "+names.padel,
      l(`Of ${list.length} pickleball venues in ${area}, ${count} have confirmed access without paid membership. Indoor venues are listed first.`,`${districtName(area)}有 ${list.length} 個匹克球場地，其中 ${count} 個已確認毋須付費會籍。室內場地排在前面。`,`${area}のピックルボール施設${list.length}件のうち、${count}件は有料会員登録なしで利用できます。屋内施設を先に表示します。`,`De los ${list.length} centros de pickleball en ${area}, ${count} admiten jugadores sin cuota de socio. Primero se muestran las pistas cubiertas.`),
      `<h2>${names.pickleball}</h2>${directory(list.sort((a,b)=>a.pickle.type.localeCompare(b.pickle.type)),"pickleball")}
      <h2>${names.padel}</h2>${directory(padel,"padel")||link("play/padel/",l("No venue listed here yet. See all Hong Kong padel courts.","本區暫無場地資料，查看全港板式網球場。","掲載施設はありません。香港の全パデル施設へ。","Aún no hay centros en la lista local. Ver todas las pistas de Hong Kong."))}${districtNav}`,{"@type":"CollectionPage"});
  }
  const s=path.split("/")[1], game=names[s], padel=s==="padel";
  const list=padel?all.filter(c=>c.padel):pb;
  const title=l(game+" in Hong Kong", "香港"+game+"指南", "香港の"+game, game+" en Hong Kong");
  const desc=l(`Where to play ${s} in Hong Kong, how to book a court and how to join your first game. Browse ${list.length} venues.`,`查看香港 ${list.length} 個${game}場地，了解訂場、租拍及新手參加球局的方法。`,`香港で${game}を始めるには。施設${list.length}件の予約方法、用具、初参加の流れを紹介します。`,`Guía de ${s} en Hong Kong. Descubre ${list.length} centros, cómo reservar pista y cómo empezar a jugar.`);
  const finder="/?lang="+locale+"&sport="+s+"#courts";
  const step=padel?l("Choose a doubles court for four. Ma Wan Sports and GO PARK Sai Sha accept non-members. In Playbypoint, select padel and check the full court fee and cancellation deadline before paying.","四人可訂雙打場。Ma Wan Sports 和西沙 GO PARK 接受非會員。請在 Playbypoint 選板式網球，付款前核對全場費用及取消期限。","4人ならダブルスコートへ。Ma Wan SportsとGO PARK Sai Shaは非会員でも利用できます。Playbypointでパデルを選び、総額とキャンセル期限を確認してください。","Para cuatro, busca una pista de dobles. Ma Wan Sports y GO PARK Sai Sha admiten no socios. Selecciona pádel en Playbypoint y revisa el coste total y el plazo de cancelación."):
    l("For a public sports centre, check SmartPLAY for a pickleball session. Some outdoor courts are walk-in only. At a private club, check whether the fee covers the whole court or one place in an open game.","公共體育館可用 SmartPLAY 查詢匹克球時段。部分戶外場地只接受即場使用。私人場地請確認是按場還是按人收費。","公共施設はSmartPLAYでピックルボールの時間帯を確認してください。屋外には先着順の施設もあります。民間施設では1面分か1人分の料金かを確認しましょう。","Consulta los turnos de los centros públicos en SmartPLAY. Algunas pistas exteriores se ocupan por orden de llegada. En un club privado, comprueba si el precio es por pista o por persona.");
  return layout(title,desc,`<p><a href="${finder}" class="primary cta">${l("Find "+s+" courts","搜尋"+game+"場地",game+"コート検索","Buscar pistas de "+game)} →</a></p>
  <h2>${l("How do I book a "+s+" court?","如何預訂"+game+"場？","予約方法","¿Cómo reservo una pista?")}</h2><p>${step}</p>
  <h2>${l("New to "+s+"?","第一次打"+game+"？","初心者向け","¿Es tu primera vez?")}</h2>
  <p>${l("Ask whether rental equipment and balls are included. Coming alone? Choose a beginner session and confirm your place with the organiser.","先查詢租拍及用球費用。單人可選新手活動，向主辦方確認名額。","レンタル用具とボールの料金を確認し、一人なら初心者の交流会に申し込みましょう。","Pregunta por el alquiler y las pelotas. Si vas sin pareja, confirma tu plaza en una sesión de iniciación.")}</p>
  <p><a href="/?lang=${locale}&sport=${s}#guide">${l("First game","新手指南","初めてのゲーム","Primer partido")}</a> · <a href="/?lang=${locale}&sport=${s}#join">${l("Join a game","參加球局","ゲーム参加","Unirse a un partido")}</a></p>
  ${districtNav}<h2>${l("Hong Kong "+s+" directory","香港"+game+"場地名錄","香港の施設一覧","Centros de "+game+" en Hong Kong")}</h2>${directory(list,s)}`,{"@type":"CollectionPage"});
}
