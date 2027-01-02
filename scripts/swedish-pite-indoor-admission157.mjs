import {load} from "cheerio";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";

const id="pite-havsbad";
const pool="https://pitehavsbad.se/se-gora/aventyrsbadet/";
const offers="https://pitehavsbad.se/erbjudanden/";
const packageLink="https://bokning.pitehavsbad.se/v2/widget/WidgetNewWindowStart?channelId=e4fce333-fc88-4dee-a99e-eed09dd7a45f&culture=sv-SE&packageId=a15a4b0c-2de9-4d2a-a119-5162704ec1a4";
const norm=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const hidden=n=>n.is('[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,.elementor-hidden-desktop,.elementor-hidden-tablet,.elementor-hidden-mobile')||
 /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))\b/iu.test(n.attr("style")??"");
const visible=(n,$)=>!n.add(n.parents()).toArray().some(x=>hidden($(x)));

export const piteIndoorRule157={url:pool,title:"Äventyrsbad – barn 0–3 år och Bada & Bo",format:"piteIndoorStanding157",
 prices:true,requiredPriceRows:2,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-02-28"};
export function isPiteIndoorRule157(facility,section,rule){
 return facility===id&&section===id&&Object.entries(piteIndoorRule157).every(([k,v])=>rule?.[k]===v);
}
export function verifyPiteIndoorChild157(html){
 // Two other Elementor sections are deliberately hidden on all devices.
 // The 2027-01-02 browser-rendered page independently confirmed only this
 // exact section's child row visible. The obsolete dated price heading
 // and conflicting adult rates are not valid current price evidence.
 // Native full normalized SHA256 806e3344770fdb85b86b16f775a926fbaa39b046e910dd0bd573078d430f2496.
 const a=swedishAmenityArticle(html,pool),$=load(html);
 if(a.title!=="Äventyrsbadet på Pite Havsbad – Lek & bad för hela familjen"||a.canonical!==pool||
  !a.text.includes("Äventyrsbadet för hela familjen"))throw Error("Changed Pite Havsbad adventure pool identity");
 const area=$('section[data-id="a5709dc"]'),widget=area.find('[data-id="65447eb"].elementor-widget-price-list');
 const rows=widget.find("li").filter((_,e)=>norm($(e).find(".elementor-price-list-title").text())==="Barn (0-3 år)");
 const otherVisible=$(".elementor-price-list li").filter((_,e)=>norm($(e).find(".elementor-price-list-title").text())==="Barn (0-3 år)"&&visible($(e),$));
 if(area.length!==1||widget.length!==1||rows.length!==1||otherVisible.length!==1||otherVisible[0]!==rows[0]||
  !visible(area,$)||!visible(widget,$)||!visible(rows,$)||
  rows.find(".elementor-price-list-price").length!==1||!visible(rows.find(".elementor-price-list-price"),$)||
  norm(rows.find(".elementor-price-list-price").text())!=="Gratis")throw Error("Changed visible Pite child admission");
}
export function verifyPiteBadaBo157(html){
 // Exact operator's current offer card, not generic hotel access.
 // Native full normalized 77053fb5ccca6d591c771ee27bfd4384926a25eebb658ee3b827ac2dfa759a6b.
 // The linked package was also visually verified with available 2027
 // arrival dates and explicit pool inclusion on the public booking page.
 const a=swedishAmenityArticle(html,offers),$=load(html);
 if(a.title!=="Erbjudanden - Pite Havsbad"||a.canonical!==offers)throw Error("Changed Pite offer identity");
 const heading=$("h1,h2,h3,h4,h5,h6").filter((_,e)=>norm($(e).text())==="Bada & Bo"&&visible($(e),$));
 const card=heading.closest(".elementor-widget-wrap"),link=card.find("a[href]").filter((_,e)=>norm($(e).text())==="Boka nu"&&visible($(e),$));
 const proofs=card.find("p").filter((_,e)=>visible($(e),$)&&norm($(e).text()).includes("I boendepaketet ingår hotell en natt inkl. frukost och entré till Äventyrsbadet."));
 if(heading.length!==1||card.length!==1||proofs.length!==1||link.length!==1||link.attr("href")!==packageLink)throw Error("Changed Pite Bada & Bo package");
}
export async function collectPiteIndoor157(rule,fetchOfficial,today){
 if(!isPiteIndoorRule157(id,id,rule)||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected Pite indoor admission period");
 const [p,o]=await Promise.all([fetchOfficial(pool),fetchOfficial(offers)]);
 verifyPiteIndoorChild157(p);verifyPiteBadaBo157(o);
 return {prices:["Barn 0–3 år: fri entré","Boendepaket Bada & Bo: entré till Äventyrsbadet ingår"],terms:[
  "Äventyrsbadets aktuella synliga prislista anger gratis entré för barn 0–3 år. Övriga prislistor på sidan visar olika belopp och datum; aktuella övriga avgifter behöver kontrolleras med anläggningen.",
  "Bada & Bo omfattar enligt operatörens specifika erbjudande en natt på hotellet med frukost och entré till Äventyrsbadet. Detta är ett boendepaket, inte en generell hotell- eller dagsentréregel. Kontrollera lediga datum och paketpris i bokningen.",
  "Uppgiften gäller Äventyrsbadet inomhus, inte den separata utomhuspoolen, spa eller andra aktiviteter. Eget hänglås behövs enligt badets besöksinformation."
 ]};
}
