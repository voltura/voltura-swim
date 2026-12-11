import { load } from "cheerio";

export const fauskebadetId = "no-fauskebadet";
export const fauskebadetUrl = "https://www.fauske.kommune.no/tjenester/kultur-og-fritid/svommehaller";
const gallery = "https://www.visitfauske.no/fauskebadet";
const title = "I Fauske kommune har vi to badeanlegg, Fauskebadet og Sulitjelma Bad.";
const dimensions = "Fauskebadet har 25 - metersbasseng, terapibasseng, boblebad og plaskebasseng, samt badstu både i herre og damegarderoben.";
const changing = "Badet har i tillegg to garderober for badegjester med nedsatt funksjonsevne.";
const cafe = "Fauskebadet har også en kafe med salg av enkle retter, og salg av badeartikler.";
const evidence = [dimensions, changing, cafe];
const tidy = text => text.replace(/\s+/gu, " ").trim();

export function isFauskebadet(market, facility, section) {
  return market === "no" && facility.id === fauskebadetId && facility.municipalityCode === "1841" &&
    facility.sections.length === 1 && section.id === fauskebadetId && section.website === fauskebadetUrl &&
    section.environment === "indoor";
}


function rejectCompetingFacts($, main, text) {
  const heads = "h1,h2,h3,h4,h5,h6,summary";
  const blocks = heads + ",p,li,aside,section,article,div,td,dd,[role=alert]";
  const target = /\bFauskebadet\b/iu;
  const otherPool = /\bSulitjelma(?:\s+Bad)?\b/iu;
  const dressing = /(?:tilrettelagte?\s+garderob\p{L}*|garderob\p{L}*.{0,80}(?:nedsatt funksjonsevne|rullestol)|(?:handikap|HC)[ -]?garderob\p{L}*)/iu;
  const factWord = /\b(?:\p{L}*basseng\p{L}*|\p{L}*garderob\p{L}*|badstu\p{L}*|boblebad\p{L}*|kaf[eé]\p{L}*|bassengheis\p{L}*|ramp\p{L}*)\b/iu;
  const factualChange = /(?:\bfjern\p{L}*|\bavvikl\p{L}*|\but\s+av\s+drift\b|\bikke\s+(?:lenger\s+)?(?:tilgjengelig\p{L}*|i\s+bruk|tilrettelagt\p{L}*|åpen\p{L}*)|\b(?:ingen|uten)\s+(?:tilrettelagte?\s+)?(?:garderob\p{L}*|badstu\p{L}*|boblebad\p{L}*|kaf[eé]\p{L}*)|\b(?:permanent|midlertidig)\s+steng\p{L}*|\bsteng\p{L}*\s+(?:permanent|inntil videre)\b)/iu;
  const priceWord = /\b(?:prisliste\p{L}*|\p{L}*billett\p{L}*|\btariff\p{L}*|betalingssats\p{L}*|inngangspris\p{L}*|entr[eé]pris\p{L}*)\b/iu;
  const priceSignal = /(?:rettels\p{L}*|erstatt\p{L}*|endret|oppdatert|korriger\p{L}*|\bny[te]?\b|\bkoster\b|\b(?:NOK\s*\d{2,4}|\d{2,4}\s*(?:kr(?:oner)?\b|NOK\b)))/iu;
  const cleanLeaf = node => tidy($(node).contents().filter((_, x) => x.type === "text" ||
    (x.type === "tag" && !$(x).is(blocks) && !$(x).find(blocks).length)).text());
  const scopeHead = node => {
    for (let cursor = $(node); cursor.length && !cursor.is("main"); cursor = cursor.parent()) {
      if (cursor.is(heads)) return text(cursor);
      const own = cursor.children(heads).first();
      if (own.length) return text(own);
      const prev = cursor.prevAll(heads).first();
      if (prev.length) return text(prev);
      if (cursor.is("section,article,aside,[role=alert]")) break;
    }
    return "";
  };
  for (const node of main.find(blocks).toArray()) {
    if ($(node).closest("header,nav,footer").length) continue;
    const value = cleanLeaf(node);
    if (!value || evidence.includes(value)) continue;
    const heading = scopeHead(node);
    const textScope = target.test(value) || (!otherPool.test(value) && target.test(heading) && !otherPool.test(heading));
    const otherScope = otherPool.test(value) || (otherPool.test(heading) && !target.test(heading));
    if (otherScope && !textScope) continue;
    const statement = heading + " " + value;
    // Unnamed corrections to the two accessible changing rooms can refer
    // to Fauskebadet on this shared page, unless explicitly scoped elsewhere.
    const retraction = (textScope ? factWord.test(statement) : !otherScope && dressing.test(statement)) &&
      factualChange.test(value);
    const competingPrice = textScope && priceWord.test(statement) && priceSignal.test(statement);
    const conflictingMeasurement = textScope && factWord.test(statement) &&
      /\b(?:\d{1,2}(?:[.,]\d+)?\s*(?:meter\b|°\s*C\b)|\d+\s+(?:badstu\p{L}*|boblebad\p{L}*|garderob\p{L}*))\b/iu.test(value);
    if (retraction || competingPrice || conflictingMeasurement) throw new Error("Fauskebadet competing visible venue facts; re-review");
  }
}

