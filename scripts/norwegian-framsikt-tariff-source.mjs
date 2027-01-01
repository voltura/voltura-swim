import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// A municipality's public adopted plan renders this fee table from its
// own static chapter/index and JSON data. No login or private API is used.
// Every profile pins the municipal adoption notice, exact approved plan,
// heading and table reference; a later edition requires another review.
const plan="https://pub.framsikt.net/2027/surnadal/bm-2027-okha2730ks";
export const surnadalTariffUrl=plan+"#/generic/summary/feesmanagemant?scrollTo=t-137";
const bomloPlan="https://pub.framsikt.net/2027/bomlo/bm-2027-okplan2027-30vedtak";
export const bomloTariffUrl=bomloPlan+"#/generic/summary/feesmanagemant?scrollTo=t-13";
const nesPlan="https://pub.framsikt.net/2027/nes/bm-2027-okonomiplan_2027-2030_med_budsjett_2027";
export const nesTariffUrl=nesPlan+"#/generic/summary/feesmanagemant?scrollTo=t-87";
const profiles=new Map([[surnadalTariffUrl,{
  plan,municipal:"https://www.surnadal.kommune.no/aktuelt/okonomi-og-handlingsplan-2027-2030.19805.aspx",
  heading:"Økonomi- og handlingsplan 2027 - 2030",
  adoption:"Økonomi- og handlingsplan 2027 - 2030 vart vedtatt i kommunestyremøte 17.12.2026 sak 71/26.",
  title:"Økonomi - og handlingsplan 2027-2030",subtitle:"Vedteke i kommunestyremøte 17.12.2026 sak 71/26",
  section:"t-137",label:"Leigesatsar for gymsalar, symjehall og idrett",table:"feemangementcitylevel-8568-25805",
  columns:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[bomloTariffUrl,{
  plan:bomloPlan,municipal:"https://www.bomlo.kommune.no/aktuelt-og-kunngjeringar/kommunebudsjettet-i-hamn-til-jul.21641.aspx",
  heading:"Kommunebudsjettet i hamn til jul",
  adoption:"Kommunestyret vedtok samrøystes årsbudsjett 2027 og økonomiplan for åra 2028–2030 med vedtekne endringar og verbalforslag.",
  title:"Økonomiplan 2027-2030",subtitle:"Kommunestyrets vedtak 14.12.2026",
  section:"t-13",label:"Symjehall",table:"feemangementcitylevel-7928-24020",
  columns:["Gebyr","Sats 2026","Sats 2027","Endring i kr","Endring i %","Merknad"],
}],[nesTariffUrl,{
  plan:nesPlan,municipal:"https://www.nes.kommune.no/tjenester/okonomi-skatt-og-avgifter/handlingsplan-med-okonomiplan-og-budsjett/",
  heading:"Økonomiplan og budsjett",adoption:"Vedtatt økonomiplan for 2027-2030 med budsjett for 2027 - verbalforslag",
  title:"Økonomiplan 2027-2030 med budsjett 2027",subtitle:"",
  linkText:"Økonomiplan 2027-2030 med budsjett 2027",
  section:"t-87",label:"Enkeltbillett",table:"feemangementcitylevel-4983-14090",
  parentSection:"t-83",parentLabel:"Nes svømmehall",
  // The trend arrow is a decorative tooltip, not a tariff cell. Never
  // serialize its embedded client-side event attributes or IDs.
  trendColumn:6,
  columns:["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"],
}]]);
export const framsiktTariffUrls=[...profiles.keys()];
const clean=t=>t.normalize("NFC").replace(/\s+/gu," ").trim();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function reject(){throw Error("Adopted Framsikt municipal tariff changed");}
const hidden=($,n)=>$(n).closest("[hidden],[inert],[aria-hidden=true i],s,strike,del,template").length||
  [n,...$(n).parents().toArray()].some(x=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(x).attr("style")??""));
const paths=p=>[
  p.municipal,
  p.plan+"/content/data/title.json",
  p.plan+"/content/html/summary/feesmanagemant/content.html",
  p.plan+"/content/data/summary/feesmanagemant/"+p.table+".json",
];
export function framsiktTariffEvidence(url,municipalHtml,title,chapterHtml,table){
  const p=profiles.get(url);if(!p)reject();
  const $=load(municipalHtml),main=$("main"),h=main.find("h1");
  $("script,style,noscript,template,nav,[hidden],[inert],[aria-hidden=true i],s,strike,del").remove();
  $("[style]").filter((_,n)=>hidden($,n)).remove();
  const links=main.find("a[href]").filter((_,n)=>$(n).attr("href")===p.plan+"#/"&&
    (!p.linkText||clean($(n).text())===p.linkText));
  if(main.length!==1||h.length!==1||hidden($,h[0])||clean(h.text())!==p.heading||
     links.length!==1||hidden($,links[0])||!clean(main.text()).includes(p.adoption)||
     $("meta[http-equiv=refresh i]").length||title?.documentTitle1!==p.title||title?.documentTitle2!==p.subtitle)reject();
  const c=load(chapterHtml),section=c("section").filter((_,n)=>c(n).attr("tooltiptext")===p.label);
  const reference=section.find("div[type=table][dataid]");
  if(p.parentSection){
    const parent=section.prevAll("section[tooltiptext]").first();
    if(parent.length!==1||parent.attr("id")!==p.parentSection||parent.attr("tooltiptext")!==p.parentLabel||hidden(c,parent[0])||
       parent.find("[role=heading]").filter((_,n)=>clean(c(n).text())===p.parentLabel).length!==1)reject();
  }
  if(section.length!==1||section.attr("id")!==p.section||hidden(c,section[0])||
     section.find("[role=heading]").filter((_,n)=>clean(c(n).text())===p.label).length!==1||
     reference.length!==1||hidden(c,reference[0])||
     reference.attr("dataid")!=="/summary/feesmanagemant/"+p.table||
     c("meta[http-equiv=refresh i]").length||table?.caption!=="Gebyrliste"||table?.tableName!==p.table||table?.type!=="table"||
     !Array.isArray(table.column)||table.column.length!==p.columns.length||
     !same(table.column.map(x=>[x.title,x.field]),p.columns.map((x,i)=>[x,"column"+i]))||
     !Array.isArray(table.data)||!table.data.length||table.data.length>100)reject();
  const rows=table.data.map(row=>p.columns.map((_,i)=>{
    const html=row?.["column"+i];
    if(typeof html!=="string"||html.length>2000)reject();
    const cell=load(html,null,false),span=cell("span");
    if(i===p.trendColumn){
      if(cell.root().children().length!==1||!cell.root().children().is("span.content2.left")||clean(cell.root().text()))reject();
      return "";
    }
    if(span.length!==1||cell.root().children().length!==1||span.children().length||hidden(cell,span[0])||
      Object.keys(span[0].attribs).some(k=>k!=="class")||!/^content2 (?:left|right)$/u.test(span.attr("class")??""))reject();
    return clean(span.text());
  }));
  // Hash all rows, headings, the adopted plan and exact table reference;
  // no unrelated tariff rows, scripts or private data are emitted.
  return Buffer.from(JSON.stringify([url,p.municipal,p.heading,p.adoption,p.title,p.subtitle,p.label,p.table,p.columns,rows]));
}
export async function readFramsiktTariff(url,fetchImpl=globalThis.fetch){
  const profile=profiles.get(url);if(!profile)reject();
  const results=await Promise.all(paths(profile).map(async (u,i)=>{
    const response=await fetchSourceResponse(u,{signal:AbortSignal.timeout(12000)},(destination,options)=>fetchImpl(destination.href,options));
    const format=i===0||i===2?"html":"json";
    if(response.status!==200||response.url!==u||response.headers.has("refresh")||
      !(format==="html"?/^text\/html(?:;|$)/iu:/^application\/json(?:;|$)/iu).test(response.headers.get("content-type")??"")){
      await response.body?.cancel();reject();
    }
    const text=await readSourceResponse(response,"html");
    return format==="json"?JSON.parse(text):text;
  }));
  return framsiktTariffEvidence(url,...results);
}
