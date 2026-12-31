import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { winterDocument } from "./nordic-winter-document.mjs";

const id="no-vannkanten-badeland",url="https://vestkantenopplevelser.no/apningstider",website="https://vestkantenopplevelser.no/badeland";
const from="2026-12-30",reviewFrom="2026-12-31",through="2027-01-31";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dateLabel=new Intl.DateTimeFormat("nb-NO",{timeZone:"Europe/Oslo",weekday:"long",day:"numeric",month:"short"});
const days=new Intl.DateTimeFormat("en",{timeZone:"Europe/Oslo",weekday:"short"});
const clockNow=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const clean=s=>s.replace(/\s+/gu," ").trim();
const clock="(?:[01]\\d|2[0-3]):[0-5]\\d";
const timing=new RegExp("^Åpen "+clock+"[–-]"+clock+"$","u");
const subline=new RegExp("^(?:Åpner|Stenger) "+clock+"$","u");
const slugs=["badeland","karaoke","skoytebane","bowling","mat-drikke","minigolf","relax","shopping"];
const span=(start,end)=>[{start,end}];
const week=()=>[span(960,1200),span(600,1200),span(600,1200),span(600,1200),span(600,1200),span(600,1080),span(600,1080)];
const programme=source=>({
  hours:[{source,validFrom:from,validTo:through,kind:"swim",label:"Badeland",week:week(),facilityOnly:true,
    notes:["Voksensvømming kl. 20–21 har 18-årsgrense. Sjekk med badelandet hvilke dager den tilbys."]}],
  exceptions:[{from:"2026-12-31",to:"2027-01-01",intervals:[],kind:"swim"}],
});
export function vannkantenCurrentProof(html,source){
  const $=load(html),instant=new Date(source.checkedAt),local=day.format(instant);
  const cards=$("[data-opening-hours-card]"),dated=$("[data-opening-hours-date-card]");
  const labels=nodes=>nodes.toArray().map(n=>n.attribs["data-experience-slug"]);
  if(source.url!==url||local<reviewFrom||local>through||!same(labels(cards),slugs)||!same(labels(dated),slugs)||
    clean($("head title").text())!=="Åpningstider | Vestkanten Opplevelser"||$("link[rel=canonical]").attr("href")!==url)
    throw Error("Vannkanten date or activity cards changed");
  const dayName=days.format(instant);
  const closed=local<="2027-01-01";
  const opening=dayName==="Mon"?"16:00":"10:00",closing=["Sat","Sun"].includes(dayName)?"18:00":"20:00";
  const expected=closed?"Stengt":"Åpen "+opening+"–"+closing;
  const time=clockNow.format(instant);
  const expectedOpen=!closed&&time>=opening&&time<closing;
  // These are current status badges, not the ordinary or holiday table.
  // Ignore only known status and time readings, preserving all other text.
  for(const card of cards.toArray()){
    const content=$(card),meta=content.find("[data-oh-meta-row]");
    if(meta.length>1)throw Error("Vannkanten status badges changed");
    if(!meta.length){if(card.attribs["data-experience-slug"]==="badeland")throw Error("Vannkanten swim badge missing");continue;}
    const status=meta.children("[data-oh-status]"),sub=meta.children("[data-oh-subline]");
    if(status.length!==1||sub.length>1||meta.children().length!==status.length+sub.length||
      status.children().length||sub.children().length||!["Åpen","Åpent","Stengt"].includes(clean(status.text()))||
      card.attribs["data-experience-slug"]==="badeland"&&(clean(status.text())!=="Stengt")!==expectedOpen||
      sub.length&&!subline.test(clean(sub.text()))||clean(meta.text())!==clean(status.text()+" "+sub.text()))
      throw Error("Vannkanten status badges changed");
    meta.remove();
  }
  let label=dateLabel.format(instant);label=label[0].toUpperCase()+label.slice(1);
  // The actual daily Badeland card must agree with the posted programme.
  // No newly announced closure or shifted daily range is normalized away.
  for(const card of dated.toArray()){
    const content=$(card),date=content.find("[data-oh-date-label]"),summary=content.find("[data-oh-day-summary]");
    const isBath=card.attribs["data-experience-slug"]==="badeland";
    const text=clean(summary.text());
    if(date.length!==1||date.children().length||clean(date.text())!==label||summary.length>1||summary.children().length||
      summary.length&&text!=="Stengt"&&!timing.test(text)||isBath&&(summary.length!==1||text!==expected))
      throw Error("Vannkanten daily card or swim status changed");
    date.text("reviewed date");
    if(summary.length)summary.text("reviewed hours");
  }
  return winterDocument($.html()).digest;
}
export function parseVannkantenCurrent(html,source,key){
  if(key!==id||vannkantenCurrentProof(html,source)!=="7087d374e2b3a978454c3a0fe323dcd44b6c4979fbb6f52c75fa26c4f72e6cb2")throw Error("Vannkanten ordinary or holiday programme changed; re-review");
  return programme(source);
}
export function vannkantenCurrentRoute(facility,now){
  if(facility.id!==id||day.format(now)<reviewFrom||day.format(now)>through)return;
  return {id,url:key=>key===id?url:undefined,through,parse:parseVannkantenCurrent,
    matches(f,s){
      if(f.name!=="Vannkanten badeland"||f.operator!==f.name||f.municipalityCode!=="4601"||f.sections.length!==1||
        s.id!==id||s.name!==f.name||s.website!==website||s.address!=="Loddefjordveien 2, 5171 Loddefjord"||
        !same(s.location,[60.3627122,5.2336644])||s.environment!=="indoor"||f.hotel||f.upcoming||s.memberSwimming||
        s.nonPublicAccess||s.reservationOnly||s.closure||s.statusRequired||s.outdoorStatusRequired||s.holidays.length||
        s.sources.hoursSupplement||s.sources.specialHours)return false;
      const p=s.sources.hours;
      if(p?.url!==url||!(Date.parse(p.checkedAt)<=+now))return false;
      const expected=programme(p);return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
    }};
}
