import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {grottebadetAccessUrl,grottebadetMapProjection,grottebadetAccessEvidence,readGrottebadetAccess} from "../scripts/norwegian-grottebadet-access.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-grottebadet",rule=nordicVisitorReviews.get(id).find(q=>q.url===grottebadetAccessUrl);
const at="2027-01-01T08:30:00Z",seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const known={mapId:3200,spotId:"rect-4822",title:"Garderober",tooltip:"e037faebe62d157d60b92cd0e44448146002613b8fdfdbea442b792cb0e801c1",proof:rule.amenities.accessible};
const evidence=()=>grottebadetAccessEvidence(rule.url,known);
const fixture=edit=>{
  const data={id:3200,general:{name:"Fasiliteter",shortcode:"fasiliteter"},spots:Array.from({length:17},(_,i)=>({title:"Other "+i}))};
  data.spots[8]={id:"rect-4822",title:"Garderober",type:"poly",points:[{x:0,y:0},{x:1,y:0},{x:1,y:1}],
    tooltip_content:{content_type:"content-builder",squares_settings:{containers:[{settings:{elements:[{options:{image:{}}},{options:{text:{text:"GARDEROBER<br>"+known.proof}}}]}}]}}};
  edit?.(data);
  return '<html><head><title>Fasiliteter - Grottebadet</title><link rel="canonical" href="'+grottebadetAccessUrl+'"></head><body class="page-id-1023"><main><h1>Våre fasiliteter</h1><p>Grottebadet</p><div id="image-map-pro-3200"></div><div id="image-map-pro-3200"></div></main><script>var settings = '+JSON.stringify(data)+';\n$(\'#image-map-pro-3200\').imageMapPro(settings);</script></body></html>';
};
test("Grottebadet uses only the exact publicly rendered Garderober spot, not arbitrary map data",()=>{
  assert.equal(grottebadetMapProjection(fixture()).proof,known.proof);
  assert.throws(()=>grottebadetMapProjection(fixture(d=>d.spots[8].title="Storebassenget")));
  assert.throws(()=>grottebadetMapProjection(fixture(d=>d.spots[8].id="other")));
  assert.throws(()=>grottebadetMapProjection(fixture(d=>d.spots[9]=d.spots[8])));
  assert.throws(()=>grottebadetMapProjection(fixture(d=>d.id=42)));
  assert.throws(()=>grottebadetMapProjection(fixture().replaceAll('id="image-map-pro-3200"','id="image-map-pro-3200" hidden')));
  assert.throws(()=>grottebadetAccessEvidence(rule.url,grottebadetMapProjection(fixture())));
  assert.equal(createHash("sha256").update(evidence()).digest("hex"),rule.digest);
  for(const key of Object.keys(known)) assert.throws(()=>grottebadetAccessEvidence(rule.url,{...known,[key]:"changed"}));
});
test("Grottebadet accessibility adaptation is changing room and pool deck only, no inferred lift",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.equal(page.readDocument,readGrottebadetAccess);
  assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T08:22:59Z",true).some(p=>p.rules.includes(rule)));
  const before=structuredClone(s);
  applyNordicReviewedArticle(page,s,evidence(),at);
  const a=s.amenities.accessible;
  assert.equal(a.available,true);assert.match(a.guidance,/bassengområdet.*ikke reserveres.*Heis ned i vannet er ikke bekreftet/u);
  assert.deepEqual(a.source,{url:rule.url,checkedAt:at});
  before.amenities.accessible=structuredClone(a);
  if(!before.visit.links.some(l=>l.url===rule.url))before.visit.links.push({title:rule.visitLinkTitle,url:rule.url});
  assert.equal(s.visit.links.filter(l=>l.url===rule.url).length,1);assert.deepEqual(s,before);
  s.address="Wrong facility";assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Grottebadet unknown accessibility gains exact adaptation and preserves prior evidence",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],old=structuredClone(s);
  assert.equal(s.amenities.accessible?.available??null,null);
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  old.amenities.accessible=structuredClone(s.amenities.accessible);
  if(!old.visit.links.some(l=>l.url===rule.url))old.visit.links.push({title:rule.visitLinkTitle,url:rule.url});
  assert.equal(s.visit.links.filter(l=>l.url===rule.url).length,1);
  assert.deepEqual(s,old);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live Grottebadet public interactive facilities map agrees with reviewed tooltip",async()=>{
  const b=await readGrottebadetAccess(rule.url);
  assert.equal(createHash("sha256").update(b).digest("hex"),rule.digest);
});
