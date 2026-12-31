import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
export const kjellerupEnrolmentUrl="https://kjellerupsvommeklub.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=610";
export function kjellerupMultikortArticle(html,url){
  const $=load(html),plain=s=>s.replace(/\s+/gu," ").trim();
  const card=$("#km-teaminfo"),count=card.find(".km-tilmeldtealt").filter((_,n)=>plain($(n).children("span.bold").text())==="Tilmeldte:");
  const hold=card.find(".km-tilmeldtealt").filter((_,n)=>plain($(n).children("span.bold").text())==="Holdnummer:");
  if(url!==kjellerupEnrolmentUrl||plain($("head title").text())!=="Klubmodul.dk - Nem klubadministration"||
      card.length!==1||count.length!==1||hold.length!==1||plain(hold.children(".teamname").text())!=="050"||
      [card,hold,count].some(x=>x.closest("[hidden],[inert],[aria-hidden=true i],template").length||
        x.parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(n).attr("style")??""))))
    throw Error("Kjellerup multikort identity changed");
  const countText=count.contents().filter((_,n)=>n.type==="text"&&/^\s*\d+\s*\/\s*\d+\s*$/u.test(n.data??""));
  if(countText.length!==1||count.children().length!==1)throw Error("Kjellerup enrollment count structure changed");
  // Only transient occupancy is removed, not capacity, price, identity,
  // dates, weekday sessions, or whether enrollment is currently offered.
  countText.each((_,n)=>n.data=n.data.replace(/(\d+)(\s*\/\s*\d+)/u,"$2"));
  return nordicPageFingerprint($.html(),url);
}
