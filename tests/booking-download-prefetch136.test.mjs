import test from "node:test";
import assert from "node:assert/strict";
import {activeBookingPrefetchUrls, nextSourceDownloadIndex} from "../scripts/booking-download-prefetch.mjs";
import {bookVisitHost} from "../scripts/source-response.mjs";
import admission from "../data/admission-sources.json" with {type:"json"};
import catalog from "../public/data/catalog.v1.json" with {type:"json"};

test("only previously published active plain booking formats prefetch once",()=>{
  const base="https://boka.astadvingard.se/a";
  const rule={format:"bookVisit",url:base};
  const known=new Map([["a",{}]]);
  const rules={a:[rule,{...rule,url:base+"#fragment"},{...rule,format:"bookVisitLink",url:base+"/link"},
    {...rule,url:base+"/future",validFrom:"2027-02-01"},{...rule,url:base+"/past",validTo:"2026-12-31"},
    {...rule,url:base+"/advertised",advertisedAt:"https://example.test/"},{...rule,url:base+"/calendar",calendarYear:true},
    {...rule,format:"hjortvikenSession2027",url:base+"/other"},
    {...rule,url:"bad URL"},{...rule,url:"https://example.test/"},{...rule,url:"http://boka.astadvingard.se/"}],
    missing:[{...rule,url:base+"/missing"}]};
  assert.deepEqual(activeBookingPrefetchUrls(known,rules,"2027-01-02"),[base,base+"/link"]);
  const current=new Map(catalog.facilities.flatMap(f=>f.sections.map(s=>[s.id,s])));
  const actual=activeBookingPrefetchUrls(current,admission,"2027-01-02");
  assert.ok(actual.length>0&&actual.length<=20);
  assert.equal(actual.length,new Set(actual).size);
});

test("normal source work wins; booking prefetch only uses the same idle paced source slot",()=>{
  const early={host:bookVisitHost,background:true};
  const pending=[early,{host:"operator.example"},{host:bookVisitHost}];
  const hosts=new Map();
  assert.equal(nextSourceDownloadIndex(pending,hosts),1);
  hosts.set("operator.example",5);
  assert.equal(nextSourceDownloadIndex(pending,hosts),2);
  assert.equal(nextSourceDownloadIndex([early,pending[1]],hosts),0);
  hosts.set(bookVisitHost,1);
  assert.equal(nextSourceDownloadIndex(pending,hosts),-1);
  hosts.set(bookVisitHost,0);
  // Promotion of the original shared pending job after a real cache hit.
  early.background=false;
  assert.equal(nextSourceDownloadIndex(pending,hosts),0);
});
