import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { collectJan1ApprovedMunicipalAdmission, isJan1ApprovedMunicipalOwner } from "../scripts/jan1-approved-municipal-admission.mjs";
const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const rule=id=>rules[id].find(x=>x.format==="jan1ApprovedMunicipal2027");

test("Arboga official 2027 adopted Ekbacksbadet indoor and outdoor admission use distinct rows under the same facility",async()=>{
  const inner=rule("ekbacksbadet"), outer=rule("ekbacksbadet-utebad");
  const docs=new Map([
    ["https://arboga.se/download/18.1451ae0f1a23a65c48eadbf/1796310190000/Kommunfullm%C3%A4ktiges%20protokoll%202026-11-26.pdf","2980b62e8ec132c559e71c7ac3266c449567ae4663a0c250b28d2a16ce634afb"],
    ["https://arboga.se/download/18.416c453d1a1ce527151ee351/1795093215405/33.2%20Taxa%20Ekbacksbadet%202027.pdf","834dc191a3fc09ca070032947ab8b3cf8d4ce77c939e2a2eb0f8b5756aa2d95d"],
  ]);
  const collect=r=>collectJan1ApprovedMunicipalAdmission(r,async u=>docs.get(u),"2027-01-01",x=>x);
  assert.deepEqual((await collect(inner)).prices,["Barn 0–2 år – gratis","Barn 3–6 år – 46 kr","Ungdom 7–19 år – 67 kr","Vuxen från 20 år – 98 kr","Pensionär – 52 kr","Familjebad (2 vuxna, 3 barn) – 262 kr"]);
  assert.deepEqual((await collect(outer)).prices,["Barn 0–2 år – gratis","Barn 3–6 år – 39 kr","Ungdom 7–19 år – 47 kr","Vuxen från 20 år – 67 kr","Pensionär – 39 kr","Familjebad (2 vuxna, 3 barn) – 156 kr"]);
  assert.equal(isJan1ApprovedMunicipalOwner("ekbacksbadet","ekbacksbadet-utebad",outer),true);
  assert.equal(isJan1ApprovedMunicipalOwner("ekbacksbadet-utebad","ekbacksbadet-utebad",outer),false);
  assert.equal(isJan1ApprovedMunicipalOwner("ekbacksbadet","ekbacksbadet-utebad",inner),false);
  docs.set(docs.keys().next().value,"changed");
  await assert.rejects(collect(inner),/changed/);
});

test("Jönköping public Nov 11 accepted 2027 p7 day rates cover only the three named outdoor baths",async()=>{
  const docs=new Map([
    ["https://docs.netpublicator.com/api/public/r86707370/document/3c5bb521b89198dc14fe-ec74-4336-a027-a28e2213914e?hash=622e742871d759-ba31c2f4ad7e75096-2aae57951ebb10203674","d27b95726859e0640f4b5871b48ae1bd84fa91612a4e931548145bf3b036452b"],
    ["https://docs.netpublicator.com/api/public/r86707370/document/666499c061054ce5b49c-6216-42fe-ae34-392db8d53da7?hash=622e742871d759-ba31c2f4ad7e75096-2aae57951ebb10203674-ac80e27d571410203704","da0edee11ae69bc0469728372b928bd1ab422799864e5d5b443e4800818c026d"],
    ["https://docs.netpublicator.com/api/public/r86707370/document/e8bd0324ef11fd4caae3-dcc5-4ce1-99f1-c42fdd85cf98?hash=622e742871d759-ba31c2f4ad7e75096-2aae57951ebb10203674-ac80e27d571410203704","104cd31db43ce903534d780adee59584775add94d25a3db88ebd28071ed5b2e9"],
  ]);
  const collect=id=>collectJan1ApprovedMunicipalAdmission(rule(id),async u=>docs.get(u),"2027-01-01",x=>x);
  const a=await collect("attarpsbadet");
  assert.deepEqual(a.prices,["Vuxen – 90 kr","Pensionär/student – 60 kr","Ungdom 7–19 år – 45 kr","Barn 3–6 år – 30 kr","Familj – 240 kr","Minifamilj – 135 kr"]);
  assert.deepEqual(await collect("brunstorpsbadet"),a);
  assert.deepEqual(await collect("kumlabybadet"),a);
  assert.equal(isJan1ApprovedMunicipalOwner("stadsgardsbadet","stadsgardsbadet",rule("attarpsbadet")),false);
  assert.match(a.terms[0],/Kontrollera familjevillkoren/);
  docs.set(docs.keys().next().value,"changed");await assert.rejects(collect("attarpsbadet"),/changed/);
});

