import test from "node:test";
import assert from "node:assert/strict";
import sources from "../data/admission-sources.json" with {type:"json"};
import { admissionTableRows, readAdmissionPdf } from "../scripts/admission-pdf.mjs";

const cell = (text,x,y) => ({ text,x,y });
const scope = cell("SIMHALLAR, Solberga, Hemsebadet och Kustparksbadet",56,803);
const admission = [
  scope, cell("Entréavgift",56,726), cell("Pris",361,726),
  cell("Vuxen",56,713), cell("61 kr",361,713),
  cell("Barn och ungdom 2 - 18 år, studerande, pensionärer,",56,700), cell("39 kr",361,700),
  cell("arbetssökande",56,688), cell("Barn 0 - 2 år",56,675), cell("0 kr",361,675),
  cell("Rabattkort*, 12 bad",56,650),
];
const passes = [
  scope, cell("Årskort (moms 0 %)",56,574), cell("Vuxen, helår",56,562), cell("1 430 kr",361,562),
  cell("Vuxen, halvår",56,549), cell("990 kr",361,549),
  cell("Ungdom under 18 år, studerande, pensionärer,",56,536), cell("660 kr",361,536),
  cell("arbetssökande, helår",56,524),
  cell("Ungdom under 18 år, studerande, pensionärer,",56,511), cell("495 kr",361,511),
  cell("arbetssökande, halvår",56,498), cell("Familj, helår",56,486), cell("2 000 kr",361,486),
  cell("Familj, halvår",56,473), cell("1 320 kr",361,473), cell("Förvaltningskort",56,460),cell("935 kr",361,460),
  cell("Kurser",56,435),
];

test("all three existing Gotland public pools share the adopted 2027 tariff, not Nya Solbergabadet's rejected price proposal", () => {
  for (const id of ["solbergabadet","hemsebadet","kustparksbadet"]) {
    const rules=sources[id], next=rules.find(rule=>rule.title.startsWith("Badentré 2027"));
    assert.equal(rules[0].validTo,"2026-12-31");
    assert.equal(next.validFrom,"2027-01-01");
    assert.equal(next.validTo,"2027-12-31");
    assert.equal(next.pdfTable.page,14);
    assert.deepEqual(admissionTableRows(admission,next.pdfTable),[
      "Vuxen – 61 kr",
      "Barn och ungdom 2 - 18 år, studerande, pensionärer, arbetssökande – 39 kr",
      "Barn 0 - 2 år – 0 kr",
    ]);
    assert.throws(()=>admissionTableRows(admission.filter(row=>row!==scope),next.pdfTable),/facility scope/);
    assert.throws(()=>admissionTableRows(admission.filter(row=>row.text!=="arbetssökande"),next.pdfTable),/continuation/);
    assert.throws(()=>admissionTableRows([...admission,cell("100 kr",361,688)],next.pdfTable),/continuation/);
    assert.deepEqual(admissionTableRows(passes,rules.find(rule=>rule.title.startsWith("Hel- och halvårskort")).pdfTable),[
      "Vuxen, helår – 1 430 kr","Vuxen, halvår – 990 kr",
      "Ungdom under 18 år, studerande, pensionärer, arbetssökande, helår – 660 kr",
      "Ungdom under 18 år, studerande, pensionärer, arbetssökande, halvår – 495 kr",
      "Familj, helår – 2 000 kr","Familj, halvår – 1 320 kr",
    ]);
  }
  const old=sources.solbergabadet[0].pdfTable;
  assert.deepEqual(admissionTableRows([
    cell(old.start,57,760),cell("Entré, vuxna",57,745),cell("55 kr",472,745),
    cell("Entré, ungdom under 18 år, studerande, pensionärer, arbetssökande",57,731),cell("35 kr",472,731),
    cell(old.end,57,702),
  ],old),["Entré, vuxna – 55 kr","Entré, ungdom under 18 år, studerande, pensionärer, arbetssökande – 35 kr"]);
});

// Minimal synthetic in-memory PDF, not a downloaded authority fixture.
function tinyPdf() {
  const stream="BT /F1 12 Tf 50 700 Td (Prices) Tj 0 -20 Td (Adult) Tj 300 0 Td (65 kr) Tj -300 -20 Td (End) Tj ET";
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + stream.length + " >>\nstream\n"+stream+"\nendstream",
  ];
  let pdf="%PDF-1.4\n", offsets=[0];
  for(const [index,object] of objects.entries()){offsets.push(pdf.length);pdf+=(index+1)+" 0 obj\n"+object+"\nendobj\n";}
  const xref=pdf.length;
  pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(offset=>String(offset).padStart(10,"0")+" 00000 n \n").join("")+
    "trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
  return new TextEncoder().encode(pdf);
}
test("a cached official PDF buffer can be shared by parallel venue/table readers without detaching it",async()=>{
  const table={page:1,start:"Prices",end:"End",labelX:[45,55],amountX:[345,355],labels:"^Adult$",count:1};
  for (const bytes of [tinyPdf(), Buffer.from(tinyPdf())]) {
    const length=bytes.length;
    assert.deepEqual(await Promise.all([readAdmissionPdf(bytes,table),readAdmissionPdf(bytes,table)]),[["Adult – 65 kr"],["Adult – 65 kr"]]);
    assert.equal(bytes.length,length);
  }
});
