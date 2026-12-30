import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";

// The operator now sells two-hour walk-in tickets. Remove the older
// membership requirement only alongside its two superseded visit notes.
const url = "https://www.roabadet.no/";
const depths = "Barnebassenget er 20–50 cm dypt. Virvelbassenget er 1,5 m dypt.";
const former = {
  notes: [
    "Ordinær adgang krever medlemskap. Se hvilke abonnement som gir tilgang til badeland.",
    "Ingen drop-in eller ordinært billettsalg. " + depths,
  ],
  links: [{ title: "Medlemskap og adgang", url }],
};
const current = {
  notes: [
    "Kjøp drop-in i resepsjonen eller i automaten. Automaten kan også brukes når resepsjonen er stengt.",
    "Billetten gjelder i to timer fra du går inn i badelandet etter garderoben. Du kan betale for mer tid.",
    depths,
  ],
  links: [{ title: "Drop-in og medlemskap", url }],
};
const headings = ["Når", "Barn 0 – 12 år", "Voksen", "Familie 2 voksne + 2 barn", "Honnør/Student"];
const bands = ["Hverdager før 16", "Hverdager etter 16", "Helg"]
  .flatMap(band => ["uten", "med"].map(extra => band + " " + extra + " Velvære"));
const terms = [
  "Helgepris gjelder også på hverdager i høst-, vinter- og påskeferien. Ordinær pris i sommer- og juleferien.",
  "Drop-in gir ikke tilgang til kurs eller gruppetimer. Ved fullt bad kan du få billetten refundert i resepsjonen.",
];
function tariff(source, prices) {
  return [{ ...source, title: "Drop-in i to timer", prices, terms: [...terms],
    scope: "Barn 0–12 år / voksen / familie (2 voksne og 2 barn) / honnør eller student" }];
}

export function readRoaPrices(html, source) {
  const $ = load(html);
  const tables = $("table#tablepress-1.tablepress-id-1");
  const rows = tables.find("tr").toArray().map(tr =>
    $(tr).children("th,td").toArray().map(cell => $(cell).text().replace(/\s+/gu, " ").trim()));
  if (tables.length !== 1 || !same(rows.shift(), headings) || rows.length !== bands.length) {
    throw Error("Røabadet ticket categories changed");
  }
  const prices = rows.map(([band, ...values], i) => {
    if (band !== bands[i] || values.length !== 4 || !values.every(value => /^[1-9]\d{1,3}$/u.test(value)))
      throw Error("Røabadet ticket table needs review");
    return `${band} · ${values.join(" / ")} kr`;
  });
  return tariff(source, prices);
}

export function ownsRoaAccess(section, now) {
  const original = section.memberSwimming === true && same(section.visit, former) && !section.admission;
  const updated = !section.memberSwimming && same(section.visit, current) &&
    same(section.sources.visit, section.sources.hours) &&
    same(section.admission, tariff(section.sources.hours, section.admission?.[0]?.prices)) &&
    Array.isArray(section.admission[0].prices) &&
    createHash("sha256").update(JSON.stringify(section.admission[0].prices)).digest("hex") ===
      "3dd7ab30c54e73aec8addd6078dfde2c199b5484e8a54bd27da396126d6e0f8f";
  return section.address === "Tore Hals Mejdells vei 18, 0751 Oslo, Norge" &&
    section.sources.visit?.url === url && Date.parse(section.sources.visit.checkedAt) <= +now &&
    (original || updated);
}

export function applyRoaAccess(section, parsed) {
  delete section.memberSwimming;
  section.visit = structuredClone(current);
  section.sources.visit = section.sources.hours;
  section.admission = parsed.admission;
}
