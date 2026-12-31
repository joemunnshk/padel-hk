import test from "node:test";
import assert from "node:assert/strict";
globalThis.location = { search: "" };
const { calendarRows } = await import("../events.js");
const rows = (at) =>
  calendarRows(Date.parse(at + "+08:00")).match(/<tr .*?<\/tr>/g);
const file = (row) => decodeURIComponent(row.match(/charset=utf-8,([^"]+)/)[1]);

test("HKCPA and local club events appear alongside FIP dates with matching calendar links", () => {
  const all = rows("2026-12-31T12:00");
  assert.equal(all.length, 40);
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
  assert.match(file(all[3]), /LOCATION:GO PARK Sai Sha/);
  assert.match(
    file(all[4]),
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
