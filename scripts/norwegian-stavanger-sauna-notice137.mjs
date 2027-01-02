import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const id="no-stavanger-svommehall",url="https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/stavanger-svommehall2/";
const checkedAt="2027-01-02T03:37:40.930Z";
const destination=["Stavanger svømmehall","Stavanger kommune","1103","Stavanger svømmehall","Lars Hertervigs gate 4, 4005 Stavanger","indoor",false];
const location=[58.9695773,5.7286433];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
// One dated current municipal message on the exact facility page. The source
// observation was made independently of the rotating hours tabs. It does not
// imply all saunas, the men's changing room or the public pools are closed.
export const stavangerSaunaNotice137={
  sectionId:id,url,website:url,checkedAt,destination,
  digest:"508773e4c63c395e11005bce8b3e4a9be11cd0b2589767c8394bd6b5e8231de7",
  proof:"Badstu i herregarderoben er defekt og ikke i drift lørdag 2. januar og søndag 3. januar.",
  notice:{from:"2027-01-02",to:"2027-01-03",url,text:"Badstuen i herregarderoben er ute av drift lørdag 2. og søndag 3. januar 2027. Meldingen gjelder bare denne badstuen; ingen melding om at øvrige badstuer eller bassengene er stengt."}
};
export function applyStavangerSaunaNotice137(market,f,s,entry,stamp){
  const at=new Date(stamp),r=stavangerSaunaNotice137;
  if(market!=="no"||!Number.isFinite(+at)||+at<Date.parse(checkedAt)||local.format(at)>r.notice.to||
    !isNordicReviewDestination(market,f,s,entry,r,stamp)||f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||
    f.sections.length!==1||entry.facility.sections.length!==1||!same(s.location,location)||!same(entry.section.location,location)||!Array.isArray(s.notices))return false;
  // Don't add a duplicate or replace any separately verified notice.
  if(s.notices.some(n=>same(n,r.notice)||n.url===url&&n.from===r.notice.from&&n.to===r.notice.to&&/badstu.*herregarderob/i.test(n.text)))return false;
  s.notices.push(structuredClone(r.notice));
  return true;
}
