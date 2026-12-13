import test from "node:test";
import assert from "node:assert/strict";
import { norrtaljePoolDetails } from "../scripts/norrtalje-pools.mjs";

test("Hallstavik outdoor Water Play notes do not imply a hot tub or exact threshold", () => {
  const section = { id:"hallstavik-utomhusbad", name:"Hallstavik utomhusbad", environment:"outdoor" };
  const page = "<main><h1>Fakta om Hallstavik utomhusbad</h1><p>Utomhusbadet i Hallstavik är öppet under sommaren och passar både barn och vuxna. " +
    "Här finns en 25-metersbassäng med fyra banor, en småbarnsdel, lekdel med bubblor, vattenrutschbana och hopplagun med klättervägg. Vattentemperaturen håller cirka 27 grader.</p></main>";
  const result = norrtaljePoolDetails(section, page);
  assert.deepEqual(result.pools, [{ name:"Simbassäng",kind:"lap",length:25,lanes:4,temperatureApproximate:27 },
    { name:"Hopplagun",kind:"diving" }]);
  assert.equal(result.amenities.includes("hotTub"),false);
  assert.equal(result.notes.length,3);
  assert.equal(norrtaljePoolDetails(section, page.replace("cirka ", "")).pools[0].temperature.join(","),"27,27");
});

import { municipalExceptions } from "../scripts/municipal-exceptions.mjs";

test("Hallstavik cancels pass-holder Saturday swim without changing the public window", () => {
  const venue = { id:"hallstavik-badhus", name:"Hallstavik badhus", municipalityCode:"0188", exceptionsUrl:"https://www.norrtalje.se/hallstavik-avvikande/" };
  const page = "<main><h1>Alla planerade avvikande öppettider på Hallstavik badhus</h1><p>Jul och Nyår</p><ul>" +
    "<li>Onsdag 23 december: 10.00–18.00</li><li>Torsdag 7 januari: 10.001–9.00</li><li>Måndag 11 januari: 10.00–18.00</li>" +
    "<li>Meröppet utgår hela perioden.</li></ul></main>";
  const regular = { label:"Allmänt bad", kind:"swim", week:Array.from({length:7},()=>[]) };
  regular.week[5] = [{start:540,end:600,note:"Meröppet",restricted:true},{start:600,end:960}];
  const result = municipalExceptions(venue,page,"2026-12-29",[regular],30);
  for (const date of ["2027-01-02","2027-01-09"]) {
    assert.deepEqual(result.exceptions.find(x=>x.from===date&&x.label==="Allmänt bad")?.intervals,[{start:600,end:960}]);
  }
  assert.ok(result.exceptions.some(x=>x.from==="2027-01-07"&&x.unconfirmed));
  assert.equal(result.exceptions.some(x=>x.from==="2027-01-16"),false);
  assert.equal(municipalExceptions(venue,page.replace("Meröppet utgår hela perioden.", "Se ordinarie Meröppet."),"2026-12-29",[regular],30).exceptions.some(x=>x.from==="2027-01-02"),false);
});
