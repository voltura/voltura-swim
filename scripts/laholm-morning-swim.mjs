import { normal } from "./stockholm.mjs";

const url="https://laholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall";
const firstDate="2027-01-19";
const expected=[
  "Morgoncafé har juluppehåll nu och startar igen vecka 3. Tisdagar klockan 7-8 har vi morgoncafé hos oss på Folkhälsocentrum.",
  "Alla är välkomna hit för att umgås och fika. Vi bjuder på kaffe och en macka. Vill du passa på att motionera eller relaxa när du är här så har vi morgonsim klockan 6-8. Då är både bassänger, bastur och friskvårdsgym öppna.",
  "Varmt välkommen!",
];
// This is the explicitly announced first Tuesday of the 2027 restart.
// The general pool timetable is still the expired 2026 edition. Do not
// assert other weekdays or a season-end date for the recurring café.
export function laholmMorningSwim($,source,today) {
  if(source.url!==url||today<"2027-01-01"||today>firstDate)return undefined;
  const title=$("main h2#h-Morgoncafe");
  const spring=$("main h2#h-Bokningarvarverksamheter");
  const canon=$("head link[rel=canonical]");
  if(canon.length!==1||new URL(canon.attr("href")??"",url).href!==url||
    normal($("main h1").text())!=="Simhall"||
    title.length!==1||normal(title.text())!=="Morgoncafé"||title.closest("[hidden],[aria-hidden=true i],[inert]").length||
    !title.parent().is(".sv-text-portlet-content")||spring.length!==1||
    normal(spring.next("p").text())!=="Verksamheter våren 2027")return undefined;
  const para=title.parent().children("p").filter((_,e)=>normal($(e).text()));
  const actual=para.toArray().map(e=>{
    const p=$(e).clone();p.find("br").replaceWith(" ");return normal(p.text());
  });
  if(para.toArray().some(e=>$(e).closest("[hidden],[aria-hidden=true i],[inert]").length)||
    actual.join("|")!==expected.join("|"))return undefined;
  return {label:"Morgonsim vid morgoncafé – annonserad start",kind:"swim",poolKind:"lap",
    validFrom:firstDate,validTo:firstDate,week:[null,[{start:360,end:480,note:"Morgonsim (motionssim)"}],null,null,null,null,null],
    source,notes:["Morgoncafé återstartar vecka 3: tisdagar 07.00–08.00, morgonsim 06.00–08.00. Första tillfället 19 januari 2027. Ordinarie våröppettider och återstående tillfällen är inte bekräftade här."]};
}
