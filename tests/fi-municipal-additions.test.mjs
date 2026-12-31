import test from "node:test";
import assert from "node:assert/strict";
import { municipalAdditions } from "../scripts/fi-municipal-additions.mjs";
import { municipalFilters } from "../scripts/fi-municipal-filters.mjs";
import { publicFilters } from "../scripts/fi-public-filters.mjs";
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
  // 27.12 Sunday keeps the stated 17:30 cutoffs; 28-31.12 weekday
  // exception cutoffs are unstated, so both kinds stay unconfirmed.
  for (const kind of ["swim","entry"]) {
    const sun=result.exceptions.find(e=>e.from==="2026-12-27"&&e.kind===kind);
    assert.deepEqual([sun.to,sun.intervals],["2026-12-27",[{start:540,end:1050}]]);
    const weekdays=result.exceptions.find(e=>e.from==="2026-12-28"&&e.kind===kind);
    assert.deepEqual([weekdays.to,weekdays.unconfirmed],["2026-12-31",true]);
  }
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

test("Imatra pins both timetable segments and derives gate/gym cutoffs",()=>{
  const imatra=get("imatran");
  const swim="Uimahallin aukioloajat (allasajat) 31.8.2026-25.4.2027 maanantai klo 8.00-19.45 tiistai klo 10.00-19.45 keskiviikko klo 8.00-19.45 torstai klo 8.00-19.45 perjantai klo 8.00-18.45 lauantai klo 10.00-15.30 sunnuntai klo 10.00-15.30 Huom! Miesten höyrysauna on suljettu vian takia. Portit sulkeutuvat 45 min ennen sulkemisaikaa, jonka jälkeen uimahalliin ei pääse. Poikkeavat aukioloajat uimahalli keskiviikko 23.12 klo 7.00-15.00 (allasaika) torstai-lauantai 24.12-26.12 suljettu torstai 31.12 8.00-15.00 (allasaika) perjantai 1.1.2027 suljettu tiistai-keskiviikko 5.1.-6.1.2027 suljettu";
  const gym="Urheilutalo ja kuntosali aukioloajat 31.8.2026-25.4.2027 maanantai-torstai klo 8.00-21.30 perjantai klo 8.00-20.00 lauantai klo 10.00-17.30 sunnuntai klo 10.00-17.30 Suorituspaikat suljetaan 1/2 h ennen sulkemisaikaa. Poikkeavat aukioloajat urheilutalo keskiviikko 23.12 klo 7.00-16.00 torstai-lauantai 24.12-26.12 suljettu torstai 31.12 8.00-16.00 perjantai 1.1.2027 suljettu tiistai-keskiviikko 5.1.-6.1.2027 suljettu Suorituspaikat suljetaan 1/2 h ennen sulkemisaikaa.";
  const html=page(imatra.url,"Uimahalli ja urheilutalo | Imatran kaupunki",
    `<p>${swim} Lasten uimakoulut</p><p>${gym} Kuntosalissa ryhmiä</p>`);
  const result=parse(imatra,html);
  assert.deepEqual(result.hours[0].week[0],[{start:480,end:1185}]);
  assert.deepEqual(result.hours[0].week[5],[{start:600,end:930}]);
  assert.equal(result.hours[1].label,"Sisäänpääsy");
  assert.deepEqual(result.hours[1].week[0],[{start:480,end:1140}]);
  assert.deepEqual(result.hours[2].week[0],[{start:480,end:1260}]);
  const swim23=result.exceptions.find(e=>e.from==="2026-12-23"&&e.kind==="swim");
  assert.deepEqual(swim23.intervals,[{start:420,end:900}]);
  const closed=result.exceptions.find(e=>e.from==="2026-12-24"&&e.kind==="swim");
  assert.deepEqual(closed.intervals,[]);
  const at={url:imatra.url,checkedAt:"2026-12-30T06:00:00Z"};
  const current = html.replace("keskiviikko 23.12 klo 7.00-15.00 (allasaika) torstai-lauantai 24.12-26.12 suljettu ","")
    .replace("tiistai-keskiviikko 5.1.-6.1.2027 suljettu","4.1.-17.1.2027 suljettu remontin takia")
    .replace("keskiviikko 23.12 klo 7.00-16.00 torstai-lauantai 24.12-26.12 suljettu ","");
  const revised = imatra.parse(current,at,imatra.id);
  assert.match(revised.hours[0].notes.join(" "),/Miesten höyrysauna/u);
  for (const kind of ["swim","entry","gym"]) {
    const row=revised.exceptions.find(e=>e.kind===kind&&e.from==="2027-01-0"+(kind==="gym"?"5":"4"));
    assert.deepEqual(row.intervals,[]);
    assert.equal(row.to,kind==="gym"?"2027-01-06":"2027-01-17");
  }
  assert.throws(()=>imatra.parse(current.replace("17.1.2027","18.1.2027"),at,imatra.id));
  assert.throws(()=>imatra.parse(current.replace("Miesten höyrysauna","Naisten höyrysauna"),at,imatra.id));
  for(const changed of [html.replace("lauantai klo 10.00-15.30","lauantai klo 10.00-17.30"),
    html.replace("45 min ennen","30 min ennen"),
    html.replace("5.1.-6.1.2027 suljettu","6.1.2027 suljettu"),
    html.replace(imatra.url,imatra.url+"wrong")])
    assert.throws(()=>parse(imatra,changed));
});

const byId=id=>municipalAdditions.find(p=>p.id===id);
const segPage=(p,title,segment)=>page(p.url,title,segment);

test("Raisio pins the Ulpukka segment and separates entry/swim cutoffs",()=>{
  const p=byId("fi-raision-uintikeskus-ulpukka");
  const segment="Aukioloajat ma, ti, to ja pe klo 6-21 ke klo 11-21 la ja su klo 11-18 (terapia-allas klo. 11.30-) Palvelupiste suljetaan tuntia aikaisemmin. Uinti-ja kuntosaliaika päättyy 30 min ennen uimahallin sulkeutumista. _ Poikkeusaukioloajat 10.12. suljetaan klo 17, palvelupiste klo 16, IKM loppukilpailut 11.-13.12. suljettu, IKM loppukilpailut 16.-17.12. suljettu, huolto 23.12. suljetaan klo 18, aatonaatto 24.-26.12. suljettu, joulu 31.12. suljetaan klo 18 1.1.2027. suljettu, uusi vuosi 5.1. suljetaan klo 18, aatto 6.1. avoinna klo 11-18";
  const html=segPage(p,"Uintikeskus Ulpukka (uimahalli) | Raisio",segment);
  const result=parse(p,html);
  assert.deepEqual(result.hours[0].week[2],[{start:660,end:1230}]);
  assert.deepEqual(result.hours[1].week[2],[{start:660,end:1200}]);
  assert.deepEqual(result.exceptions[0],
    {from:"2026-12-11",to:"2026-12-13",kind:"swim",intervals:[]});
  assert.throws(()=>parse(p,html.replace("24.-26.12.","24.-27.12.")));
});

