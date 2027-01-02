import {load} from "cheerio";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
const venue="riksgransen-spa",spa="https://riksgransen.se/utbud-upplevelser/aktiviteter-aventyr/spa-wellness/",hot="https://riksgransen.se/aktivitet/private-hot-tub-3615-352/",yoga="https://riksgransen.se/aktivitet/yoga-45-min/",winter="https://riksgransen.se/om-oss/oppettider-vintersasong/";
const norm=x=>String(x??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i]';
const visible=(n,$)=>n.length===1&&!n.add(n.parents()).toArray().some(x=>$(x).is(hidden));
export const riksgransenRule157={url:spa,title:"Spaentré – yoga och privat badtunna",format:"riksgransenPartial157",
 heading:"Bokningsalternativ inför vintersäsongen 2027",prices:true,requiredPriceRows:2,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-23"};
export function isRiksgransenRule157(f,s,r){return f===venue&&s===venue&&Object.entries(riksgransenRule157).every(([k,v])=>r?.[k]===v);}
export function verifyRiksgransenMain157(html){
 // Reviewed native article SHA256 49f6ac72868c4d54dfde8d12089f78334eb96d81cfb7fa36809ae1a6e8f5149f.
 const a=swedishAmenityArticle(html,spa),$=load(html);
 const named=$("h2").filter((_,e)=>norm($(e).text())==="Privat Badtunna"&&visible($(e),$));
 const card=named.parent().parent(),link=card.find("a[href]").filter((_,e)=>$(e).attr("href")===hot&&norm($(e).text())==="Läs mer"&&visible($(e),$));
 const yogaLinks=$("a[href]").filter((_,e)=>$(e).attr("href")===yoga&&norm($(e).text())==="Läs mer"&&visible($(e),$));
 const proof=$("p").filter((_,e)=>norm($(e).text()).includes("För yoga ingår entré till Relaxen med pool, bubbelpool och bastu")&&norm($(e).text()).includes("lån av badrock och handduk")&&visible($(e),$));
 if(a.title!=="Spa & Wellness - Riksgränsen"||a.canonical!==spa||!a.text.includes("Badtunnor utomhus bokas separat.")||
   named.length!==1||card.length!==1||link.length!==1||!norm(card.text()).includes("1050:-")||yogaLinks.length<1||proof.length<1||
   !a.text.includes("Med reservation för ändringar inför vintersäsongen 2026."))throw Error("Changed Riksgränsen spa offering");
}
export function verifyRiksgransenHot157(html){
 // Reviewed native article SHA256 a602f2680761add6eda04f20fa630064ce9f549cdc5aed06a9025df175176db5.
 const a=swedishAmenityArticle(html,hot),$=load(html);
 const heading=$("h1").filter((_,e)=>norm($(e).text())==="Privat Badtunna"&&visible($(e),$));
 const area=$("#more-information .accordion"),toggle=area.find("label.accordion-toggle").filter((_,e)=>norm($(e).text())==="Mer information"&&visible($(e),$));
 const input=area.find("input.accordion-toggle-field");
 const p=area.find(".accordion-inner p").filter((_,e)=>norm($(e).text())==="Pris: 1 050 kr per tunna och timme (entré tillkommer)"&&visible($(e),$));
 if(a.title!=="Privat Badtunna - Riksgränsen"||a.canonical!==hot||heading.length!==1||area.length!==1||toggle.length!==1||
   input.length!==1||!input.attr("id")||toggle.attr("for")!==input.attr("id")||p.length!==1||
   !a.text.includes("Plats för 8 personer i varje tunna.")||!a.text.includes("Tidsåtgång: 1 timme"))throw Error("Changed Riksgränsen hot-tub fee");
}
export function verifyRiksgransenYoga157(html){
 // Reviewed native article SHA256 207e721d1f94ed073498a560505aa29489feac5532541f2d9863d943ae248a1b.
 const a=swedishAmenityArticle(html,yoga),$=load(html);
 const h=$("h1").filter((_,e)=>norm($(e).text())==="Yoga 45 min"&&visible($(e),$));
 if(a.title!=="Yoga 45 min - Riksgränsen"||a.canonical!==yoga||h.length!==1||!a.text.includes("Mötesplats: Riksgränsen Spa & Sauna"))throw Error("Changed Riksgränsen yoga scope");
 // Price in the activity card is not promoted to a current seasonal tariff:
 // the booking availability and inclusion at that price are not resolved.
}
export function verifyRiksgransenWinter157(html){
 // Reviewed native article SHA256 cce0f8e8342bb063aa7f54087998b2074d9aa06895c6a9230c84fd54a3ace95a.
 const a=swedishAmenityArticle(html,winter),$=load(html);
 const h=$("h1").filter((_,e)=>norm($(e).text())==="Vintersäsongen 2027, 18 feb – 23 maj."&&visible($(e),$));
 const caption=$("caption").filter((_,e)=>norm($(e).find("h2").text())==="Riksgränsen Spa & Sauna"&&visible($(e),$));
 if(a.title!=="Öppettider vintersäsongen 2026 - Riksgränsen"||a.canonical!==winter||h.length!==1||caption.length!==1||
  !norm(caption.parent().text()).includes("15:00 - 21:00")||!a.text.includes("Barn-SPA Onsdag & Fredag 16:00 - 18:00"))throw Error("Changed Riksgränsen 2027 spa season");
}
export async function collectRiksgransen157(rule,fetchOfficial,today){
 if(!isRiksgransenRule157(venue,venue,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Riksgränsen season");
 const [s,h,y,w]=await Promise.all([fetchOfficial(spa),fetchOfficial(hot),fetchOfficial(yoga),fetchOfficial(winter)]);
 verifyRiksgransenMain157(s);verifyRiksgransenHot157(h);verifyRiksgransenYoga157(y);verifyRiksgransenWinter157(w);
 return {prices:["Yoga: entré till Relaxen ingår enligt spaets erbjudande","Privat utomhusbadtunna: 1 050 kr/tunna och timme, spaentré tillkommer"],terms:[
   "Detta är publicerade särskilda alternativ, inte ordinarie dagspapris för 2027. De ordinarie avgifterna är märkta med reservation inför 2026 och behöver bekräftas med anläggningen.",
   "Yogaerbjudandet anger tillträde till Relaxen med inomhuspool, bubbelpool och bastu samt lån av badrock och handduk. Kontrollera aktuellt yogapris och lediga datum.",
   "Tillägg för privat utomhusbadtunna avser en tunna i en timme; högst åtta personer ryms enligt produktbeskrivningen. Den separata spaentrén ingår inte. Operatörens vintersäsong 2027 anges 18 februari–23 maj."
 ]};
}
