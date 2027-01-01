import assert from "node:assert/strict";
import {test} from "node:test";
import {collectSydpoolenRelax,verifySydpoolenRelax,verifySydpoolenBath} from "../scripts/swedish-sydpoolen-relax.mjs";
const site="https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/",url="https://www.actic.se/inspiration/aventyrsbada-med-hela-familjen/",local=site+"bad/";
const now="2027-01-01T11:00:00Z",later="2027-01-10T11:00:00Z";
const page=(title,h,body)=>'<html><head><title>'+title+'</title></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [url]:page("Äventyrsbada med hela familjen - Actic","Äventyrsbada med hela familjen",'<p>Om du letar efter ett äventyrsbad nära Stockholm är Sydpoolen i Södertälje ett självklart val för hela familjen.</p><p>Sydpoolen bjuder på spännande vattenrutschbanor, vågbassäng, bubbelpooler och ett avkopplande relaxområde – perfekt för både barn och vuxna.</p>'),
  [local]:page("Bad och simning på Actic Södertälje Sydpoolen","Bada &amp; simma på Actic Sydpoolen",'<p>Välkommen till Actic Sydpoolen i Södertälje</p><p>Äventyrsbadet erbjuder vågbassäng, fartfylld vattenrutschbana, strömkanal, bubbelpool och bubbelbädd.</p>')
};
const create=()=>({id:"sydpoolen",name:"Sydpoolen",operator:"Actic",municipalityCode:"0181",sections:[{id:"sydpoolen",name:"Sydpoolen",website:site,address:"Östra Kanalgatan 2",environment:"indoor",amenities:{gym:{available:true},hotTub:{available:true}},hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("relax claim is exact operator venue, hidden claim and local closure are rejected",()=>{
  assert.equal(verifySydpoolenRelax(pages[url]),true);
  assert.equal(verifySydpoolenBath(pages[local]),true);
  assert.equal(verifySydpoolenRelax(pages[url].replace("Sydpoolen i Södertälje","Sydpoolen i Saxnäs")),false);
  assert.equal(verifySydpoolenRelax(pages[url].replace("<p>Sydpoolen bjuder","<p hidden>Sydpoolen bjuder")),false);
  assert.equal(verifySydpoolenBath(pages[local].replace("</main>","<p>Relaxområdet är stängt tills vidare.</p></main>")),false);
});
test("relax alone becomes known with scope, preserving existing other amenities and hours",async()=>{
  const f=create(),r=await collectSydpoolenRelax(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.relaxArea.source.url,url);
  assert.match(s.amenities.relaxArea.guidance,/Fråga anläggningen.*åldersgränser och entrévillkor/);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.deepEqual(s.amenities.hotTub,f.sections[0].amenities.hotTub);
  assert.deepEqual(s.hours,[]);
});
test("changed live source invalidates only owned relax evidence; independent prior preserved",async()=>{
  const f=create(),r=await collectSydpoolenRelax(f,undefined,now,read,trySource),changed=await collectSydpoolenRelax(r,r.sections[0],later,async u=>u===url?pages[u].replace("relaxområde","simområde"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.relaxArea.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const old=create();old.sections[0].amenities.relaxArea={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectSydpoolenRelax(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.relaxArea,old.sections[0].amenities.relaxArea);
  const wrong=await collectSydpoolenRelax({...f,municipalityCode:"0000"},undefined,now,read,trySource);
  assert.equal(wrong.sections[0].amenities.relaxArea,undefined);
});
