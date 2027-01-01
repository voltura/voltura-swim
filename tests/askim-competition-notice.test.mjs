import { test } from "node:test";
import assert from "node:assert/strict";
import { sectionAmenity } from "../src/model.ts";
import { collectAskimCompetitionNotice, askimCompetitionNoticeRoute, askimCompetitionUrl } from "../scripts/askim-competition-notice.mjs";

const article = '<title>Fredag den 15 januari är Askims gym- och simhall stängt - Askims simhall - Göteborgs Stad</title>' +
  '<link rel="canonical" href="https://goteborg.se/wps/portal?uri=gbglnk%3a202611611941092">' +
  '<main><p>Publicerad 21 december 2026</p><h1>Fredag den 15 januari är Askims gym- och simhall stängt</h1>' +
  '<p>Anläggningen är uthyrd för tävling. Välkommen till oss en annan dag.</p></main>';
const day="2027-01-15", stamp="2027-01-01T06:55:00.000Z", tomorrow="2027-01-02T06:55:00.000Z";
const unrelated={url:"https://goteborg.se/askimssimhall",from:"2027-01-01",to:"2027-01-03",text:"Annan information"};
const base=()=>({id:"askims-simhall",name:"Askims simhall",operator:"Göteborgs Stad",municipalityCode:"1480",
  sections:[{id:"askims-simhall",name:"Askims simhall",website:"https://goteborg.se/askimssimhall",address:"Gärdesvägen 5",environment:"indoor",
    hours:[{label:"25-metersbassängen",kind:"swim",week:[[],[],[{start:540,end:1200}],[],[{start:420,end:1200}],[{start:600,end:900}],[]] }],
    exceptions:["25-metersbassängen","Undervisningsbassängen","Reception"].map(label=>({label,from:day,to:day,intervals:[]})),
    notices:[unrelated],holidays:[{date:"2027-01-06",label:"Trettondagen"}],amenities:{gym:{available:true}},
    sources:{facts:{url:"https://goteborg.se/askimssimhall",checkedAt:stamp}}}]});
const trySource=async (_,read)=>{try{return await read()}catch{return undefined}};
const run=(f,old,today="2027-01-01",date=stamp,html=article)=>collectAskimCompetitionNotice(f,old,date,today,async u=>{
  assert.equal(u,askimCompetitionUrl);if(html===null)throw Error("Temporary fetch failure");return html;
},trySource);

test("Askim's exact dated competition adds only scoped gym closure; recurring and holiday hours untouched",async()=>{
  const f=base(), original=structuredClone(f), s=(await run(f)).sections[0];
  assert.deepEqual(f,original);
  for(const field of ["hours","exceptions","holidays","amenities"])assert.deepEqual(s[field],original.sections[0][field]);
  assert.deepEqual(s.notices[0],unrelated);
  assert.deepEqual(s.notices[1],{url:askimCompetitionUrl,from:day,to:day,text:"Fredag 15 januari är gymmet och simhallen stängda för allmänheten eftersom anläggningen är uthyrd för tävling.",unavailableAmenities:["gym"]});
  assert.deepEqual(s.sources.askimCompetitionNotice,{url:askimCompetitionUrl,checkedAt:stamp});
  assert.deepEqual(sectionAmenity(s,"gym",day),{available:false});
  assert.deepEqual(sectionAmenity(s,"gym","2027-01-14"),{available:true});
  assert.equal(askimCompetitionNoticeRoute(f,f.sections[0],"2027-01-15"),askimCompetitionUrl);
  assert.equal(askimCompetitionNoticeRoute(f,f.sections[0],"2027-01-16"),undefined);
  assert.deepEqual(await run(base(),undefined,"2027-01-01",stamp,article.replace("Askims gym- och simhall","Lundbys gym- och simhall")),base());
});

test("Askim retains only the exact prior proof on transport failure, removes contradicted or expired closures",async()=>{
  const old=(await run(base())).sections[0];
  const offline=(await run(base(),old,"2027-01-02",tomorrow,null)).sections[0];
  assert.deepEqual(offline.notices,old.notices);
  assert.equal(offline.sources.askimCompetitionNotice.checkedAt,stamp);
  const changed=article.replace("Anläggningen är uthyrd för tävling. Välkommen till oss en annan dag.","Tävlingen är inställd; gymmet är öppet.");
  assert.deepEqual(await run(base(),old,"2027-01-02",tomorrow,changed),base());
  const withdrawn=changed.replaceAll("Fredag den 15 januari är Askims gym- och simhall stängt","Tävlingen är inställd den 15 januari");
  assert.deepEqual(await run(base(),old,"2027-01-02",tomorrow,withdrawn),base());
  const f=base();f.sections[0].exceptions.pop();
  assert.deepEqual(await run(f,old),f);
  const existing=await run(base());
  assert.deepEqual(await run(existing,old,"2027-01-16","2027-01-16T06:55:00Z"),base());
  const moved=base();moved.sections[0].address="Annan gata";
  assert.deepEqual(await run(moved,old),moved);
});
