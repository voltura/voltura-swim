import { createHash } from "node:crypto";
import { load } from "cheerio";
import { readSourceResponse } from "./source-response.mjs";

const id="fi-saarijarven-uimahalli";
const url="https://saarijarvi.fi/kulttuuri-ja-vapaa-aika/liikunta/aarresaari/aukioloajatjahinnasto/";
const poster="https://saarijarvi.fi/wp-content/uploads/2026/12/aukiolot-aarresaari-joulunaika-ja-uusivuosi.jpg";
const digest="55694d1ec727ff2c788b2095172cc21205e34311121939394794778dc8a4e7c5";
const from="2026-12-11";
// The poster restarts general hours Jan 7. Check the subsequent week anew.
const through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Helsinki"});
const norm=t=>t.replace(/[–—−]/gu,"-").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const check=(condition,part)=>{if(!condition)throw Error("Aarresaari "+part+" changed; re-review");};
const rules=[
  "HUOM! Mahdolliset poikkeusaukioloajat ilmoitamme pudotusvalikon yläpuolella.",
  "Voit ostaa lippuja lippukassalta asiakaspalvelun aukioloaikoina. Muina aikoina tulee liput ostaa verkkokaupasta.",
  "Aamu-uinneilla saunat lämpöisenä klo. 8.00 eteenpäin",
  "A- ovi sulkeutuu, sekä uintiaika päättyy 30min ennen sulkeutumista",
  "Saunojen palveluaika päättyy 20min ennen sulkeutumista",
];
const selfService="Muina aikoina (esim. aamu-uinnit) kassapalvelu on suljettu ja tulee liput ostaa Aarresaaren verkkokaupasta, OnTheMove- apista, tai ladata käynnit ennakkoon Aarresaari- kortille lippukassalta. Verkkokaupan löydät alla olevan linkin kautta;";
const htmlWeek=[
  ["Ma","14.00 - 20.30"],["Ti","12.00 - 20.30, aamu-uinti 7.00 - 9.00"],
  ["Ke","12.00 - 20.30, aamu-uinti 7.00 - 9.00"],["To","12.00 - 20.30, aamu-uinti 7.00 - 9.00"],
  ["Pe","12.00 - 20.30"],["La","12.00 - 17.30"],["Su","SULJETTU"],
];
const regular=[[840,1230],[720,1230,true],[720,1230,true],[720,1230,true],[720,1230],[720,1050],[]];
// Runtime is gated by this exact municipal image edition, visually reviewed 2026-12-11.
const dates=[
  ["2026-12-21",[840,1230]],["2026-12-22",[720,1230,true]],
  ["2026-12-23",[]],["2026-12-24",[]],["2026-12-25",[]],["2026-12-26",[]],["2026-12-27",[]],
  ["2026-12-28",[720,1200]],["2026-12-29",[720,1200]],["2026-12-30",[720,1200]],["2026-12-31",[720,1200]],
  ["2027-01-01",[]],["2027-01-02",[720,1050]],["2027-01-03",[720,1050]],
  ["2027-01-04",[840,1230]],["2027-01-05",[720,1230,true]],["2027-01-06",[]],
];
const textBlocks="h2,h3,h4,h5,p,li,div,section,aside,[role=alert]";
const nav="nav,[role=navigation],.col-relational_navigation,.col-news_highlights,section.related";
const dated=/(?:\b[1-3]?\d\.\s*(?:12\.|1\.|joulukuuta\b|tammikuuta\b)|jouluaatto|tapaninpäivä|uudenvuoden|loppiainen)/iu;
const pool=/uimahall\p{L}*|yleisuint\p{L}*|aarresaar\p{L}*|\bA\s*-\s*ovi|uintiaika/iu;
const action=/sulje|kiinni|\bauki\b|avoinna|avautu|klo\s*\d|peruttu|keskeytetty/iu;
const urgent=/^(?:Aarresaaren )?(?:uimahalli|yleisuinti)\s+(?:on\s+)?(?:suljettu|kiinni)|suljettu toistaiseksi|ei\s+yleisuintia|yleisuint\p{L}*\s+(?:peruttu|keskeytetty)/iu;
const other=/^(?:Kuntosali|Kahvio|Vastaanotto|Asiakaspalvelu|Hyppyallas|Puhelinpalvelu)\b/iu;
function competing($,main,excluded,exceptionNoticeBlocks) {
  let datedAt, poolAt, otherAt;
  for(const node of main.find(textBlocks).toArray()){
    const n=$(node);
    if(excluded.includes(node) || n.parents().toArray().some(x=>excluded.includes(x)) || n.closest(nav).length) continue;
    const direct=n.clone();
    direct.find(textBlocks).remove();
    const text=norm(direct.text());
    if(/^h[2-5]$/u.test(node.name)){
      datedAt=dated.test(text)?n.parent().get(0):undefined;
      poolAt=pool.test(text)?n.parent().get(0):undefined;
      otherAt=other.test(text)&&!pool.test(text)?n.parent().get(0):undefined;
    }
    const ancestry=n.parents().toArray();
    const explicitPool=pool.test(text)||Boolean(poolAt&&ancestry.includes(poolAt));
    const otherScope=!explicitPool&&(other.test(text)||Boolean(otherAt&&ancestry.includes(otherAt)));
    const scope=explicitPool||exceptionNoticeBlocks.has(node);
    if(text && !otherScope &&
      (urgent.test(text)||(scope&&(dated.test(text)||Boolean(datedAt&&ancestry.includes(datedAt)))&&action.test(text))))return true;
  }
  return false;
}
async function edition({fetchImpl}) {
  const request=await fetchImpl(new URL(poster),{redirect:"manual",headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(12000)});
  if(request.status!==200 || !/^image\/jpeg(?:;|$)/iu.test(request.headers.get("content-type")??"") || (request.url && request.url!==poster)){
    await request.body?.cancel();
    check(false,"municipal JPEG response");
  }
  return createHash("sha256").update(await readSourceResponse(request,"bytes")).digest("hex");
}
const selfPrepaid="Itsepalvelu: hanki pääsy etukäteen verkkokaupasta, OnTheMove-sovelluksesta tai Aarresaari-kortilla. Viimeistä sisäänpääsyaikaa ei ole vahvistettu.";
function intervals(span,kind){
  const [a,b,morning]=span;
  if(a===undefined)return [];
  const main={start:a,end:b-30};
  if(kind==="swim" && morning)return [{start:420,end:540,restricted:true,note:selfPrepaid},main];
  return [main];
}
export const aarresaariHoursPool={
  id,url,extra:edition,parse(html,source,candidate,hash){
    const checked=new Date(source?.checkedAt??"");
    const day=Number.isFinite(checked.getTime())?local.format(checked):"";
    check(candidate===id && source?.url===url && day>=from && day<=through && hash===digest,"venue or poster edition");
    const $=load(html);
    $("[hidden],[aria-hidden=true i],template,script,style,[style*='display:none'],[style*='display: none']").remove();
    const main=$("main#c");
    const title=$("h1");
    check(main.length===1 && title.length===1 && norm(title.text())==="Aukioloajat ja hinnasto" &&
      $('link[rel="canonical"]').length===1 && $('link[rel="canonical"]').attr("href")===url,"city page identity");
    const heading=main.find("h2").filter((_i,e)=>norm($(e).text())==="Yleiset aukioloajat");
    const components=heading.closest(".row").find(".col-content");
    const pos=components.index(heading.parent().get(0));
    const schedule=heading.parent().find(".panel-default").filter((_i,e)=>norm($(e).children("h2").text())==="Uimahalli");
    const pictureNodes=components.slice(0,pos).find(".col-image img").add(components.slice(0,pos).filter(".col-image").find("img")).toArray();
    check(heading.length===1 && pos>0 && schedule.length===1 && pictureNodes.length===1 &&
      $(pictureNodes[0]).attr("src")===poster,"current timetable advertises one reviewed image above pool accordion");
    const rows=schedule.find("tr").toArray().map(e=>$(e).children("td,th").toArray().map(c=>norm($(c).text())));
    const advice=schedule.find("p,li").toArray().map(e=>norm($(e).text())).filter(Boolean);
    check(same(rows,htmlWeek) && same(advice,rules),"regular swimming timetable or cutoff");
    const lead=components.slice(0,pos).filter(".col-text");
    check(lead.find("li").toArray().filter(e=>norm($(e).text())===selfService).length===1,"morning self-service access");
    // The operator posts exceptions above the dropdown. A date-only alert
    // may override the poster from either side, but not inside the accordion
    // or in navigation and unrelated widgets.
    const tree=heading.closest(".row").find("*").toArray();
    const start=tree.indexOf(lead.first().get(0));
    const image=tree.indexOf(pictureNodes[0]), stop=tree.indexOf(heading.get(0));
    check(start>=0 && image>start && stop>image,"pool notice component");
    const exceptionArea=tree.slice(start+1,stop);
    const alerts=new Set(exceptionArea.filter(node=>
      $(node).is("aside,[role=alert],.notice-banner") && !$(node).closest(nav).length));
    const exceptionNoticeBlocks=new Set(exceptionArea.filter(node=>
      alerts.has(node)||$(node).parents().toArray().some(parent=>alerts.has(parent))));
    check(!competing($,main,[schedule.get(0)],exceptionNoticeBlocks),"competing operation notice");
    const kindNames=[["swim","Yleisuinti"],["entry","Sisäänpääsy"]];
    return {
      hours:kindNames.map(([kind,label])=>({kind,label,source,validFrom:from,validTo:through,
        ...(kind==="swim" && {facilityOnly:true}),week:regular.map(span=>intervals(span,kind)),
        notes:kind==="swim"?[
          "Tavallisilla vuoroilla uinti päättyy ja A-ovi sulkeutuu 30 minuuttia ennen hallin sulkeutumista. Saunat sulkeutuvat 20 minuuttia ennen hallia.",
          "Aamu-uinti on itsepalvelua klo 7–9. Näihin vuoroihin ei ole vahvistettu viimeistä sisäänpääsyaikaa.",
          "23.12. uimahalli on suljettu, vaikka lippukassa palvelee ja kuntotapahtuma järjestetään. 28.12. on peuhapäivä ja 30.12. järjestetään uintikisat; ratojen saatavuutta ei ole vahvistettu.",
          "2. ja 3.1. ovat lämminvesipäiviä. Ajat eivät vahvista yksittäisen altaan tai radan saatavuutta.",
        ] : ["Kassan aukiolo voi päättyä A-ovea aiemmin. Tarkista kassapalvelu ja osta tarvittaessa lippu verkkokaupasta. Poikkeusjulisteessa kassa sulkeutuu 30 minuuttia ennen hallia."],
      })),
      exceptions:dates.flatMap(([d,span])=>kindNames.map(([kind,label])=>({kind,label,from:d,to:d,intervals:intervals(span,kind)}))),
      hoursSupplement:{...source,url:poster},
    };
  },
};
