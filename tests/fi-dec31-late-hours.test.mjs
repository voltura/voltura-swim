import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {currentMunicipalHours,municipalAdditions} from "../scripts/fi-municipal-additions.mjs";
import {spaAdditions} from "../scripts/fi-spa-additions.mjs";
import {fetchFinnishPage} from "../scripts/fi-browser-source.mjs";

const checkedAt="2026-12-31T15:15:00Z";
const through="2027-01-31";
const digest=text=>createHash("sha256").update(text).digest("hex");
const route=id=>municipalAdditions.find(p=>p.id===id);
const source=p=>({url:p.url,checkedAt});
const dates=(r,date,kind)=>r.exceptions.find(e=>e.from===date&&e.kind===kind)?.intervals;
// Minimal synthetic timetable evidence; production uses the complete current
// operator document digest, not a copy of the website or bundled assets.
const paimio="POIKKEUSAIKATAULU SYKSY 2026-ALKUVUOSI 2027 TO 31.12. SULJETAAN KLO 17, uudenvuoden aatto PE 1.1.2027 SULJETTU, uudenvuoden päivä KE 6.1.2027 SULJETTU, loppiainen TO 7.1.2027 auki klo 15-21 henkilökunnan koulutuksen vuoksi ma klo 8-21 vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30 ti klo 6-21 ke klo 12-21 to 6-21 vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30 pe 9-21 la 12-18 su 12-17 Ulko-ovet ja kassa suljetaan 60 min ennen aukioloajan päättymistä. Kuntosalilta ja altailta on poistuttava 30 min ennen aukioloajan päättymistä";
const kuusamo="Koulujen uinnit jatkuvat jälleen joululoman jälkeen viikolla 2. Viikko 53 MA 28.12 uimahalli avoinna klo 12-19.45 TO 31.12 avoinna klo 7-15.45 PE 1.1 suljettu Viikko 1 KE 6.1 uimahalli avoinna klo 10-17.45 Uimahalli ja saunat ma klo 9-19.45** ti-pe klo 7-19.45** la ja su klo 10-17.45 Allasosasto suljetaan 15 minuuttia aiemmin. Pieni allas on varattu opetuskäyttöön kouluaikoina pääsääntöisesti ma-pe klo 9-12.30 Palvelupisteen normaalit aukioloajat: ma-pe klo 7-20 la-su klo 10-17 Palvelupisteen ollessa suljettu sisäänpääsy vain omalla voimassa olevalla kausi-tai sarjakortilla.";
const cases=[
  {id:"fi-paimion-uimahalli-solina",name:"Paimion uimahalli Solina",operator:"Paimio",code:"577",lipas:505932,address:"Vistantie 31, 21530 Paimio",location:[60.4543408369845,22.6906558443793],text:paimio},
  {id:"fi-kuusamon-uimahalli",name:"Kuusamon uimahalli",operator:"Kuusamo",code:"305",lipas:505872,address:"Kitkantie 42, 93600 KUUSAMO",location:[65.9710396986719,29.1794836195375],text:kuusamo},
];
for(const c of cases){
  test(`${c.name}: exact blank live registry identity and current timetable`,()=>{
    const p=route(c.id), url="https://api.lipas.fi/v1/sports-places/"+c.lipas;
    const section={id:c.id,name:c.name,environment:"indoor",address:c.address,location:c.location,website:url,hours:[],exceptions:[],holidays:[],sources:{hours:{url,checkedAt:""},facts:{url}}};
    const f={id:c.id,name:c.name,operator:c.operator,municipalityCode:c.code,sections:[section]};
    const r=currentMunicipalHours(c.id,c.text,source(p),through,digest(c.text));
    assert.equal(p.matches(f,section),true);
    assert.equal(p.ownsPrevious(section,r,new Date(checkedAt)),true);
    const different={...section,address:"Wrong address"};
    assert.equal(p.matches({...f,sections:[different]},different),false);
    const closed={...section,closure:{from:"2026-12-31"}};
    assert.equal(p.matches({...f,sections:[closed]},closed),false);
    assert.equal(p.ownsPrevious(closed,r,new Date(checkedAt)),false);
    assert.ok(r.hours.every(g=>g.validFrom==="2026-12-31"&&g.validTo===through));
    assert.deepEqual(dates(r,"2027-01-01","swim"),[]);
    assert.throws(()=>currentMunicipalHours(c.id,c.text+" New closure",source(p),through,digest(c.text)),/Changed/);
    assert.throws(()=>currentMunicipalHours(c.id,c.text,source(p),through),/Changed/);
    assert.throws(()=>currentMunicipalHours(c.id,c.text.replace("PE 1.1","PE 2.1"),source(p),through,digest(c.text.replace("PE 1.1","PE 2.1"))),/Missing/);
    if(c.id.includes("paimio")){
      assert.deepEqual(dates(r,"2026-12-31","swim"),[{start:360,end:990}]);
      assert.deepEqual(dates(r,"2026-12-31","entry"),[{start:360,end:960}]);
      assert.deepEqual(dates(r,"2027-01-06","swim"),[]);
      assert.deepEqual(dates(r,"2027-01-07","swim"),[{start:900,end:1170}]);
      assert.deepEqual(dates(r,"2027-01-07","entry"),[{start:900,end:1170}]);
      assert.deepEqual(r.hours[1].week[0],[{start:480,end:1170}]);
      assert.deepEqual(r.hours[1].week[3],[{start:360,end:1170}]);
      assert.equal(r.hours[1].label,"Sisäänpääsy");
      assert.ok(r.hours[1].notes.some(x=>x.includes("klo 20 asti")));
    }else{
      assert.deepEqual(dates(r,"2026-12-31","swim"),[{start:420,end:930}]);
      assert.deepEqual(dates(r,"2027-01-06","swim"),[{start:600,end:1050}]);
      assert.equal(r.hours.length,1);
      assert.equal(r.hours[0].kind,"swim");
      assert.ok(r.hours[0].notes.some(x=>x.includes("kausi- tai sarjakortilla")));
    }
  });
}

