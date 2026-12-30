import { normalizeFredrikstadTitles } from "./nordic-review-article-source.mjs";
import { alandFilterPages, matchesAlandSite } from "./aland-filter-pages.mjs";
import { norwegianDecemberPages, polarPreviousPages } from "./norwegian-december-amenities.mjs";
import { alandDecemberPages } from "./aland-december-amenities.mjs";
import { icelandDecemberPages } from "./iceland-december-amenities.mjs";
import { danishDecemberPages } from "./danish-december-amenities.mjs";
import { load } from "cheerio";

// Each rule belongs to one identified public page. A changed or absent
// statement never turns into a negative answer or replaces contrary proof.
const bolgen = "https://bolgenbad.no/";
const pages = [
  ...norwegianDecemberPages,
  ...alandDecemberPages,
  ...alandFilterPages,
  ...danishDecemberPages,
  ...icelandDecemberPages,
  ["ax-folkhalsans-allaktivitetshus", {
    url: "https://www.folkhalsan.fi/vara-verksamhetsplatser/allaktivitetshuset-i-mariehamn",
    title: "Allaktivitetshuset i Mariehamn", heading: "Folkhälsans allaktivitetshus i Mariehamn",
    proof: { cafe: "Lunchrestaurang Vreten är öppen för allmänheten.", gym: "en terapibassäng och ett gym, dels för husets invånare, dels för att kunna utnyttjas av utomstående" },
  }],
  ["is-bylta", {
    url: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/bylta/",
    title: "Bylta – Vesturbyggð", heading: "Bylta",
    proof: { sauna: "þreksalur, heitur pottur og gufubað" },
  }],
  ["no-bolgen-badebyen-drobak", {
    url: bolgen, title: "Bølgen bad & aktivitetssenter Drøbak • Helse og glede for alle | Badeland, svømmehall og trening",
    proof: { gym: "Treningssenteret er stort, lyst og luftig!", divingTower: "8 baner og stupetårn", cafe: "Åpningstider Bølgen kafé" },
  }],
  ["no-bolgen-badebyen-drobak", {
    website: bolgen, url: bolgen + "regler_retningslinjer/",
    title: "Regler og retningslinjer for våre gjester - Bølgen bad & aktivitetssenter",
    heading: "Regler og retningslinjer på Bølgen",
    proof: { sauna: "boblebadet og badstuene", hotTub: "boblebadet og badstuene" },
  }],
  ["no-bolgen-badebyen-drobak", {
    website: bolgen, url: bolgen + "kurs-i-vann-for-barn-2027-var/", title: "Kurs i vann for barn",
    proof: { classes: "Kurs i vann for barn - våren 2027", babysim: "babysvømming og småbarnsvømming for barn mellom 3 måneder og 8 år" },
  }],
  ["no-nordlandsbadet", {
    website: "https://bodospektrum.no/nordlandsbadet/",
    url: "https://bodospektrum.no/nordlandsbadet/svommekurs/",
    replaces: "https://bodospektrum.no/nordlandsbadet/",
    title: "Svømmekurs - Bodø spektrum", heading: "Svømmekurs",
    proof: {
      classes: "Bli tryggere i vannet med svømmekurs i Nordlandsbadet!",
      babysim: "Oversikt over svømmekursBabysvømming",
    },
  }],
  ["no-nordlandsbadet", {
    website: "https://bodospektrum.no/nordlandsbadet/",
    url: "https://bodospektrum.no/nordlandsbadet/basseng-og-fasiliteter/tur-cafe/",
    replaces: "https://bodospektrum.no/nordlandsbadet/",
    title: "TUR Kafé - Bodø spektrum", heading: "TUR Kafé",
    proof: {
      cafe: "Du finner TUR Kafé både inne i Nordlandsbadet og rett innenfor hovedinngangen",
    },
  }],
  ["no-nordlandsbadet", {
    website: "https://bodospektrum.no/nordlandsbadet/",
    url: "https://bodospektrum.no/velvare/priser-og-apningstider/",
    replaces: "https://bodospektrum.no/nordlandsbadet/",
    title: "Priser og åpningstider Velvære - Bodø spektrum", heading: "Priser og åpningstider Velvære",
    proof: {
      relaxArea: "Billett til Spektrum Velvære gir også tilgang til Nordlandsbadet i Nordlandsbadets åpningstider.",
    },
  }],
  ["no-nordlandsbadet", {
    website: "https://bodospektrum.no/nordlandsbadet/",
    url: "https://bodospektrum.no/nordlandsbadet/basseng-og-fasiliteter/bassengoversikt/boblebadet/",
    replaces: "https://bodospektrum.no/nordlandsbadet/bassengoversikt/",
    title: "Boblebadet - Bodø spektrum", heading: "Boblebadet",
    proof: {
      hotTub: "nyt de varme boblene i boblebadet.",
    },
  }],
  ["no-lambertseter-bad", {
    url:"https://www.lsvk.no/publikumsbading-2/", title:"Publikum – LAMBERTSETER SVØMMEKLUBB",
    heading:"Publikumsbading", proof:{
      sauna:"Badstue: Ja",
      accessible:"Bevegelseshemmede: God fremkommelighet for rullestolbrukere",
    },
  }],
  ["no-brattvag-svommehall", {
    url:"https://bra-svom.com/", title:"Brattvåg Svømmeklubb",
    proof:{classes:"Vi tilbyr også svømmekurs hver torsdag, med enkel påmelding via Spond"},
  }],
  ["is-sundlaugin-hrafnagili", {
    url:"https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",
    title:"Sundlaug | Eyjafjarðarsveit", heading:"Íþróttamiðstöð Eyjafjarðarsveitar",
    proof:{gym:"Kort gilda fyrir sund og líkamsrækt"},
  }],
];