test("Österåsbadets outdoor admission is the ordinary family ticket only when published inclusion and 2027 change list remain exact",async()=>{
  const {collectOsterasOutdoorDayAdmission}=await import("../scripts/jan1-extension-current-admission.mjs");
  const r=rules["osterasbadet-utebadet"][0];
  const html='<div><h2 id="h-PriserFamiljebadet">Priser: Familjebadet</h2><p>Ingår i priset: Entré till Familjebadet, Motionsbassängen (under dess öppettider) samt Sommarbadet (under säsong)</p><h3>Enkel</h3><p>Barn 0-2 år* Gratis</p><p>Barn 3-6 år* 50 kr</p><p>Ungdom 7-17 år* 70 kr</p><p>Vuxen 110 kr</p><p>Pensionär 90 kr</p><p>Funktionshinder 90 kr</p><p>Grupp** 280 kr</p><h3>Röd avgång</h3><p>Vuxen 77 kr</p><p>Barn 0-12 år behöver vara i sällskap med ombytt vuxen.</p><p>Grupp: Max 5 personer där 1-2 är vuxna.</p></div>';
  const news='<h1>Österåsbadet får nya årskort till relaxen och ändrade priser</h1><h2 id="h-Dettaarnytt">Detta är nytt:</h2><ul><li>Röd avgång på Relaxavdelningen höjs från 140 till 150 kr.</li><li>Nytt årskort till Relaxavdelningen kommer att finnas. Vuxen kostar 4 000 kr och pensionär/person med funktionsnedsättning kostar 3 000 kr. Handduk och morgonrock ingår, liksom entré till Motionsbassängen och Familjebadet.</li><li>Vattengympa: Drop-in höjs från 100 till 150 kr per tillfälle. Terminspriset höjs från 800 till 900 kr. Klippkort 12 gånger till vattengympa drop-in och sluten grupp försvinner.</li><li>Köp av armband, ersättning för borttappat armband och personligt kort kostar 100 kr.</li><li>Tilläggsrabatterna som tidigare funnits när man har årskort och vill köpa enkel entrébiljett till övriga avdelningar försvinner.</li></ul><p>De nya priserna och avgifterna gäller från och med den 1 januari 2027.</p>';
  const summer='<p>Utomhusbadet ingår i entrén till Familjebadet.</p>';
  const read=async u=>u===r.url?html:u.includes("2026-12-17")?news:summer;
  const a=await collectOsterasOutdoorDayAdmission(r,read,"2027-01-01");
  assert.deepEqual(a.prices,["Barn 0–2 år – gratis","Barn 3–6 år – 50 kr","Ungdom 7–17 år – 70 kr","Vuxen – 110 kr","Pensionär – 90 kr","Funktionshinder – 90 kr","Grupp (max 5 personer, 1–2 vuxna) – 280 kr"]);
  assert.match(a.terms[0],/Inte pris för enbart utomhusbadet/);
  await assert.rejects(collectOsterasOutdoorDayAdmission(r,async u=>u.includes("2026-12-17")?news.replace("</ul>","<li>Familjebadet vuxen 120 kr.</li></ul>"):read(u),"2027-01-01"),/scope/);
  await assert.rejects(collectOsterasOutdoorDayAdmission(r,async u=>u===r.url?html.replace("Sommarbadet (under säsong)","Relaxavdelningen"):read(u),"2027-01-01"),/inclusion/);
});