test("Paimio ends Mon/Thu public swim at 19.30 and pins the exception list",()=>{
  const p=byId("fi-paimion-uimahalli-solina");
  const segment="POIKKEUSAIKATAULU SYKSY 2026 SU 6.12. SULJETTU, itsenäisyyspäivä KE 23.-LA 26.12. SULJETTU, joululoma TO 31.12. SULJETAAN KLO 17, uudenvuoden aatto PE 1.1.2027 SULJETTU, uudenvuoden päivä KE 6.1.2027 SULJETTU, loppiainen ma klo 8-21 vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30 ti klo 6-21 ke klo 12-21 to 6-21 kuntosalilla varattu vakiovuorojen ohjauksille klo 8.00-15.00 vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30 pe 9-21 la 12-18 kuntosalille pääsee jo klo 10 klo 10-12 allastilat varattu opetuskäyttöön su 12-17 kuntosalille pääsee jo klo 10 klo 10-12 allastilat varattu opetuskäyttöön klo 12-13 opetusallas on varattu Energiabuusterin ryhmiä varten (16.8.-4.1026) Ulko-ovet ja kassa suljetaan 60 min ennen aukioloajan päättymistä. Kuntosalilta ja altailta on poistuttava 30 min ennen aukioloajan päättymistä";
  const html=segPage(p,"Aukioloajat ja yhteystiedot - Paimio",segment);
  const result=parse(p,html);
  assert.deepEqual(result.hours[0].week[0],[{start:480,end:1170}]);
  assert.deepEqual(result.hours[1].week[0],[{start:480,end:1200}]);
  assert.deepEqual(result.hours[0].week[3],[{start:360,end:1170}]);
  assert.deepEqual(result.hours[0].week[5],[{start:720,end:1050}]);
  // Thu 31.12 closes 17.00: pool-exit -30 binds (swim 9-16.30), not the
  // Mon/Thu 19.30 vesijumppa cap and not the raw 17.00 close. Entry -60.
  // Exact set equals the seeded rows, so refresh cannot overwrite them.
  const byDateKind=(a,b)=>(a.from+a.kind).localeCompare(b.from+b.kind);
  assert.deepEqual([...result.exceptions].sort(byDateKind),[
    {from:"2026-12-23",to:"2026-12-26",kind:"entry",intervals:[]},
    {from:"2026-12-23",to:"2026-12-26",kind:"swim",intervals:[]},
    {from:"2026-12-31",to:"2026-12-31",kind:"entry",intervals:[{start:540,end:960}]},
    {from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[{start:540,end:990}]},
    {from:"2027-01-01",to:"2027-01-01",kind:"entry",intervals:[]},
    {from:"2027-01-01",to:"2027-01-01",kind:"swim",intervals:[]},
    {from:"2027-01-06",to:"2027-01-06",kind:"entry",intervals:[]},
    {from:"2027-01-06",to:"2027-01-06",kind:"swim",intervals:[]},
  ].sort(byDateKind));
  assert.throws(()=>parse(p,html.replace("23.-LA 26.12.","23.-LA 27.12.")));
});

test("Mynämäki opens Friday only by dated record and closes for the break",()=>{
  const p=byId("fi-mynamaen-uimahalli");
  const segment="Uimahallin syksy 2026 HUOM!! Uimahallin ovi sekä kassapalvelut sulkeutuvat aina tunti ennen sulkemisaikaa Kuntosalikortteja voi ladata hallilla kassan aukioloaikojen puitteissa Aukioloajat 18.8. alkaen: Ma klo 14.00-21.00 (Huom! Yleisöuintiaika alkaa klo 15.30 koululaiskerhon vuoksi) Ti klo 14.00-20.00 Ke klo 13.30-18.30 To aamu-uinti klo 6.15-8.30, yleisöuinti klo 16.00-18.00 Pe klo 13.00-20.00 (Huom! Parillisilla viikoilla, parittomat perjantait halli on suljettu) Pace-sali on avoinna uimahallin aukioloaikojen puitteissa. Sali on vapaasti käytössä ohjattujen ryhmien välisenä aikana. Katso ohjatut ryhmät tästä linkistä. Viimeiset ohjatut ryhmät viikolla 50. Vuonna 2027 ryhmät alkavat viikolla 3, (HSM vko 4). Kynttiläuinnit: Pe 27.11. klo 17.00-19.30 , ja ke 16.12. klo 17.00-19.30 Vesipeuhu lapsille ja perheille joka tiistai klo 16.15-18.00 ja perjantaisin parillisilla viikoilla klo 17.00-18.30. Uimataidottomat lapset huoltajan seurassa. Altaassa isot vesilelut vapaasti käytettävissä. Halli jää joulutauolle 17.12.2026.-6.1.2027. Kevät 2027 aukioloajat: Vko 1: To ja Pe halli auki klo 11-17 Vko 2: Ma 14-20 Ti 14-20 Ke 13.30-18.30 (klo 17-18 kinkunsulatusvesijumppa) To 6.15-14 Pe suljettu Vko 3 normaalit aukiolot, ohjatut ryhmät alkavat. (HSM alkaa vko 4)";
  const html=segPage(p,"Uimahalli | Mynämäki",segment);
  const result=parse(p,html);
  assert.deepEqual(result.hours[0].week[0],[{start:930,end:1260}]);
  assert.deepEqual(result.hours[0].week[4],[]);
  assert.deepEqual(result.exceptions[0],
    {from:"2026-12-11",to:"2026-12-11",kind:"swim",intervals:[{start:780,end:1200}]});
  assert.deepEqual(result.exceptions.filter(e=>e.from>="2027-01-07").map(e=>[e.from,e.kind,e.intervals[0].end]),
    [["2027-01-07","swim",1020],["2027-01-07","entry",960],
     ["2027-01-08","swim",1020],["2027-01-08","entry",960],
     ["2027-01-11","swim",1200],["2027-01-11","entry",1140],
     ["2027-01-14","swim",840],["2027-01-14","entry",780],
     ["2027-01-29","swim",1200],["2027-01-29","entry",1140]]);
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.throws(()=>parse(p,html.replace("17.12.2026.-6.1.2027","17.12.2026.-7.1.2027")));
});

