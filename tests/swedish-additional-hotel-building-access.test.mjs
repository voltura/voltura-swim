import assert from "node:assert/strict";
import {test} from "node:test";
import {verifyVanaBuildingContract,verifyVanaBuildingDeclaration,verifyVanaBuildingHotel,verifyVanaBuildingSpa} from "../scripts/swedish-vana-building-access.mjs";
import {collectAdditionalHotelBuildingAccess,correctBlommenhofBuildingScope,additionalHotelBuildingRules as rules} from "../scripts/swedish-additional-hotel-building-access.mjs";
const now="2027-01-01T14:00:00Z",later="2027-01-09T14:00:00Z";
const page=(u,title,h,body,absent,duplicate)=>'<html><head><title>'+title+'</title>'+(!absent?'<link rel="canonical" href="'+u+'">':"")+(duplicate?'<link rel="canonical" href="'+u+'">':"")+'</head><body><main>'+(Array.isArray(h)?h:[h]).map(x=>'<h1>'+x+'</h1>').join('')+body+'</main></body></html>';
const rows=[
 "att det finns gångväg från parkering fram till huvudentré som är framkomlig för person som använder rullstol eller rullator?",
 "att dörröppningen till hissen är minst 90 cm bred och hissknappar och knappanel sitter högst 120 cm från hissgolvet. Storleken på hissen är minst 1,1 x 1,4 m och utrymmet framför hissen är minst 1,5 x 1,5 m?",
 "att entrédörren är försedd med automatisk dörröppnare?",
 "att person som använder rullstol kan själv ta sig från entrédörren till allmänna utrymmen (inklusive entré/receptionsområde, lokal där frukost serveras, korridorer, kapprum, toaletter etc.)?"
];
const rowsFor=r=>r.conference?[r.conference.passage,"automatisk dörröppnare (huvudentré)?",r.conference.parking,"fri passage till matsal/restaurang för person som använder rullstol?","personhiss för person som använder rullstol?"]:rows;
const pbody=r=>r.map(x=>"<p>"+x+"</p>").join("");
const pages=r=>({
 [r.url]:"<html><body><h1>"+r.hotel+"</h1><p>Ramavtalsleverantören har i sitt anbud, genom att svara JA eller NEJ på ställda tilldelningskriterier avseende Tillgänglighet bekräftat</p>"+rowsFor(r).map(row=>"<div><div>"+row+"</div><div>Ja</div></div>").join("")+(r.declarationNo??[]).map(row=>"<div><div>"+row+"</div><div>Nej</div></div>").join("")+"</body></html>",
 [r.regional]:page(r.regional,r.contractHeading+" - Avropa.se",r.contractHeading+(r.conference?" Helpension - "+r.conference.size:" Behovskategori "+r.category),'<p>Avtalsperiod '+(r.conference?r.conference.start+" - "+r.conference.end:"2026-07-01 - 2030-06-30")+'</p><p>'+(r.contractHotel??r.hotel)+' Avtal: '+r.contractId+' '+r.contractAddress+'</p><section><p>Tillgänglighet '+r.hotel+'</p> <a href="/HotelConferenceAgreementPage/ShowAccessibility/'+r.printId+'/false/">Visa utskriftsvänlig version</a></section>'),
 [r.spaUrl??r.site]:page(r.spaUrl??r.site,r.spaTitle,r.spaHeading,pbody(r.spaEvidence),r.spaAllowAbsentCanonical,r.spaAllowIdenticalDuplicateCanonical),
 [r.hotelUrl]:page(r.hotelUrl,r.hotelTitle,r.hotelHeading,pbody(r.hotelEvidence),r.hotelAllowAbsentCanonical,r.hotelAllowIdenticalDuplicateCanonical),
 ...Object.fromEntries((r.extraPages??[]).map(p=>[p.url,page(p.url,p.title,p.heading,pbody(p.evidence),p.allowAbsentCanonical,p.allowIdenticalDuplicateCanonical)]))
});
const create=r=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[{id:r.id,name:r.name,website:r.site,address:r.address,environment:r.environment,amenities:{gym:{available:true}},pools:[{length:16}],hours:[],closure:{from:"2027-02-01",to:"2027-05-15",text:"Stängt för renovering."},visit:{notes:["Annan uppgift"],links:[]}}]});
const attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("seventeen exact third-party declarations and current day/building routes, with distinct conference row scope",()=>{
 assert.equal(rules.length,17);
 for(const r of rules){
  const p=pages(r);
  for(const [u,verify] of [[r.url,verifyVanaBuildingDeclaration],[r.regional,verifyVanaBuildingContract],[r.spaUrl??r.site,verifyVanaBuildingSpa],[r.hotelUrl,verifyVanaBuildingHotel]])assert.equal(verify(p[u],r),true,r.id);
  for(const label of rowsFor(r))assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace("<div>"+label+"</div><div>Ja</div>","<div>"+label+"</div><div>Nej</div>"),r),false);
  assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace("<div>Ja</div>","<div hidden>Ja</div>"),r),false);
  assert.equal(verifyVanaBuildingContract(p[r.regional].replace(String(r.printId),"9999999"),r),false);
  assert.equal(verifyVanaBuildingContract(p[r.regional].replace(r.conference?"2027-12-31":"2030-06-30","2026-12-31"),r),false);
  assert.equal(verifyVanaBuildingHotel(p[r.hotelUrl].replace(r.hotelEvidence[0],"Separat byggnad"),r),false);
  assert.equal(verifyVanaBuildingSpa(p[r.spaUrl??r.site].replace(r.spaEvidence[0],"Endast boendegäster"),r),false);
  const other=rules.find(x=>x.id!==r.id);
  assert.equal(verifyVanaBuildingDeclaration(p[r.url],other),false);
  assert.equal(verifyVanaBuildingContract(p[r.regional],other),false);
 }
});
test("duplicate canonical exception accepts only exact identical pair on opted-in Selma routes",()=>{
 const r=rules.find(r=>r.id==="selma-spa-sunne"),p=pages(r)[r.site],tag='<link rel="canonical" href="'+r.site+'">';
 assert.equal(verifyVanaBuildingSpa(p,r),true);
 assert.throws(()=>verifyVanaBuildingSpa(p.replace(tag,tag.replace(r.site,"https://example.org/")),r),/ambiguous/);
 assert.throws(()=>verifyVanaBuildingSpa(p.replace(tag,tag+tag),r),/ambiguous/);
 const n=rules.find(r=>r.id==="copperhill-level-spa"),q=pages(n)[n.site],t='<link rel="canonical" href="'+n.site+'">';
 assert.throws(()=>verifyVanaBuildingSpa(q.replace(t,t+t),n),/ambiguous/);
});
test("building accessibility preserves existing data and explicit limitations; expires per exact contract",async()=>{
 for(const r of rules){
  const f=create(r),p=pages(r),read=async u=>p[u],out=await collectAdditionalHotelBuildingAccess(f,undefined,now,read,attempt),s=out.sections[0];
  assert.equal(s.amenities.accessible.available,r.buildingAccessOnly?null:true,r.id);assert.equal(s.amenities.accessible.source.url,r.url);
  const note=r.buildingAccessOnly?s.visit.notes.find(n=>n.includes("tillgänglig väg till spaet")):s.amenities.accessible.guidance;assert.match(note,/byggnad.*entré[n]?; tillgänglig väg till spaet,.*inte verifierade/);
  if(r.conference){assert.match(note,/statliga konferensavtal/);assert.doesNotMatch(note,/90 cm/);}
  else assert.match(note,/90 cm/);
  assert.equal(s.address,r.address);assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.deepEqual(s.closure,f.sections[0].closure);assert.equal(s.visit.links.length,2+(r.extraLinks?.length??0));
  const changed=await collectAdditionalHotelBuildingAccess(out,out.sections[0],later,async u=>u===r.hotelUrl?p[u].replace(r.hotelEvidence[0],"Separat byggnad"):p[u],attempt);assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,[...f.sections[0].visit.notes,...(r.partialAccessNote?[r.partialAccessNote]:[])]);
  const expired=await collectAdditionalHotelBuildingAccess(out,out.sections[0],r.conference?"2028-01-01T00:00:00Z":"2030-07-01T00:00:00Z",read,attempt);assert.equal(expired.sections[0].amenities.accessible.available,null);
  assert.equal((await collectAdditionalHotelBuildingAccess({...f,municipalityCode:"0000"},undefined,now,read,attempt)).sections[0].amenities.accessible,undefined);
  const retry=await collectAdditionalHotelBuildingAccess(f,s,later,async()=>{throw Error("transport")},attempt);assert.deepEqual(retry.sections[0].amenities.accessible,s.amenities.accessible);
  const prior=create(r);prior.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
  assert.deepEqual((await collectAdditionalHotelBuildingAccess(f,prior.sections[0],later,read,attempt)).sections[0].amenities.accessible,prior.sections[0].amenities.accessible);
 }
});
test("Smådalarö scope requires completed same extension with lobby and public nonhotel day admission",async()=>{
 const r=rules.find(r=>r.id==="smadalaro-gard-spa"),f=create(r),p=pages(r);
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>p[u],attempt);
 assert.equal(out.sections[0].amenities.accessible.available,true);
 const extra=r.extraPages[0];
 for(const proof of extra.evidence){
  const modified={...p,[extra.url]:p[extra.url].replace(proof,"Annan byggnad")};
  const held=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>modified[u],attempt);
  assert.equal(held.sections[0].amenities.accessible,undefined);
 }
 assert.match(out.sections[0].amenities.accessible.guidance,/gemensamma hotellbyggnaden och entrén; tillgänglig väg till spaet/);
 assert.equal(out.sections[0].visit.links.some(l=>l.url===extra.url),true);
});

