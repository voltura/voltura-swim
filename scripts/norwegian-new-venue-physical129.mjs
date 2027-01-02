import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const rows=[
  {
    "sectionId": "no-sandviken-sjobad",
    "website": "https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/sandviken-sjobad",
    "destination": [
      "Sandviken Sjøbad",
      "AdO arena Drift AS",
      "4601",
      "Sandviken Sjøbad",
      "Elsesro 56, 5042 Bergen",
      "outdoor",
      false
    ],
    "url": "https://adoarena.no/en/lessons-activities/sandviken-sjobad/skuret-sauna-private-booking-1/",
    "checkedAt": "2027-01-02T00:15:30Z",
    "validTo": "2027-06-30",
    "pages": [
      [
        "https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/sandviken-sjobad",
        "94238c59df122bff171197a4f7122d034d8d798fb3c27c3dd3971b4d99d3293b"
      ],
      [
        "https://www.visitbergen.com/ting-a-gjore/sandviken-sjobad-p1009983",
        "2cd0b3dabf18305f8b2004c150427fe220f2ac03a1313cabf2be2f850d9008b4"
      ],
      [
        "https://adoarena.no/en/lessons-activities/sandviken-sjobad/skuret-sauna-private-booking-1/",
        "96cc1c832f6722bcb56394201e6e5970d1d3cf9f8af0e63a27e00baf8f8c93aa"
      ]
    ],
    "amenities": {
      "relaxArea": "Kommunen og Visit Bergen beskriver plen til å ligge på ved sjøbadet. AdO beskriver gressområder for avslapning ved samme sjøbad."
    },
    "amenityGuidance": {
      "relaxArea": "Sjøbadet har offentlige gressområder for avslapning. Det gjelder uteområdene, ikke en innendørs salong eller tilgang til separat bestilt Skuret Sauna."
    },
    "absent": []
  },
  {
    "sectionId": "no-halsa-svommehall",
    "website": "https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/halsa-svommehall",
    "destination": [
      "Halsa svømmehall",
      "Heim kommune",
      "5055",
      "Halsa svømmehall",
      "Glåmsmyrvegen 63, 6683 Vågland",
      "indoor",
      false
    ],
    "url": "https://www.christienordang.no/prosjekt/halsa-svommehall",
    "checkedAt": "2027-01-02T00:08:00Z",
    "validTo": "2027-06-30",
    "pages": [
      [
        "https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/halsa-svommehall",
        "11762078ae7f22548748d484438eaf214f46feee2b3af8d4919018b67f79383d"
      ],
      [
        "https://www.christienordang.no/prosjekt/halsa-svommehall",
        "60ffe3155ab6556c7f8510a06ddd5cf7a0067b2be5ea951de6da2ba51888b3b2"
      ],
      [
        "https://kvanne.no/inspirasjon/halsa-svommehall/",
        "430243349da78058eccf2cac109ec5705e8ea205d7464ff6710678a318f8352c"
      ],
      [
        "https://www.heimsvommeklubb.no/omklubben",
        "d290245311f61b695eac3c99d96bfbebb2dd426ae6c2e714cc20cba2904ddc92"
      ]
    ],
    "amenities": {
      "hotTub": "Kommunens nåværende anlegg har opplæringsbasseng, treningsbasseng og badstue. Hovedentreprenørens fullførte prosjekt og dørleverandørens referanse bekrefter de to bassengene; klubbens bassengbeskrivelse bekrefter samme anlegg og lengdene."
    },
    "amenityGuidance": {
      "hotTub": "Den dokumenterte ordinære Halsa svømmehall har treningsbasseng og opplæringsbasseng, samt badstue, men ikke et separat varmt boblebad. Dette sier ikke noe om eventuelle andre nabofasiliteter."
    },
    "absent": [
      "hotTub"
    ]
  }
];
export const newVenue129Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const norwegianNewVenue129Reviews=rows.map(({pages:_pages,validTo,...r})=>({...r,norwegianNewVenue129ValidTo:validTo,until:validTo+"T22:00:00Z",digest:hash(JSON.stringify(newVenue129Tuples[r.sectionId]))}));
export async function readNorwegianNewVenue129(id,url,fetchImpl=fetch){
 const r=rows.find(x=>x.sectionId===id&&x.url===url);if(!r)throw Error("Wrong exact new venue source");
 const d=[];for(const [address,digest] of r.pages){const html=await fetchNordicSource(address,{fetchImpl,retries:0});if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed exact new venue source "+address);d.push(digest);}
 return Buffer.from(JSON.stringify(d));
}
export const norwegianNewVenue129Readers=new Map(norwegianNewVenue129Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readNorwegianNewVenue129(r.sectionId,url,fetchImpl)]));
export function recordNorwegianNewVenue129(s,review,source,evaluatedAt=source.checkedAt){
 const r=norwegianNewVenue129Reviews.find(x=>x.sectionId===s.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||s.name!==r.destination[3]||s.address!==r.destination[4]||s.website!==r.website||s.environment!==r.destination[5]||Boolean(s.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 const halsa=s.id==="no-halsa-svommehall",parts=halsa?["Treningsbasseng","Opplæringsbasseng"]:[];
 if(!isDeepStrictEqual(s.pools.map(p=>p.name),parts))return false;
 if(halsa&&(s.pools[0].length!==25||s.pools[1].length!==12.5))return false;
 let changed=false;
 const [key]=Object.keys(r.amenities),prior=s.amenities[key];
 if(prior?.available==null&&!prior?.source){s.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.norwegianNewVenue129ValidTo,guidance:r.amenityGuidance[key]};changed=true;}
 // The composite includes both prior club measurements and the completed
 // contractor's exact 25 x 8 m training pool. No other dimensions change.
 if(halsa&&s.pools[0].width===undefined&&s.sources.poolMeasurements?.url==="https://www.heimsvommeklubb.no/omklubben"&&s.sources.poolMeasurements.checkedAt==="2027-01-01T22:13:30.768Z"){
   s.pools[0].width=8;s.sources.poolMeasurements={url:r.url,checkedAt:r.checkedAt};changed=true;
 }
 return changed;
}
