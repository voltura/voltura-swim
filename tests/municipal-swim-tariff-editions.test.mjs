import { refreshAdmission } from "../scripts/admission.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import admission from "../data/admission-sources.json" with {type:"json"};
import { hudikRelaxEventUrl } from "../scripts/hudik-relax-events-admission.mjs";
const ids=["delsbo-simhall","hudik-bad-relax","iggesunds-badhus","skultunabadet","delsbo-utebad"];
const table=(caption,price)=>"<table><caption>"+caption+"</caption><tr><th>För vem</th><th>Pris</th></tr><tr><td>Vuxna 20-64 år</td><td>"+price+" kronor</td></tr></table>";
const outdoor='<main><div class="sv-text-portlet-content"><h2>Öppettider 2026</h2><h3 id="h-Entreavgifter">Entréavgifter</h3><ul><li>0 - 4 år: gratis</li><li>5 år och uppåt: 20 kronor (10-kort kostar 180 kr)</li></ul></div></main>';
const currentOutdoor='<html><head><title>Skultunabadet - Västerås</title><link rel="canonical" href="'+new URL(admission.skultunabadet[0].url).pathname+'"></head><body><h1>Skultunabadet</h1><p>Skultunabadet är ett sommaröppet utomhusbad i Skultuna. Vi har nu stängt för säsongen. Välkommen tillbaka sommaren 2027!</p><main><div class="sv-text-portlet-content"><h3>Öppettider 2026</h3><h3 id="h-Entreavgifter">Entréavgifter</h3><ul><li>0 - 4 år: gratis</li><li>5 år och uppåt: 20 kronor (10-kort kostar 180 kr)</li><li>Vi tar Swish och kort men inte kontanter</li></ul><p>Åldersgräns för badet är 12 år utan sällskap av vuxen.</p></div></main><h3>Säsongskort - gäller hela sommaren</h3><ul><li>Säsongskort 5 år och uppåt: 400 kronor</li></ul><p>Badet drivs av Skultuna kommundelsförvaltning.</p></body></html>';
const html=(next)=>"<main>"+table("Badentré",next?75:70)+table("Badentré med relax",next?120:115)+table("Sommarkort utebadet",next?675:630)+"</main>";
const relaxEvents='<head><link rel="canonical" href="'+hudikRelaxEventUrl+'"></head><main><h1>Relaxkvällar på våra badhus</h1>'+
 '<div class="sv-text-portlet-content"><p>Under relaxkvällarna är badet endast öppet för dig som har bokat plats.</p>'+
 '<h2 id="h-HudikBadRelax">Hudik Bad &amp; Relax</h2><p>Datum: 29 oktober och 26 november 2026 samt 28 januari och 25 februari 2027<br>Tid: klockan 16.00–20.00<br>Bastusittningar med aufguss: klockan 17.00, 18.00 och 19.00<br>Pris: 250 kronor<br>Åldersgräns: från 16 år</p>'+
 '<h2 id="h-Delsbosimhall">Delsbo simhall</h2><p>Datum: 19 november 2026 och 18 mars 2027<br>Tid: klockan 17.00–20.00, insläpp klockan 16.30–17.00<br>Bastusittningar med aufguss: klockan 17.30 och 18.30<br>Pris: 140 kronor<br>Åldersgräns: från 16 år</p>'+
 '<h2 id="h-Bokadinplats">Boka din plats</h2><p>Bokningen öppnar fyra veckor före respektive relaxkväll. Din bokning är bindande och betalas direkt via Swish.</p>'+
 '<p>Du kan avboka och få pengarna tillbaka fram till sju dagar före relaxkvällen. Anmälan stänger 48 timmar före relaxkvällen.</p></div></main>';
