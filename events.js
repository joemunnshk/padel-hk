import { t, zh } from "./data.js";
const events = [
  {
    slug: "fip-silver-dubai-2027",
    name: "FIP Silver Dubai",
    start: "2027-02-01",
    end: "2027-02-07",
    closes: "2027-01-22T17:00:00+01:00",
  },
  {
    slug: "fip-promises-one-hong-kong-2027",
    name: "FIP Promises One Hong Kong",
    start: "2027-03-08",
    end: "2027-03-14",
    closes: null,
  },
  {
    slug: "fip-beyond-b3-hong-kong-i",
    name: "FIP Beyond B3 Hong Kong I",
    start: "2027-03-22",
    end: "2027-03-28",
    closes: null,
  },
  {
    slug: "fip-beyond-b3-indonesia-2027",
    name: "FIP Beyond B3 Indonesia",
    start: "2027-04-12",
    end: "2027-04-18",
    closes: null,
  },
  {
    slug: "fip-silver-indonesia-2027",
    name: "FIP Silver Indonesia",
    start: "2027-06-14",
    end: "2027-06-20",
    closes: null,
  },
  {
    slug: "fip-beyond-b3-hong-kong-2027",
    name: "FIP Beyond B3 Hong Kong",
    start: "2027-11-08",
    end: "2027-11-14",
    closes: null,
  },
  {
    slug: "fip-bronze-phuket-2027",
    name: "FIP Bronze Phuket",
    start: "2027-11-08",
    end: "2027-11-14",
    closes: null,
  },
  {
    slug: "dubai-p1-2027",
    name: "Dubai P1",
    start: "2027-11-08",
    end: "2027-11-14",
    closes: null,
  },
  {
    slug: "fip-bronze-hong-kong-2027",
    name: "FIP Bronze Hong Kong",
    start: "2027-11-15",
    end: "2027-11-21",
    closes: null,
  },
  {
    slug: "fip-silver-bangkok-2027",
    name: "FIP Silver Bangkok",
    start: "2027-11-15",
    end: "2027-11-21",
    closes: null,
  },
];
const format = new Intl.DateTimeFormat(zh ? "zh-HK" : "en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Hong_Kong",
});
function row(event, now) {
  const deadline = event.closes ? Date.parse(event.closes) : null;
  const isClosed =
    now >= (deadline ?? Date.parse(event.start + "T00:00:00+08:00"));
  const status = isClosed
    ? t("Closed", "已截止")
    : deadline
      ? t("Open now", "接受報名")
      : t("Pending", "尚未開放");
  const dates = format.formatRange(new Date(event.start), new Date(event.end));
  const cutoff =
    deadline && !isClosed
      ? new Intl.DateTimeFormat(zh ? "zh-HK" : "en-GB", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
          timeZone: "Asia/Hong_Kong",
        }).format(deadline)
      : "";
  return `<tr><td>${dates}</td><td><a class="event" href="https://www.padelfip.com/events/${event.slug}/">${event.name} <span aria-hidden="true">↗</span></a></td><td class="${cutoff ? "open" : ""}">${status}${cutoff ? `<small>${t("Closes ", "截止 ")}${cutoff} HKT</small>` : ""}</td></tr>`;
}
export function calendar(now = Date.now()) {
  return `<h2>${t("2027 calendar", "2027 年賽程")}</h2>
<p class="caption">${t("Checked against FIP on 29 Dec 2026. Pending means entries had yet to open. Follow the tournament link for the latest status.", "2026年12月29日核對。「尚未開放」表示核對時仍未開始報名。最新情況請按賽事連結查看。")}</p>
<table class="schedule"><thead><tr><th>${t("Dates", "日期")}</th><th>${t("Tournament", "賽事")}</th><th>${t("Registration", "報名狀態")}</th></tr></thead><tbody>${events.map((e) => row(e, now)).join("")}</tbody></table>`;
}
