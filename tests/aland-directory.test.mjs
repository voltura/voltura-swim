import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";

test("Åland directory matches the new facilities without lending a pool or a closed hot tub", async () => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/.test(specifier)) return next(specifier + ".ts", context);
      return next(specifier, context);
    },
  });
  const previous = globalThis.location;
  globalThis.location = { pathname: "/ax/" };
  try {
    const { findFacilities, initialFilters } = await import("../src/directory.ts");
    const { refreshNordicCatalogue } = await import("../scripts/prepare-nordic-catalogue.mjs");
    const seed = JSON.parse(await readFile(new URL("../public/pilots/ax/catalog.v1.json", import.meta.url), "utf8"));
    // Start with a successful collection. Several listings gain their first filter answers at runtime.
    const { amenityPages } = await import("../scripts/nordic-amenity-pages.mjs");
    const pages = new Map(seed.facilities.flatMap(f => amenityPages("ax", f)).map(p => [p.url,
      "<title>" + p.title + "</title><h1>" + (p.heading ?? "") + "</h1><main>" +
      [...Object.values(p.proof), ...p.checks ?? []].join(" ") + "</main>"]));
    const collected = await refreshNordicCatalogue(seed, { now: new Date("2026-12-12T22:30Z"),
      download: async url => pages.get(url), report: () => {} });
    const { facilities } = await refreshNordicCatalogue(collected, { now: new Date("2026-12-12T23:00Z"),
      download: async () => { throw Error("offline"); }, report: () => {} });
    assert.deepEqual(facilities, collected.facilities);
    assert.equal((await import("../src/availability.ts")).zone, "Europe/Mariehamn");
    const matches = (filters, point) => findFacilities(facilities, { ...initialFilters(), ...filters }, "name",
      point, new Date("2026-12-12T12:00Z"), true).map(row => row.facility.id);
    const amenity = key => matches({ amenities: new Set([key]) });
    const all = facilities.map(f => f.id).sort();
    const publicHalls = ["ax-alands-idrottscenter", "ax-mariebad"];
    const mixed = ["ax-brudhall", "ax-eckero-camping-stugor", "ax-grelsby-strand"];
    const folkhalsan = "ax-folkhalsans-allaktivitetshus";
    const resort = "ax-karingsund-resort";
    const hotel = "ax-havsvidden-poolhus";
    const expected = {
      sauna: all, cafe: all.filter(id=>!["ax-saunax","ax-snacko-canvas-bastuflotte","ax-lappo-gasthamn"].includes(id)), divingTower: [], classes: [...publicHalls, folkhalsan],
      gym: ["ax-alands-idrottscenter", folkhalsan, resort],
      accessible: [...publicHalls, "ax-eckero-camping-stugor"],
      babysim: ["ax-mariebad", folkhalsan], hotTub: [...mixed, hotel, resort],
      relaxArea: [hotel, "ax-hotell-adlon", "ax-hotell-savoy", "ax-mariebad", "ax-eckero-camping-stugor", "ax-saunax", "ax-grona-udden-strandbastu", "ax-snacko-canvas-bastuflotte", "ax-lappo-gasthamn"],
    };
    for (const [key, ids] of Object.entries(expected)) assert.deepEqual(amenity(key).sort(), ids.sort(), key);
    assert.deepEqual(matches({ spa: true }).sort(), [...mixed, "ax-mariebad", hotel].sort());
    assert.deepEqual(matches({ environment: "outdoor" }).sort(), [...mixed, resort, "ax-saunax", "ax-grona-udden-strandbastu", "ax-snacko-canvas-bastuflotte", "ax-lappo-gasthamn"].sort());
    assert.deepEqual(matches({ environment: "indoor" }).sort(), all.filter(id => id !== resort));
    assert.deepEqual(matches({ booking: "hideBookingOnly" }).sort(), [...publicHalls,"ax-lappo-gasthamn"].sort());
    assert.deepEqual(matches({ booking: "bookingRequired" }).sort(), all.filter(id => !publicHalls.includes(id)));
    assert.deepEqual(matches({ access: "withoutMembership" }).sort(), all);
    assert.deepEqual(matches({ access: "memberSwimming" }), []);
    assert.deepEqual(matches({ county: "21" }).sort(), all);
    for (const facility of facilities) {
      const { id, municipalityCode, operator, sections: [section] } = facility;
      assert.ok(matches({ operator, municipality: municipalityCode, query: facility.name }).includes(id), id);
      for (const radius of [10, 25, 50, 100]) assert.ok(matches({ radius }, section.location).includes(id));
    }
    for (const temperature of [27, 28, 29, 30]) {
      assert.deepEqual(matches({ temperature }).sort(), ["ax-alands-idrottscenter", folkhalsan]);
    }
    // A fresh Saturday afternoon fixture. Booking-only venues cannot become walk-in matches.
    for (const f of facilities) {
      const section = f.sections[0];
      if (!section.hours.length) continue;
      for (const source of [section.sources.hours, ...section.hours.map(h => h.source)]) {
        source.checkedAt = "2026-12-12T11:55:00Z";
      }
    }
    for (const open of [true, 60, 90, 120]) assert.deepEqual(matches({ open }).sort(), publicHalls);
    assert.ok(!amenity("hotTub").includes("ax-mariebad"));
    assert.ok(amenity("accessible").includes("ax-eckero-camping-stugor"));
    assert.deepEqual(matches({ length: 25 }).sort(), ["ax-alands-idrottscenter", "ax-mariebad"]);
    assert.deepEqual(matches({ length: 50 }), []);
    assert.deepEqual(matches({ temperature: 32 }), ["ax-alands-idrottscenter"]);
  } finally {
    if (previous === undefined) delete globalThis.location;
    else globalThis.location = previous;
    hooks.deregister();
  }
});
