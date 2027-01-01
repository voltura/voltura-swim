import assert from "node:assert/strict";
import {test} from "node:test";
import {collectBjurholmGym,verifyBjurholmMunicipality,verifyBjurholmClub} from "../scripts/swedish-bjurholm-gym.mjs";
const site="https://www.bjurholm.se/uppleva-och-gora/upptack-bjurholm/uppleva/aktiviteter-besoksmal/simhall",gym="https://www.bjurholm.se/uppleva-och-gora/natur-motion-och-fritidsliv/bowlinghallen",property="https://bjurholmsif.se/anlaggningar/";
const now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z";
const page=(u,title,h,body)=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main></body></html>';
const pages={
  [gym]:page(gym,"Bowlinghallen | Bjurholm kommun","Bowlinghallen",'<p>Under 2021 har Castorhallen i Bjurholms ekonomiska förening byggt en ny hall mellan idrottshallen och simhallen.</p><p>Byggnaden rymmer en bowlinghall, ett gym, en gruppträningslokal samt en festlokal med ett enklare kök.</p><p>Skolgatan 11 i Bjurholm , samma ingång som till simhallen.</p>'),
  [property]:page(property,"Anläggningar – Bjurholms IF","Anläggningar",'<p>En fullstor sporthall med 4 omklädningsrum samt badhus, gym, bowlinghall och skytte hall under samma tak.</p>'),
};
const create=()=>({id:"bjurholms-simhall",name:"Bjurholms simhall",operator:"Bjurholms kommun",municipalityCode:"2403",sections:[{id:"bjurholms-simhall",name:"Bjurholms simhall",website:site,address:"Skolgatan 9",environment:"indoor",amenities:{gym:{available:null},classes:{available:null},cafe:{available:null}},hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("both primary sources identify gym inside same connected public facility",()=>{
  assert.equal(verifyBjurholmMunicipality(pages[gym]),true);
  assert.equal(verifyBjurholmClub(pages[property]),true);
  assert.equal(verifyBjurholmMunicipality(pages[gym].replace("samma ingång","annan ingång")),false);
  assert.equal(verifyBjurholmClub(pages[property].replace("<p>En fullstor","<p hidden>En fullstor")),false);
  assert.equal(verifyBjurholmClub(pages[property].replace("</main>","<p>Gymmet är stängt</p></main>")),false);
});
test("verified gym room is visit note only; no public access, admission, class or cafe inference",async()=>{
  const f=create(),r=await collectBjurholmGym(f,undefined,now,read,trySource),s=r.sections[0];
  assert.deepEqual(s.amenities.gym,f.sections[0].amenities.gym);
  assert.equal(s.sources.visit.url,gym);
  assert.match(s.visit.notes.at(-1),/samma ingång.*tillträdesvillkor.*badentrén innebär inte bekräftad gymtillgång/);
  assert.ok(s.visit.notes.includes("Annan uppgift"));
  assert.deepEqual(s.amenities.classes,f.sections[0].amenities.classes);
  assert.deepEqual(s.amenities.cafe,f.sections[0].amenities.cafe);
  assert.deepEqual(s.hours,[]);
});
test("changed identity does not renew, independent boolean preserved",async()=>{
  const f=create(),r=await collectBjurholmGym(f,undefined,now,read,trySource),changed=await collectBjurholmGym(r,r.sections[0],later,async u=>u===gym?pages[u].replace("Skolgatan 11","Annan gata 6"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.gym.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  assert.equal(changed.sections[0].sources.visit,undefined);
  const old=create();old.sections[0].amenities.gym={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectBjurholmGym(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.gym,old.sections[0].amenities.gym);
  const wrong=await collectBjurholmGym({...f,municipalityCode:"0000"},undefined,now,read,trySource);
  assert.equal(wrong.sections[0].amenities.gym.available,null);
});

test("transport failure retains only exact scoped note within its lifetime, never a gym flag",async()=>{
 const f=create(),r=await collectBjurholmGym(f,undefined,now,read,trySource);
 const fail=async()=>{throw Error("transport")};
 const kept=await collectBjurholmGym(f,r.sections[0],"2027-01-03T10:00:00Z",fail,trySource);
 assert.deepEqual(kept.sections[0].visit.notes,r.sections[0].visit.notes);
 assert.deepEqual(kept.sections[0].sources.visit,r.sections[0].sources.visit);
 assert.equal(kept.sections[0].amenities.gym.available,null);
 const expired=await collectBjurholmGym(r,r.sections[0],later,fail,trySource);
 assert.deepEqual(expired.sections[0].visit.notes,f.sections[0].visit.notes);
 assert.equal(expired.sections[0].amenities.gym.available,null);
});
