import { load } from "cheerio";
import { createHash } from "node:crypto";
import { assertEdition, dateIn, normalized, parseInterval } from "./finnish-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse, sourceChecks } from "./source-response.mjs";

const winterEnd = "2027-01-06";
const clean = value => normalized(value).replace(/\s*[–−-]\s*/gu, "-");
const days = ["Maanantai","Tiistai","Keskiviikko","Torstai","Perjantai","Lauantai","Sunnuntai"];
const day = value => (value <= 6 ? "2027-01-" : "2026-12-") + String(value).padStart(2,"0");
const periods = ranges => ranges ? ranges.split("/").map(parseInterval) : [];
const earlier = (slots, minutes) => slots.map(({start,end}) => {
  if (end-start<=minutes) throw Error("No usable pool interval");
  return {start,end:end-minutes};
});
function breaks(slots) {
  // Kankaanpää closes the ticket desk twice on weekdays.
  for (const cut of [660,1020]) slots = slots.flatMap(({start,end}) =>
    [{start,end:Math.min(end,cut)}, {start:Math.max(start,cut+20),end}].filter(s=>s.start<s.end));
  return slots;
}

function readPage(html, url, title, selector, searchChrome = false) {
  const $ = load(html);
  // Kuusamo's WordPress search autocomplete puts sr-only role=alert live
  // regions in the nav; only that reviewed chrome is exempt, opt-in per
  // venue. Any alert elsewhere (incl. main) still throws.
  const alerts = $('[role="alert"]').filter((_, e) =>
    !(searchChrome && $(e).closest("nav .search-form__autocomplete").length));
  if (normalized($("head title").text()) !== title || $('link[rel="canonical"]').length !== 1 ||
      $('link[rel="canonical"]').attr("href")?.replace(/^http:/u,"https:") !== url ||
      $('meta[http-equiv="refresh" i]').length || alerts.length) throw Error("Unexpected municipal source at " + url);
  $("script,style,noscript,svg,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(e.attribs.style)).remove();
  const el = $(selector);
  if (el.length !== 1 || $("h1").length !== 1) throw Error("Municipal layout changed at " + url);
  el.find("br,p,li,th,td,h2,h3,h4,div").before(" ").after(" ");
  return { $, el, text:clean(el.text()) };
}

function requireCopy(text, phrases) {
  for (const phrase of phrases) {
    if (!text.includes(clean(phrase))) throw Error("Changed municipal timetable near " + phrase.slice(0,42));
    text = text.replaceAll(clean(phrase),"");
  }
  if (/suljettu|kiinni|peruttu|peruut|poikkeukselliset|huoltokatko|joulu|loppiai|uudenvuoden|(?:\d+)\.12\.(?!2019)/iu.test(text))
    throw Error("Competing municipal notice");
}

function weekdays(text, marker, word) {
  let remaining = text.split(marker)[1]?.trim();
  return days.map(label => {
    const row = new RegExp("^"+label+" "+word+" (\\d{1,2}(?:\\.\\d\\d)?-\\d{1,2}(?:\\.\\d\\d)?) ").exec(remaining);
    if (!row) throw Error("Missing or changed " + label);
    remaining = remaining.slice(row[0].length);
    return row[1];
  });
}

// Read both timetables from the same programme. Exact pool-exit and desk
// cutoffs vary by venue. An unknown exception never becomes an opening.
function programme(source, through, week, hours, changes, supplement) {
  const split = week.map((range,index)=>hours(range,index));
  const groups = ["swim","entry"].map((kind,i)=>({
    kind,label:i ? "Lipunmyynti" : "Yleisöuinti",source,validFrom:"2026-12-11",validTo:through,
    week:split.map(pair=>pair[i]),notes:[],
  }));
  const exceptions = changes.flatMap(([start,end,range]) => {
    const from = day(start), to = day(end);
    const slots = range && range !== "?" ? hours(range,(new Date(from).getUTCDay()+6)%7) : [[],[]];
    return groups.map(({kind},i)=>({from,to,kind,...(range==="?" ? {unconfirmed:true} : {intervals:slots[i]})}));
  });
  return {hours:groups,exceptions,...(supplement && {hoursSupplement:{url:supplement,checkedAt:source.checkedAt}})};
}
const standard = range => [earlier(periods(range),30),earlier(periods(range),60)];
// These official municipal pages already have strict, venue-specific timetable
// readers. The live catalogue retained the older LIPAS/homepage source on a
// blank hours seed, so the registered route could never start. Permit only
// these reviewed identity migrations; an unrelated or populated source keeps
// its current programme.
const blankMunicipalSeeds = new Map([
  ["fi-raision-uintikeskus-ulpukka", {name:"Raision uintikeskus Ulpukka",operator:"Raisio",code:"680",lipas:505951,
    address:"Eeronkuja 5, 21200 RAISIO",point:[60.477835246358,22.1614136028816]}],
  ["fi-mynamaen-uimahalli", {name:"Mynämäen uimahalli",operator:"Mynämäki",code:"503",lipas:505823,
    address:"Virastotie 1, 23100 Mynämäki",point:[60.679607797316,21.9872865635868]}],
  ["fi-laitilan-uimahalli", {name:"Laitilan uimahalli",operator:"Laitila",code:"400",lipas:505878,
    address:"Urheilutie 11, 23800 LAITILA",point:[60.8798905332308,21.7052263992014]}],
  ["fi-loimaan-virkistysuimala-vesihovi", {name:"Loimaan virkistysuimala Vesihovi",operator:"Loimaa",code:"430",lipas:505897,
    oldUrl:"https://www.vesihovi.fi/",address:"Kuusitie 1, 32210 Loimaa",point:[60.8727103760739,22.983626086122]}],
  ["fi-paimion-uimahalli-solina", {name:"Paimion uimahalli Solina",operator:"Paimio",code:"577",lipas:505932,
    address:"Vistantie 31, 21530 Paimio",point:[60.4543408369845,22.6906558443793]}],
  ["fi-kuusamon-uimahalli", {name:"Kuusamon uimahalli",operator:"Kuusamo",code:"305",lipas:505872,
    address:"Kitkantie 42, 93600 KUUSAMO",point:[65.9710396986719,29.1794836195375]}],
]);
function matchesBlankMunicipalSeed(id,facility,section) {
  const pin=blankMunicipalSeeds.get(id);
  if(!pin)return false;
  const facts="https://api.lipas.fi/v1/sports-places/"+pin.lipas;
  const old=pin.oldUrl??facts;
  return facility.id===id&&facility.name===pin.name&&facility.operator===pin.operator&&facility.municipalityCode===pin.code&&
    section.id===id&&section.name===pin.name&&section.address===pin.address&&Array.isArray(section.location)&&
    section.location.length===2&&section.location.every((value,i)=>Number.isFinite(value)&&Math.abs(value-pin.point[i])<0.0001)&&
    section.website===old&&section.sources?.facts?.url===facts&&section.sources?.hours?.url===old&&
    section.sources.hours.checkedAt===""&&section.hours?.length===0&&section.exceptions?.length===0&&
    !section.holidays?.length&&!section.closure&&!section.sources.hoursSupplement&&!section.sources.specialHours&&
    !section.reservationOnly&&!section.memberSwimming&&!section.nonPublicAccess&&!facility.upcoming;
}
function pool({id,url,title,selector="main",through=winterEnd,searchChrome,environment="indoor",read,...extras}) {
  return {
    id,url,through,...extras,
    matches:(facility,section)=>facility.sections[0]===section && section.environment===environment &&
      section.id===id && (section.sources.hours.url===url || matchesBlankMunicipalSeed(id,facility,section)),
    parse(html,source,key,extra) {
      assertEdition(source,through);
      if (key!==id || source.url!==url || dateIn(source)<"2026-12-11") throw Error("Wrong municipal pool or edition");
      return read(readPage(html,url,title,selector,searchChrome),source,through,extra);
    },
    ownsPrevious(section,result,now) {
      if (section.closure || Date.parse(section.sources.hours.checkedAt)>+new Date(now) ||
          section.hours.some(g=>g.source?.url!==url)) return false;
      // Do not lose independent current closures or holiday controls.
      return section.exceptions.every(old=>old.to<dateIn({checkedAt:now}) || result.exceptions.some(next=>
        next.from<=old.from && next.to>=old.to && old.kind===next.kind &&
        (old.unconfirmed || (old.intervals?.length ? next.intervals?.length : next.intervals?.length===0))));
    },
  };
}

const jarvenpaa = pool({
  id:"fi-jarvenpaan-uimahalli",title:"Uimahalli | Järvenpää",selector:"#content",through:"2027-01-31",
  url:"https://www.jarvenpaa.fi/vapaa-aika-ja-harrastaminen/liikunta-ja-ulkoilu/liikunta-ja-ulkoilupaikat/uimahalli",
  read({text},source,through) {
    requireCopy(text.replace("Liukumäki on suljettu vaurioiden vuoksi.",""),[
      "Yleiset aukioloajat: ma-to: klo 6–21 pe: klo 8–21 la-su ja arkipyhät: klo 9–18",
      "Ma-pe uinti- ja kuntosaliaika päättyy klo 20.40. La-su ja arkipyhinä uintiaika päättyy klo 17.30",
      "Lipunmyynti päättyy: ma-pe: klo 20.30 la-su ja arkipyhät: klo 17.30",
      "Poikkeukselliset aukioloajat 2026: Arkipyhät klo 9-18 19.6.-26.7.2026 suljettu 6.12.2026 suljettu 23.12.2026 klo 6-15 24.-26.12.2026 suljettu 27.-31.12.2026 klo 9-18 1.1.2027 suljettu",
    ]);
    return programme(source,through,["6-21","6-21","6-21","6-21","8-21","9-18","9-18"],
      range=>[earlier(periods(range),range==="9-18"?30:20),earlier(periods(range),30)],
      // 27.12 is a Sunday: the stated Sat-Sun/holiday 17:30 swim and
      // ticket cutoffs apply. 28-31.12 are weekdays with a stated hall
      // window but no exception cutoffs, so they stay unconfirmed.
      [[23,23,"?"],[24,26],[27,27,"9-18"],[28,31,"?"],[1,1],[6,6,"9-18"]]);
  },
});

const kankaanpaaExtra = "https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/poikkeusaukioloajat/";
const kankaanpaa = pool({
  id:"fi-kankaanpaan-uimahalli",title:"Uimahalli - Kankaanpään kaupunki",selector:".content",through:"2027-01-31",
  url:"https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimahalli/",extraUrl:kankaanpaaExtra,
  read({text},source,through,extra) {
    requireCopy(text,["ponkku on kiinni tiistaisin ja torstaisin","Kassa suljettu arkisin kello 11 – 11.20 sekä 17 – 17.20.",
      "Lipunmyynti lopetetaan tunti ennen sulkemisaikaa. Allastila suljetaan puoli tuntia ennen sulkemisaikaa.",
      "Ponnahduslauta eli ”ponkku” on suljettu tiistaisin ja torstaisin."]);
    const { $,el }=readPage(extra,kankaanpaaExtra,"Poikkeusaukioloajat - Kankaanpään kaupunki",".content");
    const [head,...rows]=el.find("tr").toArray().map(tr=>$(tr).children("th,td").toArray().map(td=>clean($(td).text())));
    if (head?.[1]!=="Uimahalli" || rows.length!==7) throw Error("Kankaanpää holiday table changed");
    const changes=[23,24,25,26,31,1,6].map((n,i)=>{
      const [date,range]=rows[i];
      if (!date.startsWith(n+(n>6?".12.2026 ":".1.2027 "))) throw Error("Kankaanpää holiday date changed");
      return [n,n,range==="suljettu" ? null : range];
    });
    return programme(source,through,weekdays(text,"Uimahallin aukioloajat","kello"),(range,i)=>{
      const [swim,entry]=standard(range);
      return [swim,i<5 ? breaks(entry) : entry];
    },changes,kankaanpaaExtra);
  },
});

const narpio = pool({
  id:"fi-narpion-uimahalli",title:"Uimahalli - Närpes stad / Närpiön kaupunki",through:"2027-01-31",
  url:"https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/uimahalli/",
  read({el},source,through) {
    requireCopy(clean(el.find("article.page").text()),[
      "Uimahallin aukioloajat yleisölle: 19.10.2026 alkaen: Ma–pe klo 16.00–21.00 La klo 9.00–16.00",
      "Aamu-uinti 19.10.2026 alkaen Tiistaisin klo 6.30–8.30 Torstaisin klo 6.30–8.30 Pukuhuoneiden tulee olla tyhjiä viimeistään klo 8.30.",
      "Allasosasto ja kahvio suljetaan puoli tuntia ennen uimahallin sulkemisaikaa. Lipunmyynti suljetaan tuntia ennen uimahallin sulkemisaikaa.",
    ]);
    const notice=clean(el.find('[id="Poikkeukselliset aukioloajat"]').text());
    requireCopy(notice,["Poikkeavat aukioloajat : ma. 21.12 klo. 13-21 ti. 22.12 klo. 06.30-21 ke. 23.12 klo. 11-18 to.-su. 24.12-27.12 Suljettu. ma. 28.12 klo. 13-21 ti. 29.12 klo. 06.30-21 ke. 30.12 klo. 13-21 to. 31.12 klo. 11-18 pe. 1.1 Suljettu. la. 2.1 klo. 9-16 ke. 6.1 Suljettu."]);
    return programme(source,through,["16-21","6.30-8.30/16-21","16-21","6.30-8.30/16-21","16-21","9-16",""],
      range=>range.includes("/") ? [[...periods("6.30-8.30"),...periods("16-20.30")],periods("16-20")] : standard(range),
      [[21,21,"13-21"],[22,22,"6.30-21"],[23,23,"11-18"],[24,27],[28,28,"13-21"],[29,29,"6.30-21"],
        [30,30,"13-21"],[31,31,"11-18"],[1,1],[2,2,"9-16"],[6,6]]);
  },
});
// URLs come only from the reviewed lists below. A URL staying put does not
// prove that its poster still carries the reviewed dates. Verify the bytes
// and that the municipal page still links the same posters on every run.
const checked = Symbol("checked poster");
async function posters(urls,fetchImpl) {
  for (const [url,hash] of urls) {
    const response=await fetchSourceResponse(url,{signal:AbortSignal.timeout(16000)},(dest,options)=>fetchImpl(dest.href,options));
    if (response.status!==200 || !/^image\/(?:png|jpeg)\b/iu.test(response.headers.get("content-type")??"")) {
      await response.body?.cancel();
      throw Error("Municipal poster HTTP "+response.status+" at "+url);
    }
    const bytes=await readSourceResponse(response,"bytes");
    if (createHash("sha256").update(bytes).digest("hex")!==hash) throw Error("Review new municipal poster at "+url);
  }
  return checked;
}
function linked(page,base,urls,proof) {
  const links=new Set(page.el.find("img").toArray().map(e=>e.attribs.src).filter(u=>u&&!u.startsWith("data:"))
    .map(u=>new URL(u,base).href).filter(u=>new URL(u).origin===new URL(base).origin &&
      !/\/(?:SAUNALIPPU|Edenred_logo_RGB_red)\.png$/u.test(u)));
  if (proof!==checked || links.size!==urls.length || urls.some(([url])=>!links.has(url))) throw Error("Unverified municipal holiday image");
}

const harjavaltaImages=[
  ["https://www.harjavalta.fi/wp-content/uploads/2026/09/2026-SYKSY-HUOMIOITAVAT-AUKIOLOAJAT-1024x1024.png","185037774f96fb9287720f2e5ca8b502882f84d2f1f7145a0cdf13d6530fc363"],
  ["https://www.harjavalta.fi/wp-content/uploads/2026/09/2027-KEVAT-HUOMIOITAVAT-AUKIOLOAJAT-1024x1024.png","1af475762f62211719978ba487e6dd3c54f78ed964b96141447408756478437e"],
];
// Spring poster (hash-pinned above, transcribed 2026-12-12) proves the
// edition to summer break end 2027-08-08: Easter 26.-27.3. 10-16,
// 28.-29.3. closed, 30.4.-1.5. closed, 6.5. and 9.5. 10-16, summer
// break closed 14.6.-8.8.2027. Recheck late July 2027 for autumn.
export function reviewHarjavaltaOperatingText(text,source) {
  const known="Halli on suljettu to 31.12.26 – pe 1.1.2027.";
  const phrases=["Lipunmyynti sulkeutuu tuntia ennen sulkemista.","Uintiaika päättyy 30 min ennen sulkemista."];
  // The new visible banner corroborates exactly the already reviewed
  // December 31–January 1 closure in both attached operating posters.
  if(dateIn(source)>="2026-12-31" && text.includes(clean(known))) phrases.push(known);
  requireCopy(text,phrases);
  return weekdays(text,"Aukioloajat Uimahalli","klo");
}
const harjavalta=pool({
  id:"fi-harjavallan-uimahalli",title:"Aukioloajat - Harjavallan kaupunki",through:"2027-08-08",
  url:"https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/aukioloajat/",
  extra:({fetchImpl})=>posters(harjavaltaImages,fetchImpl),
  read(page,source,through,proof) {
    linked(page,source.url,harjavaltaImages,proof);
    const text=page.text.split("Kuntosali")[0];
    const result=programme(source,through,reviewHarjavaltaOperatingText(text,source),standard,
      [[21,27],[28,28,"14-20"],[29,29,"6-20"],[30,30,"8-20"],[31,1],[6,6,"10-16"]]);
    for (const [from,to,range] of [["2027-03-26","2027-03-27","10-16"],["2027-03-28","2027-03-29",""],
        ["2027-04-30","2027-05-01",""],["2027-05-06","2027-05-06","10-16"],
        ["2027-05-09","2027-05-09","10-16"],["2027-06-14","2027-08-08",""]]) {
      const slots=range?standard(range):[[],[]];
      ["swim","entry"].forEach((kind,i)=>result.exceptions.push({from,to,kind,intervals:slots[i]}));
    }
    return result;
  },
});

const isokyroNews="https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/ajankohtaista/";
const isokyroImages=[["https://isokyro.fi/images/kuvapankki/large/joulu-ja-vuodenvaihde-2026_13853.jpg","fc8d5b7a3af073e89a2ad325d003a2a69ccc3b1801c4dc3329e2c4da077e4aa6"]];
const isokyro=pool({
  id:"fi-isonkyron-uimahalli",title:"Aukioloajat ja maksut - Isokyrö",through:"2027-01-31",
  url:"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/aukioloajat-ja-maksut/",
  async extra({fetchImpl}) {
    const page=readPage(await fetchNordicSource(isokyroNews,{fetchImpl}),isokyroNews,"Ajankohtaista - Isokyrö","main");
    linked(page,isokyroNews,isokyroImages,await posters(isokyroImages,fetchImpl));
    requireCopy(page.text,["Uimahallin joulu ja vuodenvaihde","Tiistaisin suljetaan klo 18","Perjantaisin avataan vasta klo 15",
      "Vauvauinti jatkuu tammikuussa.","JUMPAT JA KERHOT JOULUTAUOLLA!"]);
    return checked;
  },
  read({text},source,through,proof) {
    if (proof!==checked) throw Error("Missing Pärske holiday notice");
    requireCopy(text,["ma, to 13 – 20.30 ti 13 - 18 ke 6 – 9 / 13 – 20.30 pe 15 – 20.30 la 10 - 16 su suljettu",
      "Ovet suljetaan tuntia ja allastilat sekä kassa puoli tuntia ennen sulkemisaikaa.",
      "(Klo 18 suljettaessa puoli tuntia aikaisemmin.)","Jos päivisin ryhmiä, avaamme yleisölle viimeistään klo 15.",
      "Pyhien aattopäivinä (pois lukien lauantait) uimahalli suljetaan klo 18.00."]);
    return programme(source,through,["13-20.30","13-18","6-9/13-20.30","13-20.30","15-20.30","10-16",""],
      range=>range==="13-18"?[periods("13-17.30"),periods("13-17.30")]:standard(range),
      [[23,23,"12-16"],[24,3],[5,5,"13-18"],[6,6]],isokyroNews);
  },
});

const haapavesiImages=[
  ["https://haapavesi.fi/sites/default/files/joulu%20uh%20-26.png","8ea77f2f809c3ee02c7500d34e88070a456537dac191534e6bf65576c2a1f30b"],
  ["https://haapavesi.fi/sites/default/files/Viikolla%2051%20uimahalli%20on%20suljettu%20huollon%20vuoksi.png","5586eccf97967e2c3e08ee7cd91f8159a13b3402713870d00d394066c260fb5a"],
  ["https://haapavesi.fi/sites/default/files/Kynttil%C3%A4uinti%2021.12..png","b1766e49481bf5f7411c8839aaa0161f20fe4dd1473862c8eadaafa6a24083e7"],
  ["https://haapavesi.fi/sites/default/files/Uimahalli%20avoinna%20seuraavina%20sunnuntaina%20-26-27.png","8d33bdad392a533966cd05118c464ea5a2dcbb9d0790a1c9cc2d6cfe3f6ef667"],
];
const haapavesi=pool({
  id:"fi-haapaveden-uimahalli",url:"https://haapavesi.fi/uimahalli",title:"Uimahalli | Haapavesi",selector:".main-content",through:"2027-04-04",
  extra:({fetchImpl})=>posters(haapavesiImages,fetchImpl),
  read(page,source,through,proof) {
    linked(page,source.url,haapavesiImages,proof);
    requireCopy(page.text,["ma, ti, ke ja pe klo 14.00–21.00 to klo 13.00–21.00 ti ja to klo 7.00–8.30 aamu-uinti la klo 12.00–17.00",
      "su klo 12.00–17.00 seuraavasti; 6.9., 4.10., 1.11., 13.12., 3.1., 7.2., 7.3., 4.4., muulloin suljettu",
      "Lipunmyynti päättyy ma–pe klo 20.30 ja la-su klo 16.30 Ulko-ovet sulkeutuvat ma–pe klo 20.30 ja la-su klo 16.30"]);
    const result = programme(source,through,["14-21","7-8.30/14-21","14-21","7-8.30/13-21","14-21","12-17",""],
      range=>[periods(range),earlier(periods(range).slice(-1),30)],
      [[13,13,"12-17"],[14,20],[21,21,"15-21"],[22,22,"7-8.30/14-21"],[23,27],[28,28,"14-21"],
        [29,29,"7-21"],[30,30,"14-21"],[31,31,"7-17"],[1,1],[2,3,"12-17"],[4,4,"14-21"],[5,5,"7-17"],[6,6]]);
    // Neither early weekday closure has a published ticket-office cutoff.
    for (const item of result.exceptions) {
      if (item.kind==="entry" && [day(31),day(5)].includes(item.from)) {
        delete item.intervals;
        item.unconfirmed=true;
      }
    }
    // Pinned Sunday list runs to 4.4.2027 (edition through); Easter
    // 26./29.3. is unlisted, so unconfirmed, never weekly-normal.
    // Christmas poster hashes above still fail closed if unlinked.
    for (const date of ["2027-02-07","2027-03-07","2027-04-04"]) {
      const slots=[periods("12-17"),earlier(periods("12-17"),30)];
      ["swim","entry"].forEach((kind,i)=>
        result.exceptions.push({from:date,to:date,kind,intervals:slots[i]}));
    }
    for (const date of ["2027-03-26","2027-03-29"])
      for (const kind of ["swim","entry"])
        result.exceptions.push({from:date,to:date,kind,unconfirmed:true});
    return result;
  },
});

const keravaUrl="https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/";
async function keravaPage({fetchImpl}) {
  try { return await fetchNordicSource(keravaUrl,{fetchImpl,retries:0}); }
  catch (error) {
    if (error.status!==500 || fetchImpl!==globalThis.fetch) throw error;
  }
  const { chromium }=await import("playwright");
  const browser=await chromium.launch({timeout:15000});
  try {
    const page=await browser.newPage({javaScriptEnabled:false,serviceWorkers:"block"});
    await page.route("**/*",route=>{
      const req=route.request();
      return req.url()===keravaUrl && req.method()==="GET" && req.isNavigationRequest() &&
        req.frame()===page.mainFrame() ? route.continue() : route.abort();
    });
    const res=await page.goto(keravaUrl,{waitUntil:"domcontentloaded",timeout:16000});
    if (res?.status()!==200 || res.url()!==keravaUrl || page.url()!==keravaUrl || res.request().redirectedFrom() ||
        !/^text\/html\b/iu.test(res.headers()["content-type"]??"") || res.headers().refresh!==undefined)
      throw Error("Kerava browser response changed");
    const html=await page.content();
    if (Buffer.byteLength(html)>12000000) throw Error("Kerava page too large");
    sourceChecks.publish({key:keravaUrl,status:200,ok:true});
    return html;
  } finally { await browser.close(); }
}

const kerava=pool({
  id:"fi-keravan-uimahalli",title:"Uimahalli - Kerava",url:keravaUrl,fetch:keravaPage,through:"2027-01-31",
  read({text},source,through) {
    requireCopy(text,["Lipunmyynti ja sisäänpääsy uimaan ja kuntosalille päättyvät tunti ennen sulkemista.",
      "Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.",
      "Poikkeukselliset aukioloajat Jouluaaton aattona 23.12. auki klo 6-16 Jouluaattona 24.12. suljettu Joulupäivänä 25.12. suljettu Tapaninpäivänä 26.12. auki klo 11-18 Uudenvuoden aattona 31.12. auki klo 6-16 Uudenvuodenpäivänä 1.1.2027 suljettu Loppiaisaattona 5.1. auki klo 11-18 Loppiaisena 6.1. auki klo 11-18"]);
    return programme(source,through,weekdays(text.slice(text.lastIndexOf("Aukioloajat Maanantai")),"Aukioloajat","klo"),standard,
      [[23,23,"6-16"],[24,25],[26,26,"11-18"],[31,31,"6-16"],[1,1],[5,6,"11-18"]]);
  },
});


// Imatra verified live 2026-12-12. The page legitimately contains other
// suljettu/poikkeavat text, so both timetable blocks are pinned as exact
// normalised segments instead of requireCopy. Entry is the gate cutoff
// (-45 min), not the shorter kassa hours; the lobby machine sells tickets.
// Through stays at winterEnd: spring exceptions are not published yet.
const imatra=pool({
  id:"fi-imatran-uimahalli",title:"Uimahalli ja urheilutalo | Imatran kaupunki",through:"2027-01-31",
  url:"https://www.imatra.fi/kulttuuri-ja-liikunta/liikunta/sisaliikuntapaikat/uimahalli-ja-urheilutalo",
  read({text},source,through) {
    const segment=(from,to)=>{
      const a=text.indexOf(from),b=text.indexOf(to,a);
      if(a<0||b<0||text.indexOf(from,a+1)>=0) throw Error("Imatra timetable segment changed: "+from);
      return text.slice(a,b).trim();
    };
    const revised = dateIn(source) >= "2026-12-30";
    const swimming = "Uimahallin aukioloajat (allasajat) 31.8.2026-25.4.2027 maanantai klo 8.00-19.45 tiistai klo 10.00-19.45 keskiviikko klo 8.00-19.45 torstai klo 8.00-19.45 perjantai klo 8.00-18.45 lauantai klo 10.00-15.30 sunnuntai klo 10.00-15.30 Huom! Miesten höyrysauna on suljettu vian takia. Portit sulkeutuvat 45 min ennen sulkemisaikaa, jonka jälkeen uimahalliin ei pääse. Poikkeavat aukioloajat uimahalli keskiviikko 23.12 klo 7.00-15.00 (allasaika) torstai-lauantai 24.12-26.12 suljettu torstai 31.12 8.00-15.00 (allasaika) perjantai 1.1.2027 suljettu tiistai-keskiviikko 5.1.-6.1.2027 suljettu";
    const gym = "Urheilutalo ja kuntosali aukioloajat 31.8.2026-25.4.2027 maanantai-torstai klo 8.00-21.30 perjantai klo 8.00-20.00 lauantai klo 10.00-17.30 sunnuntai klo 10.00-17.30 Suorituspaikat suljetaan 1/2 h ennen sulkemisaikaa. Poikkeavat aukioloajat urheilutalo keskiviikko 23.12 klo 7.00-16.00 torstai-lauantai 24.12-26.12 suljettu torstai 31.12 8.00-16.00 perjantai 1.1.2027 suljettu tiistai-keskiviikko 5.1.-6.1.2027 suljettu Suorituspaikat suljetaan 1/2 h ennen sulkemisaikaa.";
    // The operator now distinguishes a two-week pool renovation from
    // the brief sports hall closure. The cashier is not the turnstile.
    const expectedSwimming = revised ? swimming
      .replace("keskiviikko 23.12 klo 7.00-15.00 (allasaika) torstai-lauantai 24.12-26.12 suljettu ", "")
      .replace("tiistai-keskiviikko 5.1.-6.1.2027 suljettu", "4.1.-17.1.2027 suljettu remontin takia") : swimming;
    const expectedGym = revised ? gym.replace("keskiviikko 23.12 klo 7.00-16.00 torstai-lauantai 24.12-26.12 suljettu ", "") : gym;
    if (segment("Uimahallin aukioloajat (allasajat)", "Lasten uimakoulut") !== expectedSwimming)
      throw Error("Imatra swim timetable changed");
    if (segment("Urheilutalo ja kuntosali aukioloajat", "Kuntosalissa ryhmiä") !== expectedGym)
      throw Error("Imatra gym timetable changed");
    const result=programme(source,through,
      ["8-19.45","10-19.45","8-19.45","8-19.45","8-18.45","10-15.30","10-15.30"],
      range=>[periods(range),earlier(periods(range),45)],
      [[23,23,"7-15"],[24,26],[31,31,"8-15"],[1,1],[5,6]]);
    if (revised) {
      result.hours[0].notes.push("Uimahalli on suljettu remontin vuoksi 4.–17.1.2027.", "Miesten höyrysauna on suljettu vian vuoksi.");
      result.exceptions = result.exceptions.filter(row => row.from >= "2026-12-30").map(row =>
        row.from === "2027-01-05" ? { ...row, from: "2027-01-04", to: "2027-01-17" } : row);
    }
    result.hours[1].label="Sisäänpääsy"; // gate cutoff, not kassa hours
    result.hours.push({kind:"gym",label:"Kuntosali",source,validFrom:"2026-12-11",validTo:through,
      week:["8-21.30","8-21.30","8-21.30","8-21.30","8-20","10-17.30","10-17.30"]
        .map(range=>earlier(periods(range),30)),notes:[]});
    const gymChanges = [[31,31,"8-16"],[1,1],[5,6]];
    if (!revised) gymChanges.unshift([23,23,"7-16"],[24,26]);
    for(const [start,end,range] of gymChanges)
      result.exceptions.push({from:day(start),to:day(end),kind:"gym",
        intervals:range?earlier(periods(range),30):[]});
    if (revised) for (const window of result.hours) window.validFrom = "2026-12-30";
    return result;
  },
});

// Varsinais-Suomi verified live 2026-12-11. Exact segment pins (Imatra
// precedent): these pages carry other suljettu/reservation text, so
// requireCopy would false-positive. Paimio raw title/canonical/segment
// unverified (site returned 500 from the build VM; content from the
// 23:19 UTC crawl) — fail-closed until first successful fetch confirms.
function pinned(text,from,to,expected,name) {
  const a=text.indexOf(from),b=text.indexOf(to,a);
  if(a<0||b<0||text.indexOf(from,a+1)>=0 ||
     text.slice(a,b+to.length)!==expected)
    throw Error(name+" timetable segment changed");
}

const raisio=pool({
  id:"fi-raision-uintikeskus-ulpukka",title:"Uintikeskus Ulpukka (uimahalli) | Raisio",through:"2027-01-31",
  url:"https://raisio.fi/fi/ulpukka",
  read({text},source,through) {
    // Official December 31 edition removed the already elapsed December
    // 10, 11–13 and 16–17 notices. Reconfirm the full visible article;
    // the new edition only applies from this verified date onward.
    if(dateIn(source)>="2026-12-31") {
      if(createHash("sha256").update(text).digest("hex")!=="5514b29f5c0282e21627bc77262e805de10b670ebb8ce40d7b77e779d5bedfbf")
        throw Error("Raisio current operating article changed");
      pinned(text,"Aukioloajat ma, ti","6.1. avoinna klo 11-18",
        "Aukioloajat ma, ti, to ja pe klo 6-21 ke klo 11-21 la ja su klo 11-18 (terapia-allas klo. 11.30-) Palvelupiste suljetaan tuntia aikaisemmin. Uinti-ja kuntosaliaika päättyy 30 min ennen uimahallin sulkeutumista. _ Poikkeusaukioloajat 23.12. suljetaan klo 18, aatonaatto 24.-26.12. suljettu, joulu 31.12. suljetaan klo 18 1.1.2027. suljettu, uusi vuosi 5.1. suljetaan klo 18, aatto 6.1. avoinna klo 11-18",
        "Raisio");
      const result=programme(source,through,["6-21","6-21","11-21","6-21","6-21","11-18","11-18"],standard,
        [[31,31,"6-18"],[1,1],[5,5,"6-18"],[6,6,"11-18"]]);
      for(const group of result.hours)group.validFrom="2026-12-31";
      return result;
    }
    pinned(text,"Aukioloajat ma, ti","6.1. avoinna klo 11-18",
      "Aukioloajat ma, ti, to ja pe klo 6-21 ke klo 11-21 la ja su klo 11-18 (terapia-allas klo. 11.30-) Palvelupiste suljetaan tuntia aikaisemmin. Uinti-ja kuntosaliaika päättyy 30 min ennen uimahallin sulkeutumista. _ Poikkeusaukioloajat 10.12. suljetaan klo 17, palvelupiste klo 16, IKM loppukilpailut 11.-13.12. suljettu, IKM loppukilpailut 16.-17.12. suljettu, huolto 23.12. suljetaan klo 18, aatonaatto 24.-26.12. suljettu, joulu 31.12. suljetaan klo 18 1.1.2027. suljettu, uusi vuosi 5.1. suljetaan klo 18, aatto 6.1. avoinna klo 11-18",
      "Raisio");
    // Early-close days state only the closing; opening is the normal one.
    return programme(source,through,["6-21","6-21","11-21","6-21","6-21","11-18","11-18"],standard,
      [[11,13],[16,17],[23,23,"11-18"],[24,26],[31,31,"6-18"],[1,1],[5,5,"6-18"],[6,6,"11-18"]]);
  },
});

// Dec 31 municipal editions: the explicit Jan 7 Solina training closure
// and Kuusamo week-53/1 notice are new. Pin the complete visible main text
// (including alternate notices) after the existing title/canonical and
// visibility validation. No raw municipal document is retained.
const paimioWeek=["8-21","6-21","12-21","6-21","9-21","12-18","12-17"];
const paimioWater=(range,i)=>{
  if(i!==0&&i!==3)return standard(range);
  const slots=periods(range);
  const water=slots.map(({start,end})=>({start,end:Math.min(1170,end-30)}));
  // The desk also serves the gym. It remains open after public swimming
  // ends on Mondays and Thursdays, so intersect it with the water window.
  const entry=earlier(slots,60).map((slot,i)=>({...slot,end:Math.min(slot.end,water[i].end)}));
  return [water,entry];
};
const kuusamoWeek=["9-19.45","7-19.45","7-19.45","7-19.45","7-19.45","10-17.45","10-17.45"];
const kuusamoNotes=[
  "Allasosasto suljetaan 15 minuuttia ennen uimahallin sulkemisaikaa. Puku- ja pesutiloista on poistuttava ma–pe klo 19.45 ja viikonloppuisin klo 17.45 mennessä. Viimeistä sisäänpääsyaikaa ei ole vahvistettu.",
  "Saunat ovat avoinna uimahallin aukioloaikojen mukaisesti.",
  "Koulujen uinnit jatkuvat viikolla 2. Kouluaikoina altaat ovat arkipäivisin koulujen opetuskäytössä ja allasosasto voi olla aikoina suljettu muilta asiakkailta; pieni allas on pääsääntöisesti varattu opetuskäyttöön ma–pe klo 9–12.30. Ratakohtainen tilanne Julius-varausjärjestelmässä.",
  "Pieni allas on varattu vauvauintiin torstaisin klo 13.30–17.15 (ei 24.12.–21.1.) ja sunnuntaisin klo 17.00–17.30.",
  "Palvelupiste/kassa on normaalisti avoinna ma–pe klo 7–20 ja la–su klo 10–17; palvelupisteen ollessa suljettu sisäänpääsy vain omalla voimassa olevalla kausi- tai sarjakortilla.",
];
const currentMunicipalProofs={
  "fi-paimion-uimahalli-solina":"77bcce754796078bc86e5d33f708da3c68f5b7fc34ecba5677f7129e45af2399",
  "fi-kuusamon-uimahalli":"c3f591b21cab7e053babe35806b22ec10b67faf67fbcd5724ace843ac0489a6d",
};
export function currentMunicipalHours(id,text,source,through,proof=currentMunicipalProofs[id]) {
  if(!Object.hasOwn(currentMunicipalProofs,id)||dateIn(source)<"2026-12-31"||dateIn(source)>through||
    createHash("sha256").update(text).digest("hex")!==proof)throw Error("Changed municipal pool operating article");
  const has=(...phrases)=>{if(!phrases.every(phrase=>text.split(phrase).length===2))throw Error("Missing current municipal hours evidence");};
  let result;
  if(id==="fi-paimion-uimahalli-solina"){
    has("POIKKEUSAIKATAULU SYKSY 2026-ALKUVUOSI 2027","TO 31.12. SULJETAAN KLO 17, uudenvuoden aatto",
      "PE 1.1.2027 SULJETTU, uudenvuoden päivä","KE 6.1.2027 SULJETTU, loppiainen",
      "TO 7.1.2027 auki klo 15-21 henkilökunnan koulutuksen vuoksi",
      "ma klo 8-21","ti klo 6-21","ke klo 12-21","to 6-21","pe 9-21","la 12-18","su 12-17",
      "Ulko-ovet ja kassa suljetaan 60 min ennen aukioloajan päättymistä.",
      "Kuntosalilta ja altailta on poistuttava 30 min ennen aukioloajan päättymistä");
    if(text.split("vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30").length!==3)
      throw Error("Paimio swimming-session restrictions changed");
    // The operator only changes Thursday Dec 31 closing, not opening. Use
    // its actual same-weekday 06 start and the 30/60-minute cutoffs.
    result=programme(source,through,paimioWeek,paimioWater,[[31,31,"6-17"],[1,1],[6,6]]);
    for(const [i,kind] of ["swim","entry"].entries()) result.exceptions.push({from:"2027-01-07",to:"2027-01-07",kind,intervals:paimioWater("15-21",3)[i]});
    result.hours[0].notes=["Kaikki altaat ja radat eivät ole aina käytössä; tarkista allasvaraukset. Maanantaisin ja torstaisin muu uinti päättyy vesijumpan vuoksi klo 19.30."];
    result.hours[1].label="Sisäänpääsy";
    result.hours[1].notes=["Ulko-ovet ja kassa (myös kuntosali) suljetaan tunti ennen aukioloajan päättymistä. Maanantaisin ja torstaisin kassa palvelee normaalisti klo 20 asti, mutta muu uinti päättyy vesijumpan vuoksi klo 19.30. Erillistä uintilipun viimeistä myyntiaikaa ei ole ilmoitettu."];
  } else {
    has("Koulujen uinnit jatkuvat jälleen joululoman jälkeen viikolla 2.","Viikko 53 MA 28.12 uimahalli avoinna klo 12-19.45 TO 31.12 avoinna klo 7-15.45 PE 1.1 suljettu Viikko 1 KE 6.1 uimahalli avoinna klo 10-17.45",
      "Uimahalli ja saunat ma klo 9-19.45** ti-pe klo 7-19.45** la ja su klo 10-17.45 Allasosasto suljetaan 15 minuuttia aiemmin.",
      "Pieni allas on varattu opetuskäyttöön kouluaikoina pääsääntöisesti ma-pe klo 9-12.30",
      "Palvelupisteen normaalit aukioloajat: ma-pe klo 7-20 la-su klo 10-17 Palvelupisteen ollessa suljettu sisäänpääsy vain omalla voimassa olevalla kausi-tai sarjakortilla.");
    result=programme(source,through,kuusamoWeek,range=>[earlier(periods(range),15),[]],[[31,31,"7-15.45"],[1,1],[6,6,"10-17.45"]]);
    result.hours=result.hours.filter(g=>g.kind==="swim");
    result.exceptions=result.exceptions.filter(e=>e.kind==="swim");
    result.hours[0].notes=kuusamoNotes;
  }
  for(const g of result.hours)g.validFrom="2026-12-31";
  return result;
}

const paimio=pool({
  id:"fi-paimion-uimahalli-solina",title:"Aukioloajat ja yhteystiedot - Paimio",through:"2027-01-31",
  url:"https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli-solina/aukioloajat-ja-yhteystiedot/",
  read({text},source,through) {
    if(dateIn(source)>="2026-12-31")return currentMunicipalHours("fi-paimion-uimahalli-solina",text,source,through);
    pinned(text,"POIKKEUSAIKATAULU SYKSY 2026","poistuttava 30 min ennen aukioloajan päättymistä",
      "POIKKEUSAIKATAULU SYKSY 2026 SU 6.12. SULJETTU, itsenäisyyspäivä KE 23.-LA 26.12. SULJETTU, joululoma TO 31.12. SULJETAAN KLO 17, uudenvuoden aatto PE 1.1.2027 SULJETTU, uudenvuoden päivä KE 6.1.2027 SULJETTU, loppiainen ma klo 8-21 vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30 ti klo 6-21 ke klo 12-21 to 6-21 kuntosalilla varattu vakiovuorojen ohjauksille klo 8.00-15.00 vesijumpan takia allastilat sulkeutuvat muulta käytöltä klo 19.30 pe 9-21 la 12-18 kuntosalille pääsee jo klo 10 klo 10-12 allastilat varattu opetuskäyttöön su 12-17 kuntosalille pääsee jo klo 10 klo 10-12 allastilat varattu opetuskäyttöön klo 12-13 opetusallas on varattu Energiabuusterin ryhmiä varten (16.8.-4.1026) Ulko-ovet ja kassa suljetaan 60 min ennen aukioloajan päättymistä. Kuntosalilta ja altailta on poistuttava 30 min ennen aukioloajan päättymistä",
      "Paimio");
    // Mon/Thu pools close to other use at 19.30 (vesijumppa); desk/gym
    // keep the -60/-30 rules. Swim ends at whichever binds first: the
    // 19.30 vesijumppa cap on a normal 21.00 close, or pool-exit -30 on
    // an early close (Thu 31.12 closes 17.00, so swim ends 16.30, not
    // 17.00). 31.12 states only the 17.00 closing; opening is Friday's 9.
    return programme(source,through,["8-21","6-21","12-21","6-21","9-21","12-18","12-17"],
      (range,i)=>{
        if (i!==0&&i!==3) return standard(range);
        const slots=periods(range);
        return [slots.map(({start,end})=>({start,end:Math.min(1170,end-30)})),
          earlier(slots,60)];
      },
      [[23,26],[31,31,"9-17"],[1,1],[6,6]]);
  },
});

const mynamaki=pool({
  id:"fi-mynamaen-uimahalli",title:"Uimahalli | Mynämäki",through:"2027-01-31",
  url:"https://www.mynamaki.fi/vapaa-aika-ja-kulttuuri/liikunta/uimahalli/",
  read({text},source,through) {
    pinned(text,"Uimahallin syksy 2026","(HSM alkaa vko 4)",
      "Uimahallin syksy 2026 HUOM!! Uimahallin ovi sekä kassapalvelut sulkeutuvat aina tunti ennen sulkemisaikaa Kuntosalikortteja voi ladata hallilla kassan aukioloaikojen puitteissa Aukioloajat 18.8. alkaen: Ma klo 14.00-21.00 (Huom! Yleisöuintiaika alkaa klo 15.30 koululaiskerhon vuoksi) Ti klo 14.00-20.00 Ke klo 13.30-18.30 To aamu-uinti klo 6.15-8.30, yleisöuinti klo 16.00-18.00 Pe klo 13.00-20.00 (Huom! Parillisilla viikoilla, parittomat perjantait halli on suljettu) Pace-sali on avoinna uimahallin aukioloaikojen puitteissa. Sali on vapaasti käytössä ohjattujen ryhmien välisenä aikana. Katso ohjatut ryhmät tästä linkistä. Viimeiset ohjatut ryhmät viikolla 50. Vuonna 2027 ryhmät alkavat viikolla 3, (HSM vko 4). Kynttiläuinnit: Pe 27.11. klo 17.00-19.30 , ja ke 16.12. klo 17.00-19.30 Vesipeuhu lapsille ja perheille joka tiistai klo 16.15-18.00 ja perjantaisin parillisilla viikoilla klo 17.00-18.30. Uimataidottomat lapset huoltajan seurassa. Altaassa isot vesilelut vapaasti käytettävissä. Halli jää joulutauolle 17.12.2026.-6.1.2027. Kevät 2027 aukioloajat: Vko 1: To ja Pe halli auki klo 11-17 Vko 2: Ma 14-20 Ti 14-20 Ke 13.30-18.30 (klo 17-18 kinkunsulatusvesijumppa) To 6.15-14 Pe suljettu Vko 3 normaalit aukiolot, ohjatut ryhmät alkavat. (HSM alkaa vko 4)",
      "Mynämäki");
    // No pool-exit offset is published: swim ends at hall close, entry
    // (door+cash) -60. Friday is even-ISO-week only: forced closed in
    // the week, opened by the dated 11.12 record (week 50); later
    // Fridays in the window fall in the Christmas break. Spring
    // weeks 1-2 and the even-week Friday 29.1. are dated below;
    // re-review before the 2027-01-31 edition end.
    const result=programme(source,through,
      ["14-21","14-20","13.30-18.30","6.15-8.30/16-18","","",""],
      (range,i)=>i===0
        ? [periods("15.30-21"),periods("15.30-20")]
        : [periods(range),earlier(periods(range),60)],
      [[11,11,"13-20"],[17,6]]);
    // Spring week 1: hall 11-17 Thu 7.1 and Fri 8.1.2027 (day() cannot
    // express January dates past the 6th, so push explicit dates).
    for (const date of ["2027-01-07","2027-01-08"]) {
      result.exceptions.push({from:date,to:date,kind:"swim",intervals:periods("11-17")});
      result.exceptions.push({from:date,to:date,kind:"entry",intervals:periods("11-16")});
    }
    // Spring week 2 (11.-15.1.): Mon close 20.00 (15.30 swim start kept,
    // not restated), Thu continuous 6.15-14; Tue/Wed/Fri already match
    // the week. Week 3+ normal; Fri 29.1. is an even week, so open.
    for (const [date,swim,entry] of [["2027-01-11","15.30-20","15.30-19"],
        ["2027-01-14","6.15-14","6.15-13"],["2027-01-29","13-20","13-19"]]) {
      result.exceptions.push({from:date,to:date,kind:"swim",intervals:periods(swim)});
      result.exceptions.push({from:date,to:date,kind:"entry",intervals:periods(entry)});
    }
    return result;
  },
});

const laitila=pool({
  id:"fi-laitilan-uimahalli",title:"Uimahalli - Laitila",through:"2027-01-31",
  url:"https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntatilat/uimahalli/",
  read({text},source,through) {
    // The municipality advanced the unchanged ordinary week heading on
    // 31 December. Only the exact new date is accepted after publication.
    const normalizedHeading=dateIn(source)>="2026-12-31"&&text.includes("Uimahallin aukiolo 2.1.2027 alkaen:")
      ? text.replace("Uimahallin aukiolo 2.1.2027 alkaen:","Uimahallin aukiolo 31.8.2026 alkaen:") : text;
    pinned(normalizedHeading,"Aukioloajat JOULU-JA TAMMIKUUN","Uintiaika päättyy 30 min ennen sulkemisaikaa.",
      "Aukioloajat JOULU-JA TAMMIKUUN 2026-2027 POIKKEUSAUKIOLOT 2026 Su 6.12. Suljettu Pe 18.12. Suljettu Ke 23.12. klo 06.00-14.00 To-su 24.-27.12. Suljettu Ke 30.12. klo 06.00-14.00 To 31.12. klo 10.00-17.00 2027 Pe 01.01. Suljettu Ti 05.01. klo 14.00-18.00 Ke 06.01. Suljettu Uimahallin aukiolo 31.8.2026 alkaen: maanantai 14.00-21.00 tiistai 14.00-21.00 keskiviikko 06.00-08.30 & 14.00-21.00 torstai 14.00-21.00 perjantai 14.00-21.00 lauantai 12.00-17.00 sunnuntai 12.00-17.00 Uintiaika päättyy 30 min ennen sulkemisaikaa.",
      "Laitila");
    // Swim -30 is stated; no entry/desk cutoff is published, so the
    // entry group is dropped (UI shows entry unknown), never guessed.
    const result=programme(source,through,
      ["14-21","14-21","6-8.30/14-21","14-21","14-21","12-17","12-17"],
      range=>[earlier(periods(range),30),[]],
      [[18,18],[23,23,"6-14"],[24,27],[30,30,"6-14"],[31,31,"10-17"],
       [1,1],[5,5,"14-18"],[6,6]]);
    result.hours=result.hours.filter(g=>g.kind==="swim");
    result.exceptions=result.exceptions.filter(e=>e.kind==="swim");
    return result;
  },
});

// Kuusamo verified live 2026-12-12. Printed end is the changing-room exit
// deadline; allasosasto (swim) closes 15 min earlier. No pool last-entry
// time is published (kassa hours + card entry after desk closes), so
// swim-only with notes. Christmas: the pool-specific block governs; the
// generic holiday list matches the gym/hall block (centre-level) and is
// pinned so a change forces re-review of the conflict.
const kuusamo=pool({
  id:"fi-kuusamon-uimahalli",title:"Liikuntakeskuksen aukioloajat - Kuusamo",searchChrome:true,through:"2027-01-31",
  url:"https://www.kuusamo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntakeskus/liikuntakeskuksen-aukioloajat/",
  read({text},source,through) {
    if(dateIn(source)>="2026-12-31")return currentMunicipalHours("fi-kuusamon-uimahalli",text,source,through);
    for (const pin of [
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
    ]) if (text.split(pin).length !== 2) throw Error("Kuusamo timetable changed near " + pin.slice(0, 42));
    const result=programme(source,through,
      ["9-19.45","7-19.45","7-19.45","7-19.45","7-19.45","10-17.45","10-17.45"],
      range=>[earlier(periods(range),15),[]],
      [[23,23,"7-15.45"],[24,25],[26,27,"10-17.45"],[31,31,"7-15.45"],[1,1],[6,6,"10-17.45"]]);
    result.hours=result.hours.filter(group=>group.kind==="swim");
    result.exceptions=result.exceptions.filter(item=>item.kind==="swim");
    result.hours[0].notes=[
      "Allasosasto suljetaan 15 minuuttia ennen uimahallin sulkemisaikaa. Puku- ja pesutiloista on poistuttava ma–pe klo 19.45 ja viikonloppuisin klo 17.45 mennessä. Viimeistä sisäänpääsyaikaa ei ole vahvistettu.",
      "Saunat ovat avoinna uimahallin aukioloaikojen mukaisesti.",
      "Kouluaikoina altaat ovat arkipäivisin koulujen opetuskäytössä ja allasosasto voi olla aikoina suljettu muilta asiakkailta; pieni allas on pääsääntöisesti varattu opetuskäyttöön ma–pe klo 9–12.30. Ratakohtainen tilanne Julius-varausjärjestelmässä.",
      "Pieni allas on varattu vauvauintiin torstaisin klo 13.30–17.15 (ei 24.12.–21.1.) ja sunnuntaisin klo 17.00–17.30.",
      "Palvelupiste/kassa on normaalisti avoinna ma–pe klo 7–20 ja la–su klo 10–17; palvelupisteen ollessa suljettu sisäänpääsy vain omalla voimassa olevalla kausi- tai sarjakortilla.",
    ];
    return result;
  },
});

// Lappi verified live 2026-12-12 (raw title/canonical/h1/main).
// Kemi printed yleisöuintiaika is the swim time; no last-entry time is
// published (kassa hours cover the gym too), so swim-only with notes.
// Christmas lives on the city notice (extraUrl): its 7-15 is hall
// hours (kassa/gym close 14), swim ends 14.30 by the venue page's own
// -30 rule. The 12.12 competition closure is pinned from the news
// block in main; date-aware after 12.12 (clean rotation accepted).
const kemiExtra="https://www.kemi.fi/tiedotteet/kaupungin-toimipisteiden-aukiolot-joulun-aikaan-2026-ja-vuoden-vaihteessa/";
const kemi=pool({
  id:"fi-kemin-uimahalli",title:"Uimahalli | Kemi",extraUrl:kemiExtra,through:"2027-01-31",
  url:"https://www.kemi.fi/vapaa-aika-ja-kulttuuri/liikunta-ja-luonto/uimahalli/",
  read({text},source,through,extra) {
    pinned(text,"Aukioloajat Allasosasto yleisöuintiaika:","Hinnasto Tästä linkistä hinnastosivulle",
      "Aukioloajat Allasosasto yleisöuintiaika: Maanantai 7.00-20.30 Tiistai 7.00-20.30 Keskiviikko 7.00-20.30 Torstai 7.00-20.30 Perjantai 7.00-20.30 Lauantai 12.00-16.30 Sunnuntai 9.00-16.30 Yleisöuinti päättyy arkisin klo 20.30 ja viikonloppuisin klo 16.30. Allasosastoa käyttävät uimaseurat yleisöuintiajan ulkopuolella maanantaista torstaihin kello 21.30 saakka. Näiden käyttäjien uintiaika jatkuu yleisöuintiajan päättymisen jälkeen. Kassa ja kuntosali avoinna: Arkisin 7.00-20.30 Lauantaisin ja sunnuntaisin 9.00-16.00 Poikkeavat aukioloajat Muutoksia aukioloajoissa: uimahalli on suljettuna 6.12.2026 Uimahallin henkilöstön palaveripäivinä aamupäivän uintiaika on kello 7.00-12.30 halli on suljettu kello 13.00-15.00 loppupäivän aukioloaika on kello 15.00-21.00 ja ikääntyvien vesijumppa on poikkeuksellisesti jo kello 12.00. Palaveripäivät syyskaudella 2026 Keskiviikot 9.9., 7.10., 11.11, ja 9.12. Hinnasto Tästä linkistä hinnastosivulle",
      "Kemi");
    // The news list rotates; the 12.12 competition item is operative
    // only through 2026-12-12. On/before that day its exact pin is
    // required (absence would publish an open Saturday). After it, a
    // clean rotation must not stop the refresh, but a replacement
    // operative item still fails closed for re-review. The past
    // closure exception/note stay as history.
    const news="Ajankohtaista uimahallista 9.12.2026 Lauantaina 12.12.2026 uimahalli kilpakäytössä Lauantaina 12.12.2026 uimahallissa mitellään nopeudesta ja taidoista, joten koko halli on varattu kilpauimareiden käyttöön. Uimahalli…";
    const at=text.indexOf("Ajankohtaista uimahallista");
    if (at<0 || !text.startsWith(news,at)) {
      if (dateIn(source)<="2026-12-12")
        throw Error("Kemi competition news missing before 12.12.2026");
      if (at>=0 && /kilpakäytössä|varattu|suljettu|suljettuna|kiinni|peruttu/iu
          .test(text.slice(at,at+1200)))
        throw Error("Kemi competition news changed");
    }
    for (const pin of ["Uimahallin sulkeutuessa uintiaika päättyy 30 minuuttia aiemmin.",
        "Uimahallin käyttöaika on 2 tuntia. Se sisältää uimahallin allasosaston ja kuntosalin vapaan käytön."])
      if (text.split(pin).length!==2) throw Error("Kemi rule changed near "+pin.slice(0,42));
    const notice=readPage(extra,kemiExtra,
      "Kaupungin toimipisteiden aukiolot joulun aikaan 2026 ja vuoden vaihteessa | Kemi","main");
    if (notice.text.split("Muina aikoina ovat voimassa kunkin paikan normaaliaikataulut.").length!==2)
      throw Error("Kemi Christmas notice changed");
    pinned(notice.text,"Uimahalli Uimahalli on auki","Kemi Areena",
      "Uimahalli Uimahalli on auki normaalin aikataulun mukaan lukuun ottamatta seuraavia aikoja: 23.12. kello 7-15, kassa ja kuntosali suljetaan kello 14 24.12.-27.12. suljettu 31.12. kello 7-15, kassa ja kuntosali suljetaan kello 14 1.1. suljettu 6.1. suljettu Uimahallin normaalit aukioloajat Kemi Areena",
      "Kemi Christmas");
    const result=programme(source,through,
      ["7-20.30","7-20.30","7-20.30","7-20.30","7-20.30","12-16.30","9-16.30"],
      range=>[periods(range),[]],
      [[12,12],[23,23,"7-14.30"],[24,27],[31,31,"7-14.30"],[1,1],[6,6]],kemiExtra);
    result.hours=result.hours.filter(g=>g.kind==="swim");
    result.exceptions=result.exceptions.filter(e=>e.kind==="swim");
    result.hours[0].notes=[
      "Kassa ja kuntosali avoinna arkisin klo 7–20.30, lauantaisin ja sunnuntaisin klo 9–16. Viimeistä sisäänpääsyaikaa ei ole vahvistettu.",
      "Uimahallin käyttöaika on 2 tuntia (allasosasto ja kuntosali).",
      "Lauantaina 12.12.2026 koko halli on varattu kilpauimareiden käyttöön.",
    ];
    return result;
  },
});

// Utsjoki: Mon/Wed/Thu only; printed range is the swim time, kassa
// (entry) closes 30 min before. March closures pinned for re-review.
const utsjoki=pool({
  id:"fi-utsjoen-uimahalli",title:"Utsjoen uimahalli | Utsjoki",through:"2027-03-29",
  url:"https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/",
  read({text},source,through) {
    // The 12.12 extra opening rotates off after the day; accept its
    // absence only then. A changed/replacement extra opening throws.
    pinned(text,"Aukioloajat 24.8.2026 alkaen","Hinnasto",
      "Aukioloajat 24.8.2026 alkaen Maanantai 15-20 Keskiviikko 14-18 Torstai 16-19 POIKKEUKSET: "+
      (dateIn(source)>"2026-12-12" && !text.includes("Ylimääräinen aukiolo") ? "" :
        "Ylimääräinen aukiolo: la 12.12.2026 klo 14-18. ")+
      "Uimahalli on suljettu 21.12.2026-3.1.2027 (joulu-& uudenvuodenviikko) Uimahalli on suljettu 6.1.2027 (loppiainen) Uimahalli on suljettu 17.3.2027 Uimahalli on suljettu 26.-29.3.2027 (pääsiäinen) Hinnasto",
      "Utsjoki");
    if (text.split("Uimahallin kassa suljetaan puoli tuntia ennen sulkemista.").length!==2)
      throw Error("Utsjoki kassa rule changed");
    const result=programme(source,through,
      ["15-20","","14-18","16-19","","",""],
      range=>[periods(range),earlier(periods(range),30)],
      [[12,12,"14-18"],[21,3],[6,6]]);
    for (const [from,to] of [["2027-03-17","2027-03-17"],["2027-03-26","2027-03-29"]])
      for (const kind of ["swim","entry"])
        result.exceptions.push({from,to,kind,intervals:[]});
    return result;
  },
});

// Riihimäki verified live 2026-12-12 (raw title/canonical/h1/main).
// Printed middle column is swim time; kassa closes 1 h before hall,
// swim 30 min before, so entry ends 30 min before swim. Exception
// ranges are swim times (printed hall 10-18 -> swim 10-17.30).
// 5.12/6.12 already past validFrom; 23.1.2027 competition closure is
// beyond through and inexpressible via day() — re-review on extension.
const riihimaki=pool({
  id:"fi-riihimaen-uimahalli",title:"Uimahalli - Riihimäki",through:"2027-01-31",
  url:"https://www.riihimaki.fi/ela-ja-voi-hyvin/liikunta/sisaliikuntapaikat/uimahalli/",
  read({text},source,through) {
    pinned(text,"Kassa ja kahvio avoinna","Poikkeavat aukioloajat ja tapahtumat",
      "Kassa ja kahvio avoinna Uinti-ja kuntosali avoinna Uimahalli avoinna "+
      "Maanantai 6-20 6-20.30 6-21 Tiistai 10-20 10-20.30 10-21 Keskiviikko 6-20 6-20.30 6-21 "+
      "Torstai 6-20 6-20.30 6-21 Perjantai 6-20 6-20.30 6-21 Lauantai 10-17 10-17.30 10-18 "+
      "Sunnuntai 10-17 10-17.30 10-18 Poikkeavat aukioloajat ja tapahtumat",
      "Riihimäki");
    pinned(text,"Itsenäisyyspäivän aattona","Loppiaisena 6. tammikuuta 2027 olemme avoinna kello 10-18",
      "Itsenäisyyspäivän aattona 5. joulukuuta olemme avoinna 10-18. Itsenäisyyspäivänä 6. joulukuuta "+
      "uimahalli on suljettu. Joulu ja Uusi Vuosi Jouluaaton aattona 23. joulukuuta olemme avoinna kello 10-18. "+
      "Olemme suljettuna 24. joulukuuta 2026-3. tammikuuta 2027 välisen ajan lasten kahluualtaan remontin "+
      "vuoksi. Avaamme jälleen maanantaina 4. tammikuuta kello 6. Loppiainen "+
      "Loppiaisena 6. tammikuuta 2027 olemme avoinna kello 10-18",
      "Riihimäki exceptions");
    for (const pin of ["Kassa sulkeutuu tuntia ennen uimahallin sulkeutumista.",
        "Uinti-ja kuntosaliaika päättyy puolituntia ennen hallin sulkeutumista."])
      if (text.split(pin).length!==2) throw Error("Riihimäki rule changed near "+pin.slice(0,42));
    if (!text.includes("Riihimäen uimaseura järjestää uintikilpailut 23. tammikuuta 2027. "+
        "Uimahalli on suljettuna koko päivän ajan muulta käytöltä."))
      throw Error("Riihimäki competition closure changed");
    const result=programme(source,through,
      ["6-20.30","10-20.30","6-20.30","6-20.30","6-20.30","10-17.30","10-17.30"],
      range=>[periods(range),earlier(periods(range),30)],
      [[23,23,"10-17.30"],[24,3],[6,6,"10-17.30"]]);
    for (const kind of ["swim","entry"])
      result.exceptions.push({from:"2027-01-23",to:"2027-01-23",kind,intervals:[]});
    return result;
  },
});

const vesihoviExtra = "https://www.vesihovi.fi/aukiolojajat-ja-hinnat/poikkeusaukioloajat/";
const vesihovi = pool({
  id: "fi-loimaan-virkistysuimala-vesihovi", title: "Aukioloajat ja hinnat - Vesihovi", through: "2027-03-31",
  url: "https://www.vesihovi.fi/aukiolojajat-ja-hinnat/", extraUrl: vesihoviExtra,
  read({ text }, source, through, extra) {
    requireCopy(text, [
      "Aukioloajat ma 9.00-21.00 ti 6.00-21.00 ke 9.00-20.00 to 6.00-21.00 pe 9.00-21.00 la 11.00-16.30 * su 11.00-16.30**",
      "Sunnuntaiaukiolo voimassa 1.10.2026-31.3.2027 välisen ajan.",
      "Lipunmyynti sekä sisäänpääsy halliin loppuu tuntia ennen sulkemisaikaa. Virkistysuimala Vesihovi ja kuntosalit ovat suljettuina sunnuntaisin 30.9. saakka. Sunnuntaisin avoinna 4.10. alkaen."]);
    const $ = load(extra), canonical = $('link[rel="canonical"]');
    if (normalized($("head title").text()) !== "Poikkeusaukioloajat - Vesihovi" ||
        canonical.length !== 1 || canonical.attr("href") !== vesihoviExtra ||
        $('meta[http-equiv="refresh" i],[role="alert"]').length || $("main").length !== 1)
      throw Error("Vesihovi exceptions page changed");
    $("script,style,noscript,svg,template,nav,footer,[hidden],[inert],[aria-hidden=true i]").remove();
    $("[style]").filter((_,e)=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(e.attribs.style)).remove();
    const body = clean($("main").text());
    const christmas = "21.12.-27.12.2026 suljettu";
    const remaining = "to 31.12.2026 suljetaan klo 14.00 pe 1.1.2027 suljettu ke 6.1.2027 suljettu pe 26.3.2027 suljettu ma 29.3.2027 suljettu";
    const complete = christmas + " " + remaining;
    const retained = body.split(complete).length === 2;
    const anchor = retained ? complete : remaining;
    if (body.split(anchor).length !== 2 || !retained && dateIn(source) <= "2026-12-27")
      throw Error("Vesihovi exceptions changed");
    if (/\d{1,2}\.(?:12\.2026|[1-3]\.2027)|suljettu|suljetaan|kiinni|peruttu/iu.test(body.replace(anchor, "")))
      throw Error("New Vesihovi Dec/Jan exception");
    const result = programme(source, through, ["9-21", "6-21", "9-20", "6-21", "9-21", "11-16.30", "11-16.30"],
      range => [periods(range), earlier(periods(range), 60)],
      [...(retained ? [[21, 27]] : []), [31, 31, "6-14"], [1, 1], [6, 6]], vesihoviExtra);
    if (!retained) for (const group of result.hours) group.validFrom = "2026-12-28";
    for (const date of ["2027-03-26","2027-03-29"])
      for (const kind of ["swim","entry"])
        result.exceptions.push({from:date,to:date,kind,intervals:[]});
    return result;
  },
});

// SYK (Helsingin Suomalainen Yhteiskoulu) verified live 2026-12-12
// (raw title/canonical/h1; no <main>, article.article-content is the
// single content container). School hall, public swim ke-pe + la only,
// season 1.9.2026-31.5.2027. Printed range is hall hours: last entry
// -60, out of pool -30, so `standard` applies unchanged. Edition is
// Edition runs to season end 2027-05-31 (verified 2026-12-12): the
// pinned segment carries the complete closure list incl. Easter
// 25.-29.3.2027 and Ascension 6.5.2027, encoded as explicit-date
// exceptions because day() cannot express post-6.1 dates.
const syk=pool({
  id:"fi-helsingin-suomalaisen-yhteiskoulun-uimahalli",title:"Uimahalli - SYK",
  selector:"article.article-content",through:"2027-05-31",
  url:"https://syk.fi/palvelut/uimahalli/",
  read({text},source,through) {
    pinned(text,"Uimahalli on avoinna yleisölle","Maksuvälineenä käy vain kortti, ei käteinen.",
      "Uimahalli on avoinna yleisölle 1.9.2026-31.5.2027 seuraavasti: "+
      "keskiviikkoisin, torstaisin ja perjantaisin klo 16.00-21.00 lauantaisin klo 9.00-16.00 "+
      "Huom. sisälle pääsee vielä tunti ennen sulkemisaikaa ja altaasta pitää poistua viimeistään puoli tuntia ennen sulkemisaikaa "+
      "Huom. poikkeusajat, jolloin uimahalli on suljettu: itsenäisyyspäivänä sunnuntaina 6.12.2026 "+
      "jouluna keskiviikosta 23.12.2026 sunnuntaihin 27.12.2026 uutenavuotena torstaista 31.12.2026 perjantaihin 1.1.2027 "+
      "loppiaisena keskiviikkona 6.1.2027 pääsiäisenä torstaista 25.3.2027 maanantaihin 29.3.2027 helatorstaina 6.5.2027 "+
      "Maksut Kertamaksut Aikuiset 5,95 € Lapset (0-6 v) 0 €, (7-16 v) 3,25 € "+
      "Huom. alle 12-vuotiaat voivat käydä uimassa vain aikuisen seurassa. "+
      "Eläkeläiset, opiskelijat, varus-/siviilipalvelusmiehet 3,25 € "+
      "Sarjaliput Aikuiset 10 uintikertaa 53,60 € Lapset, eläkeläiset, opiskelijat 10 uintikertaa 29,10 € "+
      "Maksuvälineenä käy vain kortti, ei käteinen.",
      "SYK");
    const result=programme(source,through,
      ["","","16-21","16-21","16-21","9-16",""],standard,
      [[23,27],[31,1],[6,6]]);
    for (const [from,to] of [["2027-03-25","2027-03-29"],["2027-05-06","2027-05-06"]])
      for (const kind of ["swim","entry"])
        result.exceptions.push({from,to,kind,intervals:[]});
    result.hours[1].label="Sisäänpääsy"; // last entry, not kassa hours
    result.hours[0].notes=[
      "Yleisöuinti ke–pe klo 16–21 ja la klo 9–16 kaudella 1.9.2026–31.5.2027; ma, ti ja su suljettu.",
      "Sisälle pääsee vielä tunti ennen sulkemisaikaa; altaasta on poistuttava viimeistään puoli tuntia ennen sulkemisaikaa.",
      "Kertamaksu aikuiset 5,95 €, 7–16-vuotiaat sekä eläkeläiset, opiskelijat ja varus-/siviilipalvelusmiehet 3,25 €, alle 7-vuotiaat maksutta. Alle 12-vuotiaat vain aikuisen seurassa. Maksuvälineenä käy vain kortti.",
    ];
    return result;
  },
});

// Porin maauimala verified live 2026-12-12 (raw title/canonical/h1/main).
// Winter programme is talviuinti (avantouinti, 3-5 C), not summer swim:
// swim label says so. Printed range is hall time; swim -30, ticket
// sales -60 (kassa itself stays open to close for series cards).
// Exceptions live on the shared pori.fi poikkeavat page (extraUrl);
// only the Maauimala segment is pinned, through the next facility
// heading ("Porin urheilutalo:") so a February row appended to the
// Maauimala list breaks the pin instead of slipping past it, while
// other facilities' rows stay out of scope. 26.12 needs no record:
// Saturday is closed in the regular week. February 2027 (checked
// 2026-12-12, C 1117 r9): the explicit season 15.10.2026-2.4.2027
// brackets every February date, the exception list ends 6.1 with no
// February row and February has no FI public holiday, so through
// runs to 2027-02-28 only — March/Easter needs a recheck despite
// the season running to 2.4. A February dated notice on the venue
// page throws for review.
const poriMaauimalaExtra="https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/poikkeavat-aukioloajat/";
const poriMaauimala=pool({
  id:"fi-porin-maauimala",title:"Maauimala - Porin kaupunki",environment:"outdoor",through:"2027-02-28",
  url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/",
  extraUrl:poriMaauimalaExtra,
  read({text},source,through,extra) {
    pinned(text,"Aukioloajat 15.10.2026","ti, la-su suljettu",
      "Aukioloajat 15.10.2026-2.4.2027, talviuinti ma, ke-pe klo 15.00-21.00 ti, la-su suljettu",
      "Porin maauimala");
    pinned(text,"Uintiaika päättyy","Kassa on auki laitoksen sulkemiseen saakka",
      "Uintiaika päättyy puoli tuntia ennen sulkemisaikaa. Lipunmyynti sulkeutuu tuntia ennen sulkemisaikaa. Kassa on auki laitoksen sulkemiseen saakka",
      "Porin maauimala exit rules");
    if (/\b(?:2[0-9]|3[01])\.12\.2026|\b[1-6]\.1\.2027|\b\d{1,2}\.2\.2027|helmikuu/iu.test(text))
      throw Error("Porin maauimala dated notice on venue page needs review");
    const notice=readPage(extra,poriMaauimalaExtra,"Poikkeavat aukioloajat - Porin kaupunki","main");
    pinned(notice.text,"Maauimala: Altaiden vuorot","Porin urheilutalo:",
      "Maauimala: Altaiden vuorot, Timmi Muiden tilojen vuorot, Timmi Maauimalan nettikamerat "+
      "23.12.2026 avoinna klo 12-18 jouluaaton aatto 24.-25.12.2026 suljettu joulu "+
      "31.12.2026-1.1.2027 suljettu uusi vuosi 6.1.2027 suljettu loppiainen Porin urheilutalo:",
      "Porin maauimala exceptions");
    const result=programme(source,through,
      ["15-21","","15-21","15-21","15-21","",""],standard,
      [[23,23,"12-18"],[24,25],[31,1],[6,6]],poriMaauimalaExtra);
    result.hours[0].label="Talviuinti";
    result.hours[0].notes=[
      "Talviuinti 15.10.2026-2.4.2027 avantouintina: veden lämpötila 3-5 °C. Uintiaika päättyy puoli tuntia ennen sulkemisaikaa ja lipunmyynti sulkeutuu tuntia ennen sulkemisaikaa; kassa on auki laitoksen sulkemiseen saakka.",
      "Talvikaudella perjantaisin klo 17-21 hiljainen saunavuoro sekä miesten että naisten saunoissa.",
    ];
    return result;
  },
});

// Lauttasaaren yhteiskoulu (LYK) verified live 2026-12-12 (raw
// title/canonical/h1/main). School hall reopened 2.11.2026 after
// facade renovation, first public session 3.11.2026, ti-pe + la.
// Printed range is hall hours: swim -20, last entry -45 (not
// `standard`). Pinned segment ends before "Liikuntasalit" so the
// sports-hall rental hours/prices/exceptions below it on the same
// page can never be read as swim hours. Edition through the last
// spring session 4.6.2027: the pinned segment itself carries Easter
// 26.-29.3.2027, 1.5./6.5.2027 and summer break from 5.6.2027, and
// any page change (e.g. a talviloma notice) throws fail-closed.
const lauttasaari=pool({
  id:"fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu",
  title:"Uimahalli ja liikuntasalit - Lauttasaaren Yhteiskoulu",
  url:"https://lauttasaarenyhteiskoulu.fi/uimahalli/",through:"2027-06-04",
  read({text},source,through) {
    pinned(text,"Uimahalli avataan","Mukavia uintihetkiä toivottaa Lykin väki!",
      "Uimahalli avataan julkisivuremontin jälkeen maanantaina 2.11.2026. "+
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
      "Mukavia uintihetkiä toivottaa Lykin väki!",
      "Lauttasaari");
    const result=programme(source,through,
      ["","16.30-21","16.30-21","16.30-21","16.30-21","7.30-16.30",""],
      range=>[earlier(periods(range),20),earlier(periods(range),45)],
      [[20,1],[6,6]]);
    result.hours[1].label="Sisäänpääsy"; // last entry, not kassa hours
    for (const [from,to] of [["2027-03-26","2027-03-29"],["2027-05-01","2027-05-01"],
        ["2027-05-06","2027-05-06"]])
      for (const kind of ["swim","entry"])
        result.exceptions.push({from,to,kind,intervals:[]});
    result.hours[0].notes=[
      "Yleisöuinti ti–pe klo 16.30–21 ja la klo 7.30–16.30; ma ja su suljettu. Kevään viimeinen vuoro 4.6.2027, kesätauko 5.6.2027 alkaen.",
      "Uintiaika päättyy 20 minuuttia ennen sulkemisaikaa; sisään pääsee vielä 45 minuuttia ennen sulkemista.",
      "Kertamaksu aikuiset 7 €, opiskelijat 4,5 €, 7–17-vuotiaat, eläkeläiset, työttömät ja invalidit 4 €.",
    ];
    return result;
  },
});

export const municipalAdditions=[jarvenpaa,kankaanpaa,narpio,harjavalta,isokyro,haapavesi,kerava,imatra,raisio,paimio,mynamaki,laitila,kuusamo,kemi,utsjoki,riihimaki,vesihovi,syk,poriMaauimala,lauttasaari];
