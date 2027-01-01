import test from "node:test";
import assert from "node:assert/strict";
import {publicVisitorGuidanceRoute,verifyPublicVisitorGuidance,collectPublicVisitorGuidance,verifyOdenStandingDecision,readOdenStandingDecision} from "../scripts/swedish-public-visitor-guidance.mjs";

const borgholm="https://www.borgholm.se/akerbobadet/";
const park="https://kneippbyn.se/vanliga-fragor-svar/parkerna/";
const vg="https://www.vaggeryd.se/uppleva-och-gora/idrott-motion-och-friluftsliv/";
const hall="https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/hallens-badhus";
const fyr="https://fyrishov.se/infor-besoket/oppettider/";
const ot="https://overtornea.se/oppettider/";
const page=(url,title,body)=>'<link rel="canonical" href="'+url+'"><h1>'+title+'</h1>'+body;
const companion="<td>Barn 0–16 år med målsman eller annan vuxens sällskap (barn under 12 år måste ha målsman eller annan vuxen med sig)</td>";
const skText="Under dessa tider är kassan öppen. Efter att kassan har stängt får du vara kvar i bassängen i 30 minuter.";
const poolText="Sommartid har vi en uppvärmd utomhusbassäng som är 25 meter och en plaskpool. Det finns omklädningsrum, duschar och kiosk. Den är öppen till och med vecka 34.";
const parkText="För att besöka Vattenland på egen hand ska barnet ha fyllt 12 år och vara simkunnigt. Observera att förälders ansvar alltid gäller och vi rekommenderar vuxens tillsyn vid bad på Vattenland.";
const fyrText="Du som har ett giltigt badkort på Fyrishov kan använda det på både Gottsundabadet och Uppsala simarena under kortets giltighetstid. Observera att Uppsala simarena har begränsade öppettider för allmänheten. Aktuella öppettider för respektive bassäng hittar du här: Öppettider – Uppsala simarena – Uppsala kommun";
const otText="Avgiften gäller under alla tider då simhallen är öppen för allmänheten och gäller dig som vill nyttja dusch, bastu och/eller bad (morgonsim, allmänbad, motionssim och lovbad). Föräldrar/vårdnadshavare som inte använder bad/dusch/bastu betalar inte inträde.";
const otPay="Betalning via swish eller digital banköverföring. Betalningsinfo finns i simhallen.";
const bath=f=>({
  id:f.id,operator:f.operator,municipalityCode:f.code,
  sections:[{id:f.id,name:f.name,website:f.site,address:f.address,environment:f.env??"indoor",sources:{hours:{url:f.site,checkedAt:"2026-12-30T00:00:00Z"}},visit:{notes:[],links:[]}}]});
