import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { tierpChristmas } from "../scripts/tierp-christmas.mjs";

const from="2026-12-21", to="2027-01-12";
const weekdays=["Söndag","Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag"];
const td=(...cells)=>"<tr>"+cells.map(cell=>"<td>"+cell+"</td>").join("")+"</tr>";
const day=d=>weekdays[new Date(d).getUTCDay()]+" "+Number(d.slice(8))+" "+(d.slice(5,7)==="12"?"december":"januari");
const make=(breakage="")=>{
  const rows=[];
  for(let d=from;d<=to;d=addDays(d,1)){
    if(breakage==="skip"&&d==="2026-12-27")continue;
    rows.push(td(day(d),d==="2026-12-24"?"06.00-11.00":"10.00-20.00",
      d===to?"14.30-16.45<br>16.45-19.15 Kvällssimskola så bassängen är stängd.<br>19.15-21.00 Endast motionssim":"Stängt"));
  }
  return load('<main><h2>Öppettider hösten 2026</h2><section><div id="svid12_452a0c1f18b8cf0db50caf47"><h2>Jullov, 21 december - 12 januari</h2></div>'+
  '<p>Aspenbadet stänger kassorna och bassängerna 30 min före utsatt tid.</p>'+
  '<p>Vendelbadet stänger kassan och bassängen stänger 15 min före utsatt tid.</p>'+
  '<p>Björkängsbadet har öppet fredag 18 december kl. 16.30-19.00 och 19 december kl. 13.00-16.00, sedan är det julstängt och åter öppet fredagen 8 januari.</p>'+
  '<table>'+td("Kollar du i mobilen?")+td("Veckodag","Aspenbadet","Vendelbadet")+rows.join("")+'</table></section></main>');
};
const today="2026-12-13";
test("Tierp holiday table requires a complete edition and keeps school bookings outside public bathing",()=>{
  const $=make();
  const aspen=tierpChristmas($,{id:"aspenbadet"},today);
  assert.equal(aspen.size,23);
  assert.deepEqual(aspen.get("2026-12-24"),[{start:360,end:630}]);
  const vendel=tierpChristmas($,{id:"vendelbadet"},today);
  assert.deepEqual(vendel.get(to),[{start:870,end:1005},{start:1155,end:1245,note:"Endast motionssim"}]);
  assert(!vendel.has("2027-01-13"));
  assert.equal(tierpChristmas($,{id:"vendelbadet",environment:"outdoor"},today).size,0);
  assert.throws(()=>tierpChristmas(make("skip"),{id:"aspenbadet"},today),/Christmas row/);
  const bjork=tierpChristmas($,{id:"bjorkangsbadet"},today);
  assert.deepEqual(bjork.get("2026-12-25"),[]);
  assert.deepEqual(bjork.get("2027-01-07"),[]);
  assert(!bjork.has("2027-01-08"));
});