test("Lähde changed payment copy still proves a public day ticket and preserves adult/overnight restrictions",()=>{
  const p=spaAdditions.find(a=>a.id==="fi-hotelli-lahteen-kylpyla");
  const body="Kylpylä on avoinna ma-to klo 10-20, pe-la 10-23, su 10-20. Uudenvuoden aatto to 31.12. 10-01, pe 1.1. 10-23 Kylpylään otetaan rajattu määrä asiakkaita yhdellä kertaa, voit varata haluamasi kellonajan etukäteen. Varaa tästä Aikuisten kylpylälippu 29 €/ hlö (sis. juoman tai kosmetiikkasetin) Alle 12-vuotiaiden lasten kylpylälippu 22 €/ hlö (sis. vain sisäänpääsyn) Kylpylän ikäraja päivittäin klo 18 jälkeen on 18-vuotta. Voit maksaa kylpylälipun myös Epassilla. Suorita maksu paikan päällä saapuessasi valitsemalla sovellusmaksu paikan päällä ja näytä maksuvahvistus kassalla. Kylpylävuoro kestää max. 2 tuntia kerrallaan, aukioloaikojen puitteissa. Huomioithan, että allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.";
  const parse=text=>p.parse(`<title>${p.title}</title><link rel="canonical" href="${p.url}"><main>${text}</main>`,source(p),p.id);
  const r=parse(body);
  assert.deepEqual(dates(r,"2027-01-01","swim"),[{start:0,end:30,restricted:true,note:"Vain 18 vuotta täyttäneille."},{start:600,end:1080},{start:1080,end:1350,restricted:true,note:"Vain 18 vuotta täyttäneille."}]);
  assert.throws(()=>parse(body.replace("Aikuisten kylpylälippu","Hotellivieraiden kylpylälippu")));
  assert.throws(()=>parse(body+" Kylpylä suljettu."));
  assert.throws(()=>parse(body.replace("näytä maksuvahvistus kassalla","maksa hotellivarauksessa")));
  assert.throws(()=>parse(body.replace("klo 18 jälkeen","klo 20 jälkeen")));
});

test("new Finnish municipal HTML retry is confined to exact public URLs and HTTP 500",async()=>{
  for(const c of cases){
    const p=route(c.id),calls=[];
    const response=(status,body,url)=>{const r=new Response(body,{status,headers:{"content-type":"text/html"}});Object.defineProperty(r,"url",{value:url});return r;};
    const fetchImpl=async(url,init)=>{calls.push([url,init?.headers]);return calls.length===1?response(500,"",url):response(200,"<main>public</main>",url);};
    assert.match(await fetchFinnishPage(p.url,{fetchImpl,retries:0}),/public/);
    assert.equal(calls.length,2);
    assert.equal(calls[1][0],p.url);
    assert.match(new Headers(calls[1][1]).get("accept-language"),/^fi-FI/u);
  }
});
