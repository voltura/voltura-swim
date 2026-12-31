import { load } from "cheerio";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const copenhagen = new Intl.DateTimeFormat("en-CA", { timeZone:"Europe/Copenhagen" });
const from = "2026-12-11";
const termEnd = "2026-12-18"; // Do not infer ordinary sessions during the school Christmas break.
const normalize = str => str.replace(/\s+/gu," ").trim();
const empty = () => Array.from({length:7},()=>[]);
const closed = (from,to) => ({from,to,intervals:[]});
function check(ok,reason) {
  if (!ok) throw Error("Danish winter programme needs review: " + reason);
}
function document(html) {
  const $ = load(html);
  check(!$("meta[http-equiv=refresh i],[role=alert]").length,"redirect or alert");
  $("script,style,noscript,svg,header,footer,nav,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,e)=>/(display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(e).attr("style"))).remove();
  $("br,p,li,div,tr,td,th,h1,h2,h3,h4").each((_,e)=>{$(e).before(" ").after(" ");});
  return { $, body:normalize($("body").text()), title:normalize($("title").text()) };
}
function range(value, exit=0) {
  const match = /^(\d{1,2})(?:[.:]([0-5]\d))?\s*[-–]\s*(\d{1,2})(?:[.:]([0-5]\d))?$/u.exec(value);
  check(match,"unexpected time " + value);
  const start = Number(match[1])*60 + Number(match[2]??0);
  const end = Number(match[3])*60 + Number(match[4]??0) - exit;
  check(start < end && end+exit <= 1440,"invalid time range");
  return {start,end};
}

function pool(id,url,read,{through=termEnd,extraUrl,binary}={}) {
  return {id,url,through,extraUrl,shareEvidence:!binary,
    async extra({facility,section,source,fetchImpl,sharedPage}) {
      const today = copenhagen.format(new Date(source.checkedAt));
      check(facility.id===id && section.id===id && facility.sections.length===1 && !section.closure &&
        section.sources.hours.url===url && section.hours.every(h=>h.source?.url===url) &&
        Date.parse(section.sources.hours.checkedAt)<=Date.parse(source.checkedAt) &&
        today>=from && today<=through,"identity, ownership or date");
      let companion;
      if (binary) {
        const response = await fetchSourceResponse(extraUrl,{redirect:"error",signal:AbortSignal.timeout(12000)},fetchImpl);
        check(response.ok && response.url===extraUrl,"holiday document missing");
        const bytes = await readSourceResponse(response,"bytes");
        check(createHash("sha256").update(bytes).digest("hex")===binary,"reviewed holiday document changed");
      } else if (extraUrl) companion = document(await sharedPage(extraUrl));
      return {companion,previous:section.exceptions};
    },
    parse(html,source,key,extra) {
      check(key===id && source.url===url && extra,"wrong venue");
      const doc = document(html);
      const canonical = doc.$("link[rel=canonical]");
      check(canonical.length===0 || canonical.length===1 && canonical.attr("href")===url,"wrong page");
      const {week,notes=[],label="Offentlig svømning",exceptions=[],unknownEntry} = read(doc,extra.companion);
      check(extra.previous.every(e=>e.to<from || exceptions.some(x=>isDeepStrictEqual(e,x))),"independent exception");
      const hours = [{kind:"swim",label,week,source,notes,validFrom:from,validTo:through}];
      if (unknownEntry) hours.push({kind:"entry",label:"Sidste indgang ikke bekræftet",week:Array(7).fill(null),source,notes:[],validFrom:from,validTo:through});
      return {hours,exceptions,...(extraUrl && {hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}})};
    }};
}

function harlev({body,title}) {
  const m = /Kalender Offentlig svømning Onsdag kl\. (\d+-\d+) Lørdag kl\. (\d+-\d+) Priser:/u.exec(body);
  check(m && title==="Svømning | harlev-ik.dk" && body.includes("Benyt indgang 14 til svømmehallen") &&
    body.includes("Sæsonen går fra 17. august 2026 til 30. april 2027.") &&
    !/jul|lukket|ændrede|aflyst/iu.test(body.replace("Aflyste svømmedage og træningstider som følge af helligdage","")),"Harlev public hours");
  const week = empty();
  week[2].push(range(m[1]));
  week[5].push(range(m[2]));
  return {week};
}

