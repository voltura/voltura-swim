import { retireDanishBoardClaim } from "./danish-diving-reviews.mjs";
import { load } from "cheerio";

const odense = "https://odense-idraetspark.dk/aabningstider-og-info/svoemmehallen-";
const roskilde = "https://www.roskildebadene.dk/da-dk/";
const roskildeFacilities = roskilde + "vores-svommehaller/";
const vejle = "https://www.vejle.dk/da/";
const vejlePools = vejle + "fritid-og-faellesskaber/svoemmehaller-og-friluftsbade/";
const normalize = text => text.replace(/\s+/gu, " ").trim();
const room = "Handicapvenlig svømmehal";
const lap25 = { heading: "Motionsbassin", name: "25 m bassin", kind: "lap", length: 25 };
const leisure = (name, length) => ({ heading: name, name, kind: "leisure", length });

const venues = new Map([
  ["dk-snedsted-hallen", {
    code:"787", operator:"", name:"Snedsted Hallen", title:"SVØMMEHAL",
    url:"https://www.snedstedhallen.dk/SV%c3%98MMEHAL", website:"https://snedstedhallen.dk/",
    allowMissingCanonical:true, titleSelector:"h1", keys:["sauna","divingTower","cafe"],
    amenitiesOnly:true, read:readSnedsted,
  }],
  ["dk-roedby-svoemmehal", {
    code:"360", operator:"", name:"Rødby Svømmehal", title:"Åbningstider - opening hours",
    url:"https://www.xn--rdbysvmmehal-vjbf.dk/index.php/abningstider-opening-hours",
    website:"https://www.xn--rdbysvmmehal-vjbf.dk/", allowMissingCanonical:true,
    titleSelector:"h1", keys:["classes"], amenitiesOnly:true, read:readRoedby,
  }],
  ["dk-svoemmehallen-i-gudenaacenteret", {
    code:"766", operator:"", name:"Svømmehallen i Gudenåcenteret", title:"Svømmehallen",
    url:"https://gudenaacenteret.dk/svoemmehal/", titleSelector:"h1", keys:["sauna"], read:readGudenaa,
  }],
  ["dk-bolbro-svoemmehal", odenseVenue("bolbro", "Bolbro", [lap25, leisure("Legebassin"), leisure("Børnebassin"), leisure("Varmtvandsbassin")])],
  ["dk-hoejme-svoemmehal", odenseVenue("hoejme", "Højme", [lap25, leisure("Varmtvandsbassin", 10)])],
  ["dk-klosterbakken-svoemmehal", odenseVenue("klosterbakken", "Klosterbakken", [lap25])],
  ["dk-universitetet-svoemmehal", odenseVenue("universitetet", "Universitetet", [
    { heading: "Konkurrencebassin", name: "Konkurrencebassin", kind: "lap", length: 50 },
  ])],
  ["dk-maglegaardsbadet", {
    code: "265", operator: "Roskilde Badene", name: "Maglegårdsbadet", title: "Maglegårdsbadet",
    url: roskildeFacilities + "maglegardsbadet/", read: readMaglegaardsbadet,
  }],
  ["dk-roskildebadet", {
    code: "265", operator: "Roskilde Badene", name: "Roskildebadet", title: "Bassiner", website: roskilde,
    url: roskildeFacilities + "roskilde-badet/faciliteter/bassiner/", earlierMeasurements: roskilde + "abningstider/", read: readRoskildebadet,
  }],
  ["dk-boerkop-svoemmehal", vejleVenue("Børkop Svømmehal", vejlePools + "boerkop-svoemmehal/",
    /Børkop Svømmehal rummer både et 25 meter bassin, vipper og børnebassin/u)],
  ["dk-egtved-svoemmehal", vejleVenue("Egtved Svømmehal",
    vejle + "fritid-og-faellesskaber/idraetsanlaeg-boldbaner-og-haller/oversigt-over-idraetsanlaeg-haller-og-boldbaner/egtved-svoemmehal/",
    /Egtved Svømmehal ligger i Egtved Idræts- & Multicenter og har både et 25 m\. bassin, vipper og et lille bassin/u, vejlePools)],
  ["dk-nyborg-svoemme-og-badeland", {
    code: "450", operator: "Nyborg Idræts- & Fritidscenter", name: "Nyborg Svømme- og Badeland", title: "Svømme- og Badeland",
    url: "https://ni-f.dk/svoemme-og-badeland/", website: "https://ni-f.dk/", titleSelector: "h1", read: readNyborg,
  }],
  ["dk-slotsoebadet", {
    code: "621", operator: "", name: "Slotsøbadet", title: "Bassiner", titleSelector: "article.main_article h1",
    url: "https://akturum.dk/slotssobadet/bassiner/", website: "https://akturum.dk/slotssobadet/", read: readSlotsoebadet,
  }],
  ["dk-gigantium-svoemmehal", {
    code: "851", operator: "Aalborg Kommune", name: "Gigantium Svømmehal", title: "Velkommen til Gigantium Svømmehal", titleSelector: "h3",
    url: "https://gigantium.dk/svoemmehal/", lapHeading: "25 meter-bassin", sauna: "Familiesauna", read: readAalborg,
    pools: [leisure("Børnebassin"), leisure("Babybassin"), leisure("Familiebassin"), leisure("Varmtvandsbassin"),
      { heading: "Springbassin", name: "Springbassin", kind: "diving" }],
  }],
  ["dk-haraldslund-vand-og-kulturhus", {
    code: "851", operator: "Aalborg Kommune", name: "Haraldslund Vand- og Kulturhus", title: "Vand & udeområde", titleSelector: "h1",
    url: "https://haraldslund.com/vand-wellness/", website: "https://haraldslund.com/",
    lapHeading: "25 meter bassin", sauna: "Wellnesssauna", read: readAalborg,
    pools: [leisure("Babybassin"), leisure("Varmtvandsbassin"),
      { heading: "Koldtvandskar", name: "Koldtvandsbassin", kind: "leisure" }],
  }],
  ["dk-birkeroed-svoemmehal", {
    code: "230", operator: "Rudersdal Kommune", name: "Birkerød Svømmehal", title: "Birkerød Svømmehal | Rudersdal Kommune", titleSelector: "title",
    url: "https://rudersdal.dk/kultur-og-fritid/svoemmehaller/birkeroed-svoemmehal",
    website: "https://rudersdal.dk/kultur-og-fritid/idraetsanlaeg/birkeroed-idraetscenter", read: readBirkerød,
  }],
  ["dk-skansen-svoemmehal", {
    code: "851", operator: "Nørresundby Idrætscenter", name: "Skansen Svømmehal", title: "Svømmehal med 50 meter bassin og Fun for børn", titleSelector: "h1",
    updatedTitle: "Svømmehal til længder, leg og ro",
    url: "https://oplevskansen.dk/Svoemmehal.aspx", website: "https://oplevskansen.dk/", read: readSkansen,
  }],
  ["dk-fredericia-idraetscenter", {
    code: "607", operator: "Fredericia Idrætscenter", name: "Fredericia Idrætscenter", title: "Svømmehal og sauna i Fredericia", titleSelector: "h2",
    url: "https://www.fic.dk/da/svoem-leg/svoemmehal-sauna", website: "https://www.fic.dk/da", read: readFredericia,
  }],
  ["dk-vaerloese-svoemmehal", {
    code: "190", operator: "Furesø Kommune", name: "Værløse Svømmehal", title: "Værløse Svømmehal - Bassiner", titleSelector: "h1",
    url: "https://godadgang.dk/faktaark/vaerloese-svoemmehal-bassiner-6295", allowMissingCanonical: true,
    website: "https://www.furesoe.dk/oplevelser/idraets-og-motionsanlaeg/svoemmehaller-i-furesoe-kommune", read: readVaerloese,
  }],
]);