const cases=[
  ["akerbobadet-utomhus",borgholm,"Åkerbobadet",'<section class="page-content"><h2>Utomhusbassäng</h2><p>'+poolText+'</p></section>'],
  ["skillingaryds-simhall",vg+"simhallen-skillingaryd.html","Välkommen till Skillingaryds simhall",'<div class="pagecontent"><p>'+skText+'</p><table><tr>'+companion+'</tr></table></div>'],
  ["vaggeryds-simhall",vg+"simhallen-vaggeryd.html","Välkommen till Vaggeryds simhall",'<div class="pagecontent"><p>'+skText+' Under morgonbad samt måndag och onsdag 14.00-15.00 och efter 18.00 är det endast motionssim i stora bassängen (alla 4 banor) övrig tid är det 2 banor för lek och 2 banor för motionssim</p><table><tr>'+companion+'</tr></table></div>'],
  ["hallens-badhus",hall,"Hallens badhus",'<div class="pagecontent"><p>Hallens badhus är öppet för allmännheten tisdag, torsdag och fredag varje vecka. Utöver ordinarie öppettider kan simhallen hyras. Icke simkunniga barn och ungdomar ska alltid vistas i målsmans sällskap. Bassängen är 16,3 m lång och 6 m bred med ett varierande djup från 0,8 till 3.0 meter.</p></div>'],
  ["kneippbyn-vattenland",park,"Parkerna",'<div class="ea-card"><button>Finns det längd- eller åldersgränser på attraktionerna?</button><p>'+parkText+'</p></div>'],
  ["fyrishov",fyr,"Fyrishovs bad är stängt för renovering",'<article><h2>Här kan du bada medan Fyrishovs bad renoveras</h2><p>'+fyrText+'</p></article>'],
  ["overtornea-sim-och-sporthall",ot,"Öppettider",'<div id="simhallaroppettider"><div class="fusion-panel"><button>Entréavgift</button><p>'+otText+'</p><p>'+otPay+'</p></div></div>'],
];
for(const [id,url,title,body] of cases){
  test(id+" exact named guidance, not wrong site or hidden copy",()=>{
    assert.equal(verifyPublicVisitorGuidance(id,page(url,title,body)),true);
    assert.throws(()=>verifyPublicVisitorGuidance(id,page("https://example.invalid/",title,body)));
    assert.throws(()=>verifyPublicVisitorGuidance(id,page(url,"Other venue",body)));
    assert.throws(()=>verifyPublicVisitorGuidance(id,page(url,title,'<div hidden>'+body+'</div>')));
  });
}
test("outdoor evidence is not transferred from indoor sibling or different heading",()=>{
  assert.throws(()=>verifyPublicVisitorGuidance(cases[0][0],page(borgholm,"Åkerbobadet",'<section class="page-content"><h2>Inomhusbassäng</h2><p>'+poolText+'</p></section>')));
  const f=bath({id:"akerbobadet-utomhus",operator:"Borgholms kommun",code:"0885",name:"Åkerbobadets utomhusbad",site:borgholm,address:"Badringen 8",env:"outdoor"});
  assert.equal(publicVisitorGuidanceRoute(f,f.sections[0]),borgholm);
  assert.equal(publicVisitorGuidanceRoute({...f,id:"akerbobadet"},f.sections[0]),borgholm);
  assert.equal(publicVisitorGuidanceRoute(f,{...f.sections[0],id:"akerbobadet",environment:"indoor"}),undefined);
});
test("Kneippbyn FAQ only the exact card, not neighbouring content",()=>{
  assert.throws(()=>verifyPublicVisitorGuidance(cases[4][0],page(park,"Parkerna",'<div class="ea-card"><button>Finns det längd- eller åldersgränser på attraktionerna?</button><p>Other text</p></div><div class="ea-card"><p>'+parkText+'</p></div>')));
});
test("Övertorneå main pool scope excludes adjacent Hedenäset or Ekobadet",()=>{
  assert.throws(()=>verifyPublicVisitorGuidance(cases[6][0],page(ot,"Öppettider",cases[6][3].replace("simhallaroppettider","ekobadet"))));
});
test("Fyrishov transfer must be in active renovation section",()=>{
  assert.throws(()=>verifyPublicVisitorGuidance(cases[5][0],page(fyr,"Fyrishovs bad är stängt för renovering",'<article><h2>Här kan du bada medan Fyrishovs bad renoveras</h2><h2>Other</h2><p>'+fyrText+'</p></article>')));
});
test("reuse current source, cache prior timestamp, preserve independent guidance and other fields",async()=>{
  const f=bath({id:"skillingaryds-simhall",operator:"Vaggeryds kommun",code:"0665",name:"Skillingaryds simhall",site:cases[1][1],address:"Skolgatan 34"});
  const section=f.sections[0];section.visit={notes:["Independent guidance"],links:[{url:"https://example.org",title:"Other"}]};section.sources.facts={url:"https://example.org",checkedAt:"2026-12-28T00:00:00Z"};
  const html=page(...cases[1].slice(1)),stamp="2027-01-01T10:00:00Z";
  const fail=()=>{throw Error("Unexpected read")};
  const verified=await collectPublicVisitorGuidance(f,undefined,stamp,fail,async(_,fn)=>fn(),{url:cases[1][1],html});
  assert.equal(verified.sections[0].visit.notes.length,2);
  assert.equal(verified.sections[0].sources.visit.checkedAt,stamp);
  assert.deepEqual(verified.sections[0].sources.facts,section.sources.facts);
  assert.equal(verified.sections[0].visit.links.length,2);
  const cached=await collectPublicVisitorGuidance(f,verified.sections[0],"2027-01-02T08:00:00Z",fail,fail);
  assert.equal(cached.sections[0].sources.visit.checkedAt,stamp);
  const changed=await collectPublicVisitorGuidance(verified,verified.sections[0],"2027-01-03T10:00:00Z",async()=>page(cases[1][1],cases[1][2],'<div class="pagecontent">Changed</div>'),async(_,fn)=>fn());
  assert.deepEqual(changed.sections[0].visit.notes,["Independent guidance"]);
  assert.deepEqual(changed.sections[0].visit.links,[{url:"https://example.org",title:"Other"}]);
  assert.equal(changed.sections[0].sources.visit,undefined);
  const transient=await collectPublicVisitorGuidance(f,verified.sections[0],"2027-01-03T10:00:00Z",fail,async(_,fn)=>fn());
  assert.equal(transient.sections[0].sources.visit.checkedAt,stamp);
});

