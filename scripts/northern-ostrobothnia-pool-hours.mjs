import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { swimmingLength } from "../src/model.ts";

const puikkari = "https://www.pudasjarvi.fi/puikkari/";
const puikkariHoliday = "https://www.pudasjarvi.fi/puikkarin-aukioloajat-jouluna-ja-vuodenvaihteessa/";
const puikkariCity = "https://www.pudasjarvi.fi/kaupungin-toimipisteiden-aukioloaikojen-poikkeukset-jouluna-ja-vuoden-vaihteessa/";
const puikkariPools = puikkari + "puikkarin-tilat/";
const puikkariTariff = puikkari + "puikkarin-hinnasto/";
const muhos = "https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/";
const muhosHoliday = "https://muhos.fi/ajankohtaista/kunnan-palvelut-vuodenvaihteessa-2/";
const zimmari = "https://kempele.fi/virkistysuimala-zimmari/";
const zimmariTariff = zimmari + "zimmarin-hinnasto/";
const editionFrom = "2026-12-11";
const editionTo = "2027-01-31";
const helsinki = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });
const plain = input => input.replace(/\s+/gu, " ").trim();
const sha = input => createHash("sha256").update(input).digest("hex");
const fail = part => { throw new Error("Northern Ostrobothnia: " + part + " changed; re-review"); };

// Bind the exact municipal article and visible evidence, not page bytes,
// analytics, a shared navbar, or the rotating list of unrelated press links.
// Standard linked news titles are screened before omission; anything new
// about closures or hours stays in the proof and invalidates the snapshot.
const posts = ".elementor-posts-container article.elementor-post, .kempele-post-listing-block li, aside.sidebar .sidebar__panel .posts-list li";
const knownHeadlines = new Set([
  "Kaupungin toimipisteiden aukioloaikojen poikkeukset jouluna ja vuoden vaihteessa",
  "Puikkarin aukioloajat jouluna ja vuodenvaihteessa",
  "Wibit -rata rakennetaan Zimmariin maanantaina 21.12. isoon altaaseen radoille 1-3",
  "Joulukuun kuntatiedote on ilmestynyt",
  "Syyskuun kuntatiedote on ilmestynyt",
  // Reviewed 2026-12-12: adult-education office closure and an old
  // wellbeing-pass compensation notice; neither states pool hours.
  "Kansalaisopiston toimisto on suljettu 23.12.2026-6.1.2027",
  "Hyvinvointipassin lunastaneille hyvitys Virkistysuimala Puikkarin kiinniolosta",
]);
const potentiallyOperative = /(?:poikkea|suljet|kiinni|aukiolo|käyttökatko|huoltokatko|teknin|keskeyt|perut|tauko|remont|poikkeu|häiriö|rajoit|ei yleisöuintia|ei uintia|ei pääsyä|avaut|avataan|avoinna|\bklo\s*\d|\d{1,2}[.:]\d{1,2}\s*[–-]\s*\d)/iu;
// Pudasjärvi tagline cards title with <p class="elementor-post__title"> and
// Muhos sidebar items with a bare link; screen both like heading cards.
const headings = "h1,h2,h3,h4,h5,h6,p.elementor-post__title";
const scopes = new Map([
  // Card screening widened 2026-12-12 (p.title + Muhos sidebar links);
  // operative week/offsets/Christmas/prices unchanged, bulletin hash
  // returns to its pre-rotation value.
  [puikkari, [".site-content", "908e7c310c19880b5d037b239f290c38b4c69968dd783478d7f3cbda6190f890"]],
  [puikkariHoliday, [".site-content", "04ab4d821b68baffb227aaaf0317230bacdf3f7fb19fc90034990eb8f9cec453"]],
  [puikkariCity, [".site-content", "3b738e9b8c106ae20551a12cb57f38468989afedf71f377e65b82397a469af34"]],
  [puikkariPools, [".site-content", "7bda834ce0ccecc2dc5395847336950b606ce3d703c3431c09444575639b91af"]],
  [puikkariTariff, [".site-content", "e9759351ac3d8024d9c413a3b6174ec486eef3d7d84b9b5b7324d55d10c1d8de"]],
  [muhos, ["main", "f494664096595b92ffb6ea7be89252818645b67101c5e6d032b9d5b1a7ea3dd9"]],
  [muhosHoliday, ["main", "94909c8d3a738cac21d27ad32d6f60d7bbc274a6bac3cf83378f2c305ecf3069"]],
  [zimmari, ["main", "73febf970218a0a40aa49cad702150a91a1ba80a6323d8cec7cc11bd8d93ce63"]],
  [zimmariTariff, ["main", "834d8a6d37154b624ae811d79931c05d5a33e44c1e423cc553f35c4293fbac11"]],
]);

