import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
const syssle = "https://torsby.se/upplevagora/idrottmotionochfriluftsliv/simhallarbadhus/sysslebacksbadet/vattentraningpasysslebacksbadet.4.6951d58c158d286ef27145f8.html";
const amal = "https://amal.se/uppleva-och-gora/idrott-friluftsliv-och-lek/simhall/grupptraning";
const saffle = "https://saffle.se/uppleva-och-gora/idrott-friluftsliv-och-lek/saffle-simhall/vattentraning.html";
const offers = {
  syssle: {id:"sysslebacksbadet", url:syssle, title:"Vattenträning våren 2027 – separat träningsavgift", validTo:"2027-06-30"},
  amal: {id:"amals-simhall", url:amal, title:"Aquapower vecka 3–11 2027 – separat träningsavgift", validTo:"2027-03-16"},
  saffle: {id:"saffle-simhall", url:saffle, title:"Vattenträning från vecka 3 – separat träningsavgift", validTo:"2027-12-31"},
  saffleEvent: {id:"saffle-simhall", url:saffle+"#TRANINGSEVENT", title:"Träningsevent 16 januari 2027", validTo:"2027-01-16"},
};
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,noscript,template,[style*='display:none' i],[style*='display: none' i],[style*='visibility:hidden' i],[style*='visibility: hidden' i],[style*='line-through' i]";
export function isSpringWaterTrainingRule(facilityId, sectionId, rule) {
  const product=offers[rule.trainingProduct];
  return Boolean(product && facilityId===product.id && sectionId===product.id &&
    rule.format==="springWaterTraining2027" && rule.url===product.url && rule.title===product.title &&
    rule.validFrom==="2027-01-01" && rule.validTo===product.validTo);
}
function exactBlock($,selector) {
  const block=$(selector).filter((_,node)=>!$(node).closest(hidden).length);
  if(block.length!==1)throw Error("Missing unique public water training block");
  return block.clone().find(hidden).remove().end();
}
function textLines($,block,selector) {
  return block.find(selector).toArray().flatMap(node=>{
    const item=$(node).clone();
    item.find("br").replaceWith("\n");
    return item.text().split("\n").map(normal).filter(Boolean);
  });
}
function requireRows(rows,exact) {
  if(!exact.every(line=>rows.filter(row=>row===line).length===1))throw Error("Missing reviewed water training terms");
}
export function parseSpringWaterTraining(html,rule) {
  const product=offers[rule.trainingProduct];
  if(!product||!isSpringWaterTrainingRule(product.id,product.id,rule))throw Error("Unexpected water training rule");
  const $=load(html);
  if($("base,meta[http-equiv=refresh i]").length||$("link[rel=canonical]").length!==1||
    $("link[rel=canonical]").attr("href")!==new URL(product.url).pathname)throw Error("Unexpected public water training page");
  // The June 30 limit for the undated spring programme is an evidence
  // retirement boundary, not a published final class date.
  if(rule.trainingProduct==="syssle"){
    const block=exactBlock($,"#svid12_6951d58c158d286ef2714784 .sv-text-portlet-content");
    const rows=textLines($,block,"h2,li");
    const start=rows.indexOf("Vattenträning våren 2027"),end=rows.indexOf("Vattengympa för seniorer och daglediga");
    if(start!==0||end!==4)throw Error("Missing separate Sysslebäck spring programme");
    requireRows(rows.slice(start,end),["Vattenträning våren 2027","Onsdagar kl. 14.00.","50 kr/gång + entréavgift eller årskort.","Totalt 16 gånger, 490 kr/termin + entréavgift eller årskort."]);
    return {prices:["Vattenträning – 50 kr/gång + entréavgift eller årskort","Vattenträning, 16 tillfällen – 490 kr/termin + entréavgift eller årskort"],
      terms:["Vårterminen 2027: onsdagar kl. 14.00. Kontakta badet för frågor eller anmälan. Inga exakta start- eller slutdatum anges för gruppen. Detta är träningsavgifter, inte ordinarie badentré."]};
  }
  if(rule.trainingProduct==="amal"){
    const block=exactBlock($,"#svid12_3327181f193decda692a81ea .sv-text-portlet-content");
    const reserve=exactBlock($,"#svid12_5db95c3d19c986bbd1ba9712 .sv-text-portlet-content");
    requireRows(textLines($,block,"h2,p"),["Aquapower","Tisdagar vecka 3 - 11, 2027 (Ej vecka 9 pga. sportlov)","Tid: 18:00-18:45",
      "Man betalar på plats vid varje tillfälle. Kostnaden är inträde + träningsavgift (50kr). Om du har säsongs- eller 10-kort betalar du endast träningsavgiften i kassan och använder ditt band/kort som inträde."]);
    requireRows(textLines($,reserve,"p"),["Anmälan till tisdagspass öppnar onsdagen veckan före passet klockan 09:00.",
      "Anmäl dig senast en dag före passet. De platser som ej blir uppbokade finns tillgängliga för drop-in under dagen då passet ska hållas."]);
    return {prices:["Aquapower – 50 kr träningsavgift per tillfälle + badentré (eller giltigt säsongs-/10-kort som entré)"],
      terms:["Tisdagar kl. 18.00–18.45 vecka 3–11, 2027, utom vecka 9. Anmälan öppnar onsdagen före passet kl. 09.00, senast dagen före passet. Drop-in endast i mån av obokade platser; pass kan ställas in."]};
  }
  if(rule.trainingProduct==="saffle"){
    const start=exactBlock($,"#svid12_29909caf1a2358a596fb17bd .sv-text-portlet-content");
    const tariff=exactBlock($,"#svid12_3a383e8819ed42b2bed6324d .sv-text-portlet-content");
    requireRows(textLines($,start,"p"),["Alla träningspass har juluppehåll vecka 52, 53, 1 och vecka 2.","Träningen åter till ordinarie tider från och med vecka 3."]);
    requireRows(textLines($,tariff,"p"),["Endast drop in, ingen föranmälan krävs.","Begränsat antal platser.","Pris: 55:- (ordinarie inträde eller 10-kort/säsongskort tillkommer)"]);
    for(const [titleId,title,bodyId,required] of [
      ["svid12_9ef58d31a0863827f247e3","Aquatabata","svid12_558ba1cc19540c67c682ecd7",["Måndagar kl 19:00-19:45"]],
      ["svid12_9ef58d31a0863827f248f4","Aquapower","svid12_9ef58d31a0863827f248f5",["Tisdagar kl 19:00-19:45"]],
      ["svid12_3a383e8819ed42b2bed63104","Aqua Deep (Nyhet! kommer januari 2027)","svid12_9ef58d31a0863827f24ac1",["Onsdagar kl 19:00-19:45 (Uppstart 20:e januari)","Varav simkunnighet är ett krav för att kunna delta."]],
      ["svid12_9ef58d31a0863827f24961","Aquasoft (NYHET)","svid12_9ef58d31a0863827f24962",["Fredagar kl 10:30-11:15"]],
    ]){
      const titleBlock=exactBlock($,"#"+titleId);
      const body=exactBlock($,"#"+bodyId);
      requireRows(textLines($,titleBlock,"h3"),[title]);
      requireRows(textLines($,body,"p"),required);
    }
    return {prices:["Vattenträning – 55 kr per pass + ordinarie badentré eller giltigt 10-/säsongskort"],
      terms:["Ordinarie träning åter från vecka 3 2027 efter juluppehållet. Aquatabata mån 19.00–19.45, Aquapower tis 19.00–19.45, Aqua Deep ons 19.00–19.45 från 20 januari (simkunnighet krävs), Aquasoft fre 10.30–11.15.","Endast drop-in, begränsat antal platser; detta är en separat träningsavgift, inte badentré."]};
  }
  const heading=exactBlock($,"#svid12_699c75a71a1a1968aeb86e85");
  const intro=exactBlock($,"#svid12_699c75a71a1a1968aeb86ef6 .sv-text-portlet-content");
  const event=exactBlock($,"#svid12_699c75a71a1a1968aeb870e8 .sv-text-portlet-content");
  requireRows(textLines($,heading,"h1"),["TRÄNINGSEVENT","2027-01-16"]);
  requireRows(textLines($,intro,"p"),["Under dagen så varvar vi träningspass med avkopplande stunder i relaxavdelningen.","Tilltugg och dryck ingår under hela dagen samt två bastusittningar."]);
  requireRows(textLines($,event,"p,li"),["PRIS: 289:- (10-kort och årskort gäller ej vid event)","Anmälan krävs, 45 st platser - först till kvarn","Insläpp från 09:30, pass och relaxstart från 10:00."]);
  requireRows(textLines($,event,"td"),["13:45-14:15"]);
  return {prices:["Träningsevent 16 januari – 289 kr/person"],
    terms:["Föranmälan krävs, 45 platser, först till kvarn. 10- och årskort gäller inte för eventet. Tilltugg, dryck och två bastusittningar ingår. Insläpp från 09.30, träningspass och relax från 10.00, sista programpasset 13.45–14.15. Separat eventbiljett, inte vanlig badentré."]};
}
