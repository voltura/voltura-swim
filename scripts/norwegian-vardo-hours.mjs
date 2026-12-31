import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="no-vardo-svommehall";
const website="https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall";
const url="https://www.vardo.kommune.no/snarveier/apningstider";
const pin=["Vardø svømmehall","Vardø kommune","5634","Vardø svømmehall","Kirkegata 4, 9950 Vardø","indoor",false];
const from="2027-01-04",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const plain=value=>value.replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[aria-hidden=true i],s,del,strike,template';
const obscured=($,node)=>$(node).closest(hidden).length||$(node).parents().addBack().filter("[style]").toArray().some(e=>
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")));
const expected=[
  [["Dag"],["Hva"],["Fra"],["Til"]],
  [["Mandag"],["Offentlig bad"],["16:30"],["20:00"]],
  [["Tirsdag"],["Morgensvømming"],["06:30"],["08:30"]],
  [["Onsdag"],["Helsebad og babytilbud","Offentlig bad"],["09:30","16:30"],["11:00","20:00"]],
  [["Torsdag"],["Offentlig bad"],["16:30"],["20:00"]],
  [["Fredag"],["Morgensvømming","Pensjonist og babytilbud"],["06:30","09:30"],["08:30","11:00"]],
  [["Lørdag"],[""],[""],[""]],
  [["Søndag"],[""],[""],[""]],
];
function programme(source) {
  const group=(kind,label,week,notes=[])=>({kind,label,week,notes,source,validFrom:from,validTo:through,
    ...(kind==="swim"&&{facilityOnly:true})});
  const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
  const morning=[span(390,510,"Morgensvømming")];
  const hours=[
    group("swim","Morgensvømming",[[],morning,[],[],morning,null,null]),
    group("swim","Helsebad og babytilbud",[[],[],[span(570,660,"Helsebad og babytilbud",true)],[],[],null,null]),
    group("swim","Pensjonist og babytilbud",[[],[],[],[],[span(570,660,"Pensjonist og babytilbud",true)],null,null]),
    // Current municipal table says 16:30–20:00; the dated ticket pages
    // still reproduce a labelled 2025 schedule of 16:30–19:30. Do not
    // guess whether this is water-out, building closure or a changed rule.
    group("swim","Offentlig bad",[null,[],null,null,[],null,null],[
      "Kommunen oppgir mandag, onsdag og torsdag kl. 16:30–20:00. Eldre billettinformasjon oppgir 19:30; nøyaktig sluttid i vannet er ikke bekreftet.",
    ]),
    group("entry","Siste innslipp ikke bekreftet",Array(7).fill(null)),
  ];
  // The municipal ordinary programme does not certify the New Year dates.
  return {hours,exceptions:[]};
}
export function parseVardoHours(html,source,venue) {
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||day<"2026-12-31"||day>through)throw Error("Wrong Vardø source edition");
  const x=reviewedArticleFingerprint(html,url);
  if(x.title!=="Åpningstider - VARDØ KOMMUNE"||x.canonical!==url||
      x.digest!=="26bd725218696c6dbde4225f8cf737a1fea5f7acd3c1c093e1e2223ffe979d87")
    throw Error("Vardø current municipal timetable changed");
  const $=load(html);
  const updated=$('time[datetime="2026-08-04T10:32:44+02:00"]').filter((_,e)=>plain($(e).parent().text())==="Sist oppdatert 4. august 2026");
  const heading=$("main h2#h-Svommehallen"),table=heading.next("table");
  if(updated.length!==1||obscured($,updated[0])||heading.length!==1||plain(heading.text())!=="Svømmehallen"||
      obscured($,heading[0])||table.length!==1||obscured($,table[0]))throw Error("Missing Vardø municipal pool table");
  const rows=table.find("tr").toArray().map(row=>$(row).children("td").toArray().map(cell=>{
    if(obscured($,cell)||$(cell).find("*").toArray().some(e=>obscured($,e)))throw Error("Hidden Vardø schedule evidence");
    const parts=$(cell).children("p");
    return parts.length?parts.toArray().map(e=>plain($(e).text())):[plain($(cell).text())];
  }));
  if(!same(rows,expected))throw Error("Vardø named sessions changed");
  return programme(source);
}
export const vardoPool={id,url:key=>key===id?url:undefined,parse:parseVardoHours,through,
  matches(f,s){
    if(f.id!==id||s.id!==id||f.sections.length!==1||s.website!==website||s.closure||s.reservationOnly||s.memberSwimming||
      s.nonPublicAccess||!matchesNordicReviewPin(f,s,pin))return false;
    const source=s.sources.hours;
    if(!s.hours.length&&!s.exceptions.length)return source.url===website&&!source.checkedAt;
    if(source.url!==url||!source.checkedAt)return false;
    const prior=programme(source);
    return same(s.hours,prior.hours)&&same(s.exceptions,prior.exceptions);
  }
};
