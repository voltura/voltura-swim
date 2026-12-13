import assert from "node:assert/strict";
import test from "node:test";
import { hogdalenDivingUrl, parseHogdalenDiving, refreshHogdalenDiving } from "../scripts/stockholm-hogdalen-diving.mjs";

const html = '<link rel="canonical" href="' + hogdalenDivingUrl + '"><main><div class="article-body">' +
  '<h1 class="event-heading">Hopptornet är öppet</h1>' +
  '<p>Datum: <time datetime="2026-12-19">19</time>–<time datetime="2026-12-20">20</time> december</p>' +
  '<p>Tid: <time datetime="12.00">12.00</time>–<time datetime="15.00">15.00</time></p>' +
  '<p>Plats: Högdalens sim- och idrottshall, Rangstaplan 2</p><p>Drop in.</p>' +
  '<p>Badentré betalas från 4 år.</p><p>För att få använda hopptornet ska du ha fyllt 12 år och vara simkunnig.</p>' +
  '<p>Hopptornet är öppet lördagar och söndagar, klockan 12.00–15.00 även dessa datum:</p>' +
  '<ul><li>26 december</li><li>27 december</li><li>2 januari</li><li>3 januari.</li></ul></div></main>';
const today="2026-12-13";
const safe=async(u,fn)=>{try{return await fn();}catch{return undefined;}};
test("Högdalen publishes only the six named diving-tower sessions",async()=>{
  const existing={text:"Ordinary pool notice",url:"https://motionera.stockholm/"};
  const section={id:"hogdalens-simhall",hours:[{label:"Ordinary swim"}],notices:[existing]};
  const hours=structuredClone(section.hours);
  const event=parseHogdalenDiving(html,today);
  assert.deepEqual(event.map(n=>n.from),["2026-12-19","2026-12-20","2026-12-26","2026-12-27","2027-01-02","2027-01-03"]);
  assert.throws(()=>parseHogdalenDiving(html.replace("Rangstaplan 2","Wrong place"),today),/Unverified/u);
  await refreshHogdalenDiving(section,undefined,async()=>html,safe,today);
  assert.deepEqual(section.notices,[existing,...event]);assert.deepEqual(section.hours,hours);
  await refreshHogdalenDiving(section,section,async()=>{throw Error("offline");},safe,"2026-12-21");
  assert.deepEqual(section.notices,[existing,...event.slice(2)]);
  await refreshHogdalenDiving(section,section,async()=>{throw Error("offline");},safe,"2027-01-04");
  assert.deepEqual(section.notices,[existing]);
});
