const brochure = "https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf";

// The Geopark publishes a sauna-specific tariff as well as a separate
// parking fee. The original visitor notes cover self-heating and firewood.
// Keep those notes and their municipal source without re-dating them here.
export const finnishGeoparkTickets = [{
  code: "230",
  owner: "Neva-Lylyn sauna",
  operator: "Karvian kunta",
  section: "fi-neva-lylyn-sauna-karvia",
  name: "Neva-Lylyn sauna",
  environment: "mixed",
  address: "Alkkiantie 1454, 39990 Karvia",
  website: brochure,
  previousUrl: brochure,
  url: "https://lhgeopark.fi/kiinnostavat-kohteet/neva-lylyn-sauna/",
  checkedAt: "2026-12-30T13:18:24.289Z",
  digest: "e9392c2b551881c24339d22ed8e8ef1ba5e882033c34c95c5af0571e6f965bd0",
  evidence: [
    "Neva-Lylyn sauna",
    "saunassa, joka on kävijöiden vapaassa käytössä.",
    "Rakenteista vastaa Karvian kunta.",
    "Kohteen tyyppi Sauna",
    "Hinnasto Ilmainen",
  ],
  offers: [{
    title: "Saunamaksu",
    prices: ["Maksuton, vapaasti käytettävä"],
    terms: ["Omatoiminen lämmitys, polttopuut puuvarastossa."],
  }],
  updated: [{ title: "Saunamaksu", prices: ["Maksuton, vapaasti käytettävä"], terms: [] }],
}];
