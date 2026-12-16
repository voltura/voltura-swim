import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";

registerHooks({resolve(s,c,n){try{return n(s,c);}catch(e){if(s.startsWith(".")&&!/\.[a-z]+$/iu.test(s))return n(s+".ts",c);throw e;}}});
const {collectHogevallHolidayDiving,parseHogevallHolidayDiving,parseHogevallHolidayFamily}=await import("../scripts/hogevall-holiday-diving.mjs");
const rules=["21–23 december","24 december (julafton)","25 december (juldagen)","26–30 december",
  "31 december (nyårsafton)","1 januari 2027 (nyårsdagen)","2–6 januari 2027","9–10 januari 2027"];
const fixture='<link rel="canonical" href="/hogevall/oppettider-priser-och-kontakt/oppettider-pa-hogevall">'
  +'<h1 id="h-OppettiderpaHogevall">Öppettider på Högevall</h1>'
  +'<h3 id="h-Oppettiderforhopptornet">Hopptorn</h3><p>Hopptornet finns vid tävlingsbassängen. Hopptornet och bassängen är öppen för allmänheten på tiderna nedan.</p>'
  +'<h2 id="h-Oppettiderjulochnyar2026">Öppettider jul och nyår 2026 (21 dec – 10 jan)</h2>'
  +'<h3 id="h-Hopptornet">Hopptornet</h3><table><tbody>'
  +rules.map(d=>`<tr><td>${d}</td><td><p>11.00–11.40</p><p>12.30–14.00</p></td></tr>`).join("")
  +'</tbody></table>';
const safe=async(_url,fn)=>{try{return await fn();}catch{return undefined;}};

test("Högevall publishes 19 exact public diving dates, no invented Jan 7–8",()=>{
  const rows=parseHogevallHolidayDiving(fixture,"2026-12-13");
  assert.equal(rows.length,19);
  assert.equal(rows[0].from,"2026-12-21");
  assert.equal(rows.at(-1).to,"2027-01-10");
  assert(!rows.some(n=>["2027-01-07","2027-01-08"].includes(n.from)));
  assert.throws(()=>parseHogevallHolidayDiving(fixture.replace("2–6 januari 2027","2–8 januari 2027"),"2026-12-13"),/date/u);
  assert.throws(()=>parseHogevallHolidayDiving(fixture.replace("öppen för allmänheten","endast för föreningar"),"2026-12-13"),/edition/u);
});

test("Högevall keeps active official notice on outage without touching ordinary hours",async()=>{
  const section={id:"hogevall",hours:[],notices:[]};
  await collectHogevallHolidayDiving(section,undefined,"2026-12-13",async()=>fixture,safe);
  const before=structuredClone(section);
  await collectHogevallHolidayDiving(section,section,"2026-12-13",async()=>{throw Error("offline");},safe);
  assert.deepEqual(section,before);
  await collectHogevallHolidayDiving(section,section,"2027-01-11",async()=>{throw Error("offline");},safe);
  assert.deepEqual(section.notices,[]);
  assert.deepEqual(section.hours,[]);
});

test("Högevall keeps the two holiday programmes separate and downloads their shared source once",async()=>{
  const family=["21–22 december","23 december","24 december (julafton)","25 december (juldagen)","26–27 december",
    "28–29 december","30 december","31 december (nyårsafton)","1 januari 2027 (nyårsdagen)","2–3 januari 2027",
    "4–5 januari 2027","6 januari 2027","7 januari 2027","8 januari 2027","9–10 januari 2027"];
  const html=fixture.replace('id="h-Oppettiderjulochnyar2026"','id="h-Oppettiderjulochnyar202621dec10jan"')
    +'<h3 id="h-Familjetiderikombibassangen">Familjetider i kombibassängen</h3><p>Djup 75-80 cm</p><table><tbody>'
    +family.map(d=>`<tr><td>${d}</td><td><p>&nbsp;</p>8.30–12.00<p>&nbsp;</p></td></tr>`).join("")
    +'</tbody></table><h3>Extrasim kombibassängen</h3><table><tbody><tr><td>6.30–8.00 (halvårskort)</td></tr></tbody></table>';
  const familyNotices=parseHogevallHolidayFamily(html,"2026-12-16");
  assert.equal(familyNotices.length,21);
  assert.equal(familyNotices.find(n=>n.from==="2026-12-24").text,"Familjetid i kombibassängen kl. 08.30–12.00 (75–80 cm djup).");
  assert.throws(()=>parseHogevallHolidayFamily(html.replace("26–27 december","26–28 december"),"2026-12-16"),/duplicate/u);
  const section={id:"hogevall",hours:[],notices:[]};
  let fetches=0;
  await collectHogevallHolidayDiving(section,undefined,"2026-12-16",async()=>{fetches++;return html;},safe);
  assert.equal(fetches,1);
  assert.equal(section.notices.length,40);
  assert.deepEqual(section.hours,[]);
  const old=structuredClone(section);
  await collectHogevallHolidayDiving(section,old,"2026-12-16",async()=>html.replace("Djup 75-80 cm","Djup okänt"),safe);
  assert.deepEqual(section.notices,old.notices);
});
