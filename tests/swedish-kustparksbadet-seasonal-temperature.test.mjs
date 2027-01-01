import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
const id = "kustparksbadet";
const url = "https://www.gotlandsidrottscenter.se/tr%C3%A4na/simhallen-21361321";
const date = "2027-01-01T02:15:35Z";
const html = "<title>Simhallen | Gotlands IdrottsCenter</title><body><h2>Vår simhall</h2><div class='text_content'><p>Välkommen till Kustparksbadet. Här kan du motionssimma. Fakta Bassängmått: 18x9 m Maxdjup: 2 m Temperatur: 28 (sommartid 26) Barnbassäng: 7x2 m (15 cm djup)</p></div></body>";
const f={id, sections:[{id, amenities:{}, pools:[{name:"Motionsbassäng",kind:"lap",length:18},{name:"Barnbassäng",kind:"leisure",length:7}]}]};
const collect = async (input, content, previous, stamp=date) => (await collectVerifiedSwedishFilters(input,previous,stamp,async readUrl=>{
  assert.equal(readUrl,url);
  if(!content) throw new Error("Offline");
  return content;
},async(_,fn)=>fn())).sections[0];

test("Kustparksbadet seasonal readings apply only to the 18 m pool", async()=>{
  const verified=await collect(f,html);
  assert.deepEqual(verified.pools[0].temperature,[26,28]);
  assert.deepEqual(verified.pools[0].temperatureSource,{url,checkedAt:date});
  assert.equal(verified.pools[1].temperatureSource,undefined);
  for(const wrong of [html.replace("18x9","25x9"),html.replace("Kustparksbadet.","Other pool."),html.replace("28 (sommartid 26)","26 (sommartid 28)"),html.replace("<p>","<p hidden>"),html.replace("Vår simhall","Another hall")]){
    assert.equal((await collect(f,wrong)).pools[0].temperatureSource,undefined);
    assert.deepEqual((await collect(f,wrong,verified,"2027-01-02T03:00:00Z")).pools[0],verified.pools[0]);
  }
  assert.deepEqual((await collect(f,undefined,verified,"2027-01-02T03:00:00Z")).pools[0],verified.pools[0]);
  const wrongGeometry=structuredClone(f);
  wrongGeometry.sections[0].pools[0].length=20;
  assert.equal((await collect(wrongGeometry,html)).pools[0].temperatureSource,undefined);
});
