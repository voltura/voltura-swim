import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
export const braendesgaardUrl="https://www.braendesgaardshaven.com/pages/planlaeg-besoget";
const id="dk-braendesgaardshaven",checkedAt="2026-12-31T12:44:30.367Z",through="2027-09-04",
  local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const pin=["Brændesgårdshaven Vandland","Brændesgårdshaven","400","Brændesgårdshaven Vandland","Højevejen 4, 3740 Svaneke","outdoor",false];
const calendar=["RVRRVVVVVRRVRRVVVRVRRVVRRVRRVVR","RVRRYYRRYRRYYRRYRRYYRYYYYYYGGG","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGGGGGGYYYYYYYRYYYRYYRRYRRYYRR","YRRYRRRTRRTRRRTRRTRRRTRRTRRRTR","RRRRRRRRRRRRRRRTRRRTTTTRRRRRRRR"];
const label="Vandland";
const iso=(month,day)=>"2027-"+String(month).padStart(2,"0")+"-"+String(day).padStart(2,"0");
const closure={from:"2026-12-31",to:"2027-06-04",url:braendesgaardUrl,
  text:"Vandlandet er sæsonlukket. Operatøren angiver åbning 5. juni 2027; tjek driftsstatus før besøg."};
const norm=s=>s.replace(/\s+/gu," ").trim();
export function braendesgaardCalendarAsset(html){
  const $=load(html), p=reviewedArticleFingerprint(html,braendesgaardUrl);
  if(p.digest!=="f4591144d703154012435ad35f362525b3898cdaa3ea820ff4512bc0bde068de"||
    !p.text.includes("Vandland åbner d. 5. juni.")||
    !p.text.includes("Ved torden, regn eller andre vejrmæssige ændringer kan vandland holdes lukket.")||
    !p.text.includes("Børnevandland har kun åbent i højsæsonen."))throw Error("Brændesgårdshaven 2027 water timetable changed");
  const table=$("main table");
  const rows=table.find("tr").toArray().map(n=>$(n).find("th,td").toArray().map(x=>norm($(x).text())));
  if(table.length!==1||rows.length!==4||
    rows[0][2]!=="Vandland"||rows[1][2]!=="12.00 – 16.00"||
    rows[2][2]!=="11.00 – 17.00"||rows[3][2]!=="Lukket")throw Error("Brændesgårdshaven water timetable column changed");
  const legend={V:"Lavsæson, før vandland åbner 5. juni 11–17",Y:"Lavsæson 11–17",G:"Højsæson 10–18.30",
    T:"Efterår 11–17, vandland lukket",R:"Lukket"};
  for(const [key,text] of Object.entries(legend)){
    const icon=$(".bh-cal-legend i.bh-cal__d--"+key);
    if(icon.length!==1||norm(icon.parent().text())!==text)throw Error("Brændesgårdshaven calendar legend changed");
  }
  if($(".bh-cal-wrap [data-bh-calendar]").length!==1)throw Error("Brændesgårdshaven calendar unavailable");
  const paths=$("script[src]").toArray().map(n=>$(n).attr("src")).flatMap(s=>{
    try{const url=new URL(s,braendesgaardUrl);return !url.username&&!url.password&&!url.hash&&url.origin===new URL(braendesgaardUrl).origin&&
      /^\/cdn\/shop\/t\/\d+\/assets\/bh\.js$/u.test(url.pathname)&&[...url.searchParams].every(([k,v])=>k==="v"&&/^\d+$/u.test(v))?[url.href]:[];}catch{return [];}
  });
  if(paths.length!==1)throw Error("Missing Brændesgårdshaven public calendar asset");
  return paths[0];
}

