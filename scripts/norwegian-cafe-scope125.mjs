import {isDeepStrictEqual} from "node:util";

// Current bath operator and complete separate dining guide confirm that
// these three legacy positives describe a bar or restaurant/package, not
// a verified ordinary café. These are source-owned retirements to unknown.
const rows=[
  {
    sectionId:"no-roros-hotell-badeanlegg",website:"https://www.roroshotellene.no/roroshotell/basseng",
    destination:["Røros Hotell badeanlegg","Røros Hotell AS","5025","Røros Hotell badeanlegg","An-Magritt-veien 120, 7374 Røros","indoor",false],
    url:"https://www.roroshotellene.no/roroshotell/om-hotellet",checkedAt:"2027-01-01T22:00:32.660Z",digest:"2e401541415d9f598282b851735d30629a086d0c3b3a782a59a3d24271197a24",
    legacyAt:"2027-01-01T00:46:40.490Z",
    legacyGuidance:"Lobbybaren og Bergrosa på hotellet serverer mat. Servering er separat fra badeanlegget.",
    proof:"Her på hotellet serverer både Lobbybaren og Bergrosa mat.",
    // Owner's separate current Lobbybar and Bergrosa articles were read
    // 22:02:56.010Z and .222Z (e3962226… and 9e406491…).
    note:"Lobbybaren og Restaurant Bergrosa på hotellet serverer mat. Servering er separat fra badeanlegget; en ordinær kafé er ikke bekreftet.",
    visitLinkTitle:"Hotellets separate servering",visitLinkUrl:"https://www.roroshotellene.no/roroshotell/mat-og-drikke/lobbybaren"
  },
  {
    sectionId:"no-norefjell-boseter-bad-trening",facilityId:"no-norefjell-velvaere-spa",website:"https://www.norefjellskiogspa.no/aktiviteter/badogtrening/",
    destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Bøseter Bad & Trening","Bøseterveien 155, 3536 Noresund","indoor",false],
    url:"https://www.norefjellskiogspa.no/pakke/vinterspa/",checkedAt:"2027-01-01T22:02:55.720Z",digest:"a2aa1859334e5bc23f7ab92f1630773a8850f06e97399e7672387355aaf2aca2",
    legacyAt:"2027-01-01T00:46:40.254Z",
    legacyGuidance:"Restaurant Non på hotellet tilbyr måltider, også i oppholdspakker med Bøseter Bad & Trening. Ingen servering inne i Bøseter-bassenget er bekreftet; avklar separat.",
    proof:"Middagen serveres i Non, hvor du kan velge mellom en 2-retters og en 3-retters fra Øyeblikkets Meny.",
    // Current ordinary Bøseter page 22:00:16.071Z, and complete current
    // dining guide 22:02:55.561Z bb00a62d…: restaurant and bars only.
    note:"Restaurant Non på hotellet tilbyr separate måltider, også i oppholdspakker med Bøseter Bad & Trening. Ingen ordinær kafé inne i Bøseter-bassenget er bekreftet; avklar servering separat.",
    visitLinkTitle:"Hotellets separate restauranter og barer",visitLinkUrl:"https://www.norefjellskiogspa.no/en/mat/"
  },
  {
    sectionId:"no-norefjell-velvaere-spa",website:"https://www.norefjellskiogspa.no/apningstider/",
    destination:["Norefjell Velvære Spa","Norefjell Ski & Spa","3318","Norefjell Velvære Spa","Bøseterveien 155, 3536 Noresund","indoor",true],
    url:"https://www.norefjellskiogspa.no/spa/",checkedAt:"2027-01-01T22:03:04.602Z",digest:"e5eeeff16c2757115842346cdb14640a73fdb9f6d3263b8effe5c817b71d6c3d",
    legacyAt:"2026-12-31T15:27:05.949Z",proof:"Spabar med forfriskninger",
    note:"Velvære Spa har en egen spabar med forfriskninger. En ordinær kafé er ikke bekreftet; hotellets restauranter og øvrige barer er separate tilbud.",
    visitLinkTitle:"Velvære Spa – spabar med forfriskninger",visitLinkUrl:"https://www.norefjellskiogspa.no/spa/"
  }
];
export const norwegianCafeScope125Reviews=rows.map(({legacyAt,legacyGuidance,proof,...r})=>({...r,norwegianCafeScope125:true,
  withdraw:{cafe:{url:r.url,checkedAt:legacyAt,proof,...(legacyGuidance?{guidance:legacyGuidance}:{})}}}));
export function recordNorwegianCafeScope125(s,review,source){
  const r=norwegianCafeScope125Reviews.find(r=>r.sectionId===s.id);
  if(!r||!isDeepStrictEqual(review,r)||s.name!==r.destination[3]||s.address!==r.destination[4]||s.environment!==r.destination[5]||
    Boolean(s.reservationOnly)!==r.destination[6]||s.website!==r.website||source.url!==r.url||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt)))return false;
  const old=s.amenities.cafe,prior=r.withdraw.cafe;
  let changed=false;
  // A later matching article receipt still owns the same old
  // interpretation, but a different note or independent proof never does.
  if(old?.source?.url===prior.url&&Date.parse(old.source.checkedAt)>=Date.parse(prior.checkedAt)&&
    Date.parse(old.source.checkedAt)<=Date.parse(source.checkedAt)&&
    isDeepStrictEqual(old,{available:true,source:{url:prior.url,checkedAt:old.source.checkedAt},...(prior.guidance?{guidance:prior.guidance}:{})})){
    s.amenities.cafe={available:null};changed=true;
  }
  if(s.amenities.cafe?.available!=null)return changed;
  if(Array.isArray(s.visit?.notes)&&!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
  if(Array.isArray(s.visit?.links)&&!s.visit.links.some(l=>l.url===r.visitLinkUrl)){
    s.visit.links.push({url:r.visitLinkUrl,title:r.visitLinkTitle});changed=true;
  }
  return changed;
}
