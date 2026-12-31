import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const mei="https://booksauna.is/", meiLocation="https://booksauna.is/en/location/", laugar="https://laugarspa.is/en/badstofa";
const local=value=>new Date(value).toISOString().slice(0,10);
const holidayDates=["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01"];
const unknown=(dates,kinds)=>dates.flatMap(date=>kinds.map(kind=>({from:date,to:date,kind,unconfirmed:true})));
const records=[
 {slug:"meisauna-akureyri",url:mei,extraUrl:meiLocation,location:[65.68325,-18.08647222222222],nonPublicAccess:"bookingRequired",
  pin:["MeiSauna Akureyri","MeiSauna","6000","MeiSauna Akureyri","Við Menningarhúsið Hof, Akureyri","mixed",true],
  week:Array.from({length:7},()=>[{start:405,end:1320}]),dates:holidayDates.slice(-2)},
 {slug:"laugar-spa",url:laugar,location:[64.145084,-21.879567],
  pin:["Laugar Spa","Laugar Spa","0000","Laugar Spa","Sundlaugavegur 30a, 105 Reykjavík","indoor",true],
  week:[...Array.from({length:5},()=>[{start:360,end:1350}]),...Array.from({length:2},()=>[{start:480,end:1320}])],dates:holidayDates},
];
const text=e=>e.text().replace(/\s+/gu," ").trim();
function visible($,element){return element.length===1 && isVisibleIcelandEvidence($,element[0]) &&
  !element.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template,noscript").length &&
  element.find("*").toArray().every(node=>isVisibleIcelandEvidence($,node));}
function exact($,selector,value){const result=$(selector).filter((_,e)=>text($(e))===value);if(!visible($,result))throw Error("Changed booked spa evidence");return result;}
function document(html,url,title){const $=load(assertVisibleIcelandHoursDocument(html));const canonical=$("link[rel=canonical]");if(canonical.length!==1||canonical.attr("href")!==url||$("head > title").text().trim()!==title)throw Error("Wrong booked spa document");return $;}
function footer($,heading,value){const label=exact($,"footer p",heading),row=exact($,"footer p",value);if(label.parent()[0]!==row.parent()[0]||label.next()[0]!==row[0])throw Error("Changed booked sauna hours block");}
function meiProof(html,extra){const $=document(html,mei,"Booksauna Iceland – MEISAUNA AKUREYRI"),english=document(extra,meiLocation,"Staðsetning – Booksauna Iceland");
  exact($,"p","Slaka á í fljótandi saunum okkar við hliðuna á Menningarhúsinu Hofi á Akureyri");
  exact($,"h2","BÓKAÐU GUFUBAÐ HÉR");
  exact($,"p","Við mælum með að mæta nokkrum mínútum áður en bókaður tími hefst til að hafa nægan tíma til að leggja, skrá sig inn og undirbúa heimsóknina.");
  footer($,"Opnunartími","Alla daga 06:45-22:00");
  exact(english,"p","Nestled beside Hof Cultural Center, MeiSauna offers a unique waterfront setting in the heart of Akureyri. The location provides stunning views across the fjord while remaining easily accessible from the city's main attractions, restaurants, and cultural landmarks.");
  footer(english,"Opening Hours","Everyday 06:45-22:00");
}
function laugarProof(html){const $=document(html,laugar,"The spa | Laugar Spa");
  const row=label=>exact($,"main #hagnytt dt",label).next("dd");
  const hours=row("Opening hours");if(!visible($,hours)||hours.children().length!==2||
    text(hours.children().eq(0))!=="Mon–Fri 06:00–22:30"||text(hours.children().eq(1))!=="Sat–Sun 08:00–22:00")throw Error("Changed Laugar spa hours");
  for(const [label,value] of [["Age","The spa is for guests 18 and over."],["Booking","Book online in advance, up to 90 days ahead."]]){
    const e=row(label);if(!visible($,e)||text(e)!==value)throw Error("Changed Laugar spa visitor policy");}
  exact($,"footer address","Sundlaugavegur 30a105 Reykjavík");
}
function programme(r,source){const dates={validFrom:local(source.checkedAt),validTo:local(Date.parse(source.checkedAt)+31*86400000)};
  return {hours:[{label:"Opnunartími heilsulindar · bókun",kind:"swim",facilityOnly:true,week:r.week,...dates,source,notes:["Birtur opnunartími; bókið fyrirfram. Lausir tímar eru ekki staðfestir."]},
    {label:"Aðgangur háður bókun",kind:"entry",week:Array(7).fill(null),...dates,source,notes:[]}],exceptions:unknown(r.dates,["swim","entry"])};}
export function parseBookedSpaHours(html,source,slug,extra){const r=records.find(r=>r.slug===slug);
  if(!r||source.url!==r.url||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)<Date.parse("2026-12-31"))throw Error("Wrong booked spa source");
  if(r.url===mei)meiProof(html,extra);else laugarProof(html);return programme(r,source);}
export function bookedSpaVenuesForRefresh(){return records.map(r=>({slug:r.slug,url:r.url,...(r.extraUrl?{extraUrl:r.extraUrl}:{}),parse:parseBookedSpaHours,
  destination:(f,s)=>f.id==="is-"+r.slug&&s.id===f.id&&f.sections.length===1&&s.website===r.url&&matchesNordicReviewPin(f,s,r.pin)&&
    !f.upcoming&&same(s.location,r.location)&&s.nonPublicAccess===r.nonPublicAccess&&s.booking?.length===1&&s.booking[0].url===r.url,
  owns(s,source){const old=s.sources?.hours;if(!old||old.url!==r.url||s.closure||s.memberSwimming||!s.reservationOnly||s.holidays?.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours)return false;
    if(r.url===mei&&old.checkedAt==="")return !s.hours.length&&!s.exceptions.length;
    if(!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
    if(r.url===laugar&&old.checkedAt==="2026-12-07T19:25:53.371Z")return same(s.hours,[{kind:"entry",label:"Opnunartími heilsulindar · bókun",week:r.week,validFrom:"2026-12-07",validTo:"2027-01-06",notes:[],source:old}])&&same(s.exceptions,unknown(r.dates,["entry"]));
    const expected=programme(r,old);return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
  }}));}