export function northernEvidenceFingerprint(url, html) {
  const selector = scopes.get(url)?.[0];
  const $ = load(html ?? "");
  const scope = selector ? $(selector) : $();
  const canonical = $('link[rel="canonical"]');
  if (scope.length !== 1 || canonical.length !== 1 || canonical.attr("href") !== url) fail("source identity");
  scope.find("script,style,noscript,template,[hidden],[aria-hidden=true i],[inert],iframe,aside.sidebar > .sidebar__panel > .posts-list,nav.post-navigation,[style*='display:none'],[style*='display: none']").remove();
  if (url === muhos || url === muhosHoliday) {
    // Official site navigation is a dedicated sidebar panel; notices inserted
    // alongside the article or in an ordinary aside are not excluded.
    scope.find("aside.sidebar .sidebar__panel").children("a,ul.posts-list,ul.menu").remove();
  }
  scope.find(posts).each((_, node) => {
    const card = $(node);
    const heading = card.find(headings).add(card.children("a[href]"));
    const title = plain(heading.text());
    if (heading.length !== 1 || (!heading.is("a[href]") && !heading.find("a[href]").length) || (!knownHeadlines.has(title) && potentiallyOperative.test(title))) return;
    if (card.find("[role=alert],aside").length) return;
    // Do not discard an operational alert inserted into otherwise routine
    // link markup. Only the exact expected heading/date/category card shape.
    const extra = card.clone();
    extra.find(headings + ", time, img, .elementor-post__meta-data, .post-categories").remove();
    extra.children("a[href]").remove();
    if (potentiallyOperative.test(extra.text())) return;
    card.remove();
  });
  const leaves = [];
  function read(node) {
    if (node.type === "text") {
      const t = plain(node.data);
      if (t) leaves.push(t);
    } else for (const child of node.children ?? []) read(child);
  }
  read(scope.get(0));
  // A new urgent banner can also be attached directly beside the main area.
  // Existing article siblings on these sites are structural header/footer.
  for (const sibling of scope.nextUntil("footer").add(scope.prevUntil("header")).toArray()) {
    if (!$(sibling).is("script,style,noscript,template,[hidden],[aria-hidden=true i],[inert]")) {
      $(sibling).find("script,style,noscript,template,[hidden],[aria-hidden=true i],[inert]").remove();
      read(sibling);
    }
  }
  return sha(JSON.stringify(leaves));
}

const requireProof = (url, html) => {
  if (northernEvidenceFingerprint(url, html) !== scopes.get(url)[1]) fail(url);
};