test("Fagersta common facility official outdoor-only summer scope supports same 2027 tariff, not unrelated entry",async()=>{
  const {collectFagerstaOutdoorDayAdmission,cachedFagerstaOutdoorDayAdmission}=await import("../scripts/jan1-extension-current-admission.mjs");
  const {fagersta2027Protocol,fagersta2027Tariff}=await import("../scripts/fagersta-adopted-2027-admission.mjs");
  const r=rules["fagerstahallen-utebad"][0],price="https://fagersta.se/uppleva--gora/idrottshallar-lokaler-och-anlaggningar/fagerstahallen/priser-fagerstahallen",swim=price.replace("priser-fagerstahallen","simhall");
  const pages=new Map([
    [swim,'<title>Simhall</title><p>I Fagerstahallen kan vi erbjuda både inomhus- och utomhusbad.</p><p>Badet är endast öppet under juni, juli och augusti och då är inomhusbadet stängt.</p><a href="'+price+'">Priser Fagerstahallen</a>'],
    [price,'<title>Priser Fagerstahallen</title><p>Här hittar du priser för Fagerstahallens bad- och gymanläggning samt våra lokalhyror.</p><p>Alla som besöker badanläggningen betalar entréavgift.</p>'],
    [fagersta2027Protocol,"6eec6c6f567bd24b8b095eaff8e43db0eaa3286da0a36de0997b8dd71cdedc8c"],
    [fagersta2027Tariff,"f9b25dcc141f3830eb1ef0af5ac7cc647801acaaa90f579f5e58c1794365f25e"]
  ]);
  const collect=()=>collectFagerstaOutdoorDayAdmission(r,async u=>pages.get(u),"2027-01-01",x=>x);
  const a=await collect();assert.equal(a.prices[0],"Vuxen – 80 kr");assert.match(a.terms[0],/inomhusbadet stängt/);
  const previous={...a,title:r.title,url:r.url,scope:r.heading,checkedAt:"2027-01-01T00:00:00Z"};
  assert.equal(cachedFagerstaOutdoorDayAdmission(r,"fagerstahallen-utebad",previous,"2027-01-01T22:59:00Z","2027-01-01"),previous);
  assert.equal(cachedFagerstaOutdoorDayAdmission(r,"fagerstahallen",previous,"2027-01-01T22:59:00Z","2027-01-01"),undefined);
  pages.set(swim,pages.get(swim).replace("då är inomhusbadet stängt.",""));
  await assert.rejects(collect(),/outdoor scope/);
});

test("Lögarängsbadet ordinary day ticket only attaches to the outdoor section while the explicit both-pools inclusion is visible",async()=>{
  const {refreshAdmission}=await import("../scripts/admission.mjs");
  const id="medley-logarangsbadet-utomhusbad",r=rules[id][0];
  let h='<div class="toggle-wrapper"><p>Biljetten ger dig tillgång till inomhusbadet &amp; utomhusbadet.</p><h4>BadEntré alla tider</h4>';
  for (const [label,value] of [["Vuxen","80 kr"],["Pensionär","60 kr"],["Barn 0-3 år","Kostnadsfritt"],["Barn 4-11 år","45 kr"],["Ungdom 12-19 år","60 kr"],["Familj (2 vuxna + 2 barn/ungdom)","210kr"]]) h+='<div class="price-item"><span class="price-label">'+label+'</span><span class="price-value">'+value+'</span></div>';
  h+="</div>";
  const refresh=async html=>{const f={id:"medley-logarangsbadet",name:"Lögarängsbadet",sections:[{id}]};await refreshAdmission([f],{[id]:[r]},new Map(),async()=>html,async(_,run)=>{try{return await run()}catch{}}, "2027-01-01T00:00:00Z","2027-01-01");return f.sections[0].admission??[]};
  const a=(await refresh(h))[0];assert.equal(a.prices.length,6);assert.deepEqual(a.terms,["Biljetten ger dig tillgång till inomhusbadet & utomhusbadet."]);
  assert.equal((await refresh(h.replace("inomhusbadet &amp; utomhusbadet","inomhusbadet"))).filter(a=>a.prices.length).length,0);
});

