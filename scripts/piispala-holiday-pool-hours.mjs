import { load } from "cheerio";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id="fi-piispalan-uimahalli";
const url="https://piispala.fi/piispala-info/";
const edition="https://kannonkoski.fi/ajankohtaista/kannonkoskinen-62026";
const pdf="https://kannonkoski.fi/sites/default/files/tiedostot/Kannonkoskiset/Kannonkoskinen%206%202026.pdf";
// Kannonkoskinen 6/2026, p. 4, operator's "Piispala palvelee". Reviewed
// bytes: d83a23e21a83951da7ee3a2f69a6891720bc33de15fc55d3eb05d188bc8da131.
// This exact PDF is >10 MB. Require the official server's matching strong
// validator rather than re-download it on each run or enlarge shared limits.
const etag='"a3ca86-661131fcc0080"';
const from="2026-12-11";
const through="2027-01-15";
const reviewed="2026-12-31";
const inFinland=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"});
const norm=t=>t.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const lines=($,e)=>$(e).clone().find("br").replaceWith("\n").end().text().split("\n").map(norm).filter(Boolean);
const visible="[hidden],[aria-hidden=true i],template,script,style,[style*='display:none'],[style*='display: none']";
const loadVisible=html=>{const $=load(html);$(visible).remove();return $;};
const check=(condition,part)=>{if(!condition)throw Error("Piispala "+part+" changed; re-review");};
const rows=[
  ["h5",["Uimahalli"]],
  ["p",["Vkoon 51 (20.12. saakka)","Ti 11.30-13.00 sekä 16.30-20","To 16.30-20","La 10-16"]],
  ["p",["Uimahallin aukioloajat loppuvuodelle ja vuoden vaihteeseen:",
    "Vko 52 (21.12.-27.12.)",
    "ti 22.12. klo 16.30-20.00, revontuliuinti klo 19.15-20",
    "la 26.12. klo 10.00-16.00, revontuliuinti klo 15.30-16",
    "Vko 53 (28.12.-3.1.2027)",
    "ti 29.12. klo 14.00-20.00, revontuliuinti klo 19.15-20",
    "la 2.1. klo 10.00-16.00, revontuliuinti klo 15.30-16",
    "Vko 1 (4.-10.1.2027)",
    "ti 5.1. klo 14.00-20.00",
    "to 7.1. klo 14.00-20.00",
    "la 9.1. klo 10.00-16.00",
    "Uimahallissamme on vuosittainen huoltotauko 11.-15.1.,",
    "jolloin uimahalli on kokonaan suljettu."]],
];
const dated=[
  ["2026-12-15",[[690,780],[990,1200]]],["2026-12-17",[[990,1200]]],["2026-12-19",[[600,960]]],
  ["2026-12-22",[[990,1200]]],["2026-12-26",[[600,960]]],["2026-12-29",[[840,1200]]],
  ["2027-01-02",[[600,960]]],["2027-01-05",[[840,1200]]],["2027-01-07",[[840,1200]]],["2027-01-09",[[600,960]]],
];
const poolSignal=/uimahall\p{L}*|yleisuint\p{L}*|(?:pool|swimming)\b/iu;
const alertSignal=/sulje|kiinni|\bauki\b|avoinna|avautu|klo\s*\d|peruttu|keskeytetty|closed|reopen/iu;
const calendar=/\b[1-3]?\d\.\s*(?:12\.|1\.|joulukuuta\b|tammikuuta\b)|jouluaatto|tapaninpäivä|uudenvuoden|loppiainen/iu;
const urgent=/^(?:Piispalan )?(?:uimahalli|yleisuinti)\s+(?:on\s+)?(?:suljettu|kiinni)|suljettu toistaiseksi|ei\s+yleisuintia|poikkeuksellisesti suljettu|yleisuint\p{L}*\s+(?:peruttu|keskeytetty)/iu;
const other=/^(?:Kuntosali|Jäähalli|Keilahalli|Kahvio|Vastaanotto|Ravintola|Hyppyallas|Puhelinpalvelu)\b/iu;
const block="h2,h3,h4,h5,h6,p,li,div,section,aside,[role=alert]";
const ancillary="nav,[role=navigation],.sidebar,section.related,section.related-posts";
function competing($,main,approved){
  let datedHead=false, swimmingHead=false, headingParent;
  for(const node of main.find(block).toArray()){
    const n=$(node);
    if(approved.includes(node) || n.parents().toArray().some(x=>approved.includes(x)) || n.closest(ancillary).length) continue;
    const direct=n.clone();
    direct.find(block).remove();
    const text=lines($,direct).join(" ");
    if(/^h[2-6]$/u.test(node.name)){
      datedHead=calendar.test(text);
      swimmingHead=poolSignal.test(text);
      headingParent=n.parent().get(0);
    }
    const sameHeadingComponent=headingParent && n.parents().toArray().includes(headingParent);
    // Venue cancellations and dated changes only. Do not copy times from other campus services.
    if(text && !(other.test(text)&&!poolSignal.test(text)) &&
      (urgent.test(text) || ((poolSignal.test(text)||(swimmingHead&&sameHeadingComponent))&&alertSignal.test(text)&&((datedHead&&sameHeadingComponent)||calendar.test(text)))))return true;
  }
  return false;
}
const headers={"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"};
async function corroboration({fetchImpl}) {
  const page=await fetchSourceResponse(edition,{headers,signal:AbortSignal.timeout(12000)},fetchImpl);
  check(page.ok,"municipal issue");
  const $=loadVisible(await readSourceResponse(page,"text"));
  const link=$("main .file--application-pdf a[href]").toArray().filter(node=>{
    const href=$(node).attr("href");
    try{return new URL(href,edition).href===pdf && norm($(node).text())==="Kannonkoskinen 6/2026";}
    catch{return false;}
  });
  check(link.length===1 && /KANNONKOSKINEN 6\/2026/u.test($("title").text()),"official issue attachment");
  // The ETag certifies this path only. Even same-host redirects are not part of this review.
  const publication=await fetchImpl(new URL(pdf),{redirect:"manual",headers:{...headers,"If-None-Match":etag},signal:AbortSignal.timeout(12000)});
  const agrees=publication.status===304 && publication.headers.get("etag")===etag && (!publication.url || publication.url===pdf);
  await publication.body?.cancel();
  check(agrees,"reviewed PDF validator");
  return etag;
}