const accessProof = new Map([
  ["dk-fredericia-idraetscenter", {
    url: "https://www.fic.dk/da/svoem-leg/faciliteter/handicapfaciliteter", title: "Handicapfaciliteter",
    proof: /Lift til varmtvandsbassin: Direkte adgang fra handicapomklædningsrum til bassin/u,
  }],
  ["dk-slotsoebadet", {
    url: "https://akturum.dk/slotssobadet/handicapforhold/", title: "Handicap-forhold",
    proof: /Det er muligt som handicappet at komme i en del af vore bassiner via mobil lift/u,
  }],
]);

function odenseVenue(slug, title, pools) {
  return { code: "461", operator: "Odense Idrætspark", name: slug === "universitetet" ? "Universitetets Svømmehal" : title + " Svømmehal",
    title: "Svømmehallen " + title, url: odense + slug, pools, read: readOdense };
}

function vejleVenue(name, url, proof, website) {
  return { code: "630", operator: "Vejle Kommune", name, title: name, url, website, proof, read: readVejle };
}

function readOdense($, venue) {
  const cards = $("main .fact").toArray().map(card => {
    const [heading, subtitle] = $(card).children("h2").toArray().map(node => normalize($(node).text()));
    return { heading, subtitle, values: $(card).find("h3").toArray().map(node => normalize($(node).text())) };
  });
  const pools = venue.pools.map(({ heading, name, length, kind }) => {
    const matches = cards.filter(card => card.heading === heading);
    const values = matches[0]?.values ?? [];
    if (matches.length !== 1 || length && !values.some(value => value.startsWith(length + " m x "))) {
      throw new Error("Missing Odense basin card or published length for " + heading);
    }
    // The operator card separates dimensions in metres from water depth
    // in centimetres. Area-only descriptions are not length measurements;
    // the University's separate variable-floor text is not the fixed
    // competition-basin depth.
    const dims=values.map(v=>/^(\d+(?:,\d+)?) m x (\d+(?:,\d+)?) m$/u.exec(v)).filter(Boolean);
    const depths=values.map(v=>/^(\d+) cm(?: - (\d+) cm)?$/u.exec(v)).filter(Boolean);
    if(dims.length>1||depths.length>1)throw Error("Ambiguous Odense basin dimensions");
    const number=x=>Number(x.replace(",","."));
    const width=dims[0]&&length===number(dims[0][1])?number(dims[0][2]):undefined;
    const depth=depths[0]?[number(depths[0][1])/100,number(depths[0][2]??depths[0][1])/100]:undefined;
    if(width!==undefined&&!(width>0&&width<100)||depth&&!(depth[0]>=0&&depth[0]<=depth[1]&&depth[1]<=10))
      throw Error("Invalid Odense basin dimensions");
    return { name, kind, length, ...(width!==undefined&&{width}), ...(depth&&{depth}),
      temperature: waterTemperature(values, /^(\d{2}(?:,\d)?)° C$/u) };
  });
  const amenities = {
    divingTower: cards.some(card => card.heading === "Konkurrencebassin" &&
      card.subtitle === "- med 1 og 3 meter vipper, samt 5 meter udspringsplatform"),
    accessible: cards.some(card => card.heading === room && card.values.some(value => /^Lift(?:e ved bassinerne| ved bassin placeret)/u.test(value))),
    gym: cards.some(card => card.heading === "Motionsrum" && /fri afbenyttelse|svømmebillet for adgang/u.test(card.subtitle ?? "")),
    relaxArea: cards.some(card => card.heading === "Relax Balkon" && card.subtitle === "- en sand wellness oase"),
  };
  return { pools, amenities };
}

