import { isDeepStrictEqual } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id = "no-moa-svommehall", website = "https://moasvommehall.no/";
const url = website + "apningstider/";
const from = "2026-12-23", through = "2027-01-31";
const destination = ["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false];
const dates = ["2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"];
const morningNote = "Morgenbad – siste frist i bassenget ikke oppgitt";

function programme(source) {
  // The operator explicitly says open seven days, gives the weekday and
  // weekend entrance/water cutoffs, and labels the three closed table rows
  // as Christmas dates. Those rows are NOT ordinary weekly closures.
  const swim = Array.from({length:7},(_,i)=>i < 5 ? [{start:660,end:1170}] : [{start:600,end:870}]);
  swim[1].unshift({start:420,end:480,note:morningNote});
  const entry = Array.from({length:7},(_,i)=>i < 5 ? [{start:660,end:1140}] : [{start:600,end:840}]);
  const group = (kind,label,week) => ({kind,label,week,validFrom:from,validTo:through,notes:[],source});
  return { hours: [{...group("swim","Publikumsbading",swim),facilityOnly:true},group("entry","Billettsalg",entry)],
    exceptions: dates.flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,intervals:[]}))) };
}

export function parseMoaPool(html, source, venue) {
  const day = new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(source.checkedAt));
  if (venue !== id || source.url !== url || day < from || day > through) throw Error("Wrong Moa venue or expired programme");
  const proof = reviewedArticleFingerprint(html,url);
  if (proof.title !== "Åpningstider - Moa svømmehall" || proof.digest !== "281fcfad2769b477a21f073be7968245860706161bb3833e087e38efe84f4009")
    throw Error("Moa opening hours or holiday notices changed");
  return programme(source);
}

export const moaPool = {
  id, url: key=>key === id ? url : undefined, parse: parseMoaPool, through,
  matches(facility,section) {
    if (facility.id !== id || section.id !== id || facility.sections.length !== 1 || section.website !== website ||
        !matchesNordicReviewPin(facility,section,destination) || section.closure || section.reservationOnly) return false;
    const source = section.sources.hours;
    if (!section.hours.length && !section.exceptions.length) return source.url === website && !source.checkedAt;
    if (source.url !== url || !source.checkedAt) return false;
    const previous = programme(source);
    return isDeepStrictEqual(section.hours,previous.hours) && isDeepStrictEqual(section.exceptions,previous.exceptions);
  },
};
