import geography from "../data/sweden-geography.json" with { type: "json" };
import { collectOutdoorSiteAccess } from "./swedish-outdoor-site-access.mjs";
import { collectSharedBuildingCafe } from "./swedish-shared-building-cafes.mjs";
import { collectPublicVisitorGuidance } from "./swedish-public-visitor-guidance.mjs";
import { collectTinnerbacksbadetVisitorRules } from "./tinnerbacksbadet-visitor-rules.mjs";
import { collectPingvinenAccess } from "./swedish-pingvinen-access.mjs";
import { collectTinnerbacksbadetMeet } from "./tinnerbacksbadet-meet.mjs";
import { collectTinnerbacksbadetChristmas } from "./tinnerbacksbadet-christmas.mjs";
import { logarangsWinterHours } from "./logarangs-winter-hours.mjs";
import { load } from "cheerio";
import { extractText } from "unpdf";
import { addDays, publicHoursFor, weekday } from "../src/availability.ts";
import { collectSoraPoolTemperatures, hasNamedTemperatureSource, refreshMedleyPoolTemperatures } from "./medley-pool-temperatures.mjs";
import { collectMunktellRiverHours, collectMunktellScopedFacts } from "./munktell-scoped-facts.mjs";
import { collectMedleyLanes, solnaMaintenancePool } from "./medley-lanes.mjs";
import { collectFamilyPoolTemperatures } from "./medley-family-temperatures.mjs";
import { appendStockholmMedleyPoolNotes, applyStockholmMedleyPoolLengths, collectStockholmMedleyPoolFacts, retainStockholmMedleyPoolNotes } from "./medley-stockholm-pool-facts.mjs";
import { collectSkarblacka } from "./skarblacka.mjs";
import { applyAccessibilityGuide } from "./municipal-accessibility.mjs";
import { addLinkedVisitorAmenities, facilityPageText, visitorAmenities, visitorInfoLines } from "./visitor-amenities.mjs";
import { advertisedPreview, minute, normal, parseContact, parsePools, slug, sourceAddress } from "./stockholm.mjs";

const medley = "https://www.medley.se";
export const medleyDirectory = medley + "/vara-anlaggningar/";
const medleySitemap = medley + "/sitemap-0.xml";
const tabyLap = "50-m motionssim";
const tabySplitDates = new Set(["2026-12-28", "2026-12-29", "2027-01-04", "2027-01-05", "2027-01-07"]);
const myrsjoExactOpeningDate = "2027-02-22";
const myrsjoExactOpeningNotice = "Medley anger 22 februari 2027 som öppningsdatum för Myrsjö badhus.";
const bookedActivityHours = /^öppet (?:endast )?i samband med bokad(?: aktivitet|e aktiviteter)$/iu;
const openSwimUrl = website => website + "oppet-bad/";

function accessibilityLinks(xml) {
  const links = new Map();
  const $ = load(xml, { xml: true });
  for (const node of $("url > loc")) {
    const url = $(node).text().trim();
    const venue = /^https:\/\/www\.medley\.se\/(\w[\w-]*)\/tillg(?:a|ae)nglighetsinformation(?:-[\w-]+)?\/$/u.exec(url)?.[1];
    if (venue && !links.has(venue)) links.set(venue, { title: "Tillgänglighetsinformation", url });
  }
  return links;
}

const municipalSwimming = new Set(["alvsbyns-sportcenter", "balsta-simhall", "orjanshallen", "vattenpalatset-kaskad"]);
const outdoor = new Set(["norskogsbadet", "svedenbadet", "huvudstabadet", "simstadion"]);
const outdoorAdmissionLabels = new Map([["huvudstabadet", "Huvudstabadet"], ["svedenbadet", "Öppettider"]]);
const municipalities = {
  jarfallabadet: "Järfälla", "nacka-simhall": "Nacka", nackenbadet: "Nacka",
  "sollentuna-sim-och-sporthall": "Sollentuna", "tyreso-aquarena": "Tyresö", "taby-simhall": "Täby",
  vilundabadet: "Upplands Väsby", norskogsbadet: "Täby", "sora-simhall": "Österåker",
  solskiftesbadet: "Österåker", "solna-simhall": "Solna", svedenbadet: "Solna",
  huvudstabadet: "Solna", "lidingo-simhall": "Lidingö", "myrsjo-badhus": "Nacka",
};
// National directory entries checked for public swimming and municipality.
const nationalMunicipalities = {
  "fjaras-simhall": "Kungsbacka", "kungsbacka-badhus": "Kungsbacka", pingvinen: "Varberg", simstadion: "Varberg",
  hjortensbergsbadet: "Nyköping", "ramdalens-sportcenter": "Oxelösund", munktellbadet: "Eskilstuna", safiren: "Trosa",
  logarangsbadet: "Västerås", tinnerbacksbadet: "Linköping", "ljungsbro-fritidscenter": "Linköping",
  centralbadet: "Norrköping", skarblackabadet: "Norrköping", abybadet: "Norrköping", rasslabadet: "Norrköping",
  harjagersbadet: "Kävlinge", goco: "Mölndal",
};
const weekdays = ["söndag", "måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag"];
const poolFactsPaths = {
  pingvinen: "bad/familjebad/",
  "ramdalens-sportcenter": "bad/familjebad/",
  abybadet: "hyr/",
  rasslabadet: "tillganglighetsinformation-rasslabadet/",
  "ljungsbro-fritidscenter": "bad/",
};
const poolFactsUrl = venue => venue.url + (poolFactsPaths[venue.id] ?? (venue.id === "goco" ? "simning/" : "bad/"));
const groupedTeachingPools = new Map([
  ["taby-simhall", { name: "Multibassänger", evidence: /\btvå varma multibassänger med höj- och sänkbar botten\b/iu }],
  ["kungsbacka-badhus", { name: "Undervisningsbassänger", evidence: /\bde två undervisningsbassängerna\b/iu }],
]);
const nackenbadetMunicipalPage = "https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/";
const nackenbadetProjectFaq = "https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/nya-nackenbadet/faq/";
const myrsjoProjectPage = "https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/orminge-centrum/myrsjosportcentrum/";
const soraCoursesPage = medley + "/sora-simhall/simskola-simkurser/";
const solnaTechnicalReport2020 = "https://www.solna.se/download/18.6743d768179a8f6cc35cee7a/1623307619135/TN%20%C3%85rsredovisning%202020.pdf";
const reviewed50mLanes = {
  munktellbadet: {
    lanes: 10,
    lanesSource: {
      url: "https://svensksimidrott.se/download/18.5df203be19e201d56b5a55f2/1779100200179/T%C3%A4vlings-PM%20DM%20UDM%20Para-DM%20%2850m%29%20i%20Eskilstuna%202026.pdf#page=1",
      checkedAt: "2026-12-03T22:04:00.000Z",
      referenceDate: "2026-05-23",
    },
  },
  "kungsbacka-badhus": {
    lanes: 10,
    lanesSource: { url: "https://www.afgruppen.se/prosjekter/bygg/se/kungsbacka-badhus/", checkedAt: "2026-12-06T10:03:00.000Z" },
  },
};
const poolAccessibility = {
  abybadet: {
    url: medley + "/abybadet/hyr/",
    title: "Hyr Åbybadet",
    pattern: /Vattentemperaturen i rehabbassängen är härliga 32 grader\..*?Här finns det bassänglyft, sängar och duschstolar\./iu,
    summary: "Vid privat hyra av rehabbassängen finns bassänglift, britsar och duschstolar.",
  },
  centralbadet: {
    url: medley + "/centralbadet/tillganglighetsinformation/",
    title: "Tillgänglighetsinformation Centralbadet",
    heading: "Parkering",
    pattern: /Ramp anpassad för Barnvagnar och rullstolsbundna finns i anslutning till entren, simhall och utebadet\./iu,
    summary: "Det finns ramp vid entrén och till simhallen.",
    changingRoom: {
      pattern: /I anslutning till herr- damomklädningsrum finns förutom duschavdelning, två bastur och hk-dusch\b/iu,
      summary: "Det finns en anpassad dusch vid omklädningsrummen.",
    },
    outdoorSummary: "Det finns ramp till utebadet.",
  },
  hjortensbergsbadet: {
    url: medley + "/hjortensbergsbadet/tillgaenglighetsinformation/",
    title: "Tillgänglighetsinformation Hjortensbergsbadet",
    pattern: /kombi-omklädningsrummet utrustat med dusch, skåp, duschstol, toalett/iu,
    summary: "Kombi-omklädningsrummet har dusch, duschstol och toalett för besökare som behöver assistans eller avskild dusch.",
    visitorDetails: [{
      heading: "Till badhuset",
      pattern: /^Vid behov finns vår höj\/sänkbara stol för dig som behöver assistans ner i bassäng[.] Be personalen om hjälp[.]$/u,
      summary: "Be personalen om hjälp med den höj- och sänkbara stolen för att komma ner i vattnet.",
    }],
    relaxColdPool: true,
  },
  jarfallabadet: {
    title: "Tillgänglighetsinformation Järfällabadet",
    heading: "Till bassängrummet",
    pattern: /Multibassäng 1 som är utrustad med lyftplan för att man via särskild rullstol.*säga till om assistans från personalen.*Även 50 m bassängen har lyftplan\./iu,
    summary: "Multibassäng 1 och 50-metersbassängen har lyftplattformar ner i vattnet. Be personalen om hjälp. Multibassäng 1 nås från flexomklädningsrummet och lyftplattformen används med en särskild rullstol.",
    changingRoom: {
      heading: "Till omklädningsrummen",
      pattern: /FLEX-omklädningsrummen (?:är )?utrustade med hytter där en har lyftanordning[.] Duschbrits finns i FLEX[.]/iu,
      summary: "En hytt i FLEX-omklädningsrummet har lyftanordning och där finns också duschbrits.",
    },
  },
  logarangsbadet: {
    url: medley + "/logarangsbadet/tillganglighetsinformation/",
    title: "Tillgänglighetsinformation Lögarängsbadet",
    heading: "Till bassängrummet",
    pattern: /Till samtliga bassänger finns lyftplan för att man via särskild rullstol kan ta sig ner i bassängerna\. Du behöver säga till om assistans från personalen för att nyttja dessa lyftplan\./iu,
    summary: "Inomhusbassängerna har lyftplattformar för en särskild rullstol. Be personalen om hjälp med lyftplattformen.",
    changingRoom: {
      pattern: /kombi-omklädningsrummen utrustade med hytter där en har telfer \(lyftanordning\) och duschbrits\./iu,
      summary: "En hytt i kombi-omklädningsrummet har taklift och duschbrits.",
    },
  },
  "lidingo-simhall": {
    title: "Tillgänglighetsinformation Lidingö Simhall",
    heading: "Till bassängrummet",
    pattern: /Direkt via KOMBI, når du Multibassängen som är utrustad med lyftplan för att man via särskild rullstol.*säga till om assistans från personalen/iu,
    summary: "Från kombiomklädningsrummet kommer du till multibassängens lyftplattform. Plattformen används med en särskild rullstol. Be personalen om hjälp.",
    changingRoom: {
      heading: "Till omklädningsrummen",
      pattern: /kombi-omklädningsrummen utrustade med hytter där två har lyftanordning[.] Rullstolar för våt miljö och duschbrits finns i Kombi[.]/iu,
      summary: "Kombi har två hytter med lyftanordning, rullstolar för våt miljö och en duschbrits.",
    },
    visitorDetails: [
      { heading: "Till omklädningsrummen", pattern: /^Samtliga omklädningsrum är utrustade med skötbord[.]?$/iu,
        summary: "Alla omklädningsrum har skötbord." },
      { heading: "Till bassängrummet", pattern: /^Vid barnpoolområdet finns en gemensam bastu[.]?$/iu,
        summary: "Vid barnpoolen finns en gemensam bastu." },
    ],
  },
  "ljungsbro-fritidscenter": {
    url: medley + "/ljungsbro-fritidscenter/tillganglighetsinformation/",
    title: "Tillgänglighetsinformation Ljungsbro fritidscenter",
    checks: [
      { heading: "Till simhallen", pattern: /Handikappstege finns till 25-m bassängen\b/iu },
      { heading: "Till omklädningsrummen", pattern: /I anslutning till herr- damomklädningsrum finns förutom duschavdelning också bastu samt RWC\b/iu },
      { heading: "Hitta till Ljungsbro fritidscenter", pattern: /Dörröppnare på väggen till höger om entrén\b/iu },
    ],
    summary: "25-metersbassängen har en anpassad badstege. Tillgänglig toalett finns vid omklädningsrummen. Dörröppnaren sitter till höger om entrén.",
  },
  safiren: {
    url: medley + "/safiren/tillganglighetsinformation/",
    title: "Tillgänglighetsinformation Safiren",
    pattern: /Vid behov finns vår höj\/sänkbara stol för dig som behöver assistans ner i bassäng\. Be personalen om hjälp\./iu,
    summary: "Be personalen om hjälp med den höj- och sänkbara stolen för att komma ner i en bassäng.",
    changingRoom: {
      pattern: /kombi-omklädningsrummet utrustat med dusch, skåp, duschstol, toalett/iu,
      summary: "Kombi-omklädningsrummet har dusch, duschstol och toalett.",
    },
    visitorDetails: [
      { pattern: /^Handikappsparkering i nära anslutning till entrén$/iu, summary: "Tillgänglig parkering finns nära entrén." },
      { pattern: /^Dörröppnare tillgängliga för entrédörren in\/ut$/iu, summary: "Entrédörren har dörröppnare." },
      { pattern: /kombi har egen entre på baksidan[.]$/iu, summary: "Kombi-omklädningsrummet har egen entré på baksidan." },
      { pattern: /^Drift via kombi-omklädningsrummet når du motionsbassängen, Rehabpool och undervisningen[.]$/iu,
        summary: "Från kombi-omklädningsrummet når du motionsbassängen, rehabpoolen och undervisningsbassängen." },
    ],
  },
  munktellbadet: {
    url: medley + "/munktellbadet/tillganglighetsinformation-munktellbadet/",
    title: "Tillgänglighetsinformation Munktellbadet",
    checks: [
      { heading: "Till omklädningsrummen", pattern: /FLEX-omklädningsrummen utrustade med hytter där två har lyftanordning\. Duschbrits finns i FLEX\./iu },
      { heading: "Till bassängrummet", pattern: /Multibassäng 1 som är utrustad med lyftplan för att man via särskild rullstol.*säga till om assistans från personalen.*50 m bassängen har portabel lift\./iu },
    ],
    summary: "50-metersbassängen har en portabel lift. Multibassäng 1 har lyftplattform för en särskild rullstol. Be personalen om hjälp med lyftplattformen. I flexomklädningsrummen finns två hytter med lift och en duschbrits.",
  },
  "nacka-simhall": {
    title: "Tillgänglighetsinformation Nacka simhall",
    heading: "Bassängerna",
    pattern: /Det finns en mobil lift från bassängkanten ner till bassängen\./iu,
    summary: "En mobil bassänglift går från bassängkanten ner i vattnet.",
    changingRoom: {
      heading: "Omklädningsrum, toaletter och duschar",
      pattern: /(?:^| )I anläggningen finns ett specialomklädningsrum[.] De kan exempelvis användas av personer som har en ledsagare av motsatt kön[.] Det finns dock ingen dusch eller toalett där[.]/iu,
      summary: "Det separata omklädningsrummet kan användas med en ledsagare av annat kön. Det har ingen dusch eller toalett.",
    },
    visitorDetails: [
      { heading: "Omklädningsrum, toaletter och duschar", pattern: /^Automatiska dörröppnare till omklädningsrummen och ut till simhallen[.]$/iu,
        summary: "Det finns automatiska dörröppnare till omklädningsrummen och simhallen." },
      { heading: "Omklädningsrum, toaletter och duschar", pattern: /^RWC finns på duschavdelningen i herrarnas- och damernas omklädningsrum och även skötbord[.]$/iu,
        summary: "Både herrarnas och damernas duschavdelning har tillgänglig toalett och skötbord." },
    ],
  },
  nackenbadet: {
    url: medley + "/nackenbadet/tillganglighetsinformation-nacka-simhall/",
    title: "Tillgänglighetsinformation Näckenbadet",
    heading: "Hiss",
    pattern: /Inne i simhallen finns det hiss för att komma ner i bägge bassängerna\./iu,
    summary: "Medley uppger att det finns hiss ner i vattnet i två bassänger. Fråga personalen vilka bassänger det gäller.",
    fallback: {
      url: nackenbadetMunicipalPage,
      title: "Näckenbadet",
      heading: "Fakta",
      pattern: /Tillgänglighetsanpassad bassänghiss\./iu,
      summary: "Nacka kommun uppger att det finns en bassänglift. Fråga personalen vilken bassäng liften kan användas i.",
    },
  },
  rasslabadet: {
    url: medley + "/rasslabadet/tillganglighetsinformation-rasslabadet/",
    title: "Tillgänglighetsinformation Råsslabadet",
    heading: "Entré, omklädningsrum, sittplatser, toaletter",
    pattern: /Dörröppnare finns till höger om entrén\..*?RWC finns i entrén\./iu,
    summary: "Dörröppnaren sitter till höger om entrén. Det finns en rullstolsanpassad toalett i entrén.",
  },
  simstadion: {
    url: medley + "/simstadion/bad/",
    title: "Bad & upplevelser i Varberg",
    pattern: /Omklädningsrum med dusch\/toaletter\/HWC och bastu\./iu,
    summary: "Tillgänglig toalett finns i omklädningsutrymmena.",
  },
  "sollentuna-sim-och-sporthall": {
    title: "Tillgänglighetsinformation Sollentuna sim- och sporthall",
    heading: "Till bassängrummet",
    pattern: /Vid den stora bassängen och undervisningsbassängen finns det patient hissar.*säga till om assistans från personalen.*om du inte har en egen assistans med dig\./iu,
    summary: "Det finns bassängliftar vid 25-metersbassängen och undervisningsbassängen. Be personalen om hjälp om du kommer utan egen assistans.",
  },
  "solna-simhall": {
    url: medley + "/solna-simhall/tillganglighetsinformation-solna-simhall/",
    title: "Tillgänglighetsinformation Solna simhall",
    heading: "Till bassängrummet",
    pattern: /Direkt via FLEX, når du simhallen\./iu,
    summary: "Flexomklädningsrummet har direkt ingång till simhallen.",
  },
  solskiftesbadet: {
    title: "Tillgänglighetsinformation Solskiftesbadet",
    pattern: /Solskiftesbadet är endast öppet i samband med bokade aktiviteter\..*En lyft finns för att ta sig i och ur bassängerna, samt en stolslyft till stora bassängen\./iu,
    summary: "Badet är öppet vid bokade aktiviteter. Det finns en lift för att komma i och ur bassängerna och en stollift vid 12-metersbassängen.",
    visitorDetails: [
      { heading: "Parkering", pattern: /^Det finns 2 st parkeringsplatser för rörelsehindrade på gatan utanför entrén[.]$/u,
        summary: "Två tillgängliga parkeringsplatser finns på gatan utanför entrén." },
      { heading: "Entré, omklädningsrum, sittplatser, toaletter", pattern: /\bRWC finns i entrén[.](?: |$)/u,
        summary: "Tillgänglig toalett finns i entrén." },
      { heading: "Entré, omklädningsrum, sittplatser, toaletter",
        pattern: /^Omklädningsrummen är utrustade med bänkar, lyftar och duschbritsar[.] Här finns även duschstolar som kan tas med in till duschrum och simhall[.]$/u,
        summary: "Omklädningsrummen har bänkar, lyftar och duschbritsar. Flyttbara duschstolar finns." },
      { heading: "Simhallen", pattern: /\bHär finns en 12-metersbassäng vars djup är mellan 90 cm till 1,5 m[.]/u,
        summary: "12-metersbassängen är 0,9–1,5 m djup." },
    ],
  },
  "sora-simhall": {
    url: medley + "/sora-simhall/tillganglighetsinformation-sora-simhall/",
    title: "Tillgänglighetsinformation Söra Simhall",
    checks: [
      { heading: "Inne i badhuset", pattern: /Receptionen ligger en trappa upp och nås via trappor eller hiss i entréplan\./iu },
      { heading: "Till omklädningsrummen", pattern: /En duschstol finns i anslutning till herrarnas duschrum\./iu },
    ],
    summary: "Det finns hiss från entréplanet till receptionen. En duschstol finns vid herrarnas duschrum.",
    visitorDetails: [
      { heading: "Hitta till Söra Simhall", pattern: /^Det finns 2 st hk-platser på gatan i direkt anslutning till entrén[.](?: |$)/u,
        summary: "Det finns två tillgängliga parkeringsplatser på gatan vid entrén." },
      { heading: "Inne i badhuset", pattern: /^Café, shop och handikapptoalett finns i anslutning till receptionen[.](?: |$)/u,
        summary: "Det finns en tillgänglig toalett vid receptionen." },
      { heading: "Till omklädningsrummen", pattern: /^I omklädningsrummen finns skåp, och även hytter för dig som behöver byta om enskilt[.](?: |$)/u,
        summary: "Det finns hytter för enskilt ombyte." },
      { heading: "Till omklädningsrummen", pattern: /Skötbord finns på WC i både herr- och damomklädningsrum[.]$/iu,
        summary: "Skötbord finns på toaletten i både herrarnas och damernas omklädningsrum." },
      { heading: "Till omklädningsrummen", pattern: /^Barnstolar finns i anslutning till duschrummen[.]/iu,
        summary: "Barnstolar finns vid duschrummen." },
      { heading: "Till omklädningsrummen", pattern: /I anslutning till herr- och damomklädningsrum finns duschrum och bastu[.]/iu,
        summary: "Det finns bastu vid både herrarnas och damernas omklädningsrum." },
    ],
  },
  "taby-simhall": {
    title: "Tillgänglighetsinformation Täby simhall",
    heading: "Plan 2 - Bassäng",
    pattern: /Multibassäng 1 och 2 samt stora bassäng är tillgänglighetsanpassade med trappa och hiss ner i bassäng\./iu,
    summary: "50-metersbassängen och multibassäng 1 och 2 har trappor och hiss ner i vattnet. Se bassängernas egna öppettider inför besöket.",
    visitorDetails: [
      { heading: "Hitta till Täby Simhall", pattern: /^Det finns 4 st hk-platser i direkt anslutning till entrén[.]$/u,
        summary: "Det finns fyra tillgängliga parkeringsplatser precis vid entrén." },
      { heading: "Plan 2 - Bassäng", pattern: /^Från bassängplan kan du handla från caféet[.]$/u,
        summary: "Du kan handla från caféet på bassängplanet." },
    ],
    changingRoom: {
      heading: "Plan 2 - Korridor & omklädningsrum",
      pattern: /FLEX-omklädningsrummen utrustade med hytter där en har lyftanordning\. Duschbrits finns i FLEX\./u,
      summary: "I FLEX-omklädningsrummen finns en hytt med lyftanordning och en duschbrits.",
    },
  },
  tinnerbacksbadet: {
    url: medley + "/tinnerbacksbadet/tillganglighetsinformation-tinnerbacksbadet/",
    title: "Tillgänglighetsinformation Tinnerbäcksbadet",
    pattern: /BASSÄNGERNA Vi har möjlighet att använda lift i fler av våra bassänger som underlättar när en rörelsehindrad person ska hjälpas ner i vattnet\. Det finns i:(?: 50 m bassäng){1,2}(?: 25 m bassäng){1,2}(?: Undervisningsbassäng){1,2} Varmbassäng\b/iu,
    summary: "Bassänglift finns vid de båda inomhusbassängerna på 50 och 25 meter, undervisningsbassängen och varmbassängen.",
    changingRoom: {
      pattern: /special omklädningsrum med dusch och toalett\..*Ett av dessa omklädningsrum är även utrustat med brits och taklift\..*möjlighet att låna badrullstolar\./iu,
      summary: "Det finns anpassade omklädningsrum med dusch och toalett. Ett har brits och taklift. Badrullstol finns att låna.",
    },
  },
  "tyreso-aquarena": {
    title: "Tillgänglighetsinformation Tyresö Aquarena",
    pattern: /Multibassängen är utrustad av en hiss för rullstolsbundna\. Be personal om hjälp för att använda den\./iu,
    summary: "Multibassängen har en bassänglift. Be personalen om hjälp att använda den och se öppettiderna för lek i multibassängen inför besöket.",
    changingRoom: {
      pattern: /Varje omkl\. är utrustad med RWC med skötbord och i hk omkl\. finns rullstol att låna anpassad till simhallen\./iu,
      summary: "Omklädningsrummen har tillgängliga toaletter med skötbord. I det anpassade omklädningsrummet kan du låna en rullstol för simhallen.",
    },
  },
  vilundabadet: {
    title: "Tillgänglighetsinformation Vilundabadet",
    pattern: /Multibassängen är utrustad med en taklyft för rullstolsburna\..*I familjebadet finns en handikappramp så man kan köra ner med rullstol i bassängen\./iu,
    summary: "Multibassängen har en taklift. I familjebadet finns en ramp ner i vattnet som kan användas med rullstol.",
  },
};
const outdoorSections = {
  hjortensbergsbadet: {
    facilityName: "Hjortensbergsbadet",
    source: "https://www.nykoping.se/uppleva--gora/idrott-motion-och-friluftsliv/badhus-simhall-pool",
    verifySummerSeason: true,
    gym: true,
    pools: [
      { name: "50-metersbassäng", kind: "lap", length: 50 },
      { name: "Hoppbassäng", kind: "diving" },
      { name: "Plaskpool", kind: "leisure" },
    ],
  },
  centralbadet: {
    outdoorOnlyLength: 50,
    verifySummerSeason: true,
    pools: [
      { name: "50-metersbassäng", kind: "lap", length: 50 },
      { name: "Undervisningsbassäng", kind: "teaching", length: 25 },
      { name: "Hoppbassäng", kind: "diving" },
      { name: "Plaskbassäng", kind: "leisure" },
    ],
  },
  logarangsbadet: {
    pools: [
      { name: "Stora bassängen", kind: "leisure", length: 40 },
      { name: "Mindre bassäng och splashområde", kind: "leisure" },
    ],
  },
  tinnerbacksbadet: {
    name: "Tinnis utomhusbad",
    parseSeason: tinnisOutdoorHours,
    pools: [
      { name: "50-metersbassäng", kind: "lap", length: 50 },
      { name: "Barnbad", kind: "leisure" },
    ],
  },
};
const simstadion = {
  id: "simstadion",
  municipalSource: "https://varberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus",
  pools: [
    { name: "50-metersbassäng", kind: "lap", length: 50, lanes: 8 },
    { name: "Hoppbassäng", kind: "diving" },
    { name: "Undervisningsbassäng", kind: "teaching" },
    { name: "Plaskbassäng", kind: "leisure" },
  ],
  photo: {
    url: "https://visitvarberg.se/images/18.2cd74b9218f4d69f6a789c82/1706090586512/Simstadion.webp",
    source: "https://visitvarberg.se/uppleva/simstadion",
    caption: "Simstadions utomhusbassänger vid Varbergs fästning",
    publisher: "Visit Varberg",
    cover: true,
  },
};
const outdoorHoursPattern = /^(?:ute(?:bad|bassäng)|utomhus(?:bad|bassäng)|50\s*[-– ]*m(?:eters?)?\b.*utomhus)/iu;
const skarblackaPhoto = {
  url: "https://images.svenskalag.se/ea7f9356-8aab-4239-a23c-802a1bad0551/IMG_5047.jpg?0",
  source: "https://www.svenskalag.se/norrkopingtriathlon/nyheter/2200084/simtraning-i-skarblacka-simhall",
  caption: "Bassängbild från föreningens sida om simträning i Skärblacka",
  publisher: "Norrköping Triathlon",
  cover: true,
};

