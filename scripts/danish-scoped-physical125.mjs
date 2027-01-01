import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {matchesReviewWebsite} from "./nordic-review-destination.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T22:09:00Z";
const rows=[
 {
  "sectionId": "dk-jyderup-svoemmehal",
  "website": "https://xn--jyderupsvmmehal-eub.dk/",
  "destination": [
   "Jyderup Svømmehal",
   "",
   "316",
   "Jyderup Svømmehal",
   "Ellebjergvej 35, 4450 Jyderup",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin"
  ],
  "url": "https://xn--jyderupsvmmehal-eub.dk/historie/",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://xn--jyderupsvmmehal-eub.dk/svoemmehallen/",
    "273c1a3e59af5fedf7ec34f7ff1c4f1a64a8ff0b91879b5b180d9d93752f5e74"
   ],
   [
    "https://xn--jyderupsvmmehal-eub.dk/historie/",
    "f2ad7a9046da96eff2aa9a1cc5167cff65749c18a8af4b654d7ca52ac6402e7f"
   ],
   [
    "https://xn--jyderupsvmmehal-eub.dk/udlejning/",
    "a250c64b533f73e473ee19b2d2b6c27244b64a854c0539f179b9061398772e5d"
   ],
   [
    "https://holbaek.dk/kultur-og-fritid/anlaeg-og-faciliteter/svoemmehaller/jyderup-svoemmehal",
    "afdc10c292cc62114711f08bb95fcf8bd32ff2c40e378ea9ad139df7b33e9eb5",
    [
     "Der er altid skilt baner fra til at svømme på",
     "i skolernes efterårs- og vinterferie."
    ]
   ],
   [
    "https://www.visitdenmark.dk/danmark/explore/jyderup-svoemmehal-svoemmehal-med-30-grader-i-vandet-gdk1158884",
    "ac6b7b0fda70dcd7b800e7d3ff2334c107312cc4ae2754862fd2178b50e9d6d7"
   ]
  ],
  "amenities": {
   "hotTub": "Den aktuelle operatør beskriver det eneste 25 meter bassin; den udførte vandbehandlingsrenovering omfatter alle rør til og fra bassinet, og kommunens aktuelle side og destinationen bekræfter samme bassin.",
   "gym": "Den aktuelle operatør beskriver hele svømmehallen og særskilt klublokale til udlejning; gennemført teknisk renovering optager hele kælderen, med ventilation i to endebygninger. Kommunen og destinationen bekræfter anlæggets svømmeformål."
  },
  "amenityGuidance": {
   "hotTub": "Det dokumenterede almindelige 25-meterbassin i Jyderup Svømmehal har ikke et særskilt varmt boblebad. Det almindelige bassins temperatur og saunaen er andre oplysninger.",
   "gym": "Jyderup Svømmehals dokumenterede almindelige svømmeområde har ikke et særskilt tørt fitnesscenter. Det separat udlejede klublokale med lille køkken er ikke et omfattet fitnesscenter; ingen påstand om faciliteter uden for svømmehallen."
  },
  "absent": [
   "hotTub",
   "gym"
  ]
 },
 {
  "sectionId": "dk-moens-svoemmehal",
  "website": "https://www.moena.dk/svommehal",
  "destination": [
   "Møns Svømmehal",
   "Moena Mønshallerne",
   "390",
   "Møns Svømmehal",
   "Platanvej 40, 4780 Stege",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin",
   "Børnebassin"
  ],
  "url": "https://www.vordingborg.dk/kommunen/nyheder/2026/apr/nordea-fonden-uddeler-42-millioner-til-foreninger-i-vordingborg-kommune",
  "validTo": "2027-05-31",
  "pages": [
   [
    "https://www.moena.dk/svommehal",
    "1706c3dd49c1087dc112c517356d67cbb7eeb2e6b05eafa9d22902698a1a1c93",
    [
     "Bassiner & udstyr",
     "Sundhed & velvære"
    ]
   ],
   [
    "https://www.visitdenmark.dk/danmark/explore/moens-svoemmehal-gdk860051",
    "77934a8e215eb3ccacdb2fcbc707fd343d2bb5096983aa1117e205ed9a3b77c5"
   ],
   [
    "https://www.vordingborg.dk/kommunen/nyheder/2026/apr/nordea-fonden-uddeler-42-millioner-til-foreninger-i-vordingborg-kommune",
    "a9bc974adcf15c35bf3d235027a852c5e382d8a407e88c3607cc16b3e7887ac0"
   ]
  ],
  "amenities": {
   "hotTub": "Operatørens komplette bassinbeskrivelse og destinationens uafhængige total på to bassiner dokumenterer den eksisterende svømmehal; det kommunale projekt om redesign af eksisterende bassiner er fremtidigt. Den dokumenterede koldtvandstønde er ikke et varmt boblebad."
  },
  "amenityGuidance": {
   "hotTub": "Møns Svømmehals to dokumenterede eksisterende bassiner omfatter ikke et særskilt varmt boblebad. Saunaer, koldtvandstønde og koldtvandsbruser er andre faciliteter. Tjek den planlagte renovering og driftsstatus; dette gælder ikke det fremtidige anlæg."
  },
  "absent": [
   "hotTub"
  ]
 },
 {
  "sectionId": "dk-vig-svoemmehal",
  "website": "https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/vig/",
  "destination": [
   "Vig Svømmehal",
   "Odsherred Kommune",
   "306",
   "Vig Svømmehal",
   "Ravnsbjergvej 25, 4560 Vig",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin",
   "Varmtvandsbassin"
  ],
  "url": "https://www.visitodsherred.dk/turist/planlaeg-din-tur/vig-svoemmehal-gdk618694",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/vig/",
    "7311a0cec35ae58f610db7df92444971fe813da2c283724d0b78122fe1aa3c71",
    null,
    "odsherred-facilities",
    "Vig Svømmehal",
    "panel-b12e64cf-12c6-41a9-9529-ded4715d525d"
   ],
   [
    "https://www.visitodsherred.dk/turist/planlaeg-din-tur/vig-svoemmehal-gdk618694",
    "6827e005835eed1f149b455f1e9000ae386fdd8b189fa191b1e421364aa4949a"
   ],
   [
    "https://odsherredsvoemmeklub.dk/cms/TeamOverviewProgramList.aspx",
    "86654563f716c0a988b662b0d69eecde311248748d935ccc2f3d9bea316b56b3"
   ]
  ],
  "amenities": {
   "hotTub": "Kommunens aktuelle facilitetsoversigt og destinationsbeskrivelsen dokumenterer 25 meter multibassin og det særskilte lave varmtvandsbassin. Den aktuelle uafhængige klubbruger beskriver begge samme bassinrum ved Vig i sit holdprogram."
  },
  "amenityGuidance": {
   "hotTub": "Vig Svømmehals to dokumenterede almindelige bassiner omfatter ikke et særskilt varmt boblebad. Det lave varmtvandsbassin og saunaen er andre faciliteter; dette gælder ikke andre dele af kultur- og idrætscentret."
  },
  "absent": [
   "hotTub"
  ]
 },
 {
  "sectionId": "dk-asnaes-svoemmehal",
  "website": "https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/asnaes/",
  "destination": [
   "Asnæs Svømmehal",
   "Odsherred Kommune",
   "306",
   "Asnæs Svømmehal",
   "Teglværkskrogen 4, 4550 Asnæs",
   "indoor",
   false
  ],
  "poolNames": [
   "25 m bassin"
  ],
  "url": "https://www.pme.dk/referencer-1/asns-svmmehal",
  "validTo": "2027-06-30",
  "pages": [
   [
    "https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/asnaes/",
    "4faf735d5086b91be4b19eeb4302d03d2706fd620ba904254e25b4715c33bc0b",
    null,
    "odsherred-facilities",
    "Asnæs Svømmehal",
    "panel-66fc7828-70f6-4c93-a072-5248ac818811"
   ],
   [
    "https://www.pme.dk/referencer-1/asns-svmmehal",
    "2c8c0126e161c1b4a45f63605669ba5d364ddf4061169e497b741a9197d39e2a"
   ],
   [
    "https://www.kabi-entreprise.dk/asnaes-svoemmehal/",
    "36e5ec32331197c2685b080f56c66215dce7b334be52ba01b7a065d6988c98a3"
   ]
  ],
  "amenities": {
   "hotTub": "Kommunens aktuelle komplette bassinbeskrivelse identificerer 25 meter svømmebassin med sammenhængende børneområde. Den udførte elinstallation og den omfattende bygningsrenovering bekræfter samme hovedbassin og mindre børneområde."
  },
  "amenityGuidance": {
   "hotTub": "Asnæs Svømmehals dokumenterede almindelige bassin med sammenhængende børneområde omfatter ikke et særskilt varmt boblebad. Saunaen og eventuelle integrerede vandfunktioner er andre faciliteter; der er ikke påstået en særskilt ny børnebassinkonstruktion."
  },
  "absent": [
   "hotTub"
  ]
 },
{
 "sectionId": "dk-dgi-huset-vordingborg",
 "website": "https://dgihusetvordingborg.dk/",
 "destination": [
  "DGI Huset Vordingborg",
  "",
  "390",
  "DGI Huset Vordingborg",
  "Solbakkevej 42-56, 4760 Vordingborg",
  "indoor",
  false
 ],
 "poolNames": [
  "25 m bassin",
  "Familiebassin",
  "Terapibassin"
 ],
 "url": "https://danskfolie.dk/dgi-huset-vordingborg-2026/",
 "validTo": "2027-06-30",
 "checkedAt": "2027-01-01T22:17:00Z",
 "pages": [
  [
   "https://dgihusetvordingborg.dk/motion-idraet/vandhus-sauna/leje-af-vandhuset/",
   "844b14a86e144bea5aad21c5e59262e3dfbce178436f2b2de1f368d15c25a09b"
  ],
  [
   "https://dgihusetvordingborg.dk/om-os/historie/",
   "f62ac08aaba72839a049726c726bd7f658d2625a6113479e3e964c21316b7a44"
  ],
  [
   "https://danskfolie.dk/dgi-huset-vordingborg-2026/",
   "85cec86b8bbc51e3e6aafe76acd60573599ec6eb4f77d61a7180b25ea0fefea8"
  ]
 ],
 "amenities": {
  "accessible": "Operatørens aktuelle beskrivelse af Vandhuset til offentlig svømning angiver bassiner på 1. sal og omklædning i stueplan, med elevatorer fra både omklædning og reception. Den uafhængige entreprenørs udførte trappefornyelse i september 2026 bekræfter samme eksisterende bassinplan."
 },
 "amenityGuidance": {
  "accessible": "DGI Huset Vordingborg oplyser, at der er elevatorer fra både receptionen og omklædningsområdet til Vandhusets bassinplan på 1. sal. Spørg personalet før besøg om den konkrete adgangsvej, omklædning og hjælpemidler ved det enkelte bassin; adgang til selve vandet og selvstændig transfer er ikke dokumenteret."
 },
 "absent": []
}
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical125Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const danishScopedPhysical125Reviews=rows.map(r=>({sectionId:r.sectionId,...(r.facilityId&&{facilityId:r.facilityId}),website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt:r.checkedAt??checkedAt,digest:hash(JSON.stringify(scopedPhysical125Tuples[r.sectionId])),danishScopedPhysical125ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
export function exactPhysical125PhotoLink(html,owner,url){
 const $=load(html);let linked=false;
 $("img,source").each((_,e)=>{for(const attr of ["src","srcset","data-src","data-srcset"]){const v=$(e).attr(attr);if(!v)continue;const candidate=v.split(/\s+/)[0].replace(/\)$/,"");try{if(new URL(candidate,owner).href===url)linked=true;}catch{}}});
 return linked;
}
// Two explicitly linked, normally expandable public facilities panels; exact route, heading,
 // button identity and adjoining aria-controls panel are checked before hashing full visible text.
export function odsherred125FacilitiesDigest(html,url,heading,panel){
 const identities={"https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/vig/":["Vig Svømmehal","panel-b12e64cf-12c6-41a9-9529-ded4715d525d"],"https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/asnaes/":["Asnæs Svømmehal","panel-66fc7828-70f6-4c93-a072-5248ac818811"]};
 if(!isDeepStrictEqual(identities[url],[heading,panel]))throw Error("Wrong exact municipal facilities identity");
 const $=load(html),normal=x=>x.replace(/\s+/gu," ").trim();
 const main=$("main"),h=main.find("h1"),button=main.find("button.c-accordion-header").filter((_,e)=>normal($(e).text())==="Faciliteter");
 if(main.length!==1||h.length!==1||normal(h.text())!==heading||button.length!==1||button.attr("aria-controls")!==panel||button.parent().hasClass("c-accordion-group")!==true)throw Error("Changed exact municipal facilities heading");
 const body=button.next("div.c-accordion-panel");
 if(body.length!==1||body.attr("id")!==panel||main.find("[id]").filter((_,e)=>$(e).attr("id")===panel).length!==1)throw Error("Changed exact municipal facilities panel");
 return hash(normal(body.text()));
}
async function checkedPage(rule,fetchImpl,prior){
 const [url,digest,anchors,type,size,owner]=rule;
 if(type?.startsWith("image/")){const html=prior.get(owner);if(typeof html!=="string")throw Error("Missing exact image owner");if(!exactPhysical125PhotoLink(html,owner,url))throw Error("Changed exact linked photo");const response=await fetchSourceResponse(url,{headers:{accept:type},signal:AbortSignal.timeout(16000)},fetchImpl);if(response.status!==200||response.url!==url||response.headers.has("refresh")||(response.headers.get("content-type")??"").split(";")[0]!==type){await response.body?.cancel();throw Error("Wrong exact photo representation");}const bytes=await readSourceResponse(response,"bytes");if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact photo");return bytes;}
 if(type==="pdf"){const bytes=await readNordicVisitorDocument(url,fetchImpl);if(bytes.length!==size||hash(bytes)!==digest)throw Error("Changed exact physical document "+url);return bytes;}
 const html=await fetchNordicSource(url,{fetchImpl,retries:0});
 if(type==="odsherred-facilities"){if(odsherred125FacilitiesDigest(html,url,size,owner)!==digest)throw Error("Changed exact Odsherred facilities panel");return html;}
 const p=nordicPageFingerprint(html,url);
 let actual=p.digest;
 if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i)throw Error("Changed exact physical scope "+url);actual=hash(p.text.slice(i,j+z.length));}
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical125(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[],prior=new Map();for(const page of r.pages){prior.set(page[0],await checkedPage(page,fetchImpl,prior));d.push(page[1]);}return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical125Readers=new Map(danishScopedPhysical125Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical125(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical125(section,review,source){
 const r=danishScopedPhysical125Reviews.find(x=>x.sectionId===section.id);
 const exactAddress=section.address===r?.destination[4];
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||!exactAddress||!(section.website===r.website||section.id==="dk-vig-svoemmehal"&&matchesReviewWebsite(section,r.website))||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical125ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
