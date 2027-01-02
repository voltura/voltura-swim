import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const website="https://faxehallerne.dk/";
const owner="https://faxehallerne.dk/faxe_svoemmehal/";
const destination=["Faxe Svømmehal","","320","Faxe Svømmehal","Rådhusvej 6A, 4640 Faxe","indoor",false];
const url="https://faxenetavis.dk/wp-content/uploads/sites/2/2016/06/Handlingsplan-Sundhedspolitisk-strategi-Faxe-Kommune-2016-2019.pdf";
const pages=[
 [owner,"8f48ec387cb007dcebdac4558065706c99063afd9a00b6239f6a28db13e3f505"],
 ["https://www.visitdenmark.dk/danmark/explore/faxe-svoemmehal-gdk1059061","4eae5ee9de12bfce2b7fbf030f0fbb7057544af4289fc595cbeca62eb57f2ae7"],
 ["https://www.defendereurope.com/en/references.aspx","797db07ac1cccbc2f69c5aea7aa4389d88db183454ece46dfdc390c48e63daf1"],
 [url,"68315e2187afd654ecfff71445ff4615e70c68909e8dcdc5e28982b1cfa87113","pdf",165731]
];
// The owner explains its detailed current water inventory and the common
// teaching/children's circulation system. Official DMO confirms the same.
// A municipal 2016 action plan p2 explicitly names both water-treatment
// groups, and the installing supplier lists the completed pair of filters.
// No inference from number of filters alone or about integrated jets.
export const faxePool135Tuple=pages.map(x=>x[1]);
export const faxePool135Review={
 sectionId:"dk-faxe-svoemmehal",website,destination,url,checkedAt:"2027-01-02T02:42:00Z",
 digest:hash(JSON.stringify(faxePool135Tuple)),faxePool135:true,
 validTo:"2027-06-30",until:"2027-06-30T22:00:00Z",absent:["hotTub"],
 amenities:{hotTub:"Faxehallernes aktuelle samlede bassinbeskrivelse omfatter 25-meterbassinet og undervisnings- og soppebassinerne, som har fælles vandbehandling. VisitDenmark beskriver de samme bassinområder. Kommunens handlingsplan fra 2016, side 2, afgrænser moderniseringen til svømmebassinet og undervisnings-/soppebassinet; den installerende leverandør dokumenterer to leverede systemer."},
 amenityGuidance:{hotTub:"Faxe Svømmehals dokumenterede almindelige bassinområder omfatter 25-meterbassinet og de varme undervisnings- og soppebassiner, men ikke et særskilt varmt spabad. Undervisnings- og soppeområderne har fælles vandbehandling. Dette gælder ikke andre afdelinger eller eventuelle integrerede dyser og er ikke en garanti for drift på besøgsdagen."}
};
export async function readFaxePool135(requested,fetchImpl=fetch){
 if(requested!==url)throw Error("Wrong Faxe physical proof");
 const values=[];
 for(const [address,digest,type,size] of pages){
  if(type==="pdf"){
   const b=await readNordicVisitorDocument(address,fetchImpl);
   if(b.length!==size||hash(b)!==digest)throw Error("Changed Faxe complete treatment scope");
  }else{
   const html=await fetchNordicSource(address,{fetchImpl,retries:0});
   if(reviewedArticleFingerprint(html,address).digest!==digest)throw Error("Changed exact Faxe pool scope");
  }
  values.push(digest);
 }
 return Buffer.from(JSON.stringify(values));
}
export function recordFaxePool135(section,review,source,evaluatedAt=source.checkedAt){
 const r=faxePool135Review;
 if(!isDeepStrictEqual(r,review)||source.url!==r.url||section.id!==r.sectionId||section.name!==destination[3]||
    section.address!==destination[4]||section.website!==website||section.environment!==destination[5]||Boolean(section.reservationOnly)!==destination[6]||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until)))return false;
 if(section.poolCount!==undefined&&section.poolCount!==2)return false;
 if(!isDeepStrictEqual(section.pools?.map(p=>p.name),["25 m bassin","Undervisnings- og soppebassin"])||section.pools[0].length!==25)return false;
 if(!isDeepStrictEqual(section.amenities.hotTub,{available:null}))return false;
 section.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance.hotTub};
 return true;
}