function waterTemperature(values, pattern) {
  const matches = values.map(value => pattern.exec(value)).filter(Boolean);
  const number = Number(matches[0]?.[1].replace(",", "."));
  if (matches.length !== 1 || number < 5 || number > 42) throw new Error("Missing or ambiguous basin water temperature");
  return number;
}

function readMaglegaardsbadet($) {
  const lines = $("main p, main li").toArray().map(node => normalize($(node).text()));
  if (!lines.includes("Bassinlængde: 25 meter")) throw new Error("Missing Maglegårdsbadet basin length");
  return {
    pools: [{ name: lap25.name, kind: lap25.kind, length: 25, temperature: waterTemperature(lines, /^Vandtemperatur: (\d{2}) grader$/u) }],
    memberSwimming: lines.some(line => line.includes("For at svømme i Maglegårdsbadet skal man have købt månedsabonnement eller klippekort.")),
    amenities: {
      accessible: lines.some(line => line.includes("lift til at assistere i og op af vandet")),
      sauna: lines.some(line => line.includes("omklædningsfaciliteter med saunaer")),
    },
  };
}

function readRoskildebadet($) {
  const definitions = [
    ["50 meter bassin", "50 meter bassin", "lap", 50, "20 x 50 meter"],
    ["25 meter bassin", "25 meter bassin", "lap", 25, "25 x 11 meter"],
    ["Terapi bassin", "Terapibassin", "leisure"], ["Fun bassinet", "Aktivitetsbassin", "leisure"],
    ["Børnebassinet", "Børnebassin", "leisure"], ["Det dybe varmtvandsbassin/babybassinet", "Babybassin", "leisure"],
    ["Koldtvandskar", "Koldtvandsbassin", "leisure"],
  ];
  const cards = $("main .c-block-list-text-media").toArray().map(card => ({
    heading: normalize($(card).find("h2").text()), lines: $(card).find("li").toArray().map(node => normalize($(node).text())),
  }));
  const pools = definitions.map(([heading, name, kind, length, dimensions]) => {
    const matches = cards.filter(card => card.heading === heading);
    const values = matches[0]?.lines ?? [];
    if (matches.length !== 1 || dimensions && !values.includes(dimensions)) throw new Error("Missing Roskilde basin card: " + heading);
    return { name, kind, length, temperature: waterTemperature(values, /^(\d{2}) grader$/u) };
  });
  return { pools, amenities: {
    accessible: cards.some(card => card.heading === "Terapi bassin" && card.lines.includes("Mulighed for lift")),
  } };
}