const medley="https://www.medley.se/skarblackabadet/infor-besoket/";
const medleyProof="<ul><li>Max 2 barn 0-11 år per betalande, ombytt och simkunnig vuxen.</li><li>Barn under 12 år måste, oavsett simkunnighet, alltid ha sällskap av ombytt, simkunnig och betalande vuxen. För att kunna upprätthålla säkerheten för våra gäster i våra anläggningar har personalen rätt att begära att gäst kan styrka sin ålder via legitimation eller av medföljande förälder. Personalen har även rätt att kontrollera att gäst uppfyller den simkunnighet som krävs för att få bada själv. För att få bada själv i våra anläggningar måste man ha fyllt 12 år och vara simkunnig. Simkunnig innebär att man kan simma 200 meter sammanhållande.</li><li>Alla icke simkunniga över 12 år ska medföljas av ansvarig simkunnig betalande vuxen.</li></ul><h2>Att känna till inför besöket hos oss</h2><ul><li>På vår anläggning går det att betala med kort, Swish eller våra presentkort</li></ul>";
test("Skärblacka exact safety and payment rules remain venue-specific",()=>{
  const header="Inför besöket på Skärblackabadet",id="medley-skarblackabadet";
  const parsed=bath({id,operator:"Medley",name:"Skärblackabadet",site:"https://www.medley.se/skarblackabadet/",address:"Mosstorpsvägen 56"});
  assert.equal(publicVisitorGuidanceRoute({...parsed,municipality:"Norrköping"},parsed.sections[0]),medley);
  assert.equal(publicVisitorGuidanceRoute({...parsed,municipality:"Other"},parsed.sections[0]),undefined);
  const make=proof=>page(medley,header,"<main><article><h2>Regler - badsäkerhet</h2>"+proof+"</article></main>");
  assert.equal(verifyPublicVisitorGuidance(id,make(medleyProof)),true);
  assert.throws(()=>verifyPublicVisitorGuidance(id,make(medleyProof.replace("Max 2 barn","Max 3 barn"))));
  assert.throws(()=>verifyPublicVisitorGuidance(id,page("https://www.medley.se/other/infor-besoket/",header,"<main><article><h2>Regler - badsäkerhet</h2>"+medleyProof+"</article></main>")));
});
const hog="https://www.haninge.se/uppleva-och-gora/simhallar-och-bad/hoglundabadet/";
const hogProof="<h2>Höglundabadet – stängt för säsongen</h2><p>Tack för alla härliga besök i sommar! Badplatsen är nu stängd för säsongen.</p><p>Fram till sommaren 2027 ska Höglundabadet renoveras för att kunna möta nästa säsong ännu bättre.</p><p>Vi ser fram emot att välkomna er tillbaka till ett fräscht och nyrenoverat bad sommaren 2027.</p><p>Parkering: Ja, vid Jordbro centrum.</p><p>Kollektivtrafik: Närmaste busshållplats Jordbro centrum.</p>";
test("Höglunda exact renovation plan adds no invented closing or reopening date",async()=>{
  const f=bath({id:"hoglundabadet",operator:"Haninge kommun",code:"0136",name:"Höglundabadet",site:hog,address:"Höglundaparken",env:"outdoor"});
  f.sections[0].closure={url:hog,text:"Stängt för säsongen"};
  const html=page(hog,"Höglundabadet i Jordbro","<main><h1>Höglundabadet i Jordbro</h1>"+hogProof+"</main>");
  const now="2027-01-01T10:00:00Z";
  const verified=await collectPublicVisitorGuidance(f,undefined,now,async()=>html,async(_,fn)=>fn());
  assert.equal(verified.sections[0].visit.notes.length,1);
  assert.match(verified.sections[0].closure.text,/renovering fram till sommaren 2027/);
  assert.equal(verified.sections[0].closure.from,undefined);
  assert.equal(verified.sections[0].closure.to,undefined);
  const changed=await collectPublicVisitorGuidance(verified,verified.sections[0],"2027-01-03T10:00:00Z",async()=>html.replaceAll("sommaren 2027","sommaren 2028"),async(_,fn)=>fn());
  assert.equal(changed.sections[0].closure.text,"Stängt för säsongen");
  assert.equal(changed.sections[0].visit.notes.length,0);
  const independent={...f,sections:[{...f.sections[0],closure:{text:"Other current closure",url:"https://example.org",to:"2027-05-04"}}]};
  const kept=await collectPublicVisitorGuidance(independent,undefined,now,async()=>html,async(_,fn)=>fn());
  assert.deepEqual(kept.sections[0].closure,independent.sections[0].closure);
});
test("Alléhallen summer outdoor facilities only from exact outdoor paragraph",()=>{
  const url="https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html";
  const text="Vår utomhuspool är öppen under sommaren. Poolen är oval och cirka 10 meter lång. Det finns också utedusch, soldäck och grönytor.";
  assert.equal(verifyPublicVisitorGuidance("allehallen-utomhuspool",page(url,"Badet",'<div class="pagecontent"><h3>Utomhuspoolen</h3><p>'+text+"</p></div>")),true);
  assert.throws(()=>verifyPublicVisitorGuidance("allehallen-utomhuspool",page(url,"Badet",'<div class="pagecontent"><h3>Utomhuspoolen</h3><h3>Inomhuspoolen</h3><p>'+text+"</p></div>")));
});

