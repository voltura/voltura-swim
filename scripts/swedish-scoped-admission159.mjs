import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const acticId="actic-friskvagen-varberg",rbuId="sundinska-vreten",obbolaId="obbolabadet";
const city="https://www.actic.se/hitta-gym/gym-i-varberg/",venue=city+"varberg-friskvagen/",bath=venue+"bad/";
const rbu="https://vastmanland.rbu.se/bad/",rbuAbout="https://vastmanland.rbu.se/om-oss/";
const buddy="https://www.umea.se/omsorgochstod/funktionsnedsattning/fritidsaktiviteterochmotesplatser/kompiskortet.4.1c16b00a1742340e02e2446.html";
const buddyFaq="https://www.umea.se/omsorgochstod/funktionsnedsattning/fritidsaktiviteterochmotesplatser/kompiskortet/fragorochsvaromkompiskortet.4.4ff54ec174f999469cd2b.html";
const obbola="https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/obbolabadet.4.27a2de8b172da059ace1c50.html";
const norm=s=>String(s??"").normalize("NFC").replace(/\s+/gu," ").trim();
const hidden='[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike,[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i]';
const visible=n=>!n.closest(hidden).length;
const shownText=n=>norm(n.clone().find(hidden).remove().end().text());
const exact=($,sel,v)=>$(sel).filter((_,e)=>shownText($(e))===v&&visible($(e)));
export const scopedAdmissionRules159={
 [acticId]:{url:city,title:"Plus-medlemskap – gym och bad i Varberg",format:"swedishScopedAdmission159",heading:"Actic Varberg Plus – bad på Friskvågen",prices:true,requiredPriceRows:1,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-05-31"},
 [rbuId]:{url:rbu,title:"RBU:s familjebad – två kostnadsfria provtillfällen",format:"swedishScopedAdmission159",heading:"Föranmälda provbad med RBU Västerås",prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"},
 [obbolaId]:{url:buddy,title:"Kompiskortet – medföljande kompis utan extra entréavgift",format:"swedishScopedAdmission159",heading:"Giltigt Kompiskort på Obbolabadet",prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-06-30"}
};
export function scopedAdmissionVenue159(f,s,r){return f===s&&Object.hasOwn(scopedAdmissionRules159,f)&&Object.entries(scopedAdmissionRules159[f]).every(([k,v])=>r?.[k]===v)?f:undefined;}
function page(html,url,title,heading,canonical){
 const a=nordicPageFingerprint(html,url),$=load(html);
 if(a.title!==title||exact($,"h1",heading).length!==1||canonical&&a.canonical!==url||$("base,meta[http-equiv=refresh i]").length)throw Error("Changed exact scoped admission source");
 return {$,a};
}
export function parseActicFriskvagen159(cityHtml,venueHtml,bathHtml){
 // Native normalized receipts 2027-01-02:
 // city 5ad3f7ce71aac334d032d7fdb52330c0108f7e791f1b388e2d9deb05f06d4277;
 // venue eb66c9a27bf2b754a6552f8e18144580cd097f872ba18387771fa17b69b6d0f6;
 // bath 9f5892512944cefdb7ebf4ae74dbca2b03da065fb76a81659f0bc430502ec1ad.
 const {$}=page(cityHtml,city,"Gym i Varberg - Träna på Actic gym i Varberg - Actic","Träna i hela Varberg",false);
 const {a:v,$:v$}=page(venueHtml,venue,"Gym & bad i Varberg - Actic Friskvågen","Gym & bad Actic Varberg, Friskvågen",false);
 const {a:b,$:b$}=page(bathHtml,bath,"Gym & bad i Varberg – Actic Friskvågen","Bada & simma på Actic Friskvågen",false);
 const h=exact($,"h2","Träna i hela Varberg med Plus-medlemskapet"),card=h.closest(".col-md-10");
 const buttons=card.find("a[href]").filter((_,e)=>/^[1-9]\d{2,3} kr\/mån$/u.test(shownText($(e)))&&visible($(e)));
 const m=shownText(buttons).match(/^([1-9]\d{2,3}) kr\/mån$/u);
 const href=buttons.attr("href"),link=URL.canParse(href,city)?new URL(href,city):undefined;
 const local=$("a[href]").filter((_,e)=>{const a=$(e),h=a.attr("href");return shownText(a)==="Varberg Friskvågen"&&visible(a)&&URL.canParse(h,city)&&new URL(h,city).href===venue});
 const intro=v$("p");
 if(h.length!==1||card.length!==1||buttons.length!==1||!m||link?.origin!=="https://www.actic.se"||link.pathname!=="/bli-medlem/"||!shownText(card).includes("1 Bad & simhall")||
    local.length!==1||exact($,"p","Fri tillgång till simning och bad på Friskvågen").length!==1||!v.text.includes("Strandgatan 5, VARBERG")||
    intro.filter((_,e)=>visible(v$(e))&&shownText(v$(e)).includes("Allt samlat under ett och samma medlemskap")).length!==1||
    b$("p").filter((_,e)=>visible(b$(e))&&shownText(b$(e)).includes("med gymkort hos oss har tillgång till både bad och gym")).length!==1||!b.text.includes("12,5-metersbassäng"))
  throw Error("Missing exact Actic Plus membership including Friskvågen pool");
 return {prices:["Varberg Plus-medlemskap: "+m[1]+" kr/mån (gym och bad på Friskvågen)"],terms:[
   "Detta är Actics lokala Varberg Plus-medlemskap, med tillgång till gym och simning/bad på Friskvågen. Pris för ordinarie enskild badentré är inte bekräftat.",
   "Kontrollera aktuella medlemsvillkor och avgifter hos Actic samt badets öppettider. Medlemspriset avser inte ett engångsbesök."
 ]};
}
export function parseSundinskaRbu159(activityHtml,aboutHtml){
 // The municipal 2026 LSS leisure brochure corroborates the exact
 // targeted Sundinska Vreten programme and two trial visits without a
 // membership requirement; native PDF p20, SHA256
 // 0250dc75ed1d8a1fa1dfecf5c769c018045cd0f67ece4b746b4da8dcf0869bb5.
 // https://www.vasteras.se/download/18.38f3a73319c93441b3d3351e/1773155829086/Fritidsbroschyr2026LSS.pdf#page=20
 // The scope and fee below come from the current association's own live
 // programme, not an expired 2026 timetable or a general entrance price.
 // Programme normalized f2f613401906fa50e91ffab55ce297335d8ad64356735e531c729c1e6a6d90d9.
 const {$,a}=page(activityHtml,rbu,"Bad – RBU Västmanland & Västerås","Bad",true);
 const {$:o,a:oa}=page(aboutHtml,rbuAbout,"Om RBU Västmanland och RBU Västerås – RBU Västmanland & Västerås","Om RBU Västmanland och RBU Västerås",true);
 const article=$("article .prose").filter((_,e)=>norm($(e).text()).includes("Sundinska Vreten i Västerås")&&norm($(e).text()).includes("Kostnad: Medlemskap i RBU Västerås"));
 const trial=article.find("p").filter((_,e)=>visible($(e))&&shownText($(e)).includes("Varmt välkommen att komma och prova på 2ggr utan kostnad.")&&shownText($(e)).includes("Kontakta oss innan du kommer"));
 const required=article.find("p").filter((_,e)=>visible($(e))&&shownText($(e))==="Kostnad: Medlemskap i RBU Västerås");
 if(article.length!==1||trial.length!==1||required.length!==1||!a.text.includes("Begränsat antal så viktigt att du anmäler dig, för att säkra en plats.")||
    !a.text.includes("Sundinska Vreten har två varmbassänger")||!oa.text.includes("familjer med någon form av rörelsehinder")||
    o("p").filter((_,e)=>visible(o(e))&&norm(o(e).text()).includes("familjer med någon form av rörelsehinder")&&norm(o(e).text()).includes("familjebad")).length!==1)
  throw Error("Changed RBU targeted registered family bath");
 return {prices:["RBU:s familjebad: två provtillfällen utan kostnad"],terms:[
   "Gäller RBU Västerås föreningsbad på Sundinska Vreten, som riktar sig till barn, unga och familjer med rörelsehinder. Inte ett ordinarie allmänt bad.",
   "Förhandskontakt och anmälan krävs; antalet platser är begränsat. Efter provtillfällena behövs medlemskap i RBU Västerås.",
   "Aktuell medlemsavgift, tillgängliga tider och platser behöver kontrolleras med föreningen. Inget belopp för ett vanligt badbesök är bekräftat."
 ]};
}
export function parseObbolaBuddy159(cardHtml,faqHtml,venueHtml){
 // Current municipal Kompiskortet page last updated 2026-11-11:
 // normalized 16532347edd13972e8aaf66d0a1081ecab8f978d79b266508ec6153ca1e666a5.
 // FAQ normalized 512e8f6fce9df3c21b01a2a3cced1a21147d930a9cce168094a4fff74cc0e44e,
 // destination aa24f037c4065cba834c3c722586110f1567a3fc46eebd95c7728d4330296740.
 const {$,a}=page(cardHtml,buddy,"Kompiskortet - Umeå kommun","Kompiskortet",true);
 const {a:q}=page(faqHtml,buddyFaq,"Frågor och svar om Kompiskortet - Umeå kommun","Frågor och svar om Kompiskortet",true);
 const {a:v}=page(venueHtml,obbola,"Obbolabadet - Umeå kommun","Obbolabadet",true);
 const links=$("a[href]").filter((_,e)=>{const a=$(e),h=a.attr("href");return visible(a)&&shownText(a)==="Obbolabadet"&&URL.canParse(h,buddy)&&new URL(h,buddy).href===obbola;});
 const listed=links.closest("li").parent("ul").parent("li");
 if(links.length!==1||listed.length!==1||!visible(listed)||!shownText(listed).startsWith("Baden, på de kommunala baden i Umeå gäller Kompiskortet på inträde:")||
    !a.text.includes("två personer till priset av en")||!a.text.includes("vän kan följa med helt gratis")||!a.text.includes("bor i Umeå kommun och har ett LSS-beslut")||
    !a.text.includes("Det finns ingen åldersgräns för medföljande kompis.")||!q.text.includes("kompis gratis")||!q.text.includes("ledsagare/assistent utan extra kostnad")||
    !v.text.includes("Obbolabadet är ett tempererat utebad")||!v.text.includes("Linjevägen 96"))throw Error("Changed exact Obbolabadet eligible companion admission");
 return {prices:["Giltigt Kompiskort: en medföljande kompis går in gratis när kortinnehavaren betalar entrén"],terms:[
   "Umeå kommun anger att Kompiskortet gäller vid entré på det namngivna Obbolabadet. Två personer går till priset av en; inte gratis allmän badentré.",
   "Kortet kan sökas av personer som bor i Umeå kommun och har ett LSS-beslut. Kommunen anger åldersvillkor vid ansökan. Ingen egen åldersgräns för kompisen, men badets ordinarie ålders- och säkerhetsregler gäller.",
   "Förmånen ändrar inte eventuella befintliga avtal om ledsagare eller assistans. Aktuellt ordinarie entrépris och säsongens öppettider behöver kontrolleras med badet."
 ]};
}
export async function collectScopedAdmission159(rule,fetchOfficial,today){
 const id=Object.keys(scopedAdmissionRules159).find(id=>scopedAdmissionVenue159(id,id,rule));
 if(!id||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected scoped admission period");
 if(id===acticId)return parseActicFriskvagen159(...await Promise.all([city,venue,bath].map(u=>fetchOfficial(u))));
 if(id===obbolaId)return parseObbolaBuddy159(...await Promise.all([buddy,buddyFaq,obbola].map(u=>fetchOfficial(u))));
 return parseSundinskaRbu159(...await Promise.all([rbu,rbuAbout].map(u=>fetchOfficial(u))));
}
