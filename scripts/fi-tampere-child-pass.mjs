import { finnishTicketTables } from "./fi-ticket-tables.mjs";

// The city announced a separate product starting 1 January, not a
// replacement of the ordinary swimming tariff. Only the four named indoor
// halls participate. Revisit the consolidated tariff by the end of January.
const ids = new Set(["fi-hervannan-uimahalli", "fi-pyynikin-uimahalli", "fi-tesoman-uimahalli", "fi-tampereen-uintikeskus"]);
export const tampereChildPass = finnishTicketTables.filter(item => ids.has(item.section)).map(item => ({
  section: item.section, owner: item.owner, operator: item.operator, code: item.code,
  name: item.name, website: item.website, address: item.address, environment: item.environment,
  url: "https://www.tampere.fi/en/current/2026/12/30/new-swimming-pool-season-ticket-4-16-year-olds-start-2027",
  checkedAt: "2026-12-31T09:53:00.000Z",
  digest: "6d05e859262c34b2da4a35b763763d91e084606221a1d9d7a1cc2d89a9ec380b",
  evidence: [
    "A new season ticket for children and young people aged 4–16 will be introduced at Tampere’s swimming pools on 1 January 2027.",
    "The pass costs 49 euros",
    "A new wristband costs 11.35 euros.",
    "The season ticket is valid for 360 days from the date of purchase.",
    "The season ticket allows you to swim at the Hervanta, Pyynikki and Tesoma Swimming Pools, as well as at the Tampere Swimming Centre, but it does not grant access to the Tampere Outdoor Swimming Pool.",
  ],
  from: "2027-01-01",
  through: "2027-01-31",
  supplementalAdmission: { url: item.url, offers: item.updated ?? item.offers },
  offers: [{
    title: "Lasten ja nuorten kausilippu 1.1.2027 alkaen",
    prices: ["4–16-vuotiaiden kausilippu 49 €", "Uusi ranneke 11,35 €"],
    terms: [
      "Ostettavissa uimahallien kassoilta 1.1.2027 alkaen; voimassa 360 päivää ostopäivästä, yksi uintikäynti päivässä.",
      "Ikäraja määräytyy ostohetkellä. Lipun voi käyttää voimassaoloajan loppuun, vaikka täyttäisi 17 vuotta.",
      "Henkilökohtainen, ei siirrettävissä toiselle. Käy Hervannan, Pyynikin ja Tesoman uimahalleissa sekä Tampereen uintikeskuksessa; ei maauimalaan.",
      "Alle 9-vuotias ja uimataidoton tarvitsee uimataitoisen aikuisen mukaan.",
    ],
  }],
}));
