import test from "node:test";
import assert from "node:assert/strict";
import {saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {normalizeWildernessCalendar,wildernessSaunaPool,wildernessSaunaSpecs} from "../scripts/fi-wilderness-sauna-hours.mjs";
const html=(month="tammikuu",day="ma 4.1.",other="")=>'<title>Sauna</title><main><p>Sauna on aina avoinna.</p><div class="css-1e49h6i"><div class="css-y9kqut"><h2>Valitse lupien määrä</h2><h2>'+month+' 2027</h2><button aria-label="Sulje näkymä"></button><button aria-label="Henkilö Vähennä"></button><input aria-label="Henkilö Määrä"><button aria-label="Henkilö Lisää"></button><button aria-label="Edellinen kuukausi"></button><button aria-label="Avaa kalenteri"></button><button aria-label="Seuraava kuukausi"></button>Henkilö</div><div class="css-12kpgdm"><h3>Viikko 1 (2027)</h3><h4>'+day+'</h4>'+other+'</div></div></main>';
test("Wilderness sauna fee calendar normalization permits date rotation only, not a closure or availability notice",()=>{
  const a=normalizeWildernessCalendar(html()),b=normalizeWildernessCalendar(html("helmikuu","ti 2.2."));
  assert.equal(saunaDocument(a).digest,saunaDocument(b).digest);
  for(const changed of [html("tammikuu","ma 4.1.","<p>Sauna suljettu</p>"),html("tammikuu","Ei vapaita paikkoja"),html().replace("Avaa kalenteri","Kohde suljettu"),html().replace("css-12kpgdm","different")])
    assert.throws(()=>normalizeWildernessCalendar(changed));
});
test("Both wilderness saunas are always accessible but only facility access (not heated staffed sauna or swimming)",()=>{
  const sourceProof=saunaDocument(normalizeWildernessCalendar(html())).digest;
  for(const spec of wildernessSaunaSpecs){
    const r=wildernessSaunaPool(spec,sourceProof),source={url:r.url,checkedAt:"2026-12-31T10:00:00Z"};
    const p=r.parse(html(),source,r.id);
    assert.deepEqual(p.hours[0].week,Array.from({length:7},()=>[{start:0,end:1440}]));
    assert.equal(p.hours[0].facilityOnly,true);
    assert.deepEqual(p.exceptions,[]);
    assert.throws(()=>r.parse(html().replace("Sauna on aina avoinna.","Sauna suljettu."),source,r.id));
  }
});
