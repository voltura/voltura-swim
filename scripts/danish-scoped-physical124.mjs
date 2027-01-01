import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T21:44:00Z";
const rows=[
 {
  "sectionId": "dk-bagsvaerd-svoemmehal",
  "website": "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/aabningstider-for-bagsvaerd-svoemmehal",
  "destination": [
   "Bagsværd Svømmehal",
   "Gladsaxe Idrætsanlæg",
   "159",
   "Bagsværd Svømmehal",
   "Værebrovej 158, 2880 Bagsværd",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin",
   "Modstrømsbassin",
   "Strandbredden",
   "Varmvandsbassin"
  ],
  "url": "https://idraet.gladsaxe.dk/aktiviteter/udetraening/bagsvaerd-svoemmehal",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/velkommen-til-bagsvaerd-svoemmehal",
    "9f3dafbbc0a574936d61e20185f40775fd8c4b0d258df005af1af8b6a197f474"
   ],
   [
    "https://idraet.gladsaxe.dk/aktiviteter/udetraening/bagsvaerd-svoemmehal",
    "ca7fbbb16e66d55d142c476b661d0c50492a83001ebbd1419a9f03418b146bca"
   ],
   [
    "https://gladsaxe.dk/borger/fritid-og-oplevelser/leg-og-motion-i-byens-rum",
    "00490012f673724868960c9f1cc6d0fa534d4dce57a7e4ec111b36527fcf0a05"
   ]
  ],
  "amenities": {
   "gym": "Kommunens aktuelle svømmehalsbeskrivelse henviser til det udendørs træningsområde bag svømmehallen; den særskilte anlægsbeskrivelse dokumenterer OCR-redskaber, rig, hytte og træningskasser med funktionelt udstyr."
  },
  "amenityGuidance": {
   "gym": "Bag Bagsværd Svømmehal ligger det kommunale udendørs træningsområde med faste OCR-/motionsredskaber. Træningskasserne med bl.a. kettlebells og medicinbolde kræver særskilt adgangsbrik (den offentliggjorte engangspris er 150 kr.; bekræft aktuelle vilkår). Ingen indendørs fitnessfacilitet eller inklusion i svømmebilletten er dokumenteret."
  },
  "absent": []
 },
 {
  "sectionId": "dk-stevnsbadet",
  "website": "https://www.stevns.dk/oplev-stevns/fritid-and-foreningsliv/stevnsbadet",
  "destination": [
   "Stevnsbadet",
   "Stevns Kommune",
   "336",
   "Stevnsbadet",
   "Parkvej 2, 4660 Store Heddinge",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin",
   "Soppebassin",
   "Børnebassin",
   "Varmtvandsbassin",
   "Varmvandsbassinet"
  ],
  "url": "https://www.archdaily.com/399045/the-cliff-mangor-and-nagel",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://www.archdaily.com/399045/the-cliff-mangor-and-nagel",
    "9977e16d138babadf01084f75d9823557b503de7b7f26c9db3d5ae924ecc5680"
   ],
   [
    "https://images.adsttc.com/media/images/51d9/ecf8/e8e4/4ed5/3800/0081/medium_jpg/GROUND_FLOOR_PLAN.jpg?1373236463",
    "05ebfb8e46c8603e1307d49d7e24286fdd0643b47835e0e8fbc8ea2eb7c260c8",
    null,
    "image/jpeg",
    32393,
    "https://www.archdaily.com/399045/the-cliff-mangor-and-nagel"
   ],
   [
    "https://images.adsttc.com/media/images/51d9/ecf8/e8e4/4ebb/5000/00b3/medium_jpg/SECTION.jpg?1373236466",
    "dcf4725fea8852f05c548a592a0832b1628d146415639077abf44f9e2e8d04bf",
    null,
    "image/jpeg",
    8749,
    "https://www.archdaily.com/399045/the-cliff-mangor-and-nagel"
   ],
   [
    "https://www.stevns.dk/oplev-stevns/fritid-and-foreningsliv/stevnsbadet",
    "fb3c29a9eda80f91b81ccae9eae034701cff9685d85cfda8a5cce2f8cc663987",
    [
     "Stevnsbadets 4 bassiner",
     "Værd at vide om Stevnsbadet"
    ]
   ],
   [
    "https://aart.dk/projekter/stevnshallen",
    "712e2f83328f4b4407e4acc3f57b068ef6b47fbfb44d87d3e91b2ae09a405210"
   ]
  ],
  "amenities": {
   "gym": "Arkitektens publicerede plan og snit af det udførte Stevnsbadet afgrænser bassinbygningens gæstearealer; kommunens aktuelle oversigt bekræfter de fire bassiner, og arkitekten dokumenterer den separat tilbyggede Stevnshal."
  },
  "amenityGuidance": {
   "gym": "Stevnsbadets dokumenterede almindelige svømme- og wellnessbygning har ikke et særskilt tørt fitnesscenter. Den tilstødende Stevnshal med idræts- og multisale er en anden facilitet; svømmehallens øvrige aktiviteter og eventuel klubtræning er ikke afkræftet."
  },
  "absent": [
   "gym"
  ]
 },
 {
  "sectionId": "dk-dragoer-svoemmehal",
  "website": "https://www.dragoer.dk/hollaenderhallen/dragoer-svoemmehal",
  "destination": [
   "Dragør Svømmehal",
   "",
   "155",
   "Dragør Svømmehal",
   "Halvejen 3, 2791 Dragør",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin",
   "Øvebassin",
   "Varmtvandsbassin"
  ],
  "url": "https://www.dragoer.dk/media/pfndgp1m/svh-oversigtskort.png?rmode=max&width=709&height=709",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://www.dragoer.dk/hollaenderhallen/dragoer-svoemmehal",
    "e47fe6b15b74f3e4a64c55201847df83cf6686a196531e2ea45d4f03d793655f"
   ],
   [
    "https://www.dragoer.dk/hollaenderhallen/dragoer-svoemmehal/praktisk-information",
    "6aed061165394625261a3d8ac414b96a2f38be29db4abb4a9d0e8f50c0286409"
   ],
   [
    "https://www.dragoer.dk/media/pfndgp1m/svh-oversigtskort.png?rmode=max&width=709&height=709",
    "cbdd2b533e540bebee380b396178b149f30a4c36285659b7a9f1bae8f19218dd",
    null,
    "image/png",
    96604,
    "https://www.dragoer.dk/hollaenderhallen/dragoer-svoemmehal/praktisk-information"
   ],
   [
    "https://poleg.dk/pages/referencer",
    "9272e16a5b4a1dff936111acbc7e6b08b0e07efe2fa6a25d7936649c26c089dc"
   ],
   [
    "https://www.dragoer.dk/hollaenderhallen/hollaenderhallen/handicapadgang",
    "a04a7218d4ff98f26872a4a5f7550c16c3c54ff735faa99786e55621ff367d64"
   ],
   [
    "https://www.dsmf.info/",
    "a2a43594b6b82f076431a5aa90745cfbaff9cb4b5999805d217f3ab0e9556a97"
   ]
  ],
  "amenities": {
   "gym": "Kommunens aktuelle samlede officielle oversigtskort afgrænser det almindelige svømmebilletområde med tre bassiner, omklædning og saunaer. Den udførte bassininstallation bekræfter samme anlæg, og den separate motionsforening på samme adresse har medlemsadgang."
  },
  "amenityGuidance": {
   "gym": "Dragør Svømmehals dokumenterede almindelige billetområde har ikke et særskilt offentligt tørt fitnesscenter. Dragør Sports- og Motionsforening har et særskilt motionscenter i Hollænderhallen, hvor træningsadgang er forbeholdt medlemmer (andre kun med særlig tilladelse). Ingen adgang med svømmebilletten er dokumenteret; dette er ikke fravær af et fitnesscenter på hele adressen."
  },
  "absent": [
   "gym"
  ]
 },
 {
  "sectionId": "dk-emdrup-bad",
  "website": "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/emdrup-bad",
  "destination": [
   "Emdrup Bad",
   "Københavns Kommune",
   "101",
   "Emdrup Bad",
   "Bredelandsvej 20, 2100 København Ø",
   "indoor",
   false
  ],
  "poolNames": [
   "Motionsbassin",
   "Undervisningsbassin"
  ],
  "url": "https://kulturogfritidn.kk.dk/huse/lundehushallen",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/emdrup-bad",
    "fcbfdd07a496c44013d738a30d2d364535db3a57003764333356116ffd5073ff",
    [
     "Bassiner Bassin Mål M² Dybde °C",
     "Det sker"
    ]
   ],
   [
    "https://godadgang.dk/faktaark/emdrup-bad-8709/data",
    "b42e22ad81a1866d09adbeff643bdd7f6fbed2b8d65a4d1299b92e085af61d7f"
   ],
   [
    "https://kulturogfritidn.kk.dk/huse/lundehushallen",
    "f34a7ca458f0b418e535f44ed2cfb6141da202621cf38bb9cd85da627b7b00b7"
   ]
  ],
  "amenities": {
   "gym": "Den uafhængige onsite registrering dokumenterer et enkeltplans svømmeanlæg med to bassiner, omklædning og ankomstområde. Kommunens aktuelle facilitetsbeskrivelse bekræfter de to bassiner og den særskilte Lundehushal; lokaludvalgets besigtigelse i 2025 bekræfter den funktionelle adskillelse."
  },
  "amenityGuidance": {
   "gym": "Emdrup Bads dokumenterede almindelige etplans svømmehal har ikke et særskilt tørt fitnesscenter. Den selvstændige Lundehushal og skolen er andre faciliteter. Ingen påstand om planlagte fremtidige ændringer eller aktiviteter uden for svømmehallen."
  },
  "absent": [
   "gym"
  ]
 },
{
 "sectionId": "dk-hilleroedgade",
 "website": "https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/hilleroedgade",
 "destination": [
  "Hillerødgade Bad og Hal",
  "Københavns Kommune",
  "101",
  "Hillerødgade Bad og Hal",
  "Sandbjerggade 35, 2200 København N",
  "indoor",
  false
 ],
 "poolNames": [
  "Motionsbassin"
 ],
 "url": "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/hilleroedgade/udlejning-af-idraetsfaciliteter?language=da",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T21:50:00Z",
 "pages": [
  [
   "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/hilleroedgade",
   "9137c981f956263eb2adc512ef3c93bd990c3f0cd704f19778f4138c8a5dbd28",
   [
    "Bassin Bassin Mål M² Dybde °C",
    "Det sker"
   ]
  ],
  [
   "https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/hilleroedgade/udlejning-af-idraetsfaciliteter?language=da",
   "ace866392953527954ff37526ed37b542d4db030c139c45a561209f24255773f"
  ],
  [
   "https://www.kk.dk/sites/default/files/2025-07/Facilitetsoversigt%20med%20gebyr%20-%202025_0.pdf",
   "534c20abb7353f84f21e960047a3eba933900057d029e3bb6512377afa772b7c",
   null,
   "pdf",
   1105501
  ]
 ],
 "amenities": {
  "gym": "Kommunens aktuelle komplette bade- og idrætsfaciliteter og særskilte lejevilkår stemmer med den formelle facilitetsoversigt fra juli 2025, s. 24, som dokumenterer svømmebassin, bordtennislokale, idrætshal og spejlsal."
 },
 "amenityGuidance": {
  "gym": "Hillerødgade Bad og Hals dokumenterede almindelige gæste- og udlejningsfaciliteter har ikke et særskilt offentligt fitnesscenter med træningsmaskiner. Bordtennisbordene kan bookes særskilt efter operatørens vilkår; idrætshallen og spejlsalen er ikke til privat udlejning. Dette udelukker ikke foreningsaktiviteter eller adgang til andre lokaler for klubbens medlemmer. Ingen pris fra den historiske facilitetsoversigt anvendes."
 },
 "absent": [
  "gym"
 ]
},
{
 "sectionId": "dk-kastrup-sobad",
 "website": "https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/kastrup-sobad/",
 "destination": [
  "Kastrup Søbad",
  "Tårnby Kommune",
  "185",
  "Kastrup Søbad",
  "Amager Strandvej 301, 2770 Kastrup",
  "outdoor",
  false
 ],
 "poolNames": [
  "Afgrænset søbad i Øresund"
 ],
 "url": "https://eumiesawards.com/heritageobject/kastrup-sea-bath/",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T21:55:00Z",
 "pages": [
  [
   "https://www.oplevtaarnby.dk/brugbyen/kastrups%C3%B8bad/1350",
   "9583d096912f75ed870a295a0ca805562d18e8b17f1b228b0e68495ebc5935a4"
  ],
  [
   "https://eumiesawards.com/heritageobject/kastrup-sea-bath/",
   "3af20eccada8d144c6d2cc8e4a63acc55b88b43e28aaf73276c59c2b4c624310"
  ],
  [
   "https://dac.dk/magazine/steder/kastrup-sobad-badekonkylie-med-5-meter-hojt-udspringstarn-278",
   "7809fdc662d21b888d87389d49e5753f8f9b4e8b4e7f5eef179673961542ff60"
  ]
 ],
 "amenities": {
  "cafe": "Dansk Arkitektur Center oplyser udtrykkeligt, at Kastrup Søbad ikke selv har café eller iskiosk. Den udførte arkitektbeskrivelse af søbadet og servicebygningen samt kommunens aktuelle gæsteoversigt bekræfter det samme anlæg."
 },
 "amenityGuidance": {
  "cafe": "Der er ikke en café eller iskiosk på selve Kastrup Søbad ifølge Dansk Arkitektur Center. De nærliggende serveringssteder ved Amager Strandpark ligger separat; ingen garanti for deres aktuelle åbningstid eller eventuelle sæsonboder."
 },
 "absent": [
  "cafe"
 ]
},
{
 "sectionId": "dk-odense-havnebad",
 "website": "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad",
 "destination": [
  "Odense Havnebad",
  "Odense Idrætspark",
  "461",
  "Odense Havnebad",
  "Gamle Havnekaj 3, 5000 Odense C",
  "outdoor",
  false
 ],
 "poolNames": [
  "Motionsbassin"
 ],
 "url": "https://www.visitodense.dk/odense-havnebad-gratis-svoemmetur-gdk1080932",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T21:55:00Z",
 "pages": [
  [
   "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad",
   "f45c682e70bfe6eef3a61fd07909de507e32331933c60d1da274fdbb2cf323c9",
   [
    "Hvor kommer vandet fra?",
    "Muligheder for opbevaring"
   ]
  ],
  [
   "https://www.odense.dk/presse/pressemeddelelser/pressemeddelelser-2017/praemiering-af-godt-og-smukt-byggeri-2017",
   "cd8a1263917e4a5010c5b96de5523690ccbe33514baeb1b85ab883de8f7ee48f"
  ],
  [
   "https://www.visitodense.dk/odense-havnebad-gratis-svoemmetur-gdk1080932",
   "b3b99c3bca9978d7ba7784f6f920fd63ed244ca3eddb5f37142afc2bec0c4ab8"
  ],
  [
   "https://www.visitodense.com/odense-harbour-marina-gdk1083500",
   "782c8c026e19af53c9af1707f3dcb98354dd196b2eb98b15ff1564042cee2411"
  ]
 ],
 "amenities": {
  "cafe": "Den kommunale præmiering af det udførte havnebad angiver alle pavillonerne til omklædning, bad, sauna og kontor; den aktuelle operatør og destinationsbeskrivelse dokumenterer samme anlæg. Den aktuelle havneoversigt placerer spisesteder særskilt på land."
 },
 "amenityGuidance": {
  "cafe": "Det dokumenterede afgrænsede pramformede Odense Havnebad har ikke et særskilt caféserveringssted i badeanlægget. De særskilte restauranter og caféer ved Odense Havn er ikke omfattet; ingen påstand om midlertidigt salg eller nærliggende steder."
 },
 "absent": [
  "cafe"
 ]
},
{
 "sectionId": "dk-sluseholmen",
 "website": "https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/sluseholmen",
 "destination": [
  "Havnebadet Sluseholmen",
  "Københavns Kommune",
  "101",
  "Havnebadet Sluseholmen",
  "Ben Websters Vej 69, 2450 København SV",
  "outdoor",
  false
 ],
 "poolNames": [
  "Motionsbassin",
  "Lege- og soppebassin",
  "Børne- og ungdomsbassin"
 ],
 "url": "https://www.badekompagniet.com/om-havnebadet",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T21:55:00Z",
 "pages": [
  [
   "https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/sluseholmen",
   "62ec55f041ce739759299a068984c8cdf2db06f36d6f375dad3abe104477f6f0"
  ],
  [
   "https://www.badekompagniet.com/om-havnebadet",
   "c8a786507aeff59320b45372dbe346450621dd3568ef6fac2bb96cb190c92576"
  ],
  [
   "https://danielsen.eu/project/koralbadet/",
   "eb3beaf514acee7eb49823015f6457f17bd5056c27f9c087a8bcf9467727839c"
  ],
  [
   "https://danielsen.eu/content/uploads/2-site-plan-1680x980.jpg",
   "b4ca6a5f53336bdccc507a418abd5cdab255c83cb7fe727385b147ef73f2cae8",
   null,
   "image/jpeg",
   154062,
   "https://danielsen.eu/project/koralbadet/"
  ],
  [
   "https://www.visitcopenhagen.com/copenhagen/planning/sluseholmen-harbour-bath-gdk713181",
   "a5214197c096345e87c0dd471ab79e084806517763d6160c2212d40c026ca547"
  ],
  [
   "https://files.guidedanmark.org/files/382/221309_Sluseholmen_Havnebad_Thomas_Hyrup_Christensen.jpg",
   "110656e992d0aa89c01a9527e14e321121bfca0958fea384bcda5398c04d4960",
   null,
   "image/jpeg",
   156744,
   "https://www.visitcopenhagen.com/copenhagen/planning/sluseholmen-harbour-bath-gdk713181"
  ]
 ],
 "amenities": {
  "cafe": "Den aktuelle badeforenings stedbeskrivelse angiver det dokumenterede servicehus alene til livredningspersonale, toiletter, depot og omklædning. Den aktuelle kommunale side, udførte anlægsplan og destinationsfoto bekræfter hele den samme badeanlægsstruktur."
 },
 "amenityGuidance": {
  "cafe": "Havnebadet Sluseholmens dokumenterede afgrænsede badeanlægsstruktur har ikke en særskilt café. Servicehuset er til livredningspersonale; de separate caféer og andre faciliteter på land eller omkring havnebadet er ikke omfattet. Ingen påstand om midlertidige salgsboder."
 },
 "absent": [
  "cafe"
 ]
}
];
// Emdrup independent October 2025 in-person site report, inspected 2027-01-01 p.3,8:
// https://bispebjerglokaludvalg.kk.dk/sites/default/files/2025-11/Lundehuset%20m%C3%B8dested%20endelig%20version%2014-10-2025_03.pdf
// PDF 9919161 bytes SHA256 9a33117e486ba1e5c8200200cf2d6fbee98d9ff91fb70428988a2aa9b601fe00.
// Static corroboration only; ordinary refresh uses the smaller live audit and municipal pages.
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical124Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical124Reviews=rows.map(r=>({sectionId:r.sectionId,...(r.facilityId&&{facilityId:r.facilityId}),website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt:r.checkedAt??checkedAt,digest:hash(JSON.stringify(scopedPhysical124Tuples[r.sectionId])),danishScopedPhysical124ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
export function exactPhysical124PhotoLink(html,owner,url){
 const $=load(html);let linked=false;
 $("img,source").each((_,e)=>{for(const attr of ["src","srcset","data-src","data-srcset"]){const v=$(e).attr(attr);if(!v)continue;const candidate=v.split(/\s+/)[0].replace(/\)$/,"");try{if(new URL(candidate,owner).href===url)linked=true;}catch{}}});
 return linked;
}
async function checkedPage(rule,fetchImpl,prior){
 const [url,digest,anchors,type,size,owner]=rule;
 if(type?.startsWith("image/")){const html=prior.get(owner);if(typeof html!=="string")throw Error("Missing exact image owner");if(!exactPhysical124PhotoLink(html,owner,url))throw Error("Changed exact linked photo");const response=await fetchSourceResponse(url,{headers:{accept:type},signal:AbortSignal.timeout(16000)},fetchImpl);if(response.status!==200||response.url!==url||response.headers.has("refresh")||(response.headers.get("content-type")??"").split(";")[0]!==type){await response.body?.cancel();throw Error("Wrong exact photo representation");}const bytes=await readSourceResponse(response,"bytes");if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact photo");return bytes;}
 if(type==="pdf"){const bytes=await readNordicVisitorDocument(url,fetchImpl);if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact physical document "+url);return bytes;}
 const html=await fetchNordicSource(url,{fetchImpl,retries:0}),p=nordicPageFingerprint(html,url);
 let actual=p.digest;
 if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i)throw Error("Changed exact physical scope "+url);actual=hash(p.text.slice(i,j+z.length));}
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical124(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[],prior=new Map();for(const page of r.pages){prior.set(page[0],await checkedPage(page,fetchImpl,prior));d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical124Readers=new Map(danishScopedPhysical124Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical124(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical124(section,review,source){
 const r=danishScopedPhysical124Reviews.find(x=>x.sectionId===section.id);
 const exactAddress=section.address===r?.destination[4];
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||!exactAddress||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical124ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
