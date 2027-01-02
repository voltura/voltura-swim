import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/narvik-svommehall/";
export const narvikGroups135={
 sectionId:"no-narvik-svommehall",website,url:"https://www.narviksvommeklubb.no/p/8967/svoemmetrening",checkedAt:"2027-01-02T02:39:18.776Z",
 sha256:"c43376c38b3cb17574ab1066be5085d33e67558c4340ac81541c2f224df8304a",
 club:{url:"https://www.narviksvommeklubb.no/next/p/9227/kontaktinformasjon",checkedAt:"2027-01-02T02:39:29.805Z",sha256:"d656e0ddf4a2f056a1ebde9adf55a54b229c16a28ffaa5bd718c4d38e7c17fac"},
 owner:{url:website,checkedAt:"2027-01-02T02:39:30.438Z",sha256:"7cd0488d5dacf4413b5aad71ee15e70a7c2076c5b92249e9c473c8d606f3d06a"},
 announcement:{url:"https://www.narvik.kommune.no/kunngjoringer/tester-ny-digital-bookinglosning-for-fire-kommunale-bygg.12297.aspx",checkedAt:"2027-01-02T02:46:15.995Z",sha256:"827b4b5187b4a810787fd4e347b51d1131cb38f102b8ee434d15e8965000433b"},
 listing:{url:"https://narvik.aktiv-kommune.no/bookingfrontend",checkedAt:"2027-01-02T02:48:32.709Z",digest:"cabf8b882dc85e24cdd1c338b1f92edf192514206109e2e677276db33cafc130",scope:"Idrettens Hus · Brugata 8 · Beskrivelse (visible public page)"},
 destination:["Narvik svømmehall","Narvik kommune","1806","Narvik svømmehall","Brugata 8, 8517 Narvik","indoor",false],
 location:[68.442018,17.4183512],
 guidance:"Narvik Svømmeklubb publiserer organiserte svømmetreninger med trenere for ulike ferdighetsnivåer. Klubben holder til på Idrettens Hus, der kommunens nye utleieoversikt uttrykkelig oppgir Narvik svømmehall som arena for organisert trening. Avklar medlemskap, nivå, sesong og neste trening med klubben; ikke ordinær publikumsbading. Ny kontroll senest 31. mai 2027."
};
export function applyNarvikGroups135(market,f,s,entry,checkedAt){
 const r=narvikGroups135,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.listing.checkedAt)||at>=Date.parse("2027-05-31T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==website||entry.facility.directory!==website||!isDeepStrictEqual(s.amenities.classes,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-31",guidance:r.guidance};
 for(const link of [{title:"Narvik Svømmeklubb – organiserte treningsgrupper",url:r.url},{title:"Kommunal anleggsbeskrivelse · Idrettens Hus",url:r.listing.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
