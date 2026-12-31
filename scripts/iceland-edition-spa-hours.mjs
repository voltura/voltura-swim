import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const slug="reykjavik-edition-spa",id="is-"+slug;
const website="https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/";
const url="https://www.marriott.com/en-us/hotels/rekeb-the-reykjavik-edition/experiences/";
const pin=["The Spa at The Reykjavík EDITION","The Reykjavík EDITION","0000","The Spa at The Reykjavík EDITION","Austurbakki 2, 101 Reykjavík","indoor",false];
const name="The Spa at The Reykjavik EDITION",from="2026-12-31",through="2027-01-31",reviewed="2026-12-31T17:40:15.765Z";
const norm=s=>s.replace(/\s+/gu," ").trim();
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],s,del,strike";
const invisibleStyle=/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu;
function visibleElements($,set){
  return set.length===1 && !set.closest(hidden).length &&
    [set,...set.parents().toArray().map(n=>$(n)),...set.find("*").toArray().map(n=>$(n))]
      .every(n=>!invisibleStyle.test(n.attr("style")??"")&&!n.is(hidden));
}
function programme(source){
  const dates={validFrom:from,validTo:through};
  return {hours:[
    {label:"Opnunartími heilsulindar · bókun",kind:"swim",facilityOnly:true,week:Array.from({length:7},()=>[{start:600,end:1200}]),...dates,source,
      notes:["Birtur opnunartími heilsulindar; bókun er nauðsynleg. Lausir tímar og baðsvæðisaðgangur eru óstaðfest."]},
    {label:"Aðgangur háður bókun",kind:"entry",week:Array(7).fill(null),...dates,source,notes:[]},
  ],exceptions:["2026-12-31","2027-01-01"].flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true})))};
}
export function parseEditionSpaHours(html,source,venue){
  if(venue!==slug||source.url!==url||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)<Date.parse(reviewed)||
    local.format(new Date(source.checkedAt))>through)throw Error("Wrong EDITION Spa timetable edition");
  const article=reviewedArticleFingerprint(html,url),$=load(html);
  if(article.digest!=="bc299ba24f66f97ed4d3e897fb59753bf4e7a3ae0f8a0be3389d59c057e2fdf5"||
    article.title!=="Curated Experiences | The Reykjavik EDITION"||$("[role=alert],meta[http-equiv=refresh i]").length)
    throw Error("Changed EDITION Spa article");
  // The actual public Learn More button instantiates its local dialog template.
  // Read only that card's exact associated template, not other hidden offers.
  const cards=$("main .featured-experiences__card-description").filter((_,e)=>norm($(e).children("h3").text())===name);
  const ctas=cards.children(".featured-experiences__card-description-ctas");
  const button=ctas.children("button[data-modal-action]").filter((_,e)=>norm($(e).text())==="Learn More");
  const modal=button.attr("data-modal-action"),template=button.next("template.app-js__hws-dialog");
  if(cards.length!==1||!visibleElements($,button)||modal!=="modalNumber-6800105"||template.length!==1||
    $("button[data-modal-action]").filter((_,e)=>$(e).attr("data-modal-action")===modal).length!==1)
    throw Error("Changed EDITION Spa public modal binding");
  const p=load(template.html()),dialog=p("dialog"),heading=dialog.find("h2"),content=dialog.find("section.hws-dialog__main-content");
  const appointment=content.children("p").filter((_,e)=>norm(p(e).text())==="Appointment required");
  const row=content.find(".timings-day .row"),hours=content.children("h4").filter((_,e)=>norm(p(e).text())==="Hours");
  if(dialog.length!==1||dialog.attr("data-modal-name")!==modal||dialog.attr("role")!=="dialog"||dialog.attr("aria-modal")!=="true"||
    heading.length!==1||norm(heading.text())!==name||heading.attr("id")!==modal+"_h2"||
    dialog.attr("aria-labelledby")!==heading.attr("id")||content.length!==1||
    !visibleElements(p,heading)||!visibleElements(p,appointment)||!visibleElements(p,hours)||!visibleElements(p,row)||
    hours.next()[0]!==row.parent().parent()[0]||
    !same(row.children().toArray().map(e=>norm(p(e).text())),["Everyday:","10:00 AM-8:00 PM"])||
    createHash("sha256").update(norm(dialog.text())).digest("hex")!=="7251033685f5f6485ae26d696d1b48de6d8ff604c840cc727e87e57d7d33ef74")
    throw Error("Changed EDITION Spa appointment hours");
  return programme(source);
}
export function editionSpaForRefresh(){
  return {slug,url,parse:parseEditionSpaHours,
    destination:(f,s)=>f.id===id&&s.id===id&&f.sections.length===1&&s.website===website&&matchesNordicReviewPin(f,s,pin),
    owns(s,source){
      const old=s.sources?.hours;
      if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||
        s.sources?.hoursSupplement||s.sources?.specialHours||!old)return false;
      if(old.url===website&&old.checkedAt==="")return s.hours.length===0&&s.exceptions.length===0;
      if(old.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
      const expected=programme(old);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
    },
  };
}
