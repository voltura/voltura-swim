import assert from "node:assert/strict";
import {test} from "node:test";
import {collectVaggerydGym,verifyVaggerydGymTenant,verifyVaggerydBath} from "../scripts/swedish-vaggeryd-gym.mjs";
const site="https://www.vaggeryd.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallen-vaggeryd.html",gym="https://www.waggerydsatletklubb.se/",property=site;
const now="2027-01-01T10:00:00Z",later="2027-01-10T10:00:00Z";
const page=(u,title,h,body,footer="")=>'<html><head><title>'+title+'</title><link rel="canonical" href="'+u+'"></head><body><main><h1>'+h+'</h1>'+body+'</main>'+footer+'</body></html>';
const pages={
  [gym]:page(gym,"Startsida - Waggerydsatletklubb","VÄLKOMMEN TILL WAK!",'<p>Bli medlem i WAK och därefter kan du köpa ditt träningskort.</p><p>Finns QR- vid ytter dörr till sporthallen och vid 2 entré dörrar till gymmet.</p><p>Engångsträning Vid engångsavgift fortsätter man att betala med swish.</p><p>Eftersom vi är en ideell förening så är gymmet obemannat så för att komma in i lokalerna så får man antingen knacka på dörren och bli insläppt genom att visa upp betalning eller känna någon som kan låsa upp dörren.</p>','<footer><p>Sveavägen 2, 567 32 Vaggeryd, Sweden</p></footer>'),
  [property]:page(property,"Simhallen Vaggeryd - Välkommen till Vaggeryds kommuns officiella webbplats!","Välkommen till Vaggeryds simhall",'<p>Kontakt Vaggeryds sim- och sporthall Sveavägen 2, 677 32 Vaggeryd</p>'),
};
const create=()=>({id:"vaggeryds-simhall",name:"Vaggeryds simhall",operator:"Vaggeryds kommun",municipalityCode:"0665",sections:[{id:"vaggeryds-simhall",name:"Vaggeryds simhall",website:site,address:"Sveavägen 2",environment:"indoor",amenities:{gym:{available:null},classes:{available:null},cafe:{available:null}},hours:[],visit:{notes:["Annan uppgift"],links:[]}}]});
const read=async u=>pages[u],trySource=async(_u,fn)=>{try{return await fn()}catch{return undefined;}};
test("exact public tenant and municipal swimming building identity; separate admission conditions",()=>{
  assert.equal(verifyVaggerydGymTenant(pages[gym]),true);
  assert.equal(verifyVaggerydBath(pages[property]),true);
  assert.equal(verifyVaggerydGymTenant(pages[gym].replace("<footer>","<footer hidden>")),false);
  assert.equal(verifyVaggerydGymTenant(pages[gym].replace("Engångsträning","Endast medlemmar")),false);
  assert.equal(verifyVaggerydBath(pages[property].replace("Sveavägen 2","Annan gata 6")),false);
});
test("only gym becomes known, no admission inclusion, class or cafe inference",async()=>{
  const f=create(),r=await collectVaggerydGym(f,undefined,now,read,trySource),s=r.sections[0];
  assert.equal(s.amenities.gym.available,true);
  assert.equal(s.amenities.gym.source.url,gym);
  assert.match(s.amenities.gym.guidance,/separat gym.*obemannat.*ordna insläpp.*Badentrén är inte en bekräftad/);
  assert.deepEqual(s.amenities.classes,f.sections[0].amenities.classes);
  assert.deepEqual(s.amenities.cafe,f.sections[0].amenities.cafe);
  assert.deepEqual(s.hours,[]);
});
test("changed identity does not renew, independent boolean preserved",async()=>{
  const f=create(),r=await collectVaggerydGym(f,undefined,now,read,trySource),changed=await collectVaggerydGym(r,r.sections[0],later,async u=>u===gym?pages[u].replace("Sveavägen 2","Annan gata 6"):pages[u],trySource);
  assert.equal(changed.sections[0].amenities.gym.available,null);
  assert.deepEqual(changed.sections[0].visit.notes,f.sections[0].visit.notes);
  const old=create();old.sections[0].amenities.gym={available:false,source:{url:"https://example.org/",checkedAt:now}};
  const kept=await collectVaggerydGym(f,old.sections[0],later,read,trySource);
  assert.deepEqual(kept.sections[0].amenities.gym,old.sections[0].amenities.gym);
  const wrong=await collectVaggerydGym({...f,municipalityCode:"0000"},undefined,now,read,trySource);
  assert.equal(wrong.sections[0].amenities.gym.available,null);
});
