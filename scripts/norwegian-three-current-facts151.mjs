import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T10:06:54.472Z",validTo="2027-06-30";
const fauske="https://www.fauske.kommune.no/tjenester/kultur-og-fritid/svommehaller",mjos="https://www.ringsaker.kommune.no/tjenester/kultur-natur-og-fritid/idrett-og-friluftsliv/svommebasseng/mjosbadet-i-brumunddal";
const huseby="https://www.trondheim.kommune.no/tema/kultur-og-fritid/lokaler/husebybadet/",actic="https://www.actic.no/informasjon-trondheim/";
export const threeCurrentFacts151=[
 {sectionId:"no-fauskebadet",website:fauske,directory:"https://svom.no/svommehaller",destination:["Fauskebadet","Fauske kommune","1841","Fauskebadet","Kirkeveien 32, 8200 Fauske","indoor",false],location:[67.25892,15.39034],pools:[["25 m basseng",25],["Terapibasseng",undefined],["Plaskebasseng",undefined]],field:"divingTower",url:fauske,checkedAt,validTo,
 witnesses:[
  {url:fauske,checkedAt:"2027-01-02T10:06:35.563Z",digest:"729f264e88f59c951cd9b51a8b3515f0f26f2ef89e0349c09043ca7cc7ad8d98",proof:"25 m basin, therapy pool, paddling and hot tub"},
  {url:"https://www.fauske.kommune.no/nyheter-forside/2026-10-30-fauskebadet-apner-igjen",checkedAt:"2027-01-02T10:06:35.522Z",digest:"9c375364e7d0c7f952903afc8e8565088f20e418669f5e7b97e89915b9abe979",proof:"Reopening November 2026 after technical works"},
  {url:"https://www.visitfauske.no/fauskebadet",checkedAt:"2027-01-02T10:05:16.459Z",digest:"d025486a94a32f9d6ac0c5ee9ac571f4579982d0013081c8fdac8c01f28f7788"}
 ],gallery:[
 {url:"https://www.fauske.kommune.no/images/200.a7711141976258400613f63/1749731196030/Basseng.jpg",bytes:136833,sha256:"98d66e78f0e264c2824830bf2eb0e95aca8714a00470f025a2f25da9ea873a42"},
 {url:"https://images.squarespace-cdn.com/content/v1/663b57579c518e42abe7b8d5/b3c6c5fa-8590-4256-aa6d-bf8275d36139/DSC_7594-Edit-5+%281%29.jpg",bytes:886624,sha256:"855e3b836b6c4a62012a5b8f4fdfb62fe4e7d23fb71e998c7f88bf1789cb42f9"},
 {url:"https://images.squarespace-cdn.com/content/v1/663b57579c518e42abe7b8d5/dbb0ebe1-d98c-4196-8408-733445d52a4e/DSC_7585-Edit-4.jpg",bytes:855643,sha256:"70322e04bca96ae08064b4dbe7f601e14309410301d6cb97ceb43c63fe6d0879"}
 ],guidance:"Kommunen dokumenterer Fauskebadets basseng og gjenåpning i november 2026. Bilder fra kommunen og Visit Fauske viser hovedbassenget fra flere sider samt de øvrige bassengområdene med vanlige bassengkanter og lave startblokker, ikke fast hevet stupetårn. Gjelder ikke Sulitjelma Bad eller løyve til stuping. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-mjosbadet",website:mjos,directory:"https://svom.no/svommehaller",destination:["Mjøsbadet","Ringsaker kommune","3411","Mjøsbadet","Tårnvegen 57, 2380 Brumunddal","indoor",false],location:[60.877535,10.93038],pools:[["Konkurransebasseng",25],["Terapibasseng",25]],field:"divingTower",url:mjos,checkedAt,validTo,
 witnesses:[
  {url:mjos,checkedAt:"2027-01-02T10:06:35.519Z",digest:"3d755955e567bbc6d082c69a90039f892b8645623231e963404772f28529c530",proof:"Complete two-basin inventory: 25×18 m depth 1.3–2.0 m and 25×12 m depth .8–1.6 m; jumping/diving only at short end of main pool in organized activity"},
  {url:"https://svom.no/svommehall/mjosbadet",checkedAt:"2027-01-02T10:06:35.638Z",digest:"1a604977e5d477aad12e21af35bfff584a1f5a07301f73fc5999e9e473f6b21e"},
  {url:"https://geoforum.no/wp-content/uploads/2019/03/Praktiske-opplysninger.pdf#page=2",checkedAt:"2027-01-02T10:06:19.753Z",digest:"d9a2cce3c9c3de56c82e1a6fc71dc0a61ff43fb7bfa34b011dfa30ba78af21e6",bytes:1078550,proof:"2019 photograph of existing basin shows ordinary start blocks and pool edges"}
 ],guidance:"Kommunen dokumenterer de to eksisterende bassengene i Mjøsbadet: konkurransebassenget er maksimalt 2 m dypt og terapibassenget maksimalt 1,6 m. Foto av anlegget viser ordinære startblokker; kommunens regler avgrenser hopp og stup til kortenden av hovedbassenget i organisert aktivitet. Fast hevet stupetårn inngår ikke i dette dokumenterte svømmeanlegget. Gjelder ikke Mjøsa, andre anlegg eller tillatelse til stuping. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-husebybadet",website:huseby,directory:"https://svom.no/svommehaller",destination:["Husebybadet","Trondheim kommune","5001","Husebybadet","Blisterhaugvegen 13, 7078 Saupstad","indoor",false],location:[63.3652201,10.3518076],pools:[["Idrettsbasseng",25],["Terapibasseng",undefined],["Plaskebasseng for de minste",undefined]],field:"gym",url:actic,checkedAt,validTo,
 witnesses:[
  {url:actic,checkedAt:"2027-01-02T10:06:35.705Z",digest:"a6031ad869c18a6d061ca77a801ba87e0d6d9b9b229980d2ed34a3fd92559b27",proof:"Actic at Husebybadet ended tenancy and ceased operation 31 Dec 2022"},
  {url:"https://www.trondheim.kommune.no/husebybadet/",checkedAt:"2027-01-02T10:06:35.557Z",digest:"17ab318c4da5a55c28f3a488a04639c179a0ed140cef2c13010c55ad77906ed6",proof:"Current complete municipal visitor facility list; water training is not a land gym"},
  {url:"https://www.3t.no/3t-saupstad",checkedAt:"2027-01-02T10:06:54.472Z",digest:"acd593d9449728a313570045b54dc28a458763cffbb6e9e53f7611c357115eaf",proof:"The separate alternative gym also states that it closed"}
 ],guidance:"Actic opplyser at treningssenteret i Husebybadet stengte 31. desember 2022 da leieforholdet ble avsluttet. Kommunens nåværende oversikt over publikumsfasilitetene omfatter vanngym og svømmetrening, ikke treningssenter med styrkeapparater. Gjelder et treningssenter som del av Husebybadets ordinære publikumstilbud, ikke vanngym eller andre anlegg. Ny kontroll senest 30. juni 2027."}
];
function exact(s,r){return same(s.location,r.location)&&(s.poolCount==null||r.sectionId==="no-husebybadet"&&s.poolCount===3)&&(s.pools?.length===0&&r.sectionId==="no-fauskebadet"||s.pools?.length===r.pools.length&&r.pools.every(([name,len])=>s.pools.some(p=>p.name===name&&p.length===len)));}
const unknown=v=>v===undefined||same(v,{available:null});
export function applyThreeCurrentFacts151(market,f,s,entry,time){
 const r=threeCurrentFacts151.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r)||!unknown(s.amenities[r.field])||!unknown(entry.section.amenities[r.field]))return false;
 s.amenities[r.field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance};return true;
}
