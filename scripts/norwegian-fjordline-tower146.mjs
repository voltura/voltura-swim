import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The 2026 facility profile, created with the club that owns the 2024 building,
// explicitly inventories the entire built wet scope. Four visibly linked club
// photos cover both named basins from opposing angles: no fixed elevated diving
// tower; low racing starts and ladders are not diving towers.
export const fjordlineTower146={
  sectionId:"no-fjord-line-hallen",website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
  destination:["Fjord Line-hallen","Eigersund kommune","1101","Fjord Line-hallen","Sjukehusveien 26, 4373 Egersund","indoor",false],
  location:[58.4650022,6.0141288],
  url:"https://www.godeidrettsanlegg.no/forbildeanlegg/fjordline-hallen",
  checkedAt:"2027-01-02T07:35:11.576Z",articleCheckedAt:"2027-01-02T07:34:35.930Z",
  digest:"e2b076286e01bbfbe285fa4791b38d25ca2639bd8fe2a50fab283c69338bab6d",
  proofs:["Konkurransebasseng 25 × 21 meter med 8 baner","Opplæringsbasseng 12,5 × 9,5 meter med hev- og senkbar bunn"],
  owner:{url:"https://fjordlinehallen.no/anlegget/",checkedAt:"2027-01-02T07:34:56.189Z",digest:"0a187742cc09bfd464d71f7da6d53dfcc1f777aaeed1d858acb62830f0598fe4"},
  operator:{checkedAt:"2027-01-02T07:35:45.829Z",digest:"d0e5cfa151fa5a7efd08b3c8c458bc1846bf5107f2e61a8366798442180b7e41"},
  gallery:[
   {path:"original-B0243BB2-8965-4966-B92A-FF63BEEE8101.jpeg?h=6ed29725&itok=dMjdUA1_",checkedAt:"2027-01-02T07:35:11.359Z",bytes:974010,sha256:"1ada70972847f01e4186119313738369144464f3fa038f8aab304f3bec6fc221"},
   {path:"original-4CD776F0-F199-4526-B25F-83E09121CB7E.jpeg?h=8b9b5e63&itok=YsBHscR_",checkedAt:"2027-01-02T07:35:11.436Z",bytes:961650,sha256:"1fc658fa2e0e02bb0ed8a94265af63639198e42b7cd75ed760325a1819b07741"},
   {path:"original-B8A7AFA0-9020-4565-9CDC-2D8ECC5DC276.jpeg?h=b5b604f6&itok=SzXYirXE",checkedAt:"2027-01-02T07:35:11.509Z",bytes:858017,sha256:"2519073c28afbb690860012d0cde49a277d5e2d84deff7616fc9e7a2194379e2"},
   {path:"original-0A9F334E-0817-40FE-8953-6D4841883200.jpeg?h=1c850651&itok=fQJomJF2",checkedAt:"2027-01-02T07:35:11.576Z",bytes:964032,sha256:"6a7330b7e5154927ec1ccb870b70dad29b1bc80effc3bda674cac07c9f3fe5aa"}
  ].map(v=>({...v,url:"https://www.godeidrettsanlegg.no/sites/default/files/styles/article_header_image/public/bilder/"+v.path})),
  guidance:"Den komplette anleggsbeskrivelsen fra 2026, utarbeidet med Egersund Svømmeklubb, og klubbens bilder av begge ferdige basseng dokumenterer Fjord Line-hallen uten eget fast hevet stupetårn. Dagens eier og kommune bekrefter samme anlegg på Lagård. Lave startblokker er ikke stupetårn. Dette gjelder fysisk tårn, ikke regler, tillatelse eller sikkerhet for hopping/stup, eller dagens drift. Ny kontroll senest 30. juni 2027."
};
const r=fjordlineTower146;
function exactPools(s){return s.poolCount===undefined&&s.pools?.length===2&&s.pools.some(p=>p.name==="Konkurransebasseng"&&p.kind==="lap"&&p.length===25&&p.width===21)&&s.pools.some(p=>p.name==="Opplæringsbasseng"&&p.kind==="teaching"&&p.length===12.5&&p.width===9.5);}
export function applyFjordlineTower146(market,f,s,entry,time){
  const at=Date.parse(time);
  if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.operator.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
     !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
     f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
     !exactPools(s)||!exactPools(entry.section)||s.sources.poolMeasurements?.url!==r.url||
     s.amenities.divingTower!==undefined&&!same(s.amenities.divingTower,{available:null})||
     entry.section.amenities.divingTower!==undefined&&!same(entry.section.amenities.divingTower,{available:null}))return false;
  s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
  return true;
}
