import { clubs } from "./clubs.js";
import { pages } from "./pages.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog");
const icon = (n) =>
  `<svg aria-hidden="true"><use href="assets/icons.svg#${n}"/></svg>`;
const external = (label, url) =>
  `<a href="${url}" target="_blank" rel="noopener">${label} ${icon("ArrowUpRight")}</a>`;
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.padelHK || "[]"));
} catch {}
let state = {},
  page,
  previous;
const filters = [
  [
    "area",
    "All areas",
    "MapPin",
    [
      "Hong Kong Island",
      "Kowloon",
      "New Territories",
      "Islands",
      ...clubs.map((c) => c.area),
    ],
  ],
  ["type", "Court type", "Sun", ["Indoor", "Outdoor", "Covered"]],
  [
    "access",
    "Membership",
    "Users",
    ["No membership", "Members book", "Check guest access"],
  ],
  [
    "size",
    "Court size",
    "LayoutGrid",
    ["Full-size confirmed", "Solo practice"],
  ],
  ["sort", "Sort by", "ArrowUpDown", ["Lowest hourly rate", "Name A–Z"]],
];
function select([key, title, ico, values]) {
  return `<label class="select">${icon(ico)}<select aria-label="${title}" name="${key}"><option value="">${title}</option>${values.map((v) => `<option ${state[key] === v ? "selected" : ""}>${v}</option>`).join("")}</select>${icon("ChevronDown")}</label>`;
}
const heart = (c) =>
  `<button class="heart" aria-label="Save ${c.name}" data-save="${c.id}" aria-pressed="${saved.has(c.id)}">${icon("Heart")}</button>`;
