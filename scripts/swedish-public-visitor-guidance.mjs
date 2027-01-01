import { load } from "cheerio";
import { extractText } from "unpdf";

// Exact practical visitor guidance. These are section-specific policies,
// not inferences from a neighbouring pool or a past summer schedule.
const borgholm="https://www.borgholm.se/akerbobadet/";
const vaggeryd="https://www.vaggeryd.se/uppleva-och-gora/idrott-motion-och-friluftsliv/";
const overtornea="https://overtornea.se/oppettider/";
const odenDecision="https://www.falkoping.se/download/18.776f65f5193732fee2e1b5c/1734004892029/Protokoll%20kultur-och%20fritidsn%C3%A4mnden%202024-12-10%2C%20signerat.pdf";
const odenDecisionLink={url:odenDecision+"#page=8",title:"Kultur- och fritidsnämndens beslut om ensambad, § 96 (2024-12-10)"};
const rules=new Map([
  ["hakkas-simhall",{name:"Hakkas simhall",operator:"Gällivare kommun",code:"2523",address:"980 41 Hakkas",environment:"indoor",site:"https://gallivare.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus",
    h1:"Simhallar och badhus",region:"main .sv-text-portlet",heading:"Hakkas simhall",sectionHeading:"h-Hakkassimhall",followingPortlet:true,
    proofs:["Förutom simhallen inom tätorten kan du även välja att bada i Hakkas. Här finns en 16-meters bassäng, mindre vattenrutschkana, solarium, minigym samt bastu."],
    note:"Hakkas simhall har en mindre vattenrutschkana och ett solarium. Kontakta simhallen för aktuella villkor för solariet.",link:"Besöksmiljön i Hakkas simhall"}],
  ["akerbobadet-utomhus",{root:"akerbobadet",name:"Åkerbobadets utomhusbad",operator:"Borgholms kommun",code:"0885",address:"Badringen 8",environment:"outdoor",site:borgholm,url:borgholm,
    h1:"Åkerbobadet",region:".page-content",heading:"Utomhusbassäng",
    proofs:["Sommartid har vi en uppvärmd utomhusbassäng som är 25 meter och en plaskpool. Det finns omklädningsrum, duschar och kiosk. Den är öppen till och med vecka 34."],
    note:"På Åkerbobadets utomhusbad finns omklädningsrum, duschar och kiosk under sommarsäsongen.",link:"Besöksinformation för Åkerbobadets utomhusbad"}],
  ["skillingaryds-simhall",{name:"Skillingaryds simhall",operator:"Vaggeryds kommun",code:"0665",address:"Skolgatan 34",environment:"indoor",site:vaggeryd+"simhallen-skillingaryd.html",
    h1:"Välkommen till Skillingaryds simhall",region:".pagecontent",
    proofs:["Under dessa tider är kassan öppen. Efter att kassan har stängt får du vara kvar i bassängen i 30 minuter.","Barn 0–16 år med målsman eller annan vuxens sällskap (barn under 12 år måste ha målsman eller annan vuxen med sig)"],
    note:"Barn under 12 år måste ha målsman eller annan vuxen med sig. Efter att kassan stängt får besökare vara kvar i bassängen i 30 minuter.",link:"Besöksregler för Skillingaryds simhall"}],
  ["vaggeryds-simhall",{name:"Vaggeryds simhall",operator:"Vaggeryds kommun",code:"0665",address:"Sveavägen 2",environment:"indoor",site:vaggeryd+"simhallen-vaggeryd.html",
    h1:"Välkommen till Vaggeryds simhall",region:".pagecontent",
    proofs:["Under dessa tider är kassan öppen. Efter att kassan har stängt får du vara kvar i bassängen i 30 minuter. Under morgonbad samt måndag och onsdag 14.00-15.00 och efter 18.00 är det endast motionssim i stora bassängen (alla 4 banor) övrig tid är det 2 banor för lek och 2 banor för motionssim","Barn 0–16 år med målsman eller annan vuxens sällskap (barn under 12 år måste ha målsman eller annan vuxen med sig)"],
    note:"Barn under 12 år måste ha målsman eller annan vuxen med sig. Den stora bassängen reserveras helt för motionssim vid vissa tider; övrig ordinarie tid delas banorna mellan lek och motionssim. Se kommunens schema.",link:"Besöksregler och banfördelning i Vaggeryds simhall"}],
  ["hallens-badhus",{name:"Hallens badhus",operator:"Åre kommun",code:"2321",address:"Högenvägen 40",environment:"indoor",
    site:"https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/hallens-badhus",h1:"Hallens badhus",region:".pagecontent",
    proofs:["Hallens badhus är öppet för allmännheten tisdag, torsdag och fredag varje vecka. Utöver ordinarie öppettider kan simhallen hyras. Icke simkunniga barn och ungdomar ska alltid vistas i målsmans sällskap. Bassängen är 16,3 m lång och 6 m bred med ett varierande djup från 0,8 till 3.0 meter."],
    note:"Barn och ungdomar som inte kan simma ska alltid vara i målsmans sällskap. Simhallen kan även hyras utanför ordinarie öppettider.",link:"Besöksregler för Hallens badhus"}],
  ["kneippbyn-vattenland",{name:"Kneippbyn Vattenland",operator:"Kneippbyn Resort",code:"0980",address:"Kneippbyn 15",environment:"outdoor",site:"https://kneippbyn.se/aventyrsparker/vattenland/",url:"https://kneippbyn.se/vanliga-fragor-svar/parkerna/",
    h1:"Parkerna",region:".ea-card",cardTitle:"Finns det längd- eller åldersgränser på attraktionerna?",
    proofs:["För att besöka Vattenland på egen hand ska barnet ha fyllt 12 år och vara simkunnigt. Observera att förälders ansvar alltid gäller och vi rekommenderar vuxens tillsyn vid bad på Vattenland."],
    note:"Barn som besöker Vattenland utan vuxen måste ha fyllt 12 år och kunna simma. Föräldraansvaret kvarstår och operatören rekommenderar vuxens tillsyn vid bad.",link:"Kneippbyns frågor och svar om Vattenland"}],
  ["fyrishov",{name:"Fyrishov",operator:"Uppsala kommun arenor och fastigheter AB",code:"0380",address:"Idrottsgatan 2",environment:"indoor",site:"https://fyrishov.se/bad/",url:"https://fyrishov.se/infor-besoket/oppettider/",
    h1:"Fyrishovs bad är stängt för renovering",region:"article",heading:"Här kan du bada medan Fyrishovs bad renoveras",
    proofs:["Du som har ett giltigt badkort på Fyrishov kan använda det på både Gottsundabadet och Uppsala simarena under kortets giltighetstid. Observera att Uppsala simarena har begränsade öppettider för allmänheten. Aktuella öppettider för respektive bassäng hittar du här: Öppettider – Uppsala simarena – Uppsala kommun"],
    note:"Under badets renovering gäller befintliga giltiga Fyrishov-badkort även på Gottsundabadet och Uppsala simarena under kortets giltighetstid. Simarenan har begränsade tider för allmänheten; kontrollera respektive bassängs öppettider.",link:"Alternativa bad under Fyrishovs renovering"}],
  ["overtornea-sim-och-sporthall",{name:"Övertorneå sim- och sporthall",operator:"Övertorneå kommun",code:"2518",address:"Skolvägen 15",environment:"indoor",site:overtornea+"#simhallar",url:overtornea,
    h1:"Öppettider",region:"#simhallaroppettider .fusion-panel",
    panelTitle:"Entréavgift",
    proofs:["Avgiften gäller under alla tider då simhallen är öppen för allmänheten och gäller dig som vill nyttja dusch, bastu och/eller bad (morgonsim, allmänbad, motionssim och lovbad). Föräldrar/vårdnadshavare som inte använder bad/dusch/bastu betalar inte inträde.","Betalning via swish eller digital banköverföring. Betalningsinfo finns i simhallen."],
    note:"Föräldrar och vårdnadshavare som inte använder bad, dusch eller bastu betalar ingen entré. Betalning sker med Swish eller digital banköverföring; betalningsinformation finns i simhallen.",link:"Besöks- och betalningsregler för Övertorneå simhall"}],
  ["ekobadet-overtornea",{name:"Ekobadet",operator:"Övertorneå kommun",code:"2518",address:"Matarengivägen 62",environment:"outdoor",site:overtornea+"#ekobadet",url:overtornea,
    h1:"Öppettider",region:"#ekobadet",headingPattern:/^Ekobadet(?: OBS! STÄNGT FÖR SÄSONGEN!)?$/u,
    proofs:["Utebassängen Ekobadet finns vid hembygdsmuseet och campingen i Övertorneå.","Vi tar emot kort, swish och kontanter som betalmetod på Ekobadet. Ifall möjligt, önskar vi att alla som kan använder kort eller swish i första hand."],
    note:"Kommunens senast publicerade betalningsinformation för sommaröppna Ekobadet anger kort, Swish och kontanter; i första hand önskas kort eller Swish. Se kommunens aktuella säsongsinformation före besök.",link:"Besöks- och betalningsinformation för Ekobadet"}],
  ["medley-skarblackabadet",{name:"Skärblackabadet",operator:"Medley",code:"0581",municipality:"Norrköping",address:"Mosstorpsvägen 56",environment:"indoor",site:"https://www.medley.se/skarblackabadet/",url:"https://www.medley.se/skarblackabadet/infor-besoket/",
    h1:"Inför besöket på Skärblackabadet",region:"main article",heading:"Regler - badsäkerhet",
    proofs:["Max 2 barn 0-11 år per betalande, ombytt och simkunnig vuxen.","Barn under 12 år måste, oavsett simkunnighet, alltid ha sällskap av ombytt, simkunnig och betalande vuxen. För att kunna upprätthålla säkerheten för våra gäster i våra anläggningar har personalen rätt att begära att gäst kan styrka sin ålder via legitimation eller av medföljande förälder. Personalen har även rätt att kontrollera att gäst uppfyller den simkunnighet som krävs för att få bada själv. För att få bada själv i våra anläggningar måste man ha fyllt 12 år och vara simkunnig. Simkunnig innebär att man kan simma 200 meter sammanhållande.","Alla icke simkunniga över 12 år ska medföljas av ansvarig simkunnig betalande vuxen.","På vår anläggning går det att betala med kort, Swish eller våra presentkort"],
    note:"Barn under 12 år och äldre som inte kan simma måste ha en betalande, ombytt och simkunnig vuxen med sig. Max två barn 0–11 år per vuxen. För att bada själv krävs fyllda 12 år och 200 meters sammanhängande simning. Betala med kort, Swish eller Medleys presentkort.",link:"Besöks- och säkerhetsregler på Skärblackabadet"}],
  ["hoglundabadet",{name:"Höglundabadet",operator:"Haninge kommun",code:"0136",address:"Höglundaparken",environment:"outdoor",site:"https://www.haninge.se/uppleva-och-gora/simhallar-och-bad/hoglundabadet/",
    h1:"Höglundabadet i Jordbro",identityCount:2,region:"main",heading:"Höglundabadet – stängt för säsongen",
    proofs:["Tack för alla härliga besök i sommar! Badplatsen är nu stängd för säsongen.","Fram till sommaren 2027 ska Höglundabadet renoveras för att kunna möta nästa säsong ännu bättre.","Vi ser fram emot att välkomna er tillbaka till ett fräscht och nyrenoverat bad sommaren 2027.","Parkering: Ja, vid Jordbro centrum.","Kollektivtrafik: Närmaste busshållplats Jordbro centrum."],
    note:"Parkering finns vid Jordbro centrum; närmaste busshållplats är också Jordbro centrum. Kommunen planerar att välkomna besökare tillbaka sommaren 2027 efter renovering av badet.",link:"Höglundabadets besöksinformation och renovering",
    closureText:"Stängt för säsongen. Kommunen planerar renovering fram till sommaren 2027 och har inte angett något exakt öppningsdatum."}],
  ["allehallen-utomhuspool",{root:"allehallen",name:"Utomhuspoolen",operator:"Hallsbergs kommun",code:"1861",address:"Södra Allén 6",environment:"outdoor",site:"https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html",
    h1:"Badet",region:".pagecontent",heading:"Utomhuspoolen",
    proofs:["Vår utomhuspool är öppen under sommaren. Poolen är oval och cirka 10 meter lång. Det finns också utedusch, soldäck och grönytor."],
    note:"Vid Alléhallens sommaröppna utomhuspool finns utedusch, soldäck och grönytor.",link:"Alléhallens utomhuspool och besöksmiljö"}],
  ["risobadet",{name:"Risöbadet",operator:"Sollefteå kommun",code:"2283",address:"Risövägen",environment:"outdoor",site:"https://www.solleftea.se/uppleva--gora/fritid/bad#h-TempereratbadiSollefteaRisobadet",
    canonical:"https://www.solleftea.se/Uppleva--gora/fritid/bad",h1:"Bad",region:".lp-expandable-content",sectionHeading:"h-TempereratbadiSollefteaRisobadet",heading:"Tempererat bad i Sollefteå - Risöbadet",
    proofs:["Vi har stängt för säsongen! Välkommen åter 2027.","Nu är vi en kontantfri anläggning, betalning sker med kort eller swish."],
    note:"Risöbadet är kontantfritt; betalning sker med kort eller Swish. Kommunen anger att badet återkommer 2027 utan att här ange exakt öppningsdatum.",link:"Risöbadets besöks- och betalningsinformation"}],
  ["odenbadet-utebad",{root:"odenbadet",name:"Odenbadets utebad",operator:"Falköpings kommun",code:"1499",address:"Götavägen 30",environment:"outdoor",site:"https://www.falkoping.se/odenbadet/utebad-pa-odenbadet",
    h1Pattern:/^Utebad på Odenbadet(?: 20\d{2})?$/u,region:".pagecontent",heading:"Bra att veta inför ditt besök",
    proofs:["Barn som inte är simkunniga behöver bada tillsammans med en badande vuxen över 18 år. Simkunniga barn får bada utan vuxens sällskap från och med det år de fyller 12 år. Med simkunnig menas att kunna simma 200 meter, varav 50 meter på rygg."],
    note:"På Odenbadets utebad får simkunniga barn bada utan vuxen från det kalenderår de fyller 12 år. Simkunnighet innebär att kunna simma 200 meter, varav 50 meter på rygg. Barn som inte kan simma behöver bada tillsammans med en badande vuxen över 18 år. Åldersregeln gäller enligt kommunens beslut från 1 januari 2025.",
    link:"Odenbadets utebad – säkerhetsregler",decision:odenDecisionLink}],
]);
// The municipality's adopted 2027 outdoor-only rule supersedes its older
// seasonal information. Keep the exact five operated sites and do not apply
// it to the explicitly excluded Högevallsbadet or any other facility.
const lundOutdoorSite="https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad";
const lundOutdoorDecision="https://lund.se/nyheter/aktuella-beslut/2026-10-06-kultur--och-fritidsnamnden---aktuella-beslut-i-oktober-2026";
const lundOutdoorNote="Från 2027 får simkunniga barn bada utan vuxet sällskap på Lunds kommuns friluftsbad från det kalenderår de fyller 12 år, enligt nämndens beslut den 1 oktober 2026. Regeln ersätter den tidigare gränsen från själva 12-årsdagen och gäller inte Högevallsbadet.";
for(const [id,name,address] of [["dalbybadet","Dalbybadet","Lögarevägen 10–12"],["genarpsbadet","Genarpsbadet","August Wallins väg 18"],["kallbybadet","Källbybadet","Badarevägen"],["sandbybadet","Sandbybadet","Hällestadsvägen 16"],["veberodsbadet","Veberödsbadet","Näckrosvägen"]]){
  rules.set(id,{name,address,operator:"Lunds kommun",code:"1281",environment:"outdoor",site:lundOutdoorSite,url:lundOutdoorDecision,
    h1:"Kultur- och fritidsnämnden – aktuella beslut i oktober 2026",region:"main",heading:"Lundaförslag om ändrad åldersgräns på friluftsbaden",
    proofs:["Kultur- och fritidsnämnden biföll lundaförslaget om ändrad åldersgräns på friluftsbaden. Från 2027 får simkunniga barn nu bada utan vuxet sällskap från det år de fyller 12 år, i stället för från den dag de fyller 12 år. Regeln har testats under sommaren utan rapporterade säkerhetsproblem och ska nu gälla permanent. På Högevallsbadet gäller fortsatt gränsen från den dag de fyller 12 år, eftersom anläggningens olika attraktioner ställer högre krav på säkerhet."],
    note:lundOutdoorNote,link:"Lunds beslut om ny åldersgräns på friluftsbaden (2026-10-01)",validFrom:"2027-01-01"});
}
const normal=s=>String(s??"").replace(/\s+/gu," ").trim();
const hidden="script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]";
const sourceUrl=r=>r.url??r.site;
function fits(f,s,r){
  return s?.id&&[s.id,r.root].includes(f.id)&&f.operator===r.operator&&(f.municipalityCode===r.code||r.municipality&&f.municipalityCode===undefined&&f.municipality===r.municipality)&&
    s.name===r.name&&s.website===r.site&&s.address===r.address&&s.environment===r.environment;
}
export function publicVisitorGuidanceRoute(f,s){
  const r=rules.get(s?.id);return r&&fits(f,s,r)?sourceUrl(r):undefined;
}
export function verifyPublicVisitorGuidance(id,html){
  const r=rules.get(id);if(!r||typeof html!=="string")throw Error("Unknown reviewed visitor guidance");
  const $=load(html),canon=$("link[rel=canonical]"),href=canon.attr("href"),url=sourceUrl(r);
  if(canon.length!==1||!href||!URL.canParse(href,url)||new URL(href,url).href!==(r.canonical??url))throw Error("Changed visitor guidance source");
  $(hidden).remove();
  if($("h1").filter((_,h)=>r.h1Pattern?r.h1Pattern.test(normal($(h).text())):normal($(h).text())===r.h1).length!==(r.identityCount??1))throw Error("Changed visitor guidance identity");
  let scope=$(r.region);
  if(r.cardTitle)scope=scope.filter((_,el)=>$(el).find("a,button").toArray().some(x=>normal($(x).text())===r.cardTitle));
  if(r.panelTitle)scope=scope.filter((_,el)=>$(el).find("a,button").toArray().some(x=>normal($(x).text())===r.panelTitle));
  if(r.heading||r.headingPattern)scope=scope.filter((_,el)=>$(el).find("h2,h3,h4").toArray().some(x=>(r.headingPattern?r.headingPattern.test(normal($(x).text())):normal($(x).text())===r.heading)&&(!r.sectionHeading||$(x).attr("id")===r.sectionHeading)));
  if(scope.length!==1)throw Error("Changed visitor guidance scope");
  if(r.followingPortlet){
    // Gällivare publishes the exact facility heading in a separate portlet.
    // Read only its immediate following paragraph portlet, never the other bath.
    const next=scope.next(".sv-text-portlet");
    if(next.length!==1||next.find("h2,h3,h4").length)throw Error("Changed visitor guidance portlet");
    scope=next;
  }
  let rows=scope.find("p,td,li").toArray().map(x=>normal($(x).text()));
  if(["Utomhusbassäng","Utomhuspoolen"].includes(r.heading)||r.heading?.startsWith("Här kan du bada")){
    const h=scope.find("h2,h3,h4").filter((_,x)=>normal($(x).text())===r.heading);
    if(h.length!==1)throw Error("Changed visitor guidance section");
    rows=h.nextUntil("h2,h3,h4").filter("p,td,li").toArray().map(x=>normal($(x).text()));
  }
  if(!r.proofs.every(p=>rows.includes(p)))throw Error("Changed reviewed visitor text");
  return true;
}
export function verifyOdenStandingDecision(text,pages){
  const t=normal(text);
  if(pages!==17||typeof text!=="string"||text.length>12000||
    !["Kultur- och fritidsnämnden SAMMANTRÄDESPROTOKOLL Sida 7 (16) Sammanträdesdatum 2024-12-10",
      "Digital justering Protokollsutdraget bestyrks § 96 Dnr 2024/00104 Åldersgräns för ensambad vid Odenbadet, Stenstorpsbadet och Flobybadet Kultur- och fritidsnämndens beslut",
      "1 Kultur- och fritidsnämnden beslutar att barn som under innevarande år fyller 12 år och är simkunniga får gå in på Odenbadet, Stenstorpsbadet och Flobybadet utan vuxet sällskap.",
      "2 Beslutet börjar gälla från och med den 1 januari 2025 och ersätter kultur- och fritidsnämndens beslut den 27 mars 2012 § 10 punkt 1."].every(p=>t.split(p).length===2))
    throw Error("Changed signed Odenbadet standing safety decision");
  return true;
}
export async function readOdenStandingDecision(fetchOfficial){
  const bytes=await fetchOfficial(odenDecision,"bytes");
  if(!(bytes instanceof Uint8Array)||bytes.length>2000000||bytes.length<5||String.fromCharCode(...bytes.slice(0,5))!=="%PDF-")
    throw Error("Invalid Odenbadet signed decision document");
  const parsed=await extractText(bytes);
  return verifyOdenStandingDecision(parsed.text[7],parsed.totalPages);
}
export async function collectPublicVisitorGuidance(f,previous,stamp,fetchOfficial,trySource,alreadyRead,readDecision=readOdenStandingDecision){
  const now=Date.parse(stamp);if(!Number.isFinite(now))return f;
  let changed=false;
  const sections=await Promise.all(f.sections.map(async s=>{
    const r=rules.get(s.id),url=publicVisitorGuidanceRoute(f,s);if(!r||!url||r.validFrom&&stamp.slice(0,10)<r.validFrom)return s;
    const owner=old=>old?.id===s.id&&old.visit?.notes.includes(r.note)&&old.sources?.visit?.url===url&&Number.isFinite(Date.parse(old.sources.visit.checkedAt))&&
      (!r.decision||old.visit.links.some(l=>l.url===r.decision.url&&l.title===r.decision.title));
    const prior=[s,previous].filter(owner).sort((a,b)=>Date.parse(b.sources.visit.checkedAt)-Date.parse(a.sources.visit.checkedAt))[0];
    const age=now-Date.parse(prior?.sources.visit.checkedAt);
    let live;
    if(age>=0&&age<23*3600000)live=undefined;
    else {
      try {live=await trySource(url,async()=>{
        const h=alreadyRead?.url===url&&typeof alreadyRead.html==="string"?alreadyRead.html:await fetchOfficial(url);
        try{return verifyPublicVisitorGuidance(s.id,h)}catch{return false}
      });}catch{live=undefined}
    }
    if(live===true&&r.decision&&!prior){
      try{live=await trySource(r.decision.url,()=>readDecision(fetchOfficial))===true?true:undefined;}catch{live=undefined;}
    }
    const source=live===true?{url,checkedAt:stamp}:live===undefined&&prior&&age>=0&&age<7*86400000?prior.sources.visit:undefined;
    if(!source&&!s.visit?.notes.includes(r.note))return s;
    const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==r.note),links=v.links.filter(l=>!(l.url===url&&l.title===r.link)&&!(r.decision&&l.url===r.decision.url&&l.title===r.decision.title));
    if(source){notes.push(r.note);if(!links.some(l=>l.url===url))links.push({url,title:r.link});if(r.decision&&!links.some(l=>l.url===r.decision.url))links.push(r.decision);}
    let sources={...s.sources};
    if(source&&(!sources.visit||sources.visit.url===url))sources.visit=source;
    else if(!source&&sources.visit?.url===url&&!links.some(l=>l.url===url))delete sources.visit;
    changed=true;
    const closure=source&&r.closureText&&s.closure?.url===url&&["Stängt för säsongen",r.closureText].includes(s.closure.text)
      ? {...s.closure,text:r.closureText}:live===false&&s.closure?.url===url&&s.closure.text===r.closureText
      ? {...s.closure,text:"Stängt för säsongen"}:s.closure;
    return {...s,visit:{...v,notes,links},sources,...(closure&&{closure})};
  }));
  return changed?{...f,sections}:f;
}