test("Hindåsgården declaration explicitly preserves negative toilet and lodging criteria without wet inference",async()=>{
 const r=rules.find(r=>r.id==="hindasgarden-spa"),f=create(r),p=pages(r);
 assert.equal(verifyVanaBuildingDeclaration(p[r.url],r),true);
 for(const label of r.declarationNo){
  const row="<div>"+label+"</div><div>Nej</div>";
  assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace(row,"<div>"+label+"</div><div>Ja</div>"),r),false);
  assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace(row,""),r),false);
 }
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>p[u],attempt);
 assert.equal(out.sections[0].amenities.accessible.available,true);
 assert.match(out.sections[0].amenities.accessible.guidance,/svarat Nej för toalett för hjälpmedelsanvändare och rullstolsanpassat övernattningsrum/);
 assert.ok(out.sections[0].amenities.accessible.guidance.length<=500);
});

test("Storhogna shared building requires exact physical connection and warns of nonadapted thresholds",async()=>{
 const r=rules.find(r=>r.id==="storhogna-pool"),f=create(r),p=pages(r);
 assert.equal(verifyVanaBuildingDeclaration(p[r.url],r),true);
 assert.equal(verifyVanaBuildingDeclaration(p[r.url].replace("<div>trösklar? (inga eller anpassade trösklar)</div><div>Nej</div>","<div>trösklar? (inga eller anpassade trösklar)</div><div>Ja</div>"),r),false);
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>p[u],attempt);
 assert.equal(out.sections[0].amenities.accessible.available,true);
 assert.match(out.sections[0].amenities.accessible.guidance,/svarat Nej för inga\/anpassade trösklar/);
 assert.ok(out.sections[0].amenities.accessible.guidance.length<=500);
 for(const extra of r.extraPages){
  const modified={...p,[extra.url]:p[extra.url].replace(extra.evidence[0],"Annan byggnad")};
  const held=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>modified[u],attempt);
  assert.equal(held.sections[0].amenities.accessible,undefined);
 }
});