function readVejle($, venue) {
  if (!$("main p").toArray().some(node => venue.proof.test(normalize($(node).text())))) {
    throw new Error("Missing official Vejle basin description");
  }
  // The Børkop timetable verifies the destination using its single lap basin.
  return { pools: [{ name: lap25.name, kind: lap25.kind, length: 25 }], amenities: {} };
}

function readNyborg($) {
  const lines = $(".elementor-widget-text-editor p, .elementor-icon-list-items li").toArray().map(node => normalize($(node).text()));
  if (!lines.includes("2 stk. 25-meter bassiner")) throw new Error("Missing Nyborg basin length");
  const definitions = [
    ["Sportsbassin", "lap", 25], ["Vippebassin", "diving"], ["Badeland", "leisure"], ["Spabad", "leisure"], ["Børnebassin", "leisure"],
  ];
  const pools = definitions.map(([name, kind, length]) => ({
    name, kind, length, temperature: waterTemperature(lines, new RegExp("^" + name + ", (\\d{2}(?:,\\d)?) grader\\.$", "u")),
  }));
  return { pools, amenities: {
    accessible: lines.includes("Mobile handicaplifte ved bassinområder"),
    sauna: lines.includes("Sauna i hhv. herre- og dame omklædningsrum"),
    hotTub: lines.includes("Spabad"),
  } };
}

