import {load} from "cheerio";

const programme="https://akersberg.se/andrum/retreats/";
const plain=v=>v.replace(/\s+/gu," ").trim();
const visible=($,n)=>!$(n).closest("[hidden],[aria-hidden=true],template,script,style").length;
const exact=($,selector,text)=>$(selector).toArray().filter(n=>visible($,n)&&plain($(n).text())===text);
export async function collectAndrumRetreatAdmission(rule,fetchOfficial,today){
  const spec=rule.andrumRetreat;
  if(new URL(rule.url).origin!=="https://akersberg.se"||!["Yoga","Skogsvila"].includes(spec?.kind)||
     !Array.isArray(spec.dates)||!spec.dates.length||spec.dates.some(d=>!/^2027-\d\d-\d\d$/u.test(d)))throw Error("Invalid Andrum retreat rule");
  const actualDates=spec.dates.filter(d=>d>=today);
  if(!actualDates.length)return {prices:[],terms:[]};
  const $p=load(await fetchOfficial(programme));
  const headings=exact($p,"h2",spec.programmeHeading);
  if($p("link[rel=canonical]").attr("href")!==programme||headings.length!==1||
     !plain($p(headings[0]).parent().parent().parent().text()).includes(spec.programmeDateLine)||
     !exact($p,"a","Boka din retreat här").some(n=>$p(n).attr("href")?.startsWith("https://online.bookvisit.com/")))
    throw Error("Andrum current retreat programme not verified");
  const $=load(await fetchOfficial(rule.url));
  if($("link[rel=canonical]").attr("href")!==rule.url||exact($,"h2",spec.detailHeading).length!==1||
     !exact($,"p",spec.detailDateLine).length||!exact($,"p,li",spec.waterLine).length||
     (spec.requiredLines??[]).some(line=>!exact($,"p,li",line).length)||
     !exact($,"a",spec.bookingText).some(n=>$(n).attr("href")?.startsWith("https://online.bookvisit.com/")))
    throw Error("Andrum exact retreat detail missing");
  const pattern=new RegExp(spec.pricePattern,"u");
  const fees=$("p").toArray().filter(n=>visible($,n)).map(n=>plain($(n).text()).match(pattern)).filter(Boolean);
  if(fees.length!==1||!/^\d{3,5}$/u.test(fees[0][1]))throw Error("Unverified Andrum retreat price");
  return {prices:[spec.kind+" & spa – "+fees[0][1]+" kr per retreat – "+actualDates.join(", ")],
    terms:[spec.terms,"Endast förbokad retreat på angivna dagar, inte ordinarie dagspaentré."]};
}