test("Yasuragi requires current owner both address numbers and the existing building redesign",async()=>{
 const r=rules.find(r=>r.id==="yasuragi"),f=create(r),p=pages(r);
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>p[u],attempt);
 assert.equal(out.sections[0].amenities.accessible.available,true);
 assert.equal(out.sections[0].address,"Hamndalsvägen 8");
 for(const extra of r.extraPages)for(const evidence of extra.evidence){
  const modified={...p,[extra.url]:p[extra.url].replace(evidence,"Annan byggnad")};
  const held=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>modified[u],attempt);
  assert.equal(held.sections[0].amenities.accessible,undefined);
 }
});

test("Mora hotel building declaration uses exact category 3 plus current hotel and property identity",async()=>{
 const r=rules.find(r=>r.id==="mora-hotell-spa"),f=create(r),p=pages(r);
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>p[u],attempt);
 assert.equal(out.sections[0].amenities.accessible.available,true);
 assert.match(out.sections[0].amenities.accessible.guidance,/hiss med minst 90 cm dörrbredd/);
 const extra=r.extraPages[0];
 const modified={...p,[extra.url]:p[extra.url].replace(extra.evidence[0],"Annan hyresgäst")};
 const held=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>modified[u],attempt);
 assert.equal(held.sections[0].amenities.accessible,undefined);
});

