import assert from "node:assert/strict";
import {test} from "node:test";
import {collectSoderkopingVisitor,verifySoderkopingFamily,verifySoderkopingSeason} from "../scripts/swedish-soderkoping-visitor.mjs";
const id="soderkopings-friluftsbad",site="https://www.soderkoping.se/friluftsbadet",url="https://www.soderkoping.se/turism/barnens-soderkoping/badplatser/",season="https://www.soderkoping.se/kultur-fritid/natur-friluftsliv/bad/friluftsbadet/";
const now="2027-01-01T11:50:00Z",later="2027-01-03T11:50:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [url]:page(url,"Badplatser - Söderköpings kommun","Badplatser","<h2>Friluftsbadet</h2><p>Uppvärmda utomhusbassänger i centrala Söderköping för hela familjen. Simma några längder i en 50-metersbassäng, svalka dig i någon av de två mindre bassängerna där en av dem är anpassad för simskolan eller lek med barnen i den runda barnpoolen. Här finn en lekpark med rutschkana, gungor, sandlåda med ett piratskepp och en beachvolleyplan samt stora grönytor.</p><h2>Klarsjön</h2>"),
 [season]:page(season,"Friluftsbadet - Söderköpings kommun","Friluftsbadet","<p>Storängsparken 2</p><p>Friluftsbadet är stängt för säsongen. Välkomna åter i maj 2027!</p><p>Sidan granskad 2026-09-04</p>")
};
const create=()=>({id,name:"Söderköpings friluftsbad",operator:"Söderköpings kommun",municipalityCode:"0582",sections:[{id,name:"Söderköpings friluftsbad",website:site,address:"Storängsparken 2",environment:"outdoor",amenities:{gym:{available:null}},pools:[{length:50}],hours:[],notices:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact municipal family and current specific seasonal return guards",()=>{
 assert.equal(verifySoderkopingFamily(pages[url]),true);assert.equal(verifySoderkopingSeason(pages[season]),true);
 assert.equal(verifySoderkopingFamily(pages[url].replace("lekpark med rutschkana","lekpark")),false);
 assert.equal(verifySoderkopingFamily(pages[url].replace("<p>Uppvärmda","<p hidden>Uppvärmda")),false);
 assert.equal(verifySoderkopingFamily(pages[url].replace("Här finn en lekpark","<h2>Klarsjön</h2> Här finn en lekpark")),false);
 assert.equal(verifySoderkopingSeason(pages[season].replace("maj 2027","maj 2026")),false);
});
test("visitor guidance adds actual note, no hours or closure change",async()=>{
 const f=create(),r=await collectSoderkopingVisitor(f,undefined,now,read,trySource),s=r.sections[0];
 assert.equal(s.sources.visit.url,url);assert.match(s.visit.notes.join(" "),/planerad återkomst i maj 2027.*Exakt öppningsdatum är inte bekräftat/);
 assert.equal(s.visit.links.length,2);assert.deepEqual(s.amenities,f.sections[0].amenities);assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.deepEqual(s.notices,[]);
 assert.equal((await collectSoderkopingVisitor({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].sources,undefined);
});
test("expired season note removed, family persists; source mismatch removes only owned guidance",async()=>{
 const f=create(),r=await collectSoderkopingVisitor(f,undefined,now,read,trySource);
 const changed=await collectSoderkopingVisitor(r,r.sections[0],later,async u=>u===url?pages[url].replace("beachvolleyplan","basketplan"):pages[u],trySource);
 assert(!changed.sections[0].visit.notes.some(x=>x.includes("lekpark")));assert(changed.sections[0].visit.notes.includes("Annan uppgift"));
 const laterSeason=await collectSoderkopingVisitor(r,r.sections[0],"2027-05-01T09:00:00Z",read,trySource);
 assert(!laterSeason.sections[0].visit.notes.some(x=>x.includes("maj 2027")));assert(laterSeason.sections[0].visit.notes.some(x=>x.includes("lekpark")));
 const retry=await collectSoderkopingVisitor(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].visit.notes,r.sections[0].visit.notes);
});