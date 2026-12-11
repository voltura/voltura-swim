import test from "node:test";
import assert from "node:assert/strict";
import { municipalAdditions } from "../scripts/fi-municipal-additions.mjs";
import { municipalFilters } from "../scripts/fi-municipal-filters.mjs";
import { applyFinnishPoolFilters } from "../scripts/finnish-pool-filters.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};

const now=new Date("2026-12-11T19:00:00Z");
const get=id=>municipalAdditions.find(p=>p.id==="fi-"+id+"-uimahalli");
const kerava=get("keravan"), kankaanpaa=get("kankaanpaan");
const parse=(p,html,extra)=>p.parse(html,{url:p.url,checkedAt:now.toISOString()},p.id,extra);
const page=(url,title,body)=>`<title>${title}</title><link rel="canonical" href="${url}"><main class="content">
  <h1>Uimahalli</h1>${body}</main>`;
const weekdays=["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai","Lauantai","Sunnuntai"];
const keravaHtml=page(kerava.url,"Uimahalli - Kerava",`
  <table><tr><th>Aukioloajat</th></tr>
  ${weekdays.map((d,i)=>"<tr><td>"+d+"</td><td>klo "+["6–21","11–21","6–21","6–21","6–21","11–19","11–19"][i]+"</td></tr>").join("")}
  </table>
  <p>Lipunmyynti ja sisäänpääsy uimaan ja kuntosalille päättyvät tunti ennen sulkemista.
  Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.</p>
  <p>Poikkeukselliset aukioloajat Jouluaaton aattona 23.12. auki klo 6-16 Jouluaattona 24.12. suljettu Joulupäivänä 25.12. suljettu
  Tapaninpäivänä 26.12. auki klo 11-18 Uudenvuoden aattona 31.12. auki klo 6-16 Uudenvuodenpäivänä 1.1.2027 suljettu
  Loppiaisaattona 5.1. auki klo 11-18 Loppiaisena 6.1. auki klo 11-18</p>`);

test("Kerava only updates the indoor section and preserves the whole venue on changed notices", async()=>{
  const facility=seed.facilities.find(f=>f.id===kerava.id);
  const replay=async html=>{
    const result=await refreshNordicCatalogue({...seed,facilities:[facility]},{
      now,report:()=>{},fetchImpl:async url=>new Response(html,{status:url===kerava.url?200:404}),
    });
    return result.facilities[0];
  };
  const result=await replay(keravaHtml);
  const [hall,outdoor]=result.sections;
  assert.deepEqual(outdoor,facility.sections[1]);
  assert.equal(hall.sources.hours.checkedAt,now.toISOString());
  assert.deepEqual(hall.hours[0].week[1],[{start:660,end:1230}]);
  assert.deepEqual(hall.exceptions[1].intervals,[{start:360,end:900}]);
  assert.deepEqual(hall.exceptions[2].intervals,[]);
  for(const changed of [keravaHtml.replace("26.12.","27.12."),keravaHtml.replace("Tiistai","Torstai"),
    keravaHtml.replace("<table>","<table hidden>"),keravaHtml.replace(kerava.url,kerava.url+"wrong")])
    assert.deepEqual(await replay(changed),facility);
  await assert.rejects(kerava.fetch({fetchImpl:async()=>new Response("",{status:403})}),/HTTP 403/u);
});

test("Kankaanpää requires the holiday page, excludes weekday ticket breaks and reads only the pool column",()=>{
  const html=page(kankaanpaa.url,"Uimahalli - Kankaanpään kaupunki",`
    ponkku on kiinni tiistaisin ja torstaisin. Kassa suljettu arkisin kello 11 – 11.20 sekä 17 – 17.20.
    Uimahallin aukioloajat ${weekdays.map((d,i)=>d+" kello "+["7-21","7-21","7-20","7-21","10-18","11-16","12-18"][i]).join(" ")}
    Lipunmyynti lopetetaan tunti ennen sulkemisaikaa. Allastila suljetaan puoli tuntia ennen sulkemisaikaa.
    Ponnahduslauta eli ”ponkku” on suljettu tiistaisin ja torstaisin.`);
  const extra=page(kankaanpaa.extraUrl,"Poikkeusaukioloajat - Kankaanpään kaupunki",`
    <table><tr><th>Päivä</th><th>Uimahalli</th><th>Liikuntakeskus</th></tr>
    ${[23,24,25,26,31,1,6].map(d=>"<tr><td>"+d+(d>6?".12.2026 päivä":".1.2027 päivä")+"</td><td>"+
      (d===23?"7.00 – 14.00":d===31?"10.00 – 16.00":"suljettu")+"</td><td>5-21</td></tr>").join("")}</table>`);
  const result=parse(kankaanpaa,html,extra);
  assert.deepEqual(result.hours[1].week[0],[{start:420,end:660},{start:680,end:1020},{start:1040,end:1200}]);
  assert.deepEqual(result.exceptions[1].intervals,[{start:420,end:660},{start:680,end:780}]);
  assert.throws(()=>parse(kankaanpaa,html,extra.replace("Uimahalli</th>","Kuntosali</th>")));
  assert.throws(()=>parse(kankaanpaa,html));
});

