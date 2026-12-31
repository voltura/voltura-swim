import test from "node:test";
import assert from "node:assert/strict";
import {spaAdditions} from "../scripts/fi-spa-additions.mjs";
import {finnishYearEndEditions,finnishYearEndPool} from "../scripts/finnish-year-end-hours.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
const checkedAt="2026-12-31T15:15:00Z";
const spa=id=>spaAdditions.find(x=>x.id===id);
const source=p=>({url:p.url,checkedAt});
const html=(p,body)=>`<title>${p.title}</title><link rel="canonical" href="${p.url}"><main>${body}</main>`;
const parse=(p,body)=>p.parse(html(p,body),source(p),p.id);

test("Saaga public-ticket format can use semantic whitespace rather than a removed list separator",()=>{
  const p=spa("fi-lapland-hotels-saagan-kylpyla");
  const body="Kylpylän aukioloajat 25.11.2026-30.4.2027 Avoinna päivittäin 13-21 Altaasta poistuminen viimeistään 20.30 Kertaliput (sis. pääsyn kuntosalille ajanvarauksella) 18 €/aikuinen";
  const r=parse(p,body);
  assert.deepEqual(r.hours[0].week[0],[{start:780,end:1230}]);
  assert.ok(r.exceptions.every(e=>e.unconfirmed));
  assert.throws(()=>parse(p,body.replace("20.30","21.30")));
  assert.throws(()=>parse(p,body+" Kylpylä suljettu."));
});

test("Ametisti restores the reviewed expired entry-only programme from two published day-visitor bands",()=>{
  const p=spa("fi-ametistikylpyla"), oldSource={url:p.url,checkedAt:"2026-12-07T17:43:22.149Z"};
  const s={id:p.id,name:"Ametistikylpylä",website:p.url,environment:"indoor",address:"Luostontie 1, 99555 Luosto",
    location:[67.1573276638508,26.9148106027163],sources:{facts:{url:"https://api.lipas.fi/v1/sports-places/508109"},hours:oldSource},
    hours:[{label:"Kylpylän aukiolo",kind:"entry",week:Array.from({length:7},()=>[{start:600,end:1260}]),validFrom:"2026-12-07",validTo:"2026-12-22",source:oldSource,notes:[]}],exceptions:[],holidays:[]};
  const f={id:p.id,name:s.name,operator:"",municipalityCode:"758",sections:[s]};
  const body="Kylpylän aukioloajat ja hinnasto Kylpylä avoinna päivittäin klo 10-21. Ametistikylpyläkäynnin hinnat klo 15-21: Aikuiset 18 € Lapset 4-12 v. 11 € Perhelippu 48 € Happy hour-hinta klo 10-15: Aikuiset 15 € Lapset 4-12 v. 9 € Perhelippu 41 €";
  const r=parse(p,body);
  assert.equal(p.matches(f,s),true);
  assert.equal(p.ownsPrevious(s,r,new Date(checkedAt)),true);
  const other={...s,address:"Other address"};
  assert.equal(p.matches({...f,sections:[other]},other),false);
  const closed={...s,closure:{from:"2026-12-31"}};
  assert.equal(p.matches({...f,sections:[closed]},closed),false);
  const newer={...s,sources:{...s.sources,hours:{...oldSource,checkedAt:"2026-12-31T14:00:00Z"}}};
  assert.equal(p.matches({...f,sections:[newer]},newer),false);
  assert.deepEqual(r.hours[0].week[0],[{start:600,end:1260}]);
  assert.equal(r.hours[0].kind,"swim");
  assert.equal(r.hours[0].validFrom,"2026-12-31");
  assert.ok(r.exceptions.every(e=>e.unconfirmed));
  assert.throws(()=>parse(p,body.replace("Happy hour-hinta klo 10-15: Aikuiset 15 €","Hotellivieraat klo 10-15")));
  assert.throws(()=>parse(p,body+" Kylpylä suljettu."));
});

for(const [id,title,range,holiday,expected] of [
  ["fi-nokian-kylpylahotelli-eden","Scandic Eden Nokia Kylpylä | Scandic Hotels","la 26.12.–ke 6.1. 8.00–21.30 8.00–21.30","2027-01-06",[{start:480,end:1260}]],
  ["fi-scandic-aulangon-kylpyla","Kylpylä Scandic Aulanko | Scandic Hotels","22.12.–2.1. 8–21 10–21 3.1. 8–20 10–20","2027-01-03",[{start:600,end:1200}]],
])test(`${id}: elapsed holiday table edition is isolated from other document changes`,()=>{
  const spec=finnishYearEndEditions.find(x=>x.id===id);
  assert.match(spec.alternate,/^[0-9a-f]{64}$/u);
  assert.notEqual(spec.alternate,spec.proof);
  const h=html({title,url:spec.url},range);
  const route=finnishYearEndPool({...spec,alternate:winterDocument(h).digest});
  const r=route.parse(h,source(spec),id);
  assert.deepEqual(r.exceptions.find(e=>e.from===holiday&&e.kind==="swim").intervals,expected);
  assert.throws(()=>route.parse(h.replace("</main>","<p>New closure</p></main>"),source(spec),id));
});

test("Vierumäki accepts only its exact post-event edition after the local event ending",()=>{
  const id="fi-vierumaen-uimahalli",spec=finnishYearEndEditions.find(x=>x.id===id);
  const old=html({title:"Uimahalli & kylpylä - Vierumäki",url:spec.url},"Regular reviewed hours and evening event");
  const next=html({title:"Uimahalli & kylpylä - Vierumäki",url:spec.url},"Regular reviewed hours");
  const route=finnishYearEndPool({...spec,proof:winterDocument(old).digest,alternate:winterDocument(next).digest});
  const pre={url:spec.url,checkedAt:"2026-12-31T18:59:59Z"},post={url:spec.url,checkedAt:"2026-12-31T19:00:00Z"};
  const previous=route.parse(old,pre,id);
  assert.throws(()=>route.parse(next,pre,id),/need review/);
  const renewed=route.parse(next,post,id);
  assert.deepEqual(renewed.exceptions,previous.exceptions);
  assert.deepEqual(renewed.hours.map(h=>h.week),previous.hours.map(h=>h.week));
  assert.equal(renewed.hours[0].notes.length,2);
  assert.match(previous.hours[0].notes.at(-1),/Tunnelmauinti/);
  assert.ok(!renewed.hours[0].notes.some(note=>note.includes("Tunnelmauinti")));
  const incumbent={hours:previous.hours.map(h=>({...h,source:post})),exceptions:previous.exceptions,holidays:[],sources:{hours:post}};
  assert.equal(route.ownsPrevious(incumbent,structuredClone(renewed),new Date(post.checkedAt)),true);
  const changed=structuredClone(incumbent);changed.hours[0].week[0][0].end=1201;
  assert.equal(route.ownsPrevious(changed,structuredClone(renewed),new Date(post.checkedAt)),false);
  assert.throws(()=>route.parse(next.replace("</main>","<p>New closure</p></main>"),post,id),/need review/);
});
