import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { facilityPageText } from "./visitor-amenities.mjs";

const hidden = "[hidden],[aria-hidden=true i],[inert],template,noscript,script,style";
const accessibleNote = "Multibassängen har hissplan ner i vattnet och ett tillgänglighetsanpassat omklädningsrum.";
const vellinge = "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/";
const ulricehamn = "https://www.ulricehamn.se/uppleva-och-gora/idrott-motion-och-friluftsliv/sim--och-sporthallen/";
const varvetRestaurantUrl = "https://www.hotellvarvet.se/restaurang/";
const varvetClosureText = "Restaurangen är stängd 21 december–3 januari och öppnar igen 4 januari. Badet har egna öppettider.";
const varvetClosure = {
  from: "2026-12-21", to: "2027-01-03", url: varvetRestaurantUrl, text: varvetClosureText,
  unavailableAmenities: ["cafe"],
};
const kungalvOasen = "https://www.kungalv.se/kultur--fritid/idrottsanlaggningar/oasen-sim-och-ishall/";
const reviewed = new Map([
  ["oasen-sim-och-ishall", [
    { key: "babysim", url: kungalvOasen + "infor-ditt-besok/", canonicalOptional: true, region: "#maincontent",
      title: "Inför ditt besök på Oasen sim- och ishall", pageTitle: "Inför ditt besök på Oasen sim- och ishall - kungalv.se",
      heading: "Lagunen (varmbassängen)",
      proof: [/^Lagunen har begränsade öppettider och är i första hand till för sjukgymnastik, babysim och omsorgsverksamheter\.$/u] },
  ]],
  ["varvets-bad-ellos", [
    { key: "cafe", url: varvetRestaurantUrl, canonical: "https://hotellvarvet.se/restaurang/", region: "body",
      title: "Hotellets Restaurang", pageTitle: "Restaurang | Hotellvarvet", heading: "Hotellets Restaurang",
      proof: [/^Måndag-fredag 11:30-14:30 Lunchbuffe \(även a' la carte\)$/u],
      varvetClosure: true },
  ]],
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
  if (!(rule.canonicalOptional && canon.length === 0) &&
      (canon.length !== 1 || !href || !URL.canParse(href, rule.url) || new URL(href, rule.url).href !== (rule.canonical ?? rule.url))) {
    throw new Error("Unrecognized reviewed visitor filter page");
  }
  const scope = page(rule.region ?? "main");
  if (scope.length !== 1 || rule.pageTitle && normal(page("title").text()) !== rule.pageTitle) {
    throw new Error("Unrecognized reviewed visitor filter source");
  }
  scope.find(hidden).remove();
  const heading = scope.find("h1");
  if (heading.length !== 1 || normal(heading.text()) !== rule.title) throw new Error("Missing reviewed visitor filter title");
  const scopedPage = page("main").length ? page : load("<main>" + scope.html() + "</main>");
  const content = facilityPageText(scopedPage, rule.heading);
  if (!rule.proof.every(proof => content.some(value => proof.test(value))) ||
      rule.booking && !scope.find("a[href]").toArray().some(node => page(node).attr("href") === rule.booking)) {
    throw new Error("Missing scoped evidence for reviewed " + rule.key + " filter");
  }
  return content;
}

function applyVarvetRestaurantClosure(section, previous, content, today) {
  const owns = note => note.from === varvetClosure.from && note.to === varvetClosure.to &&
    note.url === varvetRestaurantUrl && note.text === varvetClosureText &&
    note.unavailableAmenities?.length === 1 && note.unavailableAmenities[0] === "cafe";
  const old = previous?.notices?.find(owns) ?? section.notices?.find(owns);
  const liveEdition = today >= "2026-12-14" && today <= varvetClosure.to;
  const closed = liveEdition && content?.includes("Lunchmeny vecka 51") &&
    content.includes("Vi vill informera alla våra gäster om att restaurangen kommer att vara stängd från och med måndag den 21 december.") &&
    content.includes("Vi öppnar återigen måndag den 4 januari.");
  const notice = closed ? varvetClosure : liveEdition ? old : undefined;
  if (!notice && !old) return;
  section.notices = [...(section.notices ?? []).filter(item => !owns(item)), ...(notice ? [notice] : [])];
}

export async function collectVerifiedSwedishFilters(facility, previous, stamp, fetchOfficial, trySource, today = stamp.slice(0, 10)) {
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
    if (!value && !rule.varvetClosure) continue;
    if (section === base) section = { ...base, amenities: { ...base.amenities } };
    if (value) section.amenities[rule.key] = value;
    if (rule.varvetClosure) applyVarvetRestaurantClosure(section, previous, checked, today);
    if (rule.note && (checked || previous?.visit?.notes.includes(rule.note))) {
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