test("Risöbadet uses only its own accordion, and no next season date is inferred",async()=>{
  const base="https://www.solleftea.se/uppleva--gora/fritid/bad",url=base+"#h-TempereratbadiSollefteaRisobadet",canonical="https://www.solleftea.se/Uppleva--gora/fritid/bad";
  const scope='<div class="lp-expandable-content"><h2 id="h-TempereratbadiSollefteaRisobadet">Tempererat bad i Sollefteå - Risöbadet</h2><p>Vi har stängt för säsongen! Välkommen åter 2027.</p><p>Nu är vi en kontantfri anläggning, betalning sker med kort eller swish.</p></div>';
  assert.equal(verifyPublicVisitorGuidance("risobadet",page(canonical,"Bad",scope)),true);
  assert.throws(()=>verifyPublicVisitorGuidance("risobadet",page(canonical,"Bad",scope.replace("h-TempereratbadiSollefteaRisobadet","h-Ramselebadhus"))));
  assert.throws(()=>verifyPublicVisitorGuidance("risobadet",page(canonical,"Bad",scope.replace("Välkommen åter 2027.","Välkommen åter 2026."))));
  const f=bath({id:"risobadet",operator:"Sollefteå kommun",code:"2283",name:"Risöbadet",site:url,address:"Risövägen",env:"outdoor"});
  f.sections[0].closure={text:"Vi har stängt för säsongen! Välkommen åter 2027.",url};
  const verified=await collectPublicVisitorGuidance(f,undefined,"2027-01-01T10:00:00Z",()=>{throw Error("Unexpected second source read")},async(_,fn)=>fn(),{url,html:page(canonical,"Bad",scope)});
  assert.match(verified.sections[0].visit.notes[0],/kontantfritt/);
  assert.deepEqual(verified.sections[0].closure,f.sections[0].closure);
  assert.equal(verified.sections[0].sources.visit.url,url);
});

