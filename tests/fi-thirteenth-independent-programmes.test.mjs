import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {adultEducationSwimReviews} from "../scripts/fi-adult-education-swim-reviewed.mjs";
import {adultEducationCourseArticle,adultEducationCourseUrl,fetchAdultEducationCourse} from "../scripts/fi-adult-education-swim.mjs";
import {swimOrganiserCollector,swimOrganiserPages} from "../scripts/swim-organisers.mjs";

test("exact seed and collected identity for migrated Finnish pool programmes",async()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
  const ids=["fi-taivalkosken-uimahalli","fi-ilmajoen-uimahalli","fi-lapland-hotels-saagan-kylpyla"];
  const reviews=adultEducationSwimReviews.filter(r=>ids.includes(r.sectionId));
  const checkedAt="2027-01-01T04:50:00Z";
  const {refreshNordicSwimOrganisers}=swimOrganiserCollector(reviews);
  for(const r of reviews){
    const f=structuredClone(seed.facilities.find(f=>f.id===r.facilityId)),s=f.sections.find(s=>s.id===r.sectionId);
    assert(swimOrganiserPages(f,s,"2027-01-01").some(p=>p.url===r.url));
    assert(!swimOrganiserPages({...f,operator:"Unrelated operator"},s,"2027-01-01").some(p=>p.url===r.url));
    assert(!swimOrganiserPages(f,{...s,website:"https://another.example/"}, "2027-01-01").some(p=>p.url===r.url));
    assert(!swimOrganiserPages(f,{...s,address:"Another street"}, "2027-01-01").some(p=>p.url===r.url));
    const reviewedSeed={market:"fi",facilities:[structuredClone(f)]};
    f.operator=r.destination[1];s.website=r.website;
    const candidate={market:"fi",facilities:[f]};
    const before=structuredClone(s);
    const opt={candidate,reviewedSeed,checkedAt,ordinaryDownload:false,sharedDownload:()=>assert.fail("Not due"),report:assert.fail,canStartSource:()=>false};
    assert(await refreshNordicSwimOrganisers(opt));
    assert.equal(s.amenities[r.key].available,true);
    assert.equal(s.amenities[r.key].source.url,r.url);
    assert.equal(s.amenities[r.key].source.checkedAt,r.checkedAt);
    assert.equal(s.amenities[r.key].validTo,r.validTo);
    assert.equal(s.amenities[r.key].guidance,r.guidance);
    assert.deepEqual({...s,amenities:before.amenities},before);
    await refreshNordicSwimOrganisers({...opt,checkedAt:"2027-04-23T12:00:00Z"});
    assert.deepEqual(s.amenities[r.key],{available:null});
  }
});

test("Saaga public spring programme accepts only exact JSON ID, date, place and schedule",async()=>{
  const id="kolari.opistopalvelut.fi-3458",url=adultEducationCourseUrl(id), endpoint=url.replace("/fi/course/","/v1/fi/courses/");
  const body={id,tenant:"kolari.opistopalvelut.fi",name:"Allasjumppa, Saaga",code:"course",statuses:["NOT_YET_STARTED"],
    begins:"2027-01-12",ends:"2027-04-20",location:{name:"Ylläsjärvi, Saaga",address:"IsoYlläksentie 42",city:"Ylläsjärvi",postalcode:"95980"},
    periods:[{name:"Kevätlukukausi",begins:"2027-01-12",ends:"2027-04-20"}],days:[{weekday:2,begins:"18:30",ends:"19:30"}],
    description:"<p>Ohjattu allasjumppa. Ei viikoilla 8–10.</p>",additionalinfo:null,notifications:[],prices:[],teacher:"Excluded",participantcount:2};
  const article=adultEducationCourseArticle(JSON.stringify(body),url);
  assert(!article.text.includes("Excluded"));
  assert(article.text.includes("IsoYlläksentie 42 Ylläsjärvi 95980"));
  assert.throws(()=>adultEducationCourseArticle(JSON.stringify({...body,statuses:["CANCELLED"]}),url));
  assert.notEqual(adultEducationCourseArticle(JSON.stringify({...body,location:{...body.location,address:"Another place"}}),url).digest,article.digest);
  let count=0;
  assert.deepEqual(await fetchAdultEducationCourse(url,async(u,o)=>{
    count++;assert.equal(u,endpoint);assert.equal(o.redirect,"error");return Object.defineProperty(new Response(JSON.stringify(body),{headers:{"content-type":"application/json"}}),"url",{value:u});
  }),article);assert.equal(count,1);
});
