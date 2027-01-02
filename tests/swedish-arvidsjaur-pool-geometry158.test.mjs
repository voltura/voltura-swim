import test from "node:test";
import assert from "node:assert/strict";
import {arvidsjaurGeometryReceipt158,arvidsjaurGeometryRoute158,verifyArvidsjaurGeometryCurrent158,verifyArvidsjaurOsm158,verifyArvidsjaurPhoto158,refreshArvidsjaurGeometry158} from "../scripts/swedish-arvidsjaur-pool-geometry158.mjs";
const id="abborrtrask-utebad",stamp="2027-01-02T13:20:00.000Z",today="2027-01-02",archive=arvidsjaurGeometryReceipt158.archive;
const dmo="https://www.visitarvidsjaur.se/se-g%C3%B6ra",op="https://glommersbygden.se/glif/";
const photo="https://static.wixstatic.com/media/decb35_769f222859564a8eb6c559795e622c4e~mv2.jpg";
function facility(key=id){
 const a=key===id,s={id:key,name:a?"Abborrträsk utebad":"Glommersträsk utebad",address:a?"Pitevägen, mitt emot Affär’n":"Storgatan",website:a?dmo:op,
 environment:"outdoor",location:a?[65.449093,19.38472]:[65.261764,19.640736],sources:{facts:{url:a?dmo:op,checkedAt:stamp}},
 pools:[{name:"Stora utomhusbassängen",kind:"leisure"},{name:a?"Lilla utomhusbassängen":"Barnbassängen",kind:"leisure"}],visit:{notes:["Fri entré."],links:[]}};
 return {id:key,name:s.name,operator:a?"Bygdeföreningen Abborrträsk":"Glommersträsk-Lappträsk IF",municipalityCode:"2505",sections:[s]};
}
const safe=async(_,run)=>{try{return await run()}catch{return undefined;}};
function page(attrs="aria-hidden='true'",title="Abborrträsk utebad",tab="Bad"){
 return "<html><head><title>Se &amp; Göra | Visit Arvidsjaur</title><link rel='canonical' href='"+dmo+"'></head><body><main><button role='tab' id='tab-comp-ltip1jky' aria-controls='comp-ltip1jky' aria-selected='false'>"+tab+"</button><div role='tabpanel' class='Tabscomponent1176390459__tabPanelWrapper' aria-labelledby='tab-comp-ltip1jky' "+attrs+"><div id='comp-ltip1jky'><div aria-hidden='true' class='gallery-item-container visible' style='display:block'><div class='info-element-text'><div class='info-element-title'>"+title+"</div><p>Två pooler, studsmatta, minigolf och andra leksaker.</p></div><img src='"+photo+"/preview'></div></div></div></main></body></html>";
}
test("exact public bath-tab disclosure qualifies, but wrong name, hidden panel or unrelated tab cannot",()=>{
 assert.equal(verifyArvidsjaurGeometryCurrent158(id,page(),""),true);
 assert.throws(()=>verifyArvidsjaurGeometryCurrent158(id,page("hidden aria-hidden='true'"),""));
 assert.throws(()=>verifyArvidsjaurGeometryCurrent158(id,page("aria-hidden='true'","Another pool"),""));
 assert.throws(()=>verifyArvidsjaurGeometryCurrent158(id,page("aria-hidden='true'","Abborrträsk utebad","Other activities"),""));
 assert.throws(()=>verifyArvidsjaurPhoto158(id,new Uint8Array([255,216,0])));
});
test("nominal archived geometry is scoped by exact venue and current perimeter, never overwrites independently measured geometry",async()=>{
 const f=facility(),s=f.sections[0];
 assert.equal(arvidsjaurGeometryRoute158(f,s,today),archive);
 assert.equal(arvidsjaurGeometryRoute158(f,{...s,address:"Another location"},today),undefined);
 assert.throws(()=>verifyArvidsjaurOsm158(id,0,"<osm><way id='224236068'><tag k='leisure' v='swimming_pool'/></way></osm>"));
 const read=async()=>{throw Error("unexpected network read");};
 s.pools[0].length=17;s.pools[0].width=8;s.sources.poolMeasurements={url:"https://other.invalid/new-survey",checkedAt:stamp};
 const before=structuredClone(s);
 assert.equal(await refreshArvidsjaurGeometry158([f],new Map(),read,safe,stamp,today),false);
 assert.deepEqual(s,before);
 const wrong=facility(),prior=facility();wrong.sections[0].address="Another location";
 await refreshArvidsjaurGeometry158([wrong],new Map([[id,prior.sections[0]]]),read,safe,stamp,today);
 assert.equal(wrong.sections[0].pools[0].length,undefined);
});
test("changed current corroboration removes only the owned historical length and leaves unrelated facts",async()=>{
 const f=facility(),s=f.sections[0];s.pools[0].length=16;s.sources.poolMeasurements={url:archive,checkedAt:stamp};
 s.pools[1].temperature=24;s.pools[1].temperatureSource={url:op,checkedAt:stamp};
 const read=async u=>u===dmo?page("aria-hidden='true'","Changed venue"):u===photo?new Uint8Array([255,216,0]):"<osm></osm>";
 const later="2027-01-10T13:20:00.000Z";assert.equal(await refreshArvidsjaurGeometry158([f],new Map([[id,structuredClone(s)]]),read,safe,later,"2027-01-10"),true);
 assert.equal(s.pools[0].length,undefined);assert.equal(s.sources.poolMeasurements,undefined);
 assert.equal(s.pools[1].temperature,24);assert.deepEqual(s.visit.notes,["Fri entré."]);
 assert.equal(s.sources.facts.url,dmo);
});
