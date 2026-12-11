import { hobroHours, hobroPricePoster, isMariagerfjordPool, venues } from "./mariagerfjord-pool-hours.mjs";

const checkedAt = "2026-12-11T11:03:00.000Z";
const source = url => ({url,checkedAt});
const ardenFacilities = "https://www.arden-hallerne.dk/DK/Sv%C3%B8mmehal.aspx";
const ardenAccess = "https://www.arden-hallerne.dk/DK/Sv%C3%B8mmehal/Handicapmuligheder.aspx";
const ardenPrices = "https://www.arden-hallerne.dk/DK/Sv%C3%B8mmehal/Priser.aspx";
const ardenWarm = "https://arden-hallerne.dk/DK/Sv%C3%B8mmehal/Varmtvandsbassin.aspx";
const hobroFacilities = "https://www.hobroic.dk/hobro-svoemmeklub/";
const hobroImageOverview = "https://www.hobroic.dk/wp-content/uploads/2023/10/Aabningstider-i-svoemmehallen.jpg";
const facts = [
  {
    page:ardenFacilities,
    notes:[
      "Tre bassiner: stort bassin, børnebassin og et separat varmtvandsbassin på 35 °C.",
      "Trinfri adgang til indgang, omklædning og svømmehal. Lift med stol og båre til både det store bassin og varmtvandsbassinet samt lift i begge omklædningsrum. Spørg centeret om hjælp til betjening.",
      "Børn under 12 år skal ledsages af en voksen eller en person over 15 år.",
    ],
    price:"Operatørens prisliste angiver voksenbillet fra 15 år til 45 kr. Sauna uden svømning koster 25 kr. Priser kontrolleret 11. december 2026.",
    amenities:{accessible:ardenAccess,sauna:ardenPrices},
    links:[
      ["Bassiner og officielt svømmehalsfoto",ardenFacilities],
      ["Lift og tilgængelig omklædning",ardenAccess],
      ["Varmtvandsbassinet",ardenWarm],
      ["Billetpriser",ardenPrices],
    ],
  },{
    page:hobroFacilities,
    temperature:28,
    notes:[
      "Det store bassin er 25 × 12,5 m, 0,9–4,0 m dybt og 28 °C. De seks fysiske baner er ikke en garanti for ledige baner i offentlig åbningstid.",
      "Det lille bassin er 6 × 12,5 m og 0,7 m dybt. Operatørens sider angiver forskellige vandtemperaturer, så tjek inden besøg.",
      "Sauna i begge omklædningsrum. Svømmebillet købes i caféen; morgensvømmere køber hos livredderen.",
    ],
    price:"Den offentlige prisliste fra 1. januar 2026 angiver 45 kr. for en voksen enkeltbillet, men voksen- og børnegrænser overlapper ved 15 år. Spørg centeret om prisen for en 15-årig.",
    amenities:{sauna:hobroFacilities,cafe:hobroHours},
    links:[
      ["Bassiner og sauna",hobroFacilities],
      ["Officiel prisseddel",hobroPricePoster],
      ["Operatørens fotooversigt over svømmehal, sauna og omklædning",hobroImageOverview],
    ],
  },
];

export function applyMariagerfjordVisitorFacts(catalogue, now) {
  if (catalogue.market !== "dk" || !(Date.parse(checkedAt) <= Date.parse(now))) return false;
  let changed = false;
  for (const facility of catalogue.facilities) {
    const index = venues.findIndex(venue => venue.id === facility.id);
    const section = facility.sections[0];
    if (index < 0 || !isMariagerfjordPool(facility,section,venues[index])) continue;
    const v = facts[index], pool = section.pools[0];
    if (v.temperature && pool.temperature === undefined && pool.temperatureMinimum === undefined &&
        pool.temperatureApproximate === undefined && !pool.temperatureSource && !pool.temperatureMinimumSource &&
        !(Date.parse(section.sources.poolMeasurements?.checkedAt) >= Date.parse(checkedAt))) {
      pool.temperature = [v.temperature,v.temperature];
      pool.temperatureSource = source(v.page);
      changed = true;
    }
    for (const [key,url] of Object.entries(v.amenities)) {
      const current = section.amenities[key];
      if (current?.available === true || current?.available === false || current?.source) continue;
      section.amenities[key] = {available:true,source:source(url)};
      changed = true;
    }
    if (section.sources.visit && !(Date.parse(section.sources.visit.checkedAt) < Date.parse(checkedAt))) continue;
    const old = section.visit ?? {notes:[],links:[]};
    const notes = [...new Set([...old.notes,...v.notes,...(!section.admission?.length ? [v.price] : [])])];
    const byUrl = new Map(old.links.map(link => [link.url,link]));
    for (const [title,url] of v.links) if (!byUrl.has(url)) byUrl.set(url,{title,url});
    section.visit = {notes,links:[...byUrl.values()]};
    section.sources.visit = source(v.page);
    changed = true;
  }
  return changed;
}
