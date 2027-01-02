import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const id="no-stemmemyren-svommehall",url="https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller";
const checked="2027-01-02T05:22:56.794Z";
export const stemmemyrenVanngym141={sectionId:id,url,website:url,checkedAt:checked,digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
  destination:["Stemmemyren svømmehall","Bergen kommune","4601","Stemmemyren svømmehall","Øyjordsveien 2, 5038 Bergen","indoor",false],
  proof:"Bergen kommune arrangerer i samarbeid med Fysikalsk helse AS vanngym i Stemmemyren svømmehall. Tidspunkt 2027 Vinter/vår: onsdag fra 6. januar til og med 12. mai. Høst/vinter: onsdager fra 1. september til og med 15. desember. Klokken 09:30 til klokken 10:30. Betal inngangsbillett til svømmehallen for å delta."};
const pin=[60.4267931,5.3060017];
const name="Vanngym onsdag 09:30–10:30 · vanlig inngangsbillett";
const schedules=[
  {title:name+" · vår 2027",url,checkedAt:checked,validFrom:"2027-01-06",validTo:"2027-05-12"},
  {title:name+" · høst 2027",url,checkedAt:checked,validFrom:"2027-09-01",validTo:"2027-12-15"},
];
// The two dated programme links are actionable schedule details, separate
// from ordinary facility opening hours and the pre-existing classes flag.
// Do not reactivate past dated schedules, infer holiday dates or restamp.
export function applyStemmemyrenVanngym141(market,f,s,entry,checkedAt){
  const at=Date.parse(checkedAt);
  if(market!=="no"||!Number.isFinite(at)||at<Date.parse(checked)||at>=Date.parse("2027-12-16T00:00:00+01:00")||
    !isNordicReviewDestination(market,f,s,entry,stemmemyrenVanngym141,checkedAt)||!same(s.location,pin)||!same(entry.section.location,pin)||
    f.sections.length!==1||s.amenities.classes?.available!==true||!Array.isArray(s.schedules)||
    s.schedules.some(x=>x.url===url&&x.title.startsWith("Vanngym")&&!schedules.some(expected=>same(x,expected))))return false;
  const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(at));
  const pending=schedules.filter(x=>x.validTo>=day&&!s.schedules.some(y=>same(x,y)));
  if(!pending.length)return false;
  s.schedules=[...s.schedules,...structuredClone(pending)];return true;
}
