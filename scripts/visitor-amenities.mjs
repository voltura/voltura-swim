import { load } from "cheerio";
import { hogbyDaySpaService } from "./hogby-day-spa-services.mjs";
import { hotelSpaBrowserSource } from "./hotel-spa-browser-source.mjs";
import { retiredSpaCafePage } from "./swedish-spa-refreshment-scope.mjs";

const patterns = {
  divingTower: [/\b(?:(?:med|ett) hopptorn|(?:har|finns) (?:ett )?hopptorn|hopptornet är öppet|hopptorn finns på \d+|hoppbassäng med hopptorn på \d+|hopptorn om \d+ meter|hoppbassäng.{0,65}\d+-ans hopptorn|barnplask, hopptorn, svikter)\b/iu],
  cafe: [
    /^Kafeterian är öppen [\d.:–-]+ alla dagar då badet håller öppet\b/iu,
    /^Badhuscaféet på .+ är en social mötesplats\b/iu,
    /^I direkt anslutning till badet hittar du [\p{L}-]+ badcafé där vi serverar\b/iu,
    /\b(?:välkommen till [\p{L}-]+ cafeteria, vi har ett brett sortiment|möjlighet att köpa mat och dryck från vårt café)(?!\p{L})/iu,
    /besök vårt (?:helt )?egna caf[ée](?!\p{L})/iu,
    /^(?:café|kafé|cafeteria|caféet|kaféet|kafeterian)(?:\s*(?:&|och)\s*restaurang)?$/iu,
    /\b(?:finns (?:också |även )?|har )(?:(?:ett|en) )?(?:café|kafé|cafeteria)(?!\p{L})/iu,
    /\bdet finns ett trevligt café(?!\p{L})|^på [\p{L}-]+ finns [^.!?]{1,140}, (?:kafé|café) och bastu\b/iu,
    /(?:caféet|kaféet|kafeterian|i vårt café|i vårt kafé|i vår cafeteria) (?:har öppet|är öppet|serverar|erbjuder|kan du köpa|finns)/iu,
    /^(?:café|kafé|cafeteria)\s+[^.!?]{1,60}\s+(?:serverar|erbjuder|säljer|har öppet)\b/iu,
    /\bfinns\s+[\p{Lu}][\p{L}-]*(?:\s+[\p{Lu}][\p{L}-]*)?\s+(?:Café|Kafé)\b/u,
    /(?:handla|köpa|serveras)\s+[^.!?]{0,80}(?:i|på)\s+(?:vårt\s+)?(?:kaf[eé]|caf[eé]|cafeteria)\p{L}*/iu,
  ],
  accessible: [
    /^(?:friluftsbadet är tillgänglighetsanpassat med ramp|alla (?:bassänger|omklädningsrum) är tillgänglighetsanpassade|tillgänglighetsanpassade toaletter$)/iu,
    /\b(?:tillgänglighetsanpassad handikapptoalett|inomhuspool som är tillgänglighetsanpassad för personer med (?:olika )?funktionsnedsättningar)\b/iu,
    /\b(?:vi erbjuder (?:även )?en bassänglyft|här finns det bassänglyft|vi har en portabel lift som vi använder för att sänka ner dig i vattnet)\b/iu,
    /\b(?:tillgänglighetsanpassad trappa ner i vattnet|lyftplanet möjliggör att den rullstolsburne självständigt kan ta sig ner i bassängen)\b/iu,
    /^(?:toalett med plats för eldriven rullstol|alla omklädningsrum i anläggningen är tillgängliga med rullstol)\b/iu,
    /\b(?:toaletter|toalett)[^.!?]{0,40}varav en är rullstolsanpassad\b/iu,
    /^(?:entré och entréhall|entrén) (?:tillgänglig )?för rullstolsbur(?:en|na)\b/iu,
    /\b(?:anläggningen|simhallen|badet) är (?:väl )?anpassad för personer med (?:syn-,? )?(?:rörelse- och hörsel|rörelse|hörsel)nedsättning\b/iu,
    /\b(?:simhallen|badhuset|anläggningen|lokalerna) är (?:handikappanpassad\p{L}*|tillgänglighetsanpassad\p{L}*|anpassad\p{L}* för (?:dig|personer) med (?:funktions|rörelse)nedsättning\p{L}*)/iu,
    /(?:tillgänglig(?:hetsanpassad)?|rullstolsanpassad|handikappanpassad)\s+(?:entré\p{L}*|toalett|dusch|omklädningsrum|bassäng)|(?:entré\p{L}*|toalett|dusch|omklädningsrum|bassäng).{0,55}tillgänglig för rullstol/iu,
    /\b(?:finns|låna|med|har)\s+(?:(?:en|ett|mobil|portabel)\s+){0,3}(?:bassäng(?:lift|lyft)|bad(?:lift|lyft|rullstol\p{L}*)|duschstol\p{L}*|RWC)\b/iu,
    /(?:bassäng(?:lift|lyft)|bad(?:lift|lyft|rullstol\p{L}*)|duschstol\p{L}*|RWC)\s+(?:finns|kan lånas)|(?:ramp|lift|lyft)\s+[^.!?]{0,80}(?:ner|ned) (?:i|till) (?:vattnet|bassäng\p{L}*)/iu,
    /(?:ramp|entré|omklädningsrum)\s+[^.!?]{0,55}(?:anpassad för [^.!?]{0,50}rullstol|med plats för [^.!?]{0,25}rullstol)/iu,
    /(?:\bWC och |\bsamt )RWC\b|\b(?:med|har) (?:en |ett )?(?:rullstolsramp|handikapptoalett|tillgänglighetsanpassat omklädningsrum)\b/iu,
    /^(?:bassänglift|badlift|badrullstol(?:ar)?) av modell\b|\b(?:bassänglift|badlift) (?:av|från) (?:modell |typen )?Malmsten\b/iu,
    /\bhandikappanpassade (?:enskilda |separata )?omklädningsrum\b|\b(?:toaletter|omklädningsrum) anpassade för (?:personer med )?(?:rullstol|funktionsnedsättning)\p{L}*\b/iu,
    /\b(?:lyftplatta|mobil lift) (?:finns )?för (?:ned- och uppgång|upp- och nedstigning) i (?:bassäng\p{L}*|stora bassängen|vattnet)\b/iu,
  ],
  relaxArea: [/^(?:boka )?relaxavdelning(?:en)?$|\b(?:en|vår|med) relax(?:avdelning|område)\b|\bvår (?:avkopplande|fantastiska|fina|lyxiga) relaxavdelning\b|\brelaxavdelningen (?:har|är öppen)\b|\b(?:åldersgräns|åldersgränsen) för relaxavdelningen\b/iu],
};
const facilityOffers = {
  sauna: [
    /\b(?:här finns|vi har|det finns|tillgång till) (?:också |även )?(?:en |två |tre )?(?:torr|ång|vedeldad )?bastu(?:r)?\b/iu,
    /\bvi har också [^.!?]{1,180}, bastu och ett café(?!\p{L})/iu,
    /(?<!\p{L})(?:öppnar dusch och bastu klockan|i duschrummen finns bastu|hos oss kan du njuta av både våt- och torrbastu)\b/iu,
  ],
  hotTub: [
    /\b(?:här finns|vi har|det finns|tillgång till) (?:också |även )?(?:en )?(?:varm )?(?:bubbelpool|jacuzzi)\b/iu,
    /\bi relaxen har vi två bubbelpooler\b/iu,
  ],
  gym: [/\b(?:vi har ett (?:välutrustat )?gym|tillgång till (?:vårt |ett )(?:välutrustade? )?gym|gymmet på [^.!?]{1,60} är ett [^.!?]{0,30}gym utrustat med)\b/iu],
  classes: [
    /\b(?:har vattengympa i varmbassängen|priserna för gruppträningspass och vattengympa|vi erbjuder (?:även )?(?:vattengympa|vattengymnastik|gruppträning))\b(?![^.!?]*\bgenom den digitala träningslösningen\b)/iu,
    /\bhär kan du simma\b[^.!?]{1,140}, delta i vattengympa och gruppträning\b/iu,
    /\b(?:erbjuder vi även kvinnosim, vattengymnastik|har vi vattengympa i barnbassängen)\b/iu,
  ],
};
const relatedPageTitles = {
  accessible: /^(?:tillgänglighet|för dig (?:som har|med) (?:en )?funktionsnedsättning)|och tillgänglighet$/iu,
  cafe: /^(?:(?:café|kafé)(?:et)?|cafeterian?|mat (?:&|och) dryck)(?!\p{L})/iu,
  relaxArea: /^(?:boka )?relax(?:avdelning(?:en)?|område(?:t)?)?(?:$|\s+p[åa]|\s+(?:&|och)\s+spa)/iu,
};
const unavailable = /\b(?:ingen|inget|inga|saknar|utan(?! (?:alkohol|avgift|kostnad|extra (?:avgift|kostnad)|förbokning|bokning|också|även|dessutom)(?!\p{L}))|tillfälligt stäng[td]\p{L}*|permanent stäng[td]\p{L}*|stäng[td] tills vidare|finns inte(?! mindre än\b)|är inte tillgänglig|får inte)\b/iu;
const normalize = text => text.replace(/\s+/gu, " ").trim();
const countWords = { två: 2, tre: 3, fyra: 4, fem: 5 };
const spaTerms = {
  sauna: /(?<!\p{L})(?:(?:ång|torr|ört|salt|aroma(?:terapi)?|rök|infra|ved|el|mosaik|undervattens|utomhus|panorama|is|hav|IR-?)?bastu(?:n|r|rna|ar|arna|bad(?:et)?|landskap(?:et)?|värld(?:en)?|avdelning(?:en)?|hus(?:et)?)?|saunas?)(?!\p{L})/iu,
  hotTub: /(?<!\p{L})(?:bubbel(?:pool(?:er(?:na)?|en)?|bad(?:et)?)|(?:(?:inom|utom)hus)?jacuzzi(?:n|s|er(?:na)?|bad(?:et)?)?|hot[ -]?tubs?|whirlpools?|(?:hydro)?massage[ -]?(?:pool(?:er|en)?|bad(?:et)?)|badtunn(?:a|an|or|orna))(?!\p{L})/iu,
  gym: /(?<!\p{L})(?:gym(?:met)?|fitness(?:center|rum| centre))(?!\p{L})/iu,
  relaxArea: /(?<!\p{L})(?:relax[ -]?(?:avdelning(?:en|ar)?|område(?:t|n|na)?|rum(?:mets?|men)?|lounge(?:n)?|yt(?:a|an|or|orna)|del(?:en)?)|eldrelax(?:en)?|vil(?:o?rum(?:met)?|olounge(?:n)?)|relaxation areas?)(?!\p{L})/iu,
  classes: /(?<!\p{L})(?:gruppträning(?:en|spass)?|träningspass|vattengympa|vattengymnastik|group training)(?!\p{L})/iu,
};
const spaUnavailable = /^(?:(?:är|har|håller|finns|is|remains?)\s+)?(?:för närvarande |tillfälligt |permanent |för tillfället |temporarily |currently )?(?:avstäng[td]\p{L}*|stäng[td]\p{L}*|ur funktion|closed|unavailable|inte (?:öppen|tillgänglig|i drift)|not (?:open|available))(?!\p{L})/iu;
const spaPrivate = /(?<!\p{L})(?:endast|bara|enbart) (?:för )?(?:boende(?: gäster)?|hotellgäster)|(?:hotel guests|overnight guests) only|only (?:for |available to )?(?:hotel guests|overnight guests)|(?<!\p{L})(?:vår|våra|din|ditt|ert|eget|privata) (?:spa)?svit(?:er)?|(?:på|i) (?:ditt|eget|hotell)rummet|\b(?:in-room|your suite|our suite)\b/iu;
const spaContent = "h1,h2,h3,h4,h5,h6,p,li,dd,td,figcaption";

