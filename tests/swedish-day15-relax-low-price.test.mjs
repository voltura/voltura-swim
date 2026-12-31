import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import sources from "../data/admission-sources.json" with {type:"json"};
const collect = async (id, pages, today = "2026-12-31", rules = sources[id]) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], { [id]: rules }, new Map(),
    u => Promise.resolve(pages[u] ?? ""), async (_label, run) => { try { return await run(); } catch { return undefined; } },
    today + "T12:00:00Z", today);
  return section.admission ?? [];
};
const card = (labels, charge) => '<div data-mve-font-change="x">' + labels.map(label=>"<p>"+label+"</p> ").join("") + "<p>"+charge+" kr</p></div>";
const edition = (year, child, senior) => '<div data-kind="Block" id="Dagsentré-'+year+'"><h3>Dagsentré Bad</h3>' +
  card(["Vuxen + 19år"],105) + '<h3>Gratis Bad</h3><p>Gratis bad vardagar 11:00-17:00, sista inpassering ska ske innan 16:30.<br>För barn 0-16år i Kristinehamns Kommun Gäller ej helger, lov eller röda dagar.</p>' +
  '<h3>Drop-in Relax 2.5h</h3>'+card(["Barn/ungdom 2-19år","Endast söndagar"],child)+card(["Senior/Student","Nyckelkvitterare ska vara +19 år"],senior)+card(["Vuxen","Nyckelkvitterare ska vara +19 år"],250)+"<h3>Dagsentré Lek&amp;Luft</h3>"+card(["Vuxen"],35)+"</div>";

test("Kristinehamn Relax rates switch on January 1 while free municipal child admission retains eligibility",async()=>{
  const id="kristinehamn-arena",rules=sources[id].slice(2);
  const html=edition(2026,200,230)+edition(2027,230,240);
  const pages=Object.fromEntries(rules.map(r=>[r.url,html]));
  for(const [today,child,senior] of [["2026-12-31",200,230],["2027-01-01",230,240]]) {
    const entries=await collect(id,pages,today,rules);
    assert.deepEqual(entries.flatMap(e=>e.prices),["Barn/ungdom 2-19år Endast söndagar "+child+" kr","Senior/Student Nyckelkvitterare ska vara +19 år "+senior+" kr","Vuxen Nyckelkvitterare ska vara +19 år 250 kr"]);
    assert.deepEqual(entries.flatMap(e=>e.terms),["Gratis bad vardagar 11:00-17:00, sista inpassering ska ske innan 16:30.","För barn 0-16år i Kristinehamns Kommun Gäller ej helger, lov eller röda dagar."]);
  }
  assert.deepEqual((await collect(id,pages,"2028-01-01",rules)).flatMap(e=>e.prices),[]);
});
const row=(...values)=>"<tr>"+values.map(x=>"<td>"+x+"</td>").join("")+"</tr>";
const four=["Senior 65 år +","Vuxen 18-64 år","Ungdom 7-17 år","Barn 1-6 år"];
test("the joint Säffle–Åmål low price tariffs show their own audience and time conditions, not gym fees, and expire at new tax date",async()=>{
  for (const id of ["saffle-simhall","amals-simhall"]) {
    assert.equal(sources[id][0].validTo,"2026-12-31");
    assert.equal(sources[id].at(-1).validFrom,"2027-01-01");
  }
  let id="saffle-simhall",rules=sources[id].slice(1,2),url=rules[0].url;
  const html='<main><div class="sv-text-portlet-content"><h3>Lågpris - enkelbesök</h3><p>Lågpris - Enkelbesök: Måndag-fredag klockan 09:00-15:00<br>OBS! Lågpriserna gäller under förutsättning att simhallen är öppen.<br>Biljetten är rabatterad med 40% av ord. pris för enkelbesök. Gäller helgfria vardagar.</p><table>'+
    row("Ålder","Lågpris - Enkelbesök")+four.map((label,i)=>row(label,[28,63,28,14][i]+":-")).join("")+"</table><h3>Dagkort grupp</h3></div></main>";
  const pages={[url]:html};
  assert.equal((await collect(id,pages,"2026-12-31",rules))[0].prices.length,4);
  assert.match((await collect(id,pages,"2026-12-31",rules))[0].terms.join(" "),/helgfria vardagar/);
  assert.deepEqual((await collect(id,pages,"2027-01-01",rules)).flatMap(e=>e.prices),[]);
  id="amals-simhall";rules=sources[id].slice(1,2);url=rules[0].url;
  const other="<main><h2>Priser</h2><table>"+row("Ålder","Ordinarie pris","*Lågpris - Enkelbesök")+four.map((label,i)=>row(label,[46,105,46,24][i]+" kronor",[28,63,28,14][i]+" kronor")).join("")+
    "</table><p>*Lågpris - Enkelbesök gäller helgfria vardagar klockan 09:00-15:00, under förutsättning att simhallen är öppen.</p></main>";
  assert.deepEqual((await collect(id,{[url]:other},"2026-12-31",rules))[0].prices,
    four.map((label,i)=>label+" (*Lågpris - Enkelbesök) – "+[28,63,28,14][i]+" kronor"));
  assert.deepEqual((await collect(id,{[url]:other},"2027-01-01",rules)).flatMap(e=>e.prices),[]);
});
