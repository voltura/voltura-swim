import assert from "node:assert/strict";
import {test} from "node:test";
import {collectOrebroFamilyVisitor,verifyOrebroFamilyOperator,verifyOrebroFamilyMunicipal} from "../scripts/swedish-orebro-family-visitor.mjs";
const now="2027-01-01T12:00:00Z",later="2027-01-03T12:00:00Z";
const row=[
 {id:"vivallabadet",name:"Vivallabadet",address:"Krönikegatan 26",site:"https://www.ledateamet.se/17/3/vivallabadet/",heading:"Välkommen till Vivallabadet",op:"Vivallabadet",district:"Vivalla",distance:"5 kilometer",feature:"bollspel och lek",municipal:"https://orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/vivallabadet.html",canonical:"https://www.orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/vivallabadet.html"},
 {id:"voxbadet",name:"Voxbadet",address:"Varbergagatan 20",site:"https://www.ledateamet.se/17/4/voxbadet/",heading:"Välkomna till VOXbadet",op:"VOXbadet",district:"Varberga",distance:"3,5 kilometer",feature:"bollspel och lekpark",municipal:"https://orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/voxbadet.html",canonical:"https://orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/voxbadet.html"}
];
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={};
for(const r of row){const identity="I bostadsområdet "+r.district+", cirka "+r.distance+" från centrum, finns en utomhusbassäng som Leda Teamet AB driver åt bostadsbolaget ÖBO.";
 pages[r.site]=page(r.site,r.op+" - Leda Teamet AB",r.heading,"<p>"+identity+"</p><p>I anslutning till badet finns fina ytor för "+r.feature+".</p><p>"+r.op+" har en stor bassäng och en grönytor.</p>");
 pages[r.municipal]=page(r.canonical,r.name+" - orebro.se",r.name,"<p>"+identity+"</p><p>I anslutning till badet finns fina ytor för bollspel och lek.</p>");
}
const create=r=>({id:r.id,name:r.name,operator:"Leda Teamet AB",municipalityCode:"1880",sections:[{id:r.id,name:r.name,website:r.site,address:r.address,environment:"outdoor",amenities:{gym:{available:null},cafe:{available:null}},pools:[{length:25}],hours:[],notices:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact each venue's operator and municipal facility page separately required",()=>{
 for(const r of row){assert.equal(verifyOrebroFamilyOperator(r.id,pages[r.site]),true);assert.equal(verifyOrebroFamilyMunicipal(r.id,pages[r.municipal]),true);assert.equal(verifyOrebroFamilyOperator(r.id,pages[r.site].replace("bollspel","parkering")),false);assert.equal(verifyOrebroFamilyMunicipal(r.id,pages[r.municipal].replace("<p>I anslutning","<p hidden>I anslutning")),false);}
 assert.equal(verifyOrebroFamilyMunicipal(row[1].id,pages[row[1].municipal].replace(row[1].canonical,row[1].canonical.replace("orebro.se","www.orebro.se"))),true);assert.equal(verifyOrebroFamilyMunicipal(row[1].id,pages[row[1].municipal].replace(row[1].canonical,"https://example.org/")),false);
 assert.equal(verifyOrebroFamilyOperator(row[0].id,pages[row[1].site]),false);assert.equal(verifyOrebroFamilyMunicipal(row[1].id,pages[row[0].municipal]),false);
});
test("family guidance adjacent to bath only; no amenity badge, dates, programme or price",async()=>{
 for(const r of row){const f=create(r),res=await collectOrebroFamilyVisitor(f,undefined,now,read,trySource),s=res.sections[0];assert.equal(s.sources.visit.url,r.site);assert.equal(s.visit.links.length,2);assert.match(s.visit.notes.join(" "),/anslutning till utomhusbadet/);assert.deepEqual(s.amenities,f.sections[0].amenities);assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.deepEqual(s.notices,[]);assert.equal((await collectOrebroFamilyVisitor({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].sources,undefined);}
});
test("changed live operator invalidates only owned notes; old independent notes and transport retained",async()=>{
 for(const r of row){const f=create(r),res=await collectOrebroFamilyVisitor(f,undefined,now,read,trySource);const changed=await collectOrebroFamilyVisitor(res,res.sections[0],later,async u=>u===r.site?pages[u].replace("bollspel","parkering"):pages[u],trySource);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);const retry=await collectOrebroFamilyVisitor(f,res.sections[0],later,async()=>{throw Error("transport")},trySource);assert.deepEqual(retry.sections[0].visit.notes,res.sections[0].visit.notes);}
});