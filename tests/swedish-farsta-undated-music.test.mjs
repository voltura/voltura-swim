import test from "node:test";
import assert from "node:assert/strict";
import {indoorStatus,indoorNotices,applyIndoorStatus} from "../scripts/stockholm.mjs";
const text="15 oktober pågrund av tekniskt problem så har vi ingen lugn musik mellan 20-21 tills vidare.";
const farsta={id:"farsta-simhall",name:"Farsta simhall"};
const source=new Map([["farstasimhall",[text]]]);
test("current Farsta music interruption has no inferred year or closure",()=>{
  const notices=indoorNotices(source,farsta,2027);
  assert.deepEqual(notices,[{text,url:indoorStatus,ongoing:true}]);
  const s={id:farsta.id,sources:{},notices:[],exceptions:[]};
  applyIndoorStatus(s,notices,"2027-01-01T09:00:00Z");
  assert.deepEqual(s.notices,notices);
  assert.equal(s.closure,undefined);
  assert.deepEqual(s.exceptions,[]);
  assert.equal(indoorNotices(source,{...farsta,id:"other"},2027)[0].from,"2027-10-15");
  const explicit=new Map([["farstasimhall",[text.replace("oktober ","oktober 2026 ")]]]);
  assert.equal(indoorNotices(explicit,farsta,2027)[0].from,"2026-10-15");
});
test("last-good Farsta notice retains old checked date but removes unsupported year",()=>{
  const checkedAt="2027-01-01T08:38:00Z",s={id:farsta.id,sources:{},notices:[],exceptions:[]};
  const prior={sources:{status:{url:indoorStatus,checkedAt}},notices:[{text,url:indoorStatus,ongoing:true,from:"2027-10-15"}]};
  applyIndoorStatus(s,undefined,"2027-01-01T09:00:00Z",prior);
  assert.deepEqual(s.notices,[{text,url:indoorStatus,ongoing:true}]);
  assert.equal(s.sources.status.checkedAt,checkedAt);
  assert.equal(s.closure,undefined);
});
