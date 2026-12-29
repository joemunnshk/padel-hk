const table = (rows) =>
  `<table><thead><tr><th>Rank</th><th>Player</th><th>Country</th><th>Points</th></tr></thead><tbody>${rows.map((row) => "<tr>" + row.map((value) => "<td>" + value + "</td>").join("") + "</tr>").join("")}</tbody></table>`;
export const pages = {
  guide: `<h1>Your first game in Hong Kong</h1>
<h2>Here for a few days?</h2>
<p>Start with <a href="#club/gp">GO PARK Sai Sha</a> for a full-size court without a paid membership. Local guides estimate HK$300 per court per hour off-peak. Create a Playbypoint account in your browser and check the total before paying.</p>
<p>On Ma Wan, go straight to <a href="#club/mw">Noah’s Ark</a>. No paid membership or park ticket is required. You may need a Playbypoint account. If you’re staying on Hong Kong Island, <a href="#club/tp">Taikoo Place</a> is close to the MTR. Check guest access first.</p>
<h2>How many people are coming?</h2>
<p><b>Just you.</b> Look for a social session under Programs. In an Americano you rotate partners. Check the <a href="#ratings">level range</a> and whether the price covers one player.</p>
<p><b>Two people.</b> Join an open game or ask a coach for a shared lesson. A solo practice court is for drills. A standard doubles court measures 20 × 10 metres.</p>
<p><b>Four people.</b> Reserve one court. Check whether the organiser pays for everyone or each player has to accept an invitation and pay separately.</p>
<h2>Before you pay</h2>
<p>Ask the club how many rackets it can rent you, what they cost and whether balls are included. Confirm the cancellation deadline, especially on a rainy day. A covered court can still get wet from the sides.</p>
<h2>On court</h2>
<p>Start behind the service line. Bounce the ball, then hit it at or below waist height into the diagonally opposite service box. You get two attempts. During a rally, the ball can bounce once on your side and then hit the glass. Play it before the second bounce. Your return must reach the other side’s floor before it touches their wall, unless they volley it.</p>
<p>Count 15, 30, 40, game. Ask before starting how the group settles 40–40. With golden point, the next point wins. With advantage, you need two points in a row from deuce.</p><a href="https://padelfip.com/wp-content/uploads/2025/12/FIP_Rules-of-Padel-1.pdf#page=15">Official rules (PDF)</a>`,
  ratings: `<h1>Can a 2.0 play with a 5.0?</h1>
<p>Yes. Book a private friendly together. For a public match, the host or booking platform may limit who can join. For a competition, check the entry rules first.</p>
<h2>What does the number tell you?</h2>
<p>Picture a deep shot that bounces towards the back glass. A Playtomic 2.0 might keep a rally going from the baseline but step in too early and get caught by the rebound. A 5.0 will usually read the bounce, choose between a low return and a lob, and move forward with their partner. These are examples. One shot won’t establish your level.</p>
<p>For a friendly with a wide gap, put one stronger player on each side. If you’re both learning, try a beginner social before entering a competitive match.</p>
<h2>Getting your first number</h2>
<p><b>Playbypoint.</b> If the club uses NPRP, fill in the skill questionnaire for your profile. Base it on what you can repeat in a match. This is a self-assessment. A win won’t automatically add points to that self-rating. A club may run a separate assessment for its socials.</p>
<p><b>Playtomic.</b> Choose padel and answer the experience and skill questions before joining your first match. Review the estimate before closing the screen. You can adjust the initial padel figure by up to half a point either way at this step.</p>
<h2>Why did my level change?</h2>
<p>On Playtomic, play a competitive match and enter the agreed score. A casual game leaves your level alone. Suppose you and your partner are both 2.0. Beating two 2.8s convincingly will usually move you up more than scraping past two 1.8s. Losing to the 1.8s can cost you more than losing to the 2.8s.</p>
<p>The system considers the score, your partner, the opposition and how much match history each player has. Your first few results can move you quickly. With more results the estimate settles, so two partners can see different changes after the same game.</p>
<h2>The listing says 4.5–5.5. I’m a 2.0.</h2>
<p>In a Playtomic open match, choose <b>Request a spot</b> if available. Everyone already in the game must agree. Wait for approval, then pay to secure the place. If this is a club event on another app, ask the organiser which scale they use. A 2.0 doesn’t automatically transfer between systems.</p>
<div class="links"><a href="https://help.playbypoint.com/en/articles/11025215-understanding-nprp-national-padel-rating-program-self-rated-padel-skill-level">Playbypoint NPRP</a><a href="https://playerhelp.playtomic.com/hc/en-gb/articles/43310980754193-How-the-Playtomic-level-system-works">Playtomic levels</a><a href="https://playerhelp.playtomic.com/hc/en-gb/articles/19832027031569-How-to-request-a-spot-in-a-open-match">Joining outside your level</a><a href="https://playerhelp.playtomic.com/hc/en-gb/articles/19831974052625-Casual-vs-competitive-open-matches">Match types</a></div>`,
  events: `<h1>Competitions in Asia</h1><p>Selected 2027 tournaments from the International Padel Federation (FIP). Open an event for its entry list, deadlines and draws. The dates cover tournament weeks. Check the order of play before booking travel.</p>
<h2>2027 calendar</h2>
<a class="event" href="https://www.padelfip.com/events/fip-silver-dubai-2027/"><span>1–7 Feb</span>FIP Silver Dubai<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-promises-one-hong-kong-2027/"><span>8–14 Mar</span>FIP Promises One Hong Kong<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-beyond-b3-hong-kong-i/"><span>22–28 Mar</span>FIP Beyond B3 Hong Kong I<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-beyond-b3-indonesia-2027/"><span>12–18 Apr</span>FIP Beyond B3 Indonesia<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-silver-indonesia-2027/"><span>14–20 Jun</span>FIP Silver Indonesia<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-beyond-b3-hong-kong-2027/"><span>8–14 Nov</span>FIP Beyond B3 Hong Kong<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-bronze-phuket-2027/"><span>8–14 Nov</span>FIP Bronze Phuket<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/dubai-p1-2027/"><span>8–14 Nov</span>Dubai P1<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-bronze-hong-kong-2027/"><span>15–21 Nov</span>FIP Bronze Hong Kong<b aria-hidden="true">↗</b></a>
<a class="event" href="https://www.padelfip.com/events/fip-silver-bangkok-2027/"><span>15–21 Nov</span>FIP Silver Bangkok<b aria-hidden="true">↗</b></a>
<p>The Indonesian host cities are still to be confirmed. Promises is for juniors. For Beyond events, check the age category on the entry form. Bronze and Silver refer to tournament tiers, separate from club levels.</p>
<h2>Looking for a local game?</h2><p>Check the <a href="https://padelplus.com.hk/en/locations/hong-kong/">PADEL+ Series and League</a> in Sai Kung, or look for an Americano under <a href="https://mawansports.playbypoint.com/">Ma Wan Sports programmes</a>. Ask about entry as a single player before finding a partner.</p>`,
  history: `<h1>The garden that couldn’t fit a tennis court</h1>
<p>Enrique Corcuera wanted to play tennis at home in Acapulco, Mexico. His garden was too small. The court he squeezed in became the blueprint for padel.</p>
<h2>1969 · Acapulco</h2><p>Corcuera built a 20-by-10-metre court at Las Brisas with three-metre walls and a net down the middle. His wife Viviana wrote the first rules and gave them to him for his birthday.</p>
<h2>1970s · Marbella to Argentina</h2><p>After playing at Corcuera’s home, Alfonso de Hohenlohe built courts at the Marbella Club in Spain. Julio Menditeguy, an Argentine who played at the club, brought the game to Argentina. Courts followed at Club Tortugas and Mar del Plata.</p>
<h2>1991–92 · An international sport</h2><p>Argentina, Spain and Uruguay founded the FIP in Madrid in 1991. Madrid and Seville hosted the first world championships the following year.</p>
<h2>1994 · Houston</h2><p>Teams from Mexico, Canada and the United States met at the Houstonian Hotel in Texas for a three-nation tournament. Padel had made its way north from Mexico.</p>
<h2>1997 · One rulebook</h2><p>Spain and Argentina agreed on common rules in Barcelona. They also settled the spelling. Argentina had used “paddle”. Both now used “padel”.</p>
<h2>2022–23 · Sweden’s building boom</h2><p>Swedish operators built more halls than players could fill. In September 2023, public broadcaster SVT reported that 113 halls had gone bankrupt since the first half of 2022. It was a striking reversal in one of Europe’s fastest growing markets.</p>
<h2>2026 · A shorter deuce</h2><p>Premier Padel introduced Star Point. If the score returns to deuce after two advantages, the next point at deuce decides it. The two advantages can go to different pairs. Social groups can still agree to play traditional advantage.</p><p>By October the federation estimated more than 40 million people played worldwide. In Hong Kong, Taikoo Place added six courts that autumn.</p>
<div class="links"><a href="https://www.padelfip.com/history/">FIP history</a><a href="https://padelusa.org/history/">USA Padel</a><a href="https://www.svt.se/nyheter/inrikes/man-kan-inte-bygga-en-idrott-pa-medelalders-man?mobilmeny=1">SVT</a><a href="https://www.padelfip.com/wp-content/uploads/2025/12/18-december_Star-Point_ENG.pdf#page=1">Star Point</a><a href="https://www.padelfip.com/2026/10/fip-world-padel-report-2026-is-online-more-than-40-million-players-courts-up-by-20-and-a-new-study-on-economic-impact-e8-6-billion-in-gdp/">World Padel Report</a><a href="https://www.swireproperties.com/en/media/press-releases/2026/20260930_padel/">Swire</a></div>`,
  pros: `<h1>Who’s number one?</h1><p>Juan Lebrón and Leo Augsburger beat Arturo Coello and Agustín Tapia in the 2026 Premier Padel Finals. Coello and Tapia still ended the season joint first. The final decided one title. The rankings count a year of results.</p>
<h2>Men · 28 December 2026</h2>
${table([
  [1, "Arturo Coello", "Spain", "19,720"],
  [1, "Agustín Tapia", "Argentina", "19,720"],
  [3, "Ale Galán", "Spain", "12,580"],
  [3, "Fede Chingotto", "Argentina", "12,580"],
  [5, "Juan Lebrón", "Spain", "9,430"],
  [5, "Leo Augsburger", "Argentina", "9,430"],
])}
<h2>Women · 28 December 2026</h2>
${table([
  [1, "Gemma Triay", "Spain", "14,830"],
  [2, "Delfi Brea", "Argentina", "14,740"],
  [3, "Bea González", "Spain", "14,080"],
  [3, "Paula Josemaría", "Spain", "14,080"],
  [5, "Andrea Ustero", "Spain", "12,590"],
  [5, "Ari Sánchez", "Spain", "12,590"],
])}
<p><a href="https://www.padelfip.com/fip-rankings/">See the latest FIP rankings</a></p>
<h2>Are points yours or your partner’s?</h2><p>Each player has their own ranking. In 2026 the FIP counted each player’s best 22 eligible results over 52 weeks. A strong result can drop out a year later, so you can fall even during a week off. The separate Race counts the season from January.</p>
<p>For seeding, add the partners’ points. Triay and Brea have 29,570 between them in this snapshot. If they split, each takes her individual total to her next partnership. This resembles the individual doubles ranking in ATP tennis. Badminton’s BWF ranks doubles combinations and has special rules for new pairs.</p>
<h2>Do partners need the same passport?</h2><p>No. On tour, Spain’s Coello can partner Argentina’s Tapia. At a national team championship they represent different countries. For a local tournament, check eligibility with the organiser before entering.</p>
<div class="links"><a href="https://www.padelfip.com/es/fip-rankings/">FIP standings</a><a href="https://www.padelfip.com/2026/12/lebron-augsburger-pull-off-a-stunning-upset-against-the-world-number-ones-juan-and-leo-crowned-champions-alongside-josemaria-and-gonzalez/">Barcelona Finals</a><a href="https://www.padelfip.com/ranking-system-points-breakdown/">Ranking rules</a><a href="https://www.padelfip.com/wp-content/uploads/2023/08/6-TECHNICAL-RULES-BOOK-INTERNATIONAL-TOURNAMENTS-FIP-TOUR-2023.pdf#page=22">Seeding</a><a href="https://www.atptour.com/rankings/rankings-faq.aspx">ATP</a><a href="https://system.bwfbadminton.com/documents/folder_1_81/Statutes/CHAPTER-5---TECHNICAL-REGULATIONS/Section%205.3.3.4%20-%20Explanation%20of%20Adjusted%20and%20Notional%20Ranking%20-2.pdf#page=1">BWF</a></div>`,
  sources: `<h1>Sources & credits</h1><p>We checked these listings on 29 December 2026. Each venue links to the club, its booking service and supporting sources. Prices are starting rates in Hong Kong dollars per court per hour. Sai Kung’s 90-minute rate is converted to an hourly equivalent. Membership, equipment and guest fees may cost extra.</p><p>We mark a court full-size when the operator describes it as professional or competition standard. Where the operator gives no dimensions, ask before booking if you need exactly 20 × 10 metres.</p><p>The harbour is illustrated. Venue photos come from Courts by The Ground and UNIPADEL. Each venue links to its source.</p><p>Saved courts stay in this browser. Bookings and payments take place on the clubs’ websites.</p><p><a href="assets/dm-license.txt">DM Sans licence</a> · <a href="assets/lucide-license.txt">Lucide licence</a></p>`,
};
