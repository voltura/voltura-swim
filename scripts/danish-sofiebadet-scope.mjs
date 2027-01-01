import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

export const sofiebadetScopeUrl="https://loa-fonden.dk/projekter/sofiebadet-paa-christianshavn/";
export const sofiebadetOwnerUrl="https://www.sofiebadet.dk/praktisk";
export const sofiebadetRealdaniaUrl="https://realdania.dk/projekter/sofiebadet";
export const sofiebadetScopeDigest="c9ba4b007eb784a94a551e9bf2c12ead009a41404b21032558bb39328586bbdc";
const sources=[
 {url:sofiebadetScopeUrl,digest:"04bc0527be0c8c2c0dc418caa3053d73e0da5fa8ba9f6172597f8567b2adc89b",proofs:["Det ombyggede badeanlæg består af 270 m²","Dette er indrettet med sauna, handicaptoilet og forskellige varme og kolde bade"]},
 {url:sofiebadetOwnerUrl,digest:"eaad69dbaddadd3b2b1b1de0fb1568e45940df4c11fdebece9fb19766f3b105b",proofs:["Vi har ikke pools eller boblebade.","findes også hvilerum og en lille økocafe med snacks og drikkevarer."]},
 {url:sofiebadetRealdaniaUrl,digest:"3f28089a61c408d43c131654a039cffef854c3d104f15971c84a9c3e8cf0f6dd",proofs:["I det centrale boilerrum er der indrettet en tyrkisk inspireret hamam","over den gamle kulkælder mod gården er der opført en lille udbygning med et varmtvandsbassin"]},
];
export const sofiebadetScopeProofs={
 gym:"Det fredede 270 m² badehus er indrettet til kurbade, omklædning, hamam, behandlinger og ophold; den aktuelle gæsteoversigt beskriver ikke et særskilt motionscenter.",
 divingTower:"Vi har ikke pools eller boblebade.",
};
const guidance={
 gym:"Det historiske badehus har ikke et særskilt motionscenter i de dokumenterede gæstefaciliteter. Private arrangementer kan omfatte yoga eller meditation; disse er ikke et motionscenter.",
 divingTower:"Sofiebadet oplyser selv, at det ikke har pools eller boblebade. Det historiske badehus har karbade og kurbad, ikke et fast udspringstårn.",
};
export function inspectSofiebadetScope(url,html){
 const source=sources.find(s=>s.url===url);
 if(!source)throw Error("Wrong Sofiebadet source");
 const p=nordicPageFingerprint(html,url);
 if(p.canonical!==url||p.digest!==source.digest||source.proofs.some(t=>!p.text.includes(t)))
  throw Error("Changed Sofiebadet facility scope");
 return p.digest;
}
export async function readSofiebadetScope(url,fetchImpl=fetch){
 if(url!==sofiebadetScopeUrl)throw Error("Wrong Sofiebadet scope source");
 const digests=[];
 for(const s of sources)digests.push(inspectSofiebadetScope(s.url,await fetchNordicSource(s.url,{fetchImpl,retries:0})));
 return Buffer.from(JSON.stringify(digests));
}
export const sofiebadetScopeReview={
 sectionId:"dk-sofiebadet",website:"https://www.sofiebadet.dk/spaoplevelser/kurbad",
 destination:["Sofiebadet","Sofiebadet","101","Sofiebadet","Sofiegade 15B, 1418 København K","indoor",false],
 url:sofiebadetScopeUrl,checkedAt:"2027-01-01T17:21:00Z",digest:sofiebadetScopeDigest,
 sofiebadetScopeValidTo:"2027-06-30",until:"2027-06-30T22:00:00Z",
 absent:["gym","divingTower"],amenities:sofiebadetScopeProofs,amenityGuidance:guidance,
};
// The current exact bathhouse inventory supplements two completed protected
// building project descriptions. No gym or tower claim about other premises,
// and no inference about the independently recorded private activity offers.
export function recordSofiebadetScope(section,review,source){
 if(section.id!==sofiebadetScopeReview.sectionId||section.name!=="Sofiebadet"||
  section.address!=="Sofiegade 15B, 1418 København K"||section.website!==sofiebadetScopeReview.website||
  section.environment!=="indoor"||section.reservationOnly||review.sectionId!==section.id||
  review.url!==sofiebadetScopeUrl||review.digest!==sofiebadetScopeDigest||source.url!==review.url||
  review.sofiebadetScopeValidTo!=="2027-06-30"||review.until!==sofiebadetScopeReview.until||
  review.checkedAt!==sofiebadetScopeReview.checkedAt||!(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||
  !(Date.parse(source.checkedAt)<Date.parse(review.until)))return false;
 let changed=false;
 for(const key of ["gym","divingTower"]){
  const current=section.amenities[key];
  if(current?.available!=null||current?.source||!review.absent?.includes(key)||
    review.amenities?.[key]!==sofiebadetScopeProofs[key]||review.amenityGuidance?.[key]!==guidance[key])continue;
  section.amenities[key]={available:false,source:{url:source.url,checkedAt:review.checkedAt},
   guidance:guidance[key],validTo:review.sofiebadetScopeValidTo};
  changed=true;
 }
 return changed;
}
