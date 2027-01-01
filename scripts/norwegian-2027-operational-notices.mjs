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
const oldFrognerClosure={text:"Frognerbadet er stengt mens Oslo kommune rehabiliterer anlegget. Se prosjektets status for planlagt gjenåpning.",url:frogner.url,from:"2026-12-07",ongoing:true};
const oldFrognerSource={url:frogner.url,checkedAt:"2026-12-07T16:31:03.525Z"};
export const norwegianOperationalNotices111=[ado,frogner];

export function recordNorwegianOperationalNotice111(section,review,source){
  const pin=norwegianOperationalNotices111.find(r=>r.sectionId===section.id);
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
  // Existing closure remains ongoing: no calendar date for actual reopening.
  // Change only the exact old source-owned generic text and its status proof.
  if(!isDeepStrictEqual(section.closure,oldFrognerClosure)||!isDeepStrictEqual(section.sources.status,oldFrognerSource))return false;
  section.closure={...section.closure,text:pin.note};
  section.sources.status={url:pin.url,checkedAt:pin.checkedAt};
  return true;
}