test("Laitila publishes swim hours with entry unknown, never guessed",()=>{
  const p=byId("fi-laitilan-uimahalli");
  const segment="Aukioloajat JOULU-JA TAMMIKUUN 2026-2027 POIKKEUSAUKIOLOT 2026 Su 6.12. Suljettu Pe 18.12. Suljettu Ke 23.12. klo 06.00-14.00 To-su 24.-27.12. Suljettu Ke 30.12. klo 06.00-14.00 To 31.12. klo 10.00-17.00 2027 Pe 01.01. Suljettu Ti 05.01. klo 14.00-18.00 Ke 06.01. Suljettu Uimahallin aukiolo 31.8.2026 alkaen: maanantai 14.00-21.00 tiistai 14.00-21.00 keskiviikko 06.00-08.30 & 14.00-21.00 torstai 14.00-21.00 perjantai 14.00-21.00 lauantai 12.00-17.00 sunnuntai 12.00-17.00 Uintiaika päättyy 30 min ennen sulkemisaikaa.";
  const html=segPage(p,"Uimahalli - Laitila",segment);
  const result=parse(p,html);
  assert.deepEqual(result.hours.map(g=>g.kind),["swim"]);
  assert.deepEqual(result.hours[0].week[2],
    [{start:360,end:480},{start:840,end:1230}]);
  assert.ok(result.exceptions.every(e=>e.kind==="swim"));
  const january=html.replace("31.8.2026 alkaen","2.1.2027 alkaen");
  const source={url:p.url,checkedAt:"2026-12-31T10:00:00Z"};
  const current=p.parse(january,source,p.id);
  assert.deepEqual(current.hours[0].week,result.hours[0].week);
  assert.throws(()=>parse(p,january),/segment changed/);
  assert.throws(()=>p.parse(january.replace("maanantai 14.00-21.00","maanantai 14.00-20.00"),source,p.id),/segment changed/);
  assert.throws(()=>parse(p,html.replace("24.-27.12.","24.-26.12.")));
});

test("Kuusamo swim ends 15 min before exit deadline; search chrome alert exempt only when opted in",()=>{
  const kuusamo=get("kuusamon");
  const pins=[
    "KE 23.12 avoinna klo 7-15.45 TO 24.12 suljettu, jouluaatto PE 25.12 suljettu, joulupäivä LA-SU 26.-27.12 avoinna klo 10-17.45 TO 31.12 avoinna klo 7-15.45 PE 1.1 suljettu KE 6.1 klo 10-17.45",
    "Ovet ja kassa suljetaan tuntia aiemmin 1.1. suljettu 6.1. avoinna klo 10-18",
    "23.12. avoinna klo 7-16 24.-25.12. suljettu 26.12. avoinna klo 10-18 31.12. avoinna klo 7-16",
    "Palvelupisteen/kassan poikkeavat aukioloajat: KE 23.12 avoinna klo 7-15.00",
    "Palvelupisteen normaalit aukioloajat: ma-pe klo 7-20 la-su klo 10-17 Palvelupisteen ollessa suljettu sisäänpääsy vain omalla voimassa olevalla kausi-tai sarjakortilla.",
    "Saunat ovat avoinna uimahallin aukioloaikojen mukaisesti.",
    "Uimahalli ja saunat ma klo 9-19.45** ti-pe klo 7-19.45** la ja su klo 10-17.45 Allasosasto suljetaan 15 minuuttia aiemmin. Puku-ja pesutiloista on poistuttava ma-pe klo 19.45 ja viikonloppuisin klo 17.45 mennessä",
    "**Huomioithan, että altaat ovat kouluaikoina arkipäivisin koulujen opetuskäytössä ja siellä voi olla aikoja jolloin allasosasto on muilta asiakkailta suljettu.",
    "Pieni allas on varattu opetuskäyttöön kouluaikoina pääsääntöisesti ma-pe klo 9-12.30",
    "*Lisäksi pieni allas on varattu vauvauintiin torstaisin (ei 24.12-21.1) klo 13.30-17.15. ja varattu sunnuntaisin klo 17.00-17.30.",
  ];
  const nav='<nav><form class="search-form"><div class="search-form__autocomplete"><div class="is-sr-only" aria-live="polite" role="alert"></div></div></form></nav>';
  const html=`<html><head><title>Liikuntakeskuksen aukioloajat - Kuusamo</title><link rel="canonical" href="${kuusamo.url}"></head><body>${nav}<main><h1>Liikuntakeskuksen aukioloajat</h1>${pins.map(pin=>`<p>${pin}</p>`).join("")}</main></body></html>`;
  const result=parse(kuusamo,html);
  assert.deepEqual(result.hours.map(g=>g.kind),["swim"]);
  assert.deepEqual(result.hours[0].week[0],[{start:540,end:1170}]);
  assert.deepEqual(result.hours[0].week[5],[{start:600,end:1050}]);
  assert.equal(result.hours[0].notes.length,5);
  assert.deepEqual(result.exceptions[0].intervals,[{start:420,end:930}]);
  for(const changed of [html.replace("15 minuuttia","30 minuuttia"),
    html.replace("KE 23.12 avoinna klo 7-15.45","KE 23.12 avoinna klo 7-16"),
    html.replace("</main>",'<div role="alert">Suljettu</div></main>')])
    assert.throws(()=>parse(kuusamo,changed));
  // The same nav alert still throws for a venue without the opt-in.
  assert.throws(()=>parse(kerava,nav+keravaHtml));
});

