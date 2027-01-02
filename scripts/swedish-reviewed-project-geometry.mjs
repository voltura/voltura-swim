import { load } from "cheerio";
import { createHash } from "node:crypto";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

// The pool builder identifies the completed installations by type, address,
// year and dimensions. Each row has also been checked against the current
// operator's exact pool list; never infer dimensions for a neighboring pool,
// multiple unnamed pools or an unfinished installation.
const entries = [
  ["willow-noory-spa", {
    website: "https://www.willowhotel.se/spa-pages/dagspa",
    project: 2426, title: "Herkules Hotel",
    address: "Herkules Viertel i.d. Hamngaten, 23102, Trelleborg, Schweden", year: "2025",
    // The project predates the hotel name: the municipality explicitly
    // identifies the completed Willow complex as the Herkules development.
    operator: "https://www.willowhotel.se/spa-pages/dagspa",
    operatorTitle: "Dagspa i Skåne med havsutsikt i Trelleborg | Willow Hotel, WorldHotels Crafted",
    operatorHeading: "Dagspa i Skåne",
    operatorProof: [
      "Tillgång till två varma utomhuspooler (varav en bubbelpool), varm inomhuspool, torrbastu, ångbastu",
      "Noory Spa & Pool Club ligger på 9:e våningen på Willow Hotel, med utsikt både mot norr och söder. Adressen är Corfitz-Beck-Friisgatan 2 i Trelleborg",
    ],
    identity: {
      operator: "https://trelleborgvaxer.se/projekt/hotel-willow-och-nya-kommunhuset/",
      operatorTitle: "Hotel Willow och nya kommunhuset - Trelleborg växer",
      operatorHeading: "Hotel Willow och nya kommunhuset",
      operatorProof: [
        "I korsningen Hamngatan och Corfitz Beck-Friisgatan står nu Trelleborgs högsta byggnad färdig.",
        "Byggnaden ligger i kvarteret Herkules",
        "Våren 2026 stod kommunhuset färdigt och i juni samma år öppnade hotellet.",
      ],
    },
    pools: [
      ["Inomhuspool", "leisure", "Hotel Hallenbecken", "5,7 x 2,4 m"],
      ["Uppvärmd utomhuspool", "leisure", "Dachterrassenbecken", "6,5 x 3 m"],
      ["Bubbelpool utomhus", "leisure", "Warmsprudelbecken", "3,6 x 2,25 m"],
    ],
  }],
  ["froso-park-spa", {
    website: "https://www.frosoparkhotel.se/spa/", project: 2320, title: "Frösö Park Hotel & Spa",
    address: "Cronstads väg 2, 83256, Frösön, Schweden", year: "2015",
    operator: "https://www.frosoparkhotel.se/spa/fornimmelser/",
    pools: [
      ["Tjärnen (inomhuspool)", "leisure", "Hotel Hallenbecken", "8,9 x 2,8 m"],
      ["Sjön (utomhuspool)", "leisure", "Außenbecken", "3,25 x 5,55 m"],
    ],
  }],
  ["marholmen-spa", {
    website: "https://marholmen.se/marholmen-spa/dagspa/", project: 2584, title: "Marholmen Hotel",
    address: "Marholmen 1, 76192, Norrtälje, Schweden", year: "2026",
    operator: "https://marholmen.se/marholmen-spa/",
    pools: [["Infinitypool utomhus", "leisure", "Hotel Freibecken", "10 x 3 m"]],
  }],
  ["frost-spa-hundfjallet", {
    website: "https://www.skistar.com/sv/boende/hotel-lodge/skistar-lodge-hundfjallet/frost-pool-sauna/",
    project: 2278, title: "Hundfjallscenter", address: "Hundfjällsvägen 14, 780 67, Sälen, Schweden", year: "2021",
    pools: [["Utomhuspool", "leisure", "Hotel Freibecken", "11,55 x 4,3 m"]],
  }],
  ["vimmerby-stadshotell-spa", {
    website: "https://www.vimmerbystadshotell.se/dagspaspaket", project: 2393, title: "Best Western Stadshotel",
    address: "Stora Torget 9, 59837, Vimmerby, Schweden", year: "2023",
    operator: "https://enviroprocess.com/reference/vimmerby-spa",
    pools: [
      ["Stilla inomhuspool", "leisure", "Hotel Hallenbecken", "3,1 x 2,5 m"],
      ["Bubbelpool", "leisure", "Warmsprudelbecken", "2 x 2 m"],
    ],
  }],
  ["malandsbadet", {
    website: "https://sundsvall.se/kommun/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/utomhuspooler#h-Malandsbadet",
    project: 2475, title: "Malandsbadet Sundsbruk", address: "Johannedalsvägen 55, 86336, Sundsbruk, Schweden", year: "2025",
    pools: [["Motionsbassäng", "lap", "Mehrzweckbecken", "25 x 14,6 m"]],
  }],
  ["jacyz-pachanga-pool-club", {
    website: "https://booking.jacyzhotel.com/sv/extras/6284b530-e785-4dab-a132-881302f71faa",
    project: 2402, title: "Jacy’z", address: "Drakegasse 6-10, 41250, Göteborg, Schweden", year: "2022",
    operator: "https://jacyzhotel.com/pams-pool-deck-lounge/",
    pools: [["PAM’s, utomhuspool", "leisure", "Dachterrassenbecken", "10,5 x 2,85 m"]],
  }],
  ["nynas-havsbad-spa", {
    website: "https://nynashavsbad.se/sv/spa-bad", project: 1782, title: "Nynäs Havsbad",
    address: "Strandgaardvägen 9-13, 14934, Nynäshamn, Schweden", year: "2012",
    operator: "https://nynashavsbad.se/sv/om-badet",
    outside: true,
    pools: [["Varm sittpool utomhus", "leisure", "Whirlpool", "5,91 x 4,72 m"]],
  }],
  ["selma-spa-sunne", {
    website: "https://selmaspa.se/dagspa-selma-spa-sunne/",
    source: "https://poolwater.se/spa-och-hotell/selma-spa/", title: "Selma Spa", year: "2019",
    operator: "https://selmaspa.se/spa-i-varmland/vara-pooler-bastur/",
    proof: [
      "Selma Spa är ett av nordens största spahotell och har under 2019 byggt ut och utvecklat sin utomhusdel. Anläggningen har byggts ut med två nya varma pooler i rostfritt stål och nya utomhusmiljöer att slappna av i.",
      "Den större utomhuspoolen är 11 x 5 m och har ett djup på 1,25 m. Längs ena kortsidan har poolen infinitykant med utsikt över Fryken.",
      "Den lite mindre poolen är 4 x 5 m och grundare. Poolen har en lite högre kant att luta huvudet mot.",
    ],
    pools: [
      ["Infinitypool", "leisure", "large outdoor infinity", "11 x 5 m"],
      ["Varma källan", "leisure", "smaller outdoor pool", "4 x 5 m"],
    ],
    depthByPool: {"Infinitypool": [1.25,1.25]},
  }],
  ["fagelbro-sateri", {
    website: "https://www.fagelbrosateri.se/spa/besok-oss-over-dagen/",
    source: "https://poolwater.se/spa-och-hotell/fagelbrohus/", title: "Fågelbrohus", year: "2019",
    operator: "https://www.fagelbrosateri.se/spa/",
    proof: [
      "Fågelbrohus har under 2019 utvecklat sitt spa med en ny varmkälla utomhus. Poolwater har levererat stålpool och vattenrening till utbyggnationen.",
      "Den nya poolen har utförts i rostfritt stål med storleken 9 x 2,6 m (invändigt) och ett djup på 1,3 m.",
    ],
    pools: [["Uppvärmd utomhuspool", "leisure", "outdoor warm pool", "9 x 2,6 m"]],
    depthByPool: {"Uppvärmd utomhuspool": [1.3,1.3]},
  }],
  ["badhotellet-tranas-spa", {
    website: "https://badhotellet.com/dagspapaket/",
    source: "https://poolwater.se/spa-och-hotell/badhotellet-i-tranas/", title: "Badhotellet i Tranås",
    operator: "https://badhotellet.com/spapaket_erbjudanden/familjepaket-under-lov/",
    proof: [
      "På Badhotellet i Tranås har vi projekterat och installerat en ny rostfri utomhuspool.",
      "Poolen är 9 x 2,6 m (inv) med infinitykant, sittbänkar med luftmassage, integrerad trappa längs långsida och bassängtäcke som är dolt under en sittbänk.",
    ],
    pools: [["Champagnepoolen utomhus", "leisure", "outdoor champagne pool", "9 x 2,6 m"]],
  }],
  ["villa-lovik-spa", {
    website: "https://www.lovik.se/spa/",
    source: "https://www.hogsbyrf.se/api/projects.php",
    display: "https://www.hogsbyrf.se/referenser",
    title: "Villa Lovik Spa", projectId: "Villa Lovik Spa",
    proof: [
      "Infinity-varmvattenpool på 38°C med helautomatisk vattenrening. Poolen 7,0x3,0m djup 1,4m levererades färdig från fabrik med kakel, överloppsrännor och lamellpooltäckning.",
    ],
    pools: [["Uppvärmd utomhuspool", "leisure", "outdoor infinity pool", "7,0 x 3,0 m"]],
    depthByPool: {"Uppvärmd utomhuspool": [1.4,1.4]},
  }],
  ["aminne-bassang", {
    website: "https://www.aminnefritid.se/aktiviteter.html",
    source: "https://camping.se/sv/campingar/3239/Aminne-Fritid-Havsbad",
    // Camping.se explicitly states that member operators author and maintain
    // their own descriptions (https://camping.se/sv/om/om-campingse).
    memberListing: true, sourceTitle: "Åminne Fritid & Havsbad - SLITE - Gotland | Camping.se",
    sourceHeading: "Åminne Fritid & Havsbad",
    sectionAddress: "Gothem Åminnevägen 2",
    operator: "https://www.aminnefritid.se/aktiviteter.html", operatorCanonical: "",
    operatorTitle: "Åminne – Aktiviteter", operatorHeading: "",
    operatorProof: [
      "Poolen ligger vid restarangen, fri för incheckade gäster på Åminne Fritid & Havsbad",
    ],
    proof: [
      "Här finns restaurang med fullständiga rättigheter, kiosk, swimmingpool 10x5 m, bangolf och cykeluthyrning.",
      "Kontakt Åminne Fritid & Havsbad Gothem Åminnevägen 2",
    ],
    pools: [["Utomhusbassäng", "leisure", "single pool at the campsite restaurant", "10 x 5 m"]],
  }],
  ["hotel-tylosand-spa", {
    website: "https://www.tylosand.se/spa-traning/spa/om-the-spa",
    source: "https://www.steelpool.se/en/projects/tylosand/",
    sourceTitle: "Tylösand | Steelpool", sourceHeading: "Tylösand", year: "2024",
    operator: "https://www.tylosand.se/spa-traning/spa/om-the-spa",
    operatorTitle: "The Spa på Hotel Tylösand",
    operatorCanonical: "https://www.tylosand.se:80/spa-traning/spa/om-the-spa",
    operatorHeading: "THE SPA MAXAR VÄLBEFINNANDET",
    operatorProof: [
      "På entréplan hälsas du välkommen in i poolområdet med den stora infinitypoolen, bubbelpooler, gemensam bastu och kallbad.",
      "Poolbion bjuder på fantastiska bild- och ljudupplevelser en eller flera gånger om dagen och under övrig tid skapar fiberoptisk teknik i det svarta taket stämningsfulla mönster i rummet och på vattenytan i poolen.",
    ],
    proof: [
      "In connection with the renovation of their spa, we had the honor to contribute with a beautifully designed indoor pool.",
      "we elevated the pool for an infinity feel and provided it with exclusive underwater lighting.",
      "fiber optic technology was installed in the ceiling to create beautiful patterns in the room and on the water surface.",
      "Pool Dimensions: 16 x 8 x 1,2-1,4 m",
      "Year of Construction: 2024 Client: Hotel Tylösand",
    ],
    pools: [["Infinitypool med poolbio", "leisure", "indoor infinity pool with fibre optic ceiling", "16 x 8 m"]],
    depth: [1.2,1.4],
  }],
  ["bredbyns-simhall", {
    website: "https://www.ornskoldsvik.se/fritid-och-kultur/idrott-och-motion/bada-och-simma",
    source: "https://extra.skr.se/download/18.45167e4317e2b341b24acd02/1642679562507/7585-197-6.pdf#page=23",
    documentSha: "acba923212b9d999f876a7c10c808d82757d3fc1143eac5a91484b0f37a628f8",
    title: "SKR:s dokumenterade simhallsrenovering", cacheDays: 180,
    operator: "https://www.ornskoldsvik.se/fritid-och-kultur/idrott-och-motion/bada-och-simma",
    // The signed-off SKR case report names both completed renovations and
    // separates Bredbyn's 20×6 from Husum's 20×8 metre basin on page 23.
    pools: [["Simbassäng", "lap", "Bredbyn's renovated pool", "20 x 6 m"]],
  }],
];
const rules = new Map(entries);
if (rules.size !== entries.length) throw new Error("Duplicate reviewed pool geometry");
const reference = project => "https://www.berndorf-baederbau.com/en/referenzen/" + project;
const normal = value => value.normalize("NFC").replace(/\s+/gu, " ").trim();

