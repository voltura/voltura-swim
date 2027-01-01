import {isDeepStrictEqual} from "node:util";

const ado={
  sectionId:"no-ado-arena",website:"https://adoarena.no/",
  destination:["AdO arena","AdO arena","4601","AdO arena","Lungegårdskaien 40, 5015 Bergen","indoor",false],
  url:"https://adoarena.no/nyheter/stengeperioden-utsettes/",checkedAt:"2027-01-01T17:46:31.087Z",
  digest:"742f3ee886e51986d5ff0b9c8b05e2a3a7a3ffb41e186dd20cded667499aaecb",
  adoOperationalNotice:true,until:"2027-06-30T22:00:00Z",
  visitLinkTitle:"AdO arena: utsettelse av reparasjon og midlertidig dybde",
  visitProof:"50-meters bassenget kan altså brukes som nå inntil videre, men med bunnen på 3 meters dyp. Dette går dessverre noe utover opplæring- og kursaktiviteten til barn og andre grupper som ikke kan svømme.",
  note:"AdO arena opplyste 30. oktober 2026 at reparasjonen av den hev- og senkbare bunnen i 50-metersbassenget er utsatt til tidligst sensommeren 2027. Inntil videre er bunnen på 3 meters dyp. Dette begrenser deler av opplærings- og kurstilbudet for barn og andre som ikke kan svømme. Se oppdatert bassengfordeling før besøk; det er ikke fastsatt ny stengedato i meldingen. Ny kontroll senest 30. juni 2027."
};
const frogner={
  sectionId:"no-frognerbadet",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/frognerbadet/",
  destination:["Frognerbadet","Oslo kommune","0301","Frognerbadet","Middelthuns gate 28","outdoor",false],
  url:"https://www.oslo.kommune.no/slik-bygger-vi-oslo/rehabilitering-frognerbadet",checkedAt:"2027-01-01T17:47:53.179Z",
  digest:"5d3efd7054121b4fb8a9b3af32982b173b4e85b2396624f824dc78c7470cea94",
  frognerClosureProject:true,until:"2028-01-01T00:00:00Z",
  visitProof:"Badet holdes stengt for publikum mens arbeidene pågår, fra og med sommeren 2025 til og med 2027.",
  note:"Oslo kommune oppgir at Frognerbadet er stengt for publikum under rehabiliteringen, til og med 2027. Planlagt overlevering våren 2028 skal gjøre gjenåpning til sommersesongen 2028 mulig; dato og faktisk åpning er ikke bekreftet. Sjekk prosjektstatus før besøk."
};
const stord={
  sectionId:"no-stord-svommehall",website:"https://stord.kulturhus.no/symjehallen",
  destination:["Stord Svømmehall","Stord Svømmehall","4614","Stord Svømmehall","Hamnegata 1, 5411 Stord","indoor",false],
  url:"https://stord.kulturhus.no/symjehallen",checkedAt:"2027-01-01T18:32:54.273Z",
  digest:"c9520cbfeec9272456b16b825a668506787edadd0c8109e8f6f7ffbc722971d3",
  stordTowerNotice:true,until:"2027-06-30T22:00:00Z",
  visitProof:"Multiconsult har undersøkt stupetårnet og konkludert med at det må vera stengt til skadene er reparert.",
  note:"Stord kulturhus opplyste ved kontroll 1. januar 2027 at stupetårnet er mellombels stengt til skadane er reparerte. Det er ikkje oppgjeve ein gjenopningsdato. Dette gjeld stupetårnet, ikkje heile symjehallen. Sjekk aktuell status før besøk; ny kontroll seinast 30. juni 2027."
};
export const senjahopenRepair122={
  sectionId:"no-senjahopen-svommehall",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
  destination:["Senjahopen svømmehall","UIL Havørn","5530","Senjahopen svømmehall","Skoleveien 12, 9386 Senjahopen","indoor",false],
  url:"https://www.senja.kommune.no/aktuelt/nyttig-dialogmote-med-grendeutvalgene.28472.aspx",checkedAt:"2027-01-01T21:14:27.699Z",
  digest:"7a4a89a35f7c3e3aa339f79f1ccea56e6e6a74f79f0213a17525bc5246843962",
  senjahopenRepairNotice:true,until:"2027-03-31T22:00:00Z",
  visitLinkTitle:"Senja kommune: status for reparasjon av Senjahopen-bassenget",
  visitProof:"Senjahopen-bassenget skal repareres og settes i drift igjen, men tidspunkt er ikke avklart.",
  note:"Senja kommunes oppsummering av dialogmøtet 11. november 2026, sist endret 7. desember 2026, opplyser at Senjahopen-bassenget skal repareres og settes i drift igjen, men at tidspunktet ikke er avklart. Gjenåpning var ikke bekreftet ved kontroll 1. januar 2027. Avklar med UIL Havørn før besøk; ny kontroll senest 31. mars 2027."
};
export const norwegianOperationalNotices113=[stord];
export const norwegianOperationalNotices122=[senjahopenRepair122];
const oldFrognerClosure={text:"Frognerbadet er stengt mens Oslo kommune rehabiliterer anlegget. Se prosjektets status for planlagt gjenåpning.",url:frogner.url,from:"2026-12-07",ongoing:true};
const oldFrognerSource={url:frogner.url,checkedAt:"2026-12-07T16:31:03.525Z"};
export const norwegianOperationalNotices111=[ado,frogner];

