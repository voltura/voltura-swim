import { mariebad, previousMariebad } from "./mariebad.mjs";

// Reviewed operator and local association pages. Keep the original proof date on replay.
const sites = new Map([
  ["ax-snacko-canvas-bastuflotte", {"website": "https://www.snackocanvashotell.com/blank", "operator": "Snäckö Canvas Hotell & Kajak", "municipality": "065", "address": "Snäckövägen 100, 22340 Geta", "environment": "mixed", "reservationOnly": true}],
  ["ax-grona-udden-strandbastu", {"website": "https://www.gronaudden.com/aktiviteter/strandbastu", "operator": "Gröna Uddens Camping", "municipality": "478", "address": "Östernäsvägen 1 A, 22100 Mariehamn", "environment": "mixed", "reservationOnly": true}],
  ["ax-saunax", { website: "https://www.saunax.ax/", operator: "Saunax", municipality: "478", address: "Östra hamnen, 22100 Mariehamn", environment: "mixed" }],
  ["ax-mariebad", {
    website: mariebad, alternateWebsite: previousMariebad,
    operator: "Mariehamns stad", municipality: "478", address: "Österleden 68, 22100 Mariehamn", environment: "indoor",
  }],
  ["ax-alands-idrottscenter", {
    website: "https://www.idrottscenter.com/simhall/",
    operator: "Ålands Idrottscenter", municipality: "060", address: "Bärvägen 5, 22410 Godby", environment: "indoor",
  }],
  ["ax-folkhalsans-allaktivitetshus", {
    website: "https://www.folkhalsan.fi/vara-verksamhetsplatser/allaktivitetshuset-i-mariehamn",
    operator: "Folkhälsan på Åland", municipality: "478", address: "Skeppargatan 11, 22100 Mariehamn", environment: "indoor",
  }],
  ["ax-havsvidden-poolhus", {
    website: "https://www.havsvidden.com/sv/information",
    operator: "Havsvidden", municipality: "065", address: "Havsviddsvägen 90, 22340 Geta", environment: "indoor",
  }],
  ["ax-hotell-adlon", {
    website: "https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool",
    operator: "Ålandhotels", municipality: "478", address: "Hamngatan 11, 22100 Mariehamn", environment: "indoor",
  }],
  ["ax-hotell-savoy", {
    website: "https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool",
    operator: "Ålandhotels", municipality: "478", address: "Nygatan 12, 22100 Mariehamn", environment: "indoor",
  }],
  ["ax-karingsund-resort", {
    website: "https://www.karingsund.ax/aktiviteter/bastu-bad-chillax",
    operator: "Käringsund Resort & Conference", municipality: "043", address: "Käringsundsvägen 194, 22270 Eckerö", environment: "outdoor",
  }],
  ["ax-brudhall", {
    website: "https://www.brudhall.com/aktiviteter-pa-kokar/",
    operator: "Hotell & Gästhamn Brudhäll", municipality: "318", address: "Karlby, 22730 Kökar", environment: "mixed",
  }],
  ["ax-eckero-camping-stugor", {
    website: "https://www.eckerocamping.ax/aktiviteter-aventyrsgolf-discgolf/",
    operator: "Eckerö Camping & Stugor", municipality: "043", address: "Skaguddsvägen 24, 22270 Eckerö", environment: "mixed",
  }],
  ["ax-grelsby-strand", {
    website: "https://grelsby.ax/",
    operator: "Grelsby Strand", municipality: "060", address: "Stornäsvägen 40, 22410 Finström", environment: "mixed",
  }],
]);

export const isReviewedAlandSite = id => sites.has(id);

export function matchesAlandSite(facility) {
  const section = facility.sections[0];
  const site = sites.get(facility.id);
  return !!site && facility.sections.length === 1 && section.id === facility.id &&
    facility.operator === site.operator && facility.municipalityCode === site.municipality &&
    (section.website === site.website || Boolean(site.alternateWebsite && section.website === site.alternateWebsite)) &&
    section.address === site.address && section.environment === site.environment &&
    (site.reservationOnly === undefined || Boolean(section.reservationOnly) === site.reservationOnly);
}

