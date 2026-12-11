import test from "node:test";
import assert from "node:assert/strict";
import { publicAdditions } from "../scripts/fi-public-additions.mjs";
import { publicFilters } from "../scripts/fi-public-filters.mjs";
import { applyFinnishPoolFilters } from "../scripts/finnish-pool-filters.mjs";

const checkedAt = "2026-12-11T12:00:00+01:00";
function check(key,title,body,changed) {
  const route = publicAdditions.find(v=>v.id.split("-")[1] === key);
  const source = {url:route.url,checkedAt};
  const html = '<title>'+title+'</title><link rel="canonical" href="'+route.url+'"><main>'+body+'</main>';
  const parse = (page,proof = source) => route.parse(page,proof,route.id);
  const result = parse(html);
  const previous = {...result,sources:{hours:source}};
  assert.ok(route.ownsPrevious(previous,result,new Date(checkedAt)));
  assert.ok(!route.ownsPrevious({...previous,exceptions:[{kind:"swim",from:"2026-12-14",to:"2026-12-14",intervals:[]}]},result,new Date(checkedAt)));
  assert.throws(()=>parse(html.replace(route.url,"https://wrong.example/")),/identity/);
  assert.throws(()=>parse(html.replace(changed,"?")),/review/);
  assert.throws(()=>parse(html,{...source,checkedAt:route.through+"T22:00:00Z"}),/edition/);
  return result;
}

test("The public programme excludes Kihniö adults-only hours and private Loviisa and Rateva bookings",()=>{
  const kihnio = check("kihnion","Sisäliikuntapaikat - Kihniö",
    "Terveyskeskuksen terapia-allas Vuorot ovat kaikille avoimia. Vuorot ovat maanantaisin klo 14.30-18.30 ja keskiviikkoisin klo 15-19. Molempien vuorojen ensimmäinen tunti on vain aikuisten käytössä.","aikuisten");
  assert.deepEqual(kihnio.hours[0].week.flat(),[{start:930,end:1110},{start:960,end:1140}]);
  const loviisa = check("loviisan","Palvelut - Loviisan seudun palvelutalosäätiö",
    "Esplanadin uima-allasosasto Uimahallin yleisövuorot: Ainoastaan käteismaksu. Ma 16-21 Ti 13-16 Pe 14-19 Su 10-15 Lisäksi on mahdollista varata yksityinen","Ti 13");
  assert.deepEqual(loviisa.hours[0].week[6],[{start:600,end:900}]);
  const rateva = check("ratevan","Allasosasto",
    "Palveluyhdistys Rateva ry Allasosaston kesätauko päättyy 21.9.26. Yleisten vuorojen aukioloajat: Keskiviikkoisin klo 17:30 - 19:30 Perjantaisin klo 18 - 20:30 Lippujen hinnat","20:30");
  assert.deepEqual(rateva.hours[0].week[4],[{start:1080,end:1230}]);
  for(const v of [kihnio,loviisa,rateva]) assert.equal(v.hours[0].validTo,"2026-12-22");
});

test("Saari covers two terms, no public Tuesday and a closed Easter Monday",()=>{
  const result = check("saaren","Saaren uimahalli ja kuntosali - Parikkala",
    "Yleisöuinnit syksyllä 14.9.-17.12.2026 ja keväällä 11.1.-14.5.2027. Avoinna: maanantaisin, tiistaisin (vain aikuiset) ja torstaisin klo 17.00 – 20.00 Muina päivinä mahdollisuus tilaussaunaan. Muu aika suljettu. uimahalli on suljettu PE 26.3. ja MA 29.3.2027","29.3.");
  assert.equal(result.hours[0].validTo,"2026-12-17");
  assert.equal(result.hours[1].validFrom,"2027-01-11");
  assert.deepEqual(result.hours[1].week[1],[]);
  assert.deepEqual(result.exceptions,[{kind:"swim",from:"2027-03-29",to:"2027-03-29",intervals:[]}]);
});

test("Petrelius reads the public holiday dialog and preserves the split Wednesday and cash desk offset",()=>{
  const rows = ["ke 23.12.2026","6.00–17.00","to 24.12.2026","Suljettu","pe 25.12.2026","Suljettu","la 26.12.2026","10.00–16.00",
    "to 31.12.2026","12.00–17.00","pe 1.1.2027","Suljettu","ke 6.1.2027","6.00–17.00"];
  const result = check("petreliuksen","Petreliuksen uimahalli | Turku.fi",
    "Uimahallin kassan aukioloajat 1.9.2026 alkaen ma 6.00–19.00 ti 14.00–19.00 ke 6.00–10.00 ke 14.00–19.00 to 14.00–19.00 pe 6.00–18.00 la–su 10.00–16.00 Kuntosali Kuntoiluaika loppuu 30 minuuttia kassan sulkemisen jälkeen."+
    '<button aria-haspopup="dialog">Katso pyhäaukioloajat</button><div role="dialog" aria-labelledby="modal__title--holiday-opening-hours"><h4>Juhlapyhien aukioloajat</h4>'+
    rows.map(row=>'<div class="holiday-opening-hours">'+row+'</div>').join("")+'</div>',"1.1.2027");
  assert.deepEqual(result.hours[1].week[2],[{start:360,end:630},{start:840,end:1170}]);
  assert.deepEqual(result.exceptions.filter(e=>e.from==="2026-12-31").map(e=>e.intervals[0].end),[1020,1050]);
});

