import test from "node:test";
import assert from "node:assert/strict";
import { reviewSlot, weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { helsingborgTowerArticle as url, helsingborgTowerOwner as ownerUrl, helsingborgTowerPhoto as photo,
  helsingborgTowerReview as review, verifyHelsingborgTowerPages, readHelsingborgTower,
  refreshSwedishPhotoAmenities } from "../scripts/swedish-amenity-photo.mjs";
import { swedishAmenityPages, refreshSwedishAmenities } from "../scripts/swedish-amenity-article.mjs";

const html=(title,body)=>'<html><head><title>'+title+'</title></head><body><main>'+body+'</main></body></html>';
const operator=html("Actic Simhallsbadet",'<h1>Bada &amp; simma på Actic Simhallsbadet</h1><p>'+review.proof+'</p><img src="'+photo+'" alt="Träna och simma på Actic Helsingborg Simhallsbadet">');
const municipal=html("Simhallsbadet",'<h1>Simhallsbadet</h1><p>Simhallsbadet ligger på Södergatan 60 i Helsingborg.</p><p>Du hittar mer information om simhallsbadet på Actics webbplats.</p>');
const pages=new Map([[url,operator],[ownerUrl,municipal]]);
const get=async u=>pages.get(u);
const response=(url,bytes,type="image/jpeg",length=bytes.length)=>{
  const r=new Response(bytes,{status:200,headers:{"content-type":type,"content-length":String(length)}});
  Object.defineProperty(r,"url",{value:String(url)});return r;
};
const at="2027-01-01T17:14:00Z";
const read=async(_label,fn)=>fn();
const failed=async(_label,fn)=>{await assert.rejects(fn);return undefined;};
function destination() {
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=review.destination;
  const section={id:review.sectionId,name:sName,address,environment,reservationOnly,website:review.website,amenities:{},sources:{},visit:{notes:[],links:[]},pools:[]};
  const sibling={...structuredClone(section),id:"different-pool"};
  return [{id:review.facilityId,name,operator,municipalityCode,sections:[section,sibling]},section,sibling];
}
test("Helsingborg fixed tower photograph must remain uniquely attributed in the named current venue",()=>{
  assert.match(verifyHelsingborgTowerPages(operator,municipal),/Actic Simhallsbadet/u);
  for(const changed of [
    operator.replace(photo,"https://example.org/other.jpg"),
    operator.replace("<img","<img hidden"),
    operator.replace("<img","<div style='visibility:hidden'><img")+"</div>",
    operator.replace('alt="Träna och simma på Actic Helsingborg Simhallsbadet"','alt="Other pool"'),
    operator.replace("</main>",'<img src="'+photo+'" alt="Träna och simma på Actic Helsingborg Simhallsbadet"></main>'),
    operator.replace(review.proof,"Other basin")
  ])assert.throws(()=>verifyHelsingborgTowerPages(changed,municipal));
  assert.throws(()=>verifyHelsingborgTowerPages(operator,municipal.replace("Södergatan 60","Södergatan 61")));
});
test("photo renewal requires exact bytes, identity, media type and no redirect",async()=>{
  await assert.rejects(readHelsingborgTower("https://example.org",get),/Wrong/u);
  for(const reply of [
    response(photo,new Uint8Array(1_334_883)), // same-size synthetic image, wrong hash
    response(photo,new Uint8Array(1_334_882)),
    response(photo,new Uint8Array(1_334_883),"text/html"),
    response("https://example.org/other.jpg",new Uint8Array(1_334_883))
  ])await assert.rejects(readHelsingborgTower(url,get,async u=>{assert.equal(u,photo);return reply;}));
});
test("registered Swedish photo review applies only scoped dated evidence and does not restamp on failed read",async()=>{
  const [f,s,sibling]=destination(),previous=new Map();
  assert.ok(swedishAmenityPages(f,s,"2027-01-01").some(page=>page.keys.includes("divingTower")&&page.url===url));
  assert.deepEqual(swedishAmenityPages(f,sibling,"2027-01-01").filter(page=>page.url===url),[]);
  // Existing shared import path publishes authored evidence even when transport fails.
  await refreshSwedishAmenities([f],previous,async()=>{throw Error("offline");},failed,at,"2027-01-01");
  const known={available:true,source:{url,checkedAt:review.checkedAt},validTo:review.validTo,guidance:review.guidance};
  assert.deepEqual(s.amenities.divingTower,known);
  assert.deepEqual(sibling.amenities,{});
  const slot=weeklyReviewSlots([url]).get(url);
  let later=new Date(at);while(reviewSlot(later.toISOString())!==slot)later.setUTCMinutes(later.getUTCMinutes()+30);
  previous.set(s.id,structuredClone(s));
  await refreshSwedishPhotoAmenities([f],previous,async()=>{throw Error("offline");},failed,later.toISOString(),later.toISOString().slice(0,10));
  assert.deepEqual(s.amenities.divingTower,known);
  s.amenities.divingTower={available:false,source:{url:"https://example.org/current",checkedAt:at}};
  assert.equal(await refreshSwedishPhotoAmenities([f],previous,assert.fail,read,at,"2027-01-01"),false);
  assert.equal(s.amenities.divingTower.available,false);
  s.amenities.divingTower=structuredClone(known);
  await refreshSwedishPhotoAmenities([f],previous,assert.fail,read,"2027-07-01T12:00:00Z","2027-07-01");
  assert.deepEqual(s.amenities.divingTower,{available:null});
});
