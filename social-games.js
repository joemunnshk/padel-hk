// Dates and booking windows published by each club on Playbypoint, 31 Dec 2026.
// Only listed sessions, not a recurring rule (Ma Wan skips two January Sundays).
function americanos(venue, url, sessions) {
  return sessions.map(([day, opens]) => {
    const start = "2027-" + day;
    return {
      slug: "hong-kong-americano-" + start,
      name: "El Americano",
      venue,
      url,
      start,
      end: start,
      begins: start + "T15:00:00+08:00",
      finishes: start + "T18:00:00+08:00",
      opens: opens ? "2027-" + opens + "T08:00:00+08:00" : null,
    };
  });
}
export const socials = [
  ...americanos(
    "Ma Wan Sports",
    "https://mawansports.playbypoint.com/programs/el-americano-high-bronze-level-copy-8eaed0",
    [
      ["01-03"],
      ["01-10"],
      ["02-07"],
      ["02-14"],
      ["02-21"],
      ["02-28"],
      ["03-07"],
      ["03-14"],
      ["03-21"],
      ["03-28"],
      ["04-04", "01-04"],
      ["04-11", "01-11"],
      ["04-18", "01-18"],
      ["04-25", "01-25"],
      ["05-02", "02-01"],
      ["05-09", "02-08"],
      ["05-16", "02-15"],
      ["05-23", "02-22"],
      ["05-30", "03-01"],
      ["06-06", "03-08"],
      ["06-13", "03-15"],
      ["06-20", "03-22"],
      ["06-27", "03-29"],
    ],
  ),
  ...americanos(
    "GO PARK Sai Sha",
    "https://goparksports.playbypoint.com/programs/el-americano-silver-1-0-to-2-0-",
    [
      ["01-23"],
      ["02-27", "01-28"],
      ["03-27", "02-25"],
      ["04-24", "03-25"],
      ["05-22", "04-22"],
      ["06-26", "05-27"],
    ],
  ),
].sort((a, b) => Date.parse(a.begins) - Date.parse(b.begins));

export const hkDay = (ms) => new Date(ms + 28800000).toISOString().slice(0, 10);
export const hkTime = (iso) =>
  new Date(Date.parse(iso) + 28800000).toISOString().slice(11, 16);
export const padelGames = socials.map((e) => ({
  ...e,
  sport: "padel",
  cover: "outdoor",
  area: e.venue === "Ma Wan Sports" ? "Ma Wan" : "Sai Sha",
  level: "social",
  price: 300,
}));
export function matchesGame(e, f, now) {
  if (f.sport && f.sport !== "both" && f.sport !== e.sport) return false;
  if (["area", "level", "cover"].some((k) => f[k] && f[k] !== e[k]))
    return false;
  if (f.price && !(e.price <= Number(f.price))) return false;
  if (!e.begins) return !(f.period || f.when || f.date);
  if (!(Date.parse(e.begins) > now)) return false;
  const hour = Number(hkTime(e.begins).slice(0, 2));
  if (
    f.period &&
    f.period !== (hour < 12 ? "am" : hour < 18 ? "pm" : "evening")
  )
    return false;
  if (f.date) return e.start === f.date;
  if (!f.when) return true;
  const today = hkDay(now);
  if (f.when === "weekend") {
    const dow = new Date(today).getUTCDay();
    const sat = dow === 0 ? -1 : 6 - dow;
    return [sat, sat + 1].some((n) => hkDay(now + n * 86400000) === e.start);
  }
  return e.start === (f.when === "today" ? today : hkDay(now + 86400000));
}