function spaAmenityOffers(html, name, { keys, evidence, unavailableEvidence, selector }) {
  const $ = load(html);
  $("script, style, template, noscript").remove();
  const main = $("main, [role='main']");
  const article = $("article:has(h1)").first();
  const region = selector ? $(selector).first() : main.length ? main : article.length ? article : $("body");
  const lines = [...new Set(region.filter(spaContent).add(region.find(spaContent + ",div")).toArray()
    .filter(node => !$(node).closest("header, footer, nav, aside, [role='navigation'], .or-sibling-pages").length)
    .filter(node => $(node).is(spaContent) || !$(node).closest("a").length &&
      !$(node).parents(spaContent).length && !$(node).find(spaContent + ",div").length)
    .map(node => {
      const element = $(node).clone();
      element.find("br").replaceWith(" | ");
      element.find("p, li, dd, td, div").before(" | ");
      return normalize(element.text());
    }).filter(Boolean))];
  if (!lines.length || /^(?:access denied|request blocked|just a moment|verify you are human)(?!\p{L})/iu.test(normalize($("title").text()))) {
    throw new Error("Missing readable spa amenity content");
  }
  const published = reviewedAmenityOffers(lines, name, { evidence, unavailableEvidence });
  const offers = {};
  for (const key of keys) {
    if (published[key]?.available === false) {
      offers[key] = published[key];
      continue;
    }
    const term = spaTerms[key];
    if (!term || evidence?.[key]) {
      if (published[key]) offers[key] = published[key];
      continue;
    }
    let confirmed = false;
    for (const line of lines) {
      for (const sentence of line.split(/(?<=[.!?])\s+|\s+\|\s+/u)) {
        const match = term.exec(sentence);
        if (!match || sentence.endsWith("?")) continue;
        const before = sentence.slice(0, match.index);
        const after = sentence.slice(match.index + match[0].length).trimStart();
        if (spaPrivate.test(sentence)) continue;
        if (spaUnavailable.test(after)) {
          if (key !== "sauna" || /^(?:bastu(?:n|r|rna)?|saunas?)$/iu.test(match[0])) offers[key] = { available: false };
        } else if (/(?<!\p{L})(?:saknar|ingen|inget|inga|no)\s+(?:(?:egen|eget|någon|[a-zåäö]+ och)\s+)?$/iu.test(before)) {
          offers[key] = { available: false };
        } else if (!unavailable.test(sentence) && !/\b(?:öppnar snart|kommer att öppna|coming soon|under uppbyggnad)\b/iu.test(sentence)) {
          confirmed = true;
        }
      }
    }
    if (!offers[key] && confirmed) offers[key] = { available: true };
  }
  return offers;
}

