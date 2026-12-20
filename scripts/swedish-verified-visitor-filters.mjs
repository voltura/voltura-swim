import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { facilityPageText } from "./visitor-amenities.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript,script,style";
const accessibleNote = "Multibassängen har hissplan ner i vattnet och ett tillgänglighetsanpassat omklädningsrum.";
const vellinge = "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/";
const ulricehamn = "https://www.ulricehamn.se/uppleva-och-gora/idrott-motion-och-friluftsliv/sim--och-sporthallen/";
const reviewed = new Map([
  ["haganasbadet", [
    { key: "accessible", url: "https://www.almhult.se/haganasbadet/oppettiderochvarabassanger.2985.html",
      title: "Öppettider och våra bassänger", heading: "Multibassängen",
      proof: [/^Multibassängen är vår varmvattenbassäng\b/u,
        /^Bassängen är utrustad med ett hissplan så att personer med funktionsnedsättning kan ta sig ner i bassängen\..*tillgänglighetsanpassat omklädningsrum\.$/u],
      note: accessibleNote, linkTitle: "Tillgänglighet på anläggningen" },
    { key: "babysim", url: "https://www.almhult.se/haganasbadet/kurserochtraning.2986.html",
      title: "Kurser och träning", heading: "Babysim",
      proof: [/^På kursen i babysim får ni och ert barn tillsammans utforska vatten\b/u,
        /Babysim Nybörjare 3–7 månader\./u],
      booking: "https://almhult.entryevent.se/membersapp/sv/courses" },
  ]],
  ["trelleborgs-badhus", [
    { key: "babysim", url: "https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/babysim-minisim-och-simskola/",
      title: "Babysim, minisim och simskola", heading: "Babysim, minisim och simskola",
      proof: [/^Badhuset har babysim, minisim och simskola i kommunal regi\./u,
        /^Babysimkurser finns endast dagtid på tisdagar, onsdagar och torsdagar\.$/u],
      booking: "https://trelleborg.actorsmartbook.se/" },
  ]],
  ["ulricehamns-simhall", [
    { key: "babysim", url: ulricehamn + "simskola-och-aktiviteter", title: "Simskola och aktiviteter", heading: "Babysimskola 4 till 24 månader",
      proof: [/^På babysimmet i simhallen i Ulricehamn får barn yngre än 24 månader bada tillsammans med vuxna under ledning av en instruktör\./u],
      booking: "https://ulricehamn.actorsmartbook.se//default.aspx?category=9" },
  ]],
  ["vadstena-simhall", [
    { key: "babysim", url: "https://www.vadstena.se/kultur-fritid/sportanlaggningar/simhall/",
      title: "Simhallen", heading: "Information från verksamheten",
      proof: [/^Måndagen den 18 januari 2027 släpper vi vårens barngrupper, med kursstart under vecka 9\./u,
        /^Babysim \(från 3 månader\) – måndagar$/u,
        /^Anmälan sker genom besök i kassan eller via telefon: 010-234 7110$/u] },
  ]],
  ["vanningen", [
    { key: "babysim", url: vellinge + "simskola-babysim-och-minisim",
      title: "Simskola, babysim och minisim", heading: "Babysim – för barn 3–24 månader",
      proof: [/^I babysim badar du tillsammans med ditt barn i en trygg miljö\. Genom lek och handledning av utbildade instruktörer övas vattenvana och vattensäkerhet\./u],
      booking: "https://www.vnsk.se/start/?ID=343691" },
  ]],
]);

function confirmed(html, rule) {
  const page = load(html);
  const canon = page("link[rel=canonical]");
  const href = canon.attr("href");
  if (canon.length !== 1 || !href || !URL.canParse(href, rule.url) || new URL(href, rule.url).href !== rule.url) {
    throw new Error("Unrecognized reviewed visitor filter page");
  }
  page("main " + hidden.split(",").join(", main ")).remove();
  const heading = page("main h1");
  if (heading.length !== 1 || normal(heading.text()) !== rule.title) throw new Error("Missing reviewed visitor filter title");
  const content = facilityPageText(page, rule.heading);
  if (!rule.proof.every(proof => content.some(value => proof.test(value))) ||
      rule.booking && !page("main a[href]").toArray().some(node => page(node).attr("href") === rule.booking)) {
    throw new Error("Missing scoped evidence for reviewed " + rule.key + " filter");
  }
  return true;
}

export async function collectVerifiedSwedishFilters(facility, previous, stamp, fetchOfficial, trySource) {
  const rules = reviewed.get(facility.id);
  if (!rules) return facility;
  const [base] = facility.sections;
  if (facility.sections.length !== 1 || base.id !== facility.id) return facility;
  let section = base;
  for (const rule of rules) {
    const checked = await trySource(rule.url, async () => confirmed(await fetchOfficial(rule.url), rule));
    const old = previous?.id === base.id ? previous.amenities[rule.key] : undefined;
    const value = checked ? { available: true, source: { url: rule.url, checkedAt: stamp } }
      : old?.available === true && old.source?.url === rule.url ? old : undefined;
    if (!value) continue;
    if (section === base) section = { ...base, amenities: { ...base.amenities } };
    section.amenities[rule.key] = value;
    if (rule.note && (checked || previous.visit?.notes.includes(rule.note))) {
      const visit = section.visit ?? { notes: [], links: [] };
      section.visit = {
        notes: [...new Set([...visit.notes, rule.note])],
        links: visit.links.some(link => link.url === rule.url) ? visit.links
          : [...visit.links, { url: rule.url, title: rule.linkTitle }],
      };
    }
  }
  return section === base ? facility : { ...facility, sections: [section] };
}
