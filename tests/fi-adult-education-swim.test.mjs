import test from "node:test";
import assert from "node:assert/strict";
import {adultEducationCourseArticle,adultEducationCourseUrl,fetchAdultEducationCourse,isAdultEducationCourse} from "../scripts/fi-adult-education-swim.mjs";
import {adultEducationSwimReviews} from "../scripts/fi-adult-education-swim-reviewed.mjs";
import {swimOrganiserCollector,swimOrganiserPages} from "../scripts/swim-organisers.mjs";

const id="sataopisto.opistopalvelut.fi-13425",url=adultEducationCourseUrl(id), endpoint=url.replace("/fi/course/","/v1/fi/courses/");
const body={id,tenant:"sataopisto.opistopalvelut.fi",name:"Vauvauinti",code:"course",statuses:["NOT_YET_STARTED"],
  begins:"2027-01-16",ends:"2027-03-13",location:{name:"Harjavallan liikunta- ja uimahalli",address:"Yhdyskatu 2",city:"Harjavalta",postalcode:"29200"},
  periods:[{name:"Kevätlukukausi",begins:"2027-01-16",ends:"2027-03-13"}],days:[{weekday:6,begins:"09:00",ends:"09:30"}],
  description:"<p>Vauvauinti ohjattu</p>",additionalinfo:null,notifications:[],prices:[],participantcount:1,teacher:"Private field"};
const article = value=>adultEducationCourseArticle(JSON.stringify(value),url);

test("only exact approved course endpoint and public live course identity is accepted",()=>{
  assert(isAdultEducationCourse(url));
  assert(!isAdultEducationCourse(url+"?other=1"));
  assert(!isAdultEducationCourse(url.replace(id,"other")));
  const initial=article(body);
  assert(initial.text.includes("Yhdyskatu 2 Harjavalta 29200"));
  assert(!initial.text.includes("Private field"));
  assert.deepEqual(article({...body,participantcount:200,teacher:"Other ignored field",registrationopen:false,statuses:["IN_PROGRESS"]}),initial);
  for(const change of [{id:"other"},{tenant:"other"},{statuses:["CANCELLED"]},{statuses:[]},{name:null},{periods:[]},{days:[]},
    {days:[{weekday:0,begins:"09:00",ends:"09:30"}]},{location:{...body.location,address:null}},
    {description:"<p hidden>Vauvauinti</p>"},{ends:"2027-01-01"}])assert.throws(()=>article({...body,...change}));
  for(const change of [{location:{...body.location,address:"Wrong street"}},{ends:"2027-04-01"},
    {days:[{weekday:6,begins:"10:00",ends:"10:30"}]},{notifications:[{label:"Update",text:"Changed"}]},{description:"New course description"}])
    assert.notEqual(article({...body,...change}).digest,initial.digest);
});

test("public JSON has exact final URL and bounded response, never stored as raw HTML",async()=>{
  const response=(payload=JSON.stringify(body),type="application/json",address=endpoint,status=200,headers={})=>
    Object.defineProperty(new Response(payload,{status,headers:{"content-type":type,...headers}}),"url",{value:address});
  let requests=0;
  assert.deepEqual(await fetchAdultEducationCourse(url,async(u,o)=>{requests++;assert.equal(u,endpoint);assert.equal(o.redirect,"error");return response();}),article(body));
  assert.equal(requests,1);
  for(const candidate of [()=>response("oops","text/html"),()=>response(JSON.stringify(body),"application/json-p"),()=>response(JSON.stringify(body),"application/json",url),
    ()=>response(JSON.stringify(body),"application/json",endpoint,206),()=>response(JSON.stringify(body),"application/json",endpoint,200,{"content-length":"65537"}),
    ()=>response(" ".repeat(65537)),()=>response(JSON.stringify({...body,statuses:["CANCELLED"]}))])
    await assert.rejects(fetchAdultEducationCourse(url, candidate));
  await assert.rejects(fetchAdultEducationCourse(url+"?unknown",()=>assert.fail("Unexpected fetch")));
});

