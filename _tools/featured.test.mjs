import test from "node:test";
import assert from "node:assert/strict";
globalThis.location = { search: "" };
const { setLocale } = await import("../data.js");
const { featuredTournament } = await import("../featured.js");

test("the Ma Wan feature switches at the Hong Kong entry deadline and disappears at the final cutoff", () => {
  const deadline = Date.parse("2027-01-05T10:00:00Z");
  const end = Date.parse("2027-01-17T11:00:00Z");
  for (const lang of ["en", "zh", "zh-CN", "ja", "es"]) {
    setLocale(lang);
    const promo = featuredTournament(false, deadline - 1);
    assert.match(promo, /hkcpadelassociation.com\/tournament\/12198/);
    assert.match(promo, /400/);
    assert.match(promo, /HKCPA/);
    assert.doesNotMatch(promo, /undefined/);
    const closed = featuredTournament(false, deadline);
    assert.doesNotMatch(closed, /400|openEligibility/);
    assert.match(closed, /tournament\/12198/);
    assert.match(featuredTournament(true, end - 1), /href="#events"/);
    assert.equal(featuredTournament(false, end), "");
    assert.equal(featuredTournament(true, end), "");
  }
});
