import { label, districtName } from "./sports.js";
import { tr } from "./data.js";
import { nearestStop } from "./finder.js";
import { stations } from "./rail-data.js";

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

export function venuePicker(form, list, initial, saved, padel = false) {
  const title = label("Venue", "場地", "场地", "施設", "Club");
  const hint = label(
    "Search name, area or MTR",
    "搜尋名稱、地區或港鐵站",
    "搜索名称、地区或港铁站",
    "施設名・地域・MTR駅",
    "Buscar club, zona o MTR",
  );
  const all = label(
    "Compare all venues",
    "比較所有場地",
    "比较所有场地",
    "全施設を比較",
    "Comparar todos los clubes",
  );
  const rows = list
    .map((c) => {
      const stop = nearestStop(c);
      const area = tr(c.area);
      const keywords = normalize(
        [
          c.name,
          c.area,
          area,
          c.district,
          districtName(c.district),
          c.address,
          c.aliases,
          stop?.km <= 2 ? "MTR " + stations[stop.station].join(" ") : "",
        ].join(" "),
      );
      return {
        id: c.id,
        title: c.name,
        area,
        keywords,
        saved: saved.has(c.id),
      };
    })
    .sort(
      (a, b) =>
        Number(b.saved) - Number(a.saved) || a.title.localeCompare(b.title),
    );
  if (padel) rows.unshift({ id: "", title: all, keywords: "" });
  const field = padel ? "padelPlace" : "place";
  form.insertAdjacentHTML(
    "afterbegin",
    `<div class="wide venuePicker"><input type="hidden" name="${field}"><details><summary><span>${title}</span><strong></strong></summary><input type="search" aria-label="${hint}" placeholder="${hint}" autocomplete="off"><div class="venueOptions"></div><p role="status" hidden>${label("No venues found. Try another area.", "找不到場地，請試試其他地區。", "找不到场地，请试试其他地区。", "別の地域で検索してください。", "Prueba con otra zona.")}</p></details></div>`,
  );
  const root = form.querySelector(".venuePicker"),
    panel = root.querySelector("details"),
    summary = panel.querySelector("summary"),
    input = root.querySelector("input[type=search]"),
    value = form.elements[field],
    options = root.querySelector(".venueOptions");
  value.value = rows.some((r) => r.id === initial)
    ? initial
    : padel
      ? ""
      : list[0].id;
  const buttons = rows.map((r) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = (r.saved ? "♥ " : "") + r.title;
    if (r.area) {
      const area = document.createElement("span");
      area.textContent = r.area;
      button.append(area);
    }
    button.onclick = () => {
      value.value = r.id;
      input.value = "";
      refresh();
      panel.open = false;
      summary.focus({ preventScroll: true });
      value.dispatchEvent(new Event("change", { bubbles: true }));
    };
    options.append(button);
    return button;
  });
  function refresh() {
    const terms = input.value
      .trim()
      .split(/\s+/)
      .map(normalize)
      .filter(Boolean);
    let count = 0;
    rows.forEach((r, i) => {
      const selected = r.id === value.value;
      if (selected) summary.querySelector("strong").textContent = r.title;
      buttons[i].setAttribute("aria-pressed", selected);
      buttons[i].hidden = !terms.every((t) => r.keywords.includes(t));
      if (!buttons[i].hidden) count++;
    });
    root.querySelector("p").hidden = count !== 0;
    options.scrollTop = 0;
  }
  input.oninput = (e) => {
    e.stopPropagation();
    refresh();
  };
  input.onchange = (e) => e.stopPropagation();
  input.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === "ArrowDown") {
      e.preventDefault();
      const first = buttons.find((b) => !b.hidden);
      if (e.key === "Enter") first?.click();
      else first?.focus();
    }
  };
  panel.ontoggle = () => {
    if (panel.open) input.focus({ preventScroll: true });
  };
  root.refresh = refresh;
  refresh();
}
