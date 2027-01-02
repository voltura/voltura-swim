import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const valaId="valabadet",valaCamp="https://tomelillacamping.se/",valaMunicipal="https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html";
const acticId="actic-friskvagen-varberg",rbuId="sundinska-vreten",obbolaId="obbolabadet";
const oresundId="quality-hotel-oresund-rooftop-spa",varbergId="varbergs-kallbadhus";
const oresund="https://www.strawberry.se/spa/sverige/landskrona/rooftop-spa/",gold="https://www.strawberry.se/medlemskap/formaner/gold/spa-gold/",goldTerms="https://www.strawberry.se/om/villkor/medlemsvillkor/";
const kallbadhus="https://varbergsfastighets.se/fastigheter/fastighetsbestand/kallbadhuset",renovation="https://varbergsfastighets.se/byggprojekt/pagaende-byggprojekt/renovering-och-underhall---kallbadhuset",renovationNews="https://varbergsfastighets.se/nyheter/nyheter/2026-10-08-kallbadhuset-stangs-for-renovering";
const saroId="sarohus-saro-kalla-spa",palomaId="paloma-pool-club-spa";
const saro="https://sarohus.se/saro-kalla-spa/",saroPackages="https://sarohus.se/spapaket/",saroDay="https://sarohus.se/dagspa/";
const paloma="https://www.thedockhotel.se/spa",palomaDay="https://www.thedockhotel.se/paket/day-spa",palomaBook="https://book.thedockhotel.se/?wid=f6aee12c-7782-4441-afab-4a21d947a71f";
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
 [valaId]:{url:valaCamp,title:"Tomelilla Camping – Välabadets entré ingår för boende gäster",format:"swedishScopedAdmission159",heading:"Välabadet – campinggäster",prices:true,requiredPriceRows:1,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-09-30"},
 [acticId]:{url:city,title:"Plus-medlemskap – gym och bad i Varberg",format:"swedishScopedAdmission159",heading:"Actic Varberg Plus – bad på Friskvågen",prices:true,requiredPriceRows:1,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-05-31"},
 [rbuId]:{url:rbu,title:"RBU:s familjebad – två kostnadsfria provtillfällen",format:"swedishScopedAdmission159",heading:"Föranmälda provbad med RBU Västerås",prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"},
 [oresundId]:{url:gold,title:"Strawberry Gold / Platinum – 2 för 1 på spaentré",format:"swedishScopedAdmission159",heading:"Medlemsförmån på Quality Hotel Öresunds Rooftop Spa",prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"},
 [varbergId]:{url:renovation,title:"Kallbadhuset – förlängning av kort vid renovering",format:"swedishScopedAdmission159",heading:"Betalda kort under renoveringsstängning 2027",requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-03-31"},
 [saroId]:{url:saro,title:"Särö Källa – spaentré för hotellgäster",format:"swedishScopedAdmission159",heading:"Säröhus hotellgästers spaentré",prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-06-30"},
 [palomaId]:{url:palomaDay,title:"Paloma Day Spa – aktuellt annonserat erbjudande",format:"swedishScopedAdmission159",heading:"Paloma Pool Club & Spa – utvald dagspa",prices:true,requiredPriceRows:2,requiredTermRows:2,validFrom:"2027-01-02",validTo:"2027-01-31"},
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
export function parseSaroStay159(spaHtml,packagesHtml,dayHtml){
 // Native normalized 2027-01-02: spa fee9e373eba424f90a05bddd836a368418e49d14a6f6ae5f97949356583d82d3;
 // packages 983bbf56f786532301fd5a14bedf80cc147e048f6e40bf17998283bac82cd1d9;
 // day b2fcd4e2c641c2882439b39e911c476cf364f7d8d1bdc4d06e331c0c56f27962.
 const {$}=page(spaHtml,saro,"Säröhus","Spa & relax – Särö Källa",true);
 const {$:p}=page(packagesHtml,saroPackages,"Alla paket - Säröhus","Spapaket, golfpaket, weekend på västkusten",true);
 const {a:d}=page(dayHtml,saroDay,"Dagspa på Säröhus","Dagspa & Kvällspa",true);
 const included="1 spaentré per bokat dygn ingår. Kan infalla på ankomst eller avresedagen. I mån av plats kan mer tid bokas på hotellet.";
 if($("p").filter((_,e)=>visible($(e))&&shownText($(e)).includes("Gäller endast övernattande gäster")&&shownText($(e)).includes(included)).length!==1||
    p("p").filter((_,e)=>visible(p(e))&&shownText(p(e)).includes("Som boende gäst har du tillgång till Särö Källa Spa.")&&shownText(p(e)).includes(included)).length!==1||
    !d.text.includes("Åldersgränsen för Dagspa är 18 år."))throw Error("Changed exact Särö Källa included hotel spa admission");
 return {prices:["Övernattande gäster: en spaentré per bokat dygn ingår"],terms:[
   "Spatiden bokas i förväg. Entrén kan infalla på ankomst- eller avresedagen.",
   "Mer spatid kan bokas på hotellet i mån av plats; avgift för extra tid är inte bekräftad.",
   "Dagspa och kvällsspa är separata produkter för besökare. Dagspa har 18-årsgräns; pris för ordinarie dag- och kvällsentré är inte bekräftat."
 ]};
}
export function parsePalomaOffer159(spaHtml,dayHtml){
 // Native normalized 2027-01-02: spa fad7b8973b519fe47dc9af2e7408fdb3102ed0151bd6a3b8c459bfd2c9a4c105;
 // Day Spa 67c0a3cd0d812038730d8d42608386220f6cd8f1d4140793ae3ddc08c9f676be.
 const {$,a}=page(spaHtml,paloma,"Spa i Södertälje | Paloma Pool Club & Spa på The Dock öppnar 3 juli 2026","Palomapool club & Spa",false);
 const {$:d}=page(dayHtml,palomaDay,"Day Spa","Day Spa",false);
 const link=(q,label)=>q("a[href]").filter((_,e)=>visible(q(e))&&shownText(q(e))===label&&q(e).attr("href")===palomaBook);
 if(!a.text.includes("spaentré 2 för 1 på utvalda datum.")||!a.text.includes("Spaentrén ger tillgång till hela spaområdet under den bokade tiden")||
    !link($,"2 för 1 på Spaentré").length||!link(d,"Boka dagsspa").length||
    d("p").filter((_,e)=>visible(d(e))&&shownText(d(e)).includes("Tre timmar av stillhet, rörelse och återhämtning på Paloma Pool Club & Spa.")&&shownText(d(e)).includes("Måndag–torsdag kl. 15.00–18.00 med en exklusiv prisförmån på 50 %. Med koden WELLNESS50.")).length!==1)throw Error("Changed exact Paloma selected spa offer");
 return {prices:["Spaentré: 2 för 1 på utvalda datum (annonserat erbjudande)","Day Spa: annonserat 50 % prisavdrag med WELLNESS50 måndag–torsdag kl. 15.00–18.00"],terms:[
   "Day Spa är en tre timmar lång vistelse på Paloma Pool Club & Spa. Kontrollera erbjudandets datum, tillgänglighet och giltighet i bokningen.",
   "Ingen ordinarie spaentréavgift eller kombination av erbjudandena är bekräftad. Hotellpaketens priser är separata."
 ]};
}
export function parseOresundMembers159(spaHtml,goldHtml,termsHtml){
 // Native normalized 2027-01-02: named spa 66cc06a5f154d89d4ddd4f2ed71ae683d5ac69c7a815dadf32110c775e565990;
 // Gold benefit 57a5932de12d427515a1159a2b55e99e1975be26c39b2b438ea28a5ce1e5585f;
 // contractual terms 11c2f2308bbab2a537a29c98680bfe0386bd3892298879a3ff4fcdbad466ce48.
 const {$,a}=page(spaHtml,oresund,"Rooftop Spa i Landskrona | Strawberry","Koppla av på Rooftop Spa i Landskrona",true);
 const {$:g}=page(goldHtml,gold,"2 till priset av 1 på spaentré | Strawberry","Spaentré 2 för 1",true);
 const {$:q}=page(termsHtml,goldTerms,"Medlemsvillkor för Strawberry | Strawberry","Fullständiga medlemsvillkor",true);
 if($("p").filter((_,e)=>visible($(e))&&shownText($(e)).includes("På fjärde våningen av Quality Hotel™ Öresund väntar en spamiljö")).length!==1||
    !a.text.includes("kontakta hotellet direkt för aktuella öppettider och priser")||
    /(?:gold|platinum|medlemsförmån).{0,80}(?:gäller inte|gäller ej|undantag)/iu.test(a.text)||
    g("p").filter((_,e)=>visible(g(e))&&shownText(g(e)).startsWith("Du som är GOLD-medlem får 2 för priset av 1 på spaentré hos oss!")).length!==1||
    g("p").filter((_,e)=>visible(g(e))&&shownText(g(e)).includes("Du behöver inte bo på hotellet")&&shownText(g(e)).includes("i mån av plats")&&shownText(g(e)).includes("kontakta hotellet på förhand och meddela att du tänker utnyttja din förmån")).length!==1||
    exact(q,"p","7.7 2 för 1 på SPA entré – förmånen gäller på våra hotell i mån av tillgänglighet och måste anges vid bokning i de fall förbokning är möjligt.").length!==1||
    exact(q,"p","8.1 Alla förmåner som gäller för Blue, Silver och Gold.").length!==1)throw Error("Changed exact Strawberry member benefit or hotel spa identity");
 return {prices:["Strawberry Gold/Platinum: två spaentréer till priset av en, i mån av plats"],terms:[
   "Strawberrys aktuella medlemsvillkor omfattar kedjans hotell; medlemsförmånen kräver inte hotellövernattning.",
   "Kontakta Quality Hotel Öresunds Rooftop Spa i förväg där förbokning är möjlig och ange medlemsförmånen vid bokningen. Tillgänglighet avgör.",
   "Hotellet hänvisar till direkt kontakt för aktuella öppettider och ordinarie spaentrépris; det är inte bekräftat här."
 ]};
}
export function parseVarbergCard159(projectHtml,newsHtml,venueHtml){
 // Native normalized 2027-01-02: project 67fd894014ff2ed1586e167de7377dc7caf4a148473c9633e5b66510d66d908a;
 // news 5a03ba6aed14e4f779911b15a9de2d34be796a08a5174e04dfbdb171c3197fde;
 // venue f85a4de55cf9a43562ed209c91f7caba7fd67ae25c6922069a793cfcd95ca5d1.
 const {$,a}=page(projectHtml,renovation,"Renovering och underhåll - Kallbadhuset | Varbergs Fastighets AB","Renovering och underhåll - Kallbadhuset",true);
 const {a:n}=page(newsHtml,renovationNews,"Kallbadhuset stängs för renovering | Varbergs Fastighets AB","Kallbadhuset stängs för renovering",true);
 const {a:v}=page(venueHtml,kallbadhus,"Kallbadhuset | Varbergs Fastighets AB","Kallbadhuset",true);
 if(!a.text.includes("kommer badhuset att hålla stängt under perioden 1 januari–31 mars.")||
    !a.text.includes("Vi planerar att öppna igen 1 april med den nya operatören.")||
    exact($,"p","Vi förlänger också alla årskort och klippkort som är giltiga under renoveringen, så att de kan utnyttjas fullt ut.").length!==1||
    !a.text.includes("Ditt årskort förlängs hos vår nya operatör med samma tid som Kallbadhuset varit stängt.")||
    !a.text.includes("Information om priser och eventuella förändringar av abonnemang, årskort och klippkort kommer att publiceras av den nya operatören inför återöppnandet.")||
    !n.text.includes("Renoveringen gör att Kallbadhuset håller stängt från nyår och fram till 31 mars.")||!v.text.includes("Kallbadhuset i Varberg är ett nakenbad"))throw Error("Changed exact Kallbadhuset closure and prepaid card treatment");
 return {prices:[],terms:[
   "Kallbadhuset är stängt 1 januari–31 mars 2027 för renovering. Återöppning planeras till 1 april med ny operatör; ytterligare underhållsstängning kan behövas.",
   "Års- och klippkort som är giltiga under renoveringen förlängs. Fastighetsägaren uppger att betald badtid inte ska gå förlorad.",
   "Nya priser och eventuella förändringar av kort och abonnemang kommer att publiceras av den nya operatören inför återöppnandet."
 ]};
}
export async function collectScopedAdmission159(rule,fetchOfficial,today){
 const id=Object.keys(scopedAdmissionRules159).find(id=>scopedAdmissionVenue159(id,id,rule));
 if(!id||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected scoped admission period");
 if(id===valaId)return parseValaCamping160(...await Promise.all([valaCamp,valaMunicipal].map(u=>fetchOfficial(u))));
 if(id===oresundId)return parseOresundMembers159(...await Promise.all([oresund,gold,goldTerms].map(u=>fetchOfficial(u))));
 if(id===varbergId)return parseVarbergCard159(...await Promise.all([renovation,renovationNews,kallbadhus].map(u=>fetchOfficial(u))));
 if(id===saroId)return parseSaroStay159(...await Promise.all([saro,saroPackages,saroDay].map(u=>fetchOfficial(u))));
 if(id===palomaId)return parsePalomaOffer159(...await Promise.all([paloma,palomaDay].map(u=>fetchOfficial(u))));
 if(id===acticId)return parseActicFriskvagen159(...await Promise.all([city,venue,bath].map(u=>fetchOfficial(u))));
 if(id===obbolaId)return parseObbolaBuddy159(...await Promise.all([buddy,buddyFaq,obbola].map(u=>fetchOfficial(u))));
 return parseSundinskaRbu159(...await Promise.all([rbu,rbuAbout].map(u=>fetchOfficial(u))));
}
export function parseValaCamping160(campHtml,municipalHtml){
 // Native operator visible text observed 2027-01-02 (normalized body
 // f8ec73f11608426e030c3299ca599a9b3fa631d04ecf88607b7784a1608866fd).
 // Municipal normalized article f30a4b1c35551c56fd49b23990cd0179b84628d2b9e29545ea643dd5d8267f0e.
 const $=load(campHtml),m=load(municipalHtml),a=nordicPageFingerprint(municipalHtml,valaMunicipal);
 if($("title").text().trim()!=="Tomelilla Camping"||$("base,meta[http-equiv=refresh i]").length||a.title!=="Friluftsbad | Tomelilla kommun"||a.canonical!==valaMunicipal||
 exact($,".title","Välkommen till Tomelilla Camping").length!==1||
 exact($,".bread","Tomelilla Camping ligger lummigt belägen alldeles intill Välabadet och Folkets Park mitt i centrala Tomelilla. Vi håller öppet 1 maj - 30 september.").length!==1||
 exact($,".medsub","Campinggäster har fritt inträde till Välabadet under öppettiderna.").length!==1||
 exact($,".bread","Campingen är en lämplig utgångspunkt för att besöka turistmål på Österlen. I anslutning till Campingen ligger Välabadet, när du bor hos oss ingår även entrén till Välabadet under badets öppettider.").length!==1||
 !shownText($(".bread")).includes("Tomelilla Camping drivs av Tomelilla IF.")||
 exact(m,"h3","Välabadet").length!==1||
 m("p").filter((_,e)=>visible(m(e))&&shownText(m(e)).includes("Välabadet är ett vackert friluftsbad mitt i centrala Tomelilla.")&&shownText(m(e)).includes("Intill badet finns en säsongsöppen campingplats.")).length!==1||
 m("p").filter((_,e)=>visible(m(e))&&shownText(m(e)).includes("Välabadet drivs av Tomelilla kommun och Tomelilla Idrottsförening.")).length!==1)
  throw Error("Changed exact Tomelilla camping lodging and adjacent Välabadet inclusion");
 return {prices:["Boende gäster på Tomelilla Camping: entré till Välabadet ingår under badets öppettider"],terms:[
   "Gäller endast boende gäster på Tomelilla Camping. Campingen har normalt öppet 1 maj–30 september; badets egna öppettider och eventuell säsongsstängning gäller.",
   "Ordinarie entrépris för andra besökare är inte bekräftat här. Kontrollera aktuella öppettider hos badet och boendet hos campingen."
 ]};
}
