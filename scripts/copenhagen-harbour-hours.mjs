import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";

const base = "https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/";
const descriptors = [
  ["dk-fisketorvet", "fisketorvet", "Havnebadet Fisketorvet", "Kalvebod Brygge 55"],
  ["dk-islands-brygge", "islands-brygge", "Havnebadet Islands Brygge", "Islands Brygge 14"],
  ["dk-sluseholmen", "sluseholmen", "Havnebadet Sluseholmen", "Ben Websters Vej 69"],
];
const text = value => value.replace(/\s+/gu, " ").trim();
const notes = [
  "Livredderbemanding 1. juni til 31. august kl. 10–18.",
  "Kontrollér badevandsvarsling, vejrforhold og eventuelle lukninger før badning.",
];
const week = () => Array.from({length: 7}, () => [{start: 360, end: 1320}]);
const label = "Havnebadets åbningstid";

function matchesPrevious(section, url) {
  if (section.exceptions.length || section.holidays.length || section.sources.specialHours || section.closure) return false;
  const previous = section.sources.hours;
  if (previous?.url !== url) return false;
  if (!previous.checkedAt) return section.hours.length === 0;
  if (section.hours.length !== 1) return false;
  const group = section.hours[0];
  return group.kind === "swim" && group.label === label && group.facilityOnly === true &&
    group.source?.url === url && !group.validFrom && !group.validTo &&
    same(group.week, week()) && same(group.notes, notes);
}

export const copenhagenHarbourPools = descriptors.map(([id, slug, name, address]) => {
  const url = base + slug;
  return {
    id, url,
    matches(facility, section) {
      return facility.id === id && facility.name === name && facility.municipalityCode === "101" &&
        facility.operator === "Københavns Kommune" && facility.sections.length === 1 &&
        section.id === id && section.name === name && section.website === url &&
        section.environment === "outdoor" && section.outdoorStatusRequired === true &&
        section.address?.startsWith(address + ",") && !section.nonPublicAccess && !section.reservationOnly &&
        !facility.upcoming && matchesPrevious(section, url);
    },
    parse(html, source, key) {
      const $ = load(html);
      if (key !== id || source.url !== url || $("link[rel=canonical]").length !== 1 ||
        $("link[rel=canonical]").attr("href") !== url || text($("title").text()) !== name + " | SvømKBH" ||
        $("meta[http-equiv=refresh i]").length) throw Error("Copenhagen harbour bath identity needs review");
      $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
      $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
      const main = $("main");
      const hours = main.find("p").filter((_, node) => /^Åbningstid: kl\. 06 til 22 alle dage, hele året\.\s*Livredderbemanding: 1\. juni til 31\. august, kl\. 10-18\.$/u.test(text($(node).text())));
      const tables = main.find("table").filter((_, node) => text($(node).find("tr").first().text()) === "Åbningstider");
      const rows = tables.find("tr");
      const cells = rows.eq(1).find("td,th").map((_, cell) => text($(cell).text())).get();
      if (main.length !== 1 || main.find("h1").length !== 1 || text(main.find("h1").text()) !== name ||
        !text(main.text()).includes(address) || hours.length !== 1 || tables.length !== 1 || rows.length !== 2 ||
        !same(cells, ["Mandag - Søndag", "06:00 - 22:00"]) ||
        main.find("h2").filter((_, node) => text($(node).text()) === "Badevandsvarsling").length !== 1) {
        throw Error("Copenhagen harbour opening programme or advisories changed");
      }
      // Nominal facility access only; no bathing water status is confirmed.
      // outdoorStatusRequired still blocks current open status without independent live evidence.
      return { hours: [{ label, kind: "swim", facilityOnly: true, week: week(), source, notes: [...notes] }], exceptions: [] };
    },
  };
});
