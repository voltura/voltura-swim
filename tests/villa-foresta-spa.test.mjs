import assert from "node:assert/strict";
import test from "node:test";
import { availability } from "../src/availability.ts";
import {
  collectVillaForestaSpa, parseVillaForestaSpaSessions, villaForestaSpaCanonical as retail,
  villaForestaSpaFaq as faqUrl, villaForestaSpaProduct as productUrl,
} from "../scripts/villa-foresta-spa.mjs";

const canonical = url => '<link rel="canonical" href="' + url + '">';
const channel = new URL(productUrl).search;
const faq = canonical(faqUrl) + '<main><div class="faq-item"><button>Kan jag boka spaentré utan att bo på hotellet?</button>' +
  '<div class="faq-inner"><p>Självklart, utöver våra hotellpaket med spa, erbjuder vi även dagspa. Njut av tre timmar med tillgång till hela spaupplevelsen. ' +
  '<a href="https://boka.villaforesta.se/extras' + channel + '">Boka dagspa</a></p></div></div></main>';
const id = retail.split("/").at(-1);
const config = {
  addOnPackageId: id, name: "Spaentré ", isDynamic: true,
  description: "Tre timmar av värme, vatten och stillhet väntar i Acqua di Foresta.",
  connectedAddOns: [
    { addOnId: "9d991cc6-c765-49c3-9c66-3ae67544ad94", addOnType: "Spa", name: "Dagspa 13.00-16.00", description: "Mån-Tors 13.00-16.00", basePrices: [0] },
    { addOnId: "aa6ce894-3df8-4b56-944b-b463d4c08613", addOnType: "Spa", name: "Dagspa 12.00-15.00", description: "Fre-sön 12.00-15.00" },
    { addOnId: "9db3a592-2726-4985-983e-bd1e49be7f44", addOnType: "Spa", name: "Kvällsspa 17.00-20.00", description: null },
  ],
};
const vendor = (...p) => canonical(retail) + '<meta property="og:site_name" content="Villa Foresta"><h1>Spaentré</h1>' +
  '<script>self.__next_f.push(' + JSON.stringify([1,p.map(x => JSON.stringify(x)).join("\n")]) + ')</script>';
const when = "2026-12-13T10:00:00Z";
const today = when.slice(0,10);
const soft = async (_label, apply) => { try { return await apply(); } catch { return undefined; } };

test("Villa Foresta verifies standalone weekday programs and excludes unassigned time and placeholder price", () => {
  const valid = parseVillaForestaSpaSessions(faq, vendor(config, config));
  assert.deepEqual(valid[0], [{ start: 780, end: 960, restricted: true, publicBookable: true }]);
  assert.deepEqual(valid[4], [{ start: 720, end: 900, restricted: true, publicBookable: true }]);
  assert(!valid.flat().some(x => x.start === 1020));
  const contradicted = structuredClone(config);
  contradicted.connectedAddOns[0].description = "Mån-Tors 10.00-13.00";
  assert.equal(parseVillaForestaSpaSessions(faq, vendor(contradicted)), null);
  assert.equal(parseVillaForestaSpaSessions(faq, vendor(config, contradicted)), null);
  assert.equal(parseVillaForestaSpaSessions(faq.replace("boka.villaforesta.se", "boka.example.test"), vendor(config)), null);
});

test("Villa Foresta keeps booking-only hours on outage and does not invent holiday inventory", async () => {
  const make = () => ({ id: "villa-foresta-acqua-di-foresta", reservationOnly: true, hours: [], exceptions: [],
    sources: { hours: { url: faqUrl, checkedAt: "" } } });
  const reader = async u => u === faqUrl ? faq : vendor(config);
  const a = make();
  await collectVillaForestaSpa(a, undefined, reader, soft, when, today);
  assert(a.reservationOnly);
  assert.equal(a.hours.length, 1);
  assert.equal(a.sources.hours.url, productUrl);
  assert(a.exceptions.some(x => x.from === "2026-12-24" && x.unconfirmed));
  assert.equal(a.admission, undefined);
  assert.equal(a.hours[0].weeklyBookingSlots, true);
  const monday = structuredClone(config);
  for (const [i, start] of ["10.00-13.00", "16.00-19.00", "19.00-22.00"].entries()) {
    monday.connectedAddOns.push({ addOnId: ["c3768085-4e98-4353-ab64-f1f8238a7f75","c3768085-4e98-4353-ab64-f1f8238a7f76","c3768085-4e98-4353-ab64-f1f8238a7f77"][i],
      addOnType: "Spa", name: "Dagspa " + start, description: "Mån-Tors " + start });
  }
  const adjacent = make();
  await collectVillaForestaSpa(adjacent, undefined, async u => u === faqUrl ? faq : vendor(monday), soft, "2026-12-14T08:30:00Z", "2026-12-14");
  const status = availability({ id: adjacent.id, sections: [adjacent] }, new Date("2026-12-14T09:00:00Z"), true);
  assert.equal(status.kind, "booking");
  assert.deepEqual(status.bookingSlots.map(x => [x.start, x.end]), [[600,780],[780,960],[960,1140],[1140,1320]]);
  const b = make();
  await collectVillaForestaSpa(b, a, async () => { throw Error("offline"); }, soft, "2026-12-13T11:00:00Z", today);
  assert.deepEqual(b, a);
  await collectVillaForestaSpa(b, a, async () => "<h1>Another listing</h1>", soft, when, today);
  assert.equal(b.hours.length, 0);
});
