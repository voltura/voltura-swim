import {createHash} from "node:crypto";
import {load} from "cheerio";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";

const id="fi-someron-uimahalli-loiske",name="Someron uimahalli Loiske";
const url="https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/aukioloajat/";
const extraUrl="https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/";
const from="2026-12-31",through="2027-01-31";
const panels=[
  ["703","Aukioloajat uimahalli","eb1fd76a11ee2d99a0234774a49cbf4526363e4c3ad541870de376a310a4f01d"],
  ["704","Aukioloajat uimahallin asiakaspalvelu ja kahvio","717bb2bda6361d8fbd37f9ebb2343392eaa6522bb3d6c06f29a9a0e2413c86fd"],
  ["920","Uimahallin poikkeusaukioloajat","2f4e663d18f9773861bc8b723a902dd9d05e15a8302805e44df49a33daf028a8"],
];
const plain=text=>text.replace(/\s+/gu," ").trim();
const interval=(start,end)=>({start,end});
const prepaid="Klo 6–8 vain ennakkoon ostetulla sarjarannekkeella. Kertalippua ei voi ostaa ennakkoon.";
const early=()=>[{start:360,end:480,restricted:true,note:prepaid},interval(480,1230)];
const need=(ok,part)=>{if(!ok)throw Error("Somero current operating edition changed: "+part);};
export function parseSomeroCurrent(html,extra,source,key){
  const day=dateIn(source);
  need(key===id&&source.url===url&&day>=from&&day<=through,"venue or date");
  need(reviewedArticleFingerprint(html,url).digest==="e921933b4ba95ded926b0a18332dd7e041948ee57c24f946196d0546a60bb2ca"&&
    reviewedArticleFingerprint(extra,extraUrl).digest==="560fc4b51f8869fc9337d082d1262ab6928a40baacfab98c5f2563ea64dbd1b6","official article");
  const $=load(extra);
  // Known expandable municipal panels are normally collapsed. Only their
  // exact linked IDs/structure and full visible panel content may prove the
  // schedule; independently hidden or changed content is not accepted.
  for(const [number,label,digest] of panels) {
    const link=$(`a#foxy-accordionlink_${number}_1918`),panel=link.next();
    need(link.length===1&&plain(link.text())===label&&link.attr("class")==="foxy-accordion-link"&&
      link.attr("href")===`vapaa-aika-ja-matkailu/someron-uimahalli-loiske/?accordionid=${number}`&&
      link.parent().is(".accordion_base")&&panel.is("div.foxy-accordion")&&panel.attr("id")===`foxy-accordion_${number}_1918`&&
      panel.attr("style")==="display:none;"&&!link.closest("[hidden],[aria-hidden=true i],[inert]").length&&
      !panel.find("[hidden],[aria-hidden=true i],[inert],[style*='display:none'],[style*='display: none'],[role=alert]").length&&
      createHash("sha256").update(plain(panel.text())).digest("hex")===digest,"accordion panel "+number);
  }
  const week=[[interval(720,1230)],early(),early(),[interval(540,1230)],early(),[interval(720,1050)],[interval(720,1050)]];
  const hours={...hoursEntry("Yleisöuinti","swim",week,from,through,source),
    notes:[prepaid,"Lipunmyynti päättyy 30 minuuttia ennen asiakaspalvelun sulkemisaikaa; yleistä viimeistä sisäänpääsyä sarjarannekkeella ei ole vahvistettu.",
      "Uudenvuodenaattona asiakaspalvelu sulkeutuu klo 15.30 (lipunmyynti klo 15.00)."]};
  const exceptions=[{from:"2026-12-31",to:"2026-12-31",kind:"swim",intervals:[interval(540,930)]},
    {from:"2026-12-31",to:"2026-12-31",kind:"entry",unconfirmed:true},
    ...["2027-01-01","2027-01-06"].flatMap(from=>["swim","entry"].map(kind=>({from,to:from,kind,intervals:[]})))];
  return {hours:[hours],exceptions,hoursSupplement:{url:extraUrl,checkedAt:source.checkedAt}};
}
export function ownsSomeroCurrent(section,result,now) {
  if(result.hours[0].validFrom!==from)return true;
  const source=section.sources?.hours,supplement=section.sources?.hoursSupplement;
  if(section.id!==id||section.name!==name||section.website!=="https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/"||
     section.address!=="Kiiruuntie 6, 31400 Somero"||section.environment!=="indoor"||section.closure||section.holidays?.length||
     section.sources?.specialHours||section.memberSwimming||section.reservationOnly||section.nonPublicAccess||source?.url!==url||
     !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+new Date(now)||
     section.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==source.checkedAt))return false;
  const prior=finnishPreviousProgramme(section);
  return prior==="379fee7e92db1f78edb8a2e793307773dbf6e152a62627a15670576ff9d6c887"&&!supplement ||
    prior===finnishPreviousProgramme(result)&&supplement?.url===extraUrl&&supplement.checkedAt===source.checkedAt;
}
