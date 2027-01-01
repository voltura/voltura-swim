import assert from "node:assert/strict";
import { test } from "node:test";
import { bollnasAccessOwner as owner,bollnasAccessHall as hall,bollnasAccessRegion as region,bollnasAccessCoordinator as coordinator,bollnasAccessClub as club,bollnasAccessRoute,verifyBollnasOwner,verifyBollnasHall,verifyBollnasRegionalAccess,verifyBollnasCoordinator,verifyBollnasClub,collectBollnasBuildingAccess } from "../scripts/swedish-bollnas-building-access.mjs";
const html=(title,body,url)=>'<html><head><title>'+title+'</title>'+(url?'<link rel="canonical" href="'+url+'">':"")+'</head><body>'+body+'</body></html>';
const pages={
  [owner]:html("Bollnäs simhall | Bollnäs kommun",'<main><h1>Bollnäs simhall</h1><p>I simhallen finns två bassänger, en 25-metersbassäng med en 3- och 1-meters svikt och en 12,5 meter lång, grund barnbassäng med rutschkana.</p><p>Besöksadress Hedgatan 10 821 32 Bollnäs</p><p>Postadress Bollnäs kommun Bollnäs sporthall</p><p>sporthall.example@bollnas.se</p></main>',owner),
  [hall]:html("Bollnäs sporthall | Bollnäs kommun",'<main><h1>Bollnäs sporthall</h1><p>Bollnäs Sporthall har två fullstora hallar.</p><p>Hitta snabbt</p><p>Besöksadress Hedgatan 10 821 32 Bollnäs</p><p>sporthall.example@bollnas.se</p></main>',hall),
  [region]:html("Lista aktiviteter - Region Gävleborg",'<h2>Bollnäs</h2><h3>F står för God fysisk tillgänglighet och innebär att:</h3><ul><li>Det finns inga trappor eller trösklar (i så fall finns ramp eller hiss)</li> <li>Det finns tillgänglighetsanpassad toalett och omklädningsrum inklusive dusch</li> <li>Det är god framkomlighet för rollator och rullstol</li></ul><table><tr><td rowspan="3">Sporthallarna i Bollnäs kommun</td><td>Arbrå Sporthall Se vårt utbud och tider på www.sporthallen.nu</td><td>Elevvägen 5 820 10 Arbrå</td><td rowspan="3">F,S,E ?</td><td rowspan="3">Ja ?</td><td>FaR</td><td rowspan="3">Kontaktperson: example.coordinator@bollnas.se Exempelvis simning, vattenträning, styrketräning och gruppträningspass. /aug 2026</td></tr><tr><td>Bollnäs sporthall Se vårt utbud och tider på www.sporthallen.nu</td><td>Hedgatan 1 821 32 Bollnäs</td><td>Se ovan</td></tr><tr><td>Kilafors sporthall Se vårt utbud och tider på www.sporthallen.nu</td><td>Skolgatan 1 823 30 Kilafors</td><td>Se ovan</td></tr></table>'),
  [coordinator]:html("Hälsoprojekt för seniorer – nu är en ny intresseanmälan öppen | Bollnäs kommun",'<main><h1>Hälsoprojekt för seniorer – nu är en ny intresseanmälan öppen</h1><p>gemensamma aktiviteter genomförs på Bollnäs Sporthall</p><p>Finns att hämta och lämna in på Bollnäs Sporthall, Arbrå Sporthall och Kilafors Sporthall.</p><p>example.coordinator@bollnas.se</p></main>',coordinator),
  [club]:html("Information till dig som är anmäld till simskola — Bollnäs Simsällskap",'<main><p>Representant finns i Sporthallens entré vid kursstarten för att dela ut dessa kort.</p><p>omklädningsrummen på Bollnäs Simhall</p><p>följa dem in i simhallen</p></main>',club),
};
const create=()=>({id:"bollnas-simhall",name:"Bollnäs simhall",operator:"Bollnäs kommun",municipalityCode:"2183",sections:[{id:"bollnas-simhall",name:"Bollnäs simhall",website:owner,environment:"indoor",address:"Hedgatan 10",pools:[{name:"Stora bassängen",length:25},{name:"Barnbassängen",length:12.5},{name:"Bubbelpool",temperature:38}],amenities:{gym:{available:true}},visit:{notes:["Annan uppgift"],links:[]},hours:[{label:"Badhuset"}]}]});
const stamp="2027-01-01T10:00:00Z",later="2027-01-03T10:00:00Z",today="2027-01-01";
const attempt=async(_u,fn)=>{try{return await fn()}catch{return undefined}};
const read=async u=>pages[u];
test("Bollnäs region category is explicitly shared by three addressed rows; wrong scope, hidden, mismatched contact refused",()=>{
  assert.ok(verifyBollnasOwner(pages[owner]));
  assert.ok(verifyBollnasHall(pages[hall]));
  const a=verifyBollnasRegionalAccess(pages[region]);assert.ok(a);
  assert.equal(verifyBollnasCoordinator(pages[coordinator],a),true);
  assert.equal(verifyBollnasClub(pages[club]),true);
  assert.equal(verifyBollnasRegionalAccess(pages[region].replace('rowspan="3">F,S,E','rowspan="1">F,S,E')),false);
  assert.equal(verifyBollnasRegionalAccess(pages[region].replace('F,S,E ?','E ?')),false);
  assert.equal(verifyBollnasRegionalAccess(pages[region].replace('Hedgatan 1 821 32','Hedgatan 7 821 32')),false);
  assert.equal(verifyBollnasRegionalAccess(pages[region].replace('<tr><td>Bollnäs','<tr hidden><td>Bollnäs')),false);
  assert.equal(verifyBollnasCoordinator(pages[coordinator].replace("example.coordinator@","example.other@"),a),false);
  assert.equal(verifyBollnasClub(pages[club].replace("Sporthallens entré","En annan entré")),false);
});
test("Bollnäs shared building only, current official address preserved and discrepancy explicitly noted",async()=>{
  const f=create(),urls=[],r=await collectBollnasBuildingAccess(f,undefined,stamp,today,async u=>{urls.push(u);return read(u)},attempt),s=r.sections[0];
  assert.deepEqual(urls,[owner,hall,region,coordinator,club]);
  assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.amenities.accessible.source,{url:region,checkedAt:stamp});
  assert.match(s.amenities.accessible.guidance,/bassängrummet.*inte verifierade/);
  assert.match(s.amenities.accessible.guidance,/Hedgatan 10 \(regionens lista anger Hedgatan 1\)/);
  assert.equal(s.address,"Hedgatan 10");assert.equal(s.visit.notes[0],"Annan uppgift");
  assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,f.sections[0].hours);assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.equal(bollnasAccessRoute(f,s,"2027-09-01"),undefined);
  const correction=await collectBollnasBuildingAccess(f,r.sections[0],later,"2027-01-03",async u=>u===region?pages[u].replace("Hedgatan 1 821 32","Hedgatan 10 821 32"):read(u),attempt);
  assert.doesNotMatch(correction.sections[0].amenities.accessible.guidance,/regionens lista anger/);
  assert.equal(correction.sections[0].visit.notes.length,2);
});
test("No cross-site or incorrect reception identity and no destruction of other source or transport fallback",async()=>{
  const f=create(),r=await collectBollnasBuildingAccess(f,undefined,stamp,today,read,attempt);
  const mismatch=await collectBollnasBuildingAccess(f,undefined,stamp,today,async u=>u===hall?pages[u].replace("sporthall.example@","sporthall.other@"):read(u),attempt);
  assert.deepEqual(mismatch,f);
  const offline=await collectBollnasBuildingAccess(f,r.sections[0],later,"2027-01-03",()=>{throw Error("HTTP failure")},attempt);
  assert.equal(offline.sections[0].amenities.accessible.source.checkedAt,stamp);
  const gone=await collectBollnasBuildingAccess(r,r.sections[0],later,"2027-01-03",async u=>u===region?pages[u].replace("F,S,E ?","S,E ?"):read(u),attempt);
  assert.equal(gone.sections[0].amenities.accessible.available,null);
  assert.deepEqual(gone.sections[0].visit.notes,["Annan uppgift"]);
  const independent=create();independent.sections[0].amenities.accessible={available:true,source:{url:owner,checkedAt:stamp}};
  assert.deepEqual(await collectBollnasBuildingAccess(f,independent.sections[0],later,"2027-01-03",read,attempt),independent);
});
