import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T22:51:00Z";
const rows=[
 {
 "sectionId": "dk-gammelbro-camping-badeland",
 "website": "https://gammelbro.dk/oplevelser/badeland/",
 "destination": [
  "Gammelbro Camping Badeland",
  "Gammelbro Camping",
  "510",
  "Gammelbro Camping Badeland",
  "Gammelbrovej 62, 6100 Haderslev",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin"
 ],
 "url": "https://www.aqua-teknik.dk/en-uk/references/gammelbro-camping/",
 "validTo": "2027-05-31",
 "pages": [
  [
   "https://gammelbro.dk/oplevelser/badeland/",
   "520df123e5acf19b972325367febfdcf590d422259fc5ab6c56c20035094c0d2"
  ],
  [
   "https://www.aqua-teknik.dk/en-uk/references/gammelbro-camping/",
   "c003812a72a3b2e9261ced870c2cd452cb87bf4441e734da8c7de712cb26cb66"
  ],
  [
   "https://www.visitdenmark.dk/danmark/explore/gammelbro-camping-badeland-gdk1117351",
   "abc527967d888a1545a38c3bff9cd12a888f27b265f5867cde5857418d80c6b8"
  ],
  [
   "https://files.guidedanmark.org/files/424/38441_Gammelbro_camping_-_Badeland.jpg",
   "7fb95f56611d7e8e29a3385d0ce6f2a93878509564ffabc4bd38d2ed2a8776b0",
   null,
   "image/jpeg",
   185742,
   "https://www.visitdenmark.dk/danmark/explore/gammelbro-camping-badeland-gdk1117351"
  ],
  [
   "https://files.guidedanmark.org/files/424/424_307528.jpg",
   "e485406232880d93f1115258469dcef33e0bc4526d3da74548724564b064c805",
   null,
   "image/jpeg",
   173178,
   "https://www.visitdenmark.dk/danmark/explore/gammelbro-camping-badeland-gdk1117351"
  ],
  [
   "https://files.guidedanmark.org/files/424/288524_Badeland2.png",
   "c3953083194aa55001c5d1c7dba83f2da932353a52b5a214e9023ca0c79d095e",
   null,
   "image/png",
   312552,
   "https://www.visitdenmark.dk/danmark/explore/gammelbro-camping-badeland-gdk1117351"
  ]
 ],
 "amenities": {
  "divingTower": "Den oprindelige totalleverandør dokumenterer vandbehandlingen og det komplette bassinudstyr til det store 25 × 12,5 m bassin og børnebassinet. Operatørens aktuelle beskrivelse bekræfter 25-meterbassinet og rutsjebanerne. VisitHaderslevs aktuelle billedgalleri viser det samme badeland fra modsatte ender og børnebassinets installationer, uden et særskilt fast udspringstårn. Rutsjebanernes konstruktioner er ikke udspringsplatforme."
 },
 "amenityGuidance": {
  "divingTower": "I det dokumenterede indendørs badeland på Gammelbro Camping er der vandrutsjebaner og bassiner, men ikke et særskilt fast udspringstårn. Dette beskriver ikke øvrige campingfaciliteter eller regler, sikkerhed og adgang til udspring. Tjek den aktuelle sæson og adgang med operatøren."
 },
 "absent": [
  "divingTower"
 ]
},
 {
 "sectionId": "dk-haderslev-svoemmehal",
 "website": "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal",
 "destination": [
  "Haderslev Svømmehal",
  "Haderslev Idrætscenter",
  "510",
  "Haderslev Svømmehal",
  "Clausensvej 1, 6100 Haderslev",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin"
 ],
 "url": "https://www.haderslevic.dk/cafe-hic",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T22:58:00Z",
 "pages": [
  [
   "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal",
   "ac8a48ce58ad9fdf20bbab41e4ebdc89e7b127ca9a87f27b06dc498a4e4b25af"
  ],
  [
   "https://www.haderslevic.dk/faciliteter/",
   "113efddecd1a89e88a862b8a70b0dfab64ce61187480c46268533dd04d0ee751"
  ],
  [
   "https://vojens.dk/wp-content/uploads/2022/06/Baggrundsrapport_behovs-og-potentialeanalyse_Haderslev-Kommune_marts2022.pdf",
   "ba61790fc4bc717bd1a940555cfe310c00e38c1fd98a9aaa9c72274c4fbcef2c",
   null,
   "pdf",
   3138424
  ],
  [
   "https://www.haderslevic.dk/cafe-hic",
   "6e3a76fa1994d5d2a372c9d8d8f6e82f63d7cad93562ef834d3d186ec4ecf8f6"
  ]
 ],
 "amenities": {
  "cafe": "Den aktuelle operatørs oversigt placerer den gamle svømmehal på Clausensvej 1 og Café HIC på Stadionvej 5. Den kommunalt bestilte tekniske gennemgang af hele den eksisterende svømmehal fra 2022 (s. 42, 71–72) dokumenterer ingen særskilt socialt opholdsareal eller café i svømmehallen; tidligere hovedadgang og foyer er lukket og bruges som depot. Den nuværende svømmehal beskrives på operatørens egen side fortsat som det samme lille anlæg med adgang fra syd.",
  "relaxArea": "Den kommunalt bestilte tekniske gennemgang af den eksisterende svømmehal fra marts 2022 angiver udtrykkeligt, at der ikke er særlige opholdsarealer, bortset fra meget begrænsede siddemuligheder i bassinrummet og en stol på fordelingsgangen (s. 42, 71–72). Ombygning af depot til opholdsrum var et forslag, ikke en dokumenteret gennemført ændring. Aktuel operatør bekræfter samme eksisterende svømmehal og sydindgang."
 },
 "amenityGuidance": {
  "cafe": "Der er ikke en selvstændig bemandet café i den dokumenterede almindelige, gamle svømmehal på Clausensvej 1. Operatørens Café HIC ligger særskilt på Stadionvej 5, ikke i svømmehallen. Dette siger ikke noget om andre spisesteder i nærheden.",
  "relaxArea": "Den dokumenterede gamle svømmehal på Clausensvej 1 har ikke et særskilt gæsteopholds- eller afslapningsområde. Den kommunale gennemgang fra 2022 beskrev enkelte begrænsede siddemuligheder langs bassinvæggen og på fordelingsgangen. En fremtidig ombygning til opholdsrum var kun foreslået. Spørg personalet om aktuelle siddemuligheder."
 },
 "absent": [
  "cafe",
  "relaxArea"
 ]
},
 {
 "sectionId": "dk-ebeltoft-svoemmehal",
 "website": "https://www.ebic.dk/",
 "destination": [
  "Ebeltoft Svømmehal",
  "",
  "706",
  "Ebeltoft Svømmehal",
  "Østeralle 17, 8400 Ebeltoft",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin",
  "Varmtvandsbassin"
 ],
 "url": "https://aabendagsorden.syddjurs.dk/meeting/attachment/72920",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T23:07:00Z",
 "pages": [
  [
   "https://www.ebic.dk/faciliteter/svoemmehallen/",
   "71f6c546835f7a1f067bb0d6a6c321d95d82a7fd41b13af92d871dc2403dd062"
  ],
  [
   "https://www.syddjurs.dk/oplev-syddjurs/sport-og-fritid/idraetsfaciliteter/svoemmehaller",
   "ebe95af00a22f591d832ebcf42600bb0eda9b5e56810d84d797c0310db3be020"
  ],
  [
   "https://aabendagsorden.syddjurs.dk/meeting/agendaitem/print/19900/44648",
   "9282fdf2b792fdf7e090ad4211b94226905a41e8bad2468f515dbfa7f24449b8"
  ],
  [
   "https://aabendagsorden.syddjurs.dk/meeting/attachment/72920",
   "b96c56fb8cb81984ce89f0b1885181c8cd0ebbc5689ae52f4498c261fc533c2f",
   null,
   "pdf",
   6997045
  ]
 ],
 "amenities": {
  "hotTub": "Den kommunale helhedsplan, vedtaget 26. juni 2024, dokumenterer hele den daværende svømmehal med ét konkurrencebassin og to børnebassiner (s. 17); wellnessudvidelse var kun et muligt fremtidsscenarie. Den aktuelle operatør bekræfter alle tre bassiner og beskriver massagedyserne som integreret i varmtvandsbassinet. Kommunens aktuelle facilitetsbeskrivelse bekræfter samme varmtvandsbassin med integrerede dyser."
 },
 "amenityGuidance": {
  "hotTub": "Den dokumenterede almindelige svømmehal i Ebeltoft har ikke et særskilt varmt spabad ud over de tre almindelige bassiner. Massagedyserne er integreret i varmtvandsbassinet. Dette siger ikke noget om andre faciliteter eller om udstyrets drift på en given dag."
 },
 "absent": [
  "hotTub"
 ]
},
 {
 "sectionId": "dk-hornslet-svoemmehal",
 "website": "https://hornsletif.dk/svoemning/svoemning-offentlig-adgang/",
 "destination": [
  "Hornslet Svømmehal",
  "Hornslet IF",
  "706",
  "Hornslet Svømmehal",
  "Ballesvej 6, 8543 Hornslet",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin"
 ],
 "url": "https://www.syddjurs.dk/media/equhyklo/budgethaefte-2026-syddjurs-kommune.pdf",
 "validTo": "2027-04-30",
 "checkedAt": "2027-01-01T23:20:00Z",
 "pages": [
  [
   "https://www.syddjurs.dk/oplev-syddjurs/sport-og-fritid/idraetsfaciliteter/svoemmehaller",
   "ebe95af00a22f591d832ebcf42600bb0eda9b5e56810d84d797c0310db3be020"
  ],
  [
   "https://hornsletif.dk/svoemning/svoemning-offentlig-adgang/",
   "6fd380679325edec03f735880652978018588d5bea7c56a5a6477ede37962d00"
  ],
  [
   "https://aabendagsorden.syddjurs.dk/meeting/attachment/72920",
   "b96c56fb8cb81984ce89f0b1885181c8cd0ebbc5689ae52f4498c261fc533c2f",
   null,
   "pdf",
   6997045
  ],
  [
   "https://www.syddjurs.dk/media/equhyklo/budgethaefte-2026-syddjurs-kommune.pdf",
   "849f6223b32ac93a29af4f0f5d577c7003b40b61b255c52a58fc99f7a7c505db",
   null,
   "pdf",
   7484812
  ]
 ],
 "amenities": {
  "hotTub": "Kommunens helhedsplan fra 2024 dokumenterer den eksisterende svømmehal ved Hornslet Skole med ét 25-meterbassin og traditionel omklædning (s. 14). Kommunens aktuelle facilitetsbeskrivelse bekræfter udtrykkeligt, at hallen består af ét 25-meterbassin. Budget 2026 beskriver opgraderingen ved svømmehallen som gangareal ved hallen (s. 55); nye bassininstallationer er ikke denne ombygningsopgave. Den aktuelle forening bekræfter fortsat offentlig svømning i hallen."
 },
 "amenityGuidance": {
  "hotTub": "Den dokumenterede almindelige svømmehal på Hornslet Skole består af ét 25-meterbassin og har ikke et særskilt varmt spabad. Den kommunale skoleombygning omfatter opgradering af gangarealet ved svømmehallen. Dette siger ikke noget om andre faciliteter eller om den aktuelle adgang under arbejdet."
 },
 "absent": [
  "hotTub"
 ]
}
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical127Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical127Reviews=rows.map(r=>({sectionId:r.sectionId,...(r.facilityId&&{facilityId:r.facilityId}),website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt:r.checkedAt??checkedAt,digest:hash(JSON.stringify(scopedPhysical127Tuples[r.sectionId])),danishScopedPhysical127ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
export function exactPhysical127PhotoLink(html,owner,url){
 const $=load(html);let linked=false;
 $("img,source").each((_,e)=>{for(const attr of ["src","srcset","data-src","data-srcset"]){const v=$(e).attr(attr);if(!v)continue;const candidate=v.split(/\s+/)[0].replace(/\)$/,"");try{if(new URL(candidate,owner).href===url)linked=true;}catch{}}});
 return linked;
}
export function exactPhysical127CafeLocation(html){
 const $=load(html);
 const links=$(".card__hours__content__text a.btn__link").filter((_,e)=>$(e).text().trim().replace(/\s+/g," ")==="Stadionvej 5, 6100 Haderslev"&&!$(e).closest("[hidden],[aria-hidden=true]").length);
 return links.length===1;
}
async function checkedPage(rule,fetchImpl,prior){
 const [url,digest,anchors,type,size,owner]=rule;
 if(type?.startsWith("image/")){const html=prior.get(owner);if(typeof html!=="string")throw Error("Missing exact image owner");if(!exactPhysical127PhotoLink(html,owner,url))throw Error("Changed exact linked photo");const response=await fetchSourceResponse(url,{headers:{accept:type},signal:AbortSignal.timeout(16000)},fetchImpl);if(response.status!==200||response.url!==url||response.headers.has("refresh")||(response.headers.get("content-type")??"").split(";")[0]!==type){await response.body?.cancel();throw Error("Wrong exact photo representation");}const bytes=await readSourceResponse(response,"bytes");if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact photo");return bytes;}
 if(type==="pdf"){const bytes=await readNordicVisitorDocument(url,fetchImpl);if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact physical document "+url);return bytes;}
 const html=await fetchNordicSource(url,{fetchImpl,retries:0});
 const p=url==="https://www.ebic.dk/faciliteter/svoemmehallen/"?reviewedArticleFingerprint(html,url):nordicPageFingerprint(html,url);
 // This site's visible contact card sits outside the fingerprinted article.
 if(url==="https://www.haderslevic.dk/cafe-hic"&&!exactPhysical127CafeLocation(html))throw Error("Changed exact separate cafe location");

 let actual=p.digest;
 if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i)throw Error("Changed exact physical scope "+url);actual=hash(p.text.slice(i,j+z.length));}
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical127(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[],prior=new Map();for(const page of r.pages){prior.set(page[0],await checkedPage(page,fetchImpl,prior));d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical127Readers=new Map(danishScopedPhysical127Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical127(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical127(section,review,source){
 const r=danishScopedPhysical127Reviews.find(x=>x.sectionId===section.id);
 const exactAddress=section.address===r?.destination[4];
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||!exactAddress||!(section.website===r.website)||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical127ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