export function braendesgaardCalendarCodes(script){
  // Parse only the published calendar data, not unrelated code or analytics.
  // No evaluation of site JavaScript, and no raw asset retained.
  const m=[...script.matchAll(/\bCAL\s*=\s*\{\s*year\s*:\s*2027\s*,\s*months\s*:\s*\{([^}]+)\}\s*,\s*types\s*:\s*\{/gu)];
  if(m.length!==1)throw Error("Brændesgårdshaven calendar year or shape changed");
  const pairs=[...m[0][1].matchAll(/(\d+)\s*:\s*["']([RYGVT]+)["']/gu)];
  if(pairs.length!==6||!pairs.every((p,i)=>+p[1]===i+5&&p[2]===calendar[i]))throw Error("Brændesgårdshaven published days changed");
  if(m[0][1].replace(/\d+\s*:\s*["'][RYGVT]+["']/gu,"").replace(/[\s,]/gu,"")!=="")throw Error("Unexpected extra calendar fields");
  const types=script.slice(m[0].index+m[0][0].length,m[0].index+m[0][0].length+1000);
  const entries=[...types.matchAll(/\b([RYGVT])\s*:\s*\{([^}]+)\}/gu)];
  const meanings=new Map(entries.map(x=>[x[1],x[2]]));
  if(entries.length!==5||meanings.size!==5)throw Error("Brændesgårdshaven calendar type definitions changed");
  const water=code=>meanings.get(code)?.match(/water\s*:\s*([^,]{1,45})/u)?.[1];
  const literal=code=>{try{return JSON.parse(water(code));}catch{return undefined;}};
  if(literal("Y")!=="12.00–16.00"||literal("G")!=="11.00–17.00"||water("V")!=="T.closed_until"||
     water("T")!=="T.closed"||water("R")!==undefined||!/(?:^|,)name:T\.closed(?:[.,]|$)/u.test(meanings.get("R")??""))
     throw Error("Brændesgårdshaven calendar water-time mapping changed");
  return pairs.map(p=>p[2]);
}
export function braendesgaardProgramme(source){
  const exceptions=[];
  for(let i=0;i<calendar.length;i++)for(const [j,code] of [...calendar[i]].entries()){
    const date=iso(i+5,j+1);
    if(date<"2027-06-05"||date>through)continue;
    const interval=code==="Y"?[{start:720,end:960}]:code==="G"?[{start:660,end:1020}]:[];
    if(!["Y","G","R"].includes(code))throw Error("Unexpected water season code");
    // Compact adjacent days with the same published interval.
    const last=exceptions.at(-1);
    if(last&&same(last.intervals,interval)&&Date.parse(date+"T00:00:00Z")===Date.parse(last.to+"T00:00:00Z")+86400000)last.to=date;
    else exceptions.push({from:date,to:date,kind:"swim",label,intervals:interval});
  }
  return {hours:[{kind:"swim",label,validFrom:"2027-06-05",validTo:through,week:Array(7).fill(null),source,
    notes:["Annonceret 2027-program for selve vandlandet, ikke parkens åbningstider.",
      "Børnevandland har kun åbent i højsæsonen 28. juni–8. august.",
      "Ved torden, regn og andre driftsmæssige forhold kan vandland være lukket. Bekræft driftsstatus inden besøg."]}],
    exceptions,closure:structuredClone(closure)};
}
export function danishBraendesgaardSeasonRoute(f,now){
 if(f.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
 const matches=(facility,s)=>{
   const old=s.sources?.hours;
   if(facility.id!==id||facility.sections.length!==1||facility.sections[0]!==s||s.id!==id||
      s.website!==braendesgaardUrl||!matchesNordicReviewPin(facility,s,pin)||s.outdoorStatusRequired!==true||
      s.holidays.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours)return false;
   if(same(old,{url:braendesgaardUrl,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.closure)return true;
   if(old?.url!==braendesgaardUrl||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
   const p=braendesgaardProgramme(old);
   return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.closure,p.closure);
 };
 return {id,url:braendesgaardUrl,through,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==braendesgaardUrl||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt)))
      throw Error("Brændesgårdshaven prior programme identity changed");
   const html=await fetchNordicSource(braendesgaardUrl,{fetchImpl});
   const asset=braendesgaardCalendarAsset(html);
   braendesgaardCalendarCodes(await fetchNordicSource(asset,{fetchImpl}));
   return {...braendesgaardProgramme(source),identity:{name:pin[0],address:pin[4]}};
 }};
}