const odenSite="https://www.falkoping.se/odenbadet/utebad-pa-odenbadet";
const odenRuleText="Barn som inte är simkunniga behöver bada tillsammans med en badande vuxen över 18 år. Simkunniga barn får bada utan vuxens sällskap från och med det år de fyller 12 år. Med simkunnig menas att kunna simma 200 meter, varav 50 meter på rygg.";
const odenProof="Kultur- och fritidsnämnden SAMMANTRÄDESPROTOKOLL Sida 7 (16) Sammanträdesdatum 2024-12-10 Justerarnas signaturer Digital justering Protokollsutdraget bestyrks § 96 Dnr 2024/00104 Åldersgräns för ensambad vid Odenbadet, Stenstorpsbadet och Flobybadet Kultur- och fritidsnämndens beslut 1 Kultur- och fritidsnämnden beslutar att barn som under innevarande år fyller 12 år och är simkunniga får gå in på Odenbadet, Stenstorpsbadet och Flobybadet utan vuxet sällskap. 2 Beslutet börjar gälla från och med den 1 januari 2025 och ersätter kultur- och fritidsnämndens beslut den 27 mars 2012 § 10 punkt 1.";
test("Odenbadet outdoor safety requires signed standing decision, not a proposal or summer date",()=>{
  assert.equal(verifyOdenStandingDecision(odenProof,17),true);
  assert.throws(()=>verifyOdenStandingDecision(odenProof.replace("nämndens beslut 1","nämndens förslag 1"),17));
  assert.throws(()=>verifyOdenStandingDecision(odenProof.replace("1 januari 2025","1 januari 2026"),17));
  assert.throws(()=>verifyOdenStandingDecision(odenProof,16));
  const html=page(odenSite,"Utebad på Odenbadet 2026",'<div class="pagecontent"><h2>Bra att veta inför ditt besök</h2><p>'+odenRuleText+"</p></div>");
  assert.equal(verifyPublicVisitorGuidance("odenbadet-utebad",html),true);
  assert.equal(verifyPublicVisitorGuidance("odenbadet-utebad",html.replace("Odenbadet 2026","Odenbadet 2027")),true);
  assert.throws(()=>verifyPublicVisitorGuidance("odenbadet-utebad",html.replace("200 meter","100 meter")));
});
test("Odenbadet only outdoor section, signed decision read once, no fabricated seasonal opening",async()=>{
  const f=bath({id:"odenbadet-utebad",operator:"Falköpings kommun",code:"1499",name:"Odenbadets utebad",site:odenSite,address:"Götavägen 30",env:"outdoor"});
  f.id="odenbadet";f.sections[0].closure={text:"Stängt för säsongen",url:odenSite};
  const html=page(odenSite,"Utebad på Odenbadet 2026",'<div class="pagecontent"><h2>Bra att veta inför ditt besök</h2><p>'+odenRuleText+"</p></div>");
  const now="2027-01-01T10:00:00Z",fetchOfficial=async()=>html,attempt=async(_,fn)=>{try{return await fn()}catch{return undefined}};
  const noDecision=await collectPublicVisitorGuidance(f,undefined,now,fetchOfficial,attempt,undefined,async()=>false);
  assert.equal(noDecision.sections[0].visit.notes.length,0);
  let checked=0;
  const yes=await collectPublicVisitorGuidance(f,undefined,now,fetchOfficial,attempt,undefined,async()=>{checked++;return true});
  assert.equal(checked,1);assert.equal(yes.sections[0].visit.notes.length,1);
  assert.equal(yes.sections[0].visit.links.length,2);
  assert.deepEqual(yes.sections[0].closure,f.sections[0].closure);
  const old=await collectPublicVisitorGuidance(f,yes.sections[0],"2027-01-03T10:00:00Z",fetchOfficial,attempt,undefined,async()=>{throw Error("Historical signed PDF must not be reread")});
  assert.equal(old.sections[0].sources.visit.checkedAt,"2027-01-03T10:00:00Z");
  assert.equal(publicVisitorGuidanceRoute(f,{...f.sections[0],id:"odenbadet",environment:"indoor"}),undefined);
  await assert.rejects(readOdenStandingDecision(async()=>new Uint8Array(2000001)),/Invalid/);
  await assert.rejects(readOdenStandingDecision(async()=>new TextEncoder().encode("not pdf")),/Invalid/);
});