test("Ikaalinen separates entry from swimming, extends two Sundays, leaves conflicting Christmas Eve unknown",()=>{
  const week = ["Ma / Mon","Ti / Tue","Ke / Wed","To / Thu","Pe / Fri","La / Sat","Su / Sun"];
  const result = check("ikaalisten","Ikaalinen Spa & Resort | Kylpylä Vesitropiikki",
    "Vesitropiikki Aukioloajat / Opening hours "+week.map((label,i)=>label+(i===6?" 8:00-19:00":" 8:00-21:00")).join(" ")+
    " Altaista tulee poistua 30 min ja saunatiloista 15 min ennen sulkemisaikaa. Sisäänpääsy kylpylään tuntia ennen sulkemista."+
    " Poikkeukset aukioloajoissa / Exceptional opening hours: · 24.12. 8:00-19:30 · 27.12. 8:00-21:00 · 3.1. 8:00-21:00 · 16.1. 8:00-23:30 Ikaalinen Spalla on vuosittainen huoltoviikko alkaen sunnuntaina 17.1.2027 Kylpylähinnasto","30 min");
  assert.deepEqual(result.hours.map(h=>h.week[6][0].end),[1080,1110]);
  assert.deepEqual(result.exceptions.filter(e=>!e.unconfirmed).map(e=>e.intervals[0].end),[1200,1200,1230,1230]);
  assert.deepEqual(result.exceptions.filter(e=>e.from==="2026-12-24").map(e=>e.unconfirmed),[true,true]);
});

test("Yrjönkatu excludes card-only sessions and second floor hours",()=>{
  const standard = "6.30-20.00 1st floor 13.00-20.00 2nd floor";
  const result = check("yrjonkatu","Opening hours and contact info | Yrjönkatu swimming hall | City of Helsinki",
    "Women’s swimming days: Monday, Wednesday, Friday and Sunday. Men’s swimming days: Tuesday, Thursday and Saturday. "+
    "Opening hours: Women’s swimming days: – Mon 12.00-20.00 1st floor – Wed "+standard+" – Fri "+standard+
    " – Sun 9.00-10.00 1st floor, only with special swimming card 11.00-20.00 1st floor 13.00-20.00 2nd floor Men’s swimming days: – Tue "+standard+" – Thu "+standard+
    " – Sat 7.00-20.00 1st floor 13.00-20.00 2nd floor – Sun 7.00-8.00 1st floor, only with special swimming card "+
    "Day before Christmas Eve: Dec. 23, 2026 - 6.30-15.00 1st floor, 2nd floor closed Christmas Eve: Dec. 24, 2026 closed Christmas Day: Dec. 25, 2026 closed Boxing Day: Dec. 26, 2026 closed "+
    "Day before New Year's Eve: Dec. 30, 2026 - 6.30-20.00 New Year's Eve: Dec. 31, 2026 - 6.30-15.00 1st floor, 2nd floor closed New Year's Day: Jan. 1, 2027 closed Epiphany Eve: Jan. 5, 2027 - 6.30-20.00 Epiphany: Jan. 6, 2027 - 6.30-20.00 Open normal You may swim in the pool until 8.30 pm.","special swimming card");
  assert.deepEqual(result.hours[0].week[6],[{start:660,end:1200}]);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-23").intervals,[{start:390,end:900}]);
});

test("Loviisa sibling page proves the gym without crediting hidden sauna text",()=>{
  const [id,v] = publicFilters.find(([key])=>key.startsWith("fi-loviisan-"));
  const section = {id,amenities:{}};
  const html = '<link rel="canonical" href="'+v.url+'"><main><h1>Allasosasto</h1>voit treenata Esplanadin ilmaisella kuntosalilla<p hidden>Naisille ja miehille on omat saunansa ja pukutilansa</p></main>';
  applyFinnishPoolFilters(v,section,html,checkedAt);
  assert.deepEqual(section.amenities,{gym:{available:true,source:{url:v.url,checkedAt}}});
  assert.throws(()=>applyFinnishPoolFilters(v,section,html.replace(v.url,v.website),checkedAt),/identity/);
});
