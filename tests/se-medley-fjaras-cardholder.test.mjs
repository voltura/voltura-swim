import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { medleyHours } from "../scripts/medley.mjs";

const venue = { id: "fjaras-simhall", url: "https://www.medley.se/fjaras-simhall/" };
const notice = "På tisdagar och torsdagar kl 07.00-08.00 har vi enbart öppet för kortinnehavare, kassan är då stängd.";
const cell = (...clocks) => "<td>"+clocks.map(clock=>'<time datetime="'+clock+'">'+clock+"</time>").join("")+"</td>";
const table = "<table><tbody><tr><td>Endast motionssim från 12 år</td>"+[
  cell(),cell("07:00","08:00"),cell(),cell("07:00","08:00","16:00","18:30"),cell("07:00","08:00"),cell(),cell(),
].join("")+"</tr></tbody></table>";
const page = (p, heading="Öppettider på Fjärås Simhall") => load("<main><h1>"+heading+"</h1>"+p+table+"</main>");
const parse = (doc,item=venue)=>medleyHours(doc,item,"2026-12-11","2026-12-11T22:08:00Z").hours[0];

test("Fjärås cardholder proof applies only to its two exact early lap windows",()=>{
  const past={start:420,end:480,restricted:true};
  const verified={...past,note:"Endast kortinnehavare, kassan är stängd."};
  const good=parse(page("<p>"+notice+"</p>"));
  assert.deepEqual(good.week[1],[verified]);
  assert.deepEqual(good.week[3],[verified,{start:960,end:1110,restricted:true}]);
  assert.deepEqual(good.week[4],[past]);
  for(const bad of [page(""),page("<p hidden>"+notice+"</p>"),page("<p>"+notice.replace("07.00","06.00")+"</p>"),
    page("<p>"+notice+"</p>","Öppettider på Kungsbacka Badhus")]){
    assert.deepEqual(parse(bad).week[1],[past]);
  }
  assert.deepEqual(parse(page("<p>"+notice+"</p>"),{id:"kungsbacka-badhus",url:"https://www.medley.se/kungsbacka-badhus/"}).week[1],[past]);
});
