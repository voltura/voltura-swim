import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { koppelhallanDetails, parkbadetKronanDetails } from "../scripts/registered-pool-details.mjs";

test("Kronan reads the named pool dimensions and directions on Karlstad's shared page", () => {
  const page = "<main><h2>Vålbergs simhall</h2><p>Besöksadress: Långgatan 23</p><h2>Parkbadet Kronan</h2>"
    + "<p>Huvudbassängen är 25 x 10 meter och har en vattentemperatur på cirka 27.5 grader. För de små barnen finns en liten badbassäng.</p>"
    + "<p>Parkbadet Kronan ligger i Kronoparkens centrum.</p></main>";
  const temperatureSource = {
    url: "https://karlstad.se/uppleva-och-gora/idrott/badhus-och-utomhusbassang#h-ParkbadetKronan",
    checkedAt: "2026-12-03T22:00:00Z",
  };
  const parse = html => parkbadetKronanDetails(load(html), temperatureSource.url, { name: "Parkbadet Kronan" }, temperatureSource.checkedAt);
  const facts = parse(page);
  assert.deepEqual(facts.pools, [{ name: "Huvudbassäng", kind: "lap", length: 25, temperatureApproximate: 27.5, temperatureSource },
    { name: "Barnbassäng", kind: "leisure" }]);
  assert.deepEqual(facts.notes, ["Huvudbassängen är 25 × 10 meter.", "Parkbadet Kronan ligger i Kronoparkens centrum."]);
  assert.equal(parse(page.replace("27.5 grader", "okänd temperatur")).pools[0].temperatureApproximate, undefined);
});

test("Koppelhällan excludes the river site with the same name", () => {
  const river = "<h2>Utomhusbad som sköts och drivs av Ragunda kommun</h2><h3>Koppelhällan, Hammarstrand</h3>"
    + "<p>Bad i Indalsälven med brygga.</p>";
  const info = koppelhallanDetails(load("<main><h2>Tempererat Utomhusbad</h2><h3>Koppelhällan, Hammarstrand</h3>"
    + "<p>Koppelhällan består av tre tempererade utomhuspooler. Området ligger intill Hammarstrands camping.</p>" + river + "</main>"));
  assert.deepEqual(info.pools, [{ name: "Tempererade utomhuspooler", kind: "leisure", quantity: 3 }]);
  assert.deepEqual(info.notes, ["Området ligger intill Hammarstrands camping."]);
  assert.deepEqual(koppelhallanDetails(load("<main>" + river + "</main>")).pools, []);
});