function readSlotsoebadet($) {
  const lines = $("article.main_article .subpage_hero li").toArray().map(node => normalize($(node).text()));
  const definitions = [
    ["Konkurrencebassinet", "lap", 25], ["Træningsbassinet", "lap", 25], ["Øvebassinet", "teaching", 12.05],
    ["Varmtvandsbassinet", "leisure", 12.5], ["Børnebassinet", "leisure"], ["Morskabsbassinet", "leisure"], ["Spabadet", "leisure"],
  ];
  const pools = definitions.map(([label, kind, length]) => {
    const matches = lines.filter(line => line.startsWith(label + ": "));
    const lengthText = String(length).replace(".", ",") + " meter";
    if (matches.length !== 1 || length && !matches[0].includes(lengthText)) throw new Error("Missing Slotssøbadet basin card for " + label);
    const match = /temperatur på (cirka )?(\d{2}(?:,\d)?)° C/u.exec(matches[0]);
    const value = Number(match?.[2].replace(",", "."));
    if (!(value >= 15 && value <= 42)) throw new Error("Missing Slotssøbadet water temperature for " + label);
    return { name: label.replace(/et$/u, ""), kind, length, ...(match[1] ? { approximate: value } : { temperature: value }) };
  });
  return { pools, amenities: {
    hotTub: true,
  } };
}

function readAalborg($, venue) {
  $("li.facilitet script, li.facilitet style, li.facilitet template").remove();
  const cards = $("li.facilitet").toArray().map(card => ({
    heading: normalize($(card).find(".title h3").text()),
    text: $(card).text().replace(/\s+/gu, " ").trim(),
  }));
  const pools = [{ ...lap25, heading: venue.lapHeading }, ...venue.pools].map(({ heading, name, kind, length }) => {
    const matches = cards.filter(card => card.heading === heading);
    const temperatures = [...(matches[0]?.text ?? "").matchAll(/(?:Temperatur\s+(\d{1,2}) °C|Grader\s+(\d{1,2})(?=\s|$))/gu)];
    const temperature = Number(temperatures[0]?.[1] ?? temperatures[0]?.[2]);
    if (matches.length !== 1 || temperatures.length !== 1 || !(temperature >= 5 && temperature <= 42)) {
      throw new Error("Missing or ambiguous Aalborg water temperature for " + heading);
    }
    return { name, kind, length, temperature };
  });
  return { pools, amenities: { sauna: cards.some(card => card.heading === venue.sauna) } };
}

function articleLines($, selector) {
  return $(selector).toArray().map(node => normalize($(node).text()));
}

function readBirkerød($) {
  const lines = articleLines($, "article p, article li");
  if (!lines.some(line => line.includes("Svømmehallen har et 25 meter bassiner og et varmtvandsbassin") &&
      line.includes("indrettet med handicaplift"))) throw new Error("Missing current Birkerød basin scope");
  const pools = [
    { name: lap25.name, kind: lap25.kind, length: 25, pattern: /^25m bassin er (\d{2}(?:,\d)?)-(\d{2}(?:,\d)?) grader$/u },
    { name: "Varmtvandsbassin", kind: "leisure", pattern: /^Varmtvandsbassin er (\d{2})-(\d{2}) grader$/u },
  ].map(({ pattern, ...pool }) => {
    const matches = lines.map(line => pattern.exec(line)).filter(Boolean);
    const range = matches[0]?.slice(1).map(value => Number(value.replace(",", ".")));
    if (matches.length !== 1 || range[0] < 15 || range[1] > 42 || range[0] > range[1]) {
      throw new Error("Missing Birkerød water temperature for " + pool.name);
    }
    return { ...pool, temperature: range };
  });
  return { pools, amenities: {
    accessible: lines.some(line => /Ved varmtvandsbassinet er der en lift, der gør det muligt/u.test(line)),
    sauna: lines.some(line => line.includes("I svømmehallen finder du også sauna")),
  } };
}

