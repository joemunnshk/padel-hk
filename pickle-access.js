// Public access review, 1 Jan 2027. Only explicit non-member rates or access
// statements qualify. A booking button, account or price alone is inconclusive.
// LCSD and confirmed operator tariffs are set directly in sports.js.
const open = new Set([
  "pb-5m7-arena",
  "pb-allday-pickle-co",
  "pb-alltime-pickle",
  "pb-asia-aces-pickleball-academy-cyberport",
  "pb-asia-aces-pickleball-academy-repulse-bay-淺水灣",
  "pb-bay-pickle-tin-hau-天后",
  "pb-bay-pickle-tseung-kwan-o-將軍澳",
  "pb-bay-pickle-tsuen-wan-dpark-荃灣",
  "pb-bay-pickle-wong-chuk-hang-黃竹坑",
  "pb-buddy-ball",
  "pb-dink-club",
  "pb-gold-coast-hotel-香港黃金海岸酒店",
  "pb-lets-pick",
  "pb-lit-pickle",
  "pb-matchbox-pickleball",
  "pb-my-pickle",
  "pb-my-pickle-world",
  "pb-whitehead-driving-range-白石匹克球訓練場",
  "pb-pick-and-match",
  "pb-pick-it-up",
  "pb-pickachill",
  "pb-pickle-addict",
  "pb-pickle-forest",
  "pb-pickle-lab",
  "pb-pickle-pear-studio",
  "pb-pickle-something",
  "pb-pickle-ready-tsuen-wan-荃灣",
  "pb-pickleballx-press",
  "pb-pickledise-hk-kowloon-bay",
  "pb-pickleflow",
  "pb-play-yard",
  "pb-stackd-pickleball",
  "pb-striver-sports-kwun-tong",
  "pb-striver-sports-taikoo",
  "pb-table-meets-pickle",
  "pb-the-apex-pickleball-hk",
  "pb-the-pickle-grounds-第一集團中心",
  "pb-the-pickle-grounds-kingston-金利豐國際中心",
  "pb-pickleball-lab-yuen-long-朗壹廣場",
  "pb-yama-pickleball-山球館",
]);
const members = new Set([
  "db",
  "pb-club-de-recreio-西洋波會",
  "pb-club-siena-discovery-bay-海澄湖畔會所",
  "pb-pickle-ready-九龍灣",
  "pb-sca-causeway-bay-clubhouse-南華體育會銅鑼灣會所",
]);
export function reviewAccess(c) {
  const p = c.pickle;
  if (!p) return c;
  if (open.has(c.id)) p.public = true;
  p.access = p.public
    ? "No membership required"
    : members.has(c.id)
      ? "Member must book"
      : "Check with club";
  if (open.has(c.id) || members.has(c.id))
    p.source =
      c.id === "db"
        ? "https://pickle.hk/en/courts/discovery-bay-recreation-club-愉景灣康樂會/"
        : "https://pickle.hk/en/courts/" + encodeURIComponent(c.aliases) + "/";
  return c;
}
