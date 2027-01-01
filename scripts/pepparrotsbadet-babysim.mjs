import { load } from "cheerio";
import { pepparrotsRehabUrl } from "./pepparrotsbadet-rehab-se.mjs";

const canonical = "https://pepparrotsbadet.enkoping.se/underwebbar/pepparrotsbadet/bad-och-event/bassanger/rehabbassangen.html";
const resource = "Pepparrotsbadet / Rehabbassäng";
const programme = "Allmänhetens simning";
const baby = "Babysim (0-3 år)";
const normalize = value => value.normalize("NFC").replace(/\s+/gu," ").trim();
const day = value => typeof value==="string"&&/^\d{4}-\d{2}-\d{2}$/u.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const time = value => typeof value==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(value);
const signature = (date,from,to,activity,audience) => JSON.stringify([date,from,to,activity,audience]);

// Sitevision publishes the whole calendar month as inert initial state and
// renders only the first ten rows. Validate the public data and the visible
// exact-venue rows together; a missing/partial widget is not an authoritative
// statement that a previously dated baby-swim session has disappeared.
export function pepparrotsBabysimEnd(html, url, today) {
  if(url!==pepparrotsRehabUrl||!day(today))throw Error("Wrong Pepparrotsbadet babysim source");
  const $=load(html);
  if($("head > title").length!==1||normalize($("head > title").text())!=="Rehabbassängen – Pepparrotsbadet – Enköpings kommun"||
     $('head link[rel="canonical"]').length!==1||
     ![canonical,pepparrotsRehabUrl].includes($('head link[rel="canonical"]').attr("href"))||
     $("meta[http-equiv]").toArray().some(n=>n.attribs["http-equiv"].trim().toLowerCase()==="refresh")) {
    throw Error("Wrong Pepparrotsbadet rehab page identity");
  }
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").filter((_,e)=>e.name!=="script").remove();
  $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style"))).remove();
  const heading=$("main h1").filter((_,e)=>normalize($(e).text())==="Rehabbassängen");
  const scope=$("main h2,main h3").filter((_,e)=>/^(?:Tider för träning och motion|Öppettider för allmänheten)$/u.test(normalize($(e).text())));
  if(heading.length!==1||scope.length!==1)throw Error("Missing named Pepparrotsbadet rehab programme");
  const states=$("script").toArray().map(e=>$(e).text()).filter(s=>s.includes("AppRegistry.registerInitialState('12.3692a09b19cfa6511fde5f3'"));
  if(states.length!==1||states[0].length>500_000)throw Error("Missing exact rehab calendar initial state");
  const match=/^\s*AppRegistry\.registerInitialState\('12\.3692a09b19cfa6511fde5f3',\s*(\{[\s\S]+\})\);?\s*$/u.exec(states[0]);
  if(!match)throw Error("Unrecognized calendar state serialization");
  const {start,end,data}=JSON.parse(match[1]);
  if(!day(start)||!day(end)||end<start||today<start||today>end||
     !Array.isArray(data)||data.length<1||data.length>500||
     Date.parse(end)-Date.parse(start)>35*24*60*60_000)throw Error("Incomplete current rehab calendar");
  const known=new Set(),dates=[];
  for(const row of data){
    if(row?.Resurs!==resource||typeof row.Aktivitet!=="string"||!row.Aktivitet.trim()||
       row.Verksamhet!==null&&typeof row.Verksamhet!=="string"||
       !day(row.startDate)||row.endDate!==row.startDate||row.startDate<start||row.startDate>end||
       !time(row.startTime)||!time(row.endTime)||row.endTime<=row.startTime)throw Error("Invalid exact rehab calendar entry");
    const key=signature(row.startDate,row.startTime,row.endTime,row.Aktivitet, row.Verksamhet??"");
    if(known.has(key))throw Error("Duplicate rehab calendar entry");
    known.add(key);
    if(row.startDate>=today&&row.Aktivitet===programme&&row.Verksamhet===baby)dates.push(row.startDate);
  }
  $("script").remove();
  const cards=$("main li > article").filter((_,e)=>normalize($(e).children("div").last().text())===resource);
  if(!cards.length||cards.length>known.size)throw Error("Incomplete visible rehab calendar");
  const visible=new Set();
  for(const node of cards.toArray()){
    const card=$(node),times=card.children("div").first().find("time");
    const values=times.toArray().map(e=>normalize($(e).text()));
    if(times.length!==3||!values.every((v,i)=>v===times.eq(i).attr("datetime")))throw Error("Wrong visible rehab date or time");
    const [date,from,to]=values;
    const activity=normalize(card.find("h3").text()),audience=normalize(card.find("p.activity").text());
    const key=signature(date,from,to,activity,audience);
    if(!known.has(key)||visible.has(key))throw Error("Visible and complete rehab calendars disagree");
    visible.add(key);
  }
  return dates.sort().at(-1)??null;
}
