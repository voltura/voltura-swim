import {load} from "cheerio";

const url="https://motionera.stockholm/trana-gymma-simma/priser/";
const clean=v=>v.replace(/\s+/gu," ").trim();
const hidden="[hidden],[aria-hidden=true i],[inert],template,script,style,[style*='display:none' i],[style*='display: none' i]";
const visible=($,n)=>!$(n).closest(hidden).length;
const labels=["Vuxna","Vuxna, reducerat pris","Barn och ungdom 4–19 år"];
const reduced="Reducerat pris gäller för studerande, pensionärer, arbetslösa och dig som har fysisk aktivitet på recept eller sjuk- eller aktivitetsersättning. Intyg krävs. Kortet är personligt.";
export function parseStockholmSwimPasses(html,rule){
  if(rule.url!==url||!["including","other"].includes(rule.stockholmSwimPassTier))throw Error("Invalid Stockholm swim pass rule");
  const $=load(html);
  if($("link[rel=canonical]").attr("href")!==url||clean($("main h1").text())!=="Priser"||
     !$("main p").toArray().some(n=>visible($,n)&&clean($(n).text())==="Alla våra kort gäller även för entré till våra utomhusbassänger.")||
     !$("main p").toArray().some(n=>visible($,n)&&clean($(n).text())==="All försäljning sker i simhallens reception.")||
     !$("main li").toArray().some(n=>visible($,n)&&clean($(n).text())===reduced))
    throw Error("Stockholm swim card terms not verified");
  const section=$("main .section").filter((_,n)=>visible($,n)&&clean($(n).children("h2").text())==="Bad och simning");
  if(section.length!==1)throw Error("Missing Stockholm swim tariff section");
  function panel(name){
    const button=section.find("button.accordion-item__header").filter((_,n)=>visible($,n)&&clean($(n).text())===name);
    const id=button.attr("aria-controls"),body=button.next(".accordion-item__body");
    // Its accordion body starts visually collapsed but is publicly available
    // through this exact paired control; hidden, detached or duplicate bodies
    // are not acceptable.
    if(button.length!==1||!/^accordion_[a-f0-9]{32}$/u.test(id??"")||body.length!==1||body.attr("id")!==id||
       $('[id="'+id+'"]').length!==1||!visible($,body[0]))throw Error("Missing paired Stockholm swim tariff panel");
    return body;
  }
  function rates(body,caption,label){
    const table=body.find("table").filter((_,n)=>visible($,n)&&clean($(n).children("caption").text())===caption);
    if(table.length!==1)throw Error("Missing Stockholm swim pass caption");
    const rows=table.find("tr").toArray().filter(n=>visible($,n)&&$(n).children("td").length===2);
    if(rows.length!==labels.length)throw Error("Incomplete Stockholm swim pass tariff");
    return rows.map((row,i)=>{
      const cells=$(row).children("td"),audience=clean(cells.eq(0).text()),price=clean(cells.eq(1).text());
      if(audience!==labels[i]||!/^\d{1,3}(?: \d{3})* kr$/u.test(price))throw Error("Unknown Stockholm swim pass row");
      return label+" – "+audience+" – "+price;
    });
  }
  const clips=panel("Klippkort, 10 gånger"),annual=panel("Årskort, bad");
  if(!clips.find("p").toArray().some(n=>visible($,n)&&clean($(n).text())==="Korten är giltiga i 2 år från inköpsdatum."))
    throw Error("Missing Stockholm clip card validity");
  const prices=rates(clips,"Alla simhallar (inklusive Eriksdalsbadet)","10 bad, inkl. Eriksdalsbadet");
  if(rule.stockholmSwimPassTier==="other")prices.push(...rates(clips,"Alla simhallar förutom Eriksdalsbadet","10 bad, ej Eriksdalsbadet"));
  prices.push(...rates(annual,"Alla simhallar","Årskort, alla simhallar"));
  return {prices,terms:["Klippkort giltigt i två år från inköpsdatum. Kort säljs i simhallarnas receptioner.","Alla kort gäller även för entré till stadens utomhusbassänger.",reduced]};
}