export async function refreshSpaAmenities(section, prior, venue, fetchOfficial, trySource, checkedAt) {
  const reports = await Promise.all(venue.spaAmenityPages.map(async page => ({
    ...page,
    offers: await trySource(venue.name + " amenities " + page.url, async () => {
      const html = await fetchOfficial(page.url);
      if (page.hogbyService) {
        const { description } = hogbyDaySpaService(html, page.hogbyService);
        const lines = description.split(/\n/u).map(normalize).filter(Boolean);
        return reviewedAmenityOffers(lines, venue.name, page);
      }
      const rendered = hotelSpaBrowserSource(page.url, html);
      return spaAmenityOffers(rendered ? await rendered : html, venue.name, page);
    }),
  })));
  const amenities = { ...section.amenities };
  for (const key of new Set(reports.flatMap(report => report.keys))) {
    const current = amenities[key];
    const old = prior?.amenities[key];
    // This exact private-rental offer is only a food/drink order, not a
    // publicly operating café. Preserve its separate visitor guidance and
    // lounge offer, and never let this legacy café rule win over independent
    // evidence. Retire only the affirmative result owned by that exact rule.
    const duvaFood = key === "cafe" && venue.id === "duva-pool-motion" &&
      venue.name === "Duva Pool & Motion" && venue.operator === "Duva Pool & Motion" &&
      venue.municipalityCode === "0580" && section.id === venue.id && section.name === venue.name &&
      section.address === "Snickaregatan 34 B" && section.website === "https://duvapool.se/familjesim/" &&
      reports.find(report => report.url === "https://duvapool.se/uthyrning/" &&
        report.selector === '.et_pb_text_inner:has(>h2:contains("Boka privat spa"))' &&
        report.evidence?.cafe === "^Möjlighet att beställa något enklare att äta och något gott i glasen$" &&
        report.keys.includes("cafe"));
    const retiredRefreshment = key === "cafe" && reports.find(report => retiredSpaCafePage(section, venue, report));
    const sources = reports.filter(report => report.keys.includes(key) && report !== duvaFood && report !== retiredRefreshment);
    if (retiredRefreshment) {
      const owned = value => value?.available === true && value.source?.url === retiredRefreshment.url;
      const independent = value => typeof value?.available === "boolean" && value.source?.url && value.source.url !== retiredRefreshment.url && Number.isFinite(Date.parse(value.source.checkedAt));
      if (owned(current)) amenities[key] = independent(old) ? old : { available: null };
      else if (current?.available == null && independent(old)) amenities[key] = old;
    }
    if (duvaFood) {
      const owned = value => value?.available === true && value.source?.url === duvaFood.url;
      if (owned(current)) {
        if (typeof old?.available === "boolean" && old.source?.url && !owned(old)) amenities[key] = old;
        else delete amenities[key];
      } else if (current?.available == null && typeof old?.available === "boolean" && old.source?.url && !owned(old)) {
        amenities[key] = old;
      }
    }
    if (!sources.length) continue;
    const oldSource = old?.source && sources.find(report => report.url === old.source.url);
    const confirmed = sources.find(report => report.offers?.[key]?.available === false)
      ?? sources.find(report => report.offers?.[key]?.available === true);
    if (confirmed) {
      const offer = confirmed.offers[key];
      if ((duvaFood ? amenities[key] : current)?.count && !oldSource && offer.available && offer.count === undefined) continue;
      amenities[key] = { ...offer, source: { url: confirmed.url, checkedAt } };
    } else if (oldSource && oldSource.offers === undefined) {
      amenities[key] = old;
    } else if (oldSource && (current?.source?.url === oldSource.url ||
      !current?.source && section.sources.facts.checkedAt !== checkedAt && !venue.amenities?.includes(key))) {
      if (venue.amenities?.includes(key)) amenities[key] = { available: true };
      else if (key in facilityOffers) amenities[key] = { available: null };
      else delete amenities[key];
    }
  }
  return amenities;
}