export function parseFauskebadetFacts(html) {
  const $ = load(html);
  $("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove();
  $("[style]").filter((_, x) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(x).attr("style"))).remove();
  const text = node => tidy($(node).text());
  const main = $("main");
  const block = main.find("h2").filter((_, node) => text(node) === title).closest(".sv-text-portlet").next(".sv-text-portlet").children(".sv-text-portlet-content");
  if (main.length !== 1 || main.find("h1").toArray().map(text).join("|") !== "Svømmehaller" ||
      block.length !== 1 || !evidence.every((value, i) => text(block.children().eq(i)) === value) ||
      !/^Sulitjelma Bad har et 12,5-meters basseng/iu.test(text(block.children().eq(3))) ||
      main.find("p").toArray().filter(node => /^Fauskebadet:\s*Telefon.*Besøksadresse:\s*Kirkeveien 32,\s*8200 Fauske$/iu.test(text(node))).length !== 1) {
    throw new Error("Fauskebadet facility facts or scope changed; re-review");
  }
  rejectCompetingFacts($, main, text);
  // The explicitly dated table is optional evidence only. A newer tariff,
  // conflicting duplicates, or an adjacent venue cannot inherit these prices.
  const table = main.find("table").filter((_, node) => $(node).find("tr").first().children().toArray().map(text).join("|") === "Beskrivelse|Enhet|Pris 2026");
  const tariff = [
    ["voksne","150"], ["barn","45"], ["studenter","110"], ["familie","270"], ["honnør","110"],
  ];
  const reviewedTariff = table.length === 1 && tariff.every(([label, price]) => {
    const name = "Fauskebadet - Billettpris " + label;
    const rows = table.find("tr").filter((_, node) => text($(node).children().first()) === name);
    return rows.length === 1 && rows.children().toArray().map(text).join("|") === name + "|pr. stykk|" + price;
  });
  return { reviewedTariff };
}

export function applyFauskebadetFacts(section, source, { reviewedTariff }) {
  // Leave newer, contrary or independently populated fields untouched.
  const canWrite = before => Number.isFinite(Date.parse(source.checkedAt)) &&
    (!Number.isFinite(Date.parse(before?.checkedAt ?? "")) || Date.parse(before.checkedAt) < Date.parse(source.checkedAt));
  let changed = false;
  if (!section.pools.length && section.poolCount == null && canWrite(section.sources?.poolMeasurements)) {
    section.pools = [{ name:"25 m basseng", length:25, kind:"lap" },
      { name:"Terapibasseng" }, { name:"Plaskebasseng", kind:"leisure" }];
    section.sources = { ...section.sources, poolMeasurements: source };
    changed = true;
  }
  for (const key of ["sauna","hotTub","cafe","accessible"]) {
    if (section.amenities[key]?.available != null || !canWrite(section.amenities[key]?.source)) continue;
    section.amenities[key] = { available:true, source };
    changed = true;
  }
  if (canWrite(section.sources?.visit)) {
    const notes = new Set(section.visit?.notes ?? []);
    const links = new Map((section.visit?.links ?? []).map(link => [link.url, link]));
    const before = notes.size + links.size;
    if (section.amenities.sauna?.source?.url === fauskebadetUrl && section.amenities.sauna.available === true) notes.add("Det er badstue i både herre- og damegarderoben.");
    if (section.amenities.accessible?.source?.url === fauskebadetUrl && section.amenities.accessible.available === true) notes.add("Kommunen oppgir to tilrettelagte garderober. Den oppgir ikke om noen av bassengene har heis eller rampe.");
    if (reviewedTariff) notes.add("Kommunens prisliste for 2026: voksen 150 kr, barn 45 kr, student og honnør 110 kr, familie 270 kr. Aldersgrenser for barnebillett og vilkår for familiebillett er ikke oppgitt i prislisten.");
    if (!links.has(fauskebadetUrl)) links.set(fauskebadetUrl,{ title:"Fauske kommune: badet og prislisten", url:fauskebadetUrl });
    if (!links.has(gallery)) links.set(gallery,{ title:"Bilder av Fauskebadet hos Visit Fauske", url:gallery });
    if (notes.size + links.size > before) {
      section.visit = { notes:[...notes], links:[...links.values()] };
      section.sources = { ...section.sources, visit:source };
      changed = true;
    }
  }
  return changed;
}
