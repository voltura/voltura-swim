import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const base = "https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/";
const dates = { validFrom: "2026-12-07", validTo: "2026-12-20" };
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const norm = value => value.replace(/\s+/gu, " ").trim();
const weekend = [[600,960],[600,960]];
const editions = [
  {
    id: "dk-asnaes-svoemmehal", path: "asnaes/", name: "Asnæs Svømmehal", heading: "Asnæs Svømmehal",
    title: "Asnæs Svømmehal - Odsherred Kommune", address: "Teglværkskrogen 4, 4550 Asnæs",
    location: [55.8139425,11.5017843], pools: [["25 m bassin","lap",25]],
    digest: "c8ea1e1768ae16e3e14baf7190dbcae32ca7bb929eaf1331cd6b662e621c6538",
    publicHours: [null,[900,1140],null,[900,1200],null,...weekend], approximateExit: true,
  },
  {
    id: "dk-nykoebing-sjaelland-svoemmehal", path: "nykoebing-sj/", name: "Nykøbing Sjælland Svømmehal",
    heading: "Nykøbing Sj Svømmehal", title: "Nykøbing Sjælland svømmehal - Odsherred Kommune",
    address: "A Ladingsvej 1B, 4500 Nykøbing Sj", location: [55.9258778,11.6624004],
    pools: [["25 m bassin","lap",25],["Varmtvandsbassin","leisure",undefined]],
    digest: "f3a22cb719a2faaad24f9ef8c85385ade186d664ece6da21ab6b23d779b9d290",
    publicHours: [...Array.from({ length: 5 }, () => [900,1200]),...weekend],
  },
];

function programmes(edition, source, legacy = false) {
  const { publicHours, approximateExit } = edition;
  const group = (kind, label, lead, notes) => ({
    kind, label, source, ...dates, notes,
    ...(!legacy && kind === "swim" && { facilityOnly: true }),
    week: publicHours.map(slot => slot === null ? [] :
      kind === "swim" && approximateExit && !legacy ? null : [{ start: slot[0], end: slot[1] - lead }]),
  });
  return [
    group("swim", "Offentlig svømning", 30, legacy ? [] : [
      ...(approximateExit ? [
        "Offentlig badning: tirsdag kl. 15–19, torsdag kl. 15–20, lørdag og søndag kl. 10–16. Gæster kaldes op af vandet ca. 30 minutter før lukketid; et præcist tidspunkt er ikke oplyst.",
      ] : [
        "Svømmehallen lukker kl. 20 på hverdage og kl. 16 lørdag og søndag. Gæster skal være oppe af vandet 30 minutter før.",
      ]),
      "Morgensvømning er et særskilt tilbud for selvstændige svømmere og er ikke med i de offentlige badetider her.",
    ]),
    group("entry", "Sidste indgang", 60, legacy ? [] : [
      "Ved offentlig badning er sidste indgang én time før svømmehallens lukketid. Reglen er ikke bekræftet for morgensvømning.",
    ]),
  ];
}

function verifyIncoming(edition, url, { facility, section, source }) {
  const old = section?.sources?.hours;
  const stamp = Date.parse(source.checkedAt), prior = Date.parse(old?.checkedAt);
  if (!Number.isFinite(stamp) || !Number.isFinite(prior) || prior > stamp || source.url !== url ||
      localDay.format(stamp) < dates.validFrom || localDay.format(stamp) > dates.validTo ||
      facility?.id !== edition.id || facility.name !== edition.name || facility.municipality !== "Odsherred" ||
      facility.municipalityCode !== "306" || facility.operator !== "Odsherred Kommune" ||
      facility.directory !== "https://svomning.dk/haller/" || facility.hotel || facility.upcoming ||
      facility.sections?.length !== 1 || facility.sections[0] !== section || section.id !== edition.id ||
      section.name !== edition.name || section.website !== url || section.address !== edition.address ||
      section.environment !== "indoor" || !isDeepStrictEqual(section.location, edition.location) ||
      section.memberSwimming || section.reservationOnly || section.statusRequired || section.outdoorStatusRequired ||
      section.closure || section.exceptions?.length !== 0 || section.holidays?.length !== 0 ||
      section.sources.hoursSupplement || section.sources.specialHours || old.url !== url ||
      !isDeepStrictEqual(section.pools?.map(p => [p.name,p.kind,p.length]), edition.pools) ||
      section.pools.some(p => p.restricted || p.swimLength !== undefined || (p.quantity !== undefined && p.quantity !== 1)) ||
      ![false,true].some(legacy => isDeepStrictEqual(section.hours, programmes(edition, old, legacy)))) {
    throw Error("Odsherred catalogue scope, prior programme or reviewed dates changed");
  }
}

function verifyHtml(edition, url, html) {
  const $ = load(html);
  const canonical = $("head link[rel~=canonical i]"), og = $('head meta[property="og:url" i]');
  const h1 = $("main h1");
  if ($("head title").length !== 1 || norm($("head title").text()) !== edition.title || $("main").length !== 1 ||
      $("h1").length !== 1 || norm(h1.text()) !== edition.heading || canonical.length !== 1 ||
      canonical.attr("href") !== url || og.length !== 1 || og.attr("content") !== url ||
      $("head base, head meta[http-equiv=refresh i]").length) throw Error("Odsherred exact municipal page identity changed");
  // The reviewed full visible edition includes both responsive public tables,
  // the separate morning programme and notices inside or outside the timetable.
  $("script,style,template").remove();
  $("br").replaceWith(" ");
  const fields = ["src","srcset","data-src","data-srcset","data","poster","alt"];
  const media = $("body img,body source,body object,body iframe,body video,body embed").toArray().map(node =>
    [node.name,...fields.map(key => node.attribs[key] ?? "")]);
  const links = $("main a[href],body [role=alert] a[href]").toArray().map(node => node.attribs.href);
  const digest = createHash("sha256").update(JSON.stringify([norm($("body").text()),media,links])).digest("hex");
  if (digest !== edition.digest) throw Error("Odsherred timetable or competing visible content changed");
}

export const odsherredPools = editions.map(edition => {
  const { id, path } = edition, url = base + path;
  return { id, url, async collect(context) {
    verifyIncoming(edition, url, context);
    const response = await fetchSourceResponse(url, { signal: AbortSignal.timeout(9000), headers: { accept: "text/html" } },
      (destination, options) => {
        if (destination.href !== url) throw Error("Odsherred municipal timetable redirected");
        return context.fetchImpl(destination.href, options);
      });
    if (response.url !== url || response.status !== 200 || !/^text\/html\b/iu.test(response.headers.get("content-type") ?? "")) {
      await response.body?.cancel();
      throw Error("Odsherred exact municipal timetable unavailable");
    }
    verifyHtml(edition, url, await readSourceResponse(response, "text"));
    return { hours: programmes(edition, context.source), exceptions: [] };
  } };
});

// Only the specific previously reviewed December experiment may be replaced
// by the new municipal edition, not arbitrary independently edited hours.
export function previousOdsherredHours(section) {
  const edition=editions.find(e=>e.id===section.id);
  if(!edition||section.exceptions.length||section.sources.hours.url!==base+edition.path||!section.sources.hours.checkedAt)return false;
  return [false,true].some(legacy=>isDeepStrictEqual(section.hours,programmes(edition,section.sources.hours,legacy)));
}
