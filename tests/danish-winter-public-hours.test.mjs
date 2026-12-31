import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import { winterPublicPools } from "../scripts/danish-winter-public-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now = new Date("2026-12-11T21:40:00Z");
const [harlev,aeroe,mag,gud,rod,sne] = winterPublicPools;
const pages = new Map([
  [harlev.url, "<title>Svømning | harlev-ik.dk</title> Benyt indgang 14 til svømmehallen Sæsonen går fra 17. august 2026 til 30. april 2027. Kalender Offentlig svømning Onsdag kl. 19-21 Lørdag kl. 12-14 Priser:"],
  [aeroe.url, "<title>Svømmehal</title> Markgade 1, 5960 Marstal Svømmehallen holder åben lørdag og søndag fra kl. 10.00-14.00. Dog er undtaget i påsken, Kr. Himmelfart og pinsen, samt juli måned, hvor der holdes lukket. Priser og praktik Svømmehallen holder åbent for offentligheden hver lørdag og søndag fra klokken 10.00-14.00, onsdage fra kl. 16.00-20.00, samt på alle hverdage i skolernes efterårsferie og vinterferie"],
  [mag.url, "Maglegårdsbadet Bakkesvinget 67 4000 Roskilde Åbningstider Mandag 06:30 - 07:50 Tirsdag 06:30 - 07:50 Onsdag 06:30 - 07:50 Torsdag 06:30 - 07:50 Fredag 06:30 - 07:50 Lørdag Lukket Søndag Lukket Telefon 08:00 - 12:00"],
  [mag.extraUrl, "Morgensvømning er alle hverdage fra kl. 06.30-07.50. Undtagen i skolernes ferier. For at svømme i Maglegårdsbadet skal man have købt månedsabonnement eller klippekort."],
  [gud.url, '<title>Svømmehal | Gudenåcenteret</title><link rel="canonical" href="'+gud.url+'"><h1>Svømmehallen</h1> Svømmehallen i Gudenåcenteret længde på 25 meter og har 6 svømmebaner Gudenåcenterets børnebassin er 12,5 m. Der er sauna i begge baderum. Svømmehallens offentlige åbningstider Mandag lukket Tirsdag 16.00-18.00 Onsdag MORGEN 06.00-08.00 samt igen 19.00-21.00 Torsdag lukket Fredag 17.00 – 19.30 Lørdag 10.00 – 13.00 Søndag 10.00 – 14.00 Den første fredag Morgensvømning er for de voksne Der kaldes op fra bassinerne 20 min. før lukketid.'],
  [rod.url, '<title>Åbningstider - opening hours</title><h1>Åbningstider - opening hours</h1> Åbningstider / Opening hours Mandag / Monday 7.00-9.00 & 16.00-18.00 17.45-18.30 Aquatræning Tirsdag / Tuesday 6.30-8.00 Onsdag / Wednesday 7.00-9.00 & 16.00-18.00 09.15-11.00 Voksensvømning 17.45-18.30 Aquatræning Torsdag / Thursday 6.30-8.00 Fredag / Friday 7.00-9.00 & 16.00-18.00 Lørdag / Saturday 7.00-09.00 Søndag / Sunday 9.00-12.00 Opkald fra bassinet 15 minutter før sluttidspunkt <a href="Roedby%20Svoemmehal.pdf">PDF</a>'],
  [rod.extraUrl, "22. december med normale åbningstider Rødby Svømmehal vil derefter være lukket den 23. - 24. - 25. - 26. og 27. december 2026. Mellem jul og nytår vil der ekstraordinært være åbent mandag, tirsdag og onsdag - d.v.s. 28. - 29. - og 30 december i tidsrummet kl. 10.00 - 12.00 . Der er normale åbningstider igen fra og med lørdag, den 2. januar 2027."],
  [sne.url, '<h1>SVØMMEHAL</h1> Snedsted Hallen Sauna i begge omlædningsrum Udspringstårn 1 meter vippe Billetter til svømmehallen skal købes i sportscaféen. Normale åbningstider off. svømning (I sommerferien fra 12-16) Mandag 19-21 Onsdag 9-11 (ingen varmtvandsbassin) Onsdag 19-21 lørdag/søndag 14-17 Se åbningstider for helligdage her: <a onclick="getfile.aspx?f=83574">PDF</a>'],
]);
async function replay(pool, change = s=>s, date = now) {
  const facility = structuredClone(catalogue.facilities.find(f=>f.id===pool.id));
  const result = await refreshNordicCatalogue({...catalogue,facilities:[facility],cardThumbnails:undefined},{
    now:date,report:()=>{},fetchImpl:async url=>{
      const response = new Response(change(pages.get(String(url))??"changed",String(url)));
      return Object.defineProperty(response,"url",{value:String(url)});
    },
  });
  return result.facilities[0].sections[0];
}