function metres(value) {
  const match = /^(\d+(?:,\d+)?) x (\d+(?:,\d+)?) m$/u.exec(value);
  if (!match) return undefined;
  const [length, width] = match.slice(1).map(s => Number(s.replace(",", "."))).sort((a,b) => b-a);
  return length > 0 && length <= 100 && width > 0 ? { length, width } : undefined;
}

const cardFields = ["Pool types", "Water surface", "Construction", "Dimensions", "Year of completion", "Construction time"];
export function verifiedProjectCards(html, rule) {
  const $ = load(html);
  if ($("head > title").length !== 1 || normal($("head > title").text()) !== rule.title + " | Berndorf Bäderbau" ||
      $('link[rel="canonical"]').length !== 1 || $('link[rel="canonical"]').attr("href") !== reference(rule.project) ||
      $("meta[http-equiv]").toArray().some(n => n.attribs["http-equiv"].trim().toLowerCase() === "refresh")) {
    throw new Error("Unrecognized pool builder project");
  }
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style"))).remove();
  if ($("h1").length !== 1 || normal($("h1").text()) !== rule.title || normal($("h1").next().text()) !== rule.address) {
    throw new Error("Wrong pool builder project title or location");
  }
  if (rule.outside && $("h1").parent().find("span").filter((_,e)=>normal($(e).text())==="Outdoor pool").length!==1) {
    throw new Error("Missing outdoor classification");
  }
  const parents = $("section div.grid").filter((_,e)=>$(e).children("div.border").length === 6);
  const cards = parents.toArray().map(e => {
    const data = $(e).children("div.border").toArray().map(n => [normal($(n).children().eq(0).text()), normal($(n).children().eq(1).text())]);
    if (data.length !== cardFields.length || !data.every(([k],i)=>k===cardFields[i])) {
      throw new Error("Unrecognized pool builder project card");
    }
    return Object.fromEntries(data);
  });
  return cards;
}

