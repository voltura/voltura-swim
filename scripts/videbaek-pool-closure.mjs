import { load } from "cheerio";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="dk-kraftvaerket-videbaek-svoemmehal";
const website="https://kraftvaerket-videbaek.dk/traen-bevaeg-dig/svoemmehal/";
const base="https://kraftvaerket-videbaek.dk/praktisk-info/aabningstider/";
const pin=["Kraftværket Videbæk Svømmehal","Kraftværket Videbæk","760","Kraftværket Videbæk Svømmehal","Vestervang 28, 6920 Videbæk","indoor",false];
const from="2026-12-31",through="2027-01-29";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const plain=value=>value.replace(/\s+/gu," ").trim();
const closureText="Svømmehallen er lukket 31. december 2026 – 29. januar 2027. Åbningsdato derefter er ikke oplyst.";
// The canonical page serves a cached 15 December week without a query.
// A stable per-day cache key gives the current operator-generated page;
// the embedded exact date must still agree with the collector date.
const urlFor=day=>base+"?swim-check="+day.replace(/-/gu,"");
const venueId=base+"#opening-facility-401";
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],s,del,strike,template';
const obscured=($,node)=>$(node).closest(hidden).length||$(node).parents().addBack().filter("[style]").toArray().some(e=>
  /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")));
function namedItem(lists,name) {
  const match=lists.filter(x=>x["@type"]==="ItemList"&&x.name===name);
  if(match.length!==1||!Array.isArray(match[0].itemListElement)||match[0].numberOfItems!==match[0].itemListElement.length)
    throw Error("Videbæk structured opening list changed");
  const items=match[0].itemListElement.map(x=>x.item).filter(x=>x?.["@id"]===venueId||x?.name==="Svømmehal");
  if(items.length!==1||items[0]["@id"]!==venueId||items[0]["@type"]!=="Place"||items[0].name!=="Svømmehal")
    throw Error("Videbæk structured swimming identity changed");
  return items[0];
}
export function parseVidebaekClosure(html,source,venue) {
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||day<from||day>through||source.url!==urlFor(day))throw Error("Wrong Videbæk closure edition");
  const $=load(html);
  if($("head > title").length!==1||plain($("head > title").text())!=="Åbningstider i Kraftværket Videbæk | Svømmehal & Fitness"||
      $("main h1").length!==1||plain($("main h1").text())!=="Åbningstider i Kraftværket Videbæk"||
      $('link[rel="canonical"]').attr("href")!==base||$('meta[property="og:url"]').attr("content")!==base)
    throw Error("Videbæk opening page identity changed");
  const lists=$('script[type="application/ld+json"]').toArray().map(e=>JSON.parse($(e).text()));
  const today=namedItem(lists,"Åbningstider i dag"), upcoming=namedItem(lists,"Åbningstider for faciliteter");
  const current=today.openingHoursSpecification;
  const future=upcoming.specialOpeningHoursSpecification;
  if(!Array.isArray(current)||current.length!==1||current[0].validFrom!==day||current[0].validThrough!==day||
      current[0].opens!==undefined||current[0].closes!==undefined||!Array.isArray(future)||future.length!==1||
      future[0].validFrom!==from||future[0].validThrough!==through||future[0].opens!=="00:00"||future[0].closes!=="00:00")
    throw Error("Videbæk structured closure or current date changed");
  const panel=$("main [data-facility-panel='401'][role=tabpanel]");
  const panelId=panel.attr("id");
  const tab=$("main [data-facility='401'][role=tab]").filter((_,e)=>$(e).attr("aria-controls")===panelId);
  const title=panel.children("h3");
  const card=$("main .jvr-opening-now__card").filter((_,e)=>$(e).attr("id")?.endsWith("-facility-401"));
  if(panel.length!==1||obscured($,panel[0])||tab.length!==1||obscured($,tab[0])||plain(tab.text())!=="Svømmehal"||
      title.length!==1||title.attr("id")!==panel.attr("aria-labelledby")||plain(title.text())!=="Svømmehal"||
      card.length!==1||obscured($,card[0])||plain(card.find(".jvr-opening-now__facility").text())!=="Svømmehal"||
      plain(card.find(".jvr-opening-now__today-line").text())!=="I dag: Lukket"||
      today.url!==base+"#"+card.attr("id")||upcoming.url!==base+"#"+panelId)throw Error("Videbæk visible swimming identity or closure changed");
  const todayRow=panel.find(".jvr-opening-hours__row.is-today");
  if(todayRow.length!==1||obscured($,todayRow[0])||plain(todayRow.find(".jvr-opening-hours__time--closed").text())!=="Lukket")
    throw Error("Videbæk current swimming day not visibly closed");
  const closure=panel.find(".jvr-opening-hours__future .jvr-opening-hours__row");
  const dates=closure.find("time");
  const value=closure.find(".jvr-opening-hours__time--closed");
  if(closure.length!==1||obscured($,closure[0])||dates.length!==2||
      dates.toArray().some((e,i)=>obscured($,e)||$(e).attr("datetime")!==[from,through][i])||
      value.length!==1||obscured($,value[0])||plain(value.text())!=="Lukket")
    throw Error("Videbæk visible closure range changed");
  return {hours:[],exceptions:[],closure:{from,to:through,url:source.url,text:closureText}};
}
export function videbaekClosureRoute(facility,now) {
  const day=local.format(now);
  if(facility.id!==id||day<from||day>through)return;
  return {id,url:urlFor(day),parse:parseVidebaekClosure,through,
    matches(f,s){
      if(f.id!==id||s.id!==id||f.sections.length!==1||s.website!==website||s.reservationOnly||s.memberSwimming||
        s.nonPublicAccess||!matchesNordicReviewPin(f,s,pin)||s.hours.length||s.exceptions.length||
        s.sources.hours.url!==website||s.sources.hours.checkedAt)return false;
      if(!s.closure)return !s.sources.status;
      const previous=s.sources.status;
      if(!previous||!previous.checkedAt||Date.parse(previous.checkedAt)>+now)return false;
      const previousDay=local.format(new Date(previous.checkedAt));
      return previous.url===urlFor(previousDay)&&s.closure.url===previous.url&&s.closure.from===from&&
        s.closure.to===through&&s.closure.text===closureText;
    }};
}