const asMin = value => {
  const [h,m] = value.split(":").map(Number);
  return h * 60 + m;
};
const windowOf = (text, offset) => {
  const [start,end] = text.split("-");
  return { start: asMin(start), end: asMin(end) - offset };
};
const m = n => "2026-12-" + n;
const j = n => "2027-01-" + n;
const pairs = (dates, slot) => dates.map(date => [date, slot]);
const across = (week, slotsOf) => week.map(slot => slot ? slot.split("/").map(slotsOf) : []);
const pWeek = [null,"06:15-09:00/12:00-20:00","12:00-20:00","06:15-20:00","12:00-18:00","12:00-18:00",null];
const pDays = [
  ...pairs([m(21),m(22),m(28),m(29)], "12:00-20:00"),
  ...pairs([m(23),m(24),m(25),m(31),j("01"),j("03"),j("04")], null),
  ...pairs([m(26),m(30),j("02"),j("06")], "12:00-18:00"), [j("05"), "06:15-18:00"],
  // Omitted from the facility's holiday bulletin: don't promote weekly fallback.
  [m(27), undefined],
];
const mWeek = ["10:00-21:00",...Array(4).fill("08:00-21:00"),null,null];
const mDays = [
  // The event has its own conditions and breaks the normal Friday programme.
  [m(11), undefined],
  ...pairs([m(23),m(31)], "10:00-16:00"),
  ...pairs([m(24),m(25),m(26),m(27),j("01"),j("06")], null),
  ...pairs([m(28),m(29),m(30),j("04"),j("05")], "11:00-18:00"),
];
const zWeek = ["12:00-20:00","06:30-21:00","06:30-21:00","06:30-21:00","09:00-20:00","09:00-17:00","09:00-17:00"];
const zDays = [
  ...pairs([m(23),m(24),m(25),j("01")], null),
  ...pairs([m(26),j("06")], "09:00-17:00"), [m(31), "06:30-16:00"],
  // Kempeleuinnit 23.-24.1.2027 closed; Tue 26.1 open 12-20.
  ...pairs([j("23"),j("24")], null), [j("26"), "12:00-20:00"],
];

const hoursAndDays = ({week,days,gate,source,note}) => {
  const swim = {kind:"swim", label:"Yleisöuinti", week:across(week, slot=>windowOf(slot,30)),
    notes: note ? [note] : [], source, validFrom:editionFrom, validTo:editionTo, facilityOnly:true};
  const entry = {kind:"entry", label:"Sisäänpääsy", week:gate ? across(week, slot=>windowOf(slot,60)) : week.map(slot=>slot ? null : []),
    notes:[],source,validFrom:editionFrom,validTo:editionTo};
  return {hours:[swim,entry],exceptions:days.flatMap(([day,slot])=>[swim,entry].map(({kind,label})=>{
    const row={from:day,to:day,kind,label};
    if (slot === undefined || (slot && kind==="entry" && !gate)) return {...row,unconfirmed:true};
    return {...row,intervals:slot ? [windowOf(slot,kind==="entry" ? 60 : 30)] : []};
  }))};
};

