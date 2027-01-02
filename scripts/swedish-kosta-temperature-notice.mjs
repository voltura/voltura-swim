import {reviewSlot} from "./nordic-review-slots.mjs";
// Exact current owner announcement on both spa and hotel package pages,
// modified 2027-01-01; current programme explicitly includes 20 March 2027.
// Independent same-operator hotel page SHA256 normalized
// 9d5e90ab7a65c4e0bbb6d4546039ff160e28ffeaba9626abdf71a6aa3910abe6.
export const kostaTemperatureNoticeRule={
 id:"kosta-boda-art-hotel-spa",name:"Kosta Boda Art Hotel Spa",operator:"Kosta Boda Art Hotel",municipalityCode:"0761",address:"Stora vägen 75",
 website:"https://kostabodaarthotel.se/dagsspa/",url:"https://kostabodaarthotel.se/spapaket/",
 checkedAt:"2027-01-02T00:00:29.620Z",digest:"439a35e37cf769ecd01a45e3275083d512d2d27a11c47618ba0a68bc2c42ec7e",
 proof:"Under perioden 18 januari (eftermiddag) till 20 januari kl. 18.00 kommer våra pooler tyvärr att hålla en lägre temperatur än vanligt.",
 from:"2027-01-18",to:"2027-01-20",
 text:"Kosta Boda Art Hotel Spa meddelar att poolerna kommer att ha lägre temperatur än vanligt från eftermiddagen den 18 januari till kl. 18.00 den 20 januari 2027. Inga tillfälliga temperaturvärden är angivna. Kontrollera aktuellt läge inför besöket."
};
const r=kostaTemperatureNoticeRule;
const owned=n=>n?.from===r.from&&n?.to===r.to&&n?.url===r.url&&n?.text===r.text;
const fits=(f,s)=>f?.id===r.id&&f.name===r.name&&f.operator===r.operator&&f.municipalityCode===r.municipalityCode&&f.sections.length===1&&s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.environment==="mixed"&&s.reservationOnly===true&&s.website===r.website;
export function verifyKostaTemperatureNotice(html,fingerprint){
 const a=fingerprint(html,r.url);
 return a.digest===r.digest&&a.text.includes(r.proof);
}
export async function refreshKostaTemperatureNotice(facilities,previous,fetchOfficial,trySource,stamp,today,fingerprint){
 if(Date.parse(stamp)<Date.parse(r.checkedAt)||!Number.isFinite(Date.parse(stamp)))return false;
 const f=facilities.find(f=>f.id===r.id),s=f?.sections[0];
 if(!fits(f,s))return false;
 const before=s.notices??[],prior=previous?.get(s.id);
 const remove=()=>{if(!before.some(owned))return false;s.notices=before.filter(n=>!owned(n));return true;};
 if(today>r.to)return remove();
 // A bounded dated warning, not a new nominal pool temperature or closure.
 const carried=before.some(owned)||fits(f,prior)&&(prior.notices??[]).some(owned);
 if(Date.parse(stamp)-Date.parse(r.checkedAt)>=23*3600000){
  // One fixed weekly slot, preserving the exact previously confirmed warning
  // between checks. A readable changed source retires it, not just its stamp.
  if(reviewSlot(stamp)===137){
   let mismatch=false;
   const read=await trySource(r.url,async()=>{
    const html=await fetchOfficial(r.url);
    try{if(verifyKostaTemperatureNotice(html,fingerprint))return true;}catch{/* changed article */}
    mismatch=true;throw Error("Changed Kosta temperature notice; review dated warning");
   });
   if(mismatch)return remove();
   if(read!==true&&!carried)return false;
  }else if(!carried)return false;
 }
 s.notices=[...before.filter(n=>!owned(n)),{from:r.from,to:r.to,url:r.url,text:r.text}];
 return true;
}
