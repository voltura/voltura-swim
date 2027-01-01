import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

const base="https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/";
const dayUrl=base+"Oppettider--priser/Pris-engangsbesok.html";
const products={
  bath:{ url:dayUrl, title:"Priser och badentré", heading:"Ordinarie badentré – engångsbesök", count:4, page:"Pris engångsbesök" },
  baby:{ url:dayUrl, title:"Babybad drop-in", heading:"Babybad drop-in (inte ordinarie badentré)", count:1, page:"Pris engångsbesök" },
  water:{ url:base+"Traning--motionssim/Vattentraning.html", title:"Vattenträning drop-in – våren 2027", heading:"Vattengympa och cirkelträning, drop-in", count:2, page:"Vattenträning", to:"2027-04-29" },
  relax:{ url:base+"Relax--avkoppling/Relaxkvallar-drop-in.html", title:"Relaxkväll drop-in – engångsbesök", heading:"Relaxkväll för vuxna från 18 år", count:1, page:"Relaxkvällar drop in" },
  family:{ url:base+"Relax--avkoppling/Familjerelax-drop-in.html", title:"Familjerelax drop-in", heading:"Familjerelax (sista fredagen i månaden)", count:3, page:"Familjerelax drop in" },
};
const exact=($,scope,text)=>$(scope).filter((_,e)=>normal($(e).text())===text);
function requireText($,scope,text) {
  if(exact($,scope,text).length!==1)throw Error("Missing Oxievångsbadet product scope: "+text);
}
function block($,name) {
  const h=exact($,"main h2",name);
  if(h.length!==1||!h.parent().is(".sv-text-portlet-content"))throw Error("Missing Oxievångsbadet product heading");
  return h.parent();
}
function rows($,panel,headers,label) {
  const table=panel.children("table");
  const values=table.find("tr").toArray().map(e=>$(e).children("th,td").toArray().map(c=>normal($(c).text())));
  const matches=values.slice(1).filter(row=>row[0]===label);
  if(table.length!==1||values[0]?.join("|")!==headers.join("|")||matches.length!==1||matches[0].length!==headers.length)
    throw Error("Unexpected Oxievångsbadet product rows");
  return matches[0].slice(1);
}
function price(s,allowFree=false) {
  if(!/^(?:0|[1-9]\d*) kr$/u.test(s)||(!allowFree&&s==="0 kr"))throw Error("Unexpected Oxievångsbadet admission amount");
  return s;
}
function rates(names,values,allowFree=false) {
  return names.map((name,index)=>name+" – "+price(values[index],allowFree));
}
export function parseOxieAdmission(html,rule,today) {
  const item=products[rule.oxieProduct];
  if(!item||rule.url!==item.url||rule.title!==item.title||rule.heading!==item.heading||
    rule.requiredPriceRows!==item.count||rule.validFrom!=="2027-01-01"||rule.validTo!==(item.to??"2027-12-31"))
    throw Error("Unexpected Oxievångsbadet admission owner");
  if(today<rule.validFrom||today>rule.validTo)return {prices:[],terms:[]};
  const $=load(html);$("[hidden],[aria-hidden=true i],[inert],template,noscript").remove();
  const updated=$("main time");
  const date=updated.attr("datetime")?.slice(0,10);
  if($("head link[rel=canonical]").length!==1||$("head link[rel=canonical]").attr("href")!==item.url||
    exact($,"main h1",item.page).length!==1||normal($("title").text())!==item.page+" - Malmö stad"||
    updated.length!==1||normal(updated.text())!==date||!/^202[67]-\d\d-\d\d$/u.test(date??"")||date>today||
    (rule.oxieProduct!=="water"&&date<"2027-01-01"))throw Error("Missing current Oxievångsbadet product edition");
  if(rule.oxieProduct==="bath"||rule.oxieProduct==="baby"){
    requireText($,"main p","Du får tillgång till Oxievångsbadets bassänger.");
    const panel=block($,"Pris för bad"), headers=["Engångsbesök","Vuxen 18+","Ungdom 12–17","Barn 4–11","Barn 0–3"];
    if(rule.oxieProduct==="bath"){
      return {prices:rates(headers.slice(1),rows($,panel,headers,"Bad"),true),
        terms:["Ordinarie engångsentré, inte särskild dagtidsrabatt."]};
    }
    const baby=rows($,panel,headers,"Babybad drop-in");
    if(baby.slice(0,3).join("|")!=="Entrépris|-|-")throw Error("Missing babybad adult entry condition");
    return {prices:rates(["Barn 0–3"],[baby[3]]),terms:["Vuxen betalar entrépris enligt operatören. Babybad drop-in är en separat aktivitet; kontrollera aktivitetstider."]};
  }
  if(rule.oxieProduct==="water"){
    requireText($,"main p","Vårens schema gäller vecka 3–17, från 18 januari till 29 april 2027.");
    requireText($,"main p","Observera att det inte går att boka något av våra pass. Anmälan och betalning sker direkt i receptionen.");
    requireText($,"main p","Gäller för vattengympa och cirkelträning. Vårterminen avser vecka 3–17.");
    const headers=["Pris för vattenträning","Vuxen 18+","Ungdom 12–17"];
    return {prices:rates(headers.slice(1),rows($,block($,"Pris för vattenträning"),headers,"Drop-in")),
      terms:["Vårens aktivitetsschema 18 januari–29 april 2027. Ingen förbokning; anmälan och betalning direkt i receptionen."]};
  }
  if(rule.oxieProduct==="relax"){
    requireText($,"main p","Unna dig en skön stund med både avkoppling och motion. Simma till lugn musik och levande ljus och koppla av med bastu i saunaträdgården. Kvällarna hålls från augusti till maj.");
    requireText($,"main p","Onsdagar och fredagar (helgfria dagar), klockan 16.30–20.30.");
    requireText($,"main p","Inställt sista fredagen i varje månad då vi erbjuder familjerelaxkväll istället.");
    if(!$("main p").toArray().some(e=>normal($(e).text()).startsWith("Badet öppnar upp dörrarna enbart för er relaxgäster, 18 år eller äldre.")))
      throw Error("Missing adults-only relax entry condition");
    const headers=["Pris för relaxkväll","Vuxen 18+"];
    return {prices:rates(headers.slice(1),rows($,block($,"Pris för relaxkväll"),headers,"Engångsbesök")),
      terms:["Relaxkvällar augusti–maj: helgfria onsdagar och fredagar kl. 16.30–20.30, inte sista fredagen i månaden. Separat relaxentré, endast 18+."]};
  }
  requireText($,"main p","Välkommen till våra mysiga familjerelaxkvällar! Ta med familjen och skapa nya avkopplande traditioner. Ingen föranmälan krävs – bara kom som ni är!");
  requireText($,"main p","Den sista fredagen varje månad har vi relaxkväll där hela familjen är välkommen. En skön stund där stora och små kan njuta av bad och bastu.");
  if(!$("main p").toArray().some(e=>normal($(e).text()).startsWith("Badet är endast öppet för relaxgäster under kvällen.")))throw Error("Missing family relax-only scope");
  const list=block($,"Pris").children("ul");
  const data=list.children("li").toArray().map(e=>normal($(e).text()));
  const labels=["Vuxen (från 18 år): ","Ungdom (12-17 år): ","Barn (4-11 år): "];
  if(list.length!==1||data.length!==3||!labels.every((label,i)=>data[i].startsWith(label)))throw Error("Missing exact family relax audience rows");
  return {prices:rates(["Vuxen från 18 år","Ungdom 12–17 år","Barn 4–11 år"],data.map((text,i)=>text.slice(labels[i].length))),
    terms:["Familjerelax sista fredagen i månaden. Ingen föranmälan; endast relaxgäster. Kontrollera aktuellt tillfälle."]};
}
