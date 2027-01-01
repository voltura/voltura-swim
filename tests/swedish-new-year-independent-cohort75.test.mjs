import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
import { refreshReviewedAccessibility } from "../scripts/reviewed-accessibility.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";

const stamp = "2027-01-01T00:44:00Z", next = "2027-01-02T00:00:00Z", today = "2027-01-01";
const soft = async (_, fn) => { try { return await fn(); } catch { return undefined; } };
const fixture = id => ({ id, sections: [{ id, amenities: { gym: { available: null }, cafe: { available: null }, babysim: { available: null } }, hours: [], sources: {}, visit: { notes: [], links: [] } }] });
const page = (url,title,content) => '<link rel="canonical" href="'+url+'"><title>'+title+'</title><body>'+content+'</body>';
const product = (url,title,rows) => page(url,title,'<main><div><h1>'+title+'</h1>'+rows.map(t=>'<p>'+t+'</p>').join('')+'</div></main>');
const cases = [
  ["hotel-1622-spa", "babysim", false, "https://book.hotel1622.se/sv/extras/a59b28b3-afea-4af7-9d6a-204e57609cee", u=>product(u,"LOVSPA MED TONÅRINGEN",[
    "Vänligen notera att det är 16-årsgräns (i målsmans sällskap, 13-årsgräns sön-tors under lov) på hotellet och i spa, men i restaurangen är barn välkomna.",
    "LOVSPA MED TONÅRINGEN (13-årsgräns i målsmans sällskap) gäller följande tider"
  ]), "13-årsgräns"],
  ["ystad-saltsjobad", "babysim", false, "https://booking.ysb.se/en/extras/029ccb1f-8155-4c97-bf39-1f2201274846", u=>product(u,"Pool Club Access",[
    "Lido Club & Spa - the place to be!", "At Lido Club & Spa, the age limit is 16."
  ]),"age limit is 16"],
  ["copperhill-level-spa","babysim",false,"https://www.copperhill.se/en/spa/", u=>page(u,"Spa | Luxury spa in Åre with mountain views | Copperhill Mountain Lodge",'<h1>Spa with a view</h1><p>The age limit is 14, except during Kids Pool Club.</p><p>Children (ages 3–14) accompanied by a guardian are welcome from 8:00 a.m. to 10:00 a.m. and from 1:00 p.m. to 5:00 p.m. Toddlers must wear swim diapers.</p>'),"ages 3–14"],
  ["farjestaden-hotel-skansen-spa","babysim",false,"https://www.hotelskansen.com/paket/spaentre-med-lunch/",u=>page(u,"Spaentré med eller utan lunch - Vardag och Helg | Hotel Skansen",'<h1>Spaentré med/utan lunch</h1><p>Barntider i relaxavdelningen Varje dag 09.00-13.00 Gäller för blöjfria barn under 13 år. Barn över 13år är välkomna alla tider. Barn under 16 år ska besöka relaxen i vuxet sällskap.</p>'),"blöjfria"],
  ["vallentuna-spirit-spa","cafe",true,"https://spiritspa.se/spapaket/",u=>page(u,"Spa upplevelser i Stockholm - Spirit Spa",'<h1>Spapaket</h1><h3>Privat spa för två personer</h3><p>Upplev en lyxig avkoppling i vårt spa. En resa för kropp och själ. Erbjudandet inkluderar: Entré till spa-lounge, inklusive bastu och jacuzzi. Hälsosam mat och dryck. 80 minuters avkopplande behandling som utförs samtidigt.</p>'),"Hälsosam mat och dryck"],
  ["harads-badhus","gym",true,"https://flyttatillboden.se/bostadsomraden/harads/",u=>page(u,"Harads – Flytta till Boden",'<h1>Harads</h1><ul><li class="ekit-stylish-list-content-wrapper">4. Badhus, gymnastiksal och gym Badhuset erbjuder motionssim och simträning, bastubad med mera. I byggnaden driver Harads idrottsförening ett gym och här finns också en bokningsbar gymnastiksal.</li></ul>'),"I byggnaden"],
  ["mellanselsbadet","gym",true,"https://mellansel.se/gym/",u=>page(u,"Gym - Mellansels IF",'<h1>Mellansels Gym</h1><p>Gymmet är öppet alla dagar 05.00 – 23.00.</p><li>Dagkort 80 kr/dag gäller mellan kl 05.00-23.00 alla dagar och inget krav på medlemskap</li><p>Mellansels Turism och CampingMellansels BadetMellansels IF</p><p>Badhusvägen 1895 40 Mellansel</p>'),"Mellansels Badet"]
];

