import test from "node:test";
import assert from "node:assert/strict";
import {parseStavangerPool,stavangerHoursUrl} from "../scripts/nordic-public-hours.mjs";
const id="no-kvernevik-svommehall",url=stavangerHoursUrl(id);
const weekdays=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
function html(ids,weekend="11.00 – 16.00"){
 const rows=weekdays.map((d,i)=>"<dt>"+d+"</dt>"+(i===5?"<dd>"+weekend+"</dd>":i===6?"<dd>12.00 – 17.00</dd>":'<dd class="openinghours__hours--closed">Stengt</dd>')).join("");
 const labels=["Denne uken","Neste uke","Om to uker"];
 return '<main><div class="openinghours"><h2>Åpningstider:</h2>'+
 ids.map((w,i)=>'<button aria-controls="openinghours-week-'+w+'">'+labels[i]+'</button>').join("")+
 ids.map((w,i)=>'<dl id="openinghours-week-'+w+'" aria-label="'+labels[i]+'" class="openinghours__list '+(i===0?"active":"")+'">'+rows+"</dl>").join("")+
 '<p class="openinghours__after">Billettsalget stenger en time før stengetid!</p></div><p>Billetten er gyldig i 1,5 time, og alle må ut av bassenget 30 minutter før hallen stenger.</p></main>';
}
const before={url,checkedAt:"2026-12-31T22:45:07.113Z"};
const jan2={url,checkedAt:"2027-01-02T03:37:40Z"};
const previous={id,hours:parseStavangerPool(html([53,2,3]),before,id),sources:{hours:before},exceptions:[]};
test("mislabelled Jan2 Stavanger active week renews only previously proven matching weekend",()=>{
 const current=parseStavangerPool(html([1,2,3]),jan2,id,previous);
 assert.equal(current.length,2);
 assert.ok(current.every(g=>g.validFrom==="2027-01-02"&&g.validTo==="2027-01-03"&&g.week.slice(0,5).every(d=>d===null)));
 assert.deepEqual(current[0].week[5],[{start:660,end:930}]);
 assert.deepEqual(current[1].week[6],[{start:720,end:960}]);
 assert.throws(()=>parseStavangerPool(html([1,2,3]),jan2,id),/out of date/);
 assert.throws(()=>parseStavangerPool(html([1,2,3],"12.00 – 16.00"),jan2,id,previous),/out of date/);
 assert.throws(()=>parseStavangerPool(html([1,2,3]).replace('aria-controls="openinghours-week-1"','aria-controls="openinghours-week-53"'),jan2,id,previous),/out of date/);
 assert.throws(()=>parseStavangerPool(html([1,2,3]),jan2,id,{...previous,exceptions:[{from:"2027-01-02",to:"2027-01-02",intervals:[]}]}),/out of date/);
 const jan3={url,checkedAt:"2027-01-03T03:37:40Z"};
 assert.equal(parseStavangerPool(html([1,2,3]),jan3,id,{...previous,hours:current,sources:{hours:jan2}})[0].validFrom,"2027-01-03");
 const jan4={url,checkedAt:"2027-01-04T03:37:40Z"};
 assert.equal(parseStavangerPool(html([1,2,3]),jan4,id)[0].validFrom,"2027-01-04");
});
