import test from "node:test";
import assert from "node:assert/strict";
import {ouluPoolUrl,ouluDirectoryUrl,parseOuluPool} from "../scripts/finnish-icelandic-pool-hours.mjs";
import {saunaHours,saunaDocument} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {hoursFor} from "../src/availability.ts";
const now="2026-12-31T13:40:00Z";
const id="fi-haukiputaan-uimahalli-vesi-jatuli",u=ouluPoolUrl(id),du=ouluDirectoryUrl(id);
function main(){const week=["ma","ti","ke","to","pe","la","su"].map((day,i)=>'<tr><td>'+day+'</td><td>klo '+(i<4?"6.15 - 21.00":i===4?"7.00 - 21.00":"9.00 - 17.00")+'</td><td>'+({2:"6.1.27 9.00-17.00",3:"31.12. 6.15-15.00",4:"1.1.2027 Suljettu"}[i]??"")+'</td></tr>').join("");
  return '<html><head><link rel="canonical" href="'+u+'"></head><main><h1>Uimahalli Vesi-Jatuli</h1><h3>Aukioloajat:</h3><table>'+week+'</table><p>to 31.12.2026 avoinna klo 6.15 - 15.00<br>pe 1.1.2027 suljettu</p><p>Palvelupiste suljetaan ja sisäänpääsy päättyy tuntia ennen hallin sulkeutumista. Uinti- ja kuntoiluaika päättyy 30 minuuttia ennen hallin sulkemista.</p></main></html>';}
function directory(){return '<html><head><link rel="canonical" href="'+du+'"></head><h1>Uimahalli Vesi-Jatuli</h1><div class="service-hours-item"><div>maanantai-torstai 6.15–21.00</div><div>perjantai 7.00–21.00</div><div>lauantai-sunnuntai 9.00–17.00</div></div><div class="service-hours-item"><h4 class="service-hours-item-title">31.12.2026 uudenvuoden aatto</h4><div>6.15–15.00</div></div><div class="service-hours-item"><h4 class="service-hours-item-title">1.1.2027 uudenvuodenpäivä</h4><div>Suljettu</div></div><div class="service-hours-item"><h4 class="service-hours-item-title">6.1.2027 loppiainen</h4><div>9.00–17.00</div></div></html>';}
test("Vesi-Jatuli abbreviated 2027 Epiphany date requires exact independent full-year corroboration",()=>{
  const h=main(),d=directory(),source={url:u,checkedAt:now},p=parseOuluPool(h,source,d);
  assert.deepEqual(p.exceptions.find(e=>e.from==="2027-01-06"&&e.kind==="swim").intervals,[{start:540,end:990}]);
  assert.deepEqual(p.exceptions.find(e=>e.from==="2027-01-06"&&e.kind==="entry").intervals,[{start:540,end:960}]);
  assert.throws(()=>parseOuluPool(h.replace("6.1.27","6.1.28"),source,d));
  assert.throws(()=>parseOuluPool(h,source,d.replace("6.1.2027 loppiainen","6.1.2026 loppiainen")));
  assert.throws(()=>parseOuluPool(h,source,d.replace("<div>9.00–17.00</div></div></html>","<div>10.00–17.00</div></div></html>")));
});
test("Palainen sauna closure does not imply the publicly accessible beach is closed",()=>{
  const r=saunaReviews.find(r=>r.id==="fi-palaisten-sauna-marttila"),html="<title>Public sauna and beach</title><article>Reviewed water and sauna</article>";
  const p=saunaHours({...r,proof:saunaDocument(html).digest}).parse(html,{url:r.url,checkedAt:now},r.id);
  const s={...p,holidays:[]},[sauna,water]=s.hours;
  assert.equal(sauna.facilityOnly,undefined);
  assert.deepEqual(hoursFor(s,sauna,"2027-01-01","fi"),[]);
  assert.equal(hoursFor(s,water,"2027-01-01","fi"),null);
  assert.match(water.notes[0],/kellonaikaa ei ole julkaistu/);
});
