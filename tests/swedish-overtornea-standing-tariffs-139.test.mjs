import test from "node:test";
import assert from "node:assert/strict";
import rules from "../data/admission-sources.json" with {type:"json"};
import {collectJan1ApprovedMunicipalAdmission,cachedJan1ApprovedMunicipalAdmission,isJan1ApprovedMunicipalOwner} from "../scripts/jan1-approved-municipal-admission.mjs";
const portal="https://overtornea.se/oppettider/";
const page={title:"Öppettider - Övertorneå kommun",digest:"0325554a0e6350b9cb4b2ae647666b9ff5d612e7659ac21f6cd78fa1c19762cb",text:"Hedenäset simhall är tillgänglig för privata bokningar september-maj. Ekobadet OBS! STÄNGT FÖR SÄSONGEN!"};
const read=async(url,format)=>{if(format==="bytes"){assert.match(url,/^https:\/\/overtornea\.se\/wp-admin\/admin-ajax\.php\?/);return url.endsWith("20668")?"19accc212e36fcb2dedb0ee4119765886616e6a445611034f672d20cb1248a2d":"4b9ba0037e998f17ae43afd2dffd5804ab91c6d8e1096c57e6e25b198190bd6d";}assert.equal(url,portal);return page;};
const collect=r=>collectJan1ApprovedMunicipalAdmission(r,read,"2027-01-02",x=>x,x=>x);
test("Ekobadet standing legal rates separate day, seasonal and private products while outdoor bath is closed",async()=>{
 const id="ekobadet-overtornea",rs=rules[id].slice(1),a=await Promise.all(rs.map(collect));
 assert.deepEqual(a.map(x=>x.prices),[["Barn 3–18 år – 50 kr","Pensionär – 50 kr","Vuxen – 90 kr","Familj – 250 kr"],["Barn 3–18 år – 550 kr","Pensionär – 550 kr","Vuxen – 800 kr","Familj – 2 200 kr","Familj folkbokförd i Övertorneå kommun – 1 000 kr"],["Privat hyra av hela Ekobadet – 1 000 kr/timme"]]);
 assert.match(a[1].terms.join(" "),/inte boende i Ylitornio/);assert.match(a[2].terms.join(" "),/faktisk städkostnad/);
 for(let i=0;i<rs.length;i++){assert.match(a[i].terms[0],/stängt för säsongen/);assert.ok(isJan1ApprovedMunicipalOwner(id,id,rs[i]));assert.ok(!isJan1ApprovedMunicipalOwner("hedenaset-simhall",id,rs[i]));}
});
test("Hedenäset exact booked hall not ordinary public entrance; standing tariff and finite review",async()=>{
 const id="hedenaset-simhall",r=rules[id][1],a=await collect(r);
 assert.deepEqual(a.prices,["Säsongsbokning – 250 kr/timme","Enstaka hyrestillfälle – 500 kr/timme","Ideell förening i Övertorneå kommun – 0 kr/timme"]);
 assert.match(a.terms[0],/privat september–maj/);assert.match(a.terms[0],/ingen individuell badentré eller ledig tid är bekräftad/);
 assert.ok(isJan1ApprovedMunicipalOwner(id,id,r));assert.ok(!isJan1ApprovedMunicipalOwner(id,"ekobadet-overtornea",r));
 await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,read,"2027-01-02",x=>x,()=>({...page,text:"Ekobadet OBS! STÄNGT FÖR SÄSONGEN!"})),/scope changed/);
 await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async(url,format)=>format==="bytes"?"changed":page,"2027-01-02",x=>x,x=>x),/document changed/);
 await assert.rejects(collectJan1ApprovedMunicipalAdmission({...r,heading:"Unrelated public swimming"},read,"2027-01-02",x=>x,x=>x),/owner/);
 assert.deepEqual(await collectJan1ApprovedMunicipalAdmission(r,async()=>assert.fail("out-of-period fetch"),"2027-06-01",x=>x,x=>x),{prices:[],terms:[]});
 let old={title:r.title,url:r.url,scope:r.heading,checkedAt:"2027-01-02T04:17:56.898Z",...a};
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,old,"2027-01-03T03:17:56.897Z","2027-01-03"),old);
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,old,"2027-01-03T03:17:56.898Z","2027-01-03"),undefined);
 assert.equal(cachedJan1ApprovedMunicipalAdmission(id,r,{...old,terms:[]},"2027-01-02T05:00:00Z","2027-01-02"),undefined);
});