const link = (title,url) => ({title,url});
const proof = (url,checkedAt) => ({url,checkedAt});
const adult = (url,checkedAt,prices,terms=[]) => ({...proof(url,checkedAt),title:"Uinnin kertaliput",scope:"Yleisöuinti",prices,terms});
const specs = [
  { id:"fi-virkistysuimala-puikkari", municipality:"Pudasjärvi", name:"Virkistysuimala Puikkari", code:"615", lipas:506026,
    addresses:["Tuulimyllyntie 4, 93100 Pudasjärvi"], location:[65.36094046382836,26.984033548481275],
    topology:[["Pääallas",25,"lap"],["Allas 2",10],["Allas 3",10],["Allas 4",6]], original:"https://www.pudasjarvi.fi/liikuntapalvelut/", url:puikkari,
    secondary:[puikkariHoliday,puikkariCity,puikkariPools,puikkariTariff], week:pWeek,days:pDays,gate:true,
    facts(at) { return {visitUrl:puikkariPools,notes:[
      "Pääovi ja kassa sulkeutuvat tuntia ennen hallin sulkemista. Uintiaika päättyy 30 minuuttia ennen hallin sulkemista.",
    ], physicalNotes:[
      "Kaupungin allaskuvaus: pääallas 28 °C, opetusallas 29 °C sekä lasten kahluuallas ja monitoimiallas 30 °C. Lisäksi liukuallas ja -mäki, kylmäallas ja erillinen poreallas.",
    ], links:[link("Puikkarin altaat ja tilat",puikkariPools),link("Puikkarin kuvat ja aukioloajat",puikkari),link("Puikkarin hinnasto",puikkariTariff)],
    amenities:{hotTub:proof(puikkariPools,at)},admission:adult(puikkariTariff,at,
      ["Aikuisten kertalippu 6,00 €",
       "Alennettu kertalippu (5–16-vuotiaat, opiskelijat, eläkeläiset, työttömät ja varusmiehet) 4,00 €",
       "Perhelippu (2+3 tai 1+5) 20,00 €"],
      ["Alle 5-vuotiaat maksutta.","Viiden euron palautettava pantti koskee sarjakortteja."])}; },
    // Exact offer emitted before the 2026-12-12 widening; the admission
    // guard migrates only this, never an independently recorded offer.
    legacyAdmission:{prices:["Aikuisten kertalippu 6,00 €"],
      terms:["Viiden euron palautettava pantti koskee sarjakortteja."]} },
  { id:"fi-muhoksen-uimahalli", municipality:"Muhos", name:"Muhoksen uimahalli", code:"494", lipas:505909,
    addresses:["Veturitie 7, 91500 Muhos","Veturitie 9, 91500 Muhos"], location:[64.8029687413037,26.0088207124956],
    topology:[["Pääallas",16.6],["Allas 2",8],["Allas 3",5]], url:muhos, secondary:[muhosHoliday], week:mWeek,days:mDays,gate:false,
    facts(at) { return {visitUrl:muhos,notes:[
      "Arkena tavallisina aukiolopäivinä kassa sulkeutuu klo 20. Uintiaika päättyy aina 30 minuuttia ennen hallin sulkemista. Viimeistä sisäänpääsyä ei ole ilmoitettu.",
      "Uintiaika peseytymisineen on 1,5 tuntia.",
    ], physicalNotes:[
      "Uimahallissa on neljä allasta: kunto-, opetus-, lasten- ja poreallas. Kuntoaltaassa on neljä rataa, mutta niiden vapautta ei vahvisteta.",
    ],links:[link("Muhoksen uimahallin ohjeet, aukiolo ja hinnasto",muhos)],amenities:{hotTub:proof(muhos,at),sauna:proof(muhos,at)},
    admission:adult(muhos,at,["Aikuisten kertalippu 5,00 €","Alennusryhmän kertalippu 3,00 €"])}; } },
  { id:"fi-kempeleen-uimahalli-zimmari", municipality:"Kempele", name:"Kempeleen uimahalli Zimmari", code:"244", lipas:506028,
    addresses:["Lehmikentäntie 2, 90450 Kempele","Pekurintie 1, 90450 Kempele"], location:[64.9030854621158,25.5428683843807],
    topology:[["Pääallas",25,"lap"],["Allas 2",14.2],["Allas 3",12.5],["Allas 4",6]], url:zimmari, secondary:[zimmariTariff],week:zWeek,days:zDays,gate:false,
    facts(at) { return {visitUrl:zimmari,notes:[
      "Palvelupiste sulkeutuu tuntia, uintiaika päättyy 30 minuuttia ja saunat sammuvat 15 minuuttia ennen hallin sulkemista.",
    ], physicalNotes:[
      "25 metrin pääallas, 30 metrin vesiliukumäki, opetusallas, pieni kahluuallas ja liukumäki sekä lämmin monitoimiallas ja poreallas.",
      "Allasnostin on monitoimialtaalla. Varattavissa on esteettömiä pukuhuoneita, ja käytössä on rollaattoreita sekä suihkutuoleja.",
    ], physicalAmenityKeys:["accessible"], links:[link("Zimmarin altaat, kuvat ja esteettömyyskartoitus",zimmari),link("Zimmarin hinnasto",zimmariTariff)],
    amenities:{sauna:proof(zimmari,at),hotTub:proof(zimmari,at),cafe:proof(zimmari,at),accessible:proof(zimmari,at)},
    admission:adult(zimmariTariff,at,["Aikuisten kertalippu 8,00 €","Lapset 5–16-vuotiaat 3,30 €",
      "Alennusryhmät 5,00 €","Aamu-uinti ti–to klo 6.30–9.00 6,00 €","Perhelippu 19,00 €"],
      ["Hinnasto voimassa 1.10.2026 alkaen.","Alle 5-vuotias maksavan aikuisen mukana ilmaiseksi."])}; },
    // Exact offers emitted/recorded before the 2026-12-12 widening: the
    // adult-only tariff offer (live) and the September bulletin PDF offer
    // (seed). The guard migrates only these, never an independent offer.
    legacyAdmission:[
      {prices:["Aikuisten kertalippu 8,00 €"],
       terms:["Hinnasto voimassa 1.10.2026 alkaen.","Alle 5-vuotias maksavan aikuisen mukana ilmaiseksi."]},
      {url:"https://kempele.fi/wp-content/uploads/2026/09/kuntatiedote_syyskuu26_web.pdf",
       title:"Kertamaksut (hinnasto 1.10.2026 alkaen)",scope:null,
       prices:["Aikuiset 8,00 €","Alennusryhmät 5,00 €"],
       terms:["Lasten 5–16-vuotiaiden hinnat ennallaan 1.10.2026 hinnastossa; määrää ei julkaistu tiedotteessa."]}] },
];

