import test from "node:test";
import assert from "node:assert/strict";
import sources from "../data/admission-sources.json" with {type:"json"};
import { admissionTableRows } from "../scripts/admission-pdf.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";

const source = sources["heby-arena"];
test("Heby's 2026 public tariff reads the exact year-column and not 2025 or gym rates", () => {
  const [old,next] = source;
  assert.equal(old.validTo,"2026-12-31");
  assert.equal(next.validFrom,"2027-01-01");
  const items = [
    ["2025",338,737],["2026",384,737],["BAD",74,720],
    ["Enkelbiljett, bad (3-17 år)",74,702],["45 kr",348,702],["46 kr",394,702],
    ["Enkelbiljett, bad (18 år och över)",74,684],["75 kr",348,684],["77 kr",394,684],
    ["Enkelbiljett, bad (pensionär/studerande)",74,667],["60 kr",348,667],["62 kr",394,667],
    ["Halvårskort, bad (3-17 år)",74,650],
    ["Enkelbiljett, gym",74,630],["90 kr",394,630],
  ].map(([text,x,y])=>({text,x,y}));
  assert.deepEqual(admissionTableRows(items,old.pdfTable),["Enkelbiljett, bad (3-17 år) – 46 kr","Enkelbiljett, bad (18 år och över) – 77 kr","Enkelbiljett, bad (pensionär/studerande) – 62 kr"]);
  assert.throws(()=>admissionTableRows(items.filter(row=>row.text!=="2026"),old.pdfTable),/tariff column/);
});

test("Heby's 2027 caption is scoped to the bad entry, not the gym's identical caption, and is inactive Dec 31", async () => {
  const [,next] = source;
  const html='<main><h3>Priser bad</h3><table><caption>Priser enkelbiljett 2027</caption><tr><th>Enkelbiljett bad</th><th>Pris</th></tr><tr><td>Barn (3-17 år)</td><td>46 kronor</td></tr><tr><td>Vuxen</td><td>77 kronor</td></tr><tr><td>Pensionär eller studerande</td><td>62 kronor</td></tr></table><h3>Priser gym</h3><table><caption>Priser enkelbiljett 2027</caption><tr><td>Vuxen</td><td>90 kronor</td></tr></table></main>';
  const collect=async today=>{
    const section={id:"heby-arena"};
    await refreshAdmission([{name:"Heby Arena",sections:[section]}],{"heby-arena":[next]},new Map(),async()=>html,async(_label,fn)=>fn(),today+"T10:00:00Z",today);
    return section.admission[0].prices;
  };
  assert.deepEqual(await collect("2026-12-31"),[]);
  assert.deepEqual(await collect("2027-01-01"),["Barn (3-17 år) – 46 kronor","Vuxen – 77 kronor","Pensionär eller studerande – 62 kronor"]);
});