test("Göteborg 2027 common day tariff uses adopted numeric price and official outdoor booking/conditional senior scope",async()=>{
  const {collectGoteborgOutdoorDayAdmission,cachedGoteborgOutdoorDayAdmission,goteborg2027Price}=await import("../scripts/jan1-extension-current-admission.mjs");
  const r=rules["lundbybadet-utomhus"][0];
  const pages=new Map([
    ["https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/badplatser/hitta-badplatser-utomhusbad?id=7267","<title>Lundbybadets utomhusbad - Göteborg stad</title><p>Du bokar och betalar entéavgift till Lundbybadet.</p>"],
    ["https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/motion-och-halsa/gym-och-motionscentrum/traning-for-seniorer","<p>Som senior simmar du gratis på alla idrotts- och föreningsförvaltningens simhallar på vardagar fram till kl 14.</p>"],
    ["https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/bad--och-simhallar/fri-badentre-for-pensionarer-och-barn","<p>betala en deposition på 100 kronor</p><p>Fri entré gäller endast under tider då simhallarna är öppna för allmänheten</p>"],
    ["https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/2A8CB52D4403A591C1258ED1002E79D3/$File/Protokoll20261215.signerad.pub.pdf?OpenElement","df721a98830225ac6eca2ad7508c8d67185955895def99b788fc5ac898bc8bd1"],
    [goteborg2027Price,"80b95c85cf6781d540e7fb9b9935c917357f602e661b66fae7d7d26164b36e98"],
    ["https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/CA80821757692BC0C1258EC900500270/$File/12.%20Bilaga%206.%20Kommentarer%20till%20i%20taxor%202027.pdf?OpenElement","5c81cbfe1fe7f3ab6a57738f3907c0618f8ae18e8d953df9c1d6329428c00d2e"]
  ]);
  const collect=()=>collectGoteborgOutdoorDayAdmission(r,async u=>pages.get(u),"2027-01-01",x=>x);
  const a=await collect();assert.equal(a.prices[2],"Student, senior, FaR, arbetslös, person med sjuk- eller aktivitetsersättning – 65 kr");
  assert.match(a.terms[0],/vardagar före kl\. 14.*100 kr deposition/);
  const previous={...a,title:r.title,url:r.url,scope:r.heading,checkedAt:"2027-01-01T00:00:00Z"};
  assert.equal(cachedGoteborgOutdoorDayAdmission(r,"lundbybadet-utomhus",previous,"2027-01-01T22:59:00Z","2027-01-01"),previous);
  assert.equal(cachedGoteborgOutdoorDayAdmission(r,"lundbybadet",previous,"2027-01-01T22:59:00Z","2027-01-01"),undefined);
  pages.set(goteborg2027Price,"changed");await assert.rejects(collect(),/changed/);
});

