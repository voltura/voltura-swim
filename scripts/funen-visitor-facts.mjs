import { load } from "cheerio";

const directory = "https://svomning.dk/haller/";
const checkedAt = "2026-12-11T09:26:00.000Z";
const haarby = "https://haarby-hallerne.dk/";
const munkebo = "https://www.kertemindesport.dk/";
const haarbyPool = haarby + "svoemmehal.aspx";
const munkeboPool = munkebo + "portfolio/svoemmehal/";
const munkeboPrices = munkebo + "aabningstider/";

const source = url => ({ url, checkedAt });
const venues = new Map([
  ["dk-haarby-svoemmehal", {
    name: "Haarby Svømmehal", municipality: "Assens", code: "420", address: "Svinget 1, 5683 Haarby",
    point: [55.2214473, 10.1225982], website: haarby, poolPage: haarbyPool, poolRef: "169",
    temperature: 28,
    price: "Offentlig enkeltbillet: voksen 50 kr., pensionist fra 65 år og børn 4–17 år 36 kr. (pris kontrolleret 11. december 2026).",
    notes: [
      "25-meterbassinet har seks fysiske baner og er 1,20–1,80 m dybt. Ved offentlig adgang afsættes normalt 2–3 baner til banesvømning; det er ikke en garanti for ledige baner.",
      "Børnebassinet er 6 × 8 m, 31 °C og 0,80–1,05 m dybt. Det har en lille rutsjebane og svømmehjælpemidler.",
      "Varmtvandsbassinet er 4 × 6 m, 34 °C og 1,30 m dybt med massagedyser. Den særskilte babytid i varmtvandsbassinet gælder babyer med en voksen; 25-meterbassinet er åbent for svømmere i den periode.",
      "Køb svømmebillet i caféen. Til morgensvømning kan en enkeltbillet købes med betalingskort i automaten. Klub- og skolesvømning har særskilte tider.",
    ],
    links: [
      { title: "Bassiner, billeder og billetkøb", url: haarbyPool },
      { title: "Fitness i Haarby Hallerne", url: haarby + "fitnesscenter.aspx" },
    ],
    amenities: { sauna: haarbyPool, cafe: haarbyPool, gym: haarby + "fitnesscenter.aspx" },
  }],
  ["dk-munkebo-idraetscenter", {
    name: "Munkebo Idrætscenter", municipality: "Kerteminde", code: "440", address: "Mosevangen 2, 5330 Munkebo",
    point: [55.4551213, 10.5478879], website: munkebo, poolPage: munkeboPool, poolRef: "155",
    temperature: 26.9,
    price: "Offentlig enkeltbillet: voksen fra 15 år 45 kr., barn 0–14 år 30 kr., pensionist 35 kr. Sauna uden svømning koster 35 kr. (priser kontrolleret 11. december 2026).",
    notes: [
      "Det store bassin er 25 × 12,5 m og 1,10–3,80 m dybt. Det lille børne- og varmtvandsbassin er 6 × 12,5 m, 33,4 °C og 0,90 m dybt.",
      "Én svømmebillet gælder for begge bassiner, bad og omklædning. Saunaen findes i både dame- og herreomklædningen.",
      "Svømmehallen har nye omklædningsrum, indgang og billetsystem. Oplysningen beskriver ikke, hvordan man kommer ned i bassinerne.",
    ],
    links: [
      { title: "Bassiner og regler for svømmehallen", url: munkeboPool },
      { title: "Svømmehallens billetpriser", url: munkeboPrices },
      { title: "Nye omklædningsrum og indgang", url: munkebo + "nyhed-2/" },
    ],
    amenities: { sauna: munkeboPool, cafe: munkebo, gym: munkebo },
  }],
]);

export function isMunkeboMeasuredChild(pool) {
  return pool?.name === "Børnebassin" && pool.kind === "leisure" && pool.length === 12.5 && pool.width === 6 &&
    Array.isArray(pool.depth) && pool.depth.length === 2 && pool.depth.every(depth => depth === 0.9) &&
    !pool.restricted && pool.swimLength === undefined && (pool.quantity === undefined || pool.quantity === 1) &&
    pool.temperatureSource?.url === munkeboPool;
}

