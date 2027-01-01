import test from "node:test";
import assert from "node:assert/strict";
import { finnishTariffBaseline } from "../scripts/fi-tariff-slot-baseline.mjs";
import { stableFinnishTariffSlots } from "../scripts/fi-stable-tariff-slots.mjs";
const samples={
  page: new Map([
    ["https://kauppa.kolmekampusta.fi/en/tuote/public-swimming-at-the-pajulahti-swimming-pool/",5],
    ["https://lempeesauna.fi/sauna/",6],
    ["https://olkkolanhovi.fi/",6],
    ["https://www.tampere.fi/en/current/2026/12/30/new-swimming-pool-season-ticket-4-16-year-olds-start-2027",13],
    ["https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/",22],
    ["https://saunahuone.fi/aloitussivu/hinnasto",10],
  ]),
  document:new Map([
    ["https://www.jyvaskyla.fi/liikunta/hinnasto-ja-yhteystiedot/hinnasto",0],
    ["https://www.vantaa.fi/fi/hinnasto-uimahallit-ja-uimahallien-kuntosalit",21],
  ]),
  visitor:new Map([["https://www.stgeorgehelsinki.com/journal/moonlight-swim",7]]),
};
test("balanced frozen migration has the full reviewed baseline and no duplicated fingerprints",()=>{
  for(const [kind,count,min,max] of [["page",366,15,16],["document",44,1,2],["visitor",25,1,2]]){
    const groups=finnishTariffBaseline[kind].map(g=>g.split(" ").filter(Boolean));
    assert.equal(groups.length,24);
    assert.equal(groups.flat().length,count);
    assert.equal(new Set(groups.flat()).size,count);
    assert.equal(Math.min(...groups.map(g=>g.length)),min);
    assert.equal(Math.max(...groups.map(g=>g.length)),max);
    assert.deepEqual(stableFinnishTariffSlots(samples[kind].keys(),kind),samples[kind]);
  }
});
test("adding, removing and reordering sources never changes any previously assigned tariff slot",()=>{
  const firstNewUrls=Array.from({length:100},(_,i)=>"https://example.org/swim/"+i);
  const moreNewUrls=Array.from({length:100},(_,i)=>"https://a.example.org/pool/"+i);
  for(const [kind,pinned] of Object.entries(samples)){
    const initial=[...pinned.keys(),...firstNewUrls];
    const prior=stableFinnishTariffSlots(initial,kind);
    const later=stableFinnishTariffSlots([...moreNewUrls,...initial].reverse(),kind);
    for(const url of initial)assert.equal(later.get(url),prior.get(url));
    const removed=stableFinnishTariffSlots(initial.filter((_,i)=>i%2===0),kind);
    for(const [url,slot] of removed)assert.equal(slot,prior.get(url));
    const readded=stableFinnishTariffSlots(initial,kind);
    assert.deepEqual(readded,prior);
    assert.equal(prior.size,initial.length);
    assert.ok([...later.values()].every(n=>Number.isInteger(n)&&n>=0&&n<24));
  }
  assert.throws(()=>stableFinnishTariffSlots([],"other"),/Unknown/);
});
