import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshAdmission } from "../scripts/admission.mjs";
import { parseLaholmAnniversary, laholmAnniversaryUrl } from "../scripts/laholm-anniversary-admission.mjs";

const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const id="folkhalsocentrum-laholm";
const rule=rules[id].find(x=>x.format==="laholmAnniversary2027");
const page='<head><link rel="canonical" href="'+laholmAnniversaryUrl+'"></head><main><h1>Simhall</h1>'+
 '<div class="sv-text-portlet-content"><h2 id="h-Vifyller50ar">Vi fyller 50 år!</h2>'+
 '<p>50 år av badglädje, simtag, skratt, träning och härliga minnen! Det vill vi självklart fira tillsammans med er!</p>'+
 '<p>Lördagen den 16 januari 2027<br>Klockan 10.30–15.30<br>Folkhälsocentrum, Laholm</p>'+
 '<ul><li>Gratis inträde</li><li>Vi bjuder på fika</li><li>Jubileumsfirande för stora och små</li></ul>'+
 '<p>Boka in datumet redan nu och gör er redo för en härlig dag tillsammans med oss!</p>'+
 '<p>Mer information och program kommer längre fram – håll utkik på våra sociala medier!</p>'+
 '<p>50 år av badglädje – det är värt att fira!</p></div>'+
 '<table><caption>Avgifter bad</caption><tr><th>Aktivitet</th><th>1 bad</th></tr>'+
 '<tr><td>Vuxen</td><td>70 kronor</td></tr></table></main>';

test("Laholm anniversary is exact dated visitor admission, not ordinary swimming hours",()=>{
  const event=parseLaholmAnniversary(page,rule,"2027-01-01");
  assert.deepEqual(event.prices,["Entré till jubileumsfirandet 16 januari 2027 – Gratis"]);
  assert.match(event.terms.join(" "),/10.30–15.30.*Fika ingår.*Bassängernas och gymmets öppettider under firandet är inte bekräftade/);
  assert.throws(()=>parseLaholmAnniversary(page,rule,"2027-01-17"),/Laholm/);
  for(const bad of [
    page.replace("Lördagen den 16 januari 2027","Lördagen den 16 januari 2026"),
    page.replace("Folkhälsocentrum, Laholm","Folkhälsocentrum, annat"),
    page.replace("10.30–15.30","10.30–16.30"),
    page.replace("Gratis inträde","Fri entré till caféet"),
    page.replace('<li>Gratis','<li hidden>Gratis'),
    page.replace("Mer information och program kommer längre fram","Programmet är inställt")
  ]) assert.throws(()=>parseLaholmAnniversary(bad,rule,"2027-01-01"),/Laholm/);
});
test("ordinary price survives event and expired or removed anniversary does not survive in admission",async()=>{
  const facility={id,sections:[{id}]};const wrong={id:"wrong",sections:[{id}]};
  const source=async url=>{assert.equal(url,laholmAnniversaryUrl);return page;};
  let failures=[];
  const attempt=async(label,work)=>{try{return await work()}catch(e){failures.push(e.message)}};
  await refreshAdmission([facility,wrong],rules,new Map(),source,attempt,"2027-01-01T10:00:00Z","2027-01-01");
  const offers=facility.sections[0].admission;
  assert.equal(offers.length,2);
  assert.deepEqual(offers[0].prices,["Vuxen (1 bad) – 70 kronor"]);
  assert.deepEqual(offers[1].prices,["Entré till jubileumsfirandet 16 januari 2027 – Gratis"]);
  assert.equal(wrong.sections[0].admission.length,1);
  assert.ok(failures.some(x=>x.includes("Incorrect Laholm anniversary attachment")));
  const previous=new Map([[id,{id,admission:offers}]]);
  for (const [date,read] of [["2027-01-17",source],["2027-01-02",async()=>page.replace("Gratis inträde","Evenemanget inställt")]]) {
    await refreshAdmission([facility],rules,previous,read,attempt,date+"T10:00:00Z",date);
    assert.deepEqual(facility.sections[0].admission.map(x=>x.prices),[["Vuxen (1 bad) – 70 kronor"]]);
  }
});
