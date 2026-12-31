import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const federationCoursePages = new Map([
  ["https://tryggivann.no/finnkursklubb.aspx?arr=22&kurstype=10", {
    club:"Kolbotn IL", venue:"Sofiemyrhallen",
    courses:["217009","217022","217038"]
  }],
  ["https://tryggivann.no/finnkursklubb.aspx?arr=178&kurstype=10", {
    club:"Stavanger Vannpoloklubb", venue:"Tasta varmtvann",
    courses:["212812"]
  }],
  ["https://tryggivann.no/finnkursklubb.aspx?arr=180&kurstype=-1", {
    club:"Lillesand IL", venue:"Møglestuhallen Lillesand",
    courses:["214653","214654","214657","214663"]
  }],
  ["https://tryggivann.no/finnkursklubb.aspx?arr=100&kurstype=-1", {
    club:"Fet SK", venue:"Østersund skole",
    courses:["212924","212925","212927","212928"]
  }],
]);

export function federationCourseFingerprint(html,url){
  const edition=federationCoursePages.get(url),$=load(html);
  const title=$("head title"),plain=node=>node.text().replace(/\s+/gu," ").trim();
  const barred='[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]';
  const visible=node=>node.length===1 && !node.closest(barred).length && !node.add(node.parents()).toArray().some(e=>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style")??""));
  if(!edition || title.length!==1 || plain(title)!=="tryggivann.no - Søk etter opplæring hos klubb" ||
     $("#lblKlubbValgt").length!==1 || plain($("#lblKlubbValgt"))!==edition.club ||
     $("#lblKlubbValgt2").length!==1 || plain($("#lblKlubbValgt2"))!==edition.club ||
     $("meta[http-equiv=refresh i],base[href]").length || $("body").length!==1)
    throw Error("Federation course club identity changed");
  $("script,style,noscript,template,svg").remove();
  const article=$("<main>").append($("<h1>").text(edition.club));
  const cards=$("#cbResultat #cvResultat_DXMainTable div.dxcvFlowCard.gjCard");
  for(const id of edition.courses){
    const card=cards.filter((_,el)=>$(el).find("td").filter((_,cell)=>plain($(cell))===id).length===1);
    const dateId=card.find("td").filter((_,cell)=>plain($(cell))===id);
    const date=dateId.next("td"),name=card.find("div.gjVisKursnavn");
    const venue=card.find("td").filter((_,cell)=>plain($(cell))==="Sted").next("td"),
      club=card.find("td").filter((_,cell)=>plain($(cell))==="Arrangør").next("td");
    // Only the course existence, exact place and scheduled period are
    // published; do not capture volatile enrolment capacity, price or status.
    // The pinned course rows must actually be visible in the selected club.
    if(![card,dateId,date,name,venue,club].every(visible) || !plain(name) ||
       plain(venue)!==edition.venue || plain(club)!==edition.club ||
       !/^\d{2}\.\d{2}\.2027 - \d{2}\.\d{2}\.2027$/u.test(plain(date)))
      throw Error("Federation course or named pool changed");
    article.append($("<p>").text([id,plain(name),plain(venue),plain(date),plain(club)].join(" | ")));
  }
  $("body").empty().append(article);
  return nordicPageFingerprint($.html(),url);
}
