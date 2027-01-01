import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { collectKristinedalValueCards, kristinedalPoolPage, kristinedalCardPage, kristinedalCardCategory, kristinedalCardProducts } from "../scripts/kristinedal-value-card-admission.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const rules=JSON.parse(await readFile(new URL("../data/admission-sources.json",import.meta.url),"utf8"));
const id="kristinedals-simhall",rule=rules[id][0];
const pool='<html><head><title>Simhall | Kristinedal</title><link rel="canonical" href="'+kristinedalPoolPage+'"></head><body><h1>Simhall</h1><a href="https://kristinedal.goactivebooking.com/">Bli medlem</a><p>Notera att du behöver ett träningskort (dagkort, klippkort eller periodkort) på Kristinedals Träningscenter för att nyttja bassängen, vi säljer inte engångsbad.</p></body></html>';
const category={id:7,name:"Köp klippkort",type:"PRODUCT",description:"Här kan du köpa klippkort för träning, för simning i vår saltvattensbassäng, för personlig träning (PT) och för kostrådgivning. Alla klippkort har 12 månaders giltighetstid. För nya kunder tillkommer kostnad för kort/armband för inpassering."};
const extra="Giltighetstid 12 mån. För nya kunder tillkommer kostnad för kort/armband för inpassering. Du måste vara simkunnig, dvs kunna simma 200 m utan hjälpmedel, för att använda vår bassäng. Detta då vår simhall är obemannad.";
const item=(id,name,amount,description)=>({id,name,price:{amount,currency:"SEK"},description,requiresMembership:false,allowOptionalAmount:false,businessUnits:[{id:1,name:"Kristinedals Träningscenter"}]});
const inventory=[
 item(23,"Simning 10-klipp",95000,"Detta kort är för dig som vill ha <b>enbart simning</b>, ej H2O-pass. Kortet gäller för 10 besök i vår simhall. "+extra),
 item(2190,"Träning 10-klipp",171000,"Kortet gäller för 10 besök i gym, på gruppträning eller i simhall (inkl. H2O-pass). "+extra),
 item(2194,"Träning 10-klipp junior",87500,"För juniorer 11–15 år. Kortet gäller för 10 besök i gym, på gruppträning eller i simhall. Giltighetstid 12 mån. Juniorer tränar alltid med ansvarig vuxen."),
 item(555,"PT 5-klipp",350000,"PT"),
];
const source=(p=pool,c=category,i=inventory)=>async(url,format)=>{if(url===kristinedalPoolPage){assert.equal(format,undefined);return p}assert.equal(format,"json");if(url===kristinedalCardCategory)return c;if(url===kristinedalCardProducts)return i;throw Error("unexpected URL");};

test("current anonymous Kristinedal catalogue prices only exact scoped swim and exercise cards",async()=>{
 const collect=(p=pool,c=category,i=inventory)=>collectKristinedalValueCards(rule,source(p,c,i));
 const a=await collect();
 assert.deepEqual(a.prices,["Simning 10-klipp – 950 kr","Träning 10-klipp – 1 710 kr","Träning 10-klipp junior – 875 kr"]);
 assert.match(a.terms.join(" "),/enbart simning.*11–15 år.*200 meter.*tillkommer kostnad.*Dagkort.*framgår inte/);
 await assert.rejects(collect(pool.replace("vi säljer inte engångsbad","vi säljer engångsbad")),/operator shop/);
 await assert.rejects(collect(pool,{...category,id:17}),/category/);
 for(const change of [
  x=>{x[0].requiresMembership=true;},x=>{x[0].price.currency="EUR";},
  x=>{x[0].businessUnits[0].name="Annat gym";},x=>{x[0].description=x[0].description.replace("200 m","100 m");},
  x=>{x[1].allowOptionalAmount=true;},x=>{x[2].description=x[2].description.replace("11–15","10–17");},
  x=>{x.push({...x[0]});},x=>{x[0].price.amount=950;},
 ]){const i=structuredClone(inventory);change(i);await assert.rejects(collect(pool,category,i),/identity|terms/)}
});

test("collector only attaches exact Kristinedal venue and never opens shop cart or old 2026 PDF",async()=>{
 const f={id,sections:[{id}]},wrong={id:"wrong",sections:[{id}]};
 const calls=[],failures=[];
 const read=async(url,format)=>{calls.push(url);return source()(url,format);};
 const attempt=async(label,run)=>{try{return await run();}catch(e){failures.push(e.message);}};
 await refreshAdmission([f,wrong],rules,new Map(),read,attempt,"2027-01-01T08:30:00Z","2027-01-01");
 assert.equal(f.sections[0].admission[0].url,kristinedalCardPage);
 assert.equal(f.sections[0].admission[0].prices.length,3);
 assert.match(f.sections[0].admission[0].scope,/inte dagsentré/);
 assert.ok(!wrong.sections[0].admission?.some(a=>a.prices.length));
 assert.ok(failures.some(x=>x.includes("Incorrect Kristinedal")));
 assert.deepEqual(new Set(calls),new Set([kristinedalPoolPage,kristinedalCardCategory,kristinedalCardProducts]));
});
