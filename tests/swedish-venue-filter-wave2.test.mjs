import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import english from "../data/catalogue-english.json" with { type: "json" };

const date="2026-12-20", before=date+"T15:00:00Z", after=date+"T15:45:00Z";
const safe=async(_,fn)=>{try{return await fn();}catch{return undefined;}};
const section=(id)=>({id,amenities:{gym:{available:true}},hours:[{label:"Public hours"}]});
const rule=(url,title,body)=>({url,html:'<link rel="canonical" href="'+url+'"><title>'+title+'</title>'+body});
const open=(url,h1,heading,proof)=>rule(url,h1,'<main><h1>'+h1+'</h1><h2>'+heading+'</h2>'+proof+'</main>');
const fixtures={
  "boxholms-simhall":[["relaxArea",open("https://www.boxholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/hallar-och-anlaggningar","Hallar och anläggningar","Simhall",
    "<p>Boxholms simhall erbjuder:</p><ul><li>Bastu och relax för avkoppling.</li></ul>")]],
  "satra-brunn-spa":[["cafe",rule("https://satrabrunn.se/spa/spa-over-dagen/","Sätra brunn - Ta en spa tur över dagen och skäm bort dig själv",
    "<main><h2>Alla behöver en härlig spadag!</h2><h2>Dagspa / Söndagsspa från 1095 kr/pers</h2><ul><li>Onsdag-fredagar börjar dagen med lunch som serveras i Brunnsgårdens restaurang.</li></ul></main>")]],
  "billingehus-elevation-spa":[["cafe",open("https://billingehus.com/erbjudanden/kvallsfrid/","Kvällsfrid","Avsluta dagen med en rofylld stund på spa",
    "<p>Starta med en bistrorätt på Uno Bar &amp; Bistro och fortsätt till spa. På kvällen dukas plockmat upp i vår spalounge.</p>")]],
  "lejondals-slott-spa":[["cafe",open("https://lejondalsslott.se/spa","Spa &amp; Wellness i slottsmiljö","dagspa",
    "<p>Boka ett dagspa i vår Pool Lounge med frukostbuffé eller vår omtyckta Afternoon Tea.</p>")]],
  "orbaden-spa":[["cafe",open("https://orbaden.se/spa/dagspa/","Dagspa","Spaentré med frukostbuffé",
    "<p>Börja dagen med vår härliga frukostbuffé i restaurangen.</p><ul><li>Spaentré</li></ul>")]],
  "kiviks-hotell-spa":[["cafe",rule("https://kivikshotell.se/dagspa-upplevelser/","Dagspa &amp; Spa-upplevelser | Kiviks Hotell Österlen",
    "<main><h2>Lounge och Spa</h2><p>Njut av en valfri rätt från vår Loungemeny i vår glaslounge kombinerat med en avkopplande stund.</p></main>")]],
  "johannesbergs-slott-spa":[["cafe",rule("https://www.johannesbergsslott.se/dagspa-lunch.html","Dagspa med Lunch - JOHANNESBERGS SLOTT",
    '<h2 class="wsite-content-title">DAGSPA MED LUNCH</h2><table><tr><td>På Johannesbergs Slott erbjuder vi dagspa och en välsmakande lunch. Dagspa med lunch för separat bokning.</td></tr></table>')]],
  "smogens-hafvsbad":[["cafe",rule("https://www.smogenshafvsbad.se/spa/dagspa/","Njutningsfulla Dagspa &amp; Spapaket på Smögens Hafvsbad",
    "<h1>Dagspa</h1><h2>Morgonsol</h2><p>Starta med en härlig frukost och avsluta med en utsökt lunch i vår restaurang.</p>")]],
  "vansbro-simhall":[["sauna",open("https://www.vansbro.se/uppleva-och-gora/idrott-och-motion/simhall-och-gym/trivsel-och-ordningsregler.html",
    "Trivsel och ordningsregler","Trivsel och ordningsregler","<p>För att du ska känna dig trygg och trivas när du är hos oss på Vansbro Simhall och Gym.</p><ul><li>I bastun sitter man på handduk, naken.</li></ul>")],
    ["relaxArea",open("https://www.vansbro.se/uppleva-och-gora/turism.html","Turism i Vansbro","Besök",
    "<p>I Medborgarhuset i Vansbro finns en simhall med 25-metersbassäng, bastu och relaxavdelning.</p>")]],
};
test("Municipal relax and day-spa dining evidence update only their own venue filters",async()=>{
  for(const [id,rules] of Object.entries(fixtures)){
    const venue={id,sections:[section(id)]};
    const find=async url=>rules.find(([,value])=>value.url===url)?.[1].html;
    const updated=(await collectVerifiedSwedishFilters(venue,undefined,before,find,safe,date)).sections[0];
    const expected={...venue.sections[0].amenities};
    for(const [key,fixture] of rules)expected[key]={available:true,source:{url:fixture.url,checkedAt:before}};
    assert.deepEqual(updated.amenities,expected,id);
    assert.deepEqual(updated.hours,venue.sections[0].hours,id);
    assert.equal(updated.visit.notes.length,rules.length,id);
    for(const note of updated.visit.notes)assert.ok(english[note],id);
    const wrong=async url=>(await find(url)).replace('rel="canonical" href="','rel="canonical" href="https://example.test/');
    assert.deepEqual((await collectVerifiedSwedishFilters(venue,updated,after,wrong,safe,date)).sections[0],updated,id);
    assert.equal(await collectVerifiedSwedishFilters(venue,undefined,after,wrong,safe,date),venue,id);
  }
});
test("Borgholm indoor hot-tub outage is sourced and does not change the outdoor sibling or hours",async()=>{
  const id="borgholms-badhus";
  const indoor=section(id),outdoor={...section("kapelluddens-utomhuspooler"),amenities:{hotTub:{available:true}}};
  const url="https://borgholmsbadhus.se/driftstatus/";
  const source=rule(url,"Driftstatus - Borgholms Badhus","<main><h2>Driftstatus</h2><p>Bubbelpoolen är ur funktion</p></main>");
  const venue={id,sections:[outdoor,indoor]};
  const result=await collectVerifiedSwedishFilters(venue,undefined,before,async()=>source.html,safe,date);
  assert.equal(result.sections[0],outdoor);
  const updated=result.sections[1];
  assert.deepEqual(updated.amenities.hotTub,{available:false,source:{url,checkedAt:before}});
  assert.deepEqual(updated.hours,indoor.hours);
  assert.ok(english[updated.visit.notes[0]]);
  const empty=async()=>source.html.replace("<p>Bubbelpoolen är ur funktion</p>","");
  assert.equal(await collectVerifiedSwedishFilters(venue,undefined,after,empty,safe,date),venue);
  assert.deepEqual((await collectVerifiedSwedishFilters(venue,updated,after,empty,safe,date)).sections[1],updated);
});
