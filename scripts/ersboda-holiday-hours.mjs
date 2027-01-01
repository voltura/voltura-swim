import {load} from "cheerio";
import {ersbodabadetHoursUrl} from "./ersbodabadet.mjs";
const schoolUrl="https://www.umea.se/forskolaskolaochutbildning/grundskola/lasarstiderochlov.4.27a2de8b172da059ace1ee0.html";
const start="2027-01-11";
const current=today=>today>="2027-01-01"&&today<="2027-01-31";
const normal=text=>text.replace(/\s+/gu," ").trim();
const visible=html=>{const $=load(html);$("script,style,noscript,template,nav,header,footer,[hidden],[aria-hidden=true],[inert],[style*='display:none'],[style*='display: none']").remove();return $;};
function bookingRows(html){
 const $=visible(html);
 const owner=$("h2").filter((_,el)=>normal($(el).text())==="Välkommen till Ersbodabadet, Umeå simsällskap.");
 if(owner.length!==1||normal($("title").first().text())!=="Boka tid hos Ersbodabadet")return [];
 return owner.parent().children("p").toArray().map(el=>normal($(el).text())).filter(Boolean);
}
const ordinaryStart=rows=>rows.filter(r=>r.toLowerCase()==="v 53 och v 1").length===1
 && rows.filter(r=>r==="V2 ordinarie tider se:").length===1
 && rows.findIndex(r=>r.toLowerCase()==="v 53 och v 1")<rows.indexOf("V2 ordinarie tider se:");
function proveSchoolEdition(html){
 const $=visible(html),owner=$("h2").filter((_,el)=>normal($(el).text())==="Grundskola 2026/2027");
 if($("link[rel=canonical]").attr("href")!==schoolUrl||normal($("h1").first().text())!=="Läsårstider och lov"||owner.length!==1)
   throw Error("Ersbodabadet holiday calendar identity");
 const block=owner.parent(),spring=block.children("h3").filter((_,el)=>normal($(el).text())==="Vårterminen 2027");
 if(spring.length!==1||normal(spring.next("p").text()).split("Lärare:")[0].trim()!=="Elever: 2027-01-11–2027-06-09"
    ||block.children("p").filter((_,el)=>normal($(el).text())==="Jullov: 2026-12-21–2027-01-08").length!==1)
   throw Error("Ersbodabadet holiday calendar edition");
 // 2026 has ISO week 53; January 3 is its Sunday, January 4 starts
 // week 1 of 2027, and January 11 starts week 2. Guard the exact edition.
 const jan4=Date.parse("2027-01-04"),prev4=Date.parse("2026-01-04");
 const prevMonday=prev4-((new Date(prev4).getUTCDay()+6)%7)*86400000;
 if(new Date(jan4).getUTCDay()!==1||(jan4-prevMonday)/604800000!==53||new Date(start).getUTCDay()!==1)
   throw Error("Ersbodabadet holiday ISO weeks");
}
export function parseErsbodaHoliday(booking,school,today){
 if(!current(today))throw Error("Ersbodabadet holiday edition expired");
 const rows=bookingRows(booking);
 if(!ordinaryStart(rows))throw Error("Ersbodabadet holiday programme heading");
 const from=rows.findIndex(r=>r.toLowerCase()==="v 53 och v 1"),to=rows.indexOf("V2 ordinarie tider se:");
 const local=rows.slice(from+1,to);
 const exact=[
  "3-6/1 Allmänbad 110 cm djupt 10-11:30",
  "7/1 Babybad (upp till 5 år) 10-11,11-12",
  "8/1 Motionssim 11:30-12:45 (OBS ny tid)",
 ];
 if(local.filter(r=>/^\d{1,2}(?:-\d{1,2})?\/1 /u.test(r)).length!==exact.length
    ||exact.some(row=>local.filter(r=>r===row).length!==1))
   throw Error("Ersbodabadet holiday programme dates or times changed");
 proveSchoolEdition(school);
 return [
   {from:"2027-01-03",to:"2027-01-06",kind:"swim",label:"Allmänbad",intervals:[{start:600,end:690}]},
   {from:"2027-01-07",to:"2027-01-07",kind:"swim",label:"Babybad",intervals:[{start:600,end:660,restricted:true},{start:660,end:720,restricted:true}]},
   {from:"2027-01-08",to:"2027-01-08",kind:"swim",label:"Motionssim",intervals:[{start:690,end:765}]},
 ];
}
export async function refreshErsbodaHolidayHours(section,booking,fetchOfficial,trySource,stamp,today){
 if(section.id!=="ersbodabadet"||section.sources?.hours?.url!==ersbodabadetHoursUrl
   ||section.sources.hours.checkedAt!==stamp||!current(today)||!ordinaryStart(bookingRows(booking)))return section;
 const labels=["Allmänbad","Babybad","Motionssim"];
 const owns=g=>labels.includes(g.label)&&g.kind==="swim"&&g.source?.url===ersbodabadetHoursUrl;
 if(labels.some(label=>section.hours.filter(g=>owns(g)&&g.label===label).length!==1))return section;
 const school=await trySource(schoolUrl,()=>fetchOfficial(schoolUrl));
 const exceptions=school===undefined?undefined:await trySource(ersbodabadetHoursUrl+" (holiday programme)",()=>parseErsbodaHoliday(booking,school,today));
 // The operator does not advertise any regular hours before week 2.
 // With failed corroboration, suppress unsupported weekly hours before
 // that week but publish no positive holiday times or explicit closure.
 const hours=section.hours.map(group=>owns(group)?{...group,validFrom:start}:group);
 if(!exceptions)return {...section,hours};
 return {...section,hours,exceptions:[...section.exceptions,...exceptions],
   sources:{...section.sources,schoolCalendar:{url:schoolUrl,checkedAt:stamp}}};
}