function aeroe({body,title}) {
  const current = body.replace("OBS! Svømmehallen åbner først klokken 16.45 onsdag den 9. december 2026.","")
    .split("Priser og praktik")[0];
  const m = /Svømmehallen holder åben lørdag og søndag fra kl\. (\d\d\.\d\d-\d\d\.\d\d)\. Dog er undtaget i påsken, Kr\. Himmelfart og pinsen, samt juli måned, hvor der holdes lukket\./u.exec(current);
  const publicHours = /Svømmehallen holder åbent for offentligheden hver lørdag og søndag fra klokken (\d\d\.\d\d-\d\d\.\d\d), onsdage fra kl\. (\d\d\.\d\d-\d\d\.\d\d), samt på alle hverdage i skolernes efterårsferie og vinterferie/u.exec(body);
  check(title==="Svømmehal" && body.includes("Markgade 1, 5960 Marstal") && m && publicHours &&
    m[1]===publicHours[1] && !/lukket|åbner|ændred|december|juleferie/iu.test(current.replace(m[0],"")),"Ærø special or trial hours");
  const week = empty();
  week[2].push(range(publicHours[2]));
  for (const day of [5,6]) week[day].push(range(m[1]));
  return {week,notes:["Se kommunens side for skoleferier og lukkedage."]};
}

function maglegaard({body},venue) {
  const anchor = "Maglegårdsbadet Bakkesvinget 67 4000 Roskilde Åbningstider ";
  const rows = body.split(anchor).slice(1);
  check(rows.length && venue.body.includes("Morgensvømning er alle hverdage fra kl. 06.30-07.50. Undtagen i skolernes ferier.") &&
    venue.body.includes("For at svømme i Maglegårdsbadet skal man have købt månedsabonnement eller klippekort.") &&
    !/december|aflyst|ændrede/iu.test(venue.body),"Maglegårdsbadet subscription or holiday policy");
  const week = empty();
  for (const [i,day] of ["Mandag","Tirsdag","Onsdag","Torsdag","Fredag"].entries()) {
    check(rows.every(row=>row.startsWith(day+" 06:30 - 07:50 ")),"Maglegårdsbadet weekday");
    rows.forEach((row,n)=>{ rows[n]=row.slice((day+" 06:30 - 07:50 ").length); });
    week[i].push(range("06:30-07:50"));
  }
  check(rows.every(row=>row.startsWith("Lørdag Lukket Søndag Lukket")),"Maglegårdsbadet weekend");
  return {week,label:"Offentlig morgensvømning"};
}

function gudenaa({body,title}) {
  const m = /Svømmehallens offentlige åbningstider Mandag lukket Tirsdag (.+?) Onsdag MORGEN (.+?) samt igen (.+?) Torsdag lukket Fredag (.+?) Lørdag (.+?) Søndag (.+?) Den første fredag/u.exec(body);
  check(title==="Svømmehal | Gudenåcenteret" && m && body.includes("Der kaldes op fra bassinerne 20 min. før lukketid.") &&
    body.includes("Morgensvømning er for de voksne") && !/lukket\b|aflyst|jule|ændrede åbningstider/iu.test(body.replace(m[0],"")),"Gudenåcenteret public programme");
  const slot = i=>range(m[i],20);
  return {week:[[],[slot(1)],[{...slot(2),restricted:true,note:"Morgensvømning for voksne"},slot(3)],[],[slot(4)],[slot(5)],[slot(6)]],
    notes:["Der kaldes op fra bassinerne 20 minutter før lukketid."]};
}