function destination(facility, section, v) {
  const pool = section.pools?.[0];
  return facility.name === v.name && facility.municipality === v.municipality && facility.municipalityCode === v.code &&
    facility.operator === "" && facility.directory === directory && !facility.hotel && !facility.upcoming &&
    facility.sections.length === 1 && section.id === facility.id && section.name === v.name && section.website === v.website &&
    section.address === v.address && section.environment === "indoor" && section.location?.length === 2 &&
    v.point.every((coordinate, i) => section.location[i] === coordinate) &&
    !section.reservationOnly && !section.memberSwimming &&
    (section.pools?.length === 1 || v.poolPage === munkeboPool && section.pools?.length === 2 &&
      isMunkeboMeasuredChild(section.pools[1])) && pool.name === "25 m bassin" &&
    pool.length === 25 && pool.kind === "lap" && !pool.restricted && pool.swimLength === undefined && pool.lanes === 6 &&
    (pool.quantity === undefined || pool.quantity === 1) &&
    pool.lanesSource?.url === directory + "haller_info.php?id=" + v.poolRef + "&tilf=111";
}

export function funenVisitorFilterSource(market, facility, section) {
  const venue = venues.get(facility.id);
  if (market === "dk" && venue && destination(facility, section, venue)) return venue.poolPage;
}

export function applyFunenVisitorFilters(facility, section, html, source) {
  const venue = venues.get(facility.id);
  if (!venue || venue.poolPage !== source.url || !destination(facility, section, venue)) {
    throw new Error("Funen filter catalogue identity changed");
  }
  const $ = load(html);
  const haarbyPool = venue.poolPage === haarby + "svoemmehal.aspx";
  const heading = haarbyPool ? "En svømmehal for alle" : "Svømmehal";
  const normalize = text => text.replace(/[\s\u200b]+/gu, " ").trim();
  if ($('head link[rel="canonical"]').attr("href") !== source.url || normalize($("h1").text()) !== heading) {
    throw new Error("Funen filter source page identity changed");
  }
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style") ?? "")).remove();
  const text = $("p, td").toArray().map(node => normalize($(node).text())).join(" ");
  const temperature = haarbyPool
    ? /25 m med 6 baner, dybde 120 til 180 cm\. temperatur (\d{2}(?:,\d)?) C°/iu.exec(text)
    : /Munkebo idrætscenters svømmehal tilbyder et stort bassin på (\d{2}(?:,\d)?) °C og et mindre børnebassin/iu.exec(text);
  if (!temperature || !haarbyPool && !/Det store bassin måler 25 x 12,5 meter/iu.test(text)) {
    throw new Error("Funen 25 m basin measurements changed");
  }
  const value = Number(temperature[1].replace(",", "."));
  if (value < 18 || value > 35) throw new Error("Funen 25 m basin temperature outside expected range");
  const canUpdate = (previous, expected) => !previous || expected.includes(previous.url) &&
    Date.parse(previous.checkedAt) <= Date.parse(source.checkedAt);
  const pool = section.pools[0];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  const modernMunkebo = !haarbyPool && today >= "2026-12-31";
  const childTemperature = modernMunkebo && /et mindre børnebassin på (\d{2}(?:,\d)?) °C/iu.exec(text);
  const largeProof = modernMunkebo && /Det store bassin måler 25 x 12,5 meter og indeholder 720 kubikmeter vand\. I den lave ende er dybden 1,10 meter og i modsatte ende er dybden 3,80 meter\./iu.test(text);
  const childProof = modernMunkebo && /Det lille bassin måler 6 x 12,5 meter og er 90 centimer dybt\./iu.test(text);
  const completeLayout = childTemperature && childProof && largeProof;
  const child = section.pools[1];
  if ((child || modernMunkebo && (pool.width !== undefined || pool.depth !== undefined)) && !completeLayout)
    throw Error("Munkebo reviewed small basin measurements changed");
  if (completeLayout && (pool.width !== undefined && pool.width !== 12.5 ||
      pool.depth && (pool.depth.length !== 2 || pool.depth[0] !== 1.1 || pool.depth[1] !== 3.8))) {
    throw Error("Munkebo independently measured large basin changed");
  }
  const smallValue = completeLayout ? Number(childTemperature[1].replace(",", ".")) : undefined;
  if (completeLayout && !(smallValue >= 18 && smallValue <= 40)) throw Error("Munkebo small basin temperature outside expected range");
  if (canUpdate(section.sources.poolMeasurements, [source.url, directory + "haller_info.php?id=" + venue.poolRef + "&tilf=111"])) {
    if (completeLayout) {
      pool.width = 12.5;
      pool.depth = [1.1,3.8];
      if (!child) {
        section.pools.push({name:"Børnebassin",kind:"leisure",length:12.5,width:6,depth:[0.9,0.9],
          temperature:[smallValue,smallValue],temperatureSource:source});
      } else if (canUpdate(child.temperatureSource,[source.url])) {
        child.temperature = [smallValue,smallValue];
        child.temperatureSource = source;
      }
    }
    section.sources.poolMeasurements = source;
  }
  if (!pool.temperatureMinimumSource && pool.temperatureApproximate === undefined && canUpdate(pool.temperatureSource, [source.url])) {
    pool.temperature = [value, value];
    pool.temperatureSource = source;
  }
  const amenities = haarbyPool ? {
    sauna: /nyde saunaens varme/iu,
    cafe: /Billet til svømmehallen købes i caféen/iu,
    gym: /Medlemskab i svømmehal kan kombineres med fitness medlemskab/iu,
  } : {
    sauna: /samt sauna i både kvinde- og herre omklædning/iu,
    classes: /Hos Kerteminde Sport og Fritid tilbyder vi aquafitness hver/iu,
  };
  for (const [key, pattern] of Object.entries(amenities)) {
    const previous = section.amenities[key];
    if (previous?.available === false || !pattern.test(text) ||
        !canUpdate(previous?.source, [source.url, venue.amenities[key]])) continue;
    section.amenities[key] = { ...previous, available: true, source };
  }
  if (haarbyPool && today <= "2026-12-20" && /Gældende åbningstider - fra mandag d\. 10\/8 til søndag d\. 20\/12-2026/iu.test(text) &&
      /09\.30 - 11\.30 \*\* Baby svømning/iu.test(text) && canUpdate(facility.babysim, [source.url])) {
    facility.babysim = { ...source, validTo: "2026-12-20" };
  }
}

