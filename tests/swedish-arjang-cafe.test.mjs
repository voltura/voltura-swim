import assert from "node:assert/strict";
import {test} from "node:test";
import {collectArjangCafe,verifyArjangDmo,verifyArjangBath} from "../scripts/swedish-arjang-cafe.mjs";
const site="https://www.arjang.se/kommunalservice/startsida/upplevaochgora/arjangsbadochfriskvardscenter.8550.html",cafe="https://www.visitvarmland.com/arjang/aktiviteter/bada/arjangs-bad-and-friskvardscenter/",property=site;
const now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><h1>'+h+'</h1>'+body+'</body></html>';
const first='<div class="a-tab__content" style="display: none;"><p>Anläggningen invigdes den 16:e april 2024</p><p>Vi har även en cafeteria.</p><p><a href="'+site+'">HÄR</a></p></div>';
const other='<div class="a-tab__content" style="display: none;"><p>Karta</p></div><div class="a-tab__content" style="display: none;"><p>Kontakt</p></div>';
const pages={
  [cafe]:page(cafe,"Årjängs bad & friskvårdscenter – Årjäng – Visit Värmland","Årjängs bad & friskvårdscenter",'<div class="single-turid__tabs"><div class="a-tab"><h4>Information</h4><h4>Karta</h4><h4>Kontakt</h4><div class="a-tab__contents">'+first+other+'</div></div></div>'),
  [property]:page(property,"Årjängs bad- och friskvårdscenter - Årjäng","Årjängs bad- och friskvårdscenter",'<p>Öppettider Våra priser Bokning Kontakt</p>'),
};
const create=()=>({id:"arjangs-bad-och-friskvardscenter",name:"Årjängs bad- och friskvårdscenter",operator:"Årjängs kommun",municipalityCode:"1765",sections:[{id:"arjangs-bad-och-friskvardscenter",name:"Årjängs bad- och friskvårdscenter",website:site,address:"Kvarnåsgatan 10",environment:"indoor",amenities:{gym:{available:true},classes:{available:null}},hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact public default Information panel and same official bath link; reject arbitrary hidden or swapped tabs",()=>{
  assert.equal(verifyArjangDmo(pages[cafe]),true);
  assert.equal(verifyArjangBath(pages[property]),true);
  assert.equal(verifyArjangDmo(pages[cafe].replace(first+other,other+first)),false);
  assert.equal(verifyArjangDmo(pages[cafe].replace("<p>Vi har","<p hidden>Vi har")),false);
  assert.equal(verifyArjangDmo(pages[cafe].replace('class="single-turid__tabs"','class="single-turid__tabs" style="display:none"')),false);
  assert.equal(verifyArjangDmo(pages[cafe].replace(site,"https://example.org/")),false);
  assert.equal(verifyArjangBath(pages[property].replace("Våra priser","Annan anläggning")),false);
});
test("only cafeteria becomes known; gym transition, prices and other amenities untouched",async()=>{
  const f=create(),r=await collectArjangCafe(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.cafe.available,true);
  assert.equal(s.amenities.cafe.source.url,cafe);
  assert.match(s.amenities.cafe.guidance,/november 2024.*sit(t)?platser.*inte automatiskt i badbiljetten/);
  assert.deepEqual(s.amenities.classes,f.sections[0].amenities.classes);
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.deepEqual(s.hours,[]);
});
test("changed identity does not renew, independent boolean preserved",async()=>{
  const f=create(),r=await collectArjangCafe(f,undefined,now,read,trySource),changed=await collectArjangCafe(r,r.sections[0],later,async u=>u===cafe?pages[u].replace("Vi har även en cafeteria.","Vi har ingen cafeteria."):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.cafe.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const old=create();old.sections[0].amenities.cafe={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectArjangCafe(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.cafe,old.sections[0].amenities.cafe);
  const wrong=await collectArjangCafe({...f,municipalityCode:"0000"},undefined,now,read,trySource);
  assert.equal(wrong.sections[0].amenities.cafe,undefined);
});