// Section metadata has several generic basin names today. Keep the approved
// correspondence only when those basins still have a unique reviewed shape;
// do not transplant their visitor claims onto an unrelated/renovated map.
function matchesTopology(section, topology) {
  return section.pools.length===topology.length && topology.every(([name,length,kind])=>{
    const candidates=section.pools.filter(pool=>pool.name===name);
    return candidates.length===1 && candidates[0].length===length && swimmingLength(candidates[0])===length &&
      candidates[0].kind===kind && (candidates[0].quantity??1)===1 && !candidates[0].restricted;
  });
}
const addressKey = value => plain(value ?? "").normalize("NFKC").toLowerCase();
function matchesLocation(section, spec) {
  // Accept minor coordinate rounding, not a different site. Both street
  // descriptions (LIPAS and operator entrance) are from reviewed sources.
  return spec.addresses.some(address=>addressKey(address)===addressKey(section.address)) &&
    section.location?.length===2 && section.location.every(Number.isFinite) &&
    Math.abs(section.location[0]-spec.location[0])<=0.00025 &&
    Math.abs(section.location[1]-spec.location[1])<=0.0005;
}
function visitorFields(section, {visitUrl,notes,physicalNotes,physicalAmenityKeys=[],links,amenities,admission}, checkedAt, compatiblePools, legacyAdmission) {
  const current = section.visit ?? {notes:[], links:[]};
  const sources = {};
  const old = section.sources.visit;
  const newer = old && (old.url !== visitUrl || Date.parse(old.checkedAt) > Date.parse(checkedAt));
  const result = {};
  if (compatiblePools && !newer) {
    result.visit = {...current,notes:[...new Set([...current.notes,...notes,...physicalNotes])],
      links:[...current.links,...links.filter(link=>!current.links.some(existing=>existing.url===link.url))]};
    sources.visit = proof(visitUrl,checkedAt);
  }
  // Retract our exact basin-dependent text only when still carrying the
  // synchronized proof of our previous successful collector run. Different
  // wording, a different visit proof, or a separately reviewed amenity is not
  // ours to remove. A missing/mutated page never reaches this branch.
  if (!compatiblePools && old?.url===visitUrl && old.checkedAt===section.sources.hours.checkedAt) {
    const rest=current.notes.filter(note=>!physicalNotes.includes(note));
    if (rest.length!==current.notes.length) {
      result.visit={...current,notes:rest};
      for (const key of physicalAmenityKeys) {
        const owned=section.amenities[key];
        if (!isDeepStrictEqual(owned,{available:true,source:old})) continue;
        result.amenities ??= {...section.amenities};
        delete result.amenities[key];
      }
    }
  }
  if (compatiblePools) result.amenities = {...section.amenities};
  for (const [key,source] of Object.entries(compatiblePools?amenities:{})) {
    const old = section.amenities[key];
    if (old?.available != null && (old.available !== true || old.source?.url !== source.url || Date.parse(old.source.checkedAt) > Date.parse(checkedAt))) continue;
    result.amenities[key] = {available:true,source};
  }
  const oldAdmission = section.admission ?? [];
  const legacies = (Array.isArray(legacyAdmission) ? legacyAdmission : legacyAdmission ? [legacyAdmission] : [])
    .map(legacy => ({url:legacy.url ?? admission.url,checkedAt,
      title:legacy.title ?? admission.title,
      ...(legacy.scope === null ? {} : {scope:legacy.scope ?? admission.scope}),
      prices:legacy.prices,terms:legacy.terms}));
  if (!oldAdmission.length) result.admission = [admission];
  else if (oldAdmission.length === 1 &&
      ((oldAdmission[0].url === admission.url &&
        !Object.keys(oldAdmission[0]).some(k=>!Object.hasOwn(admission,k)) &&
        JSON.stringify({...oldAdmission[0],checkedAt}) === JSON.stringify(admission)) ||
       Date.parse(oldAdmission[0].checkedAt) <= Date.parse(checkedAt) &&
       legacies.some(legacy => !Object.keys(oldAdmission[0]).some(k=>!Object.hasOwn(legacy,k)) &&
         JSON.stringify({...oldAdmission[0],checkedAt}) === JSON.stringify(legacy))))
    result.admission = [admission];
  return {fields:result,sources};
}

