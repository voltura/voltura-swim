import test from "node:test";
import assert from "node:assert/strict";
import { reviewHarjavaltaOperatingText } from "../scripts/fi-municipal-additions.mjs";
import { southOstrobothniaPools } from "../scripts/south-ostrobothnia-pool-hours.mjs";
const now="2026-12-31T05:30:00Z";
test("Harjavalta admits only the exact current closure already proved by its separately checked posters",()=>{
  const text="Halli on suljettu to 31.12.26-pe 1.1.2027. Hyvää Uutta Vuotta 2 0 2 7 ! Toivottaa hallin väki Aukioloajat Uimahalli Maanantai klo 14-20 Tiistai klo 6-20 Keskiviikko klo 8-20 Torstai klo 6-20 Perjantai klo 8-20 Lauantai klo 10-16 Sunnuntai klo 10-16 Lipunmyynti sulkeutuu tuntia ennen sulkemista. Kahvila sulkeutuu tuntia ennen sulkemista. Poikkeuksena la-su, jolloin auki sulkemiseen asti. Uintiaika päättyy 30 min ennen sulkemista.";
  assert.deepEqual(reviewHarjavaltaOperatingText(text,{checkedAt:now}),["14-20","6-20","8-20","6-20","8-20","10-16","10-16"]);
  assert.throws(()=>reviewHarjavaltaOperatingText(text.replace("1.1.2027","2.1.2027"),{checkedAt:now}),/Competing/);
  assert.throws(()=>reviewHarjavaltaOperatingText(text+" Uimahalli suljettu toistaiseksi.",{checkedAt:now}),/Competing/);
  assert.throws(()=>reviewHarjavaltaOperatingText(text,{checkedAt:"2026-12-30T05:30:00Z"}),/Competing/);
});
test("Pore's exact five current holiday headings match its already verified PDFs and do not bypass conflicting notices",()=>{
  const p=southOstrobothniaPools.find(r=>r.id==="fi-ilmajoen-uimahalli"),source={url:p.url,checkedAt:now};
  const winter="https://ilmajoki.fi/wp-content/uploads/2026/02/Ilmajoki-hallin-ja-Poreen-aukioloajat-2026-2027.pdf",holiday="https://ilmajoki.fi/wp-content/uploads/2026/02/liite_ilmajokihallin_ja_poreen_poikkeavat_aukiolot_2026.pdf",rules=p.url+"jarjestyssaannot/";
  const notice="<h3>Joulun ajan aukiolot:</h3><h3>23.12 klo 7.00-16.00</h3><h3>24.12-26.12.2026 suljettu</h3><h3>31.12-1.1.2027 suljettu</h3><h3>6.1.2027 suljettu</h3>";
  const html='<h1>Virkistysuimala Pore</h1><div class="col-text col-content">'+notice+'<a href="'+winter+'">Aukioloajat 2026–2027</a><a href="'+holiday+'">Poikkeavat aukioloajat</a><a href="'+rules+'">Uimahallin järjestyssäännöt</a><p>Lipunmyynti suljetaan tuntia ja allasosasto puoli tuntia aikaisemmin.</p></div>';
  const extra={rules:'<div class="col-content"><h2>Virkistysuimala Poreen järjestyssäännöt</h2><ul><li>Allastiloista on poistuttava viimeistään 30 min ja pesutiloista viimeistään 10 min ennen uimahallin sulkemista.</li></ul></div>',digs:["89acd16fd8257abd22c6206392c6d12829bb5b49cffa7c186d26f0ab92c99ed3","dfd79973d73221763148bd4f7af25b78e50f5953d4fcf7bff55ef7fed2a5880f"]};
  const result=p.parse(html,source,p.id,extra);
  for(const date of ["2026-12-31","2027-01-01","2027-01-06"]) {
    assert.equal(result.exceptions.filter(e=>e.from===date&&e.intervals.length===0).length,2);
  }
  assert.throws(()=>p.parse(html.replace("31.12-1.1.2027","31.12-2.1.2027"),source,p.id,extra),/holiday heading changed/);
  assert.throws(()=>p.parse(html.replace("</div>","<p>Uimahalli on suljettu toistaiseksi.</p></div>"),source,p.id,extra),/competing/);
  assert.throws(()=>p.parse(html,source,p.id,{...extra,digs:[]}),/PDF/);
});