function readSkansen($, venue) {
  if (normalize($("h1").text()) === venue.updatedTitle) {
    $("style,script,noscript,svg,header,footer,nav,template,[hidden],[inert],[aria-hidden=true i]").remove();
    $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(node).attr("style"))).remove();
    // Each activity group owns its own list. Require the exact labelled
    // basin before associating the cold-water range or an age limit with it.
    const group = (heading, expected) => {
      const card = $("li > h3").filter((_, node) => normalize($(node).text()) === heading);
      const list = card.next("ul").children("li").toArray().map(node => normalize($(node).text()));
      if (card.length !== 1 || !expected.every(name => list.filter(item => item === name).length === 1)) {
        throw new Error("Missing Skansen basin details for " + heading);
      }
    };
    const family = ["Familiebassin", "Strømbassin", "Småbørns- og babybassin"];
    group("Fun: leg for hele familien", family);
    group("Relax: ro for voksne fra 18 år", ["Varmtvandsbassin", "”Svends Kar” (13 til 14 grader)",
      "Biosauna", "Udendørs varmtvandsbassin (åbner kl. 14.00 på hverdage)"]);
    group("50-meterbassin: motion og vipper", ["8 svømmebaner"]);
    group("Terapibassin: 35 grader til de mindste", ["35 grader varmt vand"]);
    return { pools: [
      { name: "50 m bassin", kind: "lap", length: 50, lanes: 8 },
      { name: "Terapibassin", kind: "leisure", temperature: 35 },
      ...family.map(name => ({ name, kind: "leisure" })),
      { name: "Varmtvandsbassin (18+)", kind: "leisure" },
      { name: "Svends Kar (18+)", kind: "leisure", temperature: [13, 14] },
      { name: "Udendørs varmtvandsbassin (18+, hverdage fra kl. 14)", kind: "leisure" },
    ], amenities: { sauna: true, relaxArea: true } };
  }
  const lines = articleLines($, "h3, h4, p, li");
  if (!lines.some(line => line.startsWith("50 meter bassin: motion og vipper")) ||
      !lines.some(line => line.startsWith("Terapibassin: 35 grader til de mindste"))) {
    throw new Error("Missing Skansen swimming and therapy basin descriptions");
  }
  return { pools: [
    { name: "50 m bassin", kind: "lap", length: 50 }, { name: "Terapibassin", kind: "leisure", temperature: 35 },
  ], amenities: {
    sauna: lines.includes("Biosauna"),
    relaxArea: lines.some(line => line.startsWith("Relax: ro for voksne fra 18 år")),
  } };
}

function readFredericia($) {
  const lines = articleLines($, ".paragraph p, .paragraph li");
  if (!lines.some(line => line.startsWith("25 meter bassin med seks baner og 2,1 meter dybde"))) {
    throw new Error("Missing Fredericia lap basin length");
  }
  return { pools: [{ name: lap25.name, kind: lap25.kind, length: 25 }], amenities: {
    sauna: lines.some(line => line.includes("vores saunaområde med både dampbad og biosauna")),
    cafe: lines.some(line => line.includes("byder vores café Klubhuset på")),
  } };
}

function readVaerloese($) {
  const lines = articleLines($, "p");
  const poolGuide = lines.find(line => line.startsWith("Værløse Svømmehal har flere basinner."));
  if (!poolGuide || !poolGuide.includes("I relax afdelingen finder du:")) throw new Error("Missing Værløse pool areas");
  const [publicPools, wellness] = poolGuide.split("I relax afdelingen finder du:");
  const pools = [
    ["25 m bassin", "lap", 25, /svømme- og undervisningsbassin\. Bassinet er 25 m langt[^•]*?Vandtemperaturen er (\d{2},\d) C/u],
    ["Aktivitetsbassin", "leisure", 16, /Morskabs- og undervisningsbassin\. Bassinet er 16 m langt[^•]*?vandtemperaturen er (\d{2},\d) o C/u],
    ["Soppebassin", "leisure", 13.5, /Småbørnsbassin\. Bassinet er 13,5 m langt[^•]*?vandtemperaturen er (\d{2},\d) o C/u],
  ].map(([name, kind, length, pattern]) => {
    const temperature = Number(pattern.exec(publicPools)?.[1].replace(",", "."));
    if (!(temperature >= 15 && temperature <= 42)) throw new Error("Missing Værløse water temperature for " + name);
    return { name, kind, length, temperature };
  });
  return { pools, amenities: {
    accessible: wellness.includes("Der er desuden en lift i tilknytning til bassinet."),
    sauna: wellness.includes("Sauna med 90 graders varme"),
  } };
}

