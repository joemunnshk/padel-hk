import test from "node:test";
import assert from "node:assert/strict";
globalThis.location = { search: "" };
const { calendarRows } = await import("../events.js");
const rows = (at) =>
  calendarRows(Date.parse(at + "+08:00")).match(/<tr .*?<\/tr>/gs);
const file = (row) => decodeURIComponent(row.match(/charset=utf-8,([^"]+)/)[1]);

test("HKCPA and local club events appear alongside FIP dates with matching calendar links", () => {
  const all = rows("2026-12-31T12:00");
  assert.equal(all.length, 50);
  assert.equal(
    all.filter((r) => r.includes("mawansports.playbypoint.com")).length,
    23,
  );
  assert.equal(
    all.filter((r) => r.includes("goparksports.playbypoint.com")).length,
    6,
  );
  assert.match(
    file(all[0]),
    /DTSTART:20270103T070000Z\r\nDTEND:20270103T100000Z/,
  );
  assert.match(
    file(all[2]),
    /DTSTART;VALUE=DATE:20270112\r\nDTEND;VALUE=DATE:20270118/,
  );
  assert.match(
    file(all[2]),
    /URL:https:\/\/www.hkcpadelassociation.com\/tournament\/12198/,
  );
  assert.match(file(all[2]), /DTSTART:20270105T100000Z/);
  assert.match(
    file(all.find((r) => r.includes("goparksports.playbypoint.com"))),
    /LOCATION:GO PARK Sai Sha/,
  );
  assert.match(
    file(all.find((r) => r.includes("fip-silver-dubai-2027"))),
    /URL:https:\/\/www.padelfip.com\/events\/fip-silver-dubai-2027/,
  );
});
test("Hong Kong registration windows use the listed local cutoffs", () => {
  assert.match(rows("2027-01-03T15:00")[0], /data-status="Closed"/);
  assert.match(rows("2027-01-05T17:59")[2], /data-status="Open now"/);
  assert.match(rows("2027-01-05T18:00")[2], /data-status="Closed"/);
  const feb = (at) => rows(at).find((r) => r.includes("2027-02-27.ics"));
  assert.match(feb("2027-01-28T07:59"), /data-status="Pending"/);
  assert.match(feb("2027-01-28T08:00"), /data-status="Open now"/);
});

test("PPA dates include a cross-month calendar entry and a registration link", () => {
  const tour = rows("2026-12-31T12:00").filter((r) => r.includes("PPA Asia"));
  assert.equal(tour.length, 6);
  for (const row of tour.slice(0, 3)) {
    assert.match(row, /data-status="Open now"/);
    assert.match(row, /https:\/\/pickleballtournaments.com\/tournaments/);
  }
  for (const row of tour.slice(3)) assert.match(row, /data-status="Pending"/);
  assert.match(file(tour[0]), /DTSTART:20270105T050000Z/);
  assert.match(file(tour[1]), /DTSTART:20270120T155500Z/);
  assert.match(file(tour[2]), /DTSTART:20270124T140000Z/);
  assert.match(
    file(tour.at(-1)),
    /DTSTART;VALUE=DATE:20270331\r\nDTEND;VALUE=DATE:20270405/,
  );
});
test("PPA entry windows change at the published local cutoff", () => {
  const bangkok = (at) => rows(at).find((r) => r.includes("bangkok-open-2027"));
  assert.match(bangkok("2026-12-08T12:59"), /data-status="Pending"/);
  assert.match(bangkok("2027-01-05T12:59"), /data-status="Open now"/);
  assert.match(bangkok("2027-01-05T13:00"), /data-status="Closed"/);
});

test("Local pickleball dates use HK time without inventing a registration hour", () => {
  const youth = (at) => rows(at).find((r) => r.includes("yau-tsim-mong"));
  assert.match(youth("2027-01-03T23:59"), /data-status="Open now"/);
  assert.match(youth("2027-01-04T00:00"), /data-status="Check entry"/);
  assert.match(youth("2027-01-05T00:00"), /data-status="Closed"/);
  assert.match(file(youth("2027-01-01T10:00")), /DTSTART:20270124T003000Z/);
  assert.equal(
    rows("2026-12-31T12:00").filter(
      (r) =>
        r.includes("singapore-novice") && r.includes('data-status="Closed"'),
    ).length,
    2,
  );
});