export function applyFunenVisitorFacts(catalogue, now) {
  if (catalogue.market !== "dk" || !(Date.parse(checkedAt) <= Date.parse(now))) return false;
  let changed = false;
  for (const facility of catalogue.facilities) {
    const v = venues.get(facility.id), section = facility.sections[0];
    if (!v || !section || !destination(facility, section, v)) continue;
    const pool = section.pools[0];
    if (pool.temperature === undefined && pool.temperatureMinimum === undefined && pool.temperatureApproximate === undefined &&
        !pool.temperatureSource && !pool.temperatureMinimumSource &&
        !(Date.parse(section.sources.poolMeasurements?.checkedAt) >= Date.parse(checkedAt))) {
      // Keep the existing length and federation lane proof. The winter hours
      // retain their one-25m-row identity check; additional basins are described
      // in visitor notes until those two reviewed adapters can evolve together.
      pool.temperature = [v.temperature, v.temperature];
      pool.temperatureSource = source(v.poolPage);
      changed = true;
    }
    for (const [key, url] of Object.entries(v.amenities)) {
      const current = section.amenities[key];
      if (current?.available === true || current?.available === false || current?.source) continue;
      section.amenities[key] = { available: true, source: source(url) };
      changed = true;
    }
    const previousVisit = section.sources.visit;
    if (previousVisit && !(Date.parse(previousVisit.checkedAt) < Date.parse(checkedAt))) continue;
    const notes = [...new Set([...(section.visit?.notes ?? []), ...v.notes, ...(!section.admission?.length ? [v.price] : [])])];
    const links = [...new Map([...(section.visit?.links ?? []), ...v.links].map(link => [link.url, link])).values()];
    section.visit = { notes, links };
    section.sources.visit = source(v.poolPage);
    changed = true;
  }
  return changed;
}
