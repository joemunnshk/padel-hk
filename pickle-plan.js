import { origins, name, mapOrigin } from "./transit.js";
import { label as l, directionsFor } from "./sports.js";
import { t } from "./data.js";
import { defaults, parsePlan } from "./group.js";
import { isPast } from "./visitor.js";

export function pickleCost(price, plan, extras = 0) {
  if (price == null || price === "") return null;
  const total =
    (Number(price) * plan.courts * plan.duration) / 60 + Number(extras);
  return { total, each: Math.ceil((total * 100) / plan.players) / 100 };
}

export function picklePlan(dialog, list, id, slot) {
  const form = dialog.querySelector("#plan");
  const fields = form.elements;
  let stored = {};
  try {
    stored = JSON.parse(localStorage.picklePlan) || {};
  } catch {}
  const p =
    parsePlan(
      new URLSearchParams({
        ...stored,
        date:
          stored.date < defaults().date
            ? defaults().date
            : stored.date || defaults().date,
      }),
    ) || defaults();
  for (const key of ["date", "time", "duration", "players", "courts"])
    fields[key].value = slot?.[key] ?? p[key];
  const info = form.querySelector("details");
  const courts = fields.courts.parentElement;
  info.before(courts);
  form.querySelectorAll("details").forEach((n) => n.remove());
  const submit = form.querySelector(".primary");
  submit.textContent = l(
    "Save & share plan",
    "儲存及分享計劃",
    "保存和分享计划",
    "保存して共有",
    "Guardar y compartir",
  );
  const area = l("Venue", "場地", "场地", "施設", "Club");
  const rate = l(
    "HK$ per court per hour",
    "每場每小時港幣",
    "每场每小时港币",
    "1面1時間 HK$",
    "HK$ por pista y hora",
  );
  const extras = l(
    "Extras for the group (HK$)",
    "全組額外費用（港幣）",
    "全组额外费用（港币）",
    "グループ追加料金 (HK$)",
    "Extras del grupo (HK$)",
  );
  form.insertAdjacentHTML(
    "afterbegin",
    `<label class="wide">${area}<select name="place">${list.map((c) => `<option value="${c.id}">${c.name} · ${c.area}</option>`).join("")}</select></label>`,
  );
  submit.insertAdjacentHTML(
    "beforebegin",
    `<label>${rate}<input type="number" min="0" step=".01" name="fee" placeholder="${t("Check rate", "查詢價格")}"></label><label>${extras}<input name="extras" type="number" min="0" step=".01" value="0"></label><output aria-live="polite"></output><div class="wide" id="pbLinks"></div>`,
  );
  submit.insertAdjacentHTML(
    "beforebegin",
    `<details class="wide"><summary>${l("Travel from", "出發地點", "出发地点", "出発地", "Salida desde")}</summary><select name="start" aria-label="${t("Directions", "路線")}"><option value="">${l("Current location", "目前位置", "当前位置", "現在地", "Ubicación actual")}</option>${Object.keys(
      origins,
    )
      .sort((a, b) => name(a).localeCompare(name(b)))
      .map((k) => `<option value="${k}">${name(k)}</option>`)
      .join("")}</select></details>`,
  );
  if (Object.hasOwn(origins, stored.start)) fields.start.value = stored.start;
  submit.insertAdjacentHTML(
    "afterend",
    '<div class="wide links" id="invitePB" hidden></div>',
  );
  const venue = () => list.find((c) => c.id === fields.place.value);
  fields.place.value = id || stored.place;
  if (!venue()) fields.place.selectedIndex = 0;
  const invite = form.querySelector("#invitePB");
  const choose = () => {
    const c = venue();
    fields.fee.value = c.pickle.price ?? "";
    form.querySelector("#pbLinks").innerHTML =
      `<a href="${c.pickle.url}">${c.pickle.action || l("Check & book ↗", "查詢及訂場 ↗", "查询和预订 ↗", "確認・予約 ↗", "Ver y reservar ↗")}</a> · <a href="${directionsFor(c) + (fields.start.value ? "&origin=" + encodeURIComponent(mapOrigin(fields.start.value)) + "&travelmode=transit" : "")}">${t("Directions", "路線")} ↗</a>`;
  };
  choose();
  if (stored.place === venue().id) {
    fields.fee.value = stored.fee ?? fields.fee.value;
    fields.extras.value = stored.extras || 0;
  }
  const quote = () => {
    const data = Object.fromEntries(new FormData(form));
    const cost = pickleCost(data.fee, data, data.extras);
    return cost
      ? `HK$${cost.total.toFixed(2)} · HK$${cost.each.toFixed(2)} ${l("each", "每人", "每人", "一人", "por persona")}`
      : t("Check rate", "查詢價格");
  };
  function update() {
    invite.hidden = true;
    const count = venue().pickle.count;
    form.querySelector("output").textContent =
      l("Estimate", "估算", "估算", "目安", "Estimación") +
      " · " +
      quote() +
      (count && +fields.courts.value > count
        ? " · " +
          l(
            "Only " + count + " courts listed",
            "只有 " + count + " 個場",
            "只有 " + count + " 个场",
            count + " 面のみ",
            "Solo " + count + " pistas",
          )
        : "");
  }
  fields.start.onchange = () => {
    const old = fields.fee.value;
    choose();
    fields.fee.value = old;
  };
  fields.place.onchange = () => {
    choose();
    update();
  };
  form.oninput = update;
  form.onchange = update;
  form.onclick = (e) => {
    if (e.target.closest(".quick")) update();
  };
  update();
  if (isPast({ date: fields.date.value, time: fields.time.value }))
    form.querySelector("#weekend").click();
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form)),
      c = venue();
    if (!parsePlan(new URLSearchParams(data)) || isPast(data)) {
      fields.time.oninput();
      return;
    }
    try {
      localStorage.picklePlan = JSON.stringify(data);
    } catch {}
    const message = `${l("Proposed game", "建議場次", "建议场次", "ゲーム候補", "Partido propuesto")} · Pickleball · ${c.name} · ${data.date} ${data.time} HKT · ${data.duration} min · ${data.players} ${t("players", "人")} · ${data.courts} ${t("Courts", "球場")} · ${quote()}\n${directionsFor(c)}`;
    const start =
      data.date.replaceAll("-", "") + "T" + data.time.replace(":", "") + "00";
    const end = new Date(
      Date.parse(data.date + "T" + data.time + "Z") + 60000 * data.duration,
    )
      .toISOString()
      .slice(0, 19)
      .replace(/[-:]/g, "");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Rally852//EN",
      "BEGIN:VEVENT",
      "UID:" + c.id + start + "@playpadelhk.com",
      "DTSTAMP:" +
        new Date().toISOString().slice(0, 19).replace(/[-:]/g, "") +
        "Z",
      "DTSTART;TZID=Asia/Hong_Kong:" + start,
      "DTEND;TZID=Asia/Hong_Kong:" + end,
      "SUMMARY:Pickleball · " + c.name,
      "URL:" + c.pickle.url,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    invite.hidden = false;
    invite.innerHTML = `<p>${l("Plan only. Confirm availability with the venue.", "計劃不等於訂場，請向場地確認。", "计划不等于订场，请向场地确认。", "予約は施設でご確認ください。", "Confirma la reserva con el club.")}</p><a href="https://wa.me/?text=${encodeURIComponent(message)}">WhatsApp ↗</a><a download="pickleball.ics" href="data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}">${t("+ Calendar", "加入日曆")}</a>`;
    invite.scrollIntoView({ block: "nearest" });
  };
}
