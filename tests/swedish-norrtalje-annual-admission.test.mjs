import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const ids = ["norrtalje-badhus", "rimbo-badhus", "hallstavik-badhus", "hallstavik-utomhusbad"];
const source = rules[ids[0]][0].url;
const stamp = "2026-12-31T11:33:43Z";
const table = (caption, rows) => `<table><caption>${caption}</caption><tr><th>Typ</th><th>Pris</th></tr>${rows.map(([label,price])=>`<tr><td>${label}</td><td>${price}</td></tr>`).join("")}</table>`;
const html = `<main><h1>Priser på Norrtälje badhus</h1>${table("Priser för enkelbad",[["Vuxen från 19 år","125 kr (2027: 130 kr)"],["Pensionär–arbetslös–studerande","85 kr (2027: 90 kr)"],["Barn 3–18 år","50 kr"],["Familj en vuxen och två barn/ungdom under 19 år","195 kr"],["Familj två vuxna och två barn/ungdom under 19 år","290 kr"],["Fysisk aktivitet på recept (FaR) prova på 1 gång","0 kr"]])}
<p>Prova på en gång med fysisk aktivitet på recept kan nyttjas en gång vartannat år. Med uppvisande av recept och legitimation.</p>
<h2>Klippkort 10 gånger gäller på alla bad i kommunen (giltligt 2 år från inköpsdatum)</h2>${table("Priser för klippkort 10 gånger",[["Vuxen från 19 år","1 200 kr"],["Pensionär–studerande","800 kr"],["Barn 3–18 år","450 kr"]])}
${table("Priser för årskort",[["Badkort Norrtälje kommun vuxen, gäller på kommunens samtliga badanläggningar","2 650 kr (2027: 2 750 kr)"],["Badkort Norrtälje kommun pensionär–studerande, gäller på kommunens samtliga badanläggningar","1 750 kr (2027: 1 850 kr)"],["Badkort Norrtälje kommun barn, gäller på kommunens samtliga badanläggningar","900 kr"]])}
${table("Priser för 6 månaders-kort",[["Badkort Norrtälje kommun vuxen, gäller på kommunens samtliga badanläggningar","1 850 kr"],["Badkort Norrtälje kommun pensionär–studerande gäller på kommunens samtliga badanläggning","1 250 kr"],["Badkort Norrtälje kommun barn, gäller på kommunens samtliga badanläggnigar","550 kr"]])}</main>`;
async function read(date, page = html) {
  const facilities = ids.map(id=>({name:id,sections:[{id}]}));
  await refreshAdmission(facilities,rules,new Map(),async url=>url===source?page:"",async (_label,fn)=>{try{return await fn()}catch{return undefined}},stamp,date);
  return facilities.map(f=>f.sections[0].admission?.filter(a=>a.prices.length)??[]);
}
test("Norrtälje dated single rate and municipality-wide annual card select current year only",async()=>{
  const old=await read("2026-12-31"), next=await read("2027-01-01");
  assert(old[0].some(a=>a.prices.includes("Vuxen från 19 år – 125 kr")));
  assert(!old[0].some(a=>a.prices.includes("Vuxen från 19 år – 130 kr")));
  assert(next[0].some(a=>a.prices.includes("Vuxen från 19 år – 130 kr")));
  assert(!next[0].some(a=>a.prices.includes("Vuxen från 19 år – 125 kr")));
  for(const rows of next){
    const annual=rows.find(a=>a.title.includes("Årskort"));
    assert(annual.prices.some(row=>row.endsWith("2 750 kr")));
    assert(annual.prices.some(row=>row.endsWith("1 850 kr")));
    assert(rows.some(a=>a.title.includes("Klippkort")&&a.prices.length===3));
    assert(rows.some(a=>a.title.includes("6-månaderskort")&&a.prices.length===3));
  }
  assert(next.slice(1).every(rows=>!rows.some(a=>a.title.includes("Priser och badentré"))));
  assert(next[0].some(a=>a.title.includes("FaR")&&a.prices[0].endsWith("0 kr")));
});
test("Municipal all-pool pass scope and annual change witness are necessary", async()=>{
  const next=await read("2027-01-01",html.replaceAll("gäller på kommunens samtliga badanläggningar","gäller enbart på Norrtälje badhus").replace("alla bad i kommunen","Norrtälje badhus"));
  assert(next.every(rows=>!rows.some(a=>a.title.includes("Årskort")||a.title.includes("Klippkort")||a.title.includes("6-månaderskort"))));
  assert(!(await read("2027-01-01",html.replace("125 kr (2027: 130 kr)","125 kr")))[0].some(a=>a.title.includes("Priser och badentré")));
});
