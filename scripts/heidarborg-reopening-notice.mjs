// A later, dated municipal notice explicitly supersedes the general winter
// timetable, until an actual public reopening announcement is reviewed.
export const heidarborgNotice = Object.freeze({
  id: "is-heidarborg",
  url: "https://www.hvalfjardarsveit.is/is/stjornsysla/hvalfjardarsveit/frettir/heidarborg-opnun-ithrottamannvirkja-fram-undan",
  checkedAt: "2026-12-31T11:12:21.408Z",
});
export const heidarborgStatus = () => ({ url: heidarborgNotice.url, checkedAt: heidarborgNotice.checkedAt });
export const heidarborgClosure = () => ({
  url: heidarborgNotice.url, from: "2026-12-30", ongoing: true,
  text: "Heiðarborg er enn lokuð almenningi. Stefnt er að opnun sundlaugar og líkamsræktar þegar líður á janúar 2027; dagsetning er óstaðfest. Heitu pottarnir opna síðar.",
  unavailableAmenities: ["gym", "hotTub"],
});
const oldHoursUrl = "https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-heidarborg";
export const isHeidarborgNoticeDestination = (facility, section) =>
  facility.id === heidarborgNotice.id && facility.name === "Heiðarborg" && facility.operator === "" &&
  facility.municipalityCode === "3511" && facility.sections.length === 1 && section.id === facility.id &&
  section.name === "Heiðarborg" && section.address === "Skólastíg, 301 Akranesi (dreifbýli)" &&
  section.website === "https://laug.is/laug/heidarborg" && section.environment === "indoor";
export const heidarborgNoticeActive = (facility, section, checkedAt) =>
  isHeidarborgNoticeDestination(facility, section) && Date.parse(checkedAt) >= Date.parse(heidarborgNotice.checkedAt) &&
  !(Date.parse(section.sources?.status?.checkedAt) > Date.parse(heidarborgNotice.checkedAt));
const retiredNotes = new Set([
  "Winter only for the public; indoor pool, gym (líkamsræktarsalur) and sports hall.",
  "Sports hall available for hire (e.g. children's birthdays).",
  "Hot tub and gym were closed for works from 11 May 2026 (pool stayed open); current hot-tub status not confirmed on the main page — check before visiting.",
  "Sveitarstjórn samþykkti gjaldfrjálsan aðgang til áramóta. Gjaldskrá sem sýnir 900 kr. stakan fullorðinsmiða á að taka gildi 2. janúar 2027. Í september var tilkynnt að boðaðri vígsluhátíð hefði verið frestað.",
]);
const notice = "Samkvæmt tilkynningu sveitarfélagsins 30. desember 2026 hefst íþróttakennsla grunnskólans 5. janúar. Almenn opnun sundlaugar og líkamsræktar er fyrirhuguð síðar í janúar; nákvæm dagsetning og opnunartími verða auglýst sérstaklega. Heitu pottarnir opna síðar. Gildistaka nýrrar gjaldskrár 2. janúar staðfestir ekki opnun.";
export function applyHeidarborgNotice(market, facility, section, checkedAt) {
  if (market !== "is" || !heidarborgNoticeActive(facility, section, checkedAt)) return false;
  let changed = false;
  if (JSON.stringify(section.closure) !== JSON.stringify(heidarborgClosure()) ||
      JSON.stringify(section.sources.status) !== JSON.stringify(heidarborgStatus())) {
    section.closure = heidarborgClosure();
    section.sources = {...section.sources,status:heidarborgStatus()};
    changed = true;
  }
  const hours = section.hours.filter(group => group.source.url !== oldHoursUrl);
  if (hours.length !== section.hours.length) {
    section.hours = hours;
    changed = true;
  }
  if (section.visit) {
    const notes = [...new Set([...(section.visit.notes ?? []).filter(n => !retiredNotes.has(n)), notice])];
    const links = (section.visit.links ?? []).some(l=>l.url===heidarborgNotice.url) ? section.visit.links :
      [...(section.visit.links ?? []),{title:"Tilkynning um opnun Heiðarborgar 30. desember 2026",url:heidarborgNotice.url}];
    if (JSON.stringify(notes)!==JSON.stringify(section.visit.notes) || links!==section.visit.links) {
      section.visit = {...section.visit,notes,links};
      changed = true;
    }
  }
  return changed;
}
