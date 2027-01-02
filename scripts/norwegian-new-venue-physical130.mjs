import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const rows=[
  {
    "sectionId": "no-breivikbotn-folkebad",
    "website": "https://www.hasvik.kommune.no/nyheter/2026-12-11-bassenget-er-na-i-orden-og-har-apnet-igjen",
    "destination": [
      "Breivikbotn folkebad",
      "Hasvik kommune",
      "5616",
      "Breivikbotn folkebad",
      "Fjellveien 6, 9593 Breivikbotn",
      "indoor",
      false
    ],
    "url": "https://www.hasvik.kommune.no/tjenester/idrett-og-friluft/basseng",
    "checkedAt": "2027-01-02T00:23:45Z",
    "validTo": "2027-06-30",
    "pages": [
      [
        "https://www.hasvik.kommune.no/tjenester/idrett-og-friluft/basseng",
        "c2282581393f4a51437127472fbdd850113003e429540ca28ab401b13a534de3"
      ],
      [
        "https://www.hasvik.kommune.no/nyheter/2026-12-11-bassenget-er-na-i-orden-og-har-apnet-igjen",
        "5438e20f98e2d8ef09943a2799a819182d363f534f152420a2020a0adcb7e129"
      ],
      [
        "https://www.hasvik.kommune.no/tjenester/idrett-og-friluft/idrettsanlegg",
        "238a167a2812aae5516bb56aae2652efaf3efdefd2260f9f15b41d548fb7fbf7"
      ]
    ],
    "amenities": {
      "hotTub": "Hasvik kommunes egen bassengside beskriver ved Breivikbotn skole et 12,5 × 8,5 meter basseng og et separat boblebasseng med plass til inntil åtte personer ved kortsiden. Kommunen meldte samme anlegg gjenåpnet 11. desember 2026 etter teknisk stans."
    },
    "amenityGuidance": {
      "hotTub": "Kommunen beskriver et separat boblebasseng ved kortsiden av hovedbassenget, med plass til inntil åtte personer. Avklar aktuell bruk og drift; vanntemperatur og inkludering i folkebad er ikke bekreftet."
    }
  },
  {
    "sectionId": "no-kyrksaeterora-svommehall",
    "website": "https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/svommehall-kyrksaeterora",
    "destination": [
      "Svømmehall Kyrksæterøra",
      "Heim kommune",
      "5055",
      "Svømmehall Kyrksæterøra",
      "Trondheimsveien 22B, 7200 Kyrksæterøra",
      "indoor",
      false
    ],
    "url": "https://www.heimsvommeklubb.no/svmmeskolen-1",
    "checkedAt": "2027-01-02T00:17:30Z",
    "validTo": "2027-01-31",
    "pages": [
      [
        "https://www.heimsvommeklubb.no/svmmeskolen-1",
        "c2c293f2830fe38205d62e4a923a370081fe875f72114735287c20da5aefcadb"
      ],
      [
        "https://www.heimsvommeklubb.no/aktiviteter",
        "39752b11a0867a8f207ee127a6590833c2348a906d2c7fe2d660f5379f60b4e6"
      ],
      [
        "https://www.heim.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/svommehall-kyrksaeterora",
        "fff137e00f094cfbcf530ee3585ec2ac57cac07497c522163f345c8ab8747563"
      ]
    ],
    "amenities": {
      "babysim": "Heim Svømme og Livredningsklubbs aktive aktivitetsoversikt viser babysvømming, og den særskilte aktivitetssiden oppgir Kyrksæterøra og alder 0–3 år. Kommunen har tidligere annonsert et eget babysvømmetilbud i samme hall."
    },
    "amenityGuidance": {
      "babysim": "Klubben oppgir babysvømming for barn 0–3 år på Kyrksæterøra. Avklar neste kurs, alder for den enkelte gruppen, påmelding og plass med klubben; januarøkter og eventuell utvidelse til Liabø er ikke bekreftet."
    }
  },
  {
    "sectionId": "no-skuret-sauna",
    "facilityId": "no-sandviken-sjobad",
    "website": "https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-felles-booking/",
    "destination": [
      "Sandviken Sjøbad",
      "AdO arena Drift AS",
      "4601",
      "Skuret Sauna",
      "Elsesro 56, 5042 Bergen",
      "indoor",
      true
    ],
    "url": "https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-felles-booking/",
    "checkedAt": "2027-01-02T00:07:00Z",
    "validTo": "2027-01-12",
    "from": "2027-01-04T23:00:00Z",
    "pages": null,
    "digest": "ea1f5a76818b3a8fa10478725dd547a058683f2c0e671af2ba4ca6ddff1fa5ed",
    "amenities": {
      "classes": "Operatørens bookingoversikt annonserer felles sauna med Aufguss, pust og myk bevegelse 5. og 12. januar, kl. 17.45–19.15. Den samme siden beskriver instruktørledede kombinerte yoga- og aufgussøkter i Skuret Sauna."
    },
    "amenityGuidance": {
      "classes": "Separat bestilte instruktørledede økter med Aufguss, pust og myk bevegelse, 5. og 12. januar 2027 kl. 17.45–19.15. Sjekk aktuell booking og ledige plasser; tilbudet er ikke ordinær drop-in eller inkludert i annen badstuebillett."
    }
  }
];
export const newVenue130Tuples=Object.fromEntries(rows.filter(r=>r.pages).map(r=>[r.sectionId,r.pages.map(p=>p[1])]));
export const norwegianNewVenue130Reviews=rows.map(({pages:_pages,validTo,...r})=>({...r,norwegianNewVenue130ValidTo:validTo,until:validTo+(r.from?"T23:00:00Z":"T22:00:00Z"),digest:r.digest??hash(JSON.stringify(newVenue130Tuples[r.sectionId]))}));
export async function readNorwegianNewVenue130(id,url,fetchImpl=fetch){
 const r=rows.find(x=>x.sectionId===id&&x.url===url&&x.pages);if(!r)throw Error("Wrong exact new venue source");
 const d=[];for(const [address,digest] of r.pages){const html=await fetchNordicSource(address,{fetchImpl,retries:0});if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed exact new venue source "+address);d.push(digest);}
 return Buffer.from(JSON.stringify(d));
}
export const norwegianNewVenue130Readers=new Map(norwegianNewVenue130Reviews.filter(r=>newVenue130Tuples[r.sectionId]).map(r=>[r.sectionId,(url,fetchImpl)=>readNorwegianNewVenue130(r.sectionId,url,fetchImpl)]));
const oldBreivik=[{name:"Basseng",kind:"leisure"}];
const measuredBreivik=[{name:"Basseng",kind:"leisure",length:12.5,width:8.5},{name:"Boblebasseng",kind:"leisure"}];
export function recordNorwegianNewVenue130(s,review,source,evaluatedAt=source.checkedAt){
 const r=norwegianNewVenue130Reviews.find(x=>x.sectionId===s.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||s.name!==r.destination[3]||s.address!==r.destination[4]||s.website!==r.website||s.environment!==r.destination[5]||Boolean(s.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)>=Date.parse(r.from??r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 const breivik=s.id==="no-breivikbotn-folkebad";
 if(breivik&&!isDeepStrictEqual(s.pools,oldBreivik)&&!isDeepStrictEqual(s.pools,measuredBreivik))return false;
 if(s.id==="no-skuret-sauna"&&s.pools.length!==0)return false;
 if(s.id==="no-kyrksaeterora-svommehall"&&!s.pools.some(p=>p.name==="Basseng"))return false;
 let changed=false;
 const [key]=Object.keys(r.amenities),prior=s.amenities[key];
 if(prior?.available==null&&!prior?.source){s.amenities[key]={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.norwegianNewVenue130ValidTo,guidance:r.amenityGuidance[key]};changed=true;}
 if(breivik&&isDeepStrictEqual(s.pools,oldBreivik)&&!s.sources.poolMeasurements){
   s.pools=structuredClone(measuredBreivik);s.sources.poolMeasurements={url:r.url,checkedAt:r.checkedAt};changed=true;
 }
 return changed;
}
