import { createHash } from "node:crypto";
import { load } from "cheerio";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

// Helsinki renders its venue pages from Next's public JSON payload. It
// includes navigation, translations and unrelated locations. Only inspect
// this venue's own description and its single pool inventory. The service
// map renders that inventory as a visible paragraph under the venue's H3.
const venues = [
  {
    section: "fi-itakeskuksen-uimahalli", unit: "41835", source: "kaupunkialusta",
    street: "Olavinlinnantie 6", postcode: "00900",
    venueProof: "3e00d744e56d54d07c09118060869626edac5a59958d19c3903ed4d3223ba5b4",
    mapProof: "b5d239a9f553f4a5e4a2a3d9ae157aef9f3218899c8636379cd8dcb6d9135236",
  },
  {
    section: "fi-jakomaen-uimahalli", unit: "40838", source: "lipas",
    street: "Somerikkopolku 6", postcode: "00770",
    venueProof: "afc87d3daec5792fa761ff6b7a4b453e00388301dfe303bde3a5103a11de8c3b",
  },
  {
    section: "fi-pirkkolan-uimahalli", unit: "40774", source: "lipas",
    street: "Pirkkolan metsätie 6", postcode: "00630",
    venueProof: "250dc61c598e8edabb2ea9264403ce1a25a94ab485d821e47daaaa2ae41d5cf7",
    mapProof: "de58897eb34a575c8c128b0b4fc057f3a1d865455c8b7df541795665949a290a",
  },
];

const courses = "https://liikunta.hel.fi/fi/pages/ohjattu-liikunta/aikuisten-liikuntakurssit";
const courseProof = "711964d06bced0f2f8b445b925f5facb7a65625c94c42a7e17e8857c52e46482";
const normalize = text => text.replace(/\s+/gu, " ").trim();
const review = (body, text = body) => ({
  text, digest: createHash("sha256").update(body).digest("hex"),
});

export function helsinkiPageData($) {
  const script = $("body > script#__NEXT_DATA__[type='application/json']:not([src])");
  if (script.length !== 1 || $("#__NEXT_DATA__").length !== 1 || $("h1,main").length) {
    throw Error("Ambiguous Helsinki venue page");
  }
  const raw = script.text();
  if (!raw || raw.length > 1_000_000) throw Error("Unexpected Helsinki venue payload");
  const data = JSON.parse(raw);
  if (data?.locale !== "fi" || data.isFallback !== false || data.gsp !== true ||
      data.props?.pageProps?.locale !== "fi" || Object.keys(data.query ?? {}).length !== 1) {
    throw Error("Unexpected Helsinki venue language or page type");
  }
  return data;
}

function lessonPage(data, heading) {
  const page = data.props.pageProps.page;
  if (data.page !== "/pages/[...slug]" || !Array.isArray(data.query.slug) ||
      data.query.slug.join("/") !== "ohjattu-liikunta/aikuisten-liikuntakurssit" ||
      page?.__typename !== "Page" || page.id !== "cG9zdDozOTA0" || page.title !== heading ||
      page.uri !== new URL(courses).pathname + "/" || page.language?.locale !== "fi" ||
      typeof page.content !== "string") throw Error("Helsinki course page changed");
  // The spring guide also lists gym training at this address. Only count
  // a swimming lesson between Jakomäki's heading and the next venue.
  const $ = load(page.content);
  const title = text => $("h2").filter((_, el) => normalize($(el).text()) === text);
  const schools = title("Uimakoulut");
  const block = schools.nextUntil("h2").filter("p");
  const anchor = block.find("strong").filter((_, el) => normalize($(el).text()) === "Jakomäen uimahalli, Somerikkopolku 6");
  if (title("Kevätkauden 2027 ohjattu liikunta aikuisille").length !== 1 ||
      schools.length !== 1 || block.length !== 1 || anchor.length !== 1) throw Error("Jakomäki swimming school changed");
  const rows = [];
  for (let node = anchor[0].next; node && node.name !== "strong"; node = node.next) {
    if (node.type === "text") rows.push(node.data);
    else if (node.name !== "br") throw Error("Unexpected Jakomäki lesson format");
  }
  const text = normalize(rows.join(" "));
  if (!text.includes("9.3.–20.4. ti 17.30–18.15 Alkeisuimakoulu, Naiset")) throw Error("Jakomäki course dates changed");
  return review(normalize(page.content), normalize(anchor.text()) + " " + text);
}

export function helsinkiFilterDocument($, descriptor, section) {
  const place = venues.find(v => v.section === section.id);
  if (!place) return;
  const { url, h1 } = descriptor;
  const address = place.street + ", " + place.postcode + " Helsinki";
  if ($("html").attr("lang") !== "fi" || section.address !== address ||
      $("meta[http-equiv=refresh i],link[rel=canonical]").length) throw Error("Helsinki swimming hall identity changed");
  if (url === "https://palvelukartta.hel.fi/fi/unit/" + place.unit && place.mapProof) {
    $("script,style,noscript,template,nav,footer,[hidden],[inert],[aria-hidden=true i],s,strike,del").remove();
    $("[style]").filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test(node.attribs.style)).remove();
    const meta = code => {
      const field = $("head meta[property='og:" + code + "']");
      return field.length === 1 && field.attr("content");
    };
    const pool = $("main p").filter((_, node) => normalize($(node).text()).startsWith("Altaat:"));
    if (meta("url") !== url || meta("title") !== h1 || $("main").length !== 1 ||
        $("h1").length !== 1 || normalize($("h1").text()) !== "Palvelukartta" ||
        $("main h3").length !== 1 || normalize($("main h3").text()) !== h1 || pool.length !== 1 ||
        $("main p").filter((_, el) => normalize($(el).text()) === address).length !== 1) {
      throw Error("Helsinki service map venue changed");
    }
    return { ...review(normalize(pool.text())), expected: place.mapProof };
  }
  const data = helsinkiPageData($);
  if (url === courses && place.unit === "40838") {
    return { ...lessonPage(data, h1), expected: courseProof, validTo: "2027-04-20" };
  }
  const { venue, loading } = data.props.pageProps;
  if (url !== "https://liikunta.hel.fi/fi/paikat/tprek:" + place.unit || data.page !== "/venues/[venueId]" ||
      data.query.venueId !== "tprek:" + place.unit || loading !== false || venue?.__typename !== "Venue" ||
      venue.providerType !== "SELF_PRODUCED" || venue.dataSource !== place.source ||
      venue.id !== place.source + ":" + place.unit || venue.name !== h1 ||
      venue.addressLocality !== "Helsinki" || venue.postalCode !== place.postcode || venue.streetAddress !== place.street ||
      typeof venue.description !== "string" || !Array.isArray(venue.connections)) throw Error("Helsinki venue record changed");
  const pools = venue.connections.filter(c => c?.__typename === "VenueConnection" && c.sectionType === "OTHER_INFO" &&
    typeof c.name === "string" && c.name.startsWith("Altaat:"));
  if (pools.length !== 1) throw Error("Helsinki pool inventory changed");
  return { ...review(normalize(venue.description) + "\n" + normalize(pools[0].name)), expected: place.venueProof };
}

export function helsinkiFilterProof($, descriptor, section, checkedAt) {
  const document = helsinkiFilterDocument($, descriptor, section);
  if (document && (document.digest !== document.expected ||
      document.validTo && dateIn({ checkedAt }) > document.validTo)) {
    throw Error("Helsinki pool details or course edition need review");
  }
  return document;
}
