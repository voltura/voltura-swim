import test from "node:test";
import assert from "node:assert/strict";
import { parseVattenhusetCourses } from "../scripts/vattenhuset-course-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const url = "https://vattenhuset.com/priser-villkor";
const stamp = "2026-12-31T16:14:00Z";
const names = ["Sfären", "Tyresö", "Östermalm", "Vasastan", "Hammarby", "Älvsjö", "Södertälje", "Sickla"];
const fees = names.map((name, i) => "<li>" + name + ": HT-26 18ggr för 1234kr, VT-27 21ggr för " + (3000 + i) + "kr.</li>").join("");
const html = '<title>Priser &amp; Villkor | Vattenhuset</title><link rel="canonical" href="' + url +
  '"><div id="content-area"><article><p>Intensivkurser körs 2027 under vecka 25 och 26 samt 33:</p>' +
  '<p>Solna och Tyresö fyra tillfällen babysim 1160kr, simskolan kostar 1100kr utan förälder och med kostar 1160kr. Hammarby och Östermalm sju tillfällen och kostar 2095kr.</p>' +
  '<p>Norrtull, Sickla och Älvsjö fyra tillfällen babysim samt simskolor med förälder kostar 1240kr och simskola kostar 1140kr för fyra tillfällen.</p>' +
  '<p>Södertälje fyra tillfällen kostar 900kr.</p><p>Summercamp:</p><p>Vecka 25 kostar 3500 kr för fyra dagar</p>' +
  '<p>Vattengymnastiken kostar på våra anläggningar</p><ul>' + fees +
  '<li>Drop in 180kr i Solna, Södertälje och Tyresö.</li><li>Drop in 220kr i Sickla, Älvsjö, Östermalm, Vasastan, Hammarby.</li></ul></article></div>';
const course = id => rules["vattenhuset-" + id].find(r => r.format === "vattenhusetCourses");

test("all eight Vattenhuset locations keep only their named 2027 session fees and seasonal course scope", () => {
  const cases = [["bergshamra",0,180,5],["tyreso",1,180,5],["ostermalm",2,220,3],["vasastan",3,220,4],
    ["hammarby-sjostad",4,220,3],["alvsjo",5,220,4],["saltskog",6,180,3],["sickla",7,220,4]];
  for (const [id,i,drop,count] of cases) {
    const rule = course(id);
    const current = parseVattenhusetCourses(html, rule, "2026-12-31");
    assert.equal(current.prices.length, count);
    assert.deepEqual(current.prices.slice(0,2), ["Vattengymnastik VT 2027 – 21 tillfällen: " + (3000+i) + " kr",
      "Vattengymnastik – drop-in per pass: " + drop + " kr"]);
    assert.ok(current.prices.every(p => !p.includes("1234") && !p.includes("3500")));
    assert.match(current.terms[0], /inte ordinarie badentré/u);
    assert.equal(parseVattenhusetCourses(html, rule, "2027-07-01").prices.length, count-2);
    assert.deepEqual(parseVattenhusetCourses(html, rule, "2027-08-23").prices, []);
  }
  for (const broken of [html.replace(url, "https://example.com/"), html.replace("VT-27 21ggr för 3000kr", "VT-28 21ggr för 3000kr"),
    html.replace("<li>Sfären:", "<li hidden>Sfären:"), html.replace("<li>Sfären:", "<li>Sfären: HT-26 18ggr för 1234kr, VT-27 21ggr för 3000kr.</li><li>Sfären:"),
    html.replace("Intensivkurser körs 2027", "Intensivkurser körs 2026")]) {
    assert.throws(() => parseVattenhusetCourses(broken, course("bergshamra"), "2026-12-31"));
  }
});

test("admission integration does not retain expired course fees as ordinary bathing fees", async () => {
  const id = "vattenhuset-alvsjo", section = { id };
  const perSection = { [id]: [course("alvsjo")] };
  const attempt = async (_, read) => read().catch(() => undefined);
  await refreshAdmission([{ name: id, sections: [section] }], perSection, new Map(), async () => html, attempt, stamp, "2026-12-31");
  assert.equal(section.admission[0].prices.length, 4);
  const old = structuredClone(section);
  await refreshAdmission([{ name: id, sections: [section] }], perSection, new Map([[id,old]]), async () => html, attempt, "2027-08-23T12:00:00Z", "2027-08-23");
  assert.deepEqual(section.admission[0].prices, []);
});