test("unreviewed or missing poster bytes cannot advance a Finnish timetable", async()=>{
  for (const id of ["haapaveden","harjavallan","isonkyron"]) {
    const pool=get(id);
    await assert.rejects(pool.extra({fetchImpl:async()=>new Response("new image",{headers:{"content-type":"image/png"}})}));
    await assert.rejects(pool.extra({fetchImpl:async()=>new Response("",{status:404})}));
  }
});

test("new municipal filters require visible evidence from the named page",()=>{
  const [,venue]=municipalFilters.find(([id])=>id==="fi-isonkyron-uimahalli");
  const section={amenities:{}};
  const text="Aulatiloissa on esteetön WC. Allasnostin on käytössä.";
  const html=page(venue.url,"Pärske",text).replace("Uimahalli</h1>","Uimahalli Pärske</h1>");
  const descriptor={...venue,h1:venue.name};
  applyFinnishPoolFilters(descriptor,section,html.replace(text,"<p hidden>"+text+"</p>"),now.toISOString());
  assert.equal(section.amenities.accessible,undefined);
  applyFinnishPoolFilters(descriptor,section,html,now.toISOString());
  assert.equal(section.amenities.accessible.available,true);
  assert.equal(section.amenities.hotTub,undefined);
});

test("Järvenpää keeps uncertain early-exit times separate from ordinary pool and gym closing times",()=>{
  const p=get("jarvenpaan");
  const html=page(p.url,"Uimahalli | Järvenpää",`<div id="content">
    Yleiset aukioloajat: ma-to: klo 6–21 pe: klo 8–21 la-su ja arkipyhät: klo 9–18
    Ma-pe uinti- ja kuntosaliaika päättyy klo 20.40. La-su ja arkipyhinä uintiaika päättyy klo 17.30 ja kuntosaliaika klo 17.40.
    Lipunmyynti päättyy: ma-pe: klo 20.30 la-su ja arkipyhät: klo 17.30
    Poikkeukselliset aukioloajat 2026: Arkipyhät klo 9-18 19.6.-26.7.2026 suljettu 6.12.2026 suljettu 23.12.2026 klo 6-15
    24.-26.12.2026 suljettu 27.-31.12.2026 klo 9-18 1.1.2027 suljettu</div>`);
  const result=parse(p,html);
  assert.equal(result.hours[0].week[6][0].end,1050);
  assert.equal(result.exceptions[0].unconfirmed,true);
  assert.equal(result.exceptions[1].unconfirmed,true);
  assert.throws(()=>parse(p,html.replace("klo 6-15","klo 6-16")));
});

test("Närpiö separates morning swimming and December exceptions, even when the sidebar advertises other hours",()=>{
  const p=get("narpion");
  const html=page(p.url,"Uimahalli - Närpes stad / Närpiön kaupunki",`
    <article class="page">Uimahallin aukioloajat yleisölle: 19.10.2026 alkaen: Ma–pe klo 16.00–21.00 La klo 9.00–16.00
    Aamu-uinti 19.10.2026 alkaen Tiistaisin klo 6.30–8.30 Torstaisin klo 6.30–8.30 Pukuhuoneiden tulee olla tyhjiä viimeistään klo 8.30.
    Allasosasto ja kahvio suljetaan puoli tuntia ennen uimahallin sulkemisaikaa. Lipunmyynti suljetaan tuntia ennen uimahallin sulkemisaikaa.</article>
    <div id="Poikkeukselliset aukioloajat">Poikkeavat aukioloajat : ma. 21.12 klo. 13-21 ti. 22.12 klo. 06.30-21 ke. 23.12 klo. 11-18
    to.-su. 24.12-27.12 Suljettu. ma. 28.12 klo. 13-21 ti. 29.12 klo. 06.30-21 ke. 30.12 klo. 13-21 to. 31.12 klo. 11-18
    pe. 1.1 Suljettu. la. 2.1 klo. 9-16 ke. 6.1 Suljettu.</div><aside>Torstaisin klo 9–18</aside>`);
  const result=parse(p,html);
  assert.equal(result.hours[0].week[1].length,2);
  assert.equal(result.hours[1].week[1].length,1);
  assert.deepEqual(result.exceptions[0].intervals,[{start:780,end:1230}]);
  assert.throws(()=>parse(p,html.replace("24.12-27.12","24.12-26.12")));
});