export function verifiedProjectDimensions(html, rule) {
  const cards = verifiedProjectCards(html,rule);
  return rule.pools.map(([name,kind,type,raw]) => {
    const matches = cards.filter(c=>c["Pool types"]===type && c["Year of completion"]===rule.year);
    // Exact edition and uniqueness are important: the manufacturer may
    // list multiple installations of the same pool type and later corrections.
    if (matches.length !== 1 || matches[0].Dimensions !== raw ||
        !/^(?:\d+(?:,\d+)?) m²$/u.test(matches[0]["Water surface"]) ||
        Number.parseFloat(matches[0]["Water surface"].replace(",", ".")) <= 0 ||
        !/^(?:New construction|Renovation)$/u.test(matches[0].Construction)) {
      throw new Error("Missing or ambiguous reviewed pool builder dimensions");
    }
    const size = metres(raw);
    if (!size) throw new Error("Invalid reviewed pool builder dimensions");
    return {name,kind,...size};
  });
}

// A completed work in a supplier's public portfolio can document geometry,
// but not today's water temperature, a different basin, or planned work.
export function verifiedSupplierDimensions(content, rule) {
  if (rule.documentSha) {
    if (!(content instanceof Uint8Array)||content.byteLength>6_000_000||
        createHash("sha256").update(content).digest("hex")!==rule.documentSha)throw new Error("Unrecognized fixed SKR edition");
    return rule.pools.map(([name,kind,,raw])=>{
      const size=metres(raw);
      if(!size)throw new Error("Invalid reviewed SKR measurement");
      return {name,kind,...size};
    });
  }
  if (typeof content !== "string" || content.length > 3_000_000) throw new Error("Unrecognized supplier project");
  let proofText;
  if (rule.projectId) {
    const records = JSON.parse(content);
    if (!Array.isArray(records)) throw new Error("Unrecognized public project inventory");
    const candidates = records.filter(r=>r?.id===rule.projectId || r?.name===rule.title);
    if (candidates.length!==1 || candidates[0].id!==rule.projectId || candidates[0].name!==rule.title ||
        candidates[0].category!=="pool" || typeof candidates[0].description!=="string") {
      throw new Error("Missing exact completed supplier project");
    }
    proofText = normal(candidates[0].description);
  } else {
    const article = nordicPageFingerprint(content, rule.source);
    if (rule.memberListing) {
      if (article.canonical!==rule.source||article.title!==rule.sourceTitle||
          article.headings.length!==1||article.headings[0]!==rule.sourceHeading)throw new Error("Wrong member-authored campsite identity");
      proofText=article.text;
    } else if (rule.sourceHeading) {
      const $=load(content);
      $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
      $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style"))).remove();
      if (article.canonical!==rule.source||article.title!==rule.sourceTitle||
          $("main h2").filter((_,e)=>normal($(e).text())===rule.sourceHeading).length!==1)throw new Error("Wrong Steelpool completed project identity");
      proofText=article.text.split("Want to know more?",1)[0];
    } else {
      if (article.canonical!==rule.source || article.title!==rule.title+" - Poolwater" ||
          article.headings.length!==1 || article.headings[0]!==rule.title) {
        throw new Error("Wrong supplier article identity");
      }
      // Related articles on this site are outside the completed installation's
      // main description. Do not match text only present in a related teaser.
      proofText=article.text.split("Teknisk information",1)[0].split("Liknande inlägg",1)[0];
    }
  }
  if (!rule.proof.every(p=>proofText.split(p).length===2)) throw new Error("Missing or repeated exact installation proof");
  return rule.pools.map(([name,kind,,raw])=>{
    const size=metres(raw);
    if (!size) throw new Error("Invalid reviewed supplier measurement");
    return {name,kind,...size};
  });
}

