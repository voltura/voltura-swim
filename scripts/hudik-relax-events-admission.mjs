import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const hudikRelaxEventUrl = "https://hudiksvall.se/Sidor/Uppleva-och-gora/Bada/Nyhetsarkiv---Bada/Nyheter---Bada/2026-10-01-Relaxkvallar-pa-vara-badhus.html";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i]";
const events = {
  "hudik-bad-relax": {
    heading: "Hudik Bad & Relax", id:"h-HudikBadRelax",
    details: ["Datum: 29 oktober och 26 november 2026 samt 28 januari och 25 februari 2027",
      "Tid: klockan 16.00–20.00", "Bastusittningar med aufguss: klockan 17.00, 18.00 och 19.00",
      "Pris: 250 kronor","Åldersgräns: från 16 år"],
    dates: {"2027-01-28":"28 januari","2027-02-25":"25 februari"},
    time:"16.00–20.00. Aufguss 17.00, 18.00 och 19.00.",price:250
  },
  "delsbo-simhall": {
    heading:"Delsbo simhall",id:"h-Delsbosimhall",
    details:["Datum: 19 november 2026 och 18 mars 2027",
      "Tid: klockan 17.00–20.00, insläpp klockan 16.30–17.00",
      "Bastusittningar med aufguss: klockan 17.30 och 18.30","Pris: 140 kronor","Åldersgräns: från 16 år"],
    dates:{"2027-03-18":"18 mars"},
    time:"17.00–20.00, insläpp 16.30–17.00. Aufguss 17.30 och 18.30.",price:140
  }
};
export function isHudikRelaxRule(facility,section,rule) {
  const event=Object.hasOwn(events,facility)&&events[facility];
  const date=event&&Object.hasOwn(event.dates,rule.validTo)&&event.dates[rule.validTo];
  return Boolean(date&&section===facility&&rule.hudikRelaxVenue===facility&&
    rule.format==="hudikRelaxEvent2027"&&rule.url===hudikRelaxEventUrl&&
    rule.title==="Relaxkväll "+date+" 2027 – förbokning"&&
    rule.caption===event.heading+" – särskild relaxkväll"&&rule.validFrom==="2027-01-01");
}
export function parseHudikRelaxEvent(html,rule,today) {
  if(!isHudikRelaxRule(rule.hudikRelaxVenue,rule.hudikRelaxVenue,rule)||
      today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Hudik relax event rule");
  const $=load(html);
  const c=$("head link[rel=canonical]").attr("href");
  if($("head link[rel=canonical]").length!==1||!c||!URL.canParse(c,rule.url)||new URL(c,rule.url).href!==rule.url||
     $("base,meta[http-equiv=refresh i]").length)throw Error("Unexpected Hudik relax source");
  $(hidden).remove();
  if($("main h1").length!==1||normal($("main h1").text())!=="Relaxkvällar på våra badhus")throw Error("Missing Hudik relax event title");
  const booked="Under relaxkvällarna är badet endast öppet för dig som har bokat plats.";
  const opening="Bokningen öppnar fyra veckor före respektive relaxkväll. Din bokning är bindande och betalas direkt via Swish.";
  const closing="Du kan avboka och få pengarna tillbaka fram till sju dagar före relaxkvällen. Anmälan stänger 48 timmar före relaxkvällen.";
  const anchor=$("main h2#h-Bokadinplats"), body=anchor.parent();
  if(anchor.length!==1||normal(anchor.text())!=="Boka din plats"||!body.is(".sv-text-portlet-content")||
     normal(body.children("p").first().text())!==booked||normal(anchor.next("p").text())!==opening||
     normal(anchor.next("p").next("p").text())!==closing)throw Error("Missing Hudik relax booking conditions");
  // Independent venue scope. A changed or withdrawn event at one badhus
  // must not suppress the other venue's still-valid exact event.
  const event=events[rule.hudikRelaxVenue],date=event.dates[rule.validTo];
  const h=$("main h2#"+event.id),detail=h.next("p").clone();
  detail.find("br").replaceWith("|");
  if(h.length!==1||normal(h.text())!==event.heading||h.parent().get(0)!==body.get(0)||
     normal(detail.text())!==event.details.join("|"))throw Error("Missing exact Hudik relax event details");
  return {prices:["Förbokad relaxkväll "+date+" 2027 (från 16 år) – "+event.price+" kronor"],terms:[
    event.heading+" "+date+" 2027 kl. "+event.time+" Under relaxkvällen krävs bokad plats; det är inte ordinarie badentré.",
    "Bokning öppnar fyra veckor före, stänger 48 timmar före. Bindande bokning betalas direkt med Swish; återbetalning vid avbokning senast sju dagar före. Kontrollera ledig plats."
  ]};
}
