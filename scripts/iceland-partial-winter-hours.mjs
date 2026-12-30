import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { checkEdition, EDITION_START, EDITION_END, interval, normalized, regularHours, unconfirmedExceptions } from "./iceland-pool-hours-shared.mjs";

function verify(html, url, title, proof) {
  const $ = load(assertVisibleIcelandHoursDocument(html));
  $("script,style,noscript,svg,template,nav,header,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => !isVisibleIcelandEvidence($, node)).remove();
  const identity = $('meta[property="og:url"]');
  $("p,li,br,h1,div,span,strong,td,tr").each((_, node) => { $(node).before(" ").after(" "); });
  const body = normalized($("body").text());
  // "viðhalda unglegum ljóma" describes a facial treatment, not a maintenance closure.
  const rest = body.replace(proof, "").replace("viðhalda unglegum ljóma.", "");
  if (identity.length !== 1 || identity.attr("content") !== url || normalized($("title").text()) !== title ||
    rest === body || /\d{1,2}:\d\d|lokað|lokuð|lokun|viðhald|breyttir|closed|maintenance|christmas|holiday|jól|áramót/iu.test(rest)) {
    throw Error("Iceland winter opening hours or identity changed: " + url);
  }
}

const gvendarlaug = {
  slug: "gvendarlaug", municipality: "4902", name: "Gvendarlaug í Bjarnarfirði", environment: "outdoor",
  url: "https://laugarholl.is/is/sundlaug",
  extraUrl: "https://www.laugarholl.is/swimming-pool",
  title: "Sundlaug — Laugarhóll", extraTitle: "Swimming pool — Laugarholl",
  proof: "Laugin og pottarnir við hana eru opin alla daga frá 08:00 til 22:00.",
  extraProof: "The pool and accompanying natural hot tubs are open every day from 08:00 to 22:00, except on Tuesdays which is when the cleaning of the swimming pool takes place from 8:00-19:00. Guest can still enter the natural hot-spring during the swimming-pool cleaning.",
  groups(source) {
    // The operator's natural-pools page gives a different Tuesday cleaning window.
    const week = Array.from({length:7}, (_, day) => day === 1 ? null : [interval("08-22")]);
    const pool = regularHours("25 m laug", "swim", week, EDITION_START, EDITION_END, source);
    return [{ ...pool, poolLength: 25, poolKind: "lap" }];
  },
};

const askja = {
  slug: "natura-spa", municipality: "0000", name: "Natura Spa", environment: "indoor",
  website: "https://www.icelandhotelcollectionbyberjaya.com/is/hotel/reykjavik/icelandair-hotel-reykjavik-natura/natura-spa",
  url: "https://www.reykjavikspa.is/is/reykjavik-spa-askja/",
  extraUrl: "https://www.reykjavikspa.is/reykjavik-spa-askja/",
  title: "Reykjavik Spa Askja - Reykjavík Spa", extraTitle: "Reykjavik Spa Askja - Reykjavík Spa",
  proof: "Opnunartími Virkir dagar & föstudagar 11:00–19:00* Fimmturdagar 11:00–20:00* Laugardagar 10:00–18:00* Sunnudagar 10:00–17:00* *Ath. síðasti aðgangur að laugarsvæði er 30 mínútum fyrir lokun. Opnunartímar yfir hátíðirnar 24. desember: 8:30–12:30 26. desember: 10:00 - 16:30 31. desember: 8:30–13:00 Lokað 25. desember og 1. janúar",
  extraProof: "Opening hours Mondays - Wednesdays & Fridays 11:00–19:00* Thurdays 11:00-20:00* Saturdays 10:00–18:00* Sundays 10:00–17:00* *Last admission to the spa area is 30 minutes before closing. Holiday opening hours December 24th: 8:30 am - 12:30 pm December 26th: 10 am - 4:30 pm December 31st: 8:30 am - 1:00 pm December 25th and January 1st: Closed",
  groups(source) {
    // The booking directory disagrees on weekend closes and the holiday block lacks a year.
    const week = Array.from({length:7}, (_, day) => day >= 5 ? null : [interval(day === 3 ? "11-20" : "11-19")]);
    const gates = week.map(day => day && [{start:day[0].start, end:day[0].end - 30}]);
    return [{...regularHours("Reykjavík Spa Askja", "swim", week, EDITION_START, EDITION_END, source), facilityOnly:true},
      regularHours("Síðasti aðgangur", "entry", gates, EDITION_START, EDITION_END, source)];
  },
};

export const partialWinterPools = [gvendarlaug,askja].map(venue => ({
  slug:venue.slug, url:venue.url, extraUrl:venue.extraUrl,
  destination(facility, section) {
    return facility.id === "is-" + venue.slug && section.id === facility.id && facility.sections.length === 1 &&
      facility.municipalityCode === venue.municipality && section.name === venue.name && section.environment === venue.environment &&
      section.website === (venue.website ?? venue.url) && [venue.url,venue.website ?? venue.url].includes(section.sources.hours.url) &&
      (venue !== gvendarlaug || section.pools.some(pool => pool.kind === "lap" && pool.length === 25));
  },
  owns(section, source, parsed) {
    return !section.hours.length || section.hours.length === parsed.hours.length &&
      section.hours.every((group,i) => group.source?.url === venue.url &&
        group.kind === parsed.hours[i].kind && group.label === parsed.hours[i].label);
  },
  parse(html, source, slug, extra) {
    checkEdition(source);
    if (!extra || source.url !== venue.url || slug !== venue.slug) throw Error("Missing winter source for " + venue.slug);
    verify(html, venue.url, venue.title, venue.proof);
    verify(extra, venue.extraUrl, venue.extraTitle, venue.extraProof);
    return {hours:venue.groups(source),exceptions:unconfirmedExceptions().map(({from,to}) => ({from,to,unconfirmed:true})),
      specialHours:{url:venue.extraUrl,checkedAt:source.checkedAt}};
  },
}));
