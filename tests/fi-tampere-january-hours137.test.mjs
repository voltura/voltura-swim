import test from "node:test";
import assert from "node:assert/strict";
import {parseTamperePool,tamperePoolUrl,tampereChristmasMemoUrl} from "../scripts/finnish-municipal-pool-hours.mjs";
const stamp="2027-01-02T03:32:00Z";
const p=values=>"<main>"+values.map(x=>"<p>"+x+"</p>").join("")+"</main>";
// Current municipality Jan2 exact owner editions, normalized native text.
// Pyynikki SHA256 9bfcd84c…, Tampereen uintikeskus 0c3af318…,
// Tesoma 5454a3a6…, city updated 18 Dec memo 38f4b042….
// No raw website markup or unrelated third-party content.
const memo=p(["Swimming pools","On Christmas 24–25 December all swimming pools are closed",
 "On 26 December only Tampere Swimming Centre is open from 10-18",
 "On 31 December all swimming pools are open: Tampere Swimming Centre from 10-18",
 "On 1 January 2027, only Tampere Swimming Centre are open from 10-18.",
 "On 6 January 2027 all swimming pools are open from 10-18.","Updated 18.12.2026"]);
const weekdays=["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai","Lauantai","Sunnuntai"];
const rows=[["fi-pyynikin-uimahalli",2,false],["fi-tampereen-uintikeskus",3,true],["fi-tesoman-uimahalli",1,false]];
for(const [id,late,jan1Open] of rows)test(id+" exact Jan2 edition preserves future Jan6 and does not infer next December",()=>{
 const page=p([...weekdays.map((d,i)=>d+": "+(i>=5?"10.00-18.00":i===late?"13.00-21.00":"6.00-21.00")),
 "Poikkeusaukioloajat","Avaa","Sulje","uudenvuodenpäivä 1.1.2027 "+(jan1Open?"10.00–18.00":"suljettu"),
 "loppiainen 6.1.2027 10.00–18.00","uudenvuodenaatto 31.12.2027 6.00–18.00",
 "Sisäänpääsy loppuu ja kassapalvelut suljetaan 1 tunti 15 minuuttia ennen sulkemista, ja allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa.",
 ...(id==="fi-tesoman-uimahalli"?["Uimahallissa on lukukausien aikana koululaisten uinteja maanantaisin, keskiviikkoisin, torstaisin ja perjantaisin pääsääntöisesti aamupäivällä."]:[])]);
 const source={url:tamperePoolUrl(id),checkedAt:stamp};
 const parse=(html,src=source,supp=jan1Open?memo:undefined)=>parseTamperePool(html,src,id,supp);
 const result=parse(page);
 assert.equal(result.hours[0].validFrom,"2027-01-01");
 assert.equal(result.hours[0].validTo,"2027-01-31");
 assert.deepEqual(result.hours[0].week[late],[{start:780,end:1230}]);
 assert.deepEqual(result.hours[1].week[late],[{start:780,end:1185}]);
 assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-01"&&e.kind==="swim").intervals,jan1Open?[{start:600,end:1050}]:[]);
 assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-06"&&e.kind==="entry").intervals,[{start:600,end:1005}]);
 assert.ok(result.exceptions.every(e=>e.from>="2027-01-01"&&e.from<="2027-01-31"));
 if(id==="fi-tesoman-uimahalli")assert.ok(result.hours[0].notes.some(n=>n.includes("koululaisuintia")));
 if(jan1Open){
  assert.equal(result.hoursSupplement.url,tampereChristmasMemoUrl);
  assert.throws(()=>parse(page,source,memo.replace("On 6 January 2027 all swimming pools are open from 10-18.","On 6 January 2027 all swimming pools are open from 10-17.")));
 }
 assert.throws(()=>parse(page.replace("6.1.2027 10.00–18.00","6.1.2027 10.00–17.00")));
 assert.throws(()=>parse(page.replace("loppiainen 6.1.2027 10.00–18.00</p>","")));
 assert.throws(()=>parse(page,{...source,url:"https://example.test/other"}));
 assert.throws(()=>parse(page,{...source,checkedAt:"2027-01-01T10:00:00Z"}));
});