const rate = (c) => `<b>HK$${c.price}</b> / ${c.minutes ? "90 min" : "hour"}`;
const card = (
  c,
) => `<article><a href="#club/${c.id}"><div class="photo"><img src="assets/${c.id}.webp" alt="" width="920" height="560"><span>${icon(c.type === "Indoor" ? "Warehouse" : c.type === "Outdoor" ? "Sun" : "CloudSun")}${c.type}</span></div>
<div class="copy"><small>${icon("MapPin")}${c.area} · ${c.region}</small><h3>${c.name} ${icon("ArrowUpRight")}</h3><p>${c.size} · ${c.access}</p><div class="cost">From ${rate(c)}</div></div></a>${heart(c)}</article>`;
const normal = (s) => s.toLowerCase().replace(/[’'\s+.-]/g, "");
function render() {
  const { q, area, type, size, access, sort } = state;
  let list = clubs.filter(
    (c) =>
      (page !== "saved" || saved.has(c.id)) &&
      (!area || [c.area, c.region].includes(area)) &&
      (!type || c.type.toLowerCase().includes(type.toLowerCase())) &&
      (!access || c.access === access) &&
      (!size ||
        c.size.includes(size.startsWith("Solo") ? "solo" : "full-size")) &&
      (!q ||
        normal(
          [c.name, c.area, c.region, c.aliases, c.address].join(" "),
        ).includes(normal(q))),
  );
  const hourly = (c) => (c.price * 60) / (c.minutes || 60);
  if (sort)
    list.sort((a, b) =>
      sort.startsWith("Name")
        ? a.name.localeCompare(b.name)
        : hourly(a) - hourly(b),
    );
  $("#count").textContent =
    list.length + " venue" + (list.length === 1 ? "" : "s");
  $("#reset").hidden = !Object.values(state).some(Boolean);
  $("#grid").innerHTML =
    list.map(card).join("") ||
    `<section class="empty">${page === "saved" && !saved.size ? 'Tap the heart on a court to save it on this device. <a href="#courts">Browse courts</a>' : "No venues match. Try a different district or clear the filters."}</section>`;
}
function directory() {
  main.innerHTML = `${page === "saved" ? '<div class="wrap"><h1>Saved courts</h1></div>' : `<section class="hero"><div class="wrap"><h1>Padel courts<br>in Hong Kong</h1><form role="search">${icon("Search")}<input type="search" aria-label="Search by venue or area" placeholder="Search by venue or area"><button aria-label="Show results">${icon("ArrowRight")}</button></form></div></section>`}
 <section class="wrap listing"><div class="tools">${filters.map(select).join("")}</div>
 <div class="results"><h2 id="count" aria-live="polite"></h2><button id="reset">Clear filters</button><a href="#guide">Visiting Hong Kong? ${icon("ArrowRight")}</a></div>
 <div id="grid"></div>
 ${page === "saved" ? "" : `<div class="upcoming"><h2>Opening soon</h2><h3>Padel Land · Sha Tin</h3><p>Six outdoor doubles courts at Belair Gardens, 52 Tai Chung Kiu Road. Playtomic lists the club as coming soon. No opening date yet.</p>${external("Check Playtomic", "https://playtomic.com/clubs/padel-land-hong-kong")}<details><summary>Other listings we’re checking</summary><p>${external("X7 Padel", "https://court-sync.app/en/padel-club/x7-padel-hong-kong")} appears on Shui Mei Road in Yuen Long. We couldn’t confirm current opening hours or bookings. Check with the operator before travelling.</p></details></div>`}</section>`;
  if ($("input")) {
    $("input").value = state.q || "";
    $("input").oninput = (e) => {
      state.q = e.target.value;
      render();
    };
    $("form").onsubmit = (e) => {
      e.preventDefault();
      $("input").blur();
      $(".listing").scrollIntoView();
    };
  }
  document.querySelectorAll("select").forEach(
    (el) =>
      (el.onchange = () => {
        state[el.name] = el.value;
        render();
      }),
  );
  $("#reset").onclick = () => {
    state = {};
    directory();
    $("select").focus();
  };
  render();
}
function detail(c) {
  dialog.innerHTML = `<div class="photo"><img src="assets/${c.id}.webp" alt="">${heart(c)}<button class="close" aria-label="Close details" autofocus>${icon("X")}</button></div><div class="body"><small>${c.area} · ${c.hours}</small><h2 id="venue">${c.name}</h2><p>${c.type} · ${c.size} · ${c.access}</p><h3>Cost for four</h3><p>${c.rate} Split four ways, that starts at <b>HK$${c.price / 4} each</b> for ${c.minutes || 60} minutes, before extras.</p>
 <h3>How to book</h3><p>${c.book}</p><h3>Getting there</h3><p>${c.address}</p><p>${c.travel}</p>
 <h3>At the court</h3><p>${c.extra}</p><h3>Cancellations</h3><p>${c.policy}</p>
 ${c.phone ? `<a href="tel:+852${c.phone}">${icon("Phone")} +852 ${c.phone.slice(0, 4)} ${c.phone.slice(4)}</a>` : ""}
 <div class="links">${c.sources.map((s) => external(...s)).join(" ")}</div></div>
 <div class="actions">${external("Directions", "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(c.address + ", Hong Kong"))}${external(c.id === "db" ? "Club website" : "Book online", c.url)}</div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
  $(".close").onclick = close;
}
function close() {
  if (history.state?.club) history.back();
  else location.replace("#courts");
}
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
dialog.onclick = (e) => {
  if (
    (e.target === dialog &&
      e.target.getBoundingClientRect().left > e.clientX) ||
    (e.target === dialog && e.clientX > dialog.getBoundingClientRect().right)
  )
    close();
};
function menu(open) {
  $("#menu").setAttribute("aria-expanded", open);
  $("#nav").classList.toggle("show", open);
}
$("#menu").onclick = () => menu(!$("#nav").classList.contains("show"));
document.onkeydown = (e) => {
  if (e.key === "Escape") menu(false);
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-save]");
  if (b) {
    let id = b.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    try {
      localStorage.padelHK = JSON.stringify([...saved]);
    } catch {}
    document
      .querySelectorAll('[data-save="' + id + '"]')
      .forEach((el) => el.setAttribute("aria-pressed", saved.has(id)));
    total();
    if (page === "saved" && !dialog.open) render();
  }
  const link = e.target.closest("a");
  if (!link) return;
  menu(false);
  if (link.classList.contains("skip")) {
    e.preventDefault();
    main.focus();
    return;
  }
  if (
    link.hash.startsWith("#club/") &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey
  ) {
    e.preventDefault();
    previous = link;
    history.pushState({ club: true, from: page }, "", link.hash);
    route();
  }
});
function total() {
  $("#total").textContent = saved.size ? " " + saved.size : "";
}
function route() {
  const hash = location.hash.slice(1),
    club = clubs.find((c) => hash === "club/" + c.id);
  let next = club
    ? history.state?.from || "courts"
    : Object.hasOwn(pages, hash) || hash === "saved"
      ? hash
      : "courts";
  if (dialog.open) {
    dialog.close();
    previous?.focus({ preventScroll: true });
  }
  if (next !== page) {
    page = next;
    state = {};
    document
      .querySelectorAll("header a")
      .forEach((a) =>
        a.hash === "#" + page
          ? a.setAttribute("aria-current", "page")
          : a.removeAttribute("aria-current"),
      );
    if (pages[page])
      main.innerHTML = '<div class="reading wrap">' + pages[page] + "</div>";
    else directory();
    window.scrollTo(0, 0);
  } else if (page === "saved" && !club) render();
  document.title =
    (club?.name || $("h1").innerText.replace(/\n/g, " ")) + " | Padel HK";
  if (club) detail(club);
}
window.onhashchange = route;
total();
route();