test("Göteborg 2027 accuracy corrections replace superseded ordinary and pass rates only at named city facilities, not other operators",async()=>{
  const {collectGoteborgCommonAdmission,cachedGoteborgCommonAdmission,goteborg2027Price}=await import("../scripts/jan1-extension-current-admission.mjs");
  const free="https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/simma-och-bada/bad--och-simhallar/fri-badentre-for-pensionarer-och-barn",senior="https://goteborg.se/wps/portal/start/uppleva-och-gora/idrott-motion-och-friluftsliv/motion-och-halsa/gym-och-motionscentrum/traning-for-seniorer",amundon="https://goteborg.se/wps/portal/enheter/lilla-amundons-bad/priser";
  const docs=new Map([
    [free,"<p>Angered Arena, Askims simhall, Frölundabadet (stängt för renovering), Hammarbadet, Lundbybadet och Kärra simhall</p><p>betala en deposition på 100 kronor</p>"],
    [senior,"<p>Som senior simmar du gratis på alla idrotts- och föreningsförvaltningens simhallar på vardagar fram till kl 14.</p>"],
    [amundon,"<title>Priser - Lilla Amundöns bad - Göteborgs Stad</title><p>Person boende i Göteborgs kommun</p><p>Gruppboende utanför Göteborgs kommun</p>"],
    ["https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/2A8CB52D4403A591C1258ED1002E79D3/$File/Protokoll20261215.signerad.pub.pdf?OpenElement","df721a98830225ac6eca2ad7508c8d67185955895def99b788fc5ac898bc8bd1"],
    [goteborg2027Price,"80b95c85cf6781d540e7fb9b9935c917357f602e661b66fae7d7d26164b36e98"],
    ["https://www4.goteborg.se/prod/intraservice/namndhandlingar/samrumportal.nsf/CA80821757692BC0C1258EC900500270/$File/12.%20Bilaga%206.%20Kommentarer%20till%20i%20taxor%202027.pdf?OpenElement","5c81cbfe1fe7f3ab6a57738f3907c0618f8ae18e8d953df9c1d6329428c00d2e"]
  ]);
  const reader=async u=>docs.get(u), collect=r=>collectGoteborgCommonAdmission(r,reader,"2027-01-01",x=>x);
  const city=["angered-arena","askims-simhall","hammarbadet","karra-simhall","lundbybadet"];
  for(const id of city) {
    const ordinary=rules[id].find(r=>r.goteborgProduct==="ordinary"), passes=rules[id].find(r=>r.goteborgProduct==="adultPass"), youth=rules[id].find(r=>r.goteborgProduct==="youthPass");
    const a=await collect(ordinary),b=await collect(passes),c=await collect(youth);
    assert.equal(a.prices[2],"Student, senior, FaR, arbetslös, person med sjuk- eller aktivitetsersättning – 65 kr");
    assert.equal(b.prices.length,12);assert.equal(c.prices.length,6);
    assert.ok(b.prices.includes("Månadsbetalning utan bindningstid, vuxen – 350 kr/mån"));
    assert.ok(!b.prices.some(s=>s.includes("20-gångerskort")));
    assert.match(a.terms[0],/seniorer 65\+.*pension före 65 år/);
    const previous={...a,title:ordinary.title,url:ordinary.url,scope:ordinary.heading,checkedAt:"2027-01-01T00:00:00Z"};
    assert.equal(cachedGoteborgCommonAdmission(ordinary,id,previous,"2027-01-01T22:59:00Z","2027-01-01"),previous);
    assert.equal(cachedGoteborgCommonAdmission(ordinary,"other",previous,"2027-01-01T22:59:00Z","2027-01-01"),undefined);
    assert.equal(rules[id].find(r=>r.title==="Priser och badentré").validTo,"2026-12-31");
    assert.ok(rules[id].find(r=>r.title==="Fri badentré – barn och pensionärer"));
  }
  const season=rules["lilla-amundons-bad"].find(r=>r.goteborgProduct==="amundonSeason");
  const restricted=await collect(season);
  assert.deepEqual(restricted.prices,["Person boende i Göteborgs kommun – 170 kr","Person boende utanför Göteborgs kommun – 450 kr","Gruppboende inom Göteborgs kommun – 400 kr","Gruppboende utanför Göteborgs kommun – 910 kr"]);
  assert.match(restricted.terms[0],/synlig funktionsnedsättning och behörighet/);
  const other={...rules["lundbybadet"].find(r=>r.goteborgProduct==="ordinary"),goteborgVenue:"valhallabadet"};
  await assert.rejects(collect(other),/Unexpected Göteborg/);
  docs.set(goteborg2027Price,"changed");
  await assert.rejects(collect(season),/changed/);
});

