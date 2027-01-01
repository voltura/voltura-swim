import assert from "node:assert/strict";
import {test} from "node:test";
import {collectHogboBuildingAccess,verifyHogboBuilding,verifyHogboBuildingIdentity,verifyHogboPool} from "../scripts/swedish-hogbo-building-access.mjs";
const id="hogbo-brukshotell-spa",name="Högbo Brukshotell & Spa",site="https://www.hogbobrukshotell.se/spa",url="https://www.hogbobrukshotell.se/specifika-onskemal",regional="https://www.hogbobrukshotell.se/rum",day="https://www.hogbobrukshotell.se/paket/spaentre";
const now="2027-01-01T13:05:00Z",later="2027-01-03T13:05:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
 [url]:page(url,"Funktionsanpassade hotellrum | Högbo Brukshotell & Spa","Här är alla välkomna","<p>Huvudbyggnaden på hotellet är tillgänglighetsanpassat. Vi har inga trappor till entréplan eller restaurangen och det finns hiss till övriga plan. På entréplan finns inga höga trösklar och det finns även en tillgänglighetsanpassad toalett.</p>"),
 [regional]:page(regional,"Hotellrum på Högbo Brukshotell & Spa | Se våra rum","Våra rum","<p>Rummen ligger dessutom intill huvudbyggnaden där du hittar vårt spa, restaurangen, baren och frukosten.</p>"),
 [day]:page(day,"Spaentré Sandviken | Boka ditt spapaket i Sandviken nära Stockholm","Boka spaentré","<p>Boka en spaupplevelse som en lyxig dagaktivitet eller till kvällens sköna lugn.</p><p>pärlande utomhuspooler</p>")
};
const create=()=>({id,name,operator:name,municipalityCode:"2181",sections:[{id,name,website:site,address:"Hans Hiertas väg 5",environment:"mixed",amenities:{gym:{available:true}},pools:[{length:16}],hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("shared main building access and ongoing public spa only",()=>{
 assert.equal(verifyHogboBuilding(pages[url]),true);assert.equal(verifyHogboBuildingIdentity(pages[regional]),true);assert.equal(verifyHogboPool(pages[day]),true);
 assert.equal(verifyHogboBuilding(pages[url].replace("<p>","<p hidden>")),false);
 assert.equal(verifyHogboBuilding(pages[url].replace("Huvudbyggnaden på hotellet","Stallbacken")),false);
 assert.equal(verifyHogboBuilding(pages[url].replace("inga höga trösklar","höga trösklar")),false);
 assert.equal(verifyHogboBuilding(pages[url].replace("</main>","<p>Hissen är ur funktion.</p></main>")),false);
 assert.equal(verifyHogboBuildingIdentity(pages[regional].replace("huvudbyggnaden där du hittar vårt spa","separat hus där du hittar vårt spa")),false);
 assert.equal(verifyHogboPool(pages[day].replace("lyxig dagaktivitet","endast boendegäster")),false);
});
test("same site public day access and limited guidance preserve amenities and geometry",async()=>{
 const f=create(),r=await collectHogboBuildingAccess(f,undefined,now,read,trySource),s=r.sections[0];
 assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.source.url,url);
 assert.match(s.amenities.accessible.guidance,/Uppgifterna avser huvudbyggnadens entréplan och hiss;.*inte verifierade/);
 assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
 assert.deepEqual(s.pools,f.sections[0].pools);assert.deepEqual(s.hours,[]);assert.equal(s.visit.links.length,2);
 assert.equal((await collectHogboBuildingAccess({...f,municipalityCode:"0000"},undefined,now,read,trySource)).sections[0].amenities.accessible,undefined);
});
test("owned change invalidation and bounded transport retain independently sourced evidence",async()=>{
 const f=create(),r=await collectHogboBuildingAccess(f,undefined,now,read,trySource);
 const changed=await collectHogboBuildingAccess(r,r.sections[0],later,async u=>u===regional?pages[u].replace("huvudbyggnaden där du hittar vårt spa","separat hus där du hittar vårt spa"):pages[u],trySource);
 assert.equal(changed.sections[0].amenities.accessible.available,null);assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
 const retry=await collectHogboBuildingAccess(f,r.sections[0],later,async()=>{throw Error("transport")},trySource);
 assert.deepEqual(retry.sections[0].amenities.accessible,r.sections[0].amenities.accessible);
 const expired=await collectHogboBuildingAccess(f,r.sections[0],"2027-01-09T12:50:00Z",async()=>{throw Error("transport")},trySource);
 assert.equal(expired.sections[0].amenities.accessible,undefined);
 const old=create();old.sections[0].amenities.accessible={available:false,source:{url:"https://example.org/",checkedAt:now}};
 const kept=await collectHogboBuildingAccess(f,old.sections[0],later,read,trySource);
 assert.deepEqual(kept.sections[0].amenities.accessible,old.sections[0].amenities.accessible);
});