test("Danish winter public sessions exclude telephone hours, holidays and unrelated courses",async()=>{
  for (const [pool,day,start,end] of [[harlev,2,1140,1260],[aeroe,2,960,1200],[mag,4,390,470]]) {
    const section = await replay(pool);
    assert.equal(section.sources.hours.checkedAt,now.toISOString(),pool.id);
    assert.deepEqual(section.hours[0].week[day],[{start,end}]);
    assert.equal(section.hours[0].validTo,"2026-12-18");
    assert.notEqual((await replay(pool,s=>s,new Date("2026-12-18T23:10:00Z"))).sources.hours.checkedAt,"2026-12-18T23:10:00.000Z");
  }
  for(const [pool,term] of [[harlev,"Offentlig"],[aeroe,"16.00"],[mag,"klippekort"]]) {
    assert.notEqual((await replay(pool,s=>s.replace(term,"?"))).sources.hours.checkedAt,now.toISOString());
  }
});

test("Gudenåcenteret applies pool exit and adult restriction, confirms lanes, sauna and small pool independently",async()=>{
  const section = await replay(gud);
  assert.equal(section.sources.hours.checkedAt,now.toISOString());
  assert.equal(section.hours[0].week[2][0].restricted,true);
  assert.equal(section.hours[0].week[2][0].end,460);
  assert.equal(section.pools[1].length,12.5);
  assert.equal(section.pools[0].lanes,6);
  assert.notEqual(section.amenities.divingTower?.available,true);
  const changed=await replay(gud,s=>s.replace("20 min.","25 min."));
  assert.notEqual(changed.sources.hours.checkedAt,now.toISOString());
  assert.equal(changed.amenities.sauna.source.checkedAt,now.toISOString());
  const hidden=await replay(gud,s=>s.replace("Der er sauna i begge baderum.","<p hidden>Der er sauna i begge baderum.</p>"));
  assert.notEqual(hidden.amenities.sauna.source.checkedAt,now.toISOString());
});

test("Rødby separates public access, adult swimming, aquatic classes and Christmas exceptions",async()=>{
  const section=await replay(rod);
  assert.equal(section.sources.hours.checkedAt,now.toISOString());
  assert.equal(section.hours[0].week[2][1].restricted,true);
  assert.deepEqual(section.exceptions[1].intervals,[{start:600,end:705}]);
  assert.equal(section.exceptions[2].unconfirmed,true);
  const changed=await replay(rod,s=>s.replace("22. december","20. december"));
  assert.notEqual(changed.sources.hours.checkedAt,now.toISOString());
  assert.equal(changed.amenities.classes.source.checkedAt,now.toISOString());
  const absent=await replay(rod,s=>s.replaceAll("Aquatræning","-"));
  assert.notEqual(absent.amenities.classes?.source?.checkedAt,now.toISOString());
});

test("Snedsted verifies the separate holiday edition and keeps admission unknown",async()=>{
  const source={url:sne.url,checkedAt:now.toISOString()};
  const parsed=sne.parse(pages.get(sne.url),source,sne.id,{previous:[]});
  assert.equal(parsed.hours[0].week[2].length,2);
  assert.equal(parsed.hours[1].week[0],null);
  assert.equal(parsed.exceptions[1].from,"2026-12-26");
  const changed=await replay(sne);
  assert.notEqual(changed.sources.hours.checkedAt,now.toISOString());
  for (const key of ["sauna","divingTower","cafe"]) assert.equal(changed.amenities[key].source.checkedAt,now.toISOString());
  const boardOnly=await replay(sne,s=>s.replace("Udspringstårn ",""));
  assert.notEqual(boardOnly.amenities.divingTower.source.checkedAt,now.toISOString());
});

test("Snedsted's current NYE page keeps the same holiday PDF and adds only the separately announced December 23",()=>{
 const source={url:sne.url,checkedAt:"2026-12-31T12:12:00Z"};
 const previous=sne.parse(pages.get(sne.url),source,sne.id,{previous:[]}).exceptions;
 const current='<h1>SVØMMEHAL</h1> Snedsted Hallen ÅBNINGSTIDER Juleferien 2026 D. 23. december samt 26. - 30. december Kl 14:00 til 17:00 Normale åbningstider off. svømning Mandag 19-21 Onsdag 9-11 (ingen varmtvandsbassin) Onsdag 19-21 lørdag/søndag 14-17 <a onclick="getfile.aspx?f=83574">Åbningstider i helligdagene.pdf (81.7 Kb)</a> PRISER';
 const parsed=sne.parse(current,source,sne.id,{previous});
 assert.deepEqual(parsed.exceptions[0],{from:"2026-12-23",to:"2026-12-23",kind:"swim",intervals:[{start:840,end:1020}]});
 assert.deepEqual(parsed.exceptions.slice(1),previous);
 assert.equal(parsed.hours[0].validTo,"2027-02-07");
 assert.throws(()=>sne.parse(current.replace("f=83574","f=83575"),source,sne.id,{previous}));
 assert.throws(()=>sne.parse(current.replace("Kl 14:00 til 17:00","Kl 13:00 til 17:00"),source,sne.id,{previous}));
 assert.throws(()=>sne.parse(current.replace("PRISER","Nytårsdag åbent PRISER"),source,sne.id,{previous}));
});