export function amenityPages(market, facility, checkedAt) {
  const section = facility.sections[0];
  if (!facility.id.startsWith(market + "-") || section.id !== facility.id) return [];
  if (market === "ax" && !matchesAlandSite(facility)) return [];
  const editions = facility.id === "no-polarbadet" && Date.parse(checkedAt) < Date.parse("2026-12-30T00:00:00Z")
    ? polarPreviousPages.map(page => [facility.id, page]) : pages;
  return editions.filter(([id, page]) => id === facility.id && (section.website === (page.website ?? page.url) ||
      (page.alternateWebsite && section.website === page.alternateWebsite)))
    .map(([, page]) => ({ ...page, sectionId: section.id, keys: Object.keys(page.proof) }));
}

export function applyAmenityPage(page, section, html, checkedAt) {
  const $ = load(html);
  normalizeFredrikstadTitles($, page.url);
  // Check adjacency before pruning so a hidden heading cannot shift another
  // venue's list under the target heading.
  const text = node => node.text().replace(/\s+/gu," ").trim();
  const heading = page.venueListHeading && $("h4").filter((_, node) => text($(node)) === page.venueListHeading);
  const list = heading && heading.next("ul");
  if (heading && (heading.length !== 1 || list.length !== 1 ||
      list.find("h1,h2,h3,h4,h5,h6,ul,ol").length)) throw Error("Amenity venue list changed");
  $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  // Inline icon labels are neither document titles nor visible facility evidence.
  $("svg title, svg desc").remove();
  if (section.id !== page.sectionId || $("title").length !== 1 || text($("title")) !== page.title || $("meta[http-equiv=refresh i]").length ||
      (page.heading && ($("h1").length !== 1 || ![page.heading, page.alternateHeading].includes(text($("h1")))))) throw Error("Amenity page identity changed");
  let area = $("main").length ? $("main") : $("body");
  if (page.betweenHeadings) {
    const [from, to] = page.betweenHeadings;
    const find = name => area.find("h2").filter((_, node) => text($(node)) === name);
    const start = find(from), end = find(to);
    if (start.length !== 1 || end.length !== 1 || start.nextAll("h2").first()[0] !== end[0]) {
      throw Error("Amenity page venue boundaries changed");
    }
    area = start.nextUntil("h2");
  }
  if (list) {
    if (!area.find(heading).length || !area.find(list).length || !list.children("li").length ||
        text(heading) !== page.venueListHeading) throw Error("Amenity venue list changed");
    area = list;
  }
  const content = text(area);
  if (page.checks?.some(statement => !content.includes(statement))) throw Error("Reviewed facility details changed");
  if (page.verifyProof || page.replaces) {
    const missing = Object.entries(page.proof).filter(([, phrase]) => !content.includes(typeof phrase === "string" ? phrase : phrase.absent));
    if (missing.length) throw Error("Missing visible proof for " + missing.map(([key]) => key).join(", "));
  }
  for (const [key, proof] of Object.entries(page.proof)) {
    // A negative requires its own explicit statement. Missing evidence never means "no".
    const available = typeof proof === "string";
    const phrase = available ? proof : proof?.absent;
    if (typeof phrase !== "string" || !phrase.trim() || !content.includes(phrase)) continue;
    const old = section.amenities[key];
    if (page.checkOnly?.includes(key)) continue;
    // A documented move can carry the same answer to the new page. Do
    // not replace a more recent observation, a new owner or a contrary fact.
    if (page.replaces && old?.source && old.source.url === page.replaces &&
        (old.available === available || old.available === null) &&
        Date.parse(old.source.checkedAt) <= Date.parse(checkedAt)) {
      section.amenities[key] = { ...old, available, source: { url: page.url, checkedAt } };
      continue;
    }
    if (old?.available != null) continue;
    if (old?.source && old.source.url !== page.url) {
      // Only a reviewed field and exact prior URL may replace another source's explicit unknown.
      const prior = page.priorUnknownSource?.[key];
      if (!prior || old.available !== null || old.source.url !== prior ||
          !(Date.parse(old.source.checkedAt) <= Date.parse(checkedAt))) continue;
    }
    section.amenities[key] = { available, source: { url: page.url, checkedAt } };
  }
}
