import { label, sportNames, padelPrice, directionsFor } from "./sports.js";
import { t } from "./data.js";
let map,
  version = 0;
export function clearMap() {
  version++;
  map?.remove();
  map = null;
}
export async function showMap(list, sport) {
  clearMap();
  const target = document.getElementById("courtMap");
  if (!target) return;
  target.hidden = !list.length;
  if (!list.length) return;
  const current = version;
  try {
    if (!document.getElementById("leafletStyle")) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.id = "leafletStyle";
      css.href = "assets/leaflet/leaflet.css";
      document.head.append(css);
    }
    await import("./assets/leaflet/leaflet.js");
    if (current !== version || !target.isConnected) return;
    const L = window.L;
    target.replaceChildren();
    map = L.map(target, { scrollWheelZoom: false, maxZoom: 18 });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const names = sportNames();
    for (const c of list) {
      const padel = sport === "padel" || (sport === "both" && c.padel);
      const pickle = sport === "pickleball" || (sport === "both" && c.pickle);
      const key = padel && pickle ? "both" : padel ? "padel" : "pickleball";
      const text = key === "both" ? "P + PB" : padel ? "P" : "PB";
      const title =
        c.name +
        " · " +
        (key === "both" ? names.padel + " + " + names.pickleball : names[key]);
      const fee = (n) =>
        n ? t("From ", "由 ") + "HK$" + n : t("Check rate", "查詢價格");
      const marker = L.marker(c.coords, {
        title,
        alt: title,
        icon: L.divIcon({
          className: "pin pin-" + key,
          html: text,
          iconSize: [key === "both" ? 58 : 40, 38],
        }),
      }).addTo(map);
      marker.bindPopup(
        `<strong>${title}</strong><br>${padel ? `<a href="#club/${c.id}">${names.padel} · ${fee(padelPrice(c))} →</a><br>` : ""}${pickle ? `<a href="${c.pickle.url}">${names.pickleball} · ${fee(c.pickle.price)} ↗</a><br>` : ""}<a href="${directionsFor(c)}">${t("Directions", "路線")} ↗</a>`,
      );
    }
    map.fitBounds(
      list.map((c) => c.coords),
      { padding: [38, 38], maxZoom: 15 },
    );
  } catch {
    if (current === version)
      target.textContent = label(
        "Map unavailable. Use the venue links below.",
        "地圖未能載入，請使用下方連結。",
        "地图无法加载，请使用下方链接。",
        "地図を表示できません。下のリンクをご利用ください。",
        "Mapa no disponible. Usa los enlaces de abajo.",
      );
  }
}