export function recordNorwegianOperationalNotice111(section,review,source){
  const pin=[...norwegianOperationalNotices111,...norwegianOperationalNotices113,...norwegianOperationalNotices122].find(r=>r.sectionId===section.id);
  if(!pin||!isDeepStrictEqual(pin,review)||source.url!==pin.url||
    !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until))||
    section.name!==pin.destination[3]||section.website!==pin.website||section.address!==pin.destination[4]||
    section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6])return false;
  if(pin===ado){
    // Separate temporary operating constraint, not constructed pool depth.
    // Append only beside the exact original independent visitor note.
    if(!isDeepStrictEqual(section.visit?.notes,["Sjekk banetider og avvik for det enkelte bassenget."])||
      section.sources.visit!==undefined||!Array.isArray(section.visit?.links)||
      section.pools?.filter(p=>p.name==="Hovedbasseng"&&p.length===50&&p.kind==="lap").length!==1)return false;
    section.visit.notes.push(pin.note);
    if(!section.visit.links.some(l=>l.url===pin.url))section.visit.links.push({title:pin.visitLinkTitle,url:pin.url});
    return true;
  }
  if(pin===senjahopenRepair122){
    // Historical municipal meeting report establishes the repair plan and
    // unknown reopening date, not a confirmed current closure duration.
    // Keep the ordinary public directory and price/hours/status independent.
    if(section.closure||!Array.isArray(section.visit?.notes)||section.visit.notes.includes(pin.note)||
      !Array.isArray(section.visit?.links)||!section.visit.links.some(l=>l.url===pin.website)||
      section.pools?.length!==1||section.pools[0].length!==12.5)return false;
    section.visit.notes.push(pin.note);
    if(!section.visit.links.some(l=>l.url===pin.url))section.visit.links.push({title:pin.visitLinkTitle,url:pin.url});
    return true;
  }
  if(pin===stord){
    // Exact currently reviewed venue, source already linked. Append only
    // the dated operational warning, preserve all independent notes,
    // status and physical facts; do not mark the tower as usable or
    // whole hall closed, and do not infer a repair date.
    if(!Array.isArray(section.visit?.notes)||section.visit.notes.includes(pin.note)||
      !section.visit.links?.some(l=>l.url===pin.url)||
      section.pools?.length!==2||!section.pools.some(p=>p.name==="25 m basseng"&&p.length===25)||
      !section.pools.some(p=>p.name==="Barnebasseng"&&p.kind==="leisure"))return false;
    section.visit.notes.push(pin.note);
    return true;
  }
  // Existing closure remains ongoing: no calendar date for actual reopening.
  // Change only the exact old source-owned generic text and its status proof.
  if(!isDeepStrictEqual(section.closure,oldFrognerClosure)||!isDeepStrictEqual(section.sources.status,oldFrognerSource))return false;
  section.closure={...section.closure,text:pin.note};
  section.sources.status={url:pin.url,checkedAt:pin.checkedAt};
  return true;
}