export function verifyCurrentPoolIdentity(content,rule) {
  const a=nordicPageFingerprint(content,rule.operator);
  if (![rule.operator,rule.operatorCanonical].includes(a.canonical)||
      a.title!==rule.operatorTitle||a.headings.filter(h=>h===rule.operatorHeading).length!==1||
      !rule.operatorProof.every(p=>a.text.split(p).length===2))throw new Error("Current operator does not corroborate the exact installed pool");
}

function targetPools(section, rule) {
  return rule.pools.map(([name,kind]) => {
    const matches = section.pools?.filter(p=>p.name===name&&p.kind===kind&&(p.quantity??1)===1);
    return matches?.length===1 ? matches[0] : undefined;
  });
}

// The builder documents all three completed installations as the same
// type, and today's public operator separately confirms precisely three
// warm springs. Their informal names are not published, so label dimensions
// as measured rather than guessing which pool is called what or assigning
// a jet/temperature feature to any individual basin.
const obie = {
  project:2351, title:"Hotel Draken Spa", address:"., 41300, Göteborg, Schweden", year:"2023",
  operator:"https://obiespa.se/om-oss",
  operatorTitle:"Om oss - Obie Spa",operatorHeading:"Om oss",
  operatorProof:[
    "Obie Spa ligger i Göteborg, Clarion Hotel Draken och är öppet både för dig som bor på hotellet och för dig som endast vill besöka Obie.",
    "Det finns tre varma källor i spat och ett tvagningsutrymme där man kan göra en sparitual för ansikte och händer.",
  ],
  measurements:[
    ["3,7 x 3,2 m","12 m²"],
    ["3 x 3,2 m","10 m²"],
    ["4,5 x 2,9 m","13 m²"],
  ],
};
const obieUrl=reference(obie.project);
const obiePools=obie.measurements.map(([raw])=>({
  name:"Varm källa ("+raw.replace(" x "," × ")+")",kind:"leisure",...metres(raw),
}));
export function verifiedObieDimensions(html) {
  const cards=verifiedProjectCards(html,obie);
  if(cards.length!==3||!obie.measurements.every(([raw,area])=>cards.filter(c=>
    c["Pool types"]==="Warmsprudelbecken"&&c["Year of completion"]===obie.year&&
    c["Construction"]==="New construction"&&c.Dimensions===raw&&c["Water surface"]===area).length===1))
    throw new Error("Missing exact set of three completed Draken spa basins");
  return obiePools.map(p=>({...p}));
}
function obieSectionIdentity(s){
  return s?.id==="obie-spa-goteborg"&&s.name==="Obie Spa"&&s.website===obie.operator&&
    s.address==="Olof Palmes plats 2"&&s.environment==="indoor";
}
function obieExactPools(s) {
  return s.pools?.length===3&&obiePools.every(p=>s.pools.filter(q=>
    q.name===p.name&&q.kind===p.kind&&q.length===p.length&&q.width===p.width&&(q.quantity??1)===1).length===1);
}
export function obieGeometryRoute(f,s) {
  if(f.id!=="obie-spa-goteborg"||f.name!=="Obie Spa"||f.operator!=="Clarion Hotel Draken"||
      f.municipalityCode!=="1480"||f.sections.length!==1||!obieSectionIdentity(s))return;
  const p=s.pools?.[0];
  const grouped=s.pools?.length===1&&p.name==="Tre varma källor"&&p.kind==="leisure"&&
    (p.quantity===undefined||p.quantity===3)&&Object.keys(p).every(k=>["name","kind","quantity"].includes(k));
  if(grouped||obieExactPools(s))return obieUrl;
}
async function collectObieGeometry(f,previous,stamp,fetchOfficial,trySource) {
  const s=f.sections[0];
  if(!obieGeometryRoute(f,s))return f;
  const source=s.sources?.poolMeasurements;
  const priorSource=obieSectionIdentity(previous)?previous.sources?.poolMeasurements:undefined;
  if([source,priorSource].some(v=>v&&(v.url!==obieUrl||!Number.isFinite(Date.parse(v.checkedAt))||Date.parse(v.checkedAt)>Date.parse(stamp))))return f;
  const prior=[s,previous].find(v=>obieSectionIdentity(v)&&obieExactPools(v)&&v.sources?.poolMeasurements?.url===obieUrl);
  const recent=prior&&Date.parse(stamp)-Date.parse(prior.sources.poolMeasurements.checkedAt)<7*86400000;
  const live=recent?undefined:await trySource(obieUrl,async()=>{
    // Preserve prior measurements only on transport failure; a successfully
    // read but changed manufacturer/identity page requires a fresh review.
    const projectPage=await fetchOfficial(obieUrl);
    const operatorPage=await fetchOfficial(obie.operator);
    try {
      const pools=verifiedObieDimensions(projectPage);
      verifyCurrentPoolIdentity(operatorPage,obie);
      return {pools};
    } catch {return {changed:true};}
  });
  if(live?.changed)return f;
  const evidence=live?.pools?{url:obieUrl,checkedAt:stamp}:prior?.sources.poolMeasurements;
  if(!evidence)return f;
  const pools=obiePools.map(p=>({...s.pools.find(q=>q.name===p.name)??prior?.pools.find(q=>q.name===p.name),...p}));
  const visit=s.visit??{notes:[],links:[]},links=[...visit.links];
  for(const l of [{title:"Bassängtillverkarens dokumenterade mått (2023)",url:obieUrl},
    {title:"Obie Spas aktuella badutbud",url:obie.operator}])if(!links.some(x=>x.url===l.url))links.push(l);
  return {...f,sections:[{...s,pools,visit:{...visit,links},sources:{...s.sources,poolMeasurements:evidence}}]};
}

