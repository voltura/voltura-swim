import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import english from "../data/catalogue-english.json" with { type: "json" };

const day="2026-12-20", before=day+"T13:00:00Z", after=day+"T14:00:00Z";
const f=(id)=>({id,sections:[{id,amenities:{sauna:{available:true}},hours:[{label:"Public swim"}],visit:{notes:["Existing visit fact"],links:[]}}]});
const rule=(id,key,url,title,html)=>({id,key,url,title,html:'<link rel="canonical" href="'+url+'"><title>'+title+'</title>'+html});
const entries=[
  rule("lunnevibadet",null,"https://www.grastorp.se/uppleva-och-gora/lunnevibadet/tillganglighet-pa-lunnevibadet.html",
    "Tillgänglighet på Lunnevibadet",
    '<main><h1>Tillgänglighet på Lunnevibadet</h1><p>Ramp upp till Lunnevibadets entré.</p>'+
    '<p>Låsbart omklädningsrum med egen dusch och duschstol vid receptionen.</p><p>Ramp från receptionen/korridoren ner till simhallen.</p>'+
    '<p>Stora bassängen har en bred trappa med ledstänger ner i bassängen. Det finns ingen personhiss eller lift ner i bassängen.</p>'+
    '<p>Lilla bassängen har en trappa med ledstänger ner i bassängen. Det finns ingen personhiss eller lift ner i bassängen.</p></main>'),
  rule("ranea-badhus",null,"https://www.lulea.se/uppleva--gora/idrott-och-motion/bad/ranea-badhus.html",
    "Råneå badhus",'<main><h1>Råneå badhus</h1><h2>Tillgänglighet</h2><p>Hiss finns ej ner till gymmet.</p></main>'),
  rule("hestraviken-riverside-spa",null,"https://www.hestraviken.se/spa-isaberg-smaland/dagspa-pa-riverside-spa-hestraviken-smaland/",
    "Dagspa - Hestraviken hotell & spa vid Isaberg i Småland",
    '<h1>Dagspa</h1><h2>Hitta till Riverside Spa</h2><p>På fasaden finns en stor skylt med texten Riverside Spa. Entrén ligger på markplan, och själva spaavdelningen finns en våning ner.</p>'),
  rule("kallan-hotell-spa","cafe","https://kallan.kub.se/serviceutbud/","Serviceutbud | Källan Hotel Spa & Konferens",
    '<div class="elementor-widget-container"><p><strong>RESTAURANG och CAFÉ</strong></p><p>Bar, café och kök är öppna under bemannad tid måndag-lördag.</p></div>'),
  rule("bjorna-simhall","gym","https://bjorna.nu/service-tjanster/bjorna-sim-sporthall/","Björna Sim- & sporthall",
    '<div data-elementor-type="wp-page"><h1>Björna Sim- &amp; sporthall</h1><h2>Björnahallen</h2>'+
    '<p>Björnahallen är en samlingsplats för badminton och gym.</p><p>Genom att vi byggt ihop den med simhallen kan vi erbjuda mer.</p></div>'),
  rule("arjeplogs-simhall","accessible","https://arjeplog.se/nyheter/simhall-och-omkladningsrum-halls-stangda-fran-lordag-14-februari/",
    "Uppdatering: Simhallen öppen från tisdag",
    '<main><h1>Uppdatering: Simhallen öppen från tisdag</h1><p>Uppdatering 16/2: Badet öppet som vanligt från tisdag 17 februari. '+
    'Omklädningen på badsidan hänvisas till det tillgänglighetsanpassade omklädningsrummet.</p></main>'),
  rule("copperhill-level-spa","hotTub","https://www.copperhill.se/en/spa/privat-spa/",
    "Private spa | Relax in an exclusive environment | Copperhill Mountain Lodge",
    '<h1>Private spa</h1><div id="services"><div class="section-text text-left black"><h1>An exclusive spa experience</h1>'+
    '<p>Experience a secluded and luxurious oasis with a hot tub, sauna, red light therapy and more.</p></div></div>'),
  rule("hallstaberget-spa","cafe","https://hallstaberget.se/bistro-spa/","Bistro & Spa - Hotell Hallstaberget",
    '<h2>Bistro &amp; spa</h2><p>Vi hälsar er hjärtligt välkomna upp på vårt fantastiska berg i Sollefteå, Hallstaberget! Njut av stunden, maten, drycken.</p>'),
  rule("anderstorps-simhall",null,"https://anderstorpsimhall.se/simhallen/","Simhallen - Anderstorps Simhall och Träningsverket",
    '<article><div id="simhall"><div class="et_pb_text_inner"><h3>BADKALAS I SIMHALLEN</h3>'+
    '<div>Fika kan ni köpa i vår kiosk.</div><div>Du behöver dock boka plats.</div></div></div></article>'),
  rule("bollnas-simhall",null,"https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/bollnas-simhall","Bollnäs simhall",
    '<main><h1>Bollnäs simhall</h1><p>I simhallen finns två bassänger, en 25-metersbassäng med en 3- och 1-meters svikt.</p></main>'),
  rule("dorotea-simhall",null,"https://www.dorotea.se/uppleva-och-gora/aktiviteter-anlaggningar-och-oppettider/simhall/","Simhall",
    '<main><h1>Simhall</h1><p>I Medborgarhuset har vi en fräsch och fin simhall med 25-metersbassäng och svikt.</p></main>'),
];
const trySource=async (_,fn)=>{try{return await fn();}catch{return undefined;}};
const collect=async (venue,prior,entry,stamp,fetch=async u=>{assert.equal(u,entry.url);return entry.html;})=>
  await collectVerifiedSwedishFilters(venue,prior,stamp,fetch,trySource,day);

test("Verified Swedish filters and limited visitor notes only change their exact destination",async()=>{
  for(const entry of entries){
    const value=f(entry.id);
    const section=(await collect(value,undefined,entry,after)).sections[0];
    const expected=entry.key?{...value.sections[0].amenities,[entry.key]:{available:true,source:{url:entry.url,checkedAt:after}}}:value.sections[0].amenities;
    assert.deepEqual(section.amenities,expected);
    assert.deepEqual(section.hours,value.sections[0].hours);
    const note=section.visit.notes[1], link=section.visit.links[0];
    assert.ok(note,entry.id);
    assert.equal(link.url,entry.url);
    assert.ok(english[note]&&english[link.title],entry.id);
    assert.equal(await collect(f("unrelated"),undefined,entry,after).then(v=>v.sections[0].visit.notes.length),1);
  }
});
test("Outages and wrong pages cannot erase verified facts, invent new ones, or refresh stale proof",async()=>{
  for(const entry of entries){
    const original=f(entry.id);
    const last=(await collect(original,undefined,entry,before)).sections[0];
    for(const broken of [async()=>{throw new Error("HTTP 503");},async()=>entry.html.replace('rel="canonical" href="','rel="canonical" href="https://example.test/'),async()=>entry.html.replace(/<(?:p|div)>/gu,"<p hidden>")]){
      const current=(await collect(original,last,entry,after,broken)).sections[0];
      assert.deepEqual(current,last,entry.id);
      assert.equal(await collect(original,undefined,entry,after,broken),original,entry.id);
    }
    const sibling={...original,sections:[...original.sections,{...original.sections[0],id:"sibling"}]};
    assert.equal(await collect(sibling,last,entry,after),sibling);
  }
});