export function applyMunicipalPoolAccess(evidence, section, html, checkedAt) {
  const $ = load(html);
  const canonical = $('link[rel="canonical"]').attr("href");
  const previous = section.amenities.accessible;
  if (canonical !== evidence.url || $("h1").toArray().filter(node => normalize($(node).text()) === evidence.title).length !== 1 ||
      !articleLines($, "p, li").some(line => evidence.proof.test(line))) {
    throw new Error("Municipal pool lift evidence changed");
  }
  const protectedSource = prior => prior && (prior.url !== evidence.url || Date.parse(prior.checkedAt) > Date.parse(checkedAt));
  if (previous?.available === false || protectedSource(previous?.source) || protectedSource(section.sources.accessibility)) return;
  const source = { url: evidence.url, checkedAt };
  section.amenities.accessible = { ...previous, available: true, source };
  section.sources.accessibility = source;
}

export function municipalPoolFilterSource(market, facility, section) {
  const venue = venues.get(facility.id);
  if (market === "dk" && venue && facility.name === venue.name && facility.municipalityCode === venue.code &&
      facility.operator === venue.operator && facility.id === section.id && section.website === (venue.website ?? venue.url) &&
      section.environment === "indoor" && !section.reservationOnly) return { ...venue, access: accessProof.get(facility.id) };
}