export async function collectSwedishProjectGeometry(facility, previous, stamp, fetchOfficial, trySource) {
  if(facility.id==="obie-spa-goteborg")return collectObieGeometry(facility,previous,stamp,fetchOfficial,trySource);
  const rule = rules.get(facility.id);
  if (!rule || facility.sections.length!==1) return facility;
  const section=facility.sections[0];
  if(section.id!==facility.id||section.website!==rule.website||rule.sectionAddress&&section.address!==rule.sectionAddress) return facility;
  const url=rule.source??reference(rule.project);
  const targets=targetPools(section,rule);
  if(targets.some(p=>!p)) return facility;
  const currentSource=section.sources?.poolMeasurements;
  if(currentSource&&(currentSource.url!==url||Date.parse(currentSource.checkedAt)>Date.parse(stamp)))return facility;
  const priorSource=previous?.id===section.id && previous.website===rule.website ? previous.sources?.poolMeasurements:undefined;
  if(priorSource && priorSource.url!==url && !currentSource)return facility;
  // Do not overwrite preexisting independently measured lengths/widths, even
  // if the new project source might otherwise have matched.
  if(!currentSource && targets.some(p=>p.length>0||p.swimLength>0||p.width>0))return facility;
  const expected=rule.pools.map(([name,kind,,raw])=>({name,kind,...metres(raw)}));
  const owned = [section,previous].filter(s=>s?.id===section.id && s.website===rule.website &&
    s.sources?.poolMeasurements?.url===url && Number.isFinite(Date.parse(s.sources.poolMeasurements.checkedAt)) &&
    Date.parse(s.sources.poolMeasurements.checkedAt)<=Date.parse(stamp) &&
    targetPools(s,rule).every((p,i)=>p?.length===expected[i].length&&p?.width===expected[i].width))
    .sort((a,b)=>Date.parse(b.sources.poolMeasurements.checkedAt)-Date.parse(a.sources.poolMeasurements.checkedAt))[0];
  const age=Date.parse(stamp)-Date.parse(owned?.sources?.poolMeasurements?.checkedAt);
  const cached=owned&&age>=0&&age<(rule.cacheDays??7)*24*60*60_000;
  let sizes=cached?undefined:await trySource(url,async()=>{
    const content=rule.documentSha?await fetchOfficial(url,"bytes"):await fetchOfficial(url);
    const measured=rule.source?verifiedSupplierDimensions(content,rule):verifiedProjectDimensions(content,rule);
    if(rule.operatorProof)verifyCurrentPoolIdentity(await fetchOfficial(rule.operator),rule);
    if(rule.identity)verifyCurrentPoolIdentity(await fetchOfficial(rule.identity.operator),rule.identity);
    return measured;
  });
  const source=sizes?{url,checkedAt:stamp}:owned?.sources.poolMeasurements;
  if(!source)return facility;
  sizes??=expected;
  const pools=section.pools.map(p=>{
    const i=targets.indexOf(p);
    const depth=rule.depthByPool?.[p.name]??rule.depth;
    return i<0?p:{...p,length:sizes[i].length,width:sizes[i].width,...(depth&&p.depth===undefined&&p.depthApproximate===undefined&&p.depthMaximum===undefined&&{depth})};
  });
  const visit=section.visit??{notes:[],links:[]};
  const link={title:rule.memberListing?"Campingföretagets beskrivning hos Svensk Camping":rule.documentSha?rule.title:"Bassängtillverkarens installation"+(rule.year?" ("+rule.year+")":""),url:rule.display??url};
  const operatorLink=rule.operator&&{title:"Aktuellt badutbud på anläggningen",url:rule.operator};
  const identityLink=rule.identity&&{title:"Kommunens dokumentation av den färdigställda anläggningen",url:rule.identity.operator};
  const links=[...visit.links];
  for(const l of [link,operatorLink,identityLink].filter(Boolean))if(!links.some(x=>x.url===l.url))links.push(l);
  return {...facility,sections:[{...section,pools,sources:{...section.sources,poolMeasurements:source},visit:{...visit,links}}]};
}