export const piispalaHolidayPool={
  id,url,extra:corroboration,
  parse(html,source,candidate,validator){
    const checked=new Date(source?.checkedAt ?? "");
    const day=Number.isFinite(checked.getTime()) ? inFinland.format(checked) : "";
    check(candidate===id && source?.url===url && day>=from && day<=through && validator===etag,"venue or edition");
    const $=loadVisible(html), main=$("main#main");
    check(main.length===1 && norm(main.find("h1").text())==="Piispala-info" &&
      $('link[rel="canonical"]').length===1 && $('link[rel="canonical"]').attr("href")===url,"operator page identity");
    const heading=main.find("td > h5").filter((_i,e)=>norm($(e).text())==="Uimahalli");
    const active=heading.add(heading.nextUntil("h5"));
    const entries=active.toArray().map(e=>[e.name,lines($,e)]);
    const adjacent=["p",["Voit ostaa kertakäyttöisen pefletin vastaanotostamme hintaan 0,50€/kpl."]];
    // December 31 current edition removed all ordinary and holiday rows
    // through December 26. The remaining published windows and maintenance
    // closure must still be exact. Do not refresh elapsed removed dates.
    const currentRows=[rows[0],["p",[rows[2][1][0],...rows[2][1].slice(4)]],adjacent];
    const current=day>=reviewed && same(entries,currentRows);
    check(heading.length===1 && (current || same(entries,[...rows,adjacent])),"scoped operator schedule");
    check(!competing($,main,active.toArray()),"operational notice");

    const names=[["swim","Yleisuinti"],["entry","Sisäänpääsy"]];
    return {
      hours:names.map(([kind,label])=>({kind,label,source,validFrom:current?reviewed:from,validTo:through,week:Array(7).fill(null),
        ...(kind==="swim" && {facilityOnly:true}),
        notes:kind==="swim" ? ["Merkityt ajat ovat uimahallin julkaistuja poikkeusaukioloaikoja. Erikseen julkaistua viimeistä sisäänpääsy- tai altaasta poistumisaikaa ei ole vahvistettu. Revontuliuinti on erillinen ohjelma osana ilmoitettuja aikoja."] :
          ["Viimeistä sisäänpääsyaikaa ei ole vahvistettu."],
      })),
      exceptions:[
        ...dated.filter(([date])=>!current || date>=reviewed).map(([date,slots])=>({kind:"swim",label:"Yleisuinti",from:date,to:date,intervals:slots.map(([start,end])=>({start,end}))})),
        ...names.map(([kind,label])=>({kind,label,from:"2027-01-11",to:"2027-01-15",intervals:[]})),
      ],
      hoursSupplement:{...source,url:pdf+"#page=4"},
    };
  },
  ownsPrevious(section,result,now) {
    if(result.hours[0].validFrom!==reviewed)return true;
    const source=section.sources?.hours,supplement=section.sources?.hoursSupplement;
    if(section.holidays?.length || section.closure || section.sources?.specialHours || source?.url!==url ||
      !Number.isFinite(Date.parse(source.checkedAt)) || Date.parse(source.checkedAt)>+new Date(now) ||
      supplement?.url!==pdf+"#page=4" || supplement.checkedAt!==source.checkedAt ||
      section.hours.some(h=>h.source?.url!==url || h.source?.checkedAt!==source.checkedAt))return false;
    const old=finnishPreviousProgramme(section);
    return old==="3d054a550cb3ace734bdebcbccbff446462a9cb48215cfb287e694a35931085f" || old===finnishPreviousProgramme(result);
  },
};