test("Upper House, Arken and Orbaden require exact current shared hotel building and independent public day entry",async()=>{
 for(const id of ["upper-house-spa","arken-art-garden-spa","orbaden-spa"]){
  const r=rules.find(r=>r.id===id),f=create(r),p=pages(r);
  const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>p[u],attempt);
  assert.equal(out.sections[0].amenities.accessible.available,true,id);
  assert.match(out.sections[0].amenities.accessible.guidance,/gemensamma hotellbyggnaden och entrén; tillgänglig väg till spaet/);
  assert.ok(out.sections[0].amenities.accessible.guidance.length<=500);
  if(id==="upper-house-spa")assert.match(out.sections[0].amenities.accessible.guidance,/tillgänglig toalett i hotellobbyn/);
  if(id==="arken-art-garden-spa")assert.match(out.sections[0].amenities.accessible.guidance,/anpassad toalett på plan 1/);
  for(const extra of r.extraPages??[])for(const evidence of extra.evidence){
   const held=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>u===extra.url?p[u].replace(evidence,"Annan byggnad"):p[u],attempt);
   assert.equal(held.sections[0].amenities.accessible,undefined,id);
  }
 }
});

test("Blommenhof hotel-building declaration never becomes a spa accessibility claim",async()=>{
 const r=rules.find(r=>r.id==="blommenhof-skogens-ro"),f=create(r),p=pages(r),read=async u=>p[u];
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,read,attempt),s=out.sections[0];
 assert.equal(s.amenities.accessible.available,null);
 assert.equal(s.amenities.accessible.source.url,r.url);
 assert.equal(s.amenities.accessible.guidance,undefined);
 const note=s.visit.notes.find(n=>n.includes("tillgänglig väg till spaet"));assert.match(note,/tillgänglig väg till spaet.*inte verifierade/);
 assert.ok(s.visit.links.some(l=>l.url===r.url));
 const old=structuredClone(out);old.sections[0].amenities.accessible.available=true;old.sections[0].amenities.accessible.guidance=note;
 assert.equal(correctBlommenhofBuildingScope([old],later),true);
 assert.deepEqual(old,out);
 assert.equal(correctBlommenhofBuildingScope([old],later),false);
 const stale=structuredClone(out);stale.sections[0].amenities.accessible.available=true;stale.sections[0].amenities.accessible.guidance=note;
 const noFetch=async()=>{throw Error("transport")};
 const carried=await collectAdditionalHotelBuildingAccess(stale,stale.sections[0],later,noFetch,attempt);
 assert.deepEqual(carried,out);
 const other=structuredClone(out);other.sections[0].amenities.accessible={available:true,source:{url:"https://example.test/spa-specific",checkedAt:now}};
 assert.equal(correctBlommenhofBuildingScope([other],later),false);
 assert.deepEqual(await collectAdditionalHotelBuildingAccess(other,undefined,later,read,attempt),other);
 const wrong=structuredClone(stale);wrong.sections[0].name="Other spa";
 assert.equal(correctBlommenhofBuildingScope([wrong],later),false);
 const removed=await collectAdditionalHotelBuildingAccess(out,s,later,async u=>u===r.hotelUrl?p[u].replace(r.hotelEvidence[0],"Separat byggnad"):p[u],attempt);
 assert.equal(removed.sections[0].amenities.accessible.available,null);
 assert.deepEqual(removed.sections[0].visit.notes,f.sections[0].visit.notes);
});

test("Copperhill direct spa FAQ explicitly limits access and prevents hotel-wide claim",async()=>{
 const r=rules.find(r=>r.id==="copperhill-level-spa"),f=create(r),p=pages(r),read=async u=>p[u];
 const out=await collectAdditionalHotelBuildingAccess(f,undefined,now,read,attempt),s=out.sections[0];
 assert.equal(s.amenities.accessible.available,null);
 assert.ok(s.visit.notes.includes(r.partialAccessNote));
 assert.ok(s.visit.links.some(l=>l.url==="https://www.copperhill.se/hotellet/om-copperhill/faq/"));
 const old=structuredClone(out);old.sections[0].amenities.accessible.available=true;
 old.sections[0].amenities.accessible.guidance=s.visit.notes.find(n=>n.includes("tillgänglig väg till spaet"));
 assert.equal(correctBlommenhofBuildingScope([old],later),true);
 assert.deepEqual(old,out);
 const modified=await collectAdditionalHotelBuildingAccess(f,undefined,now,async u=>u.includes("/faq/")?p[u].replace("spaavdelningen har begränsad tillgänglighet","spaavdelningen är helt tillgänglig"):p[u],attempt);
 assert.equal(modified.sections[0].amenities.accessible,undefined);
});
