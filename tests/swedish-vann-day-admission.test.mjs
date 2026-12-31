import test from "node:test";
import assert from "node:assert/strict";
import { refreshAdmission } from "../scripts/admission.mjs";
import sources from "../data/admission-sources.json" with {type:"json"};

test("VANN's four packages require their own page identity and preserve weekday/weekend rates",async()=>{
  const rules=sources["vann-spa"].slice(1);
  const pages=rules.map((r,i)=>{
    const [name,inclusion,prices]=[
      ["Morgonspa","Frukostbuffé<br>Lunch kl. 12.30",["PRIS HELG 945 KR PER PERSON","PRIS VARDAG 845 KR PER PERSON"]],
      ["Lunchspa","Lunch kl. 13.30",["PRIS HELG: 895 KR PER PERSON","PRIS VARDAG: 795 KR PER PERSON"]],
      ["Västkustlyx","Klassisk västkusträkmacka",["PRIS 595 KR PER PERSON"]],
      ["Aftonlyx","Spaentré",["PRIS SÖNDAG-TORSDAG 595:- PER PERSON"]],
    ][i];
    return '<link rel="canonical" href="'+r.url+'"><h1>'+name+'</h1><p>'+inclusion+'</p><div class="wpb_text_column priset">'+prices.map(price=>'<p>'+price+'</p>').join("")+'</div><p>Behandling 100 kr</p>';
  });
  const collect=async html=>{
    const section={id:"vann-spa"};
    await refreshAdmission([{name:"VANN",sections:[section]}],{"vann-spa":rules},new Map(),async u=>html[rules.findIndex(r=>r.url===u)],async(_label,fn)=>{try{return await fn()}catch{return undefined}},"2026-12-31T12:00:00Z","2026-12-31");
    return section.admission??[];
  };
  assert.deepEqual((await collect(pages)).map(e=>e.prices),[
    ["PRIS HELG 945 KR PER PERSON","PRIS VARDAG 845 KR PER PERSON"],
    ["PRIS HELG: 895 KR PER PERSON","PRIS VARDAG: 795 KR PER PERSON"],
    ["PRIS 595 KR PER PERSON"],
    ["PRIS SÖNDAG-TORSDAG 595:- PER PERSON"],
  ]);
  assert.equal((await collect(pages.map(s=>s.replace("Frukostbuffé","Massage")))).length,3);
  assert.equal((await collect(pages.map(s=>s.replace("Västkustlyx","Bastu")))).length,3);
});