const refresh=async d=>{
    const venues=ids.map(id=>({id,name:id,sections:[{id}]}));
    await refreshAdmission(venues,admission,new Map(),async url=>url===hudikRelaxEventUrl?relaxEvents:url.includes("skultunabadet")?(d>="2027-01-01"?currentOutdoor:outdoor):html(url.includes("-2027.html")),async(_u,f)=>await f(),d+"T09:00:00Z",d);
    return venues.map(f=>f.sections[0].admission);
};
test("Municipal tariffs switch by edition and keep swim, relax and season cards separate",async()=>{
    const current=await refresh("2026-12-31"),next=await refresh("2027-01-01");
    for(let i=0;i<3;i++){
        assert.deepEqual(current[i].find(row=>row.scope==="Badentré").prices,["Vuxna 20-64 år – 70 kronor"]);
        assert.deepEqual(next[i].find(row=>row.scope==="Badentré").prices,["Vuxna 20-64 år – 75 kronor"]);
    }
    assert.deepEqual(current[1].find(row=>row.scope==="Badentré med relax").prices,["Vuxna 20-64 år – 115 kronor"]);
    assert.deepEqual(next[1].find(row=>row.scope==="Badentré med relax").prices,["Vuxna 20-64 år – 120 kronor"]);
    assert.ok(current.every(rows=>!rows.some(row=>row.url===hudikRelaxEventUrl)));
    assert.deepEqual(next[0].filter(row=>row.url===hudikRelaxEventUrl).map(row=>row.prices),[
      ["Förbokad relaxkväll 18 mars 2027 (från 16 år) – 140 kronor"]]);
    assert.deepEqual(next[1].filter(row=>row.url===hudikRelaxEventUrl).map(row=>row.prices),[
      ["Förbokad relaxkväll 28 januari 2027 (från 16 år) – 250 kronor"],
      ["Förbokad relaxkväll 25 februari 2027 (från 16 år) – 250 kronor"]]);
    assert.ok(next.slice(2).every(rows=>!rows.some(row=>row.url===hudikRelaxEventUrl)));
    assert.deepEqual(current[4].find(row=>row.scope==="Sommarkort utebadet").prices,["Vuxna 20-64 år – 630 kronor"]);
    assert.deepEqual(next[4].find(row=>row.scope==="Sommarkort utebadet").prices,["Vuxna 20-64 år – 675 kronor"]);
    assert.equal(current[3].length,1);
    assert.equal(current[3][0].title,"Priser och badentré 2026");
    assert(current[3].flatMap(a=>a.prices).some(x=>x.includes("20 kronor")));
    assert.equal(next[3].length,1);
    assert.equal(next[3][0].title,"Publicerade engångsavgifter – Skultunabadet");
    assert.deepEqual(next[3].flatMap(a=>a.prices),["0–4 år – gratis","5 år och uppåt – 20 kr"]);
    assert(next[3].some(a=>a.terms.some(term=>term.includes("sommarsäsongen 2027"))));
    assert(!next[3].flatMap(a=>a.prices).some(p=>p.includes("180")||p.includes("400")));
});


test("Skultuna and Strandäng show only the active price edition, retaining the separate Strandäng visitor link",async()=>{
    const source=admission.strandangsbadet[1].url,other=admission.strandangsbadet[0].url;
    const strand='<html><head><title>Avgifter, anläggningar | Kalix Kommun</title></head><body><h1>Avgifter, anläggningar</h1><p>På den här sidan hittar du aktuella hyror och avgifter från fritids- och kulturnämnden.</p><p>Gäller från och med 2026-01-01. Senast reviderade 2024-09-19 §66.</p><section><div><h3>Strandängsbadet</h3></div><div id="coll-SÄB"><p><strong>Barn/ungdom 7-19 år:</strong><br>Dagkort – 25 kronor.<br>Säsongskort: – 350 kronor.<br><br><strong>Vuxna:<br></strong>Dagkort – 55 kronor.<br>Säsongskort – 550 kronor.<br><br><strong>Pensionärer:<br></strong>Dagkort – 40 kronor.<br>Säsongskort – 450 kronor.</p></div></section></body></html>';
    for(const id of ["skultunabadet","strandangsbadet"]){
      const url=id==="skultunabadet"?admission.skultunabadet[0].url:source;
      const previous=new Map();
      for(const date of ["2026-12-31","2027-01-01","2028-01-01"]){
        const f={id,name:id,sections:[{id}]},calls=[];
        await refreshAdmission([f],admission,previous,async u=>{
          calls.push(u);
          if(u===other)return "<main>Se badkort och villkor för tillträde.</main>";
          assert.equal(u,url);
          return id==="strandangsbadet"?strand:date==="2026-12-31"?outdoor:currentOutdoor;
        },async(_,fn)=>fn(),date+"T09:00:00Z",date);
        const offers=f.sections[0].admission??[],tariffs=offers.filter(o=>o.url===url);
        assert.equal(calls.filter(u=>u===url).length,date==="2028-01-01"?0:1);
        assert.equal(tariffs.length,date==="2028-01-01"?0:1);
        if(date!=="2028-01-01"){
          assert.equal(tariffs[0].title,date==="2026-12-31"?(id==="skultunabadet"?"Priser och badentré 2026":"Dagkort 2026 – Strandängsbadet"):(id==="skultunabadet"?"Publicerade engångsavgifter – Skultunabadet":"Publicerad kommunal dagkortstaxa"));
          assert.equal(tariffs[0].prices.length,id==="skultunabadet"?2:3);
        }
        assert.equal(offers.filter(o=>o.url===other).length,id==="strandangsbadet"?1:0);
        previous.set(id,f.sections[0]);
      }
    }
});