test("adult education registration is scoped to exact section and weekly verification",async()=>{
  const reviewed=adultEducationSwimReviews[0], [name,operator,municipalityCode,pool,address,environment,reservationOnly]=reviewed.destination;
  const section={id:reviewed.sectionId,website:reviewed.website,name:pool,address,environment,reservationOnly,amenities:{}};
  const facility={id:reviewed.facilityId,name,operator,municipalityCode,sections:[section]};
  assert(swimOrganiserPages(facility,section,"2027-01-01").some(p=>p.url===url));
  assert(!swimOrganiserPages(facility,{...section,address:"Wrong"},"2027-01-01").some(p=>p.url===url));
  const synthetic={...reviewed,checkedAt:"2026-12-30T06:00:00.000Z",validTo:"2027-03-13",digest:article(body).digest,proof:"Vauvauinti ohjattu"};
  const candidate={market:"fi",facilities:[facility]},reviewedSeed=structuredClone(candidate),{refreshNordicSwimOrganisers}=swimOrganiserCollector([synthetic]);
  const due="2026-12-31T00:08:00.000Z";
  const args={candidate,reviewedSeed,checkedAt:due,ordinaryDownload:true,sharedDownload:()=>assert.fail("Raw JSON cache"),report:assert.fail,canStartSource:()=>true};
  await refreshNordicSwimOrganisers({...args,fetchImpl:async requested=>{
    assert.equal(requested,endpoint);return Object.defineProperty(new Response(JSON.stringify(body),{headers:{"content-type":"application/json"}}),"url",{value:endpoint});
  }});
  assert.equal(section.amenities.babysim.source.checkedAt,due);
  const old=structuredClone(section.amenities.babysim),reports=[];
  await refreshNordicSwimOrganisers({...args,checkedAt:"2027-01-07T00:08:00.000Z",report:m=>reports.push(m),fetchImpl:async requested=>
    Object.defineProperty(new Response(JSON.stringify({...body,statuses:["CANCELLED"]}),{headers:{"content-type":"application/json"}}),"url",{value:requested})});
  assert.deepEqual(section.amenities.babysim,old);
  assert.equal(reports.length,1);
  await refreshNordicSwimOrganisers({...args,checkedAt:"2027-03-14T08:00:00.000Z",fetchImpl:()=>assert.fail("Expired fetch")});
  assert.deepEqual(section.amenities.babysim,{available:null});
});

test("municipal Linnunrata exact course labels accept combined venue/street but not another pool",async()=>{
  const municipalId="tampere.kuntapalvelut.fi-12915", page=adultEducationCourseUrl(municipalId);
  assert.equal(page,"https://linnunrata.fi/fi/course/tampere.kuntapalvelut.fi-12915");
  const course={...body,id:municipalId,tenant:"tampere.kuntapalvelut.fi",location:{name:"Tesoman Uimahalli, Tuomarinkatu 7",address:null,city:null,postalcode:null}};
  const proof=adultEducationCourseArticle(JSON.stringify(course),page);
  assert(proof.text.includes("Tesoman Uimahalli, Tuomarinkatu 7"));
  assert.throws(()=>adultEducationCourseArticle(JSON.stringify({...course,location:{...course.location,name:"Another pool, Tuomarinkatu 7"}}),page));
  assert.throws(()=>adultEducationCourseArticle(JSON.stringify(course),page.replace("linnunrata.fi","kurssit.kansalaisopistot.fi")));
  const payload=await fetchAdultEducationCourse(page,async requested=>{
    assert.equal(requested,"https://linnunrata.fi/v1/fi/courses/"+municipalId);
    return Object.defineProperty(new Response(JSON.stringify(course),{headers:{"content-type":"application/json"}}),"url",{value:requested});
  });
  assert.deepEqual(payload,proof);
});
