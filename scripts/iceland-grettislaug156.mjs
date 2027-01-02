import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.reykholar.is/is/stjornsysla/reykholahreppur/stofnanir/grettislaug",directory="https://laug.is/allar";
const municipal="https://www.reykholar.is/is/frettir/nytt-gufubad-bradum-tekid-i-notkun-vid-grettislaug",camp="https://parka.is/reykholahreppur/",regional="https://www.westfjords.is/is/upplifun/afthreying/sundlaugar/grettislaug";
export const grettislaug156={
 sectionId:"is-grettislaug",website,directory,destination:["Grettislaug Reykhólum","","4502","Grettislaug Reykhólum","Reykjabraut 12, 380 Reykhólahreppi","outdoor",false],
 url:camp,checkedAt:"2027-01-02T12:09:47.586Z",digest:"4cc82725be1a87253872dfa48c90e1c4cedc15eb8538f6bdbb33d955c8805fb1",
 municipal:{url:municipal,checkedAt:"2027-01-02T12:07:57.761Z",digest:"0c15f632f505582863c3b95ce0f7dbd71578068b57645e806fcbe5744dddc82c",announcement:"2025-07-30",delivery:"Barrel sauna delivered beside pool"},
 regional:{url:regional,checkedAt:"2027-01-02T12:07:59.097Z",digest:"6a6404b6f5466e8ef7b13c5a674bc241b0da449da87ce0f9a3587d5803c3a497"},
 poolPhoto:{url:"https://res.cloudinary.com/itb-database/image/upload/s--6UOVOf9n--/c_fill,dpr_auto,f_auto,h_600,q_auto:eco,w_800/v1/ServiceProviders/b705559237fc7aab03e5e2450fcc0969",sha256:"645d3ed274faae445d4989f2d8b8bf6ab4f07d957cfe416b9b943c86f53a01e0",scope:"Whole fenced pool, ordinary ladders and two tubs"},
 saunaPhoto:{url:"https://www.reykholar.is/static/files/_blob/orrzgmwo0c9npa9ohqmalo.jpg",sha256:"7e560b595e1c71d6b12f8fc142d329624bc70201d01d75690b89bcdd5466fac5",scope:"Municipal staff with delivered barrel beside exact pool"},
 fields:{
  sauna:{available:true,url:camp,checkedAt:"2027-01-02T12:09:47.586Z",guidance:"Reykhólahreppur birti 30. júlí 2025 frétt og myndir af nýrri saunatunnu sem var komin að Grettislaug á Reykhólum. Tjaldsvæðisskrá sveitarfélagsins fyrir sumarið 2026 staðfestir gufubað við sundlaugina. Þetta er sánaaðstaða við laugina; staðfestið núverandi opnun hennar og gjald hjá sundlauginni. Tímar tjaldsvæðisins eiga ekki við vetraropnun laugarinnar."},
  divingTower:{available:false,url:regional,checkedAt:"2027-01-02T12:07:59.097Z",guidance:"Markaðsstofa Vestfjarða birtir heildarmynd af afmörkuðu sundlaugarsvæði Grettislaugar á Reykhólum: ein 25 m útilaug, heitir pottar og venjulegir stigar við laugarkant. Enginn fastur upphækkaður stökkturn sést í þessu afmarkaða baðsvæði. Þetta er ekki staðfesting á leyfi til stökkva eða köfunar."}
 }
};
const pin=s=>s.poolCount===undefined&&same(s.location,[65.4460026,-22.2005759])&&[website,"https://laug.is/laug/grettislaug"].includes(s.sources?.facts?.url)&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m laug","lap",25]]);
const unknown=a=>a===undefined||same(a,{available:null})||same(a,{available:null,source:{url:website,checkedAt:"2026-12-10T21:30:00Z"}})||same(a,{available:null,source:{url:website,checkedAt:"2026-12-10T21:30:00.000Z"}});
export function applyGrettislaug156(market,f,s,entry,time){
 const r=grettislaug156,at=Date.parse(time);
 if(market!=="is"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,v] of Object.entries(r.fields))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:v.available,source:{url:v.url,checkedAt:v.checkedAt},validTo:"2027-06-30",guidance:v.guidance};changed=true;}
 return changed;
}