const pages = [
  ["ax-snacko-canvas-bastuflotte", {"url": "https://www.snackocanvashotell.com/blank", "title": "Bastuflotte | Snäckö Canvas", "heading": "Boka en oförglömlig upplevelse!", "proof": {"sauna": "Bastun är inredd med en stor vedeldad Harvia spis"}, "checks": ["hyr bastuflotte i Getaskärgård tillsammans med vänner, kunder eller medarbetare"]}],
  ["ax-snacko-canvas-bastuflotte", {"url": "https://www.snackocanvashotell.com/uthyrning", "title": "Uthyrning | Snäckö Canvas", "heading": "Våra upplevelser", "proof": {"relaxArea": "Halva bastun är loungedel med sittgrupp och plats för ombyte och relax."}}],
  ["ax-grona-udden-strandbastu", {"url": "https://www.gronaudden.com/aktiviteter/strandbastu", "title": "Strandbastu | Gröna uddens camping", "heading": "Strandbastu", "proof": {"sauna": "Våra två bastubyggnader", "relaxArea": "en stunds solbad på bryggan"}}],
  ["ax-grona-udden-strandbastu", {"url": "https://www.gronaudden.com/info/vanliga-fragor", "title": "Vanliga frågor | Gröna uddens camping", "proof": {"cafe": "besöka caféet och pizzerian när dessa är öppna"}, "checks": ["även kan bokas av dig som inte bor på campingen"]}],
  ["ax-saunax", { url: "https://www.saunax.ax/information", title: "Information | Saunax", heading: "Information", proof: { sauna: "Ombord på bastuflotten finns både ett elbastuaggregat och ett vedeldat bastuaggregat.", relaxArea: "högtalare i både bastun och i loungen" } }],
  ["ax-mariebad", {
    url: mariebad + "/bad-bassanger-och-sandstrand",
    title: "Bad, bassänger och sandstrand | Mariehamns stad", heading: "Bad, bassänger och sandstrand",
    proof: {
      sauna: "badhusets bassänger, bastu, ångbastu",
      hotTub: "Här finns massagestrålar, bubbelpool",
    },
  }],
  ["ax-mariebad", {
    url: mariebad,
    title: "Badhuset Mariebad | Mariehamns stad", heading: "Badhuset Mariebad",
    proof: {
      cafe: "Thai Orchid Restaurang & Café finns inne i Mariebad.",
    },
  }],
  ["ax-mariebad", {
    url: mariebad + "/relaxavdelning",
    title: "Relaxavdelning | Mariehamns stad", heading: "Relaxavdelning",
    proof: {
      relaxArea: "På relaxavdelningen finns bubbelpool, bastu, ångbastu",
    },
  }],
  ["ax-alands-idrottscenter", {
    url: "https://www.idrottscenter.com/simhall/",
    title: "Simhall – Ålands Idrottscenter",
    proof: {
      sauna: "Och naturligtvis omklädningsrum och bastu.",
      accessible: "Vi har duschstol, pall samt 1 rullstol för simhallen.",
    },
    checks: [
      "Internationella banmått, 2,5 × 25 m, vattendjup 1,2–1,8 m, 8 banor Vattentemperatur, 28 grader i träningsbassäng",
      "Undervisningsbassäng 1,2–1,6 m djup, 32 grader Barnbassäng 0,4–0,8 m djup, 32 grader",
    ],
  }],
  ["ax-alands-idrottscenter", {
    url: "https://www.idrottscenter.com/",
    title: "Ålands Idrottscenter – När du vill ladda energi",
    proof: {
      gym: "SIMHALL, IDROTTSHALL, GYM OCH BOENDE – ALLT I ETT",
      cafe: "du kan boka frukost i Idrottscentrets café.",
    },
  }],
  ["ax-alands-idrottscenter", {
    url: "https://www.folkhalsan.fi/halsoframjande-arbete/foreningsverksamhet/lokalforeningar/folkhalsan-i-finstrom",
    title: "Folkhälsan i Finström", heading: "Folkhälsan i Finström",
    proof: {
      classes: "vattengymnastik i Ålands idrottscenter",
    },
  }],
  ["ax-folkhalsans-allaktivitetshus", {
    url: "https://www.folkhalsan.fi/boka/konferens-och-moten/konferens-och-moten-i-allaktivitetshuset-i-mariehamn",
    title: "Konferens och möten i allaktivitetshuset i Mariehamn", heading: "Konferens och möten i allaktivitetshuset i Mariehamn",
    proof: {
      sauna: "Vi har två bastur, den ena rymmer 6 personer, den andra 7.",
      classes: "Vi arrangerar vattengymnastik, simgrupper för gravida",
      babysim: "småbarn, baby- och familjesim.",
    },
    checks: [
      "Bassängens storlek är 6 x 13,5 meter.Vattnet håller en temperatur på 31-33 grader.",
    ],
  }],
  ["ax-hotell-adlon", {
    url: "https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool",
    title: "Bastu & pool | Ålandhotels", heading: "Bastu & pool",
    proof: {
      sauna: "Bastu- och poolavdelningen med sina två bastur",
      relaxArea: "vår bastu- och poolavdelning med mysig lounge med TV.",
    },
    checks: [
      "Alla trivs med bastu och bad i bassängen",
      "Kontakta Hotell Adlon för bokning av bastu och pool",
    ],
  }],
  ["ax-hotell-savoy", {
    url: "https://www.alandhotels.fi/sv/hotell-savoy/bastu-pool",
    title: "Bastu & pool | Ålandhotels", heading: "Bastu & pool",
    proof: {
      sauna: "Varva varma och sköna bastubad med svalkande dopp i poolen.",
      relaxArea: "Slå dig sedan ner i loungen, som vi kallar Gillestugan.",
    },
    checks: [
      "svalkande dopp i poolen",
      "Bastu och pool öppet endast när hotellet är bemannat.",
    ],
  }],
  ["ax-karingsund-resort", {
    url: "https://www.karingsund.ax/oppettider",
    title: "Öppettider | Käringsund Resort & Conference",
    proof: {},
    checks: [
      "Öppettider 2027 Käringsund Resort & Conference är en säsongsöppen resort.",
      "Pool 25.06 – 05.09 Stora poolen25.06 – 15.08 Lilla poolen",
    ],
  }],
  ["ax-karingsund-resort", {
    url: "https://www.karingsund.ax/aktiviteter/bastu-bad-chillax",
    title: "Bastu, bad & chillax | Käringsund Resort & Conference", heading: "Bastu, bad & chillax",
    proof: {
      sauna: "Två 8–10 personers bastur",
      hotTub: "tre vedeldade badtunnor",
    },
    checks: [
      "Pool & barnpool Poolerna och terrassbaren är öppna under högsäsong när vädret tillåter.",
    ],
  }],
  ["ax-karingsund-resort", {
    url: "https://www.karingsund.ax/en/food-drink",
    title: "Food & Drink | Käringsund Resort & Conference", heading: "Welcome to Restaurant Käringsund!",
    proof: {
      cafe: "Welcome to Restaurant Käringsund! Our kitchen offers",
    },
  }],
  ["ax-brudhall", {
    url: "https://www.brudhall.com/aktiviteter-pa-kokar/",
    title: "Att göra på Hotell & Gästhamn Brudhäll, Åland", heading: "Att göra hos Brudhäll",
    proof: {
      sauna: "Bastun kan bokas av Brudhälls gäster samt utomstående",
    },
  }],
  ["ax-brudhall", {
    url: "https://www.brudhall.com/fi/aktiviteter-pa-kokar/",
    title: "Att göra på Hotell & Gästhamn Brudhäll, Åland", heading: "Tekemistä Brudhällissä",
    proof: {
      hotTub: "Saunan yhteydessä on ulkoporeallas, johom mahtuu mukavasti neljä henkilöä.",
    },
  }],
  ["ax-brudhall", {
    url: "https://www.brudhall.com/restaurang-brudhall-kokar/",
    title: "Restaurang på Kökar, Åland | Hotell Brudhäll", heading: "Restaurang Brudhäll",
    proof: {
      cafe: "I Brudhälls restaurang kan du njuta av god mat",
    },
  }],
  ["ax-eckero-camping-stugor", {
    url: "https://www.eckerocamping.ax/aktiviteter-aventyrsgolf-discgolf/",
    title: "Aktiviteter - Eckerö Camping & Stugor", heading: "Aktiviteter",
    proof: {
      sauna: "Bastu stugby (El bastu) och Bastu Camping (El bastu)",
      hotTub: "Badtunnan bokas minst 4h innan.",
      relaxArea: "Ni kan även njuta på solterrassen i lugn och vacker omgivning.",
    },
    checks: [
      "Boka Badtunna StugbyBokningstider 12.00-14.00 14.15-16.15 16.30-18.30 18.45-20.45 21.00-23.00",
      "Boka Badtunna CampingBokningstider 12.00-14.00 14.15-16.15 16.30-18.30 18.45-20.45 21.00-23.00",
    ],
  }],
  ["ax-eckero-camping-stugor", {
    url: "https://www.eckerocamping.ax/restaurang/",
    title: "Restaurang - Eckerö Camping & Stugor", heading: "Restaurang",
    proof: {
      cafe: "Här serverar vi pizza med olika fyllningar",
    },
  }],
  ["ax-eckero-camping-stugor", {
    url: "https://www.eckerocamping.ax/camping-husbil-husvagn-talt-med-el-eller-utan-servicehus/",
    title: "Camping - Eckerö Camping & Stugor", heading: "Camping",
    proof: {
      accessible: "I servicehuset finns det kök, privata toaletter och duschar, inva wc och dusch",
    },
  }],
  ["ax-grelsby-strand", {
    url: "https://grelsby.ax/",
    title: "Grelsby Strand", heading: "Grelsby Strand",
    proof: {
      cafe: "stenugnsbageri med café.",
      sauna: "bastu och vildmarksbad med säsongsvis möjlighet till vinterbad.",
    },
  }],
  ["ax-grelsby-strand", {
    url: "https://www.aland.com/artikel/doften-av-surdegsbrod-bakat-i-stenugn",
    title: "Doften av surdegsbröd bakat i stenugn | Allt om Åland - aland.com", heading: "Doften av surdegsbröd bakat i stenugn",
    proof: {
      hotTub: "finns dessutom ett vildmarksbad och en flytande bastu med sjöutsikt",
    },
  }],
];

export const alandFilterPages = pages.map(([id, page]) =>
  [id, { ...page, website: sites.get(id).website, alternateWebsite: sites.get(id).alternateWebsite }]);