test("Pirkanmaa filters require visible evidence on the named pages",()=>{
  const cases={
    "fi-kangasalan-uimahalli-kuohu":["gym","classes"],
    "fi-nokian-uimahalli":["sauna","hotTub","gym","classes"],
    "fi-vesimaailma-louhi":["sauna","hotTub","classes","accessible"],
    "fi-ylojarven-urheilutalon-uimahalli":["cafe"],
    "fi-tampereen-maauimala":["divingTower","cafe"],
  };
  const evidence={
    "fi-kangasalan-uimahalli-kuohu":"Samassa talossa toimii myös laadukas kuntosali. vesijumppa ohjatusti ryhmässä",
    "fi-nokian-uimahalli":"saunat 15 minuuttia ennen uimahallin sulkemisaikaa Poreallas 34°C hallissa on myös kuntosali järjestetään monenlaista, erilaisille liikkujille sopivaa ohjattua liikuntaa",
    "fi-vesimaailma-louhi":"suolasaunasta vesiliukumäkeen porealtaasta panoraamasaunaan ilmoittautua vesiliikuntaryhmiin Louhi on esteetön",
    "fi-ylojarven-urheilutalon-uimahalli":"asiakkaita palveleva kahvio",
    "fi-tampereen-maauimala":"10 metrin hyppytaso Maauimalassa toimii Kahvila Kaleva",
  };
  for(const [id,keys] of Object.entries(cases)){
    const [,venue]=municipalFilters.find(([key])=>key===id);
    const descriptor={...venue,h1:venue.h1??venue.name};
    const h1=venue.headings?.length===0?"":`<h1>${descriptor.h1}</h1>`;
    const html=`<link rel="canonical" href="${venue.url}"><main>${h1}${evidence[id]}</main>`;
    const section={amenities:{}};
    applyFinnishPoolFilters(descriptor,section,html,now.toISOString());
    assert.deepEqual(Object.keys(section.amenities).sort(),[...keys].sort(),id);
    assert.throws(()=>applyFinnishPoolFilters(descriptor,{amenities:{}},
      html.replace(venue.url,venue.url+"wrong"),now.toISOString()),/identity/,id);
  }
});

test("Pohjois-Pohjanmaa filters require visible evidence on the named pages",()=>{
  const cases={
    "fi-haapajarven-uimahalli":["cafe","accessible","classes"],
    "fi-kuntokeidas-vesipekka":["cafe","gym","classes"],
    "fi-nivalan-uimahalli-uikko":["gym","cafe","classes","accessible"],
    "fi-uimahalli-lahde":["cafe","accessible","classes","babysim"],
    "fi-ylivieskan-liikuntakeskuksen-uimahalli":["sauna","cafe"],
  };
  const evidence={
    "fi-haapajarven-uimahalli":"Monipuolinen kahvio allasnostin monitoimi- ja kuntouintialtaaseen esteettömät pukuhuoneet Vesijumpat, poikkeusaikataulut yms.",
    "fi-kuntokeidas-vesipekka":"Palvelupiste ja kahvio Kuukausikortit, kuntosali Vesijumppamaksu 2 €+käyntimaksu",
    "fi-nivalan-uimahalli-uikko":"kuntosalin käyttöoikeus 24/7 Uikossa on Uikko Café ja keilahalli Altaassa järjestetään vesijumppia Altaaseen pääsee invanostimella",
    "fi-uimahalli-lahde":"Monipuolinen kahvio uimahalliin on esteetön kulku allasnostin monitoimi- tai kuntouintialtaaseen VESILIIKUNTARYHMÄT VAUVAUINTI",
    "fi-ylivieskan-liikuntakeskuksen-uimahalli":"Perinteisten saunojen lisäksi uimahallissa on höyrysauna Kahvio Messistä voit ostaa uimaliput",
  };
  for(const [id,keys] of Object.entries(cases)){
    const [,venue]=municipalFilters.find(([key])=>key===id);
    const descriptor={...venue,h1:venue.h1??venue.name};
    const headings=venue.headings??[descriptor.h1];
    const h1=headings.map(text=>`<h1>${text}</h1>`).join("");
    const html=`<link rel="canonical" href="${venue.canonical??venue.url}"><main>${h1}${evidence[id]}</main>`;
    const section={amenities:{}};
    applyFinnishPoolFilters(descriptor,section,html,now.toISOString());
    assert.deepEqual(Object.keys(section.amenities).sort(),[...keys].sort(),id);
    assert.throws(()=>applyFinnishPoolFilters(descriptor,{amenities:{}},
      html.replace(venue.canonical??venue.url,(venue.canonical??venue.url)+"wrong"),
      now.toISOString()),/identity/,id);
  }
});

test("Kemi swim-only hours, competition closure and Christmas notice",()=>{
  const p=byId("fi-kemin-uimahalli");
  const segment="Aukioloajat Allasosasto yleisöuintiaika: Maanantai 7.00-20.30 Tiistai 7.00-20.30 Keskiviikko 7.00-20.30 Torstai 7.00-20.30 Perjantai 7.00-20.30 Lauantai 12.00-16.30 Sunnuntai 9.00-16.30 Yleisöuinti päättyy arkisin klo 20.30 ja viikonloppuisin klo 16.30. Allasosastoa käyttävät uimaseurat yleisöuintiajan ulkopuolella maanantaista torstaihin kello 21.30 saakka. Näiden käyttäjien uintiaika jatkuu yleisöuintiajan päättymisen jälkeen. Kassa ja kuntosali avoinna: Arkisin 7.00-20.30 Lauantaisin ja sunnuntaisin 9.00-16.00 Poikkeavat aukioloajat Muutoksia aukioloajoissa: uimahalli on suljettuna 6.12.2026 Uimahallin henkilöstön palaveripäivinä aamupäivän uintiaika on kello 7.00-12.30 halli on suljettu kello 13.00-15.00 loppupäivän aukioloaika on kello 15.00-21.00 ja ikääntyvien vesijumppa on poikkeuksellisesti jo kello 12.00. Palaveripäivät syyskaudella 2026 Keskiviikot 9.9., 7.10., 11.11, ja 9.12. Hinnasto Tästä linkistä hinnastosivulle";
  const news="Ajankohtaista uimahallista 9.12.2026 Lauantaina 12.12.2026 uimahalli kilpakäytössä Lauantaina 12.12.2026 uimahallissa mitellään nopeudesta ja taidoista, joten koko halli on varattu kilpauimareiden käyttöön. Uimahalli… 30.11.2026";
  const rules="Uimahallin sulkeutuessa uintiaika päättyy 30 minuuttia aiemmin. Uimahallin käyttöaika on 2 tuntia. Se sisältää uimahallin allasosaston ja kuntosalin vapaan käytön.";
  const html=segPage(p,"Uimahalli | Kemi",`<p>${segment}</p><p>${rules}</p><p>${news}</p>`);
  const notice=page(p.extraUrl,
    "Kaupungin toimipisteiden aukiolot joulun aikaan 2026 ja vuoden vaihteessa | Kemi",
    "Muina aikoina ovat voimassa kunkin paikan normaaliaikataulut. Uimahalli Uimahalli on auki normaalin aikataulun mukaan lukuun ottamatta seuraavia aikoja: 23.12. kello 7-15, kassa ja kuntosali suljetaan kello 14 24.12.-27.12. suljettu 31.12. kello 7-15, kassa ja kuntosali suljetaan kello 14 1.1. suljettu 6.1. suljettu Uimahallin normaalit aukioloajat Kemi Areena");
  const result=parse(p,html,notice);
  assert.deepEqual(result.hours.map(g=>g.kind),["swim"]);
  assert.deepEqual(result.hours[0].week[5],[{start:720,end:990}]);
  assert.deepEqual(result.exceptions[0],
    {from:"2026-12-12",to:"2026-12-12",kind:"swim",intervals:[]});
  assert.deepEqual(result.exceptions[1].intervals,[{start:420,end:870}]);
  assert.equal(result.hoursSupplement.url,p.extraUrl);
  assert.throws(()=>parse(p,html.replace("12.12.2026 uimahalli kilpakäytössä","13.12.2026 uimahalli kilpakäytössä"),notice));
  assert.throws(()=>parse(p,html,notice.replace("24.12.-27.12.","24.12.-26.12.")));
  assert.throws(()=>parse(p,html));
  const parseAt=(h,at)=>p.parse(h,{url:p.url,checkedAt:at},p.id,notice);
  const noNews=segPage(p,"Uimahalli | Kemi",`<p>${segment}</p><p>${rules}</p>`);
  assert.throws(()=>parseAt(noNews,"2026-12-12T10:00:00Z"));
  assert.equal(parseAt(noNews,"2026-12-13T10:00:00Z").exceptions[0].from,"2026-12-12");
  const benign=segPage(p,"Uimahalli | Kemi",`<p>${segment}</p><p>${rules}</p>`+
    `<p>Ajankohtaista uimahallista 13.12.2026 Kynttiläuinti tiistaina Tervetuloa. Uimahalli… 9.12.2026</p>`);
  assert.equal(parseAt(benign,"2026-12-13T10:00:00Z").exceptions[0].from,"2026-12-12");
  const operative=segPage(p,"Uimahalli | Kemi",`<p>${segment}</p><p>${rules}</p>`+
    `<p>Ajankohtaista uimahallista 13.12.2026 Lauantaina 19.12.2026 uimahalli kilpakäytössä Koko halli varattu. Uimahalli…</p>`);
  assert.throws(()=>parseAt(operative,"2026-12-13T10:00:00Z"),/competition news changed/);
});

