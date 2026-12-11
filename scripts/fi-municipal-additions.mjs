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

function readPage(html, url, title, selector) {
  const $ = load(html);
  if (normalized($("head title").text()) !== title || $('link[rel="canonical"]').length !== 1 ||
      $('link[rel="canonical"]').attr("href")?.replace(/^http:/u,"https:") !== url ||
      $('meta[http-equiv="refresh" i],[role="alert"]').length) throw Error("Unexpected municipal source at " + url);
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
function pool({id,url,title,selector="main",through=winterEnd,read,...extras}) {
  return {
    id,url,through,...extras,
    matches:(facility,section)=>facility.sections[0]===section && section.environment==="indoor" &&
      section.id===id && section.sources.hours.url===url,
    parse(html,source,key,extra) {
      assertEdition(source,through);
      if (key!==id || source.url!==url || dateIn(source)<"2026-12-11") throw Error("Wrong municipal pool or edition");
      return read(readPage(html,url,title,selector),source,through,extra);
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
  id:"fi-jarvenpaan-uimahalli",title:"Uimahalli | Järvenpää",selector:"#content",through:"2027-01-01",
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
      [[23,23,"?"],[24,26],[27,31,"9-18"],[1,1]]);
  },
});

const kankaanpaaExtra = "https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/poikkeusaukioloajat/";
const kankaanpaa = pool({
  id:"fi-kankaanpaan-uimahalli",title:"Uimahalli - Kankaanpään kaupunki",selector:".content",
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
  id:"fi-narpion-uimahalli",title:"Uimahalli - Närpes stad / Närpiön kaupunki",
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
const harjavalta=pool({
  id:"fi-harjavallan-uimahalli",title:"Aukioloajat - Harjavallan kaupunki",
  url:"https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/aukioloajat/",
  extra:({fetchImpl})=>posters(harjavaltaImages,fetchImpl),
  read(page,source,through,proof) {
    linked(page,source.url,harjavaltaImages,proof);
    const text=page.text.split("Kuntosali")[0];
    requireCopy(text,["Lipunmyynti sulkeutuu tuntia ennen sulkemista.","Uintiaika päättyy 30 min ennen sulkemista."]);
    return programme(source,through,weekdays(text,"Aukioloajat Uimahalli","klo"),standard,
      [[21,27],[28,28,"14-20"],[29,29,"6-20"],[30,30,"8-20"],[31,1],[6,6,"10-16"]]);
  },
});

const isokyroNews="https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/ajankohtaista/";
const isokyroImages=[["https://isokyro.fi/images/kuvapankki/large/joulu-ja-vuodenvaihde-2026_13853.jpg","fc8d5b7a3af073e89a2ad325d003a2a69ccc3b1801c4dc3329e2c4da077e4aa6"]];
const isokyro=pool({
  id:"fi-isonkyron-uimahalli",title:"Aukioloajat ja maksut - Isokyrö",
  url:"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/aukioloajat-ja-maksut/",
  async extra({fetchImpl}) {
    const page=readPage(await fetchNordicSource(isokyroNews,{fetchImpl}),isokyroNews,"Ajankohtaista - Isokyrö","main");
    linked(page,isokyroNews,isokyroImages,await posters(isokyroImages,fetchImpl));
    requireCopy(page.text,["Uimahallin joulu ja vuodenvaihde","Tiistaisin suljetaan klo 18","Perjantaisin avataan vasta klo 15",
      "8.12. saakka.","2.12. saakka klo 16","2.12. saakka 14.30"]);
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
  id:"fi-haapaveden-uimahalli",url:"https://haapavesi.fi/uimahalli",title:"Uimahalli | Haapavesi",selector:".main-content",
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
  id:"fi-keravan-uimahalli",title:"Uimahalli - Kerava",url:keravaUrl,fetch:keravaPage,
  read({text},source,through) {
    requireCopy(text,["Lipunmyynti ja sisäänpääsy uimaan ja kuntosalille päättyvät tunti ennen sulkemista.",
      "Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.",
      "Poikkeukselliset aukioloajat Jouluaaton aattona 23.12. auki klo 6-16 Jouluaattona 24.12. suljettu Joulupäivänä 25.12. suljettu Tapaninpäivänä 26.12. auki klo 11-18 Uudenvuoden aattona 31.12. auki klo 6-16 Uudenvuodenpäivänä 1.1.2027 suljettu Loppiaisaattona 5.1. auki klo 11-18 Loppiaisena 6.1. auki klo 11-18"]);
    return programme(source,through,weekdays(text.slice(text.lastIndexOf("Aukioloajat Maanantai")),"Aukioloajat","klo"),standard,
      [[23,23,"6-16"],[24,25],[26,26,"11-18"],[31,31,"6-16"],[1,1],[5,6,"11-18"]]);
  },
});

export const municipalAdditions=[jarvenpaa,kankaanpaa,narpio,harjavalta,isokyro,haapavesi,kerava];