function roedby({body,title},holiday) {
  const m = /Opening hours Mandag \/ Monday (.+?) & (.+?) 17\.45-18\.30 Aquatræning Tirsdag \/ Tuesday (.+?) Onsdag \/ Wednesday (.+?) & (.+?) (.+?) Voksensvømning 17\.45-18\.30 Aquatræning Torsdag \/ Thursday (.+?) Fredag \/ Friday (.+?) & (.+?) Lørdag \/ Saturday (.+?) Søndag \/ Sunday (.+?) Opkald fra bassinet 15 minutter før sluttidspunkt/u.exec(body);
  check(title==="Åbningstider - opening hours" && m && !/lukket|ændred|aflyst/iu.test(body),"Rødby public schedule");
  const news = /Rødby Svømmehal vil derefter være lukket den 23\. - 24\. - 25\. - 26\. og 27\. december 2026\. Mellem jul og nytår vil der ekstraordinært være åbent mandag, tirsdag og onsdag - d\.v\.s\. 28\. - 29\. - og 30 december i tidsrummet kl\. (\d\d\.\d\d - \d\d\.\d\d) \.\s*Der er normale åbningstider igen fra og med lørdag, den 2\. januar 2027\./u.exec(holiday.body);
  check(news && holiday.body.includes("22. december med normale åbningstider"),"Rødby Christmas notice");
  const slot = i=>range(m[i],15);
  return {week:[[slot(1),slot(2)],[slot(3)],[slot(4),{...slot(6),restricted:true,note:"Voksensvømning"},slot(5)],[slot(7)],[slot(8),slot(9)],[slot(10)],[slot(11)]],
    notes:["Opkald fra bassinet 15 minutter før sluttidspunkt ved offentlig åbning."],
    exceptions:[closed("2026-12-23","2026-12-27"),{from:"2026-12-28",to:"2026-12-30",intervals:[range(news[1],15)]},
      {kind:"swim",from:"2026-12-31",to:"2027-01-01",unconfirmed:true}]};
}

function snedsted({body,$}) {
  const old = /Normale åbningstider off\. svømning \(I sommerferien fra 12-16\) Mandag (\d+-\d+) Onsdag (\d+-\d+) \(ingen varmtvandsbassin\) Onsdag (\d+-\d+) lørdag\/søndag (\d+-\d+) Se åbningstider for helligdage her/u.exec(body);
  const current = /Normale åbningstider off\. svømning Mandag (\d+-\d+) Onsdag (\d+-\d+) \(ingen varmtvandsbassin\) Onsdag (\d+-\d+) lørdag\/søndag (\d+-\d+) Åbningstider i helligdagene\.pdf \(81\.7 Kb\)/u.exec(body);
  const christmas="ÅBNINGSTIDER Juleferien 2026 D. 23. december samt 26. - 30. december Kl 14:00 til 17:00";
  const m=current??old;
  check(m && !(current&&old) && (!current||body.includes(christmas+" "+current[0]+" PRISER")) && body.includes("Snedsted Hallen") && !/lukket|aflyst|ændrede/iu.test(body) &&
    $("a[onclick*='getfile.aspx?f=83574']").length===1,"Snedsted public schedule or holiday file");
  return {week:[[range(m[1])],[],[{...range(m[2]),note:"ingen varmtvandsbassin"},range(m[3])],[],[],[range(m[4])],[range(m[4])]],
    unknownEntry:true,exceptions:[...(current?[{from:"2026-12-23",to:"2026-12-23",kind:"swim",intervals:[range("14-17")]}]:[]),{...closed("2026-12-24","2026-12-25"),kind:"swim"},
      {from:"2026-12-26",to:"2026-12-30",kind:"swim",intervals:[range("14-17")]},
      {...closed("2026-12-31","2027-01-01"),kind:"swim"}]};
}

export const winterPublicPools = [
  pool("dk-naeshoejskolens-svoemmehal","https://harlev-ik.dk/forside/svomning/",harlev),
  pool("dk-aeroe-svoemmehal","https://www.aeroekommune.dk/mit-liv/kultur-og-fritidsliv/svoemmehal",aeroe),
  pool("dk-maglegaardsbadet","https://www.roskildebadene.dk/da-dk/kontakt/",maglegaard,
    {extraUrl:"https://www.roskildebadene.dk/da-dk/vores-svommehaller/maglegardsbadet/"}),
  pool("dk-svoemmehallen-i-gudenaacenteret","https://gudenaacenteret.dk/svoemmehal/",gudenaa),
  pool("dk-roedby-svoemmehal","https://www.xn--rdbysvmmehal-vjbf.dk/index.php/abningstider-opening-hours",roedby,
    {through:"2027-01-31",extraUrl:"https://www.xn--rdbysvmmehal-vjbf.dk/index.php/component/content/article/abningstider-i-forbindelse-med-jul-og-nytar-2026?catid=8"}),
  pool("dk-snedsted-hallen","https://www.snedstedhallen.dk/SV%c3%98MMEHAL",snedsted,
    {through:"2027-02-07",extraUrl:"https://www.snedstedhallen.dk/getfile.aspx?f=83574",
      binary:"0480da6109973e90d4b5f7abecba0a2b8f61aa765eb29e711db7246dc03ec449"}),
];
