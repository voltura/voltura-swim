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
  ["lunnevibadet", [
    { url: "https://www.grastorp.se/uppleva-och-gora/lunnevibadet/tillganglighet-pa-lunnevibadet.html",
      title: "Tillgänglighet på Lunnevibadet", heading: "Tillgänglighet på Lunnevibadet",
      proof: [/^Ramp upp till Lunnevibadets entré\.$/u, /^Ramp från receptionen\/korridoren ner till simhallen\.$/u,
        /^Låsbart omklädningsrum med egen dusch och duschstol vid receptionen\.$/u,
        /^Stora bassängen har en bred trappa med ledstänger ner i bassängen\. Det finns ingen personhiss eller lift ner i bassängen\.$/u,
        /^Lilla bassängen har en trappa med ledstänger ner i bassängen\. Det finns ingen personhiss eller lift ner i bassängen\.$/u],
      note: "Ramp finns till entrén och ner till simhallen. Det finns ett låsbart omklädningsrum med duschstol. Båda bassängerna nås via trappor med ledstänger; ingen bassänglift finns.",
      linkTitle: "Ramper, omklädningsrum och bassängtrappor" },
  ]],
  ["ranea-badhus", [
    { url: "https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/ranea-badhus.html",
      title: "Råneå badhus", heading: "Tillgänglighet",
      proof: [/^Hiss finns ej ner till gymmet\.$/u],
      note: "Det finns ingen hiss ner till gymmet.",
      linkTitle: "Tillgänglighet på Råneå badhus" },
  ]],
  ["hestraviken-riverside-spa", [
    { url: "https://www.hestraviken.se/spa-isaberg-smaland/dagspa-pa-riverside-spa-hestraviken-smaland/", region: "body",
      pageTitle: "Dagspa - Hestraviken hotell & spa vid Isaberg i Småland",
      title: "Dagspa", heading: "Hitta till Riverside Spa",
      proof: [/Riverside Spa.*Entrén ligger på markplan, och själva spaavdelningen finns en våning ner\.$/u],
      note: "Entrén till Riverside Spa ligger på markplan, men spaavdelningen ligger en våning ner. Operatören anger inte om det finns hiss ner till spaet.",
      linkTitle: "Hitta till Riverside Spa" },
  ]],
  ["kallan-hotell-spa", [
    { key: "cafe", url: "https://kallan.kub.se/serviceutbud/", region: '.elementor-widget-container:has(> p > strong:contains("RESTAURANG och CAFÉ"))',
      pageTitle: "Serviceutbud | Källan Hotel Spa & Konferens", identitySelector: "p > strong", directProofTags: "p",
      title: "RESTAURANG och CAFÉ",
      proof: [/^Bar, café och kök är öppna under bemannad tid måndag-lördag\.$/u],
      note: "Det finns en restaurang på hotellet.",
      linkTitle: "Hotellets restaurang" },
  ]],
  ["smogens-hafvsbad", [
    { key: "cafe", url: "https://www.smogenshafvsbad.se/spa/dagspa/", region: "body",
      pageTitle: "Njutningsfulla Dagspa & Spapaket på Smögens Hafvsbad", title: "Dagspa", heading: "Morgonsol",
      proof: [/Starta med en härlig frukost.*avsluta med en utsökt lunch i vår restaurang/u],
      note: "Dagspapaketet Morgonsol inkluderar frukost och lunch i restaurangen.",
      linkTitle: "Dagspa Morgonsol" },
  ]],
  ["boxholms-simhall", [
    { key: "relaxArea", url: "https://www.boxholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/hallar-och-anlaggningar",
      title: "Hallar och anläggningar", heading: "Simhall",
      proof: [/^Boxholms simhall erbjuder:/u, /^Bastu och relax för avkoppling\.$/u],
      note: "Kommunen anger bastu och relax på Boxholms simhall.",
      linkTitle: "Simhallens bastu och relax" },
  ]],
  ["borgholms-badhus", [
    { key: "hotTub", available: false, sectionId: "borgholms-badhus", url: "https://borgholmsbadhus.se/driftstatus/",
      pageTitle: "Driftstatus - Borgholms Badhus", identitySelector: "h2",
      title: "Driftstatus", heading: "Driftstatus",
      proof: [/^Bubbelpoolen är ur funktion\.?$/u],
      note: "Bubbelpoolen är ur funktion enligt badhusets driftstatus. Något öppningsdatum är inte bekräftat.",
      linkTitle: "Badhusets driftstatus" },
  ]],
  ["satra-brunn-spa", [
    { key: "cafe", url: "https://satrabrunn.se/spa/spa-over-dagen/",
      pageTitle: "Sätra brunn - Ta en spa tur över dagen och skäm bort dig själv", identitySelector: "h2",
      title: "Alla behöver en härlig spadag!", heading: "Dagspa / Söndagsspa från 1095 kr/pers",
      proof: [/^Onsdag-fredagar börjar dagen med lunch som serveras i Brunnsgårdens restaurang/u],
      note: "Valda dagspapaket inkluderar mat i Brunnsgårdens restaurang.",
      linkTitle: "Dagspapaket och restaurang" },
  ]],
  ["billingehus-elevation-spa", [
    { key: "cafe", url: "https://billingehus.com/erbjudanden/kvallsfrid/",
      title: "Kvällsfrid", heading: "Avsluta dagen med en rofylld stund på spa",
      proof: [/^Starta med en bistrorätt på Uno Bar & Bistro och fortsätt till spa/u, /plockmat upp i vår spalounge\./u],
      note: "I det bokningsbara kvällspaketet Kvällsfrid ingår en bistrorätt före spa och plockmat i spaloungen.",
      linkTitle: "Kvällsspa med mat" },
  ]],
  ["lejondals-slott-spa", [
    { key: "cafe", url: "https://lejondalsslott.se/spa",
      title: "Spa & Wellness i slottsmiljö", heading: "dagspa",
      proof: [/Boka ett dagspa i vår Pool Lounge.*frukostbuffé eller vår omtyckta Afternoon Tea\./u],
      note: "Dagspa kan kombineras med frukostbuffé eller afternoon tea.",
      linkTitle: "Dagspa med mat" },
  ]],
  ["orbaden-spa", [
    { key: "cafe", url: "https://orbaden.se/spa/dagspa/",
      title: "Dagspa", heading: "Spaentré med frukostbuffé",
      proof: [/^Börja dagen med vår härliga frukostbuffé i restaurangen\.$/u, /^Spaentré$/u],
      note: "Det finns dagspapaket med måltid i restaurangen, utan krav på övernattning.",
      linkTitle: "Dagspapaket med restaurang" },
  ]],
  ["kiviks-hotell-spa", [
    { key: "cafe", url: "https://kivikshotell.se/dagspa-upplevelser/",
      pageTitle: "Dagspa & Spa-upplevelser | Kiviks Hotell Österlen", identitySelector: "h2",
      title: "Lounge och Spa", heading: "Lounge och Spa",
      proof: [/Njut av en valfri rätt från vår Loungemeny.*glaslounge kombinerat med en avkopplande stund/u],
      note: "I dagspapaketet Lounge och Spa ingår en rätt från loungemenyn.",
      linkTitle: "Loungemeny och dagspa" },
  ]],
  ["johannesbergs-slott-spa", [
    { key: "cafe", url: "https://www.johannesbergsslott.se/dagspa-lunch.html", canonicalOptional: true, region: "body",
      pageTitle: "Dagspa med Lunch - JOHANNESBERGS SLOTT", identitySelector: "h2.wsite-content-title",
      title: "DAGSPA MED LUNCH", heading: "DAGSPA MED LUNCH",
      proof: [/På Johannesbergs Slott erbjuder vi .*en välsmakande lunch/u, /Dagspa med lunch för/u],
      note: "Det finns ett separat dagspapaket med lunch för gäster över 16 år.",
      linkTitle: "Dagspa med lunch och bokningsvillkor" },
  ]],
  ["vansbro-simhall", [
    { key: "sauna", url: "https://www.vansbro.se/uppleva-och-gora/idrott-och-motion/simhall-och-gym/trivsel-och-ordningsregler.html",
      title: "Trivsel och ordningsregler", heading: "Trivsel och ordningsregler",
      proof: [/^För att du ska känna dig trygg och trivas när du är hos oss på Vansbro Simhall och Gym/u, /^I bastun sitter man på handduk, naken\.$/u],
      note: "Simhallen har bastu och kommunen anger basturegler för badgäster.",
      linkTitle: "Simhallens basturegler" },
    { key: "relaxArea", url: "https://www.vansbro.se/uppleva-och-gora/turism.html",
      title: "Turism i Vansbro", heading: "Turism i Vansbro",
      proof: [/^I Medborgarhuset i Vansbro finns en simhall med 25-metersbassäng, bastu och relaxavdelning/u],
      note: "Kommunens besöksinformation listar en relaxavdelning vid simhallen i Medborgarhuset.",
      linkTitle: "Simhallen i Medborgarhuset" },
  ]],
  ["bjorna-simhall", [
    { key: "gym", url: "https://bjorna.nu/service-tjanster/bjorna-sim-sporthall/", region: '[data-elementor-type="wp-page"]',
      title: "Björna Sim- & sporthall", heading: "Björnahallen",
      proof: [/^Björnahallen är en samlingsplats .* badminton och gym\./u, /Genom att vi byggt ihop den med simhallen/u],
      note: "Gymmet finns i sporthallen som är sammanbyggd med simhallen. Gymkort köps separat.",
      linkTitle: "Gym och simhall i Björnahallen" },
  ]],
  ["arjeplogs-simhall", [
    { key: "accessible", url: "https://arjeplog.se/nyheter/simhall-och-omkladningsrum-halls-stangda-fran-lordag-14-februari/",
      title: "Uppdatering: Simhallen öppen från tisdag", heading: "Uppdatering: Simhallen öppen från tisdag",
      proof: [/^Uppdatering 16\/2: Badet öppet som vanligt från tisdag 17 februari\..*på badsidan.*det tillgänglighetsanpassade omklädningsrummet/u],
      note: "Tillgänglighet – Kommunen bekräftar ett anpassat omklädningsrum för badgäster. Bassänglift är inte bekräftad.",
      linkTitle: "Kommunens uppgift om omklädningsrummet" },
  ]],
  ["copperhill-level-spa", [
    { key: "hotTub", url: "https://www.copperhill.se/en/spa/privat-spa/", region: "#services .section-text.text-left.black",
      pageTitle: "Private spa | Relax in an exclusive environment | Copperhill Mountain Lodge",
      title: "An exclusive spa experience", heading: "An exclusive spa experience",
      proof: [/^Experience a secluded and luxurious oasis with a hot tub, sauna,/u],
      note: "Bubbelbadet hör till privatspa som bokas separat och ingår inte i vanlig spaentré.",
      linkTitle: "Privatspa och separat bokning" },
  ]],
  ["hallstaberget-spa", [
    { key: "cafe", url: "https://hallstaberget.se/bistro-spa/", region: "body",
      pageTitle: "Bistro & Spa - Hotell Hallstaberget", identitySelector: "h2",
      title: "Bistro & spa", heading: "Bistro & spa",
      proof: [/^Vi hälsar er hjärtligt välkomna upp på vårt fantastiska berg i Sollefteå, Hallstaberget! Njut av stunden, maten, drycken/u],
      note: "Mat och dryck kan köpas separat i hotellets bistro.",
      linkTitle: "Bistro och meny" },
  ]],
  ["anderstorps-simhall", [
    { url: "https://anderstorpsimhall.se/simhallen/", region: '#simhall .et_pb_text_inner:has(> h3:contains("BADKALAS I SIMHALLEN"))',
      pageTitle: "Simhallen - Anderstorps Simhall och Träningsverket", identitySelector: "h3", directProofTags: "div",
      title: "BADKALAS I SIMHALLEN", heading: "BADKALAS I SIMHALLEN",
      proof: [/köpa i vår kiosk/u, /Du behöver dock boka plats/u],
      note: "Vid bokade badkalas kan arrangören ta med fika eller köpa det i simhallens kiosk. Ordinarie kiosktider är inte angivna.",
      linkTitle: "Badkalas och kiosk" },
  ]],
  ["bollnas-simhall", [
    { url: "https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall",
      title: "Bollnäs simhall", heading: "Bollnäs simhall",
      proof: [/^I simhallen finns två bassänger, en 25-metersbassäng med en 3- och 1-meters svikt/u],
      note: "Det finns sviktbrädor på 1 och 3 meter vid 25-metersbassängen.",
      linkTitle: "Bassänger och sviktbrädor" },
  ]],
  ["dorotea-simhall", [
    { url: "https://www.dorotea.se/uppleva-och-gora/aktiviteter-anlaggningar-och-oppettider/simhall/",
      title: "Simhall", heading: "Simhall",
      proof: [/^I Medborgarhuset har vi en fräsch och fin simhall med 25-metersbassäng och svikt\.$/u],
      note: "Vid 25-metersbassängen finns en sviktbräda.",
      linkTitle: "Bassäng och sviktbräda" },
  ]],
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
  const headings = scope.find(rule.identitySelector ?? "h1");
  const heading = rule.identitySelector ? headings.filter((_, node) => normal(page(node).text()) === rule.title) : headings;
  if (heading.length !== 1 || normal(heading.text()) !== rule.title) throw new Error("Missing reviewed visitor filter title");
  const scopedPage = page("main").length && !rule.identitySelector ? page : load("<main>" + scope.html() + "</main>");
  const content = rule.directProofTags ? scope.children(rule.directProofTags).toArray().map(node => normal(page(node).text()))
    : facilityPageText(scopedPage, rule.heading);
  if (!rule.proof.every(proof => content.some(value => proof.test(value))) ||
      rule.booking && !scope.find("a[href]").toArray().some(node => page(node).attr("href") === rule.booking)) {
    throw new Error("Missing scoped evidence for reviewed " + (rule.key ?? "visit note"));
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
  const base = facility.sections.find(section => section.id === facility.id);
  if (!base || facility.sections.length !== 1 && !rules.every(rule => rule.sectionId === base.id)) return facility;
  let section = base;
  for (const rule of rules) {
    const checked = await trySource(rule.url, async () => confirmed(await fetchOfficial(rule.url), rule));
    const old = rule.key && previous?.id === base.id ? previous.amenities[rule.key] : undefined;
    const available = rule.available ?? true;
    const value = !rule.key ? undefined : checked ? { available, source: { url: rule.url, checkedAt: stamp } }
      : old?.available === available && old.source?.url === rule.url && old.source?.checkedAt ? old : undefined;
    const retainedNote = rule.note && previous?.id === base.id && previous.visit?.notes.includes(rule.note) &&
      previous.visit.links.some(link => link.url === rule.url);
    if (!value && !rule.varvetClosure && (rule.key || !rule.note || !checked && !retainedNote)) continue;
    if (section === base) section = { ...base, amenities: { ...base.amenities } };
    if (value) section.amenities[rule.key] = value;
    if (rule.varvetClosure) applyVarvetRestaurantClosure(section, previous, checked, today);
    if (rule.note && (checked || retainedNote)) {
      const visit = section.visit ?? { notes: [], links: [] };
      section.visit = {
        notes: [...new Set([...visit.notes, rule.note])],
        links: visit.links.some(link => link.url === rule.url) ? visit.links
          : [...visit.links, { url: rule.url, title: rule.linkTitle }],
      };
    }
  }
  return section === base ? facility : { ...facility, sections: facility.sections.map(item => item === base ? section : item) };
}