test("Independently sourced hotel age limits, specific private food package and same-site gyms are exact and fail closed", async () => {
  for(const [id,key,available,url,make,phrase] of cases) {
    const input = fixture(id);
    const read = html => async u => { if(u !== url) throw Error("offline"); return html; };
    const html=make(url);
    const result=(await collectVerifiedSwedishFilters(input,undefined,stamp,read(html),soft,today)).sections[0];
    assert.deepEqual(result.amenities[key],{available,source:{url,checkedAt:stamp}},id);
    for(const rejected of [make("https://unrelated.test/"),html.replace(phrase,"unrelated")]){
      const failed=(await collectVerifiedSwedishFilters(input,undefined,stamp,read(rejected),soft,today)).sections[0];
      assert.equal(failed.amenities[key].available,null,id);
      const retained=(await collectVerifiedSwedishFilters(input,result,next,read(rejected),soft,"2027-01-02")).sections[0];
      assert.deepEqual(retained.amenities[key],result.amenities[key],id);
    }
    const foreign=fixture("unrelated");
    assert.deepEqual(await collectVerifiedSwedishFilters(foreign,undefined,stamp,read(html),soft,today),foreign);
  }
});

test("Hjortviken indoor age proof must never classify the separate child-friendly outdoor pool",async()=>{
  const id="hjortviken-pool-club",url="https://hjortviken.se/en/family-friends/";
  const input=fixture(id);input.sections.push({...fixture("hjortviken-pool-club-utomhus").sections[0]});
  const html=page(url,"Family & Friends Hotel Gothenburg | Hjortviken", '<main><h1>Family &amp; Friends</h1><p>Yes, our Pool Club Bay Bay has an age limit of 13 years old when accompanied by a parent or guardian in the morning. From 3:00 PM, the age limit is 16 years old with a parent or guardian. The outdoor pool has no age limit but always requires a parent or guardian present.</p></main>');
  const read=async u=>{if(u!==url)throw Error("offline");return html;};
  const result=await collectVerifiedSwedishFilters(input,undefined,stamp,read,soft,today);
  assert.equal(result.sections[0].amenities.babysim.available,false);
  assert.deepEqual(result.sections[1],input.sections[1]);
});

test("Reviewed equipment photograph proves only the exact visible municipal equipment page and byte digest", async () => {
  const id="pool",url="https://municipal.test/pool/equipment",photo="https://municipal.test/photo.webp";
  const bytes=new TextEncoder().encode("synthetic-reviewed equipment image");
  const rule={url,selector:"main h1",evidence:["^Equipment$"],image:{selector:"main img[src='/photo.webp']",url:photo,sha256:createHash("sha256").update(bytes).digest("hex")},summary:"Mobil bassänglyft."};
  const html='<main><h1>Equipment</h1><img src="/photo.webp"></main>';
  async function run(markup,image,previous){
    const f=fixture(id);
    const read=async(u,format)=>{if(u===url)return markup;if(u===photo&&format==="bytes"&&image)return image;throw Error("offline");};
    await refreshReviewedAccessibility([f],{[id]:rule},new Map(previous?[[id,previous]]:[]),read,soft,previous?next:stamp);
    return f.sections[0];
  }
  const verified=await run(html,bytes);
  assert.deepEqual(verified.amenities.accessible,{available:true,source:{url,checkedAt:stamp}});
  assert.equal((await run(html,new Uint8Array([1]))).amenities.accessible,undefined);
  assert.equal((await run(html.replace("<img","<img hidden"),bytes)).amenities.accessible,undefined);
  assert.equal((await run(html.replace("/photo.webp","/wrong.webp"),bytes)).amenities.accessible,undefined);
  assert.deepEqual((await run(html,undefined,verified)).amenities.accessible,verified.amenities.accessible);
});