export function visitorAmenities(entries) {
  const available = entries.filter(entry => typeof entry === "string" && !unavailable.test(entry)).map(normalize);
  return Object.fromEntries(Object.entries(patterns).flatMap(([key, expressions]) =>
    available.some(entry => expressions.some(pattern => pattern.test(entry))) ? [[key, { available: true }]] : []));
}

export function publishedFacilityOffers(entries) {
  return Object.fromEntries(Object.entries(facilityOffers).filter(([, expressions]) =>
    entries.some(line => !unavailable.test(line) && expressions.some(pattern => pattern.test(line))))
    .map(([key]) => [key, { available: true }]));
}

export function reviewedAmenityOffers(entries, facilityName, { evidence = {}, unavailableEvidence = {} } = {}) {
  const offers = { ...visitorAmenities(entries), ...publishedFacilityOffers(entries) };
  for (const [key, expression] of Object.entries(evidence)) {
    const pattern = new RegExp(expression, "iu");
    const matches = entries.filter(line => !unavailable.test(line)).map(line => pattern.exec(line)).filter(Boolean);
    if (!matches.length) continue;
    const counts = [...new Set(matches.map(match => {
      const count = match.groups?.count?.toLowerCase();
      return countWords[count] ?? Number(count);
    }).filter(count => Number.isSafeInteger(count) && count > 0))];
    offers[key] = { available: true, ...(counts.length === 1 && { count: counts[0] }) };
  }
  for (const [key, expression] of Object.entries(unavailableEvidence)) {
    const pattern = new RegExp(expression, "iu");
    if (entries.some(line => pattern.test(line))) offers[key] = { available: false };
  }
  const venue = facilityName.toLocaleLowerCase("sv");
  if (entries.some(line => {
    const match = line.match(/^Det finns inget (?:café|kafé) på ([^.,!]+)[.,!]?/iu);
    return match?.[1].trim().toLocaleLowerCase("sv") === venue;
  })) offers.cafe = { available: false };
  if (entries.some(line => /^(?:tyvärr har|har) vi inte möjlighet att erbjuda babysim(?:skola)?(?!\p{L})/iu.test(line))) {
    offers.babysim = { available: false };
  }
  if (entries.some(line => /^bubbelpoolen är avstängd tills\s*vidare\b/iu.test(line))) offers.hotTub = { available: false };
  return offers;
}