test("Ekobadet payment is scoped to outdoor panel, preserves cash acceptance and changes no season dates",async()=>{
  const id="ekobadet-overtornea";
  const terms="Vi tar emot kort, swish och kontanter som betalmetod på Ekobadet. Ifall möjligt, önskar vi att alla som kan använder kort eller swish i första hand.";
  const scope='<div id="ekobadet"><h2>Ekobadet OBS! STÄNGT FÖR SÄSONGEN!</h2><p>Utebassängen Ekobadet finns vid hembygdsmuseet och campingen i Övertorneå.</p><p>'+terms+'</p><p>Ekobadet öppnar fredag 12 juni kl. 12:00.</p></div>';
  assert.equal(verifyPublicVisitorGuidance(id,page(ot,"Öppettider",scope)),true);
  assert.equal(verifyPublicVisitorGuidance(id,page(ot,"Öppettider",scope.replace(" OBS! STÄNGT FÖR SÄSONGEN!",""))),true);
  assert.throws(()=>verifyPublicVisitorGuidance(id,page(ot,"Öppettider",scope.replace('id="ekobadet"','id="simhallaroppettider"'))));
  assert.throws(()=>verifyPublicVisitorGuidance(id,page(ot,"Öppettider",scope.replace(" och kontanter",""))));
  const f=bath({id,operator:"Övertorneå kommun",code:"2518",name:"Ekobadet",site:ot+"#ekobadet",address:"Matarengivägen 62",env:"outdoor"});
  f.sections[0].closure={text:"Stängt för säsongen",url:ot+"#ekobadet"};
  const verified=await collectPublicVisitorGuidance(f,undefined,"2027-01-01T10:00:00Z",()=>{throw Error("Unexpected read")},async(_,fn)=>fn(),{url:ot,html:page(ot,"Öppettider",scope)});
  assert.match(verified.sections[0].visit.notes[0],/kort, Swish och kontanter/);
  assert.doesNotMatch(verified.sections[0].visit.notes[0],/12 juni|2027/);
  assert.deepEqual(verified.sections[0].closure,f.sections[0].closure);
  assert.equal(verified.sections[0].sources.visit.url,ot);
});

test("Hakkas uses only its own adjacent visible descriptive portlet and preserves hours and amenities",async()=>{
 const id="hakkas-simhall",url="https://gallivare.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus",title="Simhallar och badhus";
 const proof="Förutom simhallen inom tätorten kan du även välja att bada i Hakkas. Här finns en 16-meters bassäng, mindre vattenrutschkana, solarium, minigym samt bastu.";
 const h='<div class="sv-text-portlet"><h2 id="h-Hakkassimhall">Hakkas simhall</h2></div>',p='<div class="sv-text-portlet"><p>'+proof+'</p></div>';
 const html=page(url,title,"<main>"+h+p+"</main>");
 assert.equal(verifyPublicVisitorGuidance(id,html),true);
 assert.throws(()=>verifyPublicVisitorGuidance(id,html.replace("h-Hakkassimhall","h-Sjoparksbadet")));
 assert.throws(()=>verifyPublicVisitorGuidance(id,page(url,title,"<main>"+h+'<div class="sv-text-portlet"><h2>Sjöparksbadet</h2></div>'+p+"</main>")));
 assert.throws(()=>verifyPublicVisitorGuidance(id,page(url,title,"<main>"+h+p.replace("<p>","<p hidden>")+"</main>")));
 const f=bath({id,operator:"Gällivare kommun",code:"2523",name:"Hakkas simhall",site:url,address:"980 41 Hakkas"});
 f.sections[0].hours=[];f.sections[0].amenities={sauna:{available:true}};
 const verified=await collectPublicVisitorGuidance(f,undefined,"2027-01-01T14:30:00Z",()=>{throw Error("No duplicate source read")},async(_,fn)=>fn(),{url,html});
 assert.match(verified.sections[0].visit.notes[0],/vattenrutschkana.*solarium/);
 assert.equal(verified.sections[0].sources.visit.url,url);
 assert.deepEqual(verified.sections[0].hours,f.sections[0].hours);
 assert.deepEqual(verified.sections[0].amenities,f.sections[0].amenities);
 assert.equal(publicVisitorGuidanceRoute(f,{...f.sections[0],address:"Other"}),undefined);
});
