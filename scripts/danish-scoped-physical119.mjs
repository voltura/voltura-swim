import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T20:08:00Z";
const rows=[
{"sectionId":"dk-djurs","pages":[["https://godadgang.dk/faktaark/djurs-sommerland-vandland-17830/data","2dbfd9b6be6feb8ede0fbd99b96702d1e8f20354d7e00c93eae24343a699759a"],["https://djurssommerland.dk/forlystelser/vandland/","aa1cd803bba8424462527ed3c751c51576bbf3fb2f0143d032777cfa8b4e6a6d"],["https://djurssommerland.dk/planlaeg-dit-besoeg/handicappolitik/","667972cc58cc39f64ecbe2ad25d8963e7f482a60dc22b63fa2450c64abece4c1"]],"destination":["Djurs Sommerland Vandland","Djurs Sommerland","706","Djurs Sommerland Vandland","Randersvej 17, 8581 Nimtofte","outdoor",false],"website":"https://djurssommerland.dk/priser-og-billetter/","poolNames":[],"url":"https://godadgang.dk/faktaark/djurs-sommerland-vandland-17830/data","validTo":"2027-05-31","amenities":{"accessible":"God Adgangs konkrete bygningsgennemgang af vandlandet 12. februar 2025 dokumenterer en alternativ indgang betjent af personale og niveaufri stier; den aktuelle park har en særskilt handicappolitik.","hotTub":"Den uafhængige fysisk gennemførte adgangsregistrering dokumenterer de tre bassiner, og parkens aktuelle samlede vandlandsoversigt beskriver samme udendørs vandland."},"amenityGuidance":{"accessible":"God Adgang dokumenterede i februar 2025 en alternativ låge til vandlandet, betjent af personalet, samt niveaufri stier. Den normale adgang gennem omklædningen kræver passage over en 40 cm høj bænk. Der er ikke handicaptoilet i omklædningen, og bassinlifte eller håndlister ned i bassinerne blev ikke dokumenteret. Aftal den aktuelle adgang med personalet før besøg; dette er ikke en garanti for adgang til vandet.","hotTub":"De tre dokumenterede bassiner i Djurs Sommerlands udendørs vandland omfatter ikke et særskilt varmt boblebad. Det gælder vandlandet, ikke andre områder af parken, og siger ikke, at vandlandet er åbent nu."},"absent":["hotTub"]},
{"sectionId":"dk-herlufmagle-friluftsbad","pages":[["https://www.lokaltog.dk/trafikinformation/koereplaner/110r210r-oestbanen/events/herlufmagle-hallens-idraetscenter","088c9cd3fdf6446382a23d64116153261587abbabf9de7b0ad9d86b3c5112460",["Herlufmagle-Hallens Idrætscenter samler idrætshaller, friluftsbad og motionscenter.","samt motionscenterets tilbud her"]],["https://www.herlufmaglehallen.dk/svoemmebad/","54095e0e0a62a62a04c76f4e65ee53e11868c85afa4d6acfaab3a1f5f31434e6"],["https://naestvedung.nu/index.php?open=5289","28b16be0cd8eca215681fea1b3619ff5d1b69723749eceba6d8edf28d2fdcc30"],["https://www.maerkherlufmagle.dk/livet-i-herlufmagle/oplevelser-og-aktiviteter/friluftsbadet","41987d431b1adb638335652475c770ed87066ba6e35e0ab87658b7cc871c8aec"]],"destination":["Herlufmagle Friluftsbad","Herlufmagle-Hallen","370","Herlufmagle Friluftsbad",null,"outdoor",false],"website":"https://www.herlufmaglehallen.dk/svoemmebad/","poolNames":["Konkurrencebassin","Springbassin","Børnebassin","Soppebassin"],"url":"https://www.lokaltog.dk/trafikinformation/koereplaner/110r210r-oestbanen/events/herlufmagle-hallens-idraetscenter","validTo":"2027-05-31","amenities":{"hotTub":"Den aktuelle driftsoversigt, kommunens uafhængige ungdomsskolearrangement og den lokale beskrivelse af det renoverede friluftsbad dokumenterer fire navngivne bassiner; den aktuelle trafikselskabsoversigt bekræfter antallet."},"amenityGuidance":{"hotTub":"Herlufmagle Friluftsbads fire dokumenterede udendørs bassiner omfatter ikke et særskilt varmt boblebad. Sauna, springbassin, børne- og soppebassin er andre faciliteter. Dette er ikke et udsagn om åbningstider eller priser for 2027."},"absent":["hotTub"]}
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical119Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical119Reviews=rows.map(r=>({sectionId:r.sectionId,website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt,digest:hash(JSON.stringify(scopedPhysical119Tuples[r.sectionId])),danishScopedPhysical119ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
async function checkedPage(rule,fetchImpl){
 const [url,digest,anchors]=rule,html=await fetchNordicSource(url,{fetchImpl,retries:0}),p=nordicPageFingerprint(html,url);
 let actual=p.digest;
 if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i)throw Error("Changed exact physical scope "+url);actual=hash(p.text.slice(i,j+z.length));}
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical119(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[];for(const page of r.pages){await checkedPage(page,fetchImpl);d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical119Readers=new Map(danishScopedPhysical119Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical119(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical119(section,review,source){
 const r=danishScopedPhysical119Reviews.find(x=>x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||(section.address??null)!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical119ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