// Municipal directories often publish several pools under sibling headings on one page.
// Follow the document outline even when the CMS puts the next heading in a different wrapper.
export function facilityPageText($, name) {
  const region = $("main").length ? $("main") : $("article").length ? $("article") : $("body");
  const title = normalize(name).toLocaleLowerCase("sv");
  let level = 0;
  const lines = [];
  for (const node of region.find("h1,h2,h3,h4,h5,h6,p,li,dd,td")) {
    if ($(node).closest("nav,aside,footer,header,[role='navigation'],.or-sibling-pages").length) continue;
    const element = $(node);
    const content = element.find("br").length ? element.clone() : element;
    if (content !== element) content.find("br").replaceWith(" ");
    const text = normalize(content.text());
    const depth = /^h[1-6]$/u.test(node.name) ? Number(node.name[1]) : 0;
    if (depth) {
      if (level && depth <= level) level = 0;
      const heading = text.toLocaleLowerCase("sv");
      if (heading === title || heading.startsWith(title + ",") || heading.startsWith(title + " i ")) level = depth;
    }
    const namedDescription = node.name === "p" && text.toLocaleLowerCase("sv").startsWith(title + "s bassäng ");
    if ((level || namedDescription) && text && !$(node).find("h1,h2,h3,h4,h5,h6").length) lines.push(text);
  }
  return lines;
}

