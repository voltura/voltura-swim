import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import {importRegistered} from "../scripts/registered.mjs";

const {facilities} = JSON.parse(await readFile(new URL("../public/data/catalog.v1.json",import.meta.url),"utf8"));
const prior=structuredClone(facilities.find(v=>v.id==="jorns-badhus"));
const previous=prior.sections[0];
const stale="Jörns Evenemang & Samhällsservice listar allmänt bad måndag, tisdag och fredag 15.00–19.00. Kontrollera aktuella tider med badet.";
const current="Badet hänvisar till Jörns Bad & Sports Instagram för aktuella öppettider.";

test("Jörn does not retain historical hours as visitor prose during a complete outage",async()=>{
 previous.visit={...previous.visit,notes:[stale,...(previous.visit?.notes??[])]};
 const out=await importRegistered(async()=>{throw Error("offline");},async(label,run)=>{
  if(label!=="Jörns badhus")return;
  try{return await run();}catch{return undefined;}
 },{facilities:[prior]},"2027-01-04T11:00:00Z","2027-01-04");
 const result=out.find(v=>v.id===prior.id).sections[0];
 assert.ok(!result.visit.notes.includes(stale));
 assert.equal(result.visit.notes.filter(n=>n===current).length,1);
 assert.deepEqual(result.visit.links,previous.visit.links);
 assert.equal(result.sources.hours.checkedAt,previous.sources.hours.checkedAt);
 assert.deepEqual(result.hours,previous.hours);
});