test("Mjölby adopted 2027 summer single admission is distinct from the ordinary indoor rates",async()=>{
  const r=rule("lundbybadet-mjolby-utomhus");
  const docs=new Map([
    ["https://docs.netpublicator.com/api/public/r39954514/document/ef739b805793159bd484-ea32-4bc0-83a8-785e5d972128?hash=5431a22c5b08386-3ea99cc32fc12684937-190478232b7d10127139","806eaddab5c25804be0d03c7a071e5eb35fee88e7be0cb7c38ec9b15b08f44f7"],
    [r.url.replace("#page=5",""),"50b135531419409a7ffd9feb49ffac8c1616e5b5e54af02a724150d0ed835060"],
  ]);
  assert.equal(isJan1ApprovedMunicipalOwner("lundbybadet-mjolby","lundbybadet-mjolby-utomhus",r),true);
  assert.equal(isJan1ApprovedMunicipalOwner("lundbybadet-mjolby","lundbybadet-mjolby",r),false);
  const a=await collectJan1ApprovedMunicipalAdmission(r,async u=>docs.get(u),"2027-01-01",x=>x);
  assert.deepEqual(a.prices,["Vuxen – 55 kr","Vuxen, reducerat pris – 45 kr","Barn 0–16 år – 35 kr"]);
  assert.match(a.terms[0],/sommarperioden/);
  assert.deepEqual((await collectJan1ApprovedMunicipalAdmission(r,async()=>assert.fail(),"2026-12-31",x=>x)).prices,[]);
  docs.set(r.url.replace("#page=5",""),"changed");
  await assert.rejects(collectJan1ApprovedMunicipalAdmission(r,async u=>docs.get(u),"2027-01-01",x=>x),/changed/);
});

test("Falköping signed 2027 municipal tariff distinguishes indoor, Odenbadet outdoor and Floby/Stenstorp outdoor, superseding 2026",async()=>{
 const outer=rule("odenbadet-utebad"),inner=rule("odenbadet"),floby=rule("flobybadet"),sten=rule("stenstorpsbadet");
 const docs=new Map([
   ["https://www.falkoping.se/download/18.4548d0c1a2558f32cadaf/1796815432284/Protokoll%20-%20Kommunfullm%C3%A4ktige%202026-11-30,%20med%20signaturer.pdf","d24e51f58459c6076e650b2830e56d134cd99239ed328fd6e2b3f8ea61a19b87"],
   [outer.url.replace("#page=58",""),"b14e623ca5507ec8fb3b6c5dfc5d98887e1916f6d5bd8998a2847c52f553ffef"],
 ]);
 const collect=r=>collectJan1ApprovedMunicipalAdmission(r,async u=>docs.get(u),"2027-01-01",x=>x);
 assert.deepEqual((await collect(outer)).prices,["Vuxen – 54 kr","Barn/ungdom 3–17 år – 38 kr","Familj (2 vuxna, 2 barn/ungdom) – 143 kr","Minifamilj (1 vuxen, 2 barn/ungdom) – 90 kr"]);
 assert.equal((await collect(inner)).prices[0],"Vuxen – 80 kr");
 assert.equal((await collect(floby)).prices[0],"Vuxen – 43 kr");
 assert.deepEqual(await collect(floby),await collect(sten));
 assert.equal(isJan1ApprovedMunicipalOwner("odenbadet","odenbadet-utebad",outer),true);
 assert.equal(isJan1ApprovedMunicipalOwner("flobybadet","odenbadet-utebad",outer),false);
 for(const id of ["odenbadet","flobybadet","stenstorpsbadet"])assert.equal(rules[id][0].validTo,"2026-12-31");
 docs.set(docs.keys().next().value,"changed");await assert.rejects(collect(inner),/changed/);
});
