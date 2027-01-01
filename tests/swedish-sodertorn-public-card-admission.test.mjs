import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { collectSodertornPublicCards } from "../scripts/sodertorn-public-card-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules = JSON.parse(await readFile(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const specs = [
  ["skogas-simhall","https://www.sodertornsim.se/sida/?ID=504516","https://sodertornssimsallskap.ellionshub.se/",2,"17","Skogåshallen","Laduvägen 2",[
    ["3849","Södertörns Klippkort Vuxen S","","10 klipp","765,00 kr"],
    ["3831","Södertörns Klippkort Ungdom S","Södertörns Klippkort Ungdom 7-15 år","10 klipp","240,00 kr"],
    ["3805","Södertörns Årskort Vuxen S","","år","1\u00a0990,00 kr"],
    ["3832","Södertörns Årskort Ungdom 7–15 år S","","år","750,00 kr"],
  ]],
  ["varby-simhall","https://www.sodertornsim.se/sida/?ID=95121","https://sodertornssimsallskap-varby.ellionshub.se/",15,"23","Vårby Simhall","Vårby allé 30A",[
    ["3947","Södertörns Klippkort vuxen 10 ggr V","Södertörns Klippkort Vuxen 10 gånger","10 klipp","765,00 kr"],
    ["3951","Södertörns Klippkort Ungdom V","Södertörns Klippkort Ungdom 10 gånger","10 klipp","240,00 kr"],
    ["3946","Södertörns Årskort Vuxen V","Södertörns ÅRSKORT","år","1\u00a0990,00 kr"],
    ["3953","Södertörns Årskort Ungdom 7–15 år V","Södertörns Årskort Ungdom 7–15 år","år","750,00 kr"],
  ]],
];
const title = "BAD- ÅRSKORT OCH PERIODKORT";
const envelope = data => ({success:true,data});
function fixture(spec) {
  const [,operator,root,card,facility,name,address,products] = spec;
  const cat = card+"-"+facility, api = root+"api/v2/hub/";
  const operatorHtml = '<html><head><title>Priser — Södertörns Simsällskap</title><link rel="canonical" href="'+operator+'"></head><body><p><a href="'+root+'">Badwebbshop</a></p><p>Rabatterade abonnemang kan inte köpas online.</p><h2>Priser HT 2026</h2><p>Entré Vuxen 80 kr</p></body></html>';
  const home=envelope({sections:[{id:1,cards:[{id:card,title,href:"category/"+card,callToAction:"KÖP",facilityMode:"PICK_FACILITY"}]}]});
  const select=envelope({description:"Välj anläggning du vill tillhöra",facilities:[{id:facility,name,description:address,href:"/category/"+cat}]});
  const inventory=envelope({breadcrumbs:[{title,href:"/category/"+cat}],sections:[{id:"1",title,cards:products.map(([id,title,description,priceLabel,price])=>({id:"P"+id,title,description,priceLabel,price,href:"product/"+id+"-"+facility,callToAction:"KÖP",footerText:"",facilityMode:""}))}]});
  return new Map([[operator,operatorHtml],[api+"cards?categoryId=home",home],[api+"card/facilities?cardId="+card,select],[api+"cards?categoryId="+cat,inventory]]);
}

for (const spec of specs) {
  const [id,operator,root] = spec;
  const rule=rules[id].find(r=>r.format==="sodertornPublicCards");
  test(id+" exact anonymous selected venue catalogue, no ordinary or stale-price inference",async()=>{
    const source=fixture(spec);
    const read=async(url,format)=>{assert.equal(format,url===operator?undefined:"json");assert.ok(source.has(url));return source.get(url);};
    const a=await collectSodertornPublicCards(rule,read);
    assert.deepEqual(a.prices,[ "Klippkort vuxen, 10 gånger – 765 kr", id==="skogas-simhall"?"Klippkort ungdom 7–15 år, 10 gånger – 240 kr":"Klippkort ungdom, 10 gånger – 240 kr","Årskort vuxen – 1 990 kr","Årskort ungdom 7–15 år – 750 kr"]);
    assert.match(a.terms.join(" "),/Inte ordinarie engångsentré.*engångspris.*inte verifierade/);
    const [home,selection,inventory]=[...source.keys()].slice(1);
    for(const [url,mutate] of [
      [home,x=>{x.data.sections[0].cards[0].facilityMode="";}],
      [selection,x=>{x.data.facilities[0].description="Annat bad";}],
      [inventory,x=>{x.data.breadcrumbs[0].href="/category/2-23";}],
      [inventory,x=>{x.data.sections[0].cards[0].href="product/000-23";}],
      [inventory,x=>{x.data.sections[0].cards[0].priceLabel="månad";}],
      [inventory,x=>{x.data.sections[0].cards[0].price="Från 765,00 kr";}],
      [inventory,x=>{x.data.sections[0].cards[0].footerText="Pris gäller HT 2026";}],
      [inventory,x=>{x.data.sections[0].cards[0].callToAction="SLUT";}],
      [inventory,x=>{x.data.sections[0].cards[1]={...x.data.sections[0].cards[0]};}],
    ]) {
      const bad=structuredClone(source.get(url));mutate(bad);
      await assert.rejects(collectSodertornPublicCards(rule,async(u,f)=>u===url?bad:read(u,f)),/Södertörn/);
    }
    await assert.rejects(collectSodertornPublicCards(rule,async(u,f)=>u===operator?source.get(u).replace(root,"https://wrong.example/"):read(u,f)),/shop link/);
    await assert.rejects(collectSodertornPublicCards({...rule,url:root+"category/other"},read),/venue shop/);
  });
}
test("registered attachment uses only four official read sources per venue, rejecting wrong venue",async()=>{
  const selectedRules=Object.fromEntries(specs.map(([id])=>[id,rules[id].filter(r=>r.format==="sodertornPublicCards")]));
  const sources=new Map(specs.flatMap(s=>[...fixture(s)]));
  const fs=specs.map(([id])=>({id,sections:[{id}]}));
  const wrong={id:"wrong",sections:[{id:"skogas-simhall"}]};
  const reads=[],failures=[];
  const attempt=async(label,run)=>{try{return await run();}catch(e){failures.push(e.message);}};
  await refreshAdmission([...fs,wrong],selectedRules,new Map(),async(url)=>{reads.push(url);assert.ok(sources.has(url));return sources.get(url);},attempt,"2027-01-01T09:00:00Z","2027-01-01");
  for(const f of fs){assert.equal(f.sections[0].admission[0].prices.length,4);assert.match(f.sections[0].admission[0].scope,/inte dagsentré/);}
  assert.deepEqual(new Set(reads),new Set(sources.keys()));
  assert.ok(failures.some(x=>x.includes("Incorrect Södertörn")));
  assert.ok(!wrong.sections[0].admission?.some(a=>a.prices.length));
});
