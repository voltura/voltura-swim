import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {kouvolaPoolUrl,kouvolaExceptionsUrl,parseValkealaRantasauna} from "./finnish-pool-hours-uw.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";

const hallId="fi-valkealatalon-uimahalli",id="fi-valkealatalon-rantasauna";
const url=kouvolaPoolUrl(hallId),address="Toikkalantie 5, 45370 Valkeala";
const from="2026-12-31",through="2027-04-30";
const primaryProof="6ff35892342536c6f3479d4a80abc8fd2b57cb35f3d7dae245cec789b4629987";
const supplementProof="70733345057d258868b6133d7e79a77a9590938c453a945c2f8a8e9e907c9e1a";
const prior="eeab2cfe2db83119dc43e45e96daee5959e63cfd0155449b1919732501be97d7";
const safety="Ei uinninvalvontaa. Laiturin päässä syvyys 80 cm.";

function project(hall,extra,source,proof=primaryProof,additionalProof=supplementProof) {
  if(source.url!==url||dateIn(source)<from||
      winterDocument(hall).digest!==proof||winterDocument(extra).digest!==additionalProof)
    throw Error("Valkeala lakeside sauna needs independent review");
  const {hours:[programme],exceptions}=parseValkealaRantasauna(hall,extra,source);
  const swim={...programme,kind:"swim",label:"Rantasauna ja Likolammen avanto",
    validFrom:from,validTo:through,facilityOnly:true,notes:[
      "Rantasaunan kausi 10.10.2026–30.4.2027.",
      "La–su klo 18–20.30 saunaa lämmittävät Likolammen talviuimarit; käynti P-paikan puoleisesta ovesta, jäsenet 4 €, muut 6 €. Muina aikoina uimahallimaksu + 3,50 €.",
    ]};
  const dated=exceptions.filter(e=>e.from>=from).map(e=>({...e,kind:"swim"}));
  // The recurring restrictions elsewhere on the shared sports page are not
  // a dated lakeside-sauna schedule. Leave March/April holidays unknown.
  for(const date of ["2027-03-26","2027-03-27","2027-03-28","2027-03-29","2027-04-30"])
    dated.push({from:date,to:date,kind:"swim",unconfirmed:true});
  return {hours:[swim],exceptions:dated,hoursSupplement:{url:kouvolaExceptionsUrl,checkedAt:source.checkedAt}};
}
function identifies(f,main,s) {
  return f.id===hallId&&f.name==="Valkealatalon uimahalli"&&f.operator==="Kouvola"&&f.municipalityCode==="286"&&
    f.sections.length===2&&f.sections[0]===main&&f.sections[1]===s&&main.id===hallId&&main.environment==="indoor"&&
    main.website===url&&main.address===address&&s.id===id&&s.name==="Valkealatalon rantasauna"&&s.environment==="mixed"&&
    s.website===url&&s.address===address&&s.sources?.facts?.url==="https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/"&&
    !f.upcoming&&!s.memberSwimming&&!s.nonPublicAccess&&!s.reservationOnly&&!s.closure&&!s.holidays?.length&&!s.sources?.specialHours;
}
function owns(s,parsed,source) {
  const old=s.sources?.hours,supplement=s.sources?.hoursSupplement;
  if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt)||
      s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==old.checkedAt))return false;
  const key=finnishPreviousProgramme(s);
  return key===prior&&!supplement||key===finnishPreviousProgramme(parsed)&&
    supplement?.url===kouvolaExceptionsUrl&&supplement.checkedAt===old.checkedAt;
}
export function valkealaRantasaunaRoute(base,proof=primaryProof,additionalProof=supplementProof) {
  return {...base,additionalHours:[id],parse(hall,source,key,extra) {
    const original=base.parse(hall,source,key,extra);
    // A changed secondary source must not freeze the verified public hall.
    try{return {...original,rantasauna:project(hall,extra,source,proof,additionalProof)};}catch{return original;}
  },applyDetails(f,main,parsed) {
    base.applyDetails?.(f,main,parsed);
    const target=f.sections[1],secondary=parsed.rantasauna;
    if(!target||!secondary||!identifies(f,main,target)||!owns(target,secondary,secondary.hours[0].source))return;
    const source=secondary.hours[0].source;
    // Keep the separately sourced existing lake safety fact with visit
    // details, not a freshly stamped hall-hours programme.
    if(target.visit&&target.hours.some(h=>h.notes?.includes(safety))&&!target.visit.notes.includes(safety))
      target.visit={...target.visit,notes:[...target.visit.notes,safety]};
    Object.assign(target,{hours:secondary.hours,exceptions:secondary.exceptions,
      sources:{...target.sources,hours:source,hoursSupplement:secondary.hoursSupplement}});
  }};
}