test("Utsjoki Mon/Wed/Thu swim with kassa entry and Christmas closure",()=>{
  const p=byId("fi-utsjoen-uimahalli");
  const segment="Aukioloajat 24.8.2026 alkaen Maanantai 15-20 Keskiviikko 14-18 Torstai 16-19 POIKKEUKSET: Ylimääräinen aukiolo: la 12.12.2026 klo 14-18. Uimahalli on suljettu 21.12.2026-3.1.2027 (joulu-& uudenvuodenviikko) Uimahalli on suljettu 6.1.2027 (loppiainen) Uimahalli on suljettu 17.3.2027 Uimahalli on suljettu 26.-29.3.2027 (pääsiäinen) Hinnasto";
  const html=segPage(p,"Utsjoen uimahalli | Utsjoki",
    `<p>${segment}</p><p>Uimahallin kassa suljetaan puoli tuntia ennen sulkemista.</p>`);
  const result=parse(p,html);
  assert.deepEqual(result.hours[0].week[1],[]);
  assert.deepEqual(result.hours[0].week[2],[{start:840,end:1080}]);
  assert.deepEqual(result.hours[1].week[0],[{start:900,end:1170}]);
  assert.deepEqual(result.exceptions[0],
    {from:"2026-12-12",to:"2026-12-12",kind:"swim",intervals:[{start:840,end:1080}]});
  assert.deepEqual(result.exceptions[2],
    {from:"2026-12-21",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.throws(()=>parse(p,html.replace("21.12.2026-3.1.2027","21.12.2026-4.1.2027")));
  const parseAt=(h,at)=>p.parse(h,{url:p.url,checkedAt:at},p.id);
  const noExtra=segPage(p,"Utsjoen uimahalli | Utsjoki",
    `<p>${segment.replace("Ylimääräinen aukiolo: la 12.12.2026 klo 14-18. ","")}</p>`+
    `<p>Uimahallin kassa suljetaan puoli tuntia ennen sulkemista.</p>`);
  assert.throws(()=>parseAt(noExtra,"2026-12-12T10:00:00Z"));
  assert.equal(parseAt(noExtra,"2026-12-13T10:00:00Z").exceptions[0].from,"2026-12-12");
  assert.throws(()=>parseAt(html.replace("la 12.12.2026","la 19.12.2026"),"2026-12-13T10:00:00Z"));
});

test("Tornio filters anchor on the three real h1s, soft hyphens included",()=>{
  const [,venue]=municipalFilters.find(([id])=>id==="fi-tornion-uimahalli-kylpyla");
  const section={amenities:{}};
  const html=`<title>Uimahalli - Tornio</title><link rel="canonical" href="${venue.url}"><main>
    <h1>Vauva- ja perheuinnit</h1><h1>Aikuisten uin\u00adti\u00adkurs\u00adsit</h1>
    <h1>Avoimet ve\u00adsi\u00adlii\u00adkun\u00adnat</h1>
    Sekä naisten että miesten puolella on kaksi saunaa. poreallas
    Vesijumppaan ja vesijuoksuun voit osallistua uintimaksun hinnalla
    viiden metrin hyppytaso
    Liikuntarajoitteiset pääsevät kuntouintialtaaseen allasnostimen avulla</main>`;
  applyFinnishPoolFilters({...venue,h1:venue.name},section,html,now.toISOString());
  for(const key of ["sauna","hotTub","classes","babysim","divingTower","accessible"])
    assert.equal(section.amenities[key].available,true,key);
  assert.throws(()=>applyFinnishPoolFilters({...venue,h1:venue.name},
    {amenities:{}},html.replace("\u00ad",""),now.toISOString()));
});

test("Pohjanmaa filters require visible evidence on the named pages",()=>{
  const cases={
    "fi-uintikeskus-vesiveijari":["sauna","hotTub"],
    "fi-pietarsaaren-uimahalli":["hotTub","divingTower","classes"],
    "fi-vaasan-uimahalli":["divingTower","gym","cafe","classes"],
    "fi-mustasaaren-uimahalli":["sauna","hotTub","classes","accessible"],
    "fi-laihian-uimahalli":["cafe"],
  };
  const evidence={
    "fi-uintikeskus-vesiveijari":"Kummaltakin puolelta löytyy kahdet pesu- ja saunatilat Porealtaat (2 kpl)",
    "fi-pietarsaaren-uimahalli":"vesiliukumäki, hyppytorni ja poreallas ohjattua toimintaa, kuten vesivoimistelua",
    "fi-vaasan-uimahalli":"Pääsymaksulla käytössäsi ovat neljä allasta, kuntosali, vesijumpat neljä erilaista allasta, hyppytorni, kuntosali, kahvio-ravintola",
    "fi-mustasaaren-uimahalli":"kuusi erilaista allasta, vesiliukumäki sekä sauna Poreallas1,0m~33ºC Virtuaalinen vesijumppanäyttö on käytettävissä Siirrettävä henkilönostin on käytettävissä",
    "fi-laihian-uimahalli":"Uintiaika päättyy ja kahvio sulkeutuu",
  };
  for(const [id,keys] of Object.entries(cases)){
    const [,venue]=municipalFilters.find(([key])=>key===id);
    const descriptor={...venue,h1:venue.h1??venue.name};
    const headings=venue.headings??[descriptor.h1];
    const h1=headings.map(text=>`<h1>${text}</h1>`).join("");
    const html=`<link rel="canonical" href="${venue.canonical??venue.url}"><main>${h1}${evidence[id]}</main>`;
    const section={amenities:{}};
    applyFinnishPoolFilters(descriptor,section,html,now.toISOString());
    assert.deepEqual(Object.keys(section.amenities).sort(),[...keys].sort(),id);
    assert.throws(()=>applyFinnishPoolFilters(descriptor,{amenities:{}},
      html.replace(venue.canonical??venue.url,(venue.canonical??venue.url)+"wrong"),
      now.toISOString()),/identity/,id);
  }
});

test("Häme filters set only anchored amenities and throw on identity change",()=>{
  const cases={
    "fi-riihimaen-uimahalli":["sauna","hotTub","gym","classes","babysim","divingTower","cafe","accessible","relaxArea"],
    "fi-heinolan-uimahalli":["sauna","hotTub","gym","classes","cafe","accessible","relaxArea"],
    "fi-orimattilan-uimahalli":["sauna","classes","accessible","cafe","relaxArea"],
    "fi-hollolan-uimahalli":["gym","classes","accessible","cafe"],
  };
  for(const [id,keys] of Object.entries(cases)){
    const [,venue]=municipalFilters.find(([key])=>key===id);
    assert.ok(venue,id);
    const descriptor={...venue,h1:venue.h1??venue.name};
    const headings=venue.headings??[descriptor.h1];
    const evidence=Object.values(venue.amenities).flatMap(v=>
      (Array.isArray(v)?v:[v]).map(re=>re.source.replace(/\\(.)/g,"$1"))).join(" ");
    const html=`<link rel="canonical" href="${venue.canonical??venue.url}"><main>`+
      headings.map(text=>`<h1>${text}</h1>`).join("")+evidence+"</main>";
    const section={amenities:{}};
    applyFinnishPoolFilters(descriptor,section,html,now.toISOString());
    assert.deepEqual(Object.keys(section.amenities).sort(),[...keys].sort(),id);
    assert.throws(()=>applyFinnishPoolFilters(descriptor,{amenities:{}},
      html.replace(venue.canonical??venue.url,(venue.canonical??venue.url)+"wrong"),
      now.toISOString()),/identity/,id);
  }
});

test("Riihimäki reads swim column, entry -30, Christmas closure",()=>{
  const p=municipalAdditions.find(p=>p.id==="fi-riihimaen-uimahalli");
  const body="Kassa ja kahvio avoinna Uinti-ja kuntosali avoinna Uimahalli avoinna "+
    "Maanantai 6-20 6-20.30 6-21 Tiistai 10-20 10-20.30 10-21 Keskiviikko 6-20 6-20.30 6-21 "+
    "Torstai 6-20 6-20.30 6-21 Perjantai 6-20 6-20.30 6-21 Lauantai 10-17 10-17.30 10-18 "+
    "Sunnuntai 10-17 10-17.30 10-18 Poikkeavat aukioloajat ja tapahtumat "+
    "Itsenäisyyspäivän aattona 5. joulukuuta olemme avoinna 10-18. Itsenäisyyspäivänä 6. joulukuuta "+
    "uimahalli on suljettu. Joulu ja Uusi Vuosi Jouluaaton aattona 23. joulukuuta olemme avoinna kello 10-18. "+
    "Olemme suljettuna 24. joulukuuta 2026-3. tammikuuta 2027 välisen ajan lasten kahluualtaan remontin "+
    "vuoksi. Avaamme jälleen maanantaina 4. tammikuuta kello 6. Loppiainen "+
    "Loppiaisena 6. tammikuuta 2027 olemme avoinna kello 10-18 "+
    "Kassa sulkeutuu tuntia ennen uimahallin sulkeutumista. "+
    "Uinti-ja kuntosaliaika päättyy puolituntia ennen hallin sulkeutumista. "+
    "Riihimäen uimaseura järjestää uintikilpailut 23. tammikuuta 2027. "+
    "Uimahalli on suljettuna koko päivän ajan muulta käytöltä.";
  const riihimakiHtml=page(p.url,"Uimahalli - Riihimäki",body);
  const r=parse(p,riihimakiHtml);
  assert.deepEqual(r.hours[0].week[1],[{start:600,end:1230}]);
  assert.deepEqual(r.hours[1].week[5],[{start:600,end:1020}]);
  assert.deepEqual(r.exceptions.filter(e=>e.kind==="swim").map(e=>[e.from,e.to]),
    [["2026-12-23","2026-12-23"],["2026-12-24","2027-01-03"],["2027-01-06","2027-01-06"],["2027-01-23","2027-01-23"]]);
  assert.throws(()=>parse(p,riihimakiHtml.replace("6-20.30","6-20")));
});

test("Pohjois-Savo filters require visible evidence on the named pages",()=>{
  const cases={
    "fi-saukko-iisalmen-uimahalli":["sauna","gym","cafe","classes","babysim","divingTower","accessible"],
    "fi-suonenjoen-uimahalli":["sauna","gym","cafe","classes","babysim","accessible"],
    "fi-fontanella-kylpyla":["sauna","gym","classes"],
    "fi-kylpyla-vesileppis":["sauna","hotTub","cafe"],
    "fi-runnin-kylpyla":["sauna","hotTub","gym","classes"],
  };
  const evidence={
    "fi-saukko-iisalmen-uimahalli":"Pesutiloissa liikkujaa odottaa rentouttava sauna ja kattava kuntosali. Kokemuksen kruunaa uimahallin kahvila. Ohjatun liikunnan ryhmien kertamaksu 5,00 €. Uimahalli Saukossa järjestetään vauvauinteja. 3 metrin hyppytorni. Jumppa-altaaseen pääsee allasnostimella.",
    "fi-suonenjoen-uimahalli":"naisten sekä miesten puolilla omat saunat, kuntosalin itsepalvelu ovesta, asiakaspalvelu, kahvio, matkailuinfo, virtuaalivesijumppanäyttö, Ilmoittaudu vauvauintiin, Uimahalli on täysin esteetön",
    "fi-fontanella-kylpyla":"Miesten ja naisten pesutilat, saunat ja kulkureitit altaille toiminnassa normaalisti. keilaus, squash ja kuntosali. virtuaalisten ja ohjattujen vesijumppien lisäksi",
    "fi-kylpyla-vesileppis":"normaalien saunojen lisäksi höyrysaunassa, porealtaassa ja allasbaarissa",
    "fi-runnin-kylpyla":"Savusaunan suuri löylyhuone. Hydrohex vesijumpasta sekä porealtaista. 10 käyntikertaa täysin uudistuneelle kuntosalille.",
  };
  for(const [id,keys] of Object.entries(cases)){
    const [,venue]=[...municipalFilters,...publicFilters].find(([key])=>key===id);
    const descriptor={...venue,h1:venue.h1??venue.name};
    const headings=venue.headings??[descriptor.h1];
    const h1=headings.map(text=>`<h1>${text}</h1>`).join("");
    const html=`<link rel="canonical" href="${venue.url}"><main>${h1}${evidence[id]}</main>`;
    const section={amenities:{}};
    applyFinnishPoolFilters(descriptor,section,html,now.toISOString());
    assert.deepEqual(Object.keys(section.amenities).sort(),[...keys].sort(),id);
    assert.throws(()=>applyFinnishPoolFilters(descriptor,{amenities:{}},
      html.replace(venue.url,venue.url+"wrong"),now.toISOString()),/identity/,id);
  }
});

test("SYK school public swim ke-pe + la, entry -60, swim -30, Christmas closed",()=>{
  const p=municipalAdditions.find(p=>p.id==="fi-helsingin-suomalaisen-yhteiskoulun-uimahalli");
  const body="Uimahalli on avoinna yleisölle 1.9.2026-31.5.2027 seuraavasti: "+
    "keskiviikkoisin, torstaisin ja perjantaisin klo 16.00-21.00 lauantaisin klo 9.00-16.00 "+
    "Huom. sisälle pääsee vielä tunti ennen sulkemisaikaa ja altaasta pitää poistua viimeistään puoli tuntia ennen sulkemisaikaa "+
    "Huom. poikkeusajat, jolloin uimahalli on suljettu: itsenäisyyspäivänä sunnuntaina 6.12.2026 "+
    "jouluna keskiviikosta 23.12.2026 sunnuntaihin 27.12.2026 uutenavuotena torstaista 31.12.2026 perjantaihin 1.1.2027 "+
    "loppiaisena keskiviikkona 6.1.2027 pääsiäisenä torstaista 25.3.2027 maanantaihin 29.3.2027 helatorstaina 6.5.2027 "+
    "Maksut Kertamaksut Aikuiset 5,95 € Lapset (0-6 v) 0 €, (7-16 v) 3,25 € "+
    "Huom. alle 12-vuotiaat voivat käydä uimassa vain aikuisen seurassa. "+
    "Eläkeläiset, opiskelijat, varus-/siviilipalvelusmiehet 3,25 € "+
    "Sarjaliput Aikuiset 10 uintikertaa 53,60 € Lapset, eläkeläiset, opiskelijat 10 uintikertaa 29,10 € "+
    "Maksuvälineenä käy vain kortti, ei käteinen.";
  const html=`<title>Uimahalli - SYK</title><link rel="canonical" href="${p.url}">`+
    `<article class="article-content"><h1>Uimahalli</h1>${body}</article>`;
  const r=parse(p,html);
  assert.deepEqual(r.hours[0].week[0],[]);
  assert.deepEqual(r.hours[0].week[2],[{start:960,end:1230}]);
  assert.deepEqual(r.hours[1].week[5],[{start:540,end:900}]);
  assert.deepEqual(r.exceptions.filter(e=>e.kind==="swim").map(e=>[e.from,e.to]),
    [["2026-12-23","2026-12-27"],["2026-12-31","2027-01-01"],["2027-01-06","2027-01-06"],
     ["2027-03-25","2027-03-29"],["2027-05-06","2027-05-06"]]);
  assert.equal(r.hours[0].validTo,"2027-05-31");
  assert.throws(()=>parse(p,html.replace("16.00","15.00")));
});

test("Porin maauimala winter talviuinti, outdoor route and pinned exceptions",()=>{
  const p=byId("fi-porin-maauimala");
  const facility=seed.facilities.find(f=>f.id===p.id);
  assert.equal(p.matches(facility,facility.sections[0]),true);
  const html=segPage(p,"Maauimala - Porin kaupunki",
    "Aukioloajat 15.10.2026-2.4.2027, talviuinti ma, ke-pe klo 15.00-21.00 ti, la-su suljettu "+
    "Uintiaika päättyy puoli tuntia ennen sulkemisaikaa. Lipunmyynti sulkeutuu tuntia ennen "+
    "sulkemisaikaa. Kassa on auki laitoksen sulkemiseen saakka");
  const extra=page(p.extraUrl,"Poikkeavat aukioloajat - Porin kaupunki",
    "Maauimala: Altaiden vuorot, Timmi Muiden tilojen vuorot, Timmi Maauimalan nettikamerat "+
    "23.12.2026 avoinna klo 12-18 jouluaaton aatto 24.-25.12.2026 suljettu joulu "+
    "31.12.2026-1.1.2027 suljettu uusi vuosi 6.1.2027 suljettu loppiainen "+
    "Porin urheilutalo: Palloilusalin vuorot, Timmi Kuntosalin vuorot, Timmi "+
    "23.12.2026 avoinna klo 8-16 jouluaaton aatto 6.1.2027 avoinna klo 10-17 loppiainen");
  const result=parse(p,html,extra);
  assert.equal(result.hours[0].label,"Talviuinti");
  // February gate (C 1117 r9): season 15.10.2026-2.4.2027 brackets
  // February, exception list has no February row, so through runs
  // to 2027-02-28 only (March/Easter unclaimed).
  assert.equal(p.through,"2027-02-28");
  assert.deepEqual(result.hours.map(h=>h.validTo),["2027-02-28","2027-02-28"]);
  assert.equal(result.exceptions.some(e=>e.from>="2027-02-01"),false);
  assert.deepEqual(result.hours[0].week[0],[{start:900,end:1230}]);
  assert.deepEqual(result.hours[0].week[1],[]);
  assert.deepEqual(result.hours[1].week[4],[{start:900,end:1200}]);
  assert.deepEqual(result.exceptions[0],
    {from:"2026-12-23",to:"2026-12-23",kind:"swim",intervals:[{start:720,end:1050}]});
  assert.throws(()=>parse(p,html.replace("15.00-21.00","15.00-20.00"),extra));
  assert.throws(()=>parse(p,html,extra.replace("klo 12-18","klo 12-16")));
  assert.throws(()=>parse(p,html));
  // A February row appended to the Maauimala list (before the next
  // facility heading) breaks the extended pin; a February row under
  // another facility does not. A February notice on the venue page
  // throws for review.
  assert.throws(()=>parse(p,html,extra.replace("Porin urheilutalo:",
    "15.2.2027 suljettu huolto Porin urheilutalo:")),/exceptions/u);
  assert.equal(parse(p,html,extra.replace("6.1.2027 avoinna klo 10-17 loppiainen",
    "6.1.2027 avoinna klo 10-17 loppiainen 15.2.2027 suljettu huolto"))
    .hours[0].validTo,"2027-02-28");
  assert.throws(()=>parse(p,html.replace("</main>",
    "<p>Huoltokatko 15.2.2027.</p></main>"),extra),/dated notice/u);
  // Edition gate: 28.2 parses, 1.3 throws.
  const at=checkedAt=>p.parse(html,{url:p.url,checkedAt},p.id,extra);
  assert.equal(at("2027-02-28T10:00:00Z").hours[0].validTo,"2027-02-28");
  assert.throws(()=>at("2027-03-01T10:00:00Z"));
});

test("Lauttasaari school public swim ti-pe + la, swim -20, entry -45, Christmas closed",()=>{
  const p=municipalAdditions.find(p=>p.id==="fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu");
  const body="Uimahalli avataan julkisivuremontin jälkeen maanantaina 2.11.2026. "+
    "Ensimmäinen yleisövuoro on tiistaina 3.11.2026. "+
    "Täältä voit tutustua liikuntatilojen pelastussuunnitelmaan. "+
    "Aukioloajat Päivä Klo Tiistai 16.30-21.00 Keskiviikko 16.30-21.00 "+
    "Torstai 16.30-21.00 Perjantai 16.30-21.00 Lauantai 7.30-16.30 "+
    "Poikkeukset Uimahalli on suljettu 6.12.2026 itsenäisyyspäivä "+
    "20.12.2026-1.1.2027 joululoma 6.1.2027 loppiainen "+
    "26.-29.3.2027 pääsiäinen 1.5.2027 vappu 6.5.2027 helatorstai "+
    "Uimahalli jää kesätauolle 5.6.2027 alkaen ja se avautuu taas syksyllä 2027. "+
    "Kevään viimeinen vuoro on siis 4.6.2027. "+
    "Uintihinnat Ryhmä Kertalippu 10 kerran sarjalippu Aikuiset 7 € 62 € "+
    "Opiskelijat 4,5 € 40 € Lapset (7-17v) 4 € 35 € Eläkeläiset 4 € 35 € "+
    "Työttömät 4 € 35 € Invalidit 4 € 35 € Lykin oppilaat ja opiskelijat 2 € "+
    "Muuta Uintiaika päättyy 20 minuuttia ennen sulkemisaikaa. "+
    "Sisään pääsee vielä 45 minuuttia ennen sulkemista. "+
    "Uimavalvonnasta ja kassapalvelusta vastaa tällä kaudella TG Klubben Oy. "+
    "Mukavia uintihetkiä toivottaa Lykin väki!";
  const html=`<title>Uimahalli ja liikuntasalit - Lauttasaaren Yhteiskoulu</title><link rel="canonical" href="${p.url}">`+
    `<main><h1>Uimahalli ja liikuntasalit</h1>${body}<p>Liikuntasalit Vuokra-ajat arki-iltaisin klo 16.15-22.00</p></main>`;
  const r=parse(p,html);
  assert.deepEqual(r.hours[0].week[0],[]);
  assert.deepEqual(r.hours[0].week[1],[{start:990,end:1240}]);
  assert.deepEqual(r.hours[0].week[5],[{start:450,end:970}]);
  assert.deepEqual(r.hours[1].week[1],[{start:990,end:1215}]);
  assert.deepEqual(r.hours[1].week[5],[{start:450,end:945}]);
  assert.deepEqual(r.exceptions.filter(e=>e.kind==="swim").map(e=>[e.from,e.to]),
    [["2026-12-20","2027-01-01"],["2027-01-06","2027-01-06"],
     ["2027-03-26","2027-03-29"],["2027-05-01","2027-05-01"],["2027-05-06","2027-05-06"]]);
  assert.equal(p.through,"2027-06-04");
  assert.equal(r.hours[0].validTo,"2027-06-04");
  // Seed Easter/May swim closures are now retained, so refresh can
  // replace the seed hall-hours week with swim -20 / entry -45.
  const seedSection=seed.facilities.find(f=>f.id===p.id).sections[0];
  assert.equal(p.ownsPrevious(seedSection,r,new Date("2026-12-12T12:00:00Z")),true);
  assert.throws(()=>parse(p,html.replace("16.30-21.00","16.30-20.00")));
});

test("winterEnd seven carry per-venue through 2027-01-31, shared cap unmoved",()=>{
  // Standing week + bounded holiday exceptions through 6.1.; 7.-31.1. has
  // no Finnish public holiday. Each venue extends individually; the shared
  // winterEnd default (2027-01-06) must not move for unreviewed venues.
  for(const id of ["fi-kankaanpaan-uimahalli","fi-isonkyron-uimahalli",
      "fi-keravan-uimahalli","fi-imatran-uimahalli","fi-kemin-uimahalli"])
    assert.equal(municipalAdditions.find(p=>p.id===id).through,"2027-01-31",id);
  // Pinned copy itself runs further: Haapavesi Sunday list to
  // 4.4.2027, Lauttasaari last spring session 4.6.2027.
  assert.equal(get("haapaveden").through,"2027-04-04");
});