function visibleProgramme($) {
  $("style,script,noscript,svg,header,footer,nav,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(e).attr("style"))).remove();
  $("br,p,li,div,tr,td,th").each((_,e)=>{$(e).before(" ").after(" ");});
  return normalize($("body").text());
}

function readSnedsted($) {
  const body = visibleProgramme($);
  if (!body.includes("Snedsted Hallen") || !body.includes("Sauna i begge omlædningsrum Udspringstårn 1 meter vippe") ||
      !body.includes("Billetter til svømmehallen skal købes i sportscaféen.") ||
      /lukket|ude af drift|fjernet/iu.test(body)) throw Error("Snedsted facilities changed");
  return {amenities:{sauna:true,divingTower:true,cafe:true}};
}

function readRoedby($) {
  const body = visibleProgramme($);
  if (!$("a[href*='Roedby%20Svoemmehal']").length || !body.includes("Åbningstider / Opening hours") ||
      !/Mandag \/ Monday .+?17\.45-18\.30 Aquatræning Tirsdag/u.test(body) ||
      /aflyst|ophørt|ingen aquatræning/iu.test(body)) throw Error("Rødby aquatic class evidence changed");
  return {amenities:{classes:true}};
}

function readGudenaa($) {
  const body = visibleProgramme($);
  if (!body.includes("Svømmehallen i Gudenåcenteret") || !body.includes("længde på 25 meter og har 6 svømmebaner") ||
      !body.includes("Gudenåcenterets børnebassin er 12,5 m.") || !body.includes("Der er sauna i begge baderum.") ||
      /sauna[^.]{0,40}(?:lukket|ude af drift)/iu.test(body)) throw Error("Gudenåcenteret facilities changed");
  return {pools:[{name:"25 m bassin",kind:"lap",length:25,lanes:6},{name:"Lille bassin",kind:"leisure",length:12.5}],
    amenities:{sauna:true}};
}

function recordAmenities(section,amenities,source,canUpdate) {
  for (const [key, supported] of Object.entries(amenities)) {
    const previous = section.amenities[key];
    if (supported && previous?.available !== false && canUpdate(previous?.source, [source.url])) {
      section.amenities[key] = { ...previous, available: true, source };
    }
  }
}

export function applyMunicipalPoolFilters(venue, section, html, checkedAt) {
  const $ = load(html);
  const canonicals = $('link[rel="canonical"]');
  const canonical = canonicals.attr("href");
  const titles = $(venue.titleSelector ?? "main h1").filter((_, node) =>
    [venue.title, venue.updatedTitle].includes(normalize($(node).text())));
  if (titles.length !== 1 || canonicals.length > 1 ||
      (venue.code !== "461" && !venue.allowMissingCanonical || canonical) && canonical !== venue.url) {
    throw new Error("Municipal pool filter source identity changed");
  }
  const { pools, amenities, memberSwimming } = venue.read($, venue);
  const source = { url: venue.url, checkedAt };
  const canUpdate = (previous, urls) => !previous || urls.includes(previous.url) &&
    Date.parse(previous.checkedAt) <= Date.parse(checkedAt);
  if (venue.amenitiesOnly) return recordAmenities(section,amenities,source,canUpdate);
  const managed = section.pools.every(existing =>
    pools.some(pool => pool.name === existing.name && pool.kind === existing.kind && (pool.length === existing.length ||
      (venue.read===readGudenaa && existing.length===undefined))) &&
    !existing.restricted && existing.swimLength === undefined);
  if (!managed || new Set(section.pools.map(pool => pool.name)).size !== section.pools.length) {
    throw new Error("Municipal catalogue basin layout changed");
  }
  const lapSource = section.pools.find(pool => pool.kind === "lap")?.lanesSource?.url;
  const federation = lapSource?.startsWith("https://svomning.dk/haller/haller_info.php?") ? lapSource : "";
  // Do not stamp an unreproduced/conflicting independently measured
  // dimension just because the temperature or another basin is confirmed.
  const geometrySafe=venue.read!==readOdense||section.pools.every(existing=>{
    const observed=pools.find(p=>p.name===existing.name);
    return ["width","depth"].every(key=>existing[key]===undefined||JSON.stringify(existing[key])===JSON.stringify(observed?.[key]));
  });
  const geometryOwned=geometrySafe&&canUpdate(section.sources.poolMeasurements,[source.url,venue.earlierMeasurements,federation]);
  for (const { temperature, approximate, length, lanes, width, depth, ...fact } of pools) {
    let pool = section.pools.find(existing => existing.name === fact.name);
    if (!pool) {
      pool = { ...fact, ...(length && { length }) };
      section.pools.push(pool);
    }
    if (length && !pool.length && canUpdate(section.sources.poolMeasurements,[source.url])) pool.length = length;
    if(geometryOwned){
      if(width!==undefined&&pool.width===undefined)pool.width=width;
      if(depth!==undefined&&pool.depth===undefined)pool.depth=depth;
    }
    if (lanes && canUpdate(pool.lanesSource,[source.url])) Object.assign(pool,{lanes,lanesSource:source});
    if (temperature !== undefined && !pool.temperatureMinimumSource && pool.temperatureApproximate === undefined &&
        canUpdate(pool.temperatureSource, [source.url])) {
      pool.temperature = Array.isArray(temperature) ? temperature : [temperature, temperature];
      pool.temperatureSource = source;
    }
    if (approximate !== undefined && pool.temperature === undefined && !pool.temperatureMinimumSource &&
        canUpdate(pool.temperatureSource, [source.url])) {
      pool.temperatureApproximate = approximate;
      pool.temperatureSource = source;
    }
  }
  if (geometryOwned) {
    section.sources.poolMeasurements = source;
  }
  if (memberSwimming && canUpdate(section.sources.membership, [source.url])) {
    section.memberSwimming = true;
    section.sources.membership = source;
  }
  recordAmenities(section,amenities,source,canUpdate);
  const area = venue.read === readOdense ? "main " : "";
  retireDanishBoardClaim(section, source, articleLines($, area + ":is(p, li, h2, h3, h4)").join(" "));
}
