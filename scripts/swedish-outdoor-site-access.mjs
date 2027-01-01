import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const validTo="2027-06-30";
export const outdoorSiteRules=[
 {id:"skantzobadet",name:"Skantzöbadet",operator:"Hallstahammars kommun",code:"1961",address:"Sörkvarnsvägen 10",site:"https://skantzocamping.se/skantzobadet",field:"gym",source:"https://skantzocamping.se/skantzo-camping/att-gora-hos-oss",
  pages:[
   {url:"https://skantzocamping.se/skantzo-camping/att-gora-hos-oss",title:"Att göra hos oss - Skantzö camping",headings:["Att göra hos oss"],evidence:["Precis vid infarten till Skantzö bad och camping finns ett utegym tillgängligt för alla."]},
   {url:"https://www.hallstahammar.se/kultur-och-fritid/motion-idrott-och-friluftsaktiviteter/styrke--och-konditionstrana",title:"Styrke- och konditionsträna - Hallstahammars kommun",headings:["Styrke- och konditionsträna"],evidence:["I Hallstahammars kommun kan du styrketräna gratis på flera olika utomhusgym.","I anslutning till Hälsans stig finns utomhusgym dels i Centrumparken i centrala Hallstahammar samt vid Skantzöbadet."]},
   {url:"https://skantzocamping.se/skantzobadet",title:"Skantzöbadet - Skantzö camping",headings:["Skantzöbadet"],evidence:["Skantzöbadet är ett säsongsöppet friluftsbad med tre pooler"]}
  ],guidance:"Ett gratis utegym som är öppet för alla finns vid infarten till Skantzö bad och camping. Utegymmet hör till den gemensamma entrémiljön, separat från badentrén. Inomhusgym eller tillgång till särskild utrustning vid ett visst besök är inte verifierad."},
 {id:"brunnsbadet",name:"Brunnsbadet",operator:"Ronneby kommun",code:"1081",address:"Ronneby Brunn Brunnsbadet",site:"https://www.ronneby.se/sidowebbplatser/ronneby-brunnsbad/brunnsbadet.html",field:"gym",source:"https://www.ronneby.se/uppleva--gora/idrott-motion-och-friluftsliv/friluftsliv-sport-och-motion/utegym.html",
  pages:[
   {url:"https://www.ronneby.se/uppleva--gora/idrott-motion-och-friluftsliv/friluftsliv-sport-och-motion/utegym.html",title:"Utegym - Ronneby kommun",headings:["Utegym"],evidence:["Utegymmen är öppna för alla och ge möjlighet till spontan träning och rörelse, dygnet runt, året om.","I Brunnsparken finns ett modernt utegym som installerades i juli 2022.","Du hittar gymmet vid Brunnsbadets entré."]},
   {url:"https://www.ronneby.se/sidowebbplatser/ronneby-brunnsbad/omgivning.html",title:"Omgivning - Ronneby kommun",headings:["Omgivning"],evidence:["I Brunnsparken, strax utanför Brunnsbadets entré, finns ett modernt utegym."]},
   {url:"https://www.ronneby.se/sidowebbplatser/ronneby-brunnsbad/brunnsbadet.html",title:"Brunnsbadet - Ronneby kommun",headings:["Brunnsbadet"],evidence:["Brunnsbadet i Ronneby innehåller en rad häftiga badattraktioner."]}
  ],guidance:"Kommunens utegym i Brunnsparken ligger strax utanför Brunnsbadets entré. Det är öppet för alla enligt kommunen och separat från badentrén. Uppgiften avser utegymmet, inte ett inomhusgym eller att utrustningen är tillgänglig vid varje enskilt besök."},
 {id:"kapelluddens-utomhuspooler",name:"Kapelluddens utomhuspooler",operator:"Borgholms Badhus",code:"0885",address:"Sandgatan 27",site:"https://kapelludden.se/poolbaren/",field:"gym",source:"https://borgholmsbadhus.se/priser/",
  parent:{id:"borgholms-badhus",name:"Borgholms Badhus",site:"https://borgholmsbadhus.se/"},
  pages:[
   {url:"https://borgholmsbadhus.se/priser/",title:"Priser - Borgholms Badhus",headings:[],evidence:["Priser gym","OBS: Åldersgräns till gymmet är 15 år = du skall ha fyllt 15 år!","Vuxen 1 gång:","Kort till gymmet gäller även i simhallen under ordinarie öppettider."]},
   {url:"https://borgholmsbadhus.se/",title:"Simma, bada eller träna på Ölands största badhus - Borgholms Badhus",headings:["Välkommen till oss på Borgholms Badhus!"],evidence:["Borgholms Badhus ligger inne på Kapelludden Camping i centrala Borgholm på Öland."]},
   {url:"https://kapelludden.se/",title:"Kapelludden - stads- och havsnära camping på Öland!",headings:["Camping på Öland nära stad, hav & aktiviteter"],evidence:["På området finns även Borgholms badhus – en perfekt destination vid sämre väder.","Granne med campingen ligger Borgholms Badhus som erbjuder simbanor, barnpool, bastu och gym."]},
   {url:"https://kapelludden.se/poolbaren/",title:"Poolbaren — Kapelludden - Camping på Öland",headings:["Poolbaren i Borgholm"],evidence:["Välkommen till Poolbaren – utepool i centrala Borgholm"]}
  ],guidance:"Borgholms Badhus har ett separat avgiftsbelagt inomhusgym på Kapelluddens campingområde, vid de separat drivna utepoolerna. Gymmet erbjuder engångsentré; åldersgränsen är 15 år, med egna villkor för 12–14-åringar i målsmans sällskap. Gymmet är inte ett utegym vid poolen och ingår inte i uppgiften om utepoolernas fria entré. Samtidiga öppettider är inte verifierade."},
 {id:"lugnets-utebad",name:"Lugnets utebad",operator:"Falu kommun",code:"2080",address:"Lugnetvägen 11",site:"https://www.lugnet.se/aktiviteter/bad/utebad.html",field:"accessible",source:"https://www.lugnet.se/aktiviteter/bad/badhuset/om-badhuset/tillganglighet-.html",
  parent:{id:"lugnets-badhus",name:"Lugnets badhus",site:"https://www.lugnet.se/aktiviteter/bad/badhuset.html"},
  pages:[
   {url:"https://www.lugnet.se/aktiviteter/bad/badhuset/om-badhuset/tillganglighet-.html",title:"Tillgänglighet - Lugnet",headings:["Tillgänglighet"],evidence:["Vid entrén finns en hiss som går mellan alla våningsplan i byggnaden, inklusive entré till utebad."]},
   {url:"https://www.lugnet.se/aktiviteter/bad/utebad.html",title:"Utebad - Lugnet",headings:["Utebad"],evidence:["Du kan välja att enbart betala in dig till utebadet - eller att betala in dig till både badhuset och utebadet."]}
  ],guidance:"Lugnets tillgänglighetsinformation anger en hiss från badhusets entré mellan byggnadens våningsplan, inklusive entrén till utebadet. Uppgiften avser entréhissen och vägen till utebadets entré, inte hissens aktuella drift, tillgängliga omklädningsrum vid utebadet eller vatteninträde i utomhusbassängerna. Fråga personalen om aktuell tillgänglighet."},
 {id:"medley-simstadion",name:"Simstadion",operator:"Medley",code:"1383",address:"Strandgatan 23",site:"https://www.medley.se/simstadion/",field:"relaxArea",source:"https://www.medley.se/simstadion/bad/",
  pages:[
   {url:"https://www.medley.se/simstadion/bad/",title:"Bad i Simstadion – Medley",headings:["Bad & upplevelser i Varberg"],evidence:["Stort soldäck och stora grönområden så här finns det gott om plats att solbada, fika eller läsa."]},
   {url:"https://visitvarberg.se/uppleva/simstadion",title:"Simstadion | Visit Varberg",headings:["Simstadion"],evidence:["Stort soldäck och stora grönområden så här finns det gott om plats att solbada, fika eller läsa."]}
  ],guidance:"Simstadion i Varberg har ett särskilt utomhussoldäck för solbad, fika eller läsning enligt Medley och Visit Varberg. Uppgiften avser soldäcket, inte en separat inomhusrelax eller sittplats vid ett visst besök. Kontrollera utebadets säsong och tillgång."},
 {id:"billingebadet",name:"Billingebadet",operator:"Skövde kommun",code:"1496",address:"Alphyddevägen",site:"https://www.skovde.se/uppleva-gora/fritidsaktiviteter/billingebadet",field:"relaxArea",source:"https://www.skovde.se/uppleva-gora/fritidsaktiviteter/billingebadet",
  pages:[
   {url:"https://www.skovde.se/uppleva-gora/fritidsaktiviteter/billingebadet",canonical:"",title:"Billingebadet",headings:["Billingebadet"],evidence:["På badet finns även tillgång till soldäck, stor gräsyta intill plaskpoolen"]},
   {url:"https://www.vastsverige.com/billingen/barmark/billingebadet/",title:"Bada på Billingebadet",headings:["Billingebadet"],evidence:["Här finns tillgång till soldäck, stor gräsyta intill plaskpoolen"]}
  ],guidance:"Billingebadet har ett särskilt utomhussoldäck enligt Skövde kommun och den regionala besöksinformationen. Uppgiften avser soldäcket, inte en separat inomhusrelax eller tillgång till sittplats vid ett visst besök. Kontrollera utebadets aktuella säsong."},
 {id:"hamnbadet-jubileumsparken",name:"Hamnbadet i Jubileumsparken",operator:"Göteborgs stad",code:"1480",address:"Frihamnen 4",site:"https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/badplatser/hitta-badplatser-utomhusbad?id=5770",field:"relaxArea",source:"https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/badplatser/hitta-badplatser-utomhusbad?id=5770",
  pages:[
   {url:"https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/badplatser/hitta-badplatser-utomhusbad?id=5770",canonical:"",title:"Hamnbadet i Jubileumsparken - Hitta badplatser, utomhusbad - Göteborgs Stad",headings:["Hamnbadet i Jubileumsparken"],evidence:["en yta med duschar och soldäck.","Omkring bassängerna finns trädäck att promenera på"]},
   {url:"https://www.goteborg.com/platser/allmanna-badet-i-jubileumsparken",title:"Hamnbad i Jubileumsparken – flytande utomhuspooler i Göteborg",headings:["Hamnbadet i Jubileumsparken"],evidence:["Runt bassängerna finns soldäck, bryggor och träpromenader som binder samman badet med resten av Jubileumsparken."]}
  ],guidance:"Göteborgs stad beskriver en särskild yta med duschar och soldäck vid Hamnbadets bassänger, skild från trädäcken för promenader. Uppgiften avser det utomhusbaserade soldäcket, inte separat inomhusrelax eller tillgång till sittplats vid ett visst besök. Kontrollera aktuella öppettider."},
 {id:"alvsbyns-sportcenter",name:"Älvsbyns sportcenter",operator:"Älvsbyns kommun",code:"2560",address:"Badhusgatan 2",site:"https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/",environment:"indoor",field:"relaxArea",source:"https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/simhallsregler/",
  pages:[
   {url:"https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/simhallsregler/",title:"Simhallsregler | Älvsbyns kommun",headings:["Simhallsregler"],evidence:["Under sommarmånaderna – Solterrassen Nyttja gärna vår fina solterrass, med utgång från stora bassängområdet. Där finns bord och stolar."]},
   {url:"https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/",title:"Simhall | Älvsbyns kommun",headings:["Simhall"],evidence:["Simhallen innehåller förutom en stor simbassäng även bubbelpool, ångbastu"]}
  ],guidance:"Älvsbyns simhall har en utomhussolterrass med bord och stolar, med utgång från stora bassängområdet enligt kommunens simhallsregler. Terrassen beskrivs under sommarmånaderna. Det är inte en uppgift om separat inomhusrelax, vinteröppen terrass eller lediga sittplatser vid ett visst besök."},
 {id:"boda-sands-badland",name:"Böda Sands Badland",operator:"Böda Sand Beach Resort",code:"0885",address:"Bödasandsallén 11",site:"https://www.bodasand.se/gora/bad/badlandet/",field:"relaxArea",source:"https://www.bodasand.se/gora/bad/badlandet/",
  pages:[
   {url:"https://www.bodasand.se/gora/bad/badlandet/",title:"Äventyrsbad, badland & boka pool på Öland hos Böda Sand | Böda Sand",headings:["Vattenäventyr på Öland i Böda Sands badland"],evidence:["Vårt poolområde har ett rymligt soldäck med solstolar och en takterrass för dig som vill njuta lite extra av utsikten."]},
   {url:"https://www.oland.se/badlandet-pa-boda-sand",title:"Badlandet på Böda Sand | Öland",headings:["Badlandet på Böda Sand"],evidence:["Böda Sands poolområde har ett rymligt soldäck med solstolar, en takterrass för dig som vill njuta lite extra av utsikten","Bödasandsallén 11"]}
  ],guidance:"Böda Sands Badland har ett särskilt utomhussoldäck med solstolar och en takterrass för utsikten enligt operatören och Ölands besöksinformation. Uppgiften avser utomhusytorna, inte en separat inomhusrelax eller tillgång till solstol eller plats vid ett visst besök. Kontrollera säsong och aktuell tillgång."},
 {id:"lysekils-kallbadhus",name:"Lysekils Kallbadhus",operator:"Kallbadhusets Vänner",code:"1484",address:"Carlavägen 4",site:"https://lysekilkallbadhus.se/bastu/",field:"relaxArea",source:"https://lysekilkallbadhus.se/bastu/",
  pages:[
   {url:"https://lysekilkallbadhus.se/bastu/",title:"Bastu och kalla bad i Lysekil - Lysekil Kallbadhus",headings:["Det bästa av två världar.Bastu och kalla bad i Lysekil."],evidence:["Respektera tiderna för dam, herr och mix även på soldäcket mellan bastun och trappan ut mot fjorden.","Icke-medlemmar kan prova på att bada med eller utan bastu vid enstaka tillfällen under ordinarie öppettider."]},
   {url:"https://strandflickorna.com/decemberdoppet-avklarat/",title:"Decemberdoppet avklarat! - Strandflickorna",headings:["Decemberdoppet avklarat!"],evidence:["I Lysekil har vi ett anrikt nakenbad – Kallbadhuset – där herrar badar för sig och damer för sig","Det finns även soldäck och utedusch på ”nakis” som vi locals kallar det."]}
  ],guidance:"Kallbadhuset i Lysekil har ett särskilt utomhussoldäck mellan bastun och trappan mot fjorden. Kallbadhusets regler för dam-, herr- och mixtider gäller även däcket. Uppgiften avser utomhusytan, inte separat inomhusrelax eller sittplats vid ett visst besök. Icke-medlemmar kan prova bad vid enstaka tillfällen under ordinarie öppettider enligt föreningen."},
 {id:"burgsviks-havsbastu",name:"Burgsviks Havsbastu",operator:"Föreningen Burgsviks Havsbastu",code:"0980",address:"Burgsviks hamn 6",site:"https://burgsvikshavsbastu.se/",field:"relaxArea",source:"https://burgsvikshavsbastu.se/om-burgsviks-havsbastu-1.html",
  pages:[
   {url:"https://burgsvikshavsbastu.se/om-burgsviks-havsbastu-1.html",title:"Om Burgsviks havsabastu",headings:[],evidence:["Utanför finns ett soldäck och trappa ner till vattnet.","Burgsviks Hamn nr 6"]},
   {url:"https://www.burgsvikshamn.se/startsida",canonical:"",title:"Burgsviks Hamn",headings:["Välkommen till Burgsviks hamn","Vi utvecklar en förstklassig hamn i Burgsvik"],evidence:["I Hamnområdet hittar du krogen Guldkaggen och Burgsviks havsbastu båda med utsikt över havet."]}
  ],guidance:"Burgsviks Havsbastu har ett särskilt soldäck utanför bastun med trappa ner till havet enligt föreningen. Uppgiften avser utomhusytan vid havsbastun, inte ett separat inomhusvilrum, den privata samlingslokalen eller tillgång till sittplats vid ett visst besök. Kontrollera de allmänna bastutiderna."}
];
const fits=(s,r)=>s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.site&&s.environment===(r.environment??"outdoor")&&!s.reservationOnly;
function target(f,r){
 if(f?.operator!==r.operator||f.municipalityCode!==r.code)return -1;
 if(f.id===r.id&&f.name===r.name&&f.sections?.length===1&&fits(f.sections[0],r))return 0;
 const p=r.parent;
 if(!p||f.id!==p.id||f.name!==p.name||f.sections?.length!==2)return -1;
 const main=f.sections.find(s=>s.id===p.id&&s.name===p.name&&s.website===p.site&&s.address===r.address&&s.environment==="indoor");
 return main?f.sections.findIndex(s=>fits(s,r)):-1;
}
const unavailable=/(?:utegymmet|gymmet|hissen) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort|ur funktion)/iu;
export function verifyOutdoorSitePage(html,p){
 let a;
 try{a=nordicPageFingerprint(html,p.url);}catch{return false;}
 return a.canonical===(p.canonical??p.url)&&a.title===p.title&&JSON.stringify(a.headings)===JSON.stringify(p.headings)&&p.evidence.every(v=>a.text.includes(v))&&!unavailable.test(a.text)&&!(p.evidence.some(v=>/soldäck|solterrass/iu.test(v))&&/(?:soldäcket|solterrassen|takterrassen) (?:är|har) (?:tillfälligt |permanent )?(?:stäng|avstäng|upphör|tagits bort)/iu.test(a.text));
}
const owned=(s,r)=>fits(s,r)&&s.amenities?.[r.field]?.source?.url===r.source&&s.amenities[r.field].guidance===r.guidance;
const independent=(s,r)=>fits(s,r)&&!owned(s,r)&&(typeof s.amenities?.[r.field]?.available==="boolean"||s.amenities?.[r.field]?.available===null&&s.amenities[r.field].source)?s.amenities[r.field]:undefined;
const candidate=(s,r,now)=>owned(s,r)&&s.amenities[r.field].available===true&&s.amenities[r.field].validTo===validTo&&Number.isFinite(Date.parse(s.amenities[r.field].source.checkedAt))&&Date.parse(s.amenities[r.field].source.checkedAt)<=now?s.amenities[r.field]:undefined;
export async function collectOutdoorSiteAccess(f,previous,stamp,fetchOfficial,trySource){
 const r=outdoorSiteRules.find(x=>x.id===f?.id||x.parent?.id===f?.id),i=r?target(f,r):-1,now=Date.parse(stamp);
 if(i<0||!Number.isFinite(now))return f;
 const s=f.sections[i];
 if(independent(s,r))return f;
 if(independent(previous,r))return {...f,sections:f.sections.map((x,j)=>j===i?{...s,amenities:{...s.amenities,[r.field]:independent(previous,r)}}:x)};
 const prior=[candidate(s,r,now),candidate(previous,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
 const within=stamp.slice(0,10)<=validTo,recent=within&&prior&&now-Date.parse(prior.source.checkedAt)<23*3600000;
 let checks;
 if(within&&!recent)checks=await Promise.all(r.pages.map(p=>trySource(p.url,async()=>verifyOutdoorSitePage(await fetchOfficial(p.url),p))));
 const value=within&&(checks?.every(v=>v===true)?{available:true,source:{url:r.source,checkedAt:stamp},validTo,guidance:r.guidance}:(!checks||checks.every(v=>v!==false))&&prior&&now-Date.parse(prior.source.checkedAt)<7*86400000?prior:undefined);
 const visit=s.visit??{notes:[],links:[]},links=r.pages.map(p=>({title:p.url===r.source?(r.field==="gym"?"Gym vid badanläggningen":r.field==="relaxArea"?"Soldäck eller solterrass vid badet":"Tillgänglighet vid utebadets entré"):"Aktuell information om anläggningen",url:p.url}));
 const notes=visit.notes.filter(n=>n!==r.guidance),vlinks=visit.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
 if(value){notes.push(r.guidance);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
 if(!value&&!owned(s,r)&&!visit.notes.includes(r.guidance))return f;
 return {...f,sections:f.sections.map((x,j)=>j===i?{...s,amenities:{...s.amenities,[r.field]:value||{available:null}},visit:{...visit,notes,links:vlinks}}:x)};
}
