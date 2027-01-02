import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const simrishamn2027Tariff="https://www.simrishamn.se/om-kommunen/ekonomi/taxor";
const outdoorSite="https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad";
const outdoorSpec={title:"Beslutad högsta entrétaxa 2027",heading:"Friluftsbad (utomhussäsong)",outdoor:true};
const scopes={
  "tobisviksbadet":outdoorSpec,
  "hammenhogsbadet":outdoorSpec,
  "korsavads-simhall":{title:"Beslutad entrétaxa 2027",heading:"Korsavads simhall"},
};
const knownDate=t=>t>="2027-01-01"&&t<="2027-12-31";
function checkedRule(rule){
  const spec=scopes[rule.simrishamnVenue];
  if(!spec||rule.url!==simrishamn2027Tariff||rule.title!==spec.title||rule.heading!==spec.heading||
     rule.format!=="simrishamn2027"||rule.requiredPriceRows!==7||rule.validFrom!=="2027-01-01"||rule.validTo!==(spec.outdoor?"2027-05-31":"2027-12-31")) throw Error("Unexpected Simrishamn 2027 admission rule");
  return spec;
}
const isNamed=(page,selector,text)=>page(selector).filter((_,e)=>normal(page(e).text())===text);
function tariffRows(html,spec) {
  const $=load(html);
  if($("link[rel=canonical]").length!==1||new URL($("link[rel=canonical]").attr("href"),simrishamn2027Tariff).href!==simrishamn2027Tariff||
      isNamed($,"h1","Taxor").length!==1) throw Error("Wrong Simrishamn tariff page");
  const controls=isNamed($,"h2.ws-collapsebox a[aria-controls][data-env-collapse]","Taxor idrotts- och fritidsanläggningar 2027");
  if(controls.length!==1) throw Error("Missing unique adopted 2027 Simrishamn tariff control");
  const control=controls.first(), id=control.attr("aria-controls");
  if(!/^container-[0-9a-f-]{36}$/u.test(id??"")||control.attr("href")!=="#"+id||
      $('[id="'+id+'"]').length!==1||control.parent().attr("data-containerid")!==id) throw Error("Unknown Simrishamn tariff accordion");
  const block=control.closest(".sv-script-portlet");
  const panel=block.next(".env-collapse");
  if(panel.length!==1||block.find('[id="'+id+'"]').length!==1||
    !normal(panel.text()).includes("Taxan är antagen i kultur- och fritidsnämnden 2026-09-23 samt i kommunfullmäktige 2026-11-30.")) throw Error("Missing adopted Simrishamn 2027 edition");
  const section=panel.find("h3").filter((_,e)=>normal($(e).text())===spec.heading);
  if(section.length!==1) throw Error("Missing exact Simrishamn bath tariff section");
  const table=section.parent().find("table");
  if(table.length!==1) throw Error("Missing unique Simrishamn tariff table");
  const rows=table.find("tr").toArray().map(row=>$(row).children("th,td").toArray().map(node=>normal($(node).text())));
  if(rows[0]?.length!==3||!rows[0][2].includes("Privatpersoner, företag, övriga föreningar")||!rows[0][2].includes("Kostnad 2027")||
      rows[1]?.[0]!==(spec.outdoor?"Maximalt belopp på engångsbesök på badanläggning. Entré uttages vid ett tillfälle per dag.*":"Entré uttages vid ett tillfälle per dag")) throw Error("Wrong Simrishamn current public price table");
  if(spec.outdoor&&!normal(panel.text()).includes("Föreningsdriven verksamhet genom avtal beslutar själv om avgiftsuttag under förutsättning at angivet maxbelopp ej överskrids.")) throw Error("Missing municipal maximum-rate scope");
  const names=spec.outdoor?[
    "Entré vuxen över 19 år","Entré barn/ungdom 4–18 år","Entré barn 0–3 år","Senior (från 65 år)",
    "Familjebiljett, 3 personer varav max 1 vuxen","Familjebiljett, 4 personer, varav max 2 vuxna","Familjebiljett, 5 personer, varav max 2 vuxna"
  ]:[
    "Entré vuxen över 19 år","Entré barn/ungdom 4-18 år","Entré barn 0-3 år","Entré senior (från 65 år)",
    "Familjebiljett, 3 personer varav max 1 vuxen","Familjebiljett, 4 personer varav max 2 vuxna","Familjebiljett, 5 personer varav max 2 vuxna"
  ];
  const labels=["Vuxen över 19 år","Barn/ungdom 4–18 år","Barn 0–3 år","Senior (från 65 år)","Familj (3 personer, högst 1 vuxen)","Familj (4 personer, högst 2 vuxna)","Familj (5 personer, högst 2 vuxna)"];
  return names.map((name,i)=>{
    const matches=rows.filter(row=>row[0]===name);
    const price=matches.length===1&&matches[0].length===3&&/^(\d+) (?:kronor|kr)$/u.exec(matches[0][2]);
    if(!price) throw Error("Missing exact Simrishamn public admission row");
    return labels[i]+" – "+(spec.outdoor?"högst ":"")+price[1]+" kr";
  });
}
export async function collectSimrishamn2027Admission(rule,read,today) {
  const spec=checkedRule(rule);
  if(!knownDate(today))return {prices:[],terms:[]};
  if(today>rule.validTo)return {prices:[],terms:[]};
  const prices=tariffRows(await read(rule.url),spec);
  if(spec.outdoor){
    const $=load(await read(outdoorSite));
    if($("link[rel=canonical]").length!==1||new URL($("link[rel=canonical]").attr("href"),outdoorSite).href!==outdoorSite||isNamed($,"h1","Friluftsbad").length!==1)throw Error("Wrong municipal outdoor venue page");
    const body=normal($("main").text());
    if(!body.includes("Tobisviksbadet är öppet under sommarsäsongen")||!body.includes("Tobisvägen 1, Simrishamn")||!body.includes("Hammenhögsbadet är vanligtvis öppet under sommarsäsongen")||!body.includes("Flisens väg 9, 276 50 Hammenhög")||!body.includes("Sankt Olofs IF sköter Sankt Olofsbadet"))throw Error("Missing exact named outdoor municipal scope");
    return {prices,terms:["Beslutade högsta entrébelopp 2027 för kommunala friluftsbad under utomhussäsong; inte bekräftade kassapriser. Entré uttas vid ett tillfälle per dag. Kontrollera pris och om badet öppnar inför besök.",...(rule.simrishamnVenue==="hammenhogsbadet"?["Badet höll stängt hela sommaren 2026 på grund av vattenläcka och reparationsarbeten. Taxan innebär inte att öppning 2027 har bekräftats."]:[])]};
  }
  return {prices,terms:["Beslutad kommunal entrétaxa 2027; entré uttages vid ett tillfälle per dag."]};
}
