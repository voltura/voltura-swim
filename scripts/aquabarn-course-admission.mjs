import { load } from "cheerio";

const owner="https://aquabarn.se/babysim/";
const level="https://boka.aquabarn.se/bokning/nivaer/1";
const category="https://boka.aquabarn.se/bokning/kurstyper/4";
const title="Krabban - Babysim Steg 1";
const months=["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"];
const clean=v=>v.replace(/\s+/gu," ").trim();
function visible($,n){return !$(n).closest("[hidden],[aria-hidden=true],template,script,style,s,del").length;}
function linked($,url){return $("a[href]").toArray().some(n=>visible($,n)&&$(n).attr("href")===url);}
function localDay(year,month,date){
  const n=months.indexOf(month)+1;
  if(!n)return null;
  const s=year+"-"+String(n).padStart(2,"0")+"-"+String(date).padStart(2,"0");
  if(!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s)return null;
  return s;
}
export async function collectAquaBarnCourseAdmission(rule,fetchOfficial,today){
  const spec=rule.aquaBarnPool;
  if(rule.url!==category||typeof spec?.name!=="string"||typeof spec.address!=="string")throw Error("Invalid Aqua Barn source");
  const ownerPage=load(await fetchOfficial(owner));
  const ownerHeading=ownerPage("h2").filter((_,n)=>visible(ownerPage,n)&&clean(ownerPage(n).text())==="Krabban – Steg 1");
  if(ownerPage("link[rel=canonical]").attr("href")!==owner||ownerHeading.length!==1||
     !clean(ownerHeading.parent().parent().parent().text()).includes("För barn från cirka 3 månader upp till 1 år.")||
     !linked(ownerPage,level))throw Error("Aqua Barn course age or current booking link missing");
  const levelPage=load(await fetchOfficial(level));
  if(clean(levelPage("h1").first().text())!=="Välj kurstyp"||!linked(levelPage,category))throw Error("Aqua Barn booking category not advertised");
  const $=load(await fetchOfficial(category));
  const heading=$("h1").filter((_,n)=>visible($,n)&&clean($(n).text())==="Välj bassäng");
  if(heading.length!==1||clean(heading.parent().text())!=="Välj bassäng "+title)throw Error("Unexpected Aqua Barn course category");
  const venue=$("h3").filter((_,n)=>visible($,n)&&clean($(n).text())===spec.name);
  if(venue.length!==1||clean(venue.parent().children("p").text())!==spec.address)throw Error("Aqua Barn exact pool identity not verified");
  const lists=venue.parent().parent().children("ul");
  if(lists.length!==1)throw Error("Missing Aqua Barn pool listing");
  const rows=lists.children("li").filter((_,n)=>visible($,n));
  if(!rows.length||rows.length>100)throw Error("Unexpected Aqua Barn course count");
  const offers=new Set();
  for(const n of rows.toArray()){
    const card=$(n);
    const datePattern=/^(\d{1,2}) (?:(\p{L}+)\s*)?–\s*(\d{1,2}) (\p{L}+) (20\d\d)$/u;
    const dates=card.find("div").toArray().filter(node=>visible($,node)&&!$(node).children().length)
      .map(node=>clean($(node).text())).map(text=>text.match(datePattern)).filter(Boolean);
    const labels=card.find("dt").toArray().filter(node=>visible($,node)&&clean($(node).text())==="Antal lektioner");
    const seats=card.find("dt").toArray().filter(node=>visible($,node)&&clean($(node).text())==="Platser kvar");
    const price=card.find('span[title="Pris"]').filter((_,node)=>visible($,node));
    if(dates.length!==1||labels.length!==1||seats.length!==1||price.length!==1)throw Error("Incomplete Aqua Barn course card");
    const [,d1,m1,d2,m2,year]=dates[0];
    const start=localDay(year,m1??m2,d1),end=localDay(year,m2,d2);
    const count=clean($(labels[0]).next("dd").text()),seat=clean($(seats[0]).next("dd").text());
    const amount=clean(price.text());
    if(!start||!end||start>end||!/^\d{1,2}$/u.test(count)||Number(count)<1||Number(count)>30||
       !/^[1-9]\d{0,2}(?: \d{3})* kr$/u.test(amount)||!/(?:^\d+ kvar$|^Väntelista$)/u.test(seat))
       throw Error("Unexpected Aqua Barn course date or fee");
    if(start<today||seat==="Väntelista"||seat.startsWith("0 "))continue;
    offers.add(start+" – "+end+" – "+count+" lektioner – "+amount+" per kurs");
  }
  return {prices:[...offers].sort().map(v=>title+" – "+v),terms:offers.size?
    ["För barn från cirka 3 månader upp till 1 år. Förbokad kurs hos Aqua Barn, inte ordinarie badentré. Se bokningen för exakt tid och aktuell platsstatus."]:[]};
}
