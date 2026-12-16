import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { medleyHours, parseMedley } from "../scripts/medley.mjs";

const venue = {id:"centralbadet",name:"Centralbadet",url:"https://www.medley.se/centralbadet/",environment:"indoor"};
const day = "2026-12-16", stamp=day+"T12:15:00Z";
const row=(label,cells)=>"<tr><td>"+label+"</td>"+cells.map(cell=>"<td>"+cell+"</td>").join("")+"</tr>";
const time=(start,end,info="")=>'<time datetime="'+start+'">'+start+'</time>–<time datetime="'+end+'">'+end+'</time>'+info;
const closed='<span class="closed">Stängt</span>';
const repeat=(item,n=7)=>Array(n).fill(item);
const special=(label,items)=>'<section class="info-box"><h4>'+label+'</h4>'+items.map(([date,value])=>
  '<div class="price-item"><span class="price-label">'+date+'</span><span class="price-value">'+value+'</span></div>').join("")+'</section>';
const lap="25-m bassängen motionssim", play="Lek/Hopptorn 25-m bassängen";
const html='<link rel="canonical" href="'+venue.url+'oppettider/"><main><h1>Öppettider på Centralbadet</h1><table><tbody>'+
  row("Reception & entré",repeat(time("08:00","17:00")))+
  row(lap,[...repeat(time("08:00","17:30"),5),time("08:00","17:30",'<small class="oh-info">Endast lek från 13:00</small>'),time("11:00","16:30")])+
  row(play,[...repeat(closed,5),time("13:00","17:30"),closed])+
  row("Crocco Island",[...repeat(time("09:00","20:00"),5),time("10:00","17:00"),time("10:00","16:30")])+
  '</tbody></table><h3>Information</h3><h4>Relaxen</h4><p>På måndagar är det endast damer på relaxen. Torsdagar endast herrar på relaxen.</p><p>Övriga dagar gemensamt dam och herr.</p>'+
  special(lap,[["Julafton (24 Dec)","Stängt"],["nyår (31 Dec)","10:00-15:30"]])+
  special("Crocco Island",[["Julafton (24 Dec)","Stängt"],["13 dag jul (6 Jan)","08:00-15:30"]])+"</main>";
const parse = (input=html,v=venue)=>medleyHours(load(input),v,day,stamp);
const home='<script type="application/ld+json">{"geo":{"latitude":58.58,"longitude":16.18},"address":{"streetAddress":"Test","addressLocality":"Norrköping"}}</script>';

test("Centralbadet distinguishes Saturday lap and play, and collects separately scoped Crocco hours",()=>{
  const results=parse();
  const group=label=>results.hours.find(item=>item.label===label);
  assert.deepEqual(group(lap).week[5],[{start:480,end:780}]);
  assert.equal(group(lap).poolKind,"lap");
  assert.deepEqual(group(play).week[5],[{start:780,end:1050}]);
  assert.equal(group(play).poolKind,"leisure");
  assert.deepEqual(group("Crocco Island").week[6],[{start:600,end:990}]);
  const date=(label,from)=>results.exceptions.find(x=>x.label===label&&x.from===from);
  assert.deepEqual(date(play,"2026-12-24").intervals,[]);
  assert.equal(date(play,"2026-12-31").unconfirmed,true);
  assert.equal(date("Crocco Island","2026-12-31").unconfirmed,true);
  assert.deepEqual(date("Crocco Island","2027-01-06").intervals,[{start:480,end:930}]);
});
test("Centralbadet uses exact venue identity and does not advertise relaxation as lap or public swim",()=>{
  const mismatch=parse(html.replace("Öppettider på Centralbadet","Öppettider på grannbadet"));
  assert.equal(mismatch.hours.some(x=>x.label==="Crocco Island"||x.label===play),false);
  const section=parseMedley(venue,home,html,"",day,stamp).sections[0];
  assert.ok(section.visit.notes.some(x=>x.includes("endast damer på måndagar")&&x.includes("endast herrar på torsdagar")));
  assert.equal(section.hours.some(x=>x.label==="Relaxen"),false);
});
