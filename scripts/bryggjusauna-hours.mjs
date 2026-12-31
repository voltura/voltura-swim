import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const slug = "bryggjusauna", id = "is-" + slug;
export const bryggjusaunaUrl = "https://www.bryggjusauna.is/";
const bookingUrl = "https://bookings.brafasystems.com/t/bryggjusauna-isafirdi";
const prior = "2026-12-31T10:45:37.575Z";
const pin = ["Bryggjusauna","Bryggjusauna","4200","Bryggjusauna","Kristjánsgata 23, 400 Ísafjörður","mixed",true];
const date = value => new Date(value).toISOString().slice(0,10);
const week = () => Array.from({length:7},()=>[{start:600,end:1320}]);
const note = "10–22 er opnunartími aðstöðunnar; bókun og lausir einstakir tímar eru ekki staðfestir.";
const programme = (source, initial=false) => ({
  label:"Opnunartími saunu – bókaður tími",kind:"swim",week:week(),
  validFrom:date(source.checkedAt),
  validTo:initial ? "2027-01-31" : date(Date.parse(source.checkedAt)+31*86400000),
  source,notes:initial ? [] : [note],facilityOnly:true,
});
const text = item => item.text().replace(/\s+/gu," ").trim();
const forbidden = "[hidden],[inert],[aria-hidden=true i],s,del,strike,template,noscript";
function visible($,item) {
  return item.length===1 && isVisibleIcelandEvidence($,item[0]) &&
    !item.closest(forbidden).length && !item.find(forbidden).length &&
    item.find("*").toArray().every(node=>isVisibleIcelandEvidence($,node));
}
function timetable($,name,labels) {
  const title=$("footer h4").filter((_,e)=>text($(e))===name);
  if (!visible($,title)) throw Error("Missing unique Bryggjusauna timetable heading");
  const block=title.parent(), rows=block.children("p");
  if (block.children().length!==3 || rows.length!==2 ||
      !rows.toArray().every((e,i)=>visible($,$(e)) && $(e).children("br").length===1 &&
        text($(e))===labels[i]+"10:00 – 22:00")) throw Error("Changed Bryggjusauna opening hours");
}
export function parseBryggjusaunaHours(html,source,key) {
  if(key!==slug || source.url!==bryggjusaunaUrl || Date.parse(source.checkedAt)<Date.parse(prior) ||
    !Number.isFinite(Date.parse(source.checkedAt))) throw Error("Wrong Bryggjusauna timetable destination");
  const $=load(assertVisibleIcelandHoursDocument(html));
  const canonical=$("link[rel=canonical]");
  const heading=$("main h1");
  const access=$("main p").filter((_,e)=>text($(e)).includes("Við bókun færð þú aðgangskóða sem veitir aðgang að saununni á bókuðum tíma."));
  const address=$("footer p").filter((_,e)=>text($(e)).includes("Kristjánsgata 23400 Ísafjörður"));
  const booking=$("main a[href]").filter((_,e)=>$(e).attr("href")===bookingUrl && text($(e))==="BÓKA");
  if(canonical.length!==1 || canonical.attr("href")!=="https://www.bryggjusauna.is" ||
    $("head > title").text().trim()!=="Bryggjusauna - Ísafjörður" ||
    !visible($,heading) || text(heading)!=="BRYGGJUSAUNA" ||
    !visible($,access) || !text(access).includes("Hægt að bóka stakt sæti í opnum tíma eða einkasaunu") ||
    !visible($,address) || !visible($,booking)) throw Error("Changed Bryggjusauna venue or reservation terms");
  timetable($,"Opnunartími",["Virkir dagar","Helgar"]);
  timetable($,"Opening Hours",["Weekdays","Weekends"]);
  return {hours:[programme(source)],exceptions:[]};
}
export function bryggjusaunaForRefresh() {
  return {slug,url:bryggjusaunaUrl,parse:parseBryggjusaunaHours,
    destination:(f,s)=>f.id===id && s.id===id && f.sections.length===1 &&
      s.website===bryggjusaunaUrl && !f.upcoming && matchesNordicReviewPin(f,s,pin) &&
      s.nonPublicAccess==="bookingRequired" && same(s.location,[66.07055555555556,-23.125]) &&
      !s.pools.length && s.booking?.length===1 && s.booking[0].url===bookingUrl,
    owns(s,source) {
      const old=s.sources?.hours;
      return !s.closure && !s.memberSwimming && s.reservationOnly===true && s.nonPublicAccess==="bookingRequired" &&
        !s.holidays?.length && !s.notices?.length && !s.exceptions?.length &&
        !s.sources?.hoursSupplement && !s.sources?.specialHours &&
        old?.url===bryggjusaunaUrl && Number.isFinite(Date.parse(old.checkedAt)) &&
        Date.parse(old.checkedAt)>=Date.parse(prior) && Date.parse(old.checkedAt)<=Date.parse(source.checkedAt) &&
        same(s.hours,[programme(old,old.checkedAt===prior)]);
    },
  };
}
