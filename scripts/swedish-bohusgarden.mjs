import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { makeGroup } from "./swedish-timetable.mjs";

const url = "https://bohusgarden.se/sv/spa";
export const bohusIds = ["bohusgarden-spa","bohusgarden-poolomrade"];
const normal = value => String(value ?? "").normalize("NFC").replace(/\s+/gu," ").trim();
const title = "Spa på Västkusten, mitt i Bohuslän - nära Göteborg | Bohusgården";
const from = "2026-12-16", to = "2027-01-31";
const commonProof = [
  "I vårt helt nyrenoverade spa har vi 16-års åldersgräns.",
  "Här hittar du en lite grundare pool, en varm och en kall källa, fotbad, klassisk bastu, ångbastu, solterapi och ett rum för ljusterapi.",
  "I vårt poolområde hittar du en stor pool, jacuzzi, varma källor utomhus, en klassisk bastu, en IR-bastu, solterapi och ett relaxrum.",
  "Till poolområdet är barn i alla åldrar välkomna i målsmans sällskap.",
  "I vårt spa och poolområde har vi slot-tider på 2,5 h.",
  "Tider: 13.00-15.30, 15.45-18.15 eller 18.30-21.00",
  "Tiden 18.30-21.00 är det 16-års gräns i poolområdet. Spa har 16- års gräns alla tider",
  "För dig som övernattande privatgäst som köpt rum och frukost eller ett paket där entré till spa & poolområde inte ingår",
  "Pris 295:-/vuxen. 75:-/barn/ungdom 6-15 år.",
  "Endast entré till poolområde, ej tillgång till spa som har 16-årsgräns",
  "För våra övernattande konferensgäster ingår entré till spa & poolområdet.",
  "Vi erbjuder inte dagspa. Poolområde och spa är endast för övernattande gäster.",
];
const maintenanceProof = [
  "Under perioden 16 december till och med 31 januari genomför vi tekniskt underhåll av våra poolanläggningar. Den stora poolen och bubbelpoolen är därför tillfälligt stängda.",
  "Vårt spa håller öppet som vanligt och även bastu, relaxrum och takbaljor i poolområdet är tillgängliga.",
  "Barn under 16 år är välkomna till spa under dagens första pass, kl. 13.00–15.30. De två senare passen är reserverade för gäster från 16 år.",
];
function readBohus(html, sourceUrl, today) {
  if (sourceUrl !== url) throw Error("Incorrect Bohusgården source");
  const $=load(html);
  const a=nordicPageFingerprint(html,url);
  const visible=$("main").clone().find("script,style,template,noscript,[hidden],[aria-hidden=true i],[inert]").remove().end();
  const heads=visible.find("h3").map((_,e)=>normal($(e).text())).toArray();
  if (a.title!==title || $("link[rel=canonical]").attr("href")!==url || $("main").length!==1 ||
      ["SPA","POOLOMRÅDE","INFO & PRISER"].some(h=>heads.filter(x=>x===h).length!==1) ||
      commonProof.some(x=>!a.text.includes(x))) throw Error("Missing exact Bohusgården area, slots or overnight terms");
  const hasNotice=maintenanceProof.every(x=>a.text.includes(x));
  if (today>=from && today<=to && !hasNotice) throw Error("Changed Bohusgården January maintenance edition");
  return {maintenance:today>=from&&today<=to&&hasNotice,hasNotice};
}
function scope(id) {
  if (!bohusIds.includes(id)) throw Error("Incorrect Bohusgården section");
  return id===bohusIds[0];
}
export function parseBohusgardenSlots($,venue,source,today) {
  const spa=scope(venue.id), edition=readBohus($.html(),source.url,today);
  if (venue.url!==url || venue.facilityId!=="bohusgarden" || venue.groups.length!==1) throw Error("Incorrect Bohusgården registration");
  const makeWindows=temporary=>[[780,930],[945,1095],[1110,1260]].map(([start,end],i)=>({
    start,end,restricted:true,note:spa?(temporary&&i===0?"Endast hotellgäster; tillfälligt även barn under 16 år":"Endast hotellgäster från 16 år"):(i===2?"Endast hotellgäster från 16 år":"Endast hotellgäster; barn med målsman"),
  }));
  const g=makeGroup(venue.groups[0],Array.from({length:7},()=>makeWindows(false)),source);
  const exceptions=spa&&edition.maintenance?[{from:today>from?today:from,to,label:g.label,kind:g.kind,intervals:makeWindows(true)}]:[];
  const notices=[];
  if(!spa&&edition.maintenance)notices.push({from,to,text:"Tekniskt underhåll: den stora poolen och bubbelpoolen är tillfälligt stängda. Bastu, relaxrum och takbaljor i poolområdet är tillgängliga. Spaavdelningen har öppet under separata pass.",url,unavailableAmenities:["hotTub"]});
  if(spa&&edition.maintenance)notices.push({from,to,text:"Under underhållsperioden får barn under 16 år besöka spaet under första bokningspasset 13.00–15.30. Senare pass är från 16 år. Endast hotellgäster; barnets avgift för tillfälligt spa är inte angiven.",url});
  return {hours:[g],exceptions,notices,reservationOnly:true};
}
export function scopeBohusgardenSection($,venue,section,source,today) {
  const spa=scope(venue.id),edition=readBohus($.html(),source.url,today);
  section.visit={notes:[
    "Spa och poolområde är endast för övernattande hotellgäster; inget dagspa. Förbokade pass om 2,5 timmar. Hotellet tilldelar närmaste lediga tid vid fullbokning, ingen platsgaranti.",
    spa?"Den separata spaavdelningen har grundare relaxpool, varm och kall källa, fotbad, klassisk bastu, ångbastu samt ljusterapi. Ordinarie åldersgräns 16 år.":"Poolområdet har stor pool, jacuzzi, varma utomhuskällor, klassisk bastu, IR-bastu, solterapi och relaxrum. Barn med målsman välkomna, men sista passet från 16 år.",
    spa?"Under underhållet av poolområdet 16 december 2026–31 januari 2027 får barn under 16 år besöka spaet under första passet 13.00–15.30; senare pass från 16 år. Barnets tillfälliga spaavgift anges inte.":"Hotellet anger tekniskt underhåll 16 december 2026–31 januari 2027. Stora poolen och bubbelpoolen är stängda under perioden; bastu, relaxrum och takbaljor tillgängliga. Ingen garanterad återöppning anges.",
    "För övernattande konferensgäster ingår entré till båda avdelningarna. Lån av badrock till vuxna ingår; ta med egna rena tofflor. Hotellgymmet finns separat i byggnad Nansen.",
  ],links:[{title:"Bokning och gästinformation",url:"https://bohusgarden.se/sv/gastinformation"}]};
  if(!edition.hasNotice)section.visit.notes.splice(2,1);
  // The explicitly named outdoor hot springs/rooftop tubs belong to the pool
  // area, not the separate spa. Current owner Swedish/English pages and independent
  // spa guide corroborate this plural group; do not assign a quantity or any dimensions.
  // Owner https://bohusgarden.se/sv/spa verified 2027-01-02T02:16:03.495Z article SHA e68575523a409e038a6a99a73e4758a824c9cd574ce8fdabd4ab9950437220bd;
  // https://bohusgarden.se/en/spa 2027-01-02T02:16:03.823Z SHA 90434a754e3b35791bf88bb88451d0ba1a5b0851eb03f7fef94117fc6848e90a;
  // https://spabadguide.se/spa/bohusgarden/ 2027-01-02T02:16:04.881Z SHA b7d955ef61414fbb6b234425f22e68bb094540a711c3fe0818296bd81c79996e.
  section.pools=spa?[{name:"Grundare relaxpool",kind:"leisure"},{name:"Varm källa",kind:"leisure"},{name:"Kall källa",kind:"leisure"}]:[{name:"Stor pool",kind:"leisure"},{name:"Jacuzzi",kind:"leisure"},{name:"Varma utomhuskällor / takbaljor (antal ej angivet)",kind:"leisure"}];
  for (const key of ["sauna","relaxArea"]) section.amenities[key]={available:true,source};
  if(!spa)section.amenities.hotTub={available:true,source,guidance:edition.hasNotice?"Jacuzzi i poolområdet dokumenterad; tillfälligt stängd under underhåll 16 december 2026–31 januari 2027. Kontrollera aktuell drift före besök.":"Jacuzzi i poolområdet dokumenterad; kontrollera aktuell tillgång."};
}
export function bohusgardenAdmission(html,rule,today) {
  const spa=scope(rule.bohusVenue),edition=readBohus(html,rule.url,today);
  return {prices:["Vuxen – tillägg 295 kr för övernattande gäst",...(!spa?["Barn/ungdom 6–15 år – 75 kr (endast poolområdet)"]:[])],
    terms:["Endast för övernattande gäster; inget dagspa. Tillägg när entré inte ingår i hotellbokningen. Kontakta hotellet före ankomst för lediga pass.",
      "Övernattande konferensgäster: entré till spa och poolområde ingår.",
      ...(spa&&edition.maintenance?["Tillfällig möjlighet för barn under 16 år i första spapasset till och med 31 januari 2027; barnets spaavgift anges inte."]:[])]};
}