test("Himnabadet's reviewed 2027 organiser edition carries a finite validity, protects exact identity and expires", async()=>{
  const meta=swimOrganiserReviews.find(r=>r.facilityId==="himnabadet");
  const html=page(meta.url,"Simskola Himnabadet",'<main><h1>Simskola Himnabadet</h1><p>'+meta.proof+'</p></main>');
  const rule={...meta,digest:swimOrganiserArticle(html,meta.url).digest};
  const f={id:meta.facilityId,name:meta.destination[0],operator:meta.destination[1],municipalityCode:meta.destination[2],sections:[{id:meta.sectionId,name:meta.destination[3],address:meta.destination[4],environment:meta.destination[5],reservationOnly:meta.destination[6],website:meta.website,amenities:{classes:{available:null}}}]};
  const {refreshSwimOrganisers}=swimOrganiserCollector([rule]);
  await refreshSwimOrganisers([f],new Map(),async()=>html,soft,stamp,today);
  assert.equal(f.sections[0].amenities.classes.available,true);
  assert.equal(f.sections[0].amenities.classes.validTo,"2027-08-31");
  const foreign=structuredClone(f);foreign.sections[0].address="different";foreign.sections[0].amenities.classes={available:null};
  await refreshSwimOrganisers([foreign],new Map(),async()=>html,soft,stamp,today);
  assert.equal(foreign.sections[0].amenities.classes.available,null);
  await refreshSwimOrganisers([f],new Map(),async()=>html,soft,"2027-09-01T00:00:00Z","2027-09-01");
  assert.deepEqual(f.sections[0].amenities.classes,{available:null});
});

test("Recurring official outdoor swimming programmes preserve precise section ownership and do not claim an edition date", async()=>{
  for(const sectionId of ["valkebobadet","medley-tinnerbacksbadet-utomhusbad","furulundsbadet","getingebadet"]){
    const meta=swimOrganiserReviews.find(r=>r.sectionId===sectionId&&r.key==="classes");
    const html=page(meta.url,"Swim programme",'<main><h1>Swim programme</h1><p>'+meta.proof+'</p></main>');
    const rule={...meta,digest:swimOrganiserArticle(html,meta.url).digest};
    const exact={id:meta.sectionId,name:meta.destination[3],address:meta.destination[4],environment:meta.destination[5],reservationOnly:meta.destination[6],website:meta.website,amenities:{classes:{available:null}}};
    const sibling={...exact,id:meta.sectionId+"-unrelated",environment:"indoor",amenities:{classes:{available:null}}};
    const f={id:meta.facilityId,name:meta.destination[0],operator:meta.destination[1],municipalityCode:meta.destination[2],sections:[exact,sibling]};
    const {refreshSwimOrganisers}=swimOrganiserCollector([rule]);
    await refreshSwimOrganisers([f],new Map(),async()=>html,soft,next,"2027-01-02");
    assert.equal(f.sections[0].amenities.classes.available,true);
    assert.equal(f.sections[0].amenities.classes.validTo,undefined);
    assert.deepEqual(f.sections[1],sibling);
    assert.equal(f.sections[1].amenities.classes.available,null);
  }
});

test("Malmö's exact 2027 adult programme proves both named outdoor baths, with a single article review", async()=>{
  const rules=swimOrganiserReviews.filter(r=>["lindangsbadet","rosengardsbadet"].includes(r.facilityId)&&r.url.endsWith("/Sommarsimskola-for-vuxna.html"));
  assert.equal(rules.length,2);
  const first=rules[0],html=page(first.url,"Sommarsimskola för vuxna - Malmö stad",'<main><h1>Sommarsimskola för vuxna</h1><p>'+first.proof+'</p></main>');
  const reviewed=rules.map(r=>({...r,digest:swimOrganiserArticle(html,r.url).digest}));
  const facilities=rules.map(r=>({id:r.facilityId,name:r.destination[0],operator:r.destination[1],municipalityCode:r.destination[2],sections:[{id:r.sectionId,name:r.destination[3],address:r.destination[4],environment:r.destination[5],reservationOnly:r.destination[6],website:r.website,amenities:{classes:{available:null}}}]}));
  const {refreshSwimOrganisers}=swimOrganiserCollector(reviewed);
  let count=0;const now=new Date(Math.ceil(Date.parse("2027-01-20T00:00:00Z")/(7*24*3600000))*7*24*3600000).toISOString();
  await refreshSwimOrganisers(facilities,new Map(),async()=>{count++;return html;},soft,now,now.slice(0,10));
  assert.equal(count,1);
  for(const f of facilities){assert.equal(f.sections[0].amenities.classes.available,true);assert.equal(f.sections[0].amenities.classes.validTo,"2027-08-31");}
});
