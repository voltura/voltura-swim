import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T14:48:00Z";
test("Laitila swimming hall and separate public/private gyms are not one venue",async()=>{
 const id="fi-laitilan-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 s.address="Urheilutie 11, 23800 LAITILA";s.website="https://api.lipas.fi/v1/sports-places/505878";const old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.match(s.amenities.gym.note,/Urheilutie 9/);
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.address="Urheilutie 9, 23800 LAITILA";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.address=old.address;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);
});

for(const [id,address,other] of [
 ["fi-isonkyron-uimahalli","Knaapilantie 8, 61500 ISOKYRÖ","Marttilantie 12"],
 ["fi-uimahalli-lahde","Uimarinkatu 2, 86300 Oulainen","Kotimarjalankatu 1"],
 ["fi-savitaipaleen-uimahalli","Peltoinlahdentie 15, 54800 Savitaipale","Jonni Myyräntie 1"],
 ["fi-haapajarven-uimahalli","Ståhlberginkatu 10, 85800 Haapajärvi","Opintie 2"],
 ["fi-mantan-uimahalli","Miinanpellonkatu 4, 35800 Mänttä","Hopunmäentie 15"],
 ["fi-muhoksen-uimahalli","Veturitie 7, 91500 Muhos","Muhostie 5"],
 ["fi-laihian-uimahalli","Reiniuksentie 8, 66400 LAIHIA","Länsitie 60"],
 ["fi-ilomantsin-uimahalli","Henrikintie 4, 82900 Ilomantsi","Pogostantie 13"],
 ["fi-porvoon-uimahalli","Linnankoskenkatu 2-6, 06100 Porvoo","Kokonhallissa"],
])test(`${id}: separate ordinary public gym, exact facility and finite review`,async()=>{
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 s.address=address;
 if(id==="fi-savitaipaleen-uimahalli")s.website=finnishVisitorReviews.find(r=>r.section===id).website;
 const old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough&&e.amenities?.gym===false);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.ok(s.amenities.gym.note.includes(other));
 assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.address=other;recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.address=old.address;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);
});

test("Heinävesi public pool booking is separate from school gym access, not an unrestricted physics claim",async()=>{
 const id="fi-heinaveden-allasosasto",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const old=structuredClone(s),e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.negativeProofThrough&&e.amenities?.gym===false);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-06");assert.match(s.amenities.gym.note,/Kenttätie 1/);
 assert.equal(s.reservationOnly,true);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.pools,old.pools);assert.deepEqual({...s.amenities,gym:old.amenities.gym},old.amenities);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-06-07T00:00:00Z"))).queue.some(q=>q.field==="gym"));
 const newer={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};s.amenities.gym=structuredClone(newer);recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.deepEqual(s.amenities.gym,newer);
 s.amenities.gym={available:null};s.address="Kenttätie 1, 79700 Heinävesi";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.address=old.address;
 s.reservationOnly=false;recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,null);s.reservationOnly=true;
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);applyFinnishVisitorFacts(cat,at);assert.equal(s.amenities.gym.available,false);
});
