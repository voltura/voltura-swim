import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {stansvikWinterTicket,stansvikProofMarkers,stansvikIdentity} from "../scripts/fi-stansvik-public-programme.mjs";
import {applyReviewedFinnishTickets,applyFinnishTicketPage,finnishTicketPages} from "../scripts/fi-ticket-pages.mjs";
const item=stansvikWinterTicket(),at=item.checkedAt;
const shell='<html><head><title>Stansvikin kartano – Historiallinen kartanomiljöö Helsingissä</title><script type="module" src="/assets/index-CPe5nsIA.js"></script></head><body><div id="root"></div></body></html>';
const bundle=stansvikProofMarkers.join("\n"),hash=createHash("sha256").update(bundle).digest("hex");
function fixture(){
 const s={id:item.section,name:item.name,website:item.website,address:item.address,environment:item.environment,
  location:stansvikIdentity.point,sources:{facts:{url:stansvikIdentity.facts}},hours:[{notes:["unchanged"]}],
  admission:item.offers.map(r=>({...r,url:item.url,checkedAt:"2026-12-31T10:50:49.324Z"}))};
 const f={id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[s]};
 return{s,f,c:{market:"fi",facilities:[f]}};
}
test("exact observed Stansvik public card, pass and private hire have distinct winter price scopes",()=>{
 const{s,c,f}=fixture(),hours=structuredClone(s.hours),before=new Date(Date.parse(at)-1).toISOString();
 assert.equal(applyReviewedFinnishTickets(c,before),false);
 assert.equal(applyReviewedFinnishTickets(c,at),true);
 assert.deepEqual(s.hours,hours);
 assert.deepEqual(s.admission,item.updated.map(r=>({...r,url:item.url,checkedAt:at})));
 assert.deepEqual(s.admission.map(r=>r.prices),[["Kertalippu 15 €"],["299 €"],["Alkaen 250 € / 3 h"]]);
 assert.equal(finnishTicketPages("fi",f,"2027-05-03T00:00:00Z",true).some(p=>p.item.section===item.section),false);
 assert.equal(applyReviewedFinnishTickets(c,at),false);
});
test("same-source prices require current original public route plus exact bundle, while other scopes fail closed",async()=>{
 const rule=stansvikWinterTicket(hash),{s,f}=fixture(),checkedAt="2027-01-01T12:18:00Z";
 const readPage=async address=>{assert.equal(address,"https://stansvikinkartano.fi/assets/index-CPe5nsIA.js");return bundle;};
 const request={url:rule.url,html:shell,checkedAt,canStartSource:()=>true,readPage};
 const receipt=await rule.read(request);
 assert.equal(rule.verify(receipt,checkedAt),true);
 assert.equal(rule.verify({...receipt,digest:"bad"},checkedAt),false);
 await assert.rejects(rule.read({...request,html:shell.replace("index-CPe5nsIA","other")}));
 await assert.rejects(rule.read({...request,readPage:async()=>bundle+" changed"}));
 await assert.rejects(rule.read({...request,canStartSource:()=>false}));
 assert.equal(applyFinnishTicketPage({item:rule,url:rule.url,sectionId:s.id},s,receipt,checkedAt),true);
 assert.equal(finnishTicketPages("fi",{...f,sections:[{...s,location:[0,0]}]},at,true).some(p=>p.item.section===item.section),false);
});