function rowKind(label, isOutdoor) {
  if (/entré|insläpp|^reception/iu.test(label) && !/simhall/iu.test(label)) return "entry";
  if (/^gym\b/iu.test(label)) return "gym";
  if (/^(?:(?:öppettider\s+)?simhall|(?:öppet|öppettider)(?: för)? allmänhet|bemannade öppettider för simhallen|\d{2}\s*[- ]?m(?:eter[s]?)?[- ]+.*(?:bassäng|motionssim|snabbsim)|(?:stora |lilla |varm|hopp|undervisnings|multi)bassäng|äventyrs|aktivitetsbad|familjebad|kvinnosim|(?:endast )?motions(?:sim|bassäng)|öppet i samband)/iu.test(label)
      || bookedActivityHours.test(label) || (isOutdoor && !/café|kafé|kiosk/iu.test(label))) return "swim";
}

function timePairs(values) {
  if (values.length % 2 !== 0) return null;
  const intervals = [];
  for (let index = 0; index < values.length; index += 2) {
    const start = minute(values[index]), end = minute(values[index + 1]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end || end > 1440) return null;
    intervals.push({ start, end });
  }
  return intervals;
}

function isoDate(label, today) {
  const match = label.match(/\((\d{1,2})\s+([A-Za-z]{3})\.?\)/u);
  if (!match) return undefined;
  const months = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  const month = months.indexOf(match[2].toLowerCase().replace("may", "maj").replace("oct", "okt")) + 1;
  if (!month) return undefined;
  const year = Number(today.slice(0, 4));
  const suffix = `-${String(month).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
  const thisYear = year + suffix;
  const elapsed = Date.parse(today) - Date.parse(thisYear);
  const date = elapsed > 183 * 86_400_000 ? year + 1 + suffix
    : elapsed < -183 * 86_400_000 ? year - 1 + suffix : thisYear;
  const weekday = weekdays.findIndex(day => label.toLowerCase().startsWith(day));
  if (Number(date.slice(8)) !== new Date(date).getUTCDate() ||
      (weekday >= 0 && weekday !== new Date(date).getUTCDay())) return undefined;
  return date;
}

function lidingoMultiHours(group, lines, exceptions, today) {
  const validity = lines.find(line => /^Dessa tider gäller fram till v\s*\d{1,2}\b/iu.test(line));
  const finalWeek = Number(validity?.match(/\d+/u)?.[0]);
  const thursday = group.week[3];
  const oddPlay = thursday?.find(interval => /gäller ojämna veckor/iu.test(interval.note ?? ""));
  const evenPlay = lines.find(line => /^Torsdagar jämna veckor är öppen för lek/iu.test(line));
  group.notes.push(...[validity, evenPlay].filter(Boolean));
  if (oddPlay) group.week[3] = null;
  if (finalWeek < 2 || finalWeek > 53 || !Number.isInteger(finalWeek)) return;

  const year = isoDate("(24 Dec)", today).slice(0, 4);
  const januaryFourth = `${year}-01-04`;
  const weekOne = addDays(januaryFourth, -weekday(januaryFourth));
  group.validTo = addDays(weekOne, (finalWeek - 1) * 7 - 1);
  if (!oddPlay) return;
  const clocks = evenPlay?.match(/\b\d{1,2}:\d{2}\b/gu) ?? [];
  const evenWindows = clocks.length === 4 ? timePairs(clocks) : null;
  const morning = thursday.filter(interval => interval !== oddPlay);
  const currentThursday = addDays(today, 3 - weekday(today));
  for (let date = currentThursday; date <= group.validTo; date = addDays(date, 7)) {
    if (exceptions.some(row => row.label === group.label && row.from === date)) continue;
    const isoWeek = 1 + Math.floor((Date.parse(date) - Date.parse(weekOne)) / (7 * 86_400_000));
    const intervals = isoWeek % 2 ? thursday
      : evenWindows && [...morning, ...evenWindows.map(interval => ({ ...interval, note: "Lek" }))];
    if (intervals) exceptions.push({ label: group.label, kind: group.kind, from: date, to: date, intervals });
  }
}

export function medleyHours($, venue, today, checkedAt) {
  const source = { url: venue.url + "oppettider/", checkedAt };
  const currentMonday = addDays(today, -weekday(today));
  const central = venue.id === "centralbadet" && source.url === medley + "/centralbadet/oppettider/" &&
    $("link[rel=canonical]").attr("href") === source.url &&
    normal($("main h1").text()) === "Öppettider på Centralbadet";
  const centralLap = "25-m bassängen motionssim", centralPlay = "Lek/Hopptorn 25-m bassängen", centralCrocco = "Crocco Island";
  let centralSaturdayPlay = false;
  const amenityHours = new Set();
  const lidingoOneOff = [];
  const fjarasEarlyCardholders = venue.id === "fjaras-simhall" &&
    normal($("main h1").text()) === "Öppettider på Fjärås Simhall" &&
    $("main p").toArray().some(node =>
      !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length &&
      /På tisdagar och torsdagar kl[.]? 07[.:]00[-–]08[.:]00 har vi enbart öppet för kortinnehavare, kassan är då stängd[.]/iu
        .test(normal($(node).text())));
  const info = new Map($("main h4").toArray().flatMap(header => {
    const nodes = $(header).nextUntil("h4,h3", "p,ul");
    const lines = [...nodes.filter("p").toArray(), ...nodes.find("li").toArray()].map(node => normal($(node).text()));
    return lines.length ? [[normal($(header).text()), lines]] : [];
  }));
  const groups = $("table tbody tr").toArray().flatMap(row => {
    const cells = $(row).children("td").toArray();
    const label = normal($(cells[0]).text());
    const play = /^(?:Lek & Rutschkanor|Lek i (?:25\s*m\s+|multi)bassängen)$/iu.test(label) || central && label === centralPlay;
    const crocco = central && label === centralCrocco;
    const kind = play || crocco || Object.hasOwn(outdoorSections, venue.id) && outdoorHoursPattern.test(label)
      ? "swim" : rowKind(label, venue.environment === "outdoor");
    const amenity = /^(?:café|kafé)$/iu.test(label) ? "cafe"
      : /^hopptorn$/iu.test(label) ? "divingTower" : undefined;
    if ((!kind && !amenity) || cells.length !== 8) return [];
    const restricted = /kvinnosim|bokad aktivitet|endast motionssim från/iu.test(label) || bookedActivityHours.test(label);
    const week = cells.slice(1).map((cell, dayIndex) => {
      const el = $(cell);
      const clocks = el.find("time[datetime]").toArray();
      if (!clocks.length) return el.find(".closed").length || /stängt/iu.test(el.text()) ? [] : null;
      return timePairs(clocks.map(node => $(node).attr("datetime")))?.map((interval, index) => {
        const note = kind === "swim" && (venue.id === "lidingo-simhall" || venue.id === "taby-simhall")
          ? normal($(clocks[index * 2 + 1]).next("small.oh-info").text())
          : fjarasEarlyCardholders && kind === "swim" && restricted && /^Endast motionssim från 12 år$/iu.test(label) &&
            (dayIndex === 1 || dayIndex === 3) && interval.start === 420 && interval.end === 480
            ? "Endast kortinnehavare, kassan är stängd." : "";
        return { ...interval, ...(restricted && { restricted: true }), ...(note && { note }) };
      }) ?? null;
    });
    if (venue.id === "lidingo-simhall" && label === "25m bassängen" && kind === "swim" &&
        source.url === "https://www.medley.se/lidingo-simhall/oppettider/" &&
        $("link[rel=canonical]").attr("href") === source.url &&
        normal($("main h1").text()) === "Öppettider på Lidingö Simhall") {
      const friday = $(cells[5]).find("small.oh-info").toArray().filter(node =>
        !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length);
      const notes = friday.map(node => normal($(node).text()));
      if (notes.some(text => /^Dagens öppettider gäller endast \d{1,2}\/\d{1,2}[.]?$/iu.test(text))) {
        const date = "2026-12-11";
        const [interval] = week[4] ?? [];
        // The source doesn't print a year. Never renew a dated Friday as a regular Friday.
        if (today >= "2026-12-07" && today <= date && notes.length === 1 &&
            /^Dagens öppettider gäller endast 11\/12[.]?$/iu.test(notes[0]) &&
            week[4]?.length === 1 && interval.start === 360 && interval.end === 1050 && interval.note === notes[0]) {
          lidingoOneOff.push({ from: date, to: date, label, kind, intervals: [{ start: 360, end: 1050 }] });
        }
        week[4] = null;
      }
    }
    if (amenity) {
      if (week.some(day => day?.length)) amenityHours.add(amenity);
      return [];
    }
    const poolLength = play ? undefined : label.match(/\b(25|50)[ -]*m(?:eters?)?\b/iu)?.[1];
    const poolKind = poolLength || /motions(?:sim|bassäng)/iu.test(label) ? "lap"
      : /undervisningsbassäng|multibassäng/iu.test(label) ? "teaching"
        : play || crocco || /äventyrs|familjebad|aktivitetsbad/iu.test(label) ? "leisure" : undefined;
    if (central && label === centralLap) {
      const flags = $(cells[6]).find("small.oh-info").toArray().filter(node =>
        !$(node).closest("[hidden],[aria-hidden=true i],[inert]").length);
      const cutoff = flags.map(node => normal($(node).text())).find(text => /^Endast lek från \d{1,2}:\d{2}$/iu.test(text));
      if (cutoff) {
        const end = minute(cutoff.split(" ").at(-1));
        const saturday = week[5];
        if (saturday?.length !== 1 || !(saturday[0].start < end && end < saturday[0].end)) {
          throw new Error("Unrecognized Centralbadet Saturday lap cutoff");
        }
        centralSaturdayPlay = true;
        week[5] = [{ ...saturday[0], end }];
      }
    }
    const notes = restricted ? [label] : [];
    if ($("link[rel=canonical]").attr("href") === source.url && kind === "swim") {
      const fridayInfo = $(cells[5]).find("small.oh-info").toArray().filter(node =>
        !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length).map(node => normal($(node).text()));
      if (venue.id === "ljungsbro-fritidscenter" && label === "Simhall" &&
          fridayInfo.some(text => /^Endast motionssim från 17:00$/iu.test(text)) &&
          week[4]?.some(interval => interval.start < 1020 && interval.end > 1020)) {
        notes.push("Fredagar från kl. 17.00 är det endast motionssim.");
      }
      if (venue.id === "fjaras-simhall" && label === "Motionssimbanor, lekbanor & plaskbassäng" &&
          fridayInfo.some(text => /^Kl 17[-–]19 har vi lekkväll i hela bassängen!$/iu.test(text)) &&
          week[4]?.some(interval => interval.start <= 1020 && interval.end === 1140)) {
        notes.push("Fredagar kl. 17.00–19.00 är hela bassängen avsedd för lek.");
      }
    }
    if (play || venue.id === "tyreso-aquarena" && label === "Simhall") {
      notes.push(...(info.get(label) ?? []).filter(line => /endast öppet för simning|åldersgräns/iu.test(line)));
    }
    if (venue.id === "sollentuna-sim-och-sporthall" && label === "Simhallen (25 m bassäng)") {
      notes.push(...(info.get(label) ?? []).filter(line => /motionssim|vuxensim|familjebad/iu.test(line)));
    }
    const group = { label, kind, week, notes, source,
      ...(poolLength ? { poolLength: Number(poolLength) } : {}), ...(poolKind ? { poolKind } : {}) };
    return kind === "swim" && /\bgym\b/iu.test(label) ? [group, { ...group, kind: "gym" }] : [group];
  });
  // An explicit admission row takes precedence over a longer staffed reception window.
  const explicit = groups.some(group => group.kind === "entry" && /entré|insläpp/iu.test(group.label));
  const hours = groups.filter(group => (!explicit || group.kind !== "entry" || /entré|insläpp/iu.test(group.label)) &&
    (group.label !== centralPlay || central && centralSaturdayPlay));
  const exceptions = [];
  const notices = [];
  const holidaySwimming = [];
  const tabyHolidayDates = new Set();
  const staleFjaras = new Map();
  const exactHoursPage = $("link[rel=canonical]").attr("href") === source.url;
  const hidden = "[hidden],[aria-hidden=true i],[inert]";
  const holidayHeaders = $(".info-box h4").toArray();
  const tabySplitPage = exactHoursPage && venue.id === "taby-simhall" &&
    source.url === medley + "/taby-simhall/oppettider/" &&
    normal($("main h1").text()) === "Öppettider på Täby Simhall" &&
    holidayHeaders.filter(header => normal($(header).text()) === tabyLap).length === 1;
  for (const header of holidayHeaders) {
    const label = normal($(header).text());
    const group = hours.find(entry => entry.label.toLowerCase() === label.toLowerCase());
    const items = $(header).parent().find(".price-item").toArray();
    if (exactHoursPage && venue.id === "harjagersbadet" && ["Relax", "Vattenrutschkana"].includes(label)) {
      for (const item of items) {
        const name = normal($(item).find(".price-label").text());
        const value = normal($(item).find(".price-value").text());
        const date = isoDate(name, today);
        const exactClosure = label === "Relax" ? /^Storstädning av poolen \(15 Dec\)$/iu
          : /^Barnlandet och vattenrutschbanan stängt pga storstädning i poolen \(15 Dec\)$/iu;
        if (date === "2026-12-15" && today <= date && exactClosure.test(name) && /^stängt$/iu.test(value)) {
          const text = label === "Relax" ? "Relaxavdelningen stängd för storstädning."
            : "Barnlandet och vattenrutschbanan stängda för storstädning.";
          notices.push({ text, url: source.url, from: date, to: date,
            ...(label === "Relax" && { unavailableAmenities: ["relaxArea"] }) });
        }
      }
    }
    if (!group) continue;
    if (exactHoursPage && venue.id === "fjaras-simhall"
      && normal($("main h1").text()) === "Öppettider på Fjärås Simhall"
      && ["Motionssimbanor, lekbanor & plaskbassäng", "Gym"].includes(label)) {
      const names = items.map(item => normal($(item).find(".price-label").text()));
      // A weekday contradicting the date identifies a different holiday edition.
      // Do not accept the remaining Christmas rows simply because they omit a weekday.
      const wrongEdition = names.some(name => /^(?:söndag|måndag|tisdag|onsdag|torsdag|fredag|lördag) \(23 Dec\)$/iu.test(name)
        && !isoDate(name, today));
      if (wrongEdition) {
        const affected = names.filter(name => /\((?:23|24|25|26|31) Dec\)$|\(1 Jan\)$/iu.test(name))
          .map(name => isoDate(name.slice(name.lastIndexOf("(")), today)).filter(date => date && date >= today);
        for (const date of affected) {
          const kinds = staleFjaras.get(date) ?? new Set();
          kinds.add(group.kind);
          if (group.kind === "swim") kinds.add("entry");
          staleFjaras.set(date, kinds);
        }
        continue;
      }
    }
    // Täby's official 50 m lap timetable lists the morning and evening as
    // separate rows in one panel on these dates. Preserve the midday gap.
    const tabySplit = new Map();
    if (tabySplitPage && label === tabyLap && !$(header).closest(hidden).length) {
      for (const item of items) {
        const name = normal($(item).find(".price-label").text());
        const date = isoDate(name, today);
        if (!tabySplitDates.has(date)) continue;
        const rows = tabySplit.get(date) ?? [];
        rows.push({ item, name, value: normal($(item).find(".price-value").text()) });
        tabySplit.set(date, rows);
      }
    }
    for (const item of items) {
      const name = normal($(item).find(".price-label").text());
      const value = normal($(item).find(".price-value").text());
      const date = isoDate(name, today);
      if (!date) continue;
      const split = tabySplit.get(date);
      if (split?.length > 1) {
        if (split[0].item !== item) continue;
        const intervals = split.length === 2 && split.every(row => /^\(\d{1,2} (?:Dec|Jan)\)$/u.test(row.name) &&
          !$(row.item).closest(hidden).length && /^\d{2}:\d{2} *[-–] *\d{2}:\d{2}$/u.test(row.value))
          ? timePairs(split.flatMap(row => row.value.match(/\d{2}:\d{2}/gu))) : null;
        intervals?.sort((a, b) => a.start - b.start);
        if (intervals && intervals[0].end < intervals[1].start) {
          exceptions.push({ label, kind: group.kind, from: date, to: date, intervals });
        } else {
          exceptions.push({ label, kind: group.kind, from: date, to: date, unconfirmed: true });
        }
        continue;
      }
      const times = [...value.matchAll(/\b\d{1,2}:\d{2}\b/gu)].map(match => match[0]);
      const closed = /\bstängt\b/iu.test(value) || !value && /\bstängt\b/iu.test(name);
      const intervals = closed ? [] : times.length ? timePairs(times) : null;
      if (!intervals) continue;
      const holiday = /julafton|juldagen|annandag\s*jul|nyårs\s*(?:dagen|afton)|trettondag|påsk|midsommar/iu.test(name);
      if (venue.id === "taby-simhall" && holiday && label === "Familjebad") tabyHolidayDates.add(date);
      const restricted = group.notes.includes(group.label);
      if (venue.id === "solna-simhall" && group.label === "Simhall" && closed && solnaMaintenancePool(name)) {
        notices.push({ text: `${name} · ${value}`, url: source.url, from: date, to: date });
        continue;
      }
      const day = weekday(date);
      const weekly = group.week[day];
      if (Object.hasOwn(municipalities, venue.id) && venue.environment === "indoor" && group.kind !== "gym" &&
          /simtävling|endast för simskola|stänger tidigare/iu.test(name) && currentMonday === addDays(date, -day) &&
          weekly?.length === intervals.length && weekly.every((time, index) => time.start === intervals[index].start && time.end === intervals[index].end)) {
        // The weekly table can repeat this week's special hours in the ordinary weekday cell.
        group.week[day] = null;
      }
      const override = { label: group.label, kind: group.kind, from: date, to: date,
        intervals: restricted ? intervals.map(interval => ({ ...interval, restricted: true })) : intervals };
      const prior = exceptions.find(entry => entry.label === group.label && entry.from === date);
      if (prior) {
        if (!prior.unconfirmed && JSON.stringify(prior.intervals) !== JSON.stringify(override.intervals)) {
          delete prior.intervals;
          prior.unconfirmed = true;
          const text = "Motstridiga öppettider. Kontrollera med simhallen.";
          if (!notices.some(notice => notice.from === date && notice.text === text)) {
            notices.push({ text, url: source.url, from: date, to: date });
          }
        }
      } else {
        exceptions.push(override);
        if (holiday && group.kind === "swim" && intervals.length) {
          holidaySwimming.push({ group, override, name, value });
        } else if (!holiday) {
          notices.push({ text: `${label}: ${name} · ${value}`, url: source.url, from: date, to: date });
        }
      }
    }
  }
  const leaveUnconfirmed = (group, date) => {
    if (!exceptions.some(row => row.label === group.label && row.kind === group.kind && row.from === date)) {
      exceptions.push({ label: group.label, kind: group.kind, from: date, to: date, unconfirmed: true });
    }
  };
  if (venue.id === "tyreso-aquarena" && exactHoursPage && source.url === medley + "/tyreso-aquarena/oppettider/") {
    const dates = new Map([["(23 Dec)", "2026-12-23"], ["Julafton (24 Dec)", "2026-12-24"],
      ["Juldagen (25 Dec)", "2026-12-25"], ["Annandag Jul (26 Dec)", "2026-12-26"],
      ["Nyårsafton (31 Dec)", "2026-12-31"], ["Nyårsdagen (1 Jan)", "2027-01-01"]]);
    const panels = $(".info-box h4").filter((_, node) => normal($(node).text()) === "Simhall" &&
      !$(node).closest("[hidden],[aria-hidden=true i],[inert]").length && $(node).parent().find(".price-item").length);
    if (panels.length === 1) {
      const rowNames = panels.parent().find(".price-item .price-label").toArray().filter(node =>
        !$(node).closest("[hidden],[aria-hidden=true i],[inert]").length).map(node => normal($(node).text()));
      const affected = rowNames.flatMap(name => {
        const date = dates.get(name);
        return date && date >= today && isoDate(name, today) === date && rowNames.filter(label => label === name).length === 1
          && exceptions.some(row => row.kind === "swim" && row.label === "Simhall" && row.from === date && row.intervals?.length)
          ? [date] : [];
      });
      // A general published holiday does not prove individual play and slide hours.
      // Prevent their ordinary slots from overruling the dated swimming timetable.
      for (const group of hours.filter(group => group.kind === "swim" &&
        ["Äventyrsbadet & Rutschkana", "Lek i 25m bassängen", "Lek i multibassängen"].includes(group.label))) {
        for (const date of affected) leaveUnconfirmed(group, date);
      }
    }
  }
  if (central) {
    const playGroup = hours.find(group => group.label === centralPlay);
    const croccoGroup = hours.find(group => group.label === centralCrocco);
    const lapOverrides = exceptions.filter(row => row.kind === "swim" && row.label === centralLap);
    // An ordinary Saturday's play session or Crocco hours are not evidence for a dated holiday.
    for (const { from, to, intervals, unconfirmed } of lapOverrides) {
      if (playGroup && !exceptions.some(row => row.label === centralPlay && row.from === from)) {
        const closed = !unconfirmed && intervals?.length === 0;
        exceptions.push({ from, to, kind: "swim", label: centralPlay, ...(closed ? { intervals: [] } : { unconfirmed: true }) });
      }
    }
    if (croccoGroup) {
      const affected = new Set(exceptions.filter(row => row.kind === "swim").map(row => row.from));
      for (const date of affected) leaveUnconfirmed(croccoGroup, date);
    }
  }
  for (const [date, kinds] of staleFjaras) {
    for (const group of hours.filter(group => kinds.has(group.kind))) {
      const prior = exceptions.find(row => row.label === group.label && row.kind === group.kind && row.from === date);
      if (prior) {
        delete prior.intervals;
        prior.unconfirmed = true;
      } else leaveUnconfirmed(group, date);
    }
    notices.push({ text: "Helgens öppettider är inte bekräftade. Kontrollera med simhallen.", url: source.url, from: date, to: date });
  }
  for (const date of tabyHolidayDates) {
    for (const group of hours.filter(group => group.kind === "swim" || group.kind === "entry")) leaveUnconfirmed(group, date);
  }
  if (venue.id === "sora-simhall") {
    const teaching = hours.find(group => group.label === "Undervisningsbassäng");
    if (teaching && exceptions.some(row => row.label === teaching.label)) {
      for (const { from } of exceptions.filter(row => row.label === "Simhall" && row.intervals?.length)) {
        leaveUnconfirmed(teaching, from);
      }
    }
  }
  if (venue.id === "lidingo-simhall") {
    exceptions.push(...lidingoOneOff.filter(row => !exceptions.some(other =>
      other.from === row.from && other.to === row.to && other.label === row.label && other.kind === row.kind)));
    const multi = hours.find(group => group.label === "Multibassängen");
    if (multi) lidingoMultiHours(multi, info.get(multi.label) ?? [], exceptions, today);
  }
  for (const group of hours) {
    if (group.kind !== "swim") continue;
    const counterpart = hours.find(entry => entry.kind === "gym" && entry.label === group.label);
    if (counterpart) exceptions.push(...exceptions.filter(exception => exception.label === group.label && exception.kind === "swim")
      .map(exception => ({ ...exception, kind: "gym" })));
  }
  let closure;
  if (venue.environment === "outdoor" && $("link[rel=canonical]").attr("href") === source.url) {
    const admissionLabel = outdoorAdmissionLabels.get(venue.id);
    const swimming = hours.find(group => group.kind === "swim" && group.label === admissionLabel);
    const policy = (info.get(admissionLabel) ?? []).find(line => /^Sista insläpp 45 min innan stängning\.$/iu.test(line));
    if (swimming && policy && !hours.some(group => group.kind === "entry")) {
      const admission = intervals => intervals && intervals.map(interval => ({ ...interval, end: interval.end - 45 }))
        .filter(interval => interval.start < interval.end);
      const label = "Insläpp";
      hours.push({ label, kind: "entry", week: swimming.week.map(admission), notes: [policy], source });
      exceptions.push(...exceptions.filter(exception => exception.kind === "swim" && exception.label === swimming.label)
        .map(exception => ({ ...exception, label, kind: "entry",
          ...(exception.intervals && { intervals: admission(exception.intervals) }) })));
    }
    if (venue.id === "norskogsbadet" && (info.get("") ?? []).some(line =>
      line.startsWith("Norskogsbadet har nu stängt för säsongen.") && line.includes("ett fortsatt bra " + today.slice(0, 4)))
      && hours.some(group => group.kind === "swim")
      && hours.filter(group => group.kind === "swim").every(group => group.week.every(day => day?.length === 0))
      && !exceptions.some(exception => exception.kind === "swim" && exception.from === today
        && (exception.unconfirmed || exception.intervals?.length))) {
      // Date the observation only. The operator has not specified the next opening.
      closure = { from: today, to: today, text: "Stängt för säsongen", url: source.url };
    }
  }
  if (venue.id === "sollentuna-sim-och-sporthall" && exactHoursPage &&
      source.url === medley + "/sollentuna-sim-och-sporthall/oppettider/") scopeSollentunaPoolWeek(hours, exceptions, source);
  logarangsWinterHours($, venue, today, hours, exceptions);
  const schedule = { hours, exceptions, holidays: [], closure };
  for (const { group, override, name, value } of holidaySwimming) {
    const date = override.from;
    if (date < today || override.unconfirmed || publicHoursFor(schedule, group, date) !== null) continue;
    notices.push({ text: `${group.label}: ${name} · ${value}. Insläppstider obekräftade.`, url: source.url, from: date, to: date });
  }
  return { hours, exceptions, notices, source, closure, cafeHours: amenityHours.has("cafe"),
    divingTowerHours: amenityHours.has("divingTower") };
}

function scopeSollentunaPoolWeek(hours, exceptions, source) {
  const pool = hours.find(group => group.kind === "swim" && group.poolKind === "lap" && group.poolLength === 25
    && group.label === "Simhallen (25 m bassäng)");
  if (!pool) return;
  const changes = [
    [2, 1200, 1290, /^Onsdagar 20[.:]00 [-–] 21[.:]30 Vuxensim [(]inga barn[)]$/iu, "adult"],
    [3, 945, 1140, /^Torsdagar 15[.:]45 [-–] 19[.:]00 Lek [(]ingen motionssim[)]$/iu, "play"],
    [4, 900, 1080, /^Fredagar 15[.:]00 [-–] 18[.:]00 Familjebad [(]inga motionsbanor[)](?: 18[.:]00 [-–] 20[.:]30 Lek & Motionssim)?$/iu, "play"],
    [5, 960, 1080, /^Lördagar 16[.:]00 [-–] 18[.:]00 Vuxensim [(]inga barn[)]$/iu, "adult"],
  ];
  const play = Array.from({ length: 7 }, () => []);
  for (const [day, start, end, restriction, kind] of changes) {
    if (pool.notes.filter(note => restriction.test(note)).length !== 1) continue;
    const week = pool.week[day];
    const fits = week?.filter(window => !window.restricted && window.start <= start && end <= window.end);
    if (fits?.length !== 1) continue;
    pool.week[day] = week.flatMap(window => window !== fits[0] ? [window] : [
      ...(window.start < start ? [{ ...window, end: start }] : []),
      ...(kind === "adult" ? [{ ...window, start, end, restricted: true, note: "Vuxensim (inga barn)" }] : []),
      ...(end < window.end ? [{ ...window, start: end }] : []),
    ]);
    if (kind === "play") play[day].push({ start, end });
  }
  if (!play.some(day => day.length)) return;
  const label = "Lek och familjebad";
  hours.push({ label, kind: "swim", facilityOnly: true, week: play, notes: [], source });
  // A named holiday pool row replaces the ordinary timetable, not just its lap portion.
  // Do not overlay ordinary play on a date with its own published exception.
  exceptions.push(...exceptions.filter(row => row.label === pool.label && row.kind === pool.kind)
    .map(({ from, to }) => ({ from, to, label, kind: "swim", intervals: [] })));
}

export function medleyRoster(html) {
  const $ = load(html);
  const region = $(".region").filter((_index, item) => normal($(item).find("h4").first().text()) === "Stor-Stockholm");
  const stockholmLinks = new Set(region.find("a[href]").toArray());
  const entries = $(".region a[href]").toArray().flatMap(item => {
    const url = new URL($(item).attr("href"), medley);
    const id = slug(url);
    if (url.origin !== medley || !/^\/[a-z0-9-]+\/?$/u.test(url.pathname)) return [];
    if (municipalSwimming.has(id) || !stockholmLinks.has(item) && !Object.hasOwn(nationalMunicipalities, id)) return [];
    const name = normal($(item).text());
    if (!name) return [];
    return [{ id, name, url: medley + "/" + id + "/",
      environment: outdoor.has(id) ? "outdoor" : "indoor" }];
  });
  if (stockholmLinks.size < 12 || new Set(entries.map(entry => entry.id)).size !== entries.length) throw new Error("Unrecognized Medley directory");
  return entries;
}

function simstadionPools($, source) {
  if (!source || normal($("main h1").text()) !== "Bad & upplevelser i Varberg") return simstadion.pools;
  const rows = $("main article > p").toArray().map(node => normal($(node).text()))
    .map(line => line.match(/^På härliga Simstadion .*motionsbassäng om 50-meter med 8 banor, hoppbassäng med trampolin och svikter, undervisningsbassäng och plaskbassäng för de yngsta barnen\. Vattnet är klorerat och tempererat havsvatten som håller (\d{2})[-–](\d{2})°C\./u))
    .filter(Boolean);
  if (rows.length !== 1) return simstadion.pools;
  const [low, high] = rows[0].slice(1).map(Number);
  if (!(low > 0 && low <= high && high <= 45)) return simstadion.pools;
  return simstadion.pools.map(pool => ({ ...pool, temperature: [low, high], temperatureSource: source }));
}

function medleyPools($, hours) {
  const text = $("main p, main li").toArray().map(item => normal($(item).text())).filter(line => line && line.length <= 550);
  const candidates = text.flatMap(line => {
    const fragments = [];
    const metric = /(?<![\d.,])(?<![x×]\s*)(\d{1,2})\s*[-– ]*(?:meters?|m)\s*[-– ]*bassäng(?:en)?\b/iu.exec(line);
    if (metric) {
      const after = line.slice(metric.index).split(/(?:,\s+|\boch\s+)(?:en\s+)?(?:undervisnings|barn|multi|varm)\p{L}+/iu)[0];
      fragments.push(`${metric[1]}-metersbassäng. ${after}`);
    }
    const named = /(?:^|\b(?:en|två)\s+)((?:undervisnings|multi|rehab|barn|varm|äventyrs)bassäng\p{L}*|barnpool)\b[^.;]*/giu;
    for (const match of line.matchAll(named)) {
      const label = match[1];
      const specification = match[0].split(/,\s+(?:en|två)|\s+och\s+(?:en|två)|\s+för lek\s/iu)[0];
      fragments.push(`${label.startsWith("multi") || label.startsWith("rehab") ? "Undervisningsbassäng" : label.startsWith("barnpool") ? "Barnbassäng" : label}. ${specification}`);
    }
    return fragments;
  });
  const pools = parsePools(candidates);
  const dimensions = /\b(25|50)\s*[x×]\s*\d+(?:,\d+)?\s*(?:meter|m\b)/iu;
  for (const line of text) {
    const length = Number(line.match(dimensions)?.[1]);
    if (!length) continue;
    if (!pools.some(pool => pool.kind === "lap" && pool.length === length)) pools.push({ name: `${length} m`, length, kind: "lap" });
    const second = line.match(/\bden andra är\s+(\d{1,2})\s*[x×]\s*\d+(?:,\d+)?\s*(?:meter|m\b)/iu);
    if (second && !pools.some(pool => pool.length === Number(second[1]))) {
      pools.push({ name: `Bassäng ${second[1]} m`, length: Number(second[1]) });
    }
  }
  for (const group of hours) {
    if (group.kind !== "swim" || !group.poolLength) continue;
    if (!pools.some(pool => pool.length === group.poolLength)) pools.push({ name: `${group.poolLength} m`, length: group.poolLength, kind: "lap" });
  }
  for (const line of text) {
    const explicit = line.match(/\b(25|50)(?:\s*[-– ]*meters?\s*bassäng|\s*[x×]\s*\d+(?:,\d+)?\s*meter).{0,85}?\b(\d+|fyra|fem|sex|sju|åtta|tio|tolv)\s+(?:sim)?banor/iu);
    if (!explicit) continue;
    const pool = pools.find(pool => pool.length === Number(explicit[1]));
    const counts = { fyra: 4, fem: 5, sex: 6, sju: 7, åtta: 8, tio: 10, tolv: 12 };
    if (pool) {
      const additional = line.match(/och\s+(två|tre|\d+)\s+banor med bassängdjup/iu);
      const extra = additional ? ({ två: 2, tre: 3 }[additional[1].toLowerCase()] ?? Number(additional[1])) : 0;
      pool.lanes = (counts[explicit[2].toLowerCase()] ?? Number(explicit[2])) + extra;
    }
  }
  const merged = new Map();
  for (const pool of pools) {
    const name = pool.name.replace(/^(?:en|två)\s+/iu, "").toLowerCase();
    const key = pool.kind === "lap" && pool.length ? `lap-${pool.length}` : name.replace(/en$/iu, "");
    const prior = merged.get(key);
    if (!prior || !prior.temperature && pool.temperature) merged.set(key, { ...prior, ...pool });
  }
  const unique = [...merged.values()];
  const total = text.join(" ").match(/(?:vi har|på \p{L}+ finns)\s+(\d+|två|tre|fyra|fem)\s+bassänger/iu);
  return { pools: unique, count: total ? ({ två: 2, tre: 3, fyra: 4, fem: 5 }[total[1].toLowerCase()] ?? Number(total[1])) : undefined, text };
}

async function fetchMedleyFacts(venue, url, fetchOfficial) {
  const html = await fetchOfficial(url);
  if ((poolFactsPaths[venue.id] || hasNamedTemperatureSource(venue.id)) && load(html)("link[rel=canonical]").attr("href") !== url) {
    throw new Error("Unexpected Medley pool facts page");
  }
  return html;
}

function measuredPool(name, kind, value, length, source) {
  const temperature = Number(value?.replace(",", "."));
  return { name, ...(kind && { kind }), ...(length && { length }),
    ...(temperature > 0 && temperature < 45 && { temperature: [temperature, temperature], ...(source && { temperatureSource: source }) }) };
}

function localMedleyPools(venue, $, details, source) {
  if (!poolFactsPaths[venue.id]) return;
  const measure = (name, kind, value, length) => measuredPool(name, kind, value, length, source);
  const text = details.text.join(" ");
  const count = details.text.find(line => /^\d+ bassänger$/iu.test(line));
  if (venue.id === "pingvinen") {
    const list = $("main p").filter((_, node) => /^Temperatur i bassängerna$/iu.test(normal($(node).find("strong").first().text()))).first().clone();
    list.find("br").replaceWith("\n");
    const pools = list.text().split("\n").flatMap(line => {
      const row = /^(.*?)\s*:\s*(\d{1,2}(?:[.,]\d+)?)\s*grader$/iu.exec(line.trim());
      if (!row) return [];
      const label = row[1];
      if (label === "50:an" && /\b50-meters\s*bassäng/iu.test(text)) return [measure("50-metersbassäng", "lap", row[2], 50)];
      if (/^Multi\s*\d+$/iu.test(label)) return [measure(label.replace(/^Multi\s*/iu, "Multibassäng "), "teaching", row[2])];
      return [measure(label, /^(?:Plaskbassäng|Aktivitetsbassäng|Varmpool)$/iu.test(label) ? "leisure" : undefined, row[2])];
    });
    if (pools.length) details.pools = pools;
  } else if (venue.id === "ramdalens-sportcenter") {
    const lap = text.match(/en (\d{1,2})-metersbassäng/iu);
    const shared = details.text.find(line => /^Vattentemperatur .*?\(3 pooler\)$/iu.test(line))?.match(/(\d{1,2}(?:[.,]\d+)?)\s*°C/iu)?.[1];
    const cold = text.match(/\bKallpool (\d{1,2}(?:[.,]\d+)?)\s*°C/iu);
    const pools = [];
    if (lap) pools.push(measure(lap[1] + "-metersbassäng", "lap", shared, Number(lap[1])));
    if (/\bundervisningsbassäng\b/iu.test(text)) pools.push(measure("Undervisningsbassäng", "teaching", shared));
    if (/\bplaskbassäng\b/iu.test(text)) pools.push(measure("Plaskbassäng", "leisure", shared));
    if (cold) pools.push(measure("Kallpool", "leisure", cold[1]));
    if (pools.length) details.pools = pools;
  } else if (venue.id === "abybadet") {
    const rehab = text.match(/Vattentemperaturen i rehabbassängen är (?:härliga )?(\d{1,2}(?:[.,]\d+)?) grader/iu);
    if (rehab) details.pools = [measure("Rehabbassäng", "teaching", rehab[1])];
  } else if (venue.id === "rasslabadet") {
    const basin = text.match(/Här finns en (\d{1,2})-metersbassäng/iu);
    if (basin) details.pools = [{ name: basin[1] + "-metersbassäng", length: Number(basin[1]) }];
  } else if (venue.id === "ljungsbro-fritidscenter" && $("link[rel=canonical]").attr("href") === poolFactsUrl(venue)) {
    const inventory = facilityPageText($, "Bassänger");
    const whirlpool = facilityPageText($, "Bubbelpool");
    if (!details.pools.some(pool => pool.kind === "diving") && inventory.some(line => /\ben hoppbassäng[.!]$/iu.test(line))) {
      details.pools.push({ name: "Hoppbassäng", kind: "diving" });
    }
    details.relaxHotTub = whirlpool.some(line => /^I vår Relax har du bland annat tillgång till bubbelpool\./iu.test(line));
    if (details.relaxHotTub && !details.pools.some(pool => /^bubbelpool/iu.test(pool.name))) {
      details.pools.push({ name: "Bubbelpool", kind: "leisure" });
    }
  }
  if (count && ["pingvinen", "ramdalens-sportcenter"].includes(venue.id)) details.count = Number.parseInt(count);
}

export async function collectMedleyOpenSwim(venue, section, previous, fetchOfficial, trySource, checkedAt) {
  const url = openSwimUrl(venue.url);
  const page = await trySource(url, async () => {
    const $ = load(await fetchOfficial(url));
    if ($("link[rel=canonical]").attr("href") !== url) throw new Error("Unexpected Medley open swim page");
    return $;
  });
  page?.("main [hidden],main [aria-hidden=true i],main [inert],main template,main noscript").remove();
  const lines = page ? visitorInfoLines(page) : [];
  if (venue.id === "solskiftesbadet") {
    const text = lines.find(line => /Vattentemperaturen i bassängen på Solskiftesbadet/iu.test(line)) ?? "";
    const warm = text.match(/Vattentemperaturen i bassängen på Solskiftesbadet är (?:sköna )?(\d{1,2}(?:[.,]\d+)?) grader/iu);
    const tub = text.match(/bubbelpoolen,? som är (?:cirka )?(\d{1,2}(?:[.,]\d+)?) grader/iu);
    const pools = [...(warm ? [measuredPool("Varmbassäng", "teaching", warm[1], undefined, { url, checkedAt })] : []),
      ...(tub ? [measuredPool("Bubbelpool", "leisure", tub[1])] : [])];
    if (pools.length) {
      section.pools = pools;
      section.sources.details = { url, checkedAt };
    } else if (!page && previous?.sources.details?.url === url) {
      section.pools = previous.pools.map(pool => ({ ...pool }));
      section.sources.details = previous.sources.details;
    }
  }
  const publicBooking = page && /^öppet bad$/iu.test(normal(page("main h1").text()))
    && page('main medley-product-search[enable-event-search="true"][event-search-name="*öppet*"]').length > 0
    && lines.some(line => /\bTiderna är öppna för allmänheten och bokas och betalas för varje tillfälle\./iu.test(line));
  if (publicBooking) {
    section.sources.booking = { url, checkedAt };
    const includesChanging = lines.some(line => /under två timmar\. Tiden inkluderar ombyte före och efter badet\./iu.test(line));
    const text = "Öppet bad bokas och betalas per tillfälle." + (includesChanging ? " Två timmar inklusive ombyte." : "");
    section.notices.push({ text, url });
    if (venue.id === "solskiftesbadet") {
      const price = lines.find(line => /^\d{2,4} kronor per bad\/person \(2 timmar\)\./iu.test(line));
      if (price) section.notices.push({ text: price.match(/^\d{2,4} kronor per bad\/person \(2 timmar\)\./iu)[0], url });
      if (lines.some(line => /^Barn är välkomna, en vuxen per barn[.]/iu.test(line))) {
        section.notices.push({ text: "Vid öppet bad ska varje barn ha en vuxen med sig.", url });
      }
      if (lines.some(line => /^Aktiviteten ligger utanför vårt ordinarie utbud, och därför gäller kostnaden för öppet bad även dig som har medlemskap hos oss[.] Även ledsagare behöver betala för badet[.]$/iu.test(line))) {
        section.notices.push({ text: "Även medlemmar och ledsagare betalar för öppet bad.", url });
      }
    }
  } else if (!page && previous?.sources.booking?.url === url) {
    section.sources.booking = previous.sources.booking;
    section.notices.push(...previous.notices.filter(item => item.url === url));
  }
  if (!section.sources.booking) return;
  const link = { title: "Boka öppet bad", url };
  if (section.reservationOnly) section.booking.unshift(link);
  else section.visit.links.push(link);
}

function photosFor($, source, selector = ".header-content img") {
  return $(selector).toArray().flatMap(item => {
    const raw = $(item).attr("src");
    if (!raw) return [];
    const url = new URL(raw, medley);
    const caption = normal($(item).attr("alt") ?? "").replace(/^null$/iu, "");
    const preview = advertisedPreview($, item, url.origin);
    return url.origin === "https://cdn.medley.se" && /\.(?:png|jpe?g|webp)$/iu.test(url.pathname)
      ? [{ url: url.href, source, caption, publisher: "Medley", ...(preview ? { preview } : {}) }] : [];
  });
}

function medleyPhotos($, facts, venue) {
  const home = photosFor($, venue.url);
  if (venue.id === "skarblackabadet") home.unshift(skarblackaPhoto);
  if (venue.id !== "centralbadet") return [...new Map(home.map(asset => [asset.url, asset])).values()].slice(0, 10);
  const source = poolFactsUrl(venue);
  const pool = photosFor(facts, source);
  const cover = photosFor(facts, source, "main img[src*='ad3e0f68-ec94-45fc-b8c5-df20bba50531__81a73f975d6671f76f8289edeef71503baded9a3']").at(0);
  const assets = new Map();
  for (const asset of [...(cover ? [{ ...cover, cover: true }] : []), ...pool, ...home]) {
    const id = new URL(asset.url).pathname.split("/").at(-1).split(/__|\./u)[0];
    if (!assets.has(id)) assets.set(id, asset);
  }
  return [...assets.values()].slice(0, 10);
}

function winterOutdoorClosure(today, source) {
  // The municipality confirms a summer-only pool. Keep unpublished shoulder-season dates unknown.
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const winterYear = month < 4 ? year - 1 : year;
  return month <= 3 || month >= 11 ? {
    from: winterYear + "-11-01", to: winterYear + 1 + "-03-31",
    text: "Stängt för säsongen", url: source,
  } : undefined;
}

function tinnisOutdoorHours($, today, source) {
  const season = normal($("main h1").first().next("p").text()).match(
    /under (20\d{2}) är Tinnis öppet mellan (\d{1,2}) (\p{L}+) (?:till|och|[–-]) (\d{1,2}) (\p{L}+)/iu,
  );
  if (!season || Number(season[1]) < Number(today.slice(0, 4))) return;
  const year = Number(season[1]);
  const months = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
  const date = (day, month) => {
    const index = months.indexOf(month.toLowerCase());
    if (index < 0) return;
    const value = new Date(Date.UTC(year, index, Number(day)));
    if (value.getUTCDate() === Number(day)) return value.toISOString().slice(0, 10);
  };
  const from = date(season[2], season[3]), to = date(season[4], season[5]);
  if (!from || !to || from > to) return;
  const dayBefore = new Date(Date.parse(from) - 86_400_000).toISOString().slice(0, 10);
  const dayAfter = new Date(Date.parse(to) + 86_400_000).toISOString().slice(0, 10);
  const closure = today < from ? { from: today, to: dayBefore, text: "Stängt för säsongen", url: source.url }
    : today > to ? { from: dayAfter, to: `${year}-12-31`, text: "Stängt för säsongen", url: source.url } : undefined;
  const heading = $("main h3").filter((_, node) => normal($(node).text()) === "Öppettider").first();
  const lines = heading.next("p").html()?.split(/<br\s*\/?>/iu) ?? [];
  const days = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
  const week = Array(7).fill(null);
  let childStart;
  for (const line of lines.map(normal)) {
    const child = line.match(/^Barndelen öppnar (\d{1,2}[.:]\d{2}) alla dagar och stänger samma tid/iu);
    if (child) childStart = minute(child[1].replace(".", ":"));
    const match = line.match(/^(\p{L}+(?:\/\p{L}+)?)\s*[-–]\s*(\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})$/iu);
    if (!match) continue;
    const interval = timePairs(match.slice(2).map(value => value.replace(".", ":")));
    const label = match[1].toLowerCase();
    const day = days.indexOf(label);
    if (day >= 0) week[day] = interval;
    if (label === "lör/sön") week[5] = week[6] = interval;
  }
  if (week.some(value => value === null)) return { hours: [], closure };
  const hours = [{ label: "50-metersbassängen", kind: "swim", poolKind: "lap", poolLength: 50,
    week, notes: [], source, validFrom: from, validTo: to }];
  if (Number.isFinite(childStart) && week.every(([interval]) => childStart >= interval.start && childStart < interval.end)) {
    hours.push({ label: "Barnbad", kind: "swim", poolKind: "leisure", notes: [], source, validFrom: from, validTo: to,
      week: week.map(([{ end }]) => [{ start: childStart, end }]) });
  }
  return { hours, closure };
}

function usableSwimWeek(group) {
  return group.kind === "swim" && group.week.length === 7
    && (group.week.some(day => day?.length) || group.week.every(Array.isArray));
}

function medleyOutdoorSection(section, config, opening, outdoorHtml, prior, today, checkedAt) {
  const website = section.website + "utomhusbad/";
  const page = outdoorHtml ? load(outdoorHtml) : null;
  const photos = page ? photosFor(page, website, "main img") : prior?.photos ?? [];
  page?.("main [hidden],main [aria-hidden=true i],main [inert],main template,main noscript").remove();
  const pageSource = { url: website, checkedAt };
  const lines = page ? visitorInfoLines(page) : [];
  const amenities = page ? visitorAmenities(lines) : prior?.amenities;
  const officialPage = page?.("link[rel=canonical]").length === 1 && page("link[rel=canonical]").attr("href") === website;
  const outdoorReadings = officialPage && config === outdoorSections.logarangsbadet
    ? [...new Set(lines)].map(line => line.match(/^(\d{2}) grader varmt i poolerna$/iu)).filter(Boolean) : [];
  const water = outdoorReadings.length === 1 && Number(outdoorReadings[0][1]);
  const pools = config.pools.map(pool => {
    if (water > 0 && water <= 45) return { ...pool, temperature: [water, water], temperatureSource: pageSource };
    const previous = prior?.pools.find(p => p.name === pool.name && p.temperatureSource?.url === website && p.temperature);
    return config === outdoorSections.logarangsbadet && previous
      ? { ...pool, temperature: previous.temperature, temperatureSource: previous.temperatureSource } : pool;
  });
  const outdoorDimensions = config === outdoorSections.logarangsbadet && officialPage
    ? lines.find(line => /^Stor bassäng på \d+\s*[x×]\s*\d+ meter$/iu.test(line))
      ?.match(/(\d+)\s*[x×]\s*(\d+)/u) : undefined;
  if (officialPage && lines.some(line => /^\d{1,2}\s*[-–]\s*\d{1,2} meters hopptorn$/iu.test(line))) {
    amenities.divingTower = { available: true, source: pageSource };
  }
  const seasonal = page && config.parseSeason?.(page, today, pageSource);
  const published = seasonal && (seasonal.closure || seasonal.hours.some(usableSwimWeek)) ? seasonal : undefined;
  const regular = opening.hours.filter(group => usableSwimWeek(group) && outdoorHoursPattern.test(group.label));
  const hasPriorHours = Boolean(prior?.sources.hours?.checkedAt);
  const summerConfirmed = config.verifySummerSeason
    ? officialPage && lines.includes("Härliga utomhusbad i sommar") : page && !hasPriorHours;
  const winterClosure = !published && !regular.length && summerConfirmed
    ? winterOutdoorClosure(today, website) : undefined;
  const retained = !published && !regular.length && !winterClosure && hasPriorHours ? prior : undefined;
  const hours = published?.hours ?? retained?.hours ?? regular;
  const closure = published?.closure ?? winterClosure ?? retained?.closure;
  const hoursSource = published || winterClosure ? pageSource : retained?.sources.hours ??
    (regular.length ? opening.source : { url: website, checkedAt: "" });
  return {
    id: section.id + "-utomhusbad", name: config.name ?? "Utomhusbadet", environment: "outdoor",
    address: section.address, website, contact: section.contact, location: section.location, district: section.district,
    hours, closure,
    exceptions: retained?.exceptions ?? opening.exceptions.filter(exception => outdoorHoursPattern.test(exception.label)),
    notices: retained?.notices ?? opening.notices.filter(notice => outdoorHoursPattern.test(notice.text)),
    holidays: [],
    pools,
    poolCount: pools.length,
    amenities: { ...amenities,
      sauna: { available: null }, hotTub: { available: null }, gym: { available: config.gym ?? null }, classes: { available: null } },
    booking: [], schedules: [],
    photos: [...new Map(photos.map(photo => [photo.url, photo])).values()].slice(0, 10),
    visit: {
      notes: ["Utomhusbadet är öppet under sommarsäsongen.",
        ...(outdoorDimensions ? [`Stora utomhusbassängen är ${outdoorDimensions[1]} × ${outdoorDimensions[2]} meter.`] : [])],
      links: config.source ? [{ title: "Om badet hos Nyköpings kommun", url: config.source }] : [],
    },
    sources: { ...section.sources, hours: hoursSource, facts: page ? { url: website, checkedAt }
      : prior?.sources.facts ?? { url: config.source ?? website, checkedAt: "" } },
  };
}

const facilityFeatures = new Map([
  ["Bastu", ["sauna", /^(?:(\d{1,2}) )?bastu(?:r)?$/iu]],
  ["Bubbelpool", ["hotTub", /^(?:(\d{1,2}) )?bubbelpool(?:er|ar)?$/iu]],
  ["Café", ["cafe", /^Café$/u]], ["Gym", ["gym", /^Gym$/u]],
  ["Vattenträning", ["classes", /^Vattenträning$/u]], ["Gruppträning", ["classes", /^Gruppträning$/u]],
  ["Relax", ["relaxArea", /^Relax$/u]],
]);

const temporarilyUnavailable = /^(bastun|bastur|bubbelpoolen|caféet|gymmet|relaxavdelningen|gruppträningen|vattenträningen) (?:är )?(?:tillfälligt stäng[td]|stäng[td] tills vidare|ur funktion)(?:[.!]|$)/iu;
const featureNames = { bastun: "sauna", bastur: "sauna", bubbelpoolen: "hotTub", caféet: "cafe",
  gymmet: "gym", relaxavdelningen: "relaxArea", gruppträningen: "classes", vattenträningen: "classes" };

function collectFacilityFeatures(section, $, checkedAt, lines) {
  if ($("link[rel=canonical]").attr("href") !== section.website) return;
  const source = { url: section.website, checkedAt };
  const closed = new Set(lines.map(line => temporarilyUnavailable.exec(line)?.[1]?.toLowerCase()).filter(Boolean).map(name => featureNames[name]));
  for (const node of $(".header-v2-facility-hero .feature-list li span[title]")) {
    const feature = facilityFeatures.get($(node).attr("title"));
    if (!feature) continue;
    const [key, pattern] = feature;
    const match = pattern.exec(normal($(node).text()));
    if (!match || closed.has(key) || section.amenities[key]?.available === false) continue;
    const count = Number(match[1]);
    const current = section.amenities[key];
    if (current?.available && (current.count !== undefined || !count)) continue;
    section.amenities[key] = { available: true, ...(count && { count }), source };
    section.sources.amenities = source;
  }
}

const safirenPoolDetails = [
  [/\b25-metersbassäng med fyra banor\. Två banor är alltid tillgängliga för motionssim och två banor till lek\./iu,
    "25-metersbassängens fyra banor fördelas normalt på två för motionssim och två för lek."],
  [/\bI undervisningsbassängen, som är 12x5 meter, .*den djupaste delen är 90 centimeter\b/iu,
    "Undervisningsbassängen är 12 × 5 meter och som djupast 90 cm."],
  [/\bvarmpool .*den håller sköna 34 grader och är cirka 5x5 meter\./iu,
    "Varmpoolen är cirka 5 × 5 meter."],
];
function appendSafirenPoolDetails(venue, page, visit, prior) {
  if (venue.id !== "safiren") return;
  const url = poolFactsUrl(venue);
  const title = page && page("main h1");
  const valid = title?.length === 1 && normal(title.text()) === "Bad & upplevelser i Vagnhärad"
    && page("link[rel=canonical]").attr("href") === url;
  const evidence = valid ? visitorInfoLines(page) : [];
  const previous = !page && prior?.links.some(link => link.url === url) ? prior.notes : [];
  const notes = safirenPoolDetails.filter(([pattern, note]) => previous.includes(note) || evidence.some(line => pattern.test(line)))
    .map(([, note]) => note);
  if (!notes.length) return;
  visit.notes.push(...notes.filter(note => !visit.notes.includes(note)));
  if (!visit.links.some(link => link.url === url)) visit.links.push({ title: "Bassängerna på Safiren", url });
}

const goCoDepthNote = "GoCo: 25-metersbassängen är 25 × 8 m och 1,30–2,00 m djup. Den mindre bassängen är 10 × 6 m och 0–2,00 m djup.";
function appendGoCoPoolDetails(venue, page, visit, prior) {
  const url = "https://www.medley.se/goco/simning/";
  if (venue.id !== "goco" || poolFactsUrl(venue) !== url) return;
  const title = page && page("main h1");
  const verified = title?.length === 1 && normal(title.text()) === "Simning på GoCo Active"
    && page("link[rel=canonical]").attr("href") === url
    && visitorInfoLines(page).filter(line => /^På GoCo finns två bassänger[.] En är 25×8 m lång och 130[-–]200 cm djup, den andra är 10×6 m lång och 0[-–]200 cm djup[.]/iu.test(line)).length === 1;
  const retained = !page && prior?.links.some(link => link.url === url) && prior.notes.includes(goCoDepthNote);
  if (!verified && !retained) return;
  if (!visit.notes.includes(goCoDepthNote)) visit.notes.push(goCoDepthNote);
  if (!visit.links.some(link => link.url === url)) visit.links.push({ title: "Bassängmått hos Medley GoCo", url });
}

export function parseMedley(venue, home, opening, swimming, today, checkedAt, contactHtml, outdoorHtml, priorOutdoor) {
  const $ = load(home), hoursPage = load(opening);
  const factsPage = load(swimming ?? "");
  factsPage("main [hidden],main [aria-hidden=true i],main [inert],main template,main noscript").remove();
  const jsonLd = $("script[type='application/ld+json']").toArray().flatMap(element => {
    try { return [JSON.parse($(element).text())]; } catch { return []; }
  }).find(item => item.geo && item.address);
  if (!jsonLd || !Number.isFinite(Number(jsonLd.geo.latitude)) || !Number.isFinite(Number(jsonLd.geo.longitude))) {
    throw new Error("Medley venue address or map pin missing");
  }
  const openingData = medleyHours(hoursPage, venue, today, checkedAt);
  const outdoorConfig = outdoorSections[venue.id];
  const name = outdoorConfig?.facilityName ?? venue.name;
  const { hours, exceptions, notices, source } = outdoorConfig ? {
    hours: openingData.hours.filter(group => !outdoorHoursPattern.test(group.label)),
    exceptions: openingData.exceptions.filter(exception => !outdoorHoursPattern.test(exception.label)),
    notices: openingData.notices.filter(notice => !outdoorHoursPattern.test(notice.text)),
    source: openingData.source,
  } : openingData;
  const upcomingHeading = $("main h1, main h2").toArray().map(element => normal($(element).text())).find(text => /snart öppnar/iu.test(text));
  const hasSwim = hours.some(usableSwimWeek);
  const swimHours = hours.filter(group => group.kind === "swim");
  // The recurring table can mark every weekday closed when all swims are booked separately.
  const reservationOnly = hoursPage("link[rel=canonical]").attr("href") === source.url
    && swimHours.length === 1 && bookedActivityHours.test(swimHours[0].label);
  const isSimstadion = venue.id === simstadion.id;
  const offSeason = isSimstadion && !hasSwim ? winterOutdoorClosure(today, simstadion.municipalSource) : openingData.closure;
  const myrsjoHeadline = $("main h1").filter((_, node) => !$(node).closest("[hidden],[aria-hidden=true i],[inert]").length);
  const myrsjoOpening = venue.id === "myrsjo-badhus" && venue.url === medley + "/myrsjo-badhus/" &&
    $("link[rel=canonical]").attr("href") === venue.url && myrsjoHeadline.length === 1 &&
    normal(myrsjoHeadline.text()) === "Den 22 februari 2027 öppnar Myrsjö badhus" ? myrsjoExactOpeningDate : undefined;
  const myrsjoPending = myrsjoOpening && today < myrsjoOpening;
  const upcoming = venue.id === "myrsjo-badhus" && Boolean(myrsjoPending || !hasSwim && upcomingHeading);
  if (myrsjoPending) {
    notices.push({ text: myrsjoExactOpeningNotice, url: venue.url, to: myrsjoOpening });
  } else if (upcoming) notices.push({ text: upcomingHeading, url: venue.url });
  if (venue.id === "solskiftesbadet" && !reservationOnly) {
    const bookingText = factsPage("main p").toArray().map(item => normal(factsPage(item).text())).find(line => /öppet i samband med bokade aktiviteter/iu.test(line));
    if (bookingText) notices.push({ text: bookingText, url: poolFactsUrl(venue) });
  }
  if (!hasSwim && !upcoming && !offSeason && !reservationOnly) throw new Error("Medley swimming hours missing");
  const canonical = factsPage("link[rel=canonical]");
  const factsUrl = poolFactsUrl(venue);
  const poolSource = canonical.length === 1 && canonical.attr("href") === factsUrl ? { url: factsUrl, checkedAt } : undefined;
  const details = medleyPools(factsPage, hours);
  localMedleyPools(venue, factsPage, details, poolSource);
  refreshMedleyPoolTemperatures(venue, factsPage, details);
  if (poolSource) {
    // The named profiles reset the preliminary values and re-read each basin.
    // On the other pages require the children's own area or the lap pool text.
    for (const pool of details.pools) {
      if (!pool.temperature || pool.temperatureSource) continue;
      const splash = /^(?:Barnplask|Barnbassäng)$/iu.test(pool.name) && details.text.some(line => {
        const match = line.match(/^Plaska och lek med de (?:mindre|yngre) barnen i vårt leklandskap med (\d{2}) graders värme\.$/iu);
        return match && Number(match[1]) === pool.temperature[0] && pool.temperature[0] === pool.temperature[1];
      });
      const lap = pool.kind === "lap" && pool.length === 25 && venue.id === "fjaras-simhall" && details.text.some(line => {
        const match = line.match(/^I familjevänliga Fjärås Simhall & Gym finns en 25-metersbassäng med \d+ banor\. Temperaturen ligger på behagliga (\d{2})°C\./iu);
        return match && Number(match[1]) === pool.temperature[0] && pool.temperature[0] === pool.temperature[1];
      });
      if (hasNamedTemperatureSource(venue.id) || splash || lap) pool.temperatureSource = poolSource;
    }
  }
  // Råsslabadet explicitly advertises one multibasin and a temperature
  // icon on that facility's page. Require the exact named pool independently
  // identified by its local guide; never assign facility-wide badges to
  // individual basins at multi-pool venues.
  const rasslaHome = venue.id === "rasslabadet" && venue.url === medley + "/rasslabadet/" &&
    $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === venue.url &&
    normal($(".header-v2-facility-hero h1").text()) === "Råsslabadet i Kolmården SIMSKOLA" &&
    $("p").toArray().some(node =>
      !$(node).closest("[hidden],[aria-hidden=true i],[inert],template").length &&
      /^Medley driftar Råsslabadet sedan december 2024[.] Råsslabadet har en multibassäng, ett litet fik och bastu[.] Här bedrivs simskolor på vardagar och helger[.]$/u.test(normal($(node).text())));
  if (rasslaHome && poolSource && details.pools.length === 1 && details.pools[0].name === "16-metersbassäng" &&
      details.pools[0].length === 16 && details.text.some(line => /^Efter att du har passerat duschrummen når du simhallen[.] Här finns en 16-metersbassäng vars djup är mellan 90 cm till 1,5 m[.]$/u.test(line))) {
    const badges = $(".header-v2-facility-hero .feature-list li:has(> i.icon-temperature) > span[title='°C']")
      .filter((_, node) => !$(node).closest("[hidden],[aria-hidden=true i],[inert],template").length);
    const degrees = Number(normal(badges.text()));
    if (badges.length === 1 && /^\d{2}$/u.test(normal(badges.text())) && degrees >= 20 && degrees <= 40) {
      Object.assign(details.pools[0], { temperature: [degrees, degrees], temperatureSource: { url: venue.url, checkedAt } });
    }
  }
  applyStockholmMedleyPoolLengths(venue, factsPage, details);
  const groupedTeaching = groupedTeachingPools.get(venue.id);
  if (groupedTeaching && factsPage("link[rel=canonical]").attr("href") === poolFactsUrl(venue)
    && details.text.some(line => groupedTeaching.evidence.test(line))) {
    const group = { name: groupedTeaching.name, kind: "teaching", quantity: 2 };
    const teaching = details.pools.find(pool => /^(?:undervisnings|multi)bassäng/iu.test(pool.name));
    if (teaching) Object.assign(teaching, group);
    else details.pools.push(group);
  }
  const venueText = normal(details.text.join(" "));
  const sauna = venueText.match(/\b(\d+|två|tre)\s+(?:härliga\s+)?bastur\b/iu);
  const saunaCount = sauna ? ({ två: 2, tre: 3 }[sauna[1].toLowerCase()] ?? Number(sauna[1]))
    : /1 familjebastu och separata dam- och herrbastur/iu.test(venueText) ? 3 : undefined;
  const has = (pattern, count) => ({ available: pattern.test(venueText) ? true : null, ...(count !== undefined ? { count } : {}) });
  const amenities = {
    ...visitorAmenities([...details.text, ...visitorInfoLines($), ...visitorInfoLines(factsPage)]),
    ...(openingData.cafeHours && { cafe: { available: true } }),
    sauna: has(/\b(?:ång|familje|herr|dam)?bastu(?:n|r)?\b/iu, saunaCount),
    // The family-page introduction can list features absent from the detailed inventory.
    hotTub: poolFactsPaths[venue.id] === "bad/familjebad/"
      ? { available: factsPage("main .fact-box li").toArray().some(node =>
        /^(?:\d+ )?(?:bubbelpool(?:er|ar)?|jacuzzi)(?: \d+(?:[,.]\d+)?\s*(?:°\s*C|grader))?$/iu.test(normal(factsPage(node).text()))) ? true : null }
      : has(/\bbubbelpool(?:ar|en)?\b|\bjacuzzi\b/iu),
    gym: hours.some(group => group.kind === "gym") ? { available: true } : { available: null },
    classes: has(/\b(?:vattenträning|gruppträning)\b/iu),
  };
  if (!amenities.hotTub.available && factsPage("main h3").toArray().some(node =>
    /^Bubbelpool$/iu.test(normal(factsPage(node).text())) && /bubblor i vår värmebassäng/iu.test(factsPage(node).next().text()))) {
    amenities.hotTub = { available: true };
  }
  const links = $("a[href]").toArray().flatMap(element => {
    const href = $(element).attr("href");
    const url = new URL(href, medley);
    const title = normal($(element).text());
    if (!title || !/^https:$/u.test(url.protocol)) return [];
    return [{ title, url: url.href }];
  });
  const directorySource = { url: medleyDirectory, checkedAt };
  const booking = [...new Map(links.filter(link => /^boka (?:pass|kurs)|^inför ditt besök|^simskolor$/iu.test(link.title)).map(link => [link.url, link])).values()].slice(0, 5);
  const schedules = links.some(link => link.url === venue.url + "bassangschema/")
    ? [{ title: "Bassängschema", url: venue.url + "bassangschema/" }] : [];
  const visit = { notes: [...new Set(details.text.filter(line => line.length < 240 &&
    /bassänglift|hänglås|stegfri|rullstol|barn under|i sällskap|åldersgräns|flexomkläd/iu.test(line)))].slice(0, 6),
    links: [...new Map(links.filter(link => /^(?:priser|hitta hit(?:\/kontakt)?|trivselregler|inför ditt besök)$/iu.test(link.title))
      .filter(link => new URL(link.url).pathname.startsWith("/" + venue.id + "/")).map(link => [link.url, link])).values()].slice(0, 5),
  };
  if (venue.id === "centralbadet" && source.url === medley + "/centralbadet/oppettider/" &&
      hoursPage("link[rel=canonical]").attr("href") === source.url &&
      normal(hoursPage("main h1").text()) === "Öppettider på Centralbadet") {
    const relax = hoursPage("main h4").filter((_, node) => normal(hoursPage(node).text()) === "Relaxen")
      .toArray().flatMap(node => hoursPage(node).nextUntil("h4,h3", "p").toArray().map(p => normal(hoursPage(p).text())));
    if (relax.includes("På måndagar är det endast damer på relaxen. Torsdagar endast herrar på relaxen.") &&
        relax.includes("Övriga dagar gemensamt dam och herr.")) {
      visit.notes.push("Relaxen: endast damer på måndagar och endast herrar på torsdagar. Övriga dagar är gemensamma.");
      visit.links.push({ title: "Relaxens tider och information", url: source.url });
    }
  }
  appendStockholmMedleyPoolNotes(venue, factsPage, visit);
  appendSafirenPoolDetails(venue, factsPage, visit);
  appendGoCoPoolDetails(venue, factsPage, visit);
  const id = "medley-" + venue.id;
  const district = normal(jsonLd.address.addressLocality ?? "").replace(/,\s*Sverige$/iu, "");
  const officialContact = contactHtml ? load(contactHtml) : null;
  const contact = officialContact ? parseContact(officialContact, officialContact("main"), venue.url + "hitta-hit/", jsonLd.sameAs)
    : parseContact($, $("main"), venue.url, jsonLd.sameAs);
  const section = {
    id, name, environment: venue.environment, address: sourceAddress(jsonLd.address.streetAddress), website: venue.url, contact,
    location: [Number(jsonLd.geo.latitude), Number(jsonLd.geo.longitude)], district,
    hours: reservationOnly ? hours.filter(group => group.kind !== "swim") : hours,
    exceptions: reservationOnly ? exceptions.filter(exception => exception.kind !== "swim") : exceptions,
    notices, holidays: [], amenities,
    pools: isSimstadion ? simstadionPools(factsPage, poolSource) : outdoorConfig?.outdoorOnlyLength
      ? details.pools.filter(pool => pool.length !== outdoorConfig.outdoorOnlyLength) : details.pools,
    poolCount: isSimstadion ? simstadion.pools.length : details.count,
    ...(myrsjoPending ? { closure: { to: addDays(myrsjoOpening, -1), url: venue.url, text: "Badhuset har inte öppnat än." } }
      : offSeason ? { closure: offSeason } : {}),
    ...(reservationOnly ? { reservationOnly: true } : {}),
    photos: isSimstadion ? [simstadion.photo] : medleyPhotos($, factsPage, venue), booking, schedules, visit,
    sources: { hours: source, facts: { url: swimming ? poolFactsUrl(venue) : venue.url, checkedAt }, directory: directorySource },
  };
  if (venue.id === "myrsjo-badhus" && $("link[rel=canonical]").attr("href") === venue.url
    && visitorInfoLines($).some(line =>
      /^Med gym, gruppträning, simskola och härliga badmöjligheter skapar vi en ny mötesplats för ett liv i rörelse\.$/iu.test(line))) {
    section.amenities.classes = { available: true, source: { url: venue.url, checkedAt } };
  }
  if (!upcoming) {
    const facilityLines = [...visitorInfoLines($), ...visitorInfoLines(hoursPage), ...details.text];
    collectFacilityFeatures(section, $, checkedAt, facilityLines);
    const seasonalSchool = ["norskogsbadet", "simstadion"].includes(venue.id) && venue.environment === "outdoor" &&
      venue.url === medley + "/" + venue.id + "/" && $("link[rel=canonical]").length === 1 &&
      $("link[rel=canonical]").attr("href") === venue.url &&
      normal($(".header-v2-facility-hero h1").text()) === (venue.id === "simstadion" ? "Simstadion UTEBAD" : "Norskogsbadet UTEBAD") &&
      $("a[href]").toArray().some(node =>
        $(node).attr("href") === "/" + venue.id + "/simskola-simkurser/" &&
        normal($(node).text()) === "Alla Simskolor & Kurser");
    if ((rasslaHome || seasonalSchool) && section.amenities.classes?.available !== false &&
        $(".header-v2-facility-hero .feature-list li:has(> i.icon-swim-school) > span[title='Simskola & Simkurser']")
          .toArray().some(node => normal($(node).text()) === "Simskola & Simkurser" &&
            !$(node).closest("[hidden],[aria-hidden=true i],[inert],template").length)) {
      section.amenities.classes = { available: true, source: { url: venue.url, checkedAt } };
      section.visit.notes.push(rasslaHome ? "Råsslabadet har simskolor på vardagar och helger. Kontrollera kursbokningen hos Medley."
        : "Medley anger simskola och simkurser vid utebadet. Kontrollera säsong och kursbokning.");
      section.visit.links.push({ title: "Simskolor och simkurser", url: venue.url + "simskola-simkurser/" });
    }
    // This exact sole outdoor section explicitly lists both a fixed tower and a springboard.
    // The springboard-only label elsewhere is not evidence of a fixed diving tower.
    if (venue.id === "simstadion" && venue.environment === "outdoor" &&
      venue.url === medley + "/simstadion/" && $("link[rel=canonical]").length === 1 &&
      $("link[rel=canonical]").attr("href") === venue.url &&
      $(".header-v2-facility-hero h1").length === 1 &&
      normal($(".header-v2-facility-hero h1").text()) === "Simstadion UTEBAD" &&
      section.amenities.divingTower?.available == null &&
      !facilityLines.some(line => /hopptorn(?:et)? (?:är )?(?:stängt|avstängt|ur funktion|borttaget|rivet)/iu.test(line))) {
      const badge = $(".header-v2-facility-hero .feature-list li:has(> i.icon-diving-board) > span[title='Hopptorn & trampolin']");
      if (badge.length === 1 && normal(badge.text()) === "Hopptorn & trampolin" &&
        !badge.closest("[hidden],[aria-hidden=true i],[inert],template").length &&
        !badge.parents().addBack().toArray().some(node =>
          /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(node).attr("style") ?? ""))) {
        const source = { url: venue.url, checkedAt };
        section.amenities.divingTower = { available: true, source };
        section.sources.amenities = source;
      }
    }
    if (venue.id === "norskogsbadet" && venue.environment === "outdoor" &&
      venue.url === medley + "/norskogsbadet/" && $("link[rel=canonical]").attr("href") === venue.url &&
      $(".header-v2-facility-hero .feature-list li:has(> i.icon-outdoor-gym) > span[title=Utomhusgym]")
        .toArray().some(node => normal($(node).text()) === "Utomhusgym") &&
      !facilityLines.some(line => /^(?:utomhusgymmet|gymmet) är (?:stängt|avstängt|ur funktion)/iu.test(line))) {
      // The physical outdoor gym is not an indoor gym or a swimming-hours programme.
      section.amenities.gym = { available: true, source: { url: venue.url, checkedAt } };
      section.visit.notes.push("Utomhusgym finns vid Norskogsbadet.");
    }
    if (details.relaxHotTub && section.amenities.relaxArea?.available !== false &&
      !facilityLines.some(line => temporarilyUnavailable.exec(line)?.[1]?.toLowerCase() === "relaxavdelningen")) {
      section.amenities.relaxArea = { available: true, source: section.sources.facts };
    }
    if (venue.id === "logarangsbadet" && factsPage("link[rel=canonical]").attr("href") === poolFactsUrl(venue)
      && facilityPageText(factsPage, "Varmpool").some(line => /^Njut av värme och jetstrålarna i vår varmpool\.$/iu.test(line))) {
      const temporarilyClosed = facilityLines.some(line =>
        /^(?:varmpoolen|bubbelpoolen) (?:är )?(?:tillfälligt stängd|stängd tills vidare|ur funktion)\b/iu.test(line));
      section.amenities.hotTub = temporarilyClosed ? { available: null } : { available: true, source: section.sources.facts };
    }
    if (venue.id === "centralbadet" && factsPage("link[rel=canonical]").attr("href") === poolFactsUrl(venue)
      && !facilityLines.some(line => temporarilyUnavailable.exec(line)?.[1]?.toLowerCase() === "bubbelpoolen")) {
      const count = facilityPageText(factsPage, "Bubbelpool").map(line =>
        /^Njut av värme och bubblor i våra (\d{1,2}) bubbelpooler\.$/iu.exec(line)).find(Boolean);
      if (count) section.amenities.hotTub = { available: true, count: Number(count[1]), source: section.sources.facts };
    }
    if (venue.id === "jarfallabadet" && factsPage("link[rel=canonical]").attr("href") === poolFactsUrl(venue)
      && !facilityLines.some(line => temporarilyUnavailable.exec(line)?.[1]?.toLowerCase() === "relaxavdelningen")) {
      const url = venue.url + "relax/boka-aufguss/";
      const listed = factsPage("main a[href]").toArray().some(node =>
        [url, new URL(url).pathname].includes(factsPage(node).attr("href")) && normal(factsPage(node).text()) === "Boka aufguss");
      if (listed) {
        section.amenities.relaxArea = { available: true, source: section.sources.facts };
        section.visit.links.push({ title: "Boka aufguss", url });
      }
    }
    const towerTimetable = openingData.divingTowerHours && hoursPage("link[rel=canonical]").attr("href") === source.url;
    if (towerTimetable ||
        hoursPage("p").toArray().some(node => /\(\d+:ans hopptorn öppet\)/iu.test(normal(hoursPage(node).text())))) {
      section.amenities.divingTower = { available: true, source };
    }
    if (towerTimetable) section.visit.links.push({ title: "Hopptornets öppettider", url: source.url });
    if (venue.id === "sollentuna-sim-och-sporthall" && details.text.some(line => /^Kom och hoppa på vår svikt \(3 m\)\.$/iu.test(line))) {
      section.visit.notes.push("Vid familjebadet finns en svikt på 3 meter.");
    }
  }
  const sections = outdoorConfig ? [section, medleyOutdoorSection(section, outdoorConfig, openingData, outdoorHtml, priorOutdoor, today, checkedAt)]
    : [section];
  return { id, name, sections, directory: medleyDirectory,
    operator: "Medley", municipality: municipalities[venue.id] ?? nationalMunicipalities[venue.id] ?? district,
    ...(upcoming ? { upcoming: true } : {}) };
}

function retainPoolPageAmenities(section, prior) {
  const merged = { ...section.amenities };
  for (const [key, value] of Object.entries(prior.amenities)) {
    if ([section.website, section.sources.hours.url, nackenbadetMunicipalPage, nackenbadetProjectFaq,
      myrsjoProjectPage, soraCoursesPage].includes(value.source?.url)) continue;
    // The failed pool page can still supply an independent count or confirmation from the last successful refresh.
    if (!merged[key]?.available || (value.count !== undefined && merged[key].count === undefined)) merged[key] = value;
  }
  return merged;
}

async function collectReviewedAmenities(venue, updated, prior, fetchOfficial, trySource, checkedAt) {
  const myrsjo = venue.id === "myrsjo-badhus";
  const url = myrsjo ? myrsjoProjectPage : soraCoursesPage;
  const fields = myrsjo ? ["cafe", "divingTower", "relaxArea", ...(updated.upcoming ? ["babysim"] : [])] : ["babysim"];
  const reviewed = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url) throw new Error("Unrecognized Medley amenity source");
    const lines = visitorInfoLines(page);
    if (!myrsjo) {
      return {
        babysim: lines.some(line =>
          /^Observera att babysimskola och minisimskola genomförs på Solskiftesbadet[,.]/iu.test(line)) ? false : undefined,
      };
    }
    const answer = question => {
      const heading = page("main h2").filter((_, node) => normal(page(node).text()) === question);
      return heading.length === 1 ? normal(heading.next("p").text()) : "";
    };
    const plannedFeatures = updated.upcoming ? facilityPageText(page, "Badhuset i siffror") : [];
    return {
      plannedMulti: plannedFeatures.includes("1 multibassäng med höj- och sänkbar botten."),
      plannedFlex: plannedFeatures.includes("5 omklädningsrum (herr/dam/flex/2 gruppomklädningsrum)."),
      cafe: /^Ja, det kommer att finnas café med sittplatser i receptionen på övre plan samt för badande gäster i familjebadet\.$/iu
        .test(answer("Kommer det finnas servering/café?")) ? true : undefined,
      divingTower: /^Nej\.$/iu.test(answer("Kommer badet att ha ett hopptorn?")) ? false : undefined,
      relaxArea: /^Nej\.$/iu.test(answer("Kommer det att finnas relax?")) ? false : undefined,
      babysim: lines.some(line =>
        /^Myrsjö badhus kommer kunna ta emot .*erbjuda kurser och aktiviteter för Nackabor i alla åldrar, från babysim till seniorverksamhet\./iu
          .test(line)) ? true : undefined,
    };
  });
  const { amenities, visit } = updated.sections[0];
  if (myrsjo && updated.upcoming && visit) {
    const notes = [
      ["plannedMulti", "Nacka kommun planerar en multibassäng med höj- och sänkbar botten."],
      ["plannedFlex", "Planen har fem omklädningsrum, inklusive ett flexrum och två grupprum."],
    ];
    const previous = prior?.visit?.links.some(link => link.url === url);
    const extra = notes.filter(([field, note]) => reviewed?.[field] ||
      reviewed === undefined && previous && prior.visit.notes.includes(note)).map(([, note]) => note);
    if (extra.length) {
      visit.notes.push(...extra.filter(note => !visit.notes.includes(note)));
      if (!visit.links.some(link => link.url === url)) visit.links.push({ title: "Planerade bassänger och omklädningsrum", url });
    }
  }
  for (const key of fields) {
    if (amenities[key]?.available != null) continue;
    const available = reviewed?.[key];
    if (typeof available === "boolean") amenities[key] = { available, source: { url, checkedAt } };
    else if (reviewed === undefined && prior?.amenities[key]?.source?.url === url) amenities[key] = prior.amenities[key];
  }
}

const reviewedBabyCourseVenues = new Map([
  ["jarfallabadet", ["Järfällabadet"]],
  // The shared course collector already answers at facility level. Only
  // keep this extra proof where visitors need to distinguish indoor/outdoor.
  ["hjortensbergsbadet", ["Hjortenbergsbadet", 8342]], ["logarangsbadet", ["Lögarängsbadet", 13307]],
  ["tinnerbacksbadet", ["Tinnerbäcksbadet", 1543]],
]);
const reviewedBabyCourseUrl = id => medley + "/" + id + "/babysimskola/";

export function medleyBabyCourse(html, id) {
  const [name, key] = reviewedBabyCourseVenues.get(id) ?? [];
  if (!name) return false;
  const page = load(html);
  const canonical = page("link[rel=canonical]");
  const title = page("h1");
  const lesson = page(".tab-panel[data-title='Babysimskola - steg 1']");
  const bookable = lesson.find("medley-product-search[enable-event-search=true][event-search-name='*babysimskola steg 1*']");
  const facilityKeys = key === undefined ? [] : page("script:not([src])").toArray().flatMap(element => {
    const text = page(element).text();
    const match = text.match(/const facility = (\{"id":\d+,"key":\d+,[^;\n]+?\});\s*window.currentFacility = facility;/u);
    if (!match) return [];
    try {
      const data = JSON.parse(match[1]);
      return data.slug === id ? [data.key] : [];
    } catch { return []; }
  });
  return canonical.length === 1 && canonical.attr("href") === reviewedBabyCourseUrl(id) &&
    title.length === 1 && normal(title.text()) === "Simskola för baby " + name &&
    (key === undefined || facilityKeys.length === 1 && facilityKeys[0] === key) &&
    lesson.length === 1 && bookable.length === 1 && /Från ca 3[-–]11 månader, med läkt navel[.]/iu.test(normal(lesson.text()));
}

export function jarfallabadetBabyCourse(html) {
  return medleyBabyCourse(html, "jarfallabadet");
}

export function medleyBabyInventoryUrl(id) {
  const key = reviewedBabyCourseVenues.get(id)?.[1];
  if (!key) return;
  const link = new URL("https://api-brp.medley.se/Products/ExtendedEventProducts");
  link.searchParams.set("businessUnitIds", String(key));
  link.searchParams.set("nameWildcard", "*babysimskola steg 1*");
  return link.href;
}

function medleyBabyInventory(payload, id, today) {
  const key = reviewedBabyCourseVenues.get(id)?.[1];
  if (!Array.isArray(payload) || payload.length !== 1 || !Array.isArray(payload[0]) ||
    payload[0].some(item => item?.businessUnit?.id !== key || !Array.isArray(item.events))) {
    throw new Error("Unrecognized Medley baby swimming inventory");
  }
  return payload[0].some(item => /babysimskola steg 1/iu.test(item.name ?? "") && item.events.some(event => {
    const day = event?.duration?.start?.slice(0, 10);
    return typeof day === "string" && /^20\d\d-\d\d-\d\d$/u.test(day) && Number.isFinite(Date.parse(day)) &&
      new Date(day).toISOString().slice(0, 10) === day &&
      day >= today && /babysimskola steg 1/iu.test(event?.name ?? "");
  }));
}

export async function collectMedleyBabyCourse(id, section, prior, fetchOfficial, trySource, checkedAt, today = checkedAt.slice(0, 10)) {
  if (!reviewedBabyCourseVenues.has(id) || section.id !== "medley-" + id) return;
  const url = reviewedBabyCourseUrl(id);
  const inventory = medleyBabyInventoryUrl(id);
  const proofUrl = inventory ?? url;
  const priorValue = prior?.amenities.babysim;
  const previous = priorValue?.source?.url === proofUrl ? priorValue : undefined;
  // No upcoming sessions in this feed says nothing about separately sourced venue information.
  if (!previous && priorValue?.source?.url && priorValue.available != null && section.amenities.babysim?.available == null) {
    section.amenities.babysim = priorValue;
  }
  const rememberLink = () => {
    if (!section.visit.links.some(link => link.url === url)) {
      section.visit.links.push({ title: "Babysimskola på " + reviewedBabyCourseVenues.get(id)[0], url });
    }
  };
  const age = Date.parse(checkedAt) - Date.parse(previous?.source?.checkedAt ?? "");
  if (inventory && previous && age >= 0 && age < 24 * 60 * 60 * 1000) {
    if (previous.available === true || section.amenities.babysim?.available == null) section.amenities.babysim = previous;
    if (previous.available === true) rememberLink();
    return;
  }
  const verified = await trySource(proofUrl, async () => {
    if (!medleyBabyCourse(await fetchOfficial(url), id)) {
      throw new Error("Unrecognized Medley baby swimming course on " + url);
    }
    return inventory ? medleyBabyInventory(await fetchOfficial(inventory, "json"), id, today) : true;
  });
  if (verified === true) {
    section.amenities.babysim = { available: true, source: { url: proofUrl, checkedAt } };
    rememberLink();
  } else if (verified === false && (section.amenities.babysim?.available == null ||
    section.amenities.babysim?.source?.url === proofUrl)) {
    // An empty booking feed does not prove that the pool never offers this course.
    section.amenities.babysim = { available: null, source: { url: proofUrl, checkedAt } };
  } else if (verified === undefined && previous &&
    (previous.available === true || section.amenities.babysim?.available == null)) {
    section.amenities.babysim = previous;
    if (previous.available === true) rememberLink();
  }
}

async function collectNackenbadetSauna(section, prior, fetchOfficial, trySource, checkedAt) {
  const url = nackenbadetMunicipalPage;
  const current = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url || normal(page("main h1").text()) !== "Näckenbadet") {
      throw new Error("Unrecognized Näckenbadet municipal page");
    }
    return visitorInfoLines(page).some(line =>
      /^Bastu finns i både damernas och herrarnas omklädningsrum\.?$/iu.test(line) ||
      /\bDet finns (?:även )?separat dam- och herrbastu\b/iu.test(line));
  });
  if (current) section.amenities.sauna = { available: true, count: 2, source: { url, checkedAt } };
  else if (current === undefined && prior?.amenities.sauna?.source?.url === url) {
    section.amenities.sauna = prior.amenities.sauna;
  }
}

async function collectNackenbadetProjectAmenities(section, prior, fetchOfficial, trySource, checkedAt) {
  const url = nackenbadetProjectFaq;
  const verdicts = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url) throw new Error("Unrecognized Näckenbadet project FAQ");
    const answer = pattern => {
      const question = page("main h2").filter((_, node) => pattern.test(normal(page(node).text())));
      return question.length === 1 ? normal(question.next("p").text()) : "";
    };
    return {
      divingTower: /^Nej\.$/iu.test(answer(/^Kommer det finnas ett hopptorn\?$/iu)) ? false : undefined,
      relaxArea: /^Nej\.$/iu.test(answer(/^Kommer det finnas relax\?$/iu)) ? false : undefined,
    };
  });
  for (const key of ["divingTower", "relaxArea"]) {
    if (section.amenities[key]?.available != null) continue;
    if (verdicts?.[key] === false) section.amenities[key] = { available: false, source: { url, checkedAt } };
    else if ((key === "relaxArea" || verdicts === undefined) && prior?.amenities[key]?.source?.url === url) {
      section.amenities[key] = prior.amenities[key];
    }
  }
}

async function collectSvedenbadetAccessibility(section, prior, fetchOfficial, trySource, checkedAt) {
  const url = medley + "/svedenbadet/infor-besoket/";
  const guide = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url || normal(page("main h1").text()) !== "Inför besöket på Svedenbadet") {
      throw new Error("Unrecognized Svedenbadet visitor page");
    }
    const lines = facilityPageText(page, "Tillgänglighetsinformation");
    const confirmed = [
      /^RWC finns för dam o herr\.?$/iu,
      /^Ramp ner till badanläggningen finns\.?$/iu,
      /^Trappa ner i stora bassängen\.?$/iu,
      /^Stenplattor runt bassängområdet vilket medför tillgänglighet för rullstol\.?$/iu,
    ].every(pattern => lines.some(line => pattern.test(line)));
    return { description: confirmed ? "En ramp leder ner till anläggningen. Rullstol kan användas på stenplattorna runt bassängerna. Tillgänglig toalett finns på dam- och herrsidan. En trappa leder ner i stora bassängen." : "" };
  });
  applyAccessibilityGuide(section, prior, url, checkedAt, guide);
}

export function huvudstabadetRampPage(pages) {
  const page = pages.map(normal).findIndex(text => /Tekniska nämnden - Årsredovisning 2020/iu.test(text) &&
    /Huvudstabadets renovering avslutades i början av sommaren\. Den stora poolen har fått ny dränering, nytt ytskikt och en handikappramp\./iu.test(text));
  return page < 0 ? undefined : page + 1;
}

async function collectHuvudstabadetRamp(section, prior, fetchOfficial, trySource, checkedAt) {
  if (!section.pools.some(pool => pool.kind === "lap" && pool.length === 50)) return;
  const page = await trySource(solnaTechnicalReport2020, async () => {
    const bytes = await fetchOfficial(solnaTechnicalReport2020, "bytes");
    const { text } = await extractText(bytes.slice());
    return huvudstabadetRampPage(text) ?? null;
  });
  const previous = prior?.sources.accessibility;
  const source = page ? { url: solnaTechnicalReport2020 + "#page=" + page, checkedAt }
    : page === undefined && previous?.url.startsWith(solnaTechnicalReport2020 + "#page=") ? previous : undefined;
  if (!source) return;
  section.sources.accessibility = source;
  section.visit.notes.push("Solna stad uppger att 50-metersbassängen fick en tillgänglighetsramp vid renoveringen 2020.");
  section.visit.links.push({ title: "Solna stads årsredovisning 2020", url: source.url });
}

async function collectMyrsjoOpening(section, prior, today, fetchOfficial, trySource) {
  const to = "2027-02-28";
  if (today > to || section.closure?.url === section.website) return;
  const url = section.website + "vinterkampanj/";
  const announced = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url) return false;
    const lines = page("main p").toArray().map(node => normal(page(node).text()));
    return lines.some(line => /\bMyrsjö badhus öppnar i februari\./iu.test(line))
      && lines.some(line => /^Erbjudandet gäller 27 november 2026 till 1 februari 2027\.?$/iu.test(line));
  });
  const notice = section.notices.find(item => item.url === section.website && /^snart öppnar/iu.test(item.text));
  if (announced && notice) Object.assign(notice, {
    text: "Medley planerar att öppna Myrsjö badhus i februari 2027.",
    url,
    to,
  });
  // An announced opening month proves that the venue is not open yet, not
  // that it opens on the first of that month. Expire the closure before it.
  const closedThrough = "2027-01-31";
  if (today <= closedThrough && notice) {
    if (announced) section.closure = { to: closedThrough, url, text: "Badhuset har inte öppnat än." };
    else if (announced === undefined && prior?.closure?.url === url && prior.closure.to === closedThrough &&
        prior.closure.text === "Badhuset har inte öppnat än.") {
      section.closure = prior.closure;
    }
  }
}

function readMedleyAccessibilityGuide(url, { title, heading, pattern, checks = [{ heading, pattern }], summary, changingRoom, visitorDetails = [], outdoorSummary, relaxColdPool }, fetchOfficial, trySource) {
  return trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url || normal(page("main h1").text()).toLocaleLowerCase("sv") !== title.toLocaleLowerCase("sv")) {
      throw new Error("Unrecognized accessibility page");
    }
    const confirmed = checks.every(({ heading, pattern }) => {
      const lines = heading ? facilityPageText(page, heading) : visitorInfoLines(page);
      return pattern.test(lines.join(" "));
    });
    const changingLines = changingRoom?.heading ? facilityPageText(page, changingRoom.heading) : visitorInfoLines(page);
    const changing = changingRoom?.pattern.test(changingLines.join(" ")) ? changingRoom.summary : "";
    const details = confirmed || changing ? visitorDetails.flatMap(({ heading, pattern, summary }) =>
      (heading ? facilityPageText(page, heading) : visitorInfoLines(page)).some(line => pattern.test(line)) ? [summary] : []) : [];
    const cold = relaxColdPool ? [...new Set(facilityPageText(page, "Till badhuset"))].flatMap(line =>
      /^I vår relax har vi bubbelpool, bastu,? ?fuktbastu och kallpool med (\d{1,2}) grader i[.]$/iu.exec(line)?.[1] ?? []) : [];
    const coldTemperature = cold.length === 1 && Number(cold[0]) > 0 && Number(cold[0]) < 30 ? Number(cold[0]) : undefined;
    return {
      coldTemperature,
      description: [confirmed && summary, changing, ...details].filter(Boolean).join(" "),
      outdoor: outdoorSummary && { description: confirmed ? outdoorSummary : "" },
    };
  });
}

async function collectMedleyPoolAccessibility(venue, sections, previous, sourceUrl, fetchOfficial, trySource, checkedAt) {
  const source = poolAccessibility[venue.id];
  const { url = sourceUrl, fallback } = source;
  if (!url) return;
  const [section, outdoor] = sections;
  const [prior, priorOutdoor] = previous ?? [];
  const guide = await readMedleyAccessibilityGuide(url, source, fetchOfficial, trySource);
  if (!guide && fallback && prior?.amenities.accessible?.source?.url !== url) {
    const alternate = await readMedleyAccessibilityGuide(fallback.url, fallback, fetchOfficial, trySource);
    applyAccessibilityGuide(section, prior, fallback.url, checkedAt, alternate);
    return;
  }
  applyAccessibilityGuide(section, prior, url, checkedAt, guide);
  if (source.relaxColdPool) {
    const name = "Kallpool i relaxavdelningen";
    const backedBySource = pool => pool.name === name && pool.temperatureSource?.url === url;
    const known = section.pools.findIndex(backedBySource);
    const other = section.pools.some(pool => !backedBySource(pool) && /kallpool/i.test(pool.name));
    const last = prior?.pools?.find(backedBySource);
    const confirmed = guide?.coldTemperature;
    const pool = confirmed && !other ? { name, kind: "leisure", temperature: [confirmed, confirmed], temperatureSource: { url, checkedAt } } : undefined;
    if (known >= 0 && pool) section.pools[known] = pool;
    else if (known < 0 && !other && (pool ?? last)) section.pools.push(pool ?? last);
    if (section.poolCount !== undefined) section.poolCount = Math.max(section.poolCount, section.pools.length);
  }
  if (outdoor && source.outdoorSummary) applyAccessibilityGuide(outdoor, priorOutdoor, url, checkedAt, guide?.outdoor);
}

const ramdalenVisitorAccess = [
  [/På Ramdalens sportcenter har vi handikappsparkering ca 30 meter från huvudentrén och hiss upp till entrén[.]/iu,
    "Tillgänglig parkering finns cirka 30 meter från huvudentrén. Hiss finns upp till entrén."],
  [/^Vi har handikapps toalett vid receptionen och i samtliga omklädningsrum[.]$/iu,
    "Tillgängliga toaletter finns vid receptionen och i alla omklädningsrum."],
  [/romerska avdelningen för allmänheten och har öppet för personer med särskilda behov som möjligtvis har en assistent av motsatt kön som hjälper dem[.]/iu,
    "Romerska avdelningen har särskilda tider för personer med särskilda behov, även med assistent av annat kön. Se anläggningens aktuella information."],
];
async function collectRamdalenVisitorAccess(venue, section, prior, fetchOfficial, trySource) {
  const url = venue.url + "tillgaenglighetsinformation/";
  const observed = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url ||
      normal(page("main h1").text()) !== "Tillgänglighetsinformation Ramdalens Sportcenter") throw new Error("Unrecognized Ramdalen guide");
    const lines = facilityPageText(page, "Tillgänglighetsinformation");
    return ramdalenVisitorAccess.filter(([pattern]) => lines.some(line => pattern.test(line))).map(([, note]) => note);
  });
  const targets = new Set(ramdalenVisitorAccess.map(([, note]) => note));
  const retained = prior?.visit?.links.some(link => link.url === url) ? prior.visit.notes.filter(note => targets.has(note)) : [];
  const notes = observed ?? retained;
  if (!notes.length) return;
  section.visit.notes.push(...notes.filter(note => !section.visit.notes.includes(note)));
  if (!section.visit.links.some(link => link.url === url)) section.visit.links.push({ title: "Tillgänglighet på Ramdalens Sportcenter", url });
}

async function collectHarjagersbadetMultibassanger(venue, section, prior, facts, fetchOfficial, trySource) {
  const url = venue.url + "tillganglighetsinformation/";
  const names = ["Multibassäng 1", "Multibassäng 2"];
  const note = "Multibassäng 1 och 2 har lyftplattformar. Be personalen om hjälp.";
  const title = "Multibassänger och tillgänglighet på Harjagersbadet";
  const evidence = await trySource(url, async () => {
    const page = load(await fetchOfficial(url));
    if (page("link[rel=canonical]").attr("href") !== url ||
      normal(page("main h1").text()) !== "Tillgänglighetsinformation Harjagersbadet") throw new Error("Unrecognized Harjagersbadet guide");
    const lines = visitorInfoLines(page);
    return {
      inventory: lines.some(line => /^Bassängerna består av 25 m bassäng, Multibassäng 1 och 2, bubbelpool samt barnpoolområde\b/iu.test(line)),
      lift: lines.some(line => /^Direkt via FLEX, når du Multibassäng 1 som är utrustad med lyftplan .*Även 25 m bassängen och Multibassäng 2 har lyftplan[.]$/iu.test(line)),
    };
  });
  const sourcedBefore = prior?.visit?.links.some(link => link.title === title && link.url === url);
  const retained = !evidence && sourcedBefore;
  if (evidence && !evidence.inventory && !facts && sourcedBefore) {
    // When the ordinary facts page is unavailable, the caller copies prior pools. A successful
    // authoritative guide can retract only these two identifiable guide-only inventory items.
    const before = section.pools.length;
    section.pools = section.pools.filter(pool => !names.includes(pool.name) || Object.keys(pool).length !== 1);
    if (section.poolCount !== undefined) section.poolCount = Math.max(section.pools.length, section.poolCount - (before - section.pools.length));
  }
  const existing = section.pools.some(pool => /\bmultibassäng/iu.test(pool.name));
  if (!existing) {
    const pools = evidence?.inventory ? names.map(name => ({ name }))
      : retained ? prior.pools.filter(pool => names.includes(pool.name)).map(pool => ({ ...pool })) : [];
    section.pools.push(...pools);
    if (section.poolCount !== undefined) section.poolCount = Math.max(section.poolCount, section.pools.length);
  }
  if ((evidence?.inventory && evidence.lift) || (retained && prior.visit.notes.includes(note))) section.visit.notes.push(note);
  if (evidence?.inventory || retained) {
    // This link also identifies the source of the two structured inventory entries on a subsequent outage.
    section.visit.links.push({ title, url });
  }
}

export async function importMedley(fetchOfficial, trySource, previous, stamp, today) {
  const old = new Map((previous?.facilities ?? []).filter(facility => facility.operator === "Medley" && !municipalSwimming.has(facility.id.replace(/^medley-/u, ""))).map(facility => [facility.id, facility]));
  const [roster, sitemap] = await Promise.all([
    trySource(medleyDirectory, async () => medleyRoster(await fetchOfficial(medleyDirectory))),
    trySource(medleySitemap, () => fetchOfficial(medleySitemap)),
  ]);
  if (!roster) return { venues: [...old.values()], source: previous?.directories.find(item => item.url === medleyDirectory) };
  const officialLinks = sitemap ? accessibilityLinks(sitemap) : new Map();
  const xml = load(sitemap ?? "", { xml: true });
  const openSwimPages = new Set(xml("url > loc").map((_, node) => xml(node).text().trim()).get());
  const venues = [];
  for (let index = 0; index < roster.length; index += 4) {
    const batch = await Promise.all(roster.slice(index, index + 4).map(async venue => {
      const prior = old.get("medley-" + venue.id);
      const result = await trySource(venue.url, async () => {
        const factsUrl = poolFactsUrl(venue);
        const outdoorUrl = venue.url + "utomhusbad/";
        const [home, hours, facts, contact, outdoorFacts] = await Promise.all([
          fetchOfficial(venue.url), fetchOfficial(venue.url + "oppettider/"),
          trySource(factsUrl, () => fetchMedleyFacts(venue, factsUrl, fetchOfficial)),
          trySource(venue.url + "hitta-hit/", () => fetchOfficial(venue.url + "hitta-hit/")),
          Object.hasOwn(outdoorSections, venue.id) ? trySource(outdoorUrl, () => fetchOfficial(outdoorUrl)) : undefined,
        ]);
        const updated = parseMedley(venue, home, hours, facts, today, stamp, contact, outdoorFacts, prior?.sections[1]);
        const before = prior?.sections[0], after = updated.sections[0];
        if (venue.id === "myrsjo-badhus" && venue.url === medley + "/myrsjo-badhus/" &&
            today < myrsjoExactOpeningDate && before?.closure?.to === addDays(myrsjoExactOpeningDate, -1) &&
            before.closure.url === venue.url && before.notices?.some(note =>
              note.url === venue.url && note.to === myrsjoExactOpeningDate && note.text === myrsjoExactOpeningNotice) &&
            !after.notices.some(note => note.url === venue.url && note.text === myrsjoExactOpeningNotice)) {
          throw new Error("Missing previously verified Myrsjö opening announcement");
        }
        if (venue.id === "taby-simhall" && before?.sources.hours.url === medley + "/taby-simhall/oppettider/") {
          for (const row of before.exceptions) {
            if (row.label !== tabyLap || row.kind !== "swim" || row.from !== row.to || row.from < today ||
                !tabySplitDates.has(row.from) || row.intervals?.length !== 2) continue;
            const candidate = after.exceptions.find(item => item.label === row.label && item.kind === row.kind &&
              item.from === row.from && item.to === row.to);
            if (!candidate || candidate.unconfirmed || candidate.intervals?.length === 1) {
              // One remaining row cannot establish whether the other session was withdrawn or lost by the source.
              throw new Error("Incomplete previously verified Täby split-session timetable");
            }
          }
        }
        updated.sections[0].address ??= prior?.sections[0].address;
        if (!contact && prior?.sections[0].contact) updated.sections[0].contact ??= prior.sections[0].contact;
        if (!facts && prior && (!poolFactsPaths[venue.id] && venue.id !== "skarblackabadet" || prior.sections[0].sources.facts.url === factsUrl)) Object.assign(updated.sections[0], {
          pools: prior.sections[0].pools.filter(pool => !outdoorSections[venue.id]?.outdoorOnlyLength
            || pool.length !== outdoorSections[venue.id].outdoorOnlyLength).map(pool => ({ ...pool })),
          poolCount: prior.sections[0].poolCount,
          amenities: retainPoolPageAmenities(updated.sections[0], prior.sections[0]),
          ...(venue.id === "centralbadet" && prior.sections[0].photos?.length ? { photos: prior.sections[0].photos } : {}),
          sources: { ...updated.sections[0].sources, facts: prior.sections[0].sources.facts },
        });
        if (!facts) {
          retainStockholmMedleyPoolNotes(venue, updated.sections[0].visit, prior?.sections[0].visit);
          appendSafirenPoolDetails(venue, undefined, updated.sections[0].visit, prior?.sections[0].visit);
          appendGoCoPoolDetails(venue, undefined, updated.sections[0].visit, prior?.sections[0].visit);
        }
        if (venue.id === "nackenbadet") await Promise.all([
          collectNackenbadetSauna(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp),
          collectNackenbadetProjectAmenities(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp),
        ]);
        if (venue.id === "myrsjo-badhus" && updated.upcoming) {
          await collectMyrsjoOpening(updated.sections[0], prior?.sections[0], today, fetchOfficial, trySource);
        }
        if (venue.id === "taby-simhall") {
          const section = updated.sections[0];
          const url = venue.url + "infor-besoket/";
          const visitor = await trySource(url, () => fetchOfficial(url));
          const page = visitor && load(visitor);
          const admission = page && page("link[rel=canonical]").attr("href") === url && visitorInfoLines(page).find(line =>
            /^Sista insläpp sker \d+ minuter innan stängning\. Reception stänger \d+ timme(?:r)? innan anläggningen stänger\.$/iu.test(line));
          if (admission) {
            section.visit.notes.push(admission);
            if (!section.visit.links.some(link => link.url === url)) section.visit.links.push({ title: "Inför ditt besök", url });
          }
        }
        if (venue.id === "harjagersbadet") {
          await collectHarjagersbadetMultibassanger(venue, updated.sections[0], prior?.sections[0], facts, fetchOfficial, trySource);
        }
        if (venue.id === "ramdalens-sportcenter") {
          await collectRamdalenVisitorAccess(venue, updated.sections[0], prior?.sections[0], fetchOfficial, trySource);
        }
        if (venue.id === "solskiftesbadet") {
          const section = updated.sections[0];
          const page = facts && load(facts);
          const heading = page && page("main h1");
          // The operator repeats generic course copy on sibling pages. Only this pool’s guide confirms where it takes place.
          if (heading?.length === 1 && normal(heading.text()) === "Bad & upplevelser på Solskiftesbadet" &&
            page("link[rel=canonical]").attr("href") === factsUrl && visitorInfoLines(page).some(line =>
              /(?:^|[.] )Här bedrivs även babysimskola och minisimskola[.](?: |$)/u.test(line))) {
            section.amenities.babysim = { available: true, source: { url: factsUrl, checkedAt: stamp } };
          } else if (facts && section.amenities.babysim?.source?.url === factsUrl) {
            delete section.amenities.babysim;
          }
        }
        if (reviewedBabyCourseVenues.has(venue.id)) {
          await collectMedleyBabyCourse(venue.id, updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp, today);
        }
        if (venue.id === "myrsjo-badhus" || venue.id === "sora-simhall") {
          await collectReviewedAmenities(venue, updated, prior?.sections[0], fetchOfficial, trySource, stamp);
        }
        if (venue.id === "svedenbadet") await collectSvedenbadetAccessibility(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        if (venue.id === "huvudstabadet") await collectHuvudstabadetRamp(updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        const bookingUrl = openSwimUrl(venue.url);
        if (venue.id === "solskiftesbadet" || updated.sections[0].reservationOnly || openSwimPages.has(bookingUrl)
          || !sitemap && prior?.sections[0].sources.booking?.url === bookingUrl) {
          await collectMedleyOpenSwim(venue, updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        }
        await collectStockholmMedleyPoolFacts(venue, updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        if (venue.id === "goco") {
          const reviewed=await collectSharedBuildingCafe(updated, prior?.sections[0], stamp, fetchOfficial, trySource);
          updated.sections=reviewed.sections;
        }
        if (venue.id === "skarblackabadet") {
          await collectSkarblacka(updated.sections[0], prior?.sections[0], home, fetchOfficial, trySource, stamp);
          const reviewed=await collectPublicVisitorGuidance(updated, prior?.sections[0], stamp, fetchOfficial, trySource);
          updated.sections=reviewed.sections;
        }
        if (Object.hasOwn(reviewed50mLanes, venue.id)) {
          const pools = updated.sections[0].pools.filter(pool => pool.kind === "lap" && pool.length === 50);
          if (pools.length === 1 && !pools[0].lanes) Object.assign(pools[0], reviewed50mLanes[venue.id]);
        }
        await collectMedleyLanes(updated.sections[0], prior?.sections[0], home, fetchOfficial, trySource, stamp, today);
        if (venue.id === "munktellbadet") {
          await collectMunktellScopedFacts(updated.sections[0], prior?.sections[0],
            (url) => url === factsUrl && facts ? facts : fetchOfficial(url), trySource, stamp);
          collectMunktellRiverHours(updated.sections[0], prior?.sections[0], hours, stamp, today, title => isoDate(title, today));
        }
        if (venue.id === "tinnerbacksbadet") {
          await collectTinnerbacksbadetMeet(updated.sections[0], prior?.sections[0], today, fetchOfficial, trySource);
          await collectTinnerbacksbadetVisitorRules(updated.sections[0], prior?.sections[0], today, fetchOfficial, trySource);
          await collectTinnerbacksbadetChristmas(updated.sections[0], prior?.sections[0], today, {
            opening: hours, sitemap, fetchOfficial, trySource,
          });
        }
        await collectFamilyPoolTemperatures(venue, updated.sections[0], prior?.sections[0], facts, fetchOfficial, trySource, stamp);
        if (venue.id === "pingvinen") {
          await collectPingvinenAccess(updated.sections[0], prior?.sections[0], hours, facts, fetchOfficial, trySource);
        }
        if (venue.id === "sora-simhall") await collectSoraPoolTemperatures(venue, updated.sections[0], prior?.sections[0], fetchOfficial, trySource, stamp);
        const access = officialLinks.get(venue.id);
        const reviewedAccess = Object.hasOwn(poolAccessibility, venue.id);
        if (reviewedAccess) {
          const accessUrl = access?.url ?? (sitemap ? undefined : prior?.sections[0].amenities.accessible?.source?.url);
          await collectMedleyPoolAccessibility(venue, updated.sections, prior?.sections, accessUrl, fetchOfficial, trySource, stamp);
        }
        await addLinkedVisitorAmenities(updated.sections[0], home, venue.url, prior?.sections[0], fetchOfficial, trySource, {
          officialLinks: access ? [access] : sitemap ? [] : prior?.sections[0].visit?.links ?? [],
          skipAccessible: reviewedAccess || venue.id === "svedenbadet",
        });
        // Simstadion belongs to the Medley importer, not the registered-venue
        // collector. Reuse its already read pool article; an unavailable article
        // must not cause another request. The municipality code is assigned to
        // the actual catalogue later by import.mjs from this same geography.
        if (venue.id === "simstadion" && venue.url === medley + "/simstadion/") {
          const municipalityCode = geography.municipalities.find(([, name]) => name === updated.municipality)?.[0];
          const scoped = await collectOutdoorSiteAccess({ ...updated, municipalityCode }, prior?.sections[0], stamp,
            url => url === factsUrl ? facts ?? Promise.reject(new Error("Medley pool article unavailable")) : fetchOfficial(url), trySource);
          return { ...updated, sections: scoped.sections };
        }
        return updated;
      });
      return result ?? prior;
    }));
    venues.push(...batch.filter(Boolean));
  }
  const ids = new Set(venues.map(venue => venue.id));
  for (const prior of old.values()) {
    if (!ids.has(prior.id)) venues.push(prior);
  }
  return { venues, source: { url: medleyDirectory, checkedAt: stamp } };
}