export function visitorInfoLines($) {
  const region = $("main").length ? $("main") : $("article").first().length ? $("article").first() : $("body");
  return region.find("p, li, dd, td, h1, h2, h3, h4").toArray()
    .filter(node => !$(node).closest("header, footer, nav, aside, [role='navigation'], .or-sibling-pages").length)
    .map(node => normalize($(node).text()));
}

export async function addLinkedVisitorAmenities(section, html, url, previous, fetchOfficial, trySource, {
  officialLinks = [], ignoredLinks = [], skipAccessible = false,
} = {}) {
  const missing = Object.entries(relatedPageTitles).filter(([key]) => !section.amenities[key] && !(skipAccessible && key === "accessible"));
  if (!missing.length || !html) return;
  const $ = load(html);
  const source = new URL(url);
  const linkScope = source.hostname === "www.medley.se" ? "a[href]"
    : "main a[href], article a[href], .af-pageList a[href]";
  const links = [...officialLinks, ...(section.visit?.links ?? []), ...$(linkScope).toArray().map(node => {
    const heading = $(node).find("h2, h3, h4").first();
    return { title: normalize(heading.length ? heading.text() : $(node).text()), url: $(node).attr("href") };
  })];
  const checked = new Set();
  for (const [key, titlePattern] of missing) {
    if (section.amenities[key]) continue;
    const link = links.find(entry => {
      if (!titlePattern.test(entry.title) || typeof entry.url !== "string" || !URL.canParse(entry.url, source)) return false;
      const target = new URL(entry.url, source);
      return target.protocol === "https:" && target.hostname === source.hostname && !target.port &&
        !target.username && !target.password && target.pathname !== source.pathname &&
        !/redog.relse|deklaration|\.pdf$/iu.test(target.pathname) && !checked.has(target.href) &&
        !ignoredLinks.includes(target.href) &&
        (source.hostname !== "www.medley.se" || target.pathname.startsWith("/" + source.pathname.split("/")[1] + "/"));
    });
    if (!link) continue;
    const target = new URL(link.url, source).href;
    checked.add(target);
    const evidence = await trySource(target, () => fetchOfficial(target));
    const confirmed = evidence ? visitorAmenities(visitorInfoLines(load(evidence))) :
      previous?.visit?.links.some(item => item.url === target) && previous.amenities;
    const additions = Object.entries(confirmed || {}).filter(([name, value]) => name in patterns && !section.amenities[name] &&
      !(skipAccessible && name === "accessible") && value.available === true &&
      (evidence || !value.source || value.source.url.split("#")[0] === target.split("#")[0]));
    if (!additions.length) continue;
    Object.assign(section.amenities, Object.fromEntries(additions));
    const visit = section.visit ?? { notes: [], links: [] };
    if (!visit.links.some(item => item.url === target)) section.visit = {
      ...visit, links: [...visit.links, { title: link.title, url: target }],
    };
  }
}