export const northernOstrobothniaPools = specs.map(spec=>({
  id:spec.id,url:spec.url,
  matches(facility,section) {
    const lipas = "https://api.lipas.fi/v1/sports-places/" + spec.lipas;
    return facility.id===spec.id && facility.name===spec.name && facility.municipality===spec.municipality && facility.operator===spec.municipality && facility.municipalityCode===spec.code && matchesLocation(section,spec) &&
      facility.sections.length===1 && !facility.upcoming && section.id===spec.id && section.environment==="indoor" &&
      section.sources.facts?.url===lipas && (!section.closure || section.closure.url===spec.url) && [lipas,spec.original,spec.url].filter(Boolean).includes(section.website) &&
      [lipas,spec.original,spec.url].filter(Boolean).includes(section.sources.hours?.url);
  },
  extra({fetchImpl}) {
    return Promise.all(spec.secondary.map(url=>fetchNordicSource(url,{fetchImpl})));
  },
  parse(html,source,candidate,supplement) {
    const when = new Date(source?.checkedAt ?? "");
    const checked = Number.isFinite(when.getTime()) ? helsinki.format(when) : "";
    if (candidate!==spec.id || source?.url!==spec.url || checked<editionFrom || checked>editionTo) fail("edition");
    requireProof(spec.url,html);
    if (!Array.isArray(supplement) || supplement.length!==spec.secondary.length) fail("missing supplementary evidence");
    for (const [i,url] of spec.secondary.entries()) requireProof(url,supplement[i]);
    return {...hoursAndDays({source,...spec}), hoursSupplement: spec.secondary[0]===zimmariTariff ? undefined : proof(spec.secondary[0],source.checkedAt)};
  },
  ownsPrevious(section,parsed,now) {
    // Blank live LIPAS seeds may be initialized. A populated timetable is
    // ours only if the existing official proofs and every row match exactly,
    // ignoring only the ordinary refresh timestamps. Same URL is not ownership.
    if (!section.hours.length && !section.exceptions.length && !section.sources.hours.checkedAt && !section.sources.hoursSupplement) return true;
    const proofs = [section.sources.hours, section.sources.hoursSupplement, ...section.hours.map(group=>group.source)];
    if (proofs.some(proof=>Date.parse(proof?.checkedAt)>now.getTime())) return false;
    const semanticHours = hours => hours.map(group => ({...group, source: {...group.source,checkedAt:""}}));
    return section.sources.hours.url===spec.url &&
      section.sources.hoursSupplement?.url===parsed.hoursSupplement?.url &&
      isDeepStrictEqual(semanticHours(section.hours),semanticHours(parsed.hours)) &&
      isDeepStrictEqual(section.exceptions,parsed.exceptions);
  },
  visitor(section,source) {return visitorFields(section,spec.facts(source.checkedAt),source.checkedAt,matchesTopology(section,spec.topology),spec.legacyAdmission);},
}));
