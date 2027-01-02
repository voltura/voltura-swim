import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The current association portal explicitly describes the association's
// water exercise. The municipal undertaking's signed 2024 annual report
// names the standing municipal-council lease at Brekstad, not Bjugn.
export const orlandClasses142={
 sectionId:"no-orland-svommehall",website:"https://www.orland.no/idrett-og-aktiviteter/svomming",
 destination:["Ørland svømmehall","Ørland svømmehall","5057","Ørland svømmehall","Kirkeveien 3A","indoor",false],
 location:[63.688254,9.6608659],directory:"https://svom.no/svommehaller",
 url:"https://orland.foreningsportal.no/foreninger",checkedAt:"2027-01-02T05:54:26.240Z",
 digest:"dd787cc0afbf97d164bc325412f6ac2a158ddadda3132af4b89fde22bee2713a",
 proof:"Ørland Helsesportlag: Ørland helsesportlag organiserer vanngym/svømming.",
 continuity:{url:"https://orland.foreningsportal.no/foreninger?Status=Ok&View=List",checkedAt:"2027-01-02T05:54:26.983Z",digest:"358ee82323e6865c60bf02e9db2e80a5d97c99b650cb7e00876ce3cf4033d505",proof:"22.09.2026 19:11 | Ørland Helsesportlag | Idrett | 36"},
 historic:{url:"https://www.konsek.no/wp-content/uploads/2024/11/0009-Vedlegg-Arsberetning-med-arsregnskap-2024-til-Roret-Orland-Kulturforetak-KF.pdf#page=26",checkedAt:"2027-01-02T05:54:18.636Z",digest:"3b94b05b861e2bc9925712aeb76f96a5f64929b88f0546c449d4772cf823ccd0",proof:"Ørlandshallen inneholder Brekstad svømmehall og basishall for turn. Bassenget leies ut på kveldstid til Ørland Froskemannsklubb og Ørland helsesportslag. Ørland helsesportlag har avtale om gratis leie av svømmehall vedtatt av kommunestyret."},
 owner:{url:"https://www.orland.no/idrett-og-aktiviteter/svomming",checkedAt:"2027-01-02T05:54:49.969Z",digest:"ee23fb3af8fad70fcb01b0ec51bdbbab92d55e7585f68c002ae7906d5041e6d5",proof:"Brekstad svømmehall, Kirkeveien 3 A, 7130 Brekstad"},
 guidance:"Ørland Helsesportlag oppgir at de organiserer vanngym og svømming (foreningsoppføring oppdatert september 2026). Det kommunale kulturforetakets årsrapport for 2024 dokumenterer lagets kommunestyrevedtatte leieavtale i Brekstad svømmehall. Avklar aktuelle tider, adgang og eventuell deltakerbetaling med laget; ingen instruktør, kursplass eller inkludering i ordinær badebillett er bekreftet."
};
const r=orlandClasses142;
export function applyOrlandClasses142(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.owner.checkedAt)||at>=Date.parse("2027-04-01T00:00:00+02:00")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !Array.isArray(s.visit?.links)||!(s.amenities.classes===undefined||s.amenities.classes.available===null&&s.amenities.classes.source===undefined))return false;
 s.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance};
 for(const [title,url] of [["Ørland Helsesportlag – vanngym og svømming",r.url],["Roret KF – årsrapport 2024, Brekstad svømmehall",r.historic.url]])
  if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 return true;
}
