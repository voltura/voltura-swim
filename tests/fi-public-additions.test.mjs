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
  const route = publicAdditions.find(x => x.id === "fi-petreliuksen-uimahalli");
  const prior = { ...result, sources: { hours: result.hours[0].source },
    exceptions: [{ kind: "entry", from: "2026-12-24", to: "2026-12-25", intervals: [] }] };
  const time = new Date("2026-12-14T12:00Z");
  assert.ok(route.ownsPrevious(prior, result, time));
  const conflicting = structuredClone(result);
  conflicting.exceptions.find(x => x.from === "2026-12-25" && x.kind === "entry").intervals = [{start: 600, end: 660}];
  assert.equal(route.ownsPrevious(prior, conflicting, time), false);
  assert.deepEqual(result.hours[1].week[2],[{start:360,end:630},{start:840,end:1170}]);
  assert.deepEqual(result.exceptions.filter(e=>e.from==="2026-12-31").map(e=>e.intervals[0].end),[1020,1050]);
});

test("Ikaalinen separates entry from swimming, extends two Sundays, leaves conflicting Christmas Eve unknown",()=>{
  const week = ["Ma / Mon","Ti / Tue","Ke / Wed","To / Thu","Pe / Fri","La / Sat","Su / Sun"];
  const result = check("ikaalisten","Ikaalinen Spa & Resort | Kylpylä Vesitropiikki",
    "Vesitropiikki Aukioloajat / Opening hours "+week.map((label,i)=>label+(i===6?" 8:00-19:00":" 8:00-21:00")).join(" ")+
    " Altaista tulee poistua 30 min ja saunatiloista 15 min ennen sulkemisaikaa. Sisäänpääsy kylpylään tuntia ennen sulkemista."+
    " Poikkeukset aukioloajoissa / Exceptional opening hours: · 24.12. 8:00-19:30 · 27.12. 8:00-21:00 · 3.1. 8:00-21:00 · 16.1. 8:00-23:30 Ikaalinen Spalla on vuosittainen huoltoviikko alkaen sunnuntaina 17.1.2027 klo 18.00 ja päättyen maanantaina 25.1.2027 klo 8.00. Huoltoviikon aikana resorttimme ja kaikki palvelumme ovat suljettuina. Kylpylähinnasto","30 min");
  assert.deepEqual(result.hours.map(h=>h.week[6][0].end),[1080,1110]);
  assert.deepEqual(result.exceptions.filter(e=>!e.unconfirmed&&e.intervals.length).map(e=>e.intervals[0].end),
    [1200,1200,1230,1230,1350,1020,1380,1050]);
  assert.deepEqual(result.exceptions.filter(e=>e.from==="2027-01-18").map(e=>[e.to,e.intervals]),
    [["2027-01-24",[]],["2027-01-24",[]]]);
  assert.equal(result.hours[0].validTo,"2027-01-31");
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

test("Lainesauna winter public sessions, conflicting banner pinned, holidays unconfirmed",()=>{
  const body = "Talvikaudella ovet yleisövuoroille aukeavat maanantaisin ja tiistaisin 17 – 21 sekä perjantaisin ja lauantaisin klo 17–22. Yksityisvuorot voivat vaikuttaa yleisövuoron aukioloaikoihin. "+
    "Yleisövuorot talvikaudella: Maanantaina ja tiistaina klo 17–21. perjantaina ja lauantaina klo 17 – 22. "+
    "Käyttöajat yleisövuorolla: Ma, ti 17-21 pe, la 17-22 "+
    "Palju lämpiää marraskuun alusta yleisövuoroilla perjantaisin ja lauantaisin. Pääset nauttimaan saunasta, uinnista ja paljusta 20 eurolla. "+
    "Yleisövuoro ma-pe 17-21, la 16-21.";
  const result = check("lainesauna","Saunalautta Oulu | Vuokraa elämys Oulujoella – Lainesauna",body,"17–21.");
  assert.deepEqual(result.hours[0].week,[[{start:1020,end:1260}],[{start:1020,end:1260}],[],[],[{start:1020,end:1320}],[{start:1020,end:1320}],[]]);
  assert.equal(result.hours[0].kind,"entry");
  assert.ok(result.exceptions.every(e=>e.unconfirmed));
  const route = publicAdditions.find(v=>v.id==="fi-lainesauna");
  const html = '<title>Saunalautta Oulu | Vuokraa elämys Oulujoella – Lainesauna</title><link rel="canonical" href="'+route.url+'"><main>'+body+" Suljettu 24.12.</main>";
  assert.throws(()=>route.parse(html,{url:route.url,checkedAt},route.id),/review/);
});

test("Olosauna footer week plus dated Christmas extra page, bot-check fails closed",()=>{
  const route = publicAdditions.find(v=>v.id==="fi-olosauna");
  const source = {url:route.url,checkedAt};
  const home = '<title>Olosauna | Moderni kyläsauna</title><link rel="canonical" href="'+route.url+'"><body>Katso aukioloajat'+
    '<footer><h4>Avoinna</h4><p>MA-TO <span>14-21</span><br>PE <span>14-22<br></span>LA <span>12-22</span><br>SU 12–18</p></footer></body>';
  const xmas = '<title>Joulun aukioloajat - Olosauna</title><link rel="canonical" href="'+route.extraUrl+'"><body>'+
    "Jouluaatto to 24.12. Avoinna klo 9–17 Aikuiset 32 €, lapset 28 €, hintaan sisältyy glögitarjoilu "+
    "Joulupäivä pe 25.12. Avoinna klo 10–15 Aikuiset 32 €, lapset 28 €, hintaan sisältyy glögitarjoilu "+
    "Tapaninpäivä la 26.12. Avoinna klo 12–22 Normaalihinnat: aikuiset 28 €, lapset 22 € Luitko jo nämä? Poikkeusaikataulu 2.12.</body>";
  const result = route.parse(home,source,route.id,xmas);
  assert.deepEqual(result.hours[0].week[6],[{start:720,end:1080}]);
  assert.deepEqual(result.exceptions.filter(e=>!e.unconfirmed).map(e=>[e.from,e.intervals[0].start,e.intervals[0].end]),
    [["2026-12-24",540,1020],["2026-12-25",600,900],["2026-12-26",720,1320]]);
  assert.deepEqual(result.exceptions.filter(e=>e.unconfirmed).map(e=>e.from),
    ["2026-12-23","2026-12-31","2027-01-01","2027-01-06"]);
  const bot = "<title>One moment, please…</title><body>One moment, please…</body>";
  assert.throws(()=>route.parse(bot,source,route.id,xmas),/identity/);
  assert.throws(()=>route.parse(home,source,route.id,bot),/identity/);
  assert.throws(()=>route.parse(home.replace("SU 12–18","SU 12–19"),source,route.id,xmas),/footer week/);
  assert.throws(()=>route.parse(home,source,route.id),/page missing/);
});

test("Kotiharju Tue-Sun public sauna, FI/SV conflict keeps 27.12 unconfirmed",()=>{
  const result = check("kotiharjun","Kotiharjun sauna | traditional finnish sauna | Harjutorinkatu 1, Helsinki, Finland",
    "Yleiselle puolelle ei tarvitse varata aikoja Tiistai – Sunnuntai klo 14:00 – 20:00 (Saunomisaika klo 21:30 asti) "+
    "Poikkeukset: Auki jouluaattona 24.12.2026 klo 10-17 Kiinni 25-27.12., 31.12.2026 ja 1.1.2027 "+
    "Öppet 24.12.2026 kl 10-17 Stängd 25.12., 26.12., 31.12.2026 och 1.1.2027 "+
    "Saunamaksu 16 € Hintaryhmä 2 9 € Lapset 12-16-v","14:00");
  assert.deepEqual(result.hours[0].week[0],[]);
  assert.deepEqual(result.hours[0].week[6],[{start:840,end:1200}]);
  assert.deepEqual(result.exceptions.map(e=>[e.from,e.to,e.unconfirmed??false,e.intervals?.length]),
    [["2026-12-23","2026-12-23",true,undefined],["2026-12-24","2026-12-24",false,1],
     ["2026-12-25","2026-12-26",false,0],["2026-12-27","2026-12-27",true,undefined],
     ["2026-12-31","2026-12-31",false,0],["2027-01-01","2027-01-01",false,0],
     ["2027-01-06","2027-01-06",true,undefined]]);
});

test("Kulttuurisauna walk-in mornings and booked evenings stay separate",()=>{
  const result = check("kulttuurisauna","kulttuurisauna – k u l t t u u r i s a u n a",
    "Poikkeusaukioloajat / Exceptional open hours Pe 25.12. kiinni / Fri 25 December closed "+
    "Ke 30.12. kiinni / Wed 30 December closed To 31.12. kiinni / Thu 31 December closed "+
    "AAMUVUORO PE, LA & SU: klo 8–11:30 (viimeinen sisäänotto 10:30) Aamuvuorot ilman ajanvarausta. "+
    "ILTAVUORO KE—SU: klo 16–20 (viimeinen sisäänotto 18:45) Saunominen ennakkovarauksella "+
    "Saunavuoro on 90 min. Aikuinen / Adults 17 €","8–11:30");
  assert.deepEqual(result.hours.map(h=>h.label),
    ["Aamuvuoro (ilman ajanvarausta)","Iltavuoro (ennakkovaraus)"]);
  assert.deepEqual(result.hours[0].week[4],[{start:480,end:690}]);
  assert.deepEqual(result.hours[1].week[2],[{start:960,end:1200}]);
  assert.deepEqual(result.exceptions.filter(e=>!e.unconfirmed).map(e=>[e.from,e.to]),
    [["2026-12-25","2026-12-25"],["2026-12-30","2026-12-31"]]);
});

test("Kuuma morning and general sauna, unpublished holidays unconfirmed",()=>{
  const body = "Kuumassa on kolme yleistä sekasaunaa Saunavuoro 19 € Saunavuoron pituus 1,5h "+
    "Aamusaunat ovat päällä tiistaista perjantaihin kolmessa vuorossa: klo 6.00–7.30 klo 7.30–9.00 klo 9.00–10.30 "+
    "Saunojen aukioloajat Maanantai 11–22 Tiistai 11–22 Keskiviikko 11–23 Torstai 11–23 Perjantai 11–23 Lauantai 12–23 Sunnuntai 12–21";
  const result = check("saunaravintola","Sauna Tampere - Saunaravintola Kuuma",body,"11–22");
  assert.deepEqual(result.hours[0].week[1],[{start:360,end:630}]);
  assert.deepEqual(result.hours[1].week[6],[{start:720,end:1260}]);
  assert.ok(result.exceptions.every(e=>e.unconfirmed));
  const route = publicAdditions.find(v=>v.id==="fi-saunaravintola-kuuma-tampere");
  const html = '<title>Sauna Tampere - Saunaravintola Kuuma</title><link rel="canonical" href="'+route.url+'"><main>'+body+" Suljettu 24.12.</main>";
  assert.throws(()=>route.parse(html,{url:route.url,checkedAt},route.id),/review/);
});

test("Rajaportti bare-identity pages, dated mixed Thursdays only",()=>{
  const route = publicAdditions.find(v=>v.id==="fi-rajaportin-sauna-tampere");
  const source = {url:route.url,checkedAt};
  const home = "<title>Rajaportin sauna</title><body>Rajaportin sauna ma, ke 16 - 22 pe, la 14 - 22 "+
    "Rajaportin kahvila ma, ke 15:30 - 23:00 pe, la 13:30 - 23:00 "+
    "Rajaportin saunan vuodenvaihteen 2027 aukioloaikojen erikoispäivät: "+
    "Jouluaattona to 24.12.2026 sauna avoinna klo 12 - 18 Joulupäivänä pe 25.12.2026 sauna suljettu "+
    "Tapaninpäivänä la 26.12.2026 sauna avoinna klo 14 - 22 Uudenvuodenaattona to 31.12.2026 sauna avoinna klo 16 - 23 "+
    "Uudenvuodenpäivänä pe 1.1.2027 sauna avoinna klo 14 - 22 "+
    "Muuten ollaan avoinna normaalisti viikonpäivien aikataulujen mukaan ma, ke, pe ja la. "+
    "järjestetään seuraavina torstaipäivinä klo 16 - 23: 17.12.2026 bingo 31.12.2026 siiderimaistelu suljettu</body>";
  const sauna = "<title>Rajaportin sauna - Sauna</title><body>Aukioloajat ma, ke 16 - 22 pe, la 14 - 22 "+
    "Pääsymaksut ma, ke: 8 € pe, la: 12 € lapset (6-15 v.): 4 € alle 6-vuotiaat: ilmaiseksi "+
    "Rajaportin hiljainen sauna järjestetään kunkin kuukauden viimeisenä keskiviikkona.</body>";
  const result = route.parse(home,source,route.id,sauna);
  assert.deepEqual(result.hours[0].week[3],[]);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-17").intervals,[{start:960,end:1380}]);
  assert.deepEqual(result.exceptions.filter(e=>e.unconfirmed).map(e=>e.from),["2027-01-06"]);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-23").intervals,[{start:960,end:1320}]);
  assert.ok(route.ownsPrevious({...result,sources:{hours:source}},result,new Date(checkedAt)));
  // A canonical appearing, or the wrong title, is an identity change.
  assert.throws(()=>route.parse(home.replace("<body>",'<link rel="canonical" href="'+route.url+'"><body>'),
    source,route.id,sauna),/identity/);
  assert.throws(()=>route.parse(home,source,route.id,sauna.replace(" - Sauna","")),/identity/);
  assert.throws(()=>route.parse(home.replace("ma, ke 16 - 22","ma, ke 17 - 22"),source,route.id,sauna),/review/);
  assert.throws(()=>route.parse(home,{...source,checkedAt:route.through+"T22:00:00Z"},route.id,sauna),/edition/);
});

test("Kaupinoja header week plus holiday post, Jurttasauna not merged",()=>{
  const route = publicAdditions.find(v=>v.id==="fi-kaupinojan-sauna-tampere");
  const source = {url:route.url,checkedAt};
  const home = '<title>Tampereen Talviuimarit ry – Kaupinojan Sauna</title><link rel="canonical" href="'+route.url+'"><main>'+
    "KAUPINOJAN SAUNA Julkinen avantosauna Näsijärven rannalla. Kertamaksut Aikuiset 13€ Lapset 7-12v. 5€ "+
    "Aukioloajat Kaupinoja Ma-Pe klo 15:00 – 21:15 La-Su klo 12:00 – 21:15 "+
    "Jurttasauna Ma-Pe klo 17:00 – 21:00 La-Su klo 15:00 – 21:00 "+
    "Sisäänpääsy päättyy 20.30. Huom! Joka kuukauden toinen tiistai saunat suljettu huoltopäivän johdosta. "+
    "Tiedotteita Arkipyhinä sauna on viikonlopun aukioloaikojen mukaan auki.</main>";
  const holidays = '<title>Joulunajan aukiolot/ Holiday opening hours – Tampereen Talviuimarit ry</title>'+
    '<link rel="canonical" href="'+route.extraUrl+'"><main>Joulunajan aukiolot/ Holiday opening hours marras 27, 2026 '+
    "Ajankohtaista, Tiedote 6.12. 12 – 21.15 24.12. 10 – 14 25.12. 14 – 18 26.12. 12 – 21.15 "+
    "31.12. 15 – 21.15 1.1. 12 – 21.15 6.1. 12 – 21.15</main>";
  const result = route.parse(home,source,route.id,holidays);
  assert.deepEqual(result.hours[0].week[0],[{start:900,end:1275}]);
  assert.deepEqual(result.hours[0].week[6],[{start:720,end:1275}]);
  assert.deepEqual(result.exceptions.filter(e=>e.unconfirmed).map(e=>e.from),["2026-12-23"]);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-06").intervals,[{start:720,end:1275}]);
  assert.ok(route.ownsPrevious({...result,sources:{hours:source}},result,new Date(checkedAt)));
  assert.throws(()=>route.parse(home.replace("13€","14€"),source,route.id,holidays),/review/);
  assert.throws(()=>route.parse(home,source,route.id,holidays.replace("6.1. 12","6.1. 13")),/review/);
  assert.throws(()=>route.parse(home,source,route.id),/page missing/);
});

test("Jurttasauna Saunatemppeli week plus Wed morning sauna, holidays unconfirmed",()=>{
  const route = publicAdditions.find(v=>v.id==="fi-saunatemppeli-tampere");
  const source = {url:route.url,checkedAt};
  const page = '<title>SAUNATEMPPELI | Rauhallinen yleinen sauna Tampereella</title>'+
    '<link rel="canonical" href="https://www.saunatemppeli.fi"><main>'+
    "MON-FRI 17-21 SAT-SUN 15-21 MORNING SAUNA EVERY WEDNESDAY FROM 8 TO 10 "+
    "No reservation needed, tickets from the Kaupinoja ticket office "+
    "Every second tuesday of the month, sauna closed for maintenance "+
    "Gentle talking is allowed MON-WED KAUPINOJA, TAMPERE Kaupinpuistonkatu 1A, 33500 Tampere "+
    "Aamusauna keskiviikkoisin 8-10 "+
    "10€ (mobile pay, korttimaksu, kymppikortti) Maksu Saunatemppelin lämmittäjälle, Kaupinojan sauna ei auki aamusaunan yhteydessä. "+
    "Joulukuun pyhät 🌝 Muuten ollaan auki normaalisti! "+
    "Yksityisvuorot arkisin 15-17 ja la-su 12-15.</main>";
  const result = route.parse(page,source,route.id);
  assert.deepEqual(result.hours[0].week[0],[{start:1020,end:1260}]);
  assert.deepEqual(result.hours[0].week[6],[{start:900,end:1260}]);
  assert.deepEqual(result.hours[1].label,"Aamusauna");
  assert.deepEqual(result.hours[1].week[2],[{start:480,end:600}]);
  assert.deepEqual(result.hours[1].week[0],[]);
  assert.deepEqual(result.exceptions.map(e=>e.from),
    ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06","2027-01-12"]);
  assert.ok(result.exceptions.filter(e=>e.from!=="2027-01-12").every(e=>e.unconfirmed));
  assert.deepEqual(result.exceptions.find(e=>e.from==="2027-01-12").intervals,[]);
  assert.equal(result.hours[0].validTo,"2027-01-31");
  assert.ok(route.ownsPrevious({...result,sources:{hours:source}},result,new Date(checkedAt)));
  assert.throws(()=>route.parse(page.replace("MON-FRI 17-21","MON-FRI 18-21"),source,route.id),/review/);
  assert.throws(()=>route.parse(page.replace("FROM 8 TO 10","FROM 9 TO 10"),source,route.id),/review/);
  assert.throws(()=>route.parse(page.replace("Joulukuun pyhät 🌝 Muuten ollaan auki normaalisti!","Jouluna suljettu 24.-26.12."),source,route.id),/review/);
  assert.throws(()=>route.parse(page.replace("https://www.saunatemppeli.fi","https://example.fi"),source,route.id),/identity/);
  assert.throws(()=>route.parse(page,{...source,checkedAt:route.through+"T22:00:00Z"},route.id),/edition/);
});

test("Löyly/BASE/Merimasku sauna hours, Christmas proven only where published",()=>{
  const byId=id=>publicAdditions.find(v=>v.id===id);
  const loyly=byId("fi-loyly-helsinki");
  const lhtml='<title>Aukioloajat ja yhteystiedot | Löyly Helsinki</title><main>'+
    "Aukioloajat Maanantai 11-23 Tiistai 11-23 Keskiviikko 10-23 Torstai 11-23 Perjantai 11-00 Lauantai 10-00 Sunnuntai 10-22 "+
    "Saunat +358 50 4768741 sauna@loylyhelsinki.fi Saunavarauksia koskevat viestit. "+
    "Aukioloajat Maanantai 12-22 Tiistai 12-22 Keskiviikko 9-11 & 13-22 Torstai 12-22 Perjantai 13-23 Lauantai 9-11 & 13-23 Sunnuntai 11-21 "+
    "Poikkeukset Jouluaatto 24.12.2026 Sauna avoinna 12-18 Joulupäivä 25.12.2026 Sauna avoinna 12-22 Tapaninpäivä 26.12.2026 Sauna avoinna 9-11 & 13-23 Uudenvuodenaatto 31.12.2026 Sauna avoinna 12-22 Uudenvuodenpäivä 1.1.2027 Sauna avoinna 12-22</main>";
  const lr=loyly.parse(lhtml,{url:loyly.url,checkedAt},loyly.id);
  assert.deepEqual(lr.hours[0].week[2],[{start:540,end:660},{start:780,end:1320}]);
  assert.deepEqual(lr.exceptions.find(e=>e.from==="2026-12-26").intervals,[{start:540,end:660},{start:780,end:1380}]);
  assert.equal(lr.exceptions.find(e=>e.from==="2026-12-23").unconfirmed,true);
  const base=check("base","SAUNA | Base Eat & Heat",
    "Sauna on avoinna päivittäin klo 12–22 Kahden tunnin yleinen saunavuoro: 25€ "+
    "Saunavuoro tulee maksaa varauksen yhteydessä. "+
    "Klo 18 alkaen saunavuoro on vain täysi-ikäisille (K-18). Tämä tarkoittaa, että viimeinen saunavuoro lasten kanssa on varattava klo 16. "+
    "Muina aikoina yli 6-vuotiaat ovat tervetulleita saunomaan huoltajan seurassa.","12–22");
  assert.ok(base.exceptions.every(e=>e.unconfirmed));
  const meri=check("merimaskun","Merimaskun Rantamakasiini | Ravintola | vierassvenesatama | Merimasku | Naantali",
    "KYLMÄUINTI ALKAA MARRASKUUSSA 7.11.2026! Avoinna 7.11.2026 lähtien: Tiistaisin klo 18.00 - 21.00 Lauaintaisin klo 12.00 - 20.00 "+
    "KAUSI 2026-2027 HINNAT 1 kerta 10 € 5 kertaa 45 € 10 kertaa 80 € Ravintola Ravintola "+
    "Satamamaksu 35,00 €/vene. Maksu sisältää veden ja sähkön sekä veneilijöiden saunan klo 17 - 20 "+
    "Aukioloajat Kylmäuintia 7.11.2026 lähtien Tiistaisin klo 18.00 - 21.00 Lauantaisin klo 12.00 - 20.00","KYLMÄUINTI");
  assert.deepEqual(meri.hours[0].week[1],[{start:1080,end:1260}]);
  assert.ok(meri.exceptions.every(e=>e.unconfirmed));
});
