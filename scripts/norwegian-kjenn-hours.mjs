import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="no-kjenn-folkebad";
const website="https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/";
const url=website+"nar-har-vi-apent-og-hva-koster-det/";
const from="2026-12-23", through="2027-01-31";
const destination=["Kjenn folkebad","Lørenskog kommune","3222","Kjenn folkebad","Hasselveien 4, 1470 Lørenskog","indoor",true];
const holidayText="Kjenn folkebad er stengt fra 23. til 28. desember. Vi har voksenbad 29. og 30. desember med normale åpningstider, og åpner som vanlig fra lørdag 2. januar.";
const reviewedHolidaySource={url,checkedAt:"2026-12-31T00:31:07Z"};
const plain=value=>value.replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template';
const obscured=($,node)=>$(node).closest(hidden).length||$(node).parents().addBack().filter("[style]").toArray().some(e=>
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style")));
const panels=[
  ["Åpningstider for foreldre og barn/ungdom","Foreldre og barn/ungdom",[
    ["Torsdag","Pulje 1: kl. 16.30 - 18.00 Pulje 2: kl. 18.00 - 19.30"],["Fredag","16.00 - 17.30"],["Lørdag","11.00 - 14.00"],["Søndag","11.00 - 14.00"]]],
  ["Åpningstider for voksensvømming","Voksensvømming",[
    ["Tirsdag","16.00 - 21.00"],["Onsdag","16.30 - 21.00"],["Torsdag","19.30 - 21.00"],["Fredag","17.30 - 19.30"],["Lørdag","14.00 - 16.00"],["Søndag","14.00 - 16.00"]]],
  ["Åpningstider morgenbad, åpent for alle","Morgenbad, åpent for alle",[["Fredag","Kl. 06.00 - 08.00"]]],
  ["Åpningstider for pensjonistsvømming","Pensjonistsvømming",[["Onsdag","Kl. 15.00 - 16.30"]]],
];

function programme(source) {
  // All visitors must book individually. These are programme windows,
  // not live booking inventory. Only Thursday has explicit fixed puljer.
  const slot=(start,end,note)=>({start,end,restricted:true,publicBookable:true,note});
  const parents=(s,e)=>slot(s,e,"Foreldre og barn/ungdom – bestill tid");
  const adults=(s,e)=>slot(s,e,"Voksensvømming – bestill tid");
  const morning=(s,e)=>slot(s,e,"Morgenbad, åpent for alle – bestill tid");
  const seniors=(s,e)=>slot(s,e,"Pensjonistsvømming – bestill tid");
  const group=(label,week)=>({kind:"swim",label,week,validFrom:from,validTo:through,
    source,facilityOnly:true,notes:[]});
  const hours=[
    group("Foreldre og barn/ungdom",[[],[],[],[],[parents(960,1050)],[parents(660,840)],[parents(660,840)]]),
    group("Foreldre og barn/ungdom – torsdagspuljer",[[],[],[],[slot(990,1080,"Pulje 1 – foreldre og barn/ungdom"),slot(1080,1170,"Pulje 2 – foreldre og barn/ungdom")],[],[],[]]),
    group("Voksensvømming",[[],[adults(960,1260)],[adults(990,1260)],[adults(1170,1260)],[adults(1050,1170)],[adults(840,960)],[adults(840,960)]]),
    group("Morgenbad, åpent for alle",[[],[],[],[],[morning(360,480)],[],[]]),
    group("Pensjonistsvømming",[[],[],[seniors(900,990)],[],[],[],[]]),
  ];
  const exceptions=[{from:"2026-12-23",to:"2026-12-28",kind:"swim",intervals:[],source:reviewedHolidaySource}];
  for(const [date,slots] of [["2026-12-29",[adults(960,1260)]],["2026-12-30",[adults(990,1260)]]]) {
    // The operator announces adult swimming only on these two dates.
    for(const g of hours)exceptions.push({from:date,to:date,kind:"swim",label:g.label,
      intervals:g.label==="Voksensvømming"?slots:[],source:reviewedHolidaySource});
  }
  // The notice names the normal resumption on Jan 2, but does not state
  // explicit Dec 31 / Jan 1 opening hours. Do not invent closures.
  for(const date of ["2026-12-31","2027-01-01"])exceptions.push({from:date,to:date,kind:"swim",unconfirmed:true,source:reviewedHolidaySource});
  return {hours,exceptions};
}
export function parseKjennPool(html,source,venue) {
  const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||local<"2026-12-30"||local>through)throw Error("Wrong Kjenn venue or edition");
  const proof=reviewedArticleFingerprint(html,url);
  if(proof.title!=="Kjenn folkebad - Lørenskog kommune"||proof.digest!=="febfa3ee8e87882a4f5d190c75bcf60ee589fff57177c531eba284bdb7e99e49")
    throw Error("Kjenn public article changed");
  const $=load(html);
  const notices=$(".area-message__title").filter((_,e)=>!obscured($,e));
  if(notices.length>1||notices.length===1&&(plain(notices.text())!=="Åpningstider i jula"||
      plain(notices.next(".area-message__content").text())!==holidayText||obscured($,notices.next(".area-message__content")[0]))||
      !notices.length&&local<="2027-01-01")throw Error("Kjenn holiday notice missing or changed");
  const article=$("article.artikkel");
  const booking=article.find('a[href="https://kjennfolkebad.no/"]');
  if(article.length!==1||booking.length!==1||obscured($,booking[0])||
     plain(booking.parent().text())!=="Alle som ønsker å svømme på Kjenn folkebad, må booke tid på Kjenn folkebads bookingside.")
    throw Error("Kjenn booking proof changed");
  for(const [controlLabel,caption,expected] of panels) {
    const control=article.find(".faqWrapper.js-faq > .faq > .divFaqSporsmal button.js-toggle-faq-button").filter((_,e)=>plain($(e).text())===controlLabel);
    const target=control.attr("aria-controls"), panel=control.closest(".faq").children(".divFaqSvar");
    if(control.length!==1||obscured($,control[0])||!target||panel.length!==1||panel.attr("id")!==target)
      throw Error("Kjenn audience panel changed: "+caption);
    // This exact public accordion is collapsed before interaction. Only
    // remove its own aria-hidden; hidden rows or disabled controls reject.
    panel.removeAttr("aria-hidden");
    const table=panel.find("table");
    if(table.length!==1||plain(table.find("caption").text())!==caption||obscured($,table[0]))
      throw Error("Kjenn table changed: "+caption);
    const rows=table.find("tr").toArray().map(row=>{
      if(obscured($,row))throw Error("Hidden Kjenn timetable row");
      return $(row).children("th,td").toArray().map(cell=>{
        if(obscured($,cell)||$(cell).find("*").toArray().some(node=>obscured($,node)))throw Error("Hidden Kjenn timetable cell");
        return plain($(cell).text());
      });
    });
    if(!isDeepStrictEqual(rows,[["Dag","Klokkeslett"],...expected]))throw Error("Kjenn programme changed: "+caption);
  }
  return programme(source);
}
export const kjennPool={
  id,url:key=>key===id?url:undefined,parse:parseKjennPool,through,
  applyAccess(section){section.nonPublicAccess="bookingRequired";},
  matches(facility,section){
    if(facility.id!==id||section.id!==id||facility.sections.length!==1||section.website!==website||section.closure||
        !matchesNordicReviewPin(facility,section,destination)||section.nonPublicAccess&&section.nonPublicAccess!=="bookingRequired")return false;
    const source=section.sources.hours;
    if(!section.hours.length&&!section.exceptions.length)return source.url===website&&!source.checkedAt;
    if(source.url!==url||!source.checkedAt||section.nonPublicAccess!=="bookingRequired")return false;
    const previous=programme(source);
    return isDeepStrictEqual(section.hours,previous.hours)&&isDeepStrictEqual(section.exceptions,previous.exceptions);
  }
};
