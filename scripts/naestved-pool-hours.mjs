import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const root = "https://www.naestvedsvoemmehal.dk";
export const naestvedId = "dk-naestved-svoemmehal";
export const naestvedUrl = root + "/planlaeg-dit-besoeg";
export const naestvedRulesUrl = root + "/spoergsmaal-og-svar";
export const fetchNaestvedRules = ({fetchImpl}) => fetchNordicSource(naestvedRulesUrl, {fetchImpl});
const from = "2026-12-10";
const until = "2027-01-31";
const normalOpen = ["06:00","06:00","06:00","06:00","06:00","08:00","08:00"];
const normalClose = ["21:00","21:00","21:00","21:00","17:00","16:00","16:00"];
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const normalize = text => text.replace(/\s+/gu, " ").trim();
const minutes = text => {
  const [h,m] = text.split(":").map(Number);
  return h * 60 + m;
};

function matchesHours(html) {
  const $ = load(html);
  const table = $("main .js-table-hours");
  const rows = table.find("tbody > tr").toArray();
  return table.length === 1 && normalize(table.parent().find("h2").first().text()) === "Normal åbningstid / Skoleferier" &&
    rows.length === 7 && rows.every((row, i) => {
      const expected = {".day":days[i], ".open":normalOpen[i], ".close":normalClose[i],
        ".openTwo":i < 5 ? "07:00" : "08:00", ".closeTwo":i < 5 ? "18:00" : "16:00"};
      return Object.entries(expected).every(([selector, value]) => {
        const node = $(row).find(selector);
        return node.length === 1 && normalize(node.text()) === value;
      });
    });
}

export function parseNaestvedPool(html, source, id, rulesHtml) {
  const date = new Intl.DateTimeFormat("en-CA", {timeZone:"Europe/Copenhagen"}).format(new Date(source.checkedAt));
  if (id !== naestvedId || source.url !== naestvedUrl || date < from || date > until) throw new Error("Næstved timetable edition needs review");
  if (!matchesHours(html) || !matchesHours(rulesHtml)) throw new Error("Næstved operator timetables changed or disagree");
  const $ = load(rulesHtml);
  const includesOnce = (selector, phrase) => $(selector).filter((_,e) => normalize($(e).text()).includes(phrase)).length === 1;
  if (!includesOnce("main li", "Bassiner lukker 30 minutter før, og billetsalg lukker 60 minutter før annonceret lukketid.") ||
      !includesOnce("main p", "Det betyder, at du skal have købt din billet og være gået ind senest én time før vi lukker.") ||
      !includesOnce("main p", "Plaskelandet er altid åbent for offentlige gæster.")) {
    throw new Error("Næstved public pool or admission rule changed");
  }
  const week = offset => normalOpen.map((start, i) => [{start:minutes(start),end:minutes(normalClose[i])-offset}]);
  return {
    hours: [
      {label:"Offentlig svømning i Plaskelandet", kind:"swim", poolName:"Plaskelandet", week:week(30),
        validFrom:from, validTo:until, notes:[], source},
      {label:"Seneste billetkøb og adgang",kind:"entry",week:week(60),validFrom:from,validTo:until,
        notes:[],source:{...source,url:naestvedRulesUrl}},
    ],
    // The municipal school calendar bounds the uncertainty, not the hall's openings.
    // No dated hall notice confirms school-holiday hours or statutory closures.
    exceptions: ["swim","entry"].map(kind => ({from:"2026-12-19",to:"2027-01-03",kind,unconfirmed:true})),
  };
}
