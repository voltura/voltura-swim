import { spaAdditions, spaPage } from "./fi-spa-additions.mjs";

const water = "fi-flamingo-spa-vesipuisto";
const flamingoSpa = ["https://www.flamingospa.fi/tutustu-kylpylaan/aikuisten-sauna-ja-hoitolamaailma/",
  "Spa & saunamaailma - Flamingo - Suomen suosituin Vesipuisto & Spa."];
const page = (url, title, proof, absent = {}) => ({ url, title, proof, absent });
const main = (proof, absent) => page(undefined, undefined, proof, absent);

const pages = new Map([
  ["fi-xo-center-spa", [
    main({ sauna: "höyrysauna ja perinteinen sauna", hotTub: "Spa-osastollamme on pore-ja kylmäaltaat" }),
    page("https://xocenter.fi/palvelut/kuntosali/", "Kuntosali - XO Center", { gym: "Tilavalla kuntosalillamme on kokoa 323 m²" }),
    page("https://xocenter.fi/ravintola/", "Ravintola - XO Center", { cafe: "Rennossa ja viihtyisässä ravintolassamme on 90 asiakaspaikkaa." })
  ]],
  ["fi-flamingo-spa", [
    page(...flamingoSpa, { sauna: "Löydät sieltä kahdeksan erilaista saunaa", cafe: "Nauti allasravintola Tropical Barin tarjonnasta" })
  ]],
  [water, [
    page(...flamingoSpa, { sauna: "Myös Vesipuiston sauna, altaat sekä vesiliukumäet ovat käytettävissä." }),
    page("https://www.flamingospa.fi/tutustu-kylpylaan/vesipuisto/", "Vesipuisto - Flamingo - Suomen suosituin Vesipuisto & Spa.", {
      divingTower: "hypitään hyppytornista altaaseen", hotTub: "Nauti porealtaiden kuohuista ja uiskentele lämpimissä altaissamme.",
      cafe: "tarjoilee allasravintola Flamingo Beach Bistro herkullisia makuja" }),
    page("https://www.flamingospa.fi/ryhmaliikunnat/", "Ryhmäliikunnat - Flamingo Spa", {
      classes: "Aamun lempeä vesijumppa järjestetään tiistaisin klo" })
  ]],
  ["fi-holiday-club-caribian-kylpyla", [
    main({ sauna: "Miesten ja naisten suihkutiloissa omat perinteiset saunat", hotTub: "Pieni poreallas, syvyys 1 m" },
      { accessible: "Kylpyläosastolla ei ole liuskoja tai allashissiä. Kaikkiin altaisiin sekä kylpyläosaston eri kerroksiin kulku portaita pitkin." }),
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/turun-caribia/tekemista/", "Tekemistä Turussa | Holiday Club", {
      gym: "Turun Caribian monipuolisesti varustellulla kuntosalilla treenaat", classes: "Vesijumpasta lisäpuhtia päivään." })
  ]],
  ["fi-hotelli-korpilampi", [
    main({ sauna: "Rentoudu kiireisen päivän jälkeen yhdessä saunoistamme.", hotTub: "Uima-altaamme, porealtaamme ja lastenaltaamme",
      gym: "Kuntosali Avoinna päivittäin klo 7:00-22:00." })
  ]],
  ["fi-majvik-pools-sauna", [
    page("https://majvik.fi/en/spa/", "Majvik Pools & Sauna - Majvik", {
      sauna: "not to mention first-class sauna facilities", hotTub: "a large swimming pool, a jacuzzi and a cold pool" }),
    page("https://majvik.fi/en/services/", "SERVICES - Majvik", { gym: "an outdoor volleyball court, outdoor games and a gym." })
  ]],
  ["fi-rokuan-kylpyla", [
    main({ cafe: "Kahvila MA-SU 09.00-21.30", gym: "Päiväkävijöille kuntosali on avoinna kylpylän aukioloaikojen mukaisesti." }),
    page("https://www.rokua.com/hotelli/kylpyla/", "Kylpylä Rokuan luonnon keskellä - Rokua Health & Spa Hotel", {
      sauna: "perinteisen saunan kipakkoihin löylyihin", classes: "Kylpylään on asennettu virtuaalivesijumppanäyttö" })
  ]]
]);

export function spaFilterSources(market, facility) {
  if (market !== "fi") return [];
  const venue = spaAdditions.find(a => a.id === facility.id);
  if (!venue) return [];
  return facility.sections.flatMap(section => {
    if ((section.id !== venue.id && !venue.additionalHours?.includes(section.id)) || section.sources?.hours?.url !== venue.url) return [];
    return pages.get(section.id).map(rule => ({ ...rule, sectionId: section.id, title: rule.title ?? venue.title,
      url: rule.url ?? venue.url, keys: Object.keys({ ...rule.proof, ...rule.absent }) }));
  });
}

export function applySpaFilters(rule, section, html, checkedAt) {
  if (section.id !== rule.sectionId) throw new Error("Wrong spa amenity section");
  const { body } = spaPage(html, rule.url, rule.title);
  for (const key of rule.keys) {
    const old = section.amenities[key];
    if (old?.available != null || old?.source || !body.includes(rule.proof[key] ?? rule.absent[key])) continue;
    section.amenities[key] = { available: key in rule.proof, source: { url: rule.url, checkedAt } };
  }
}
