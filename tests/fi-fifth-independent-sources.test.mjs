import test from "node:test";
import assert from "node:assert/strict";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages,applyFinnishVisitorPage} from "../scripts/fi-visitor-pages.mjs";
import {applyFinnishVisitorFacts,matchesFinnishVisitorReview,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {nordicPageFingerprint} from "../scripts/nordic-page-fingerprint.mjs";

const now="2027-01-01T01:57:00Z";
const cases=[
  ["fi-halkoniemen-sauna-nokia","accessible","note",/Invaluiska asennettiin.*WC on esteetön.*esteetöntä veteenmenoa ei ole vahvistettu/u],
  ["fi-heinaveden-allasosasto","classes","guidance",/virtuaalivesijumppa.*Ei ohjattua yleisövuoroa/u],
  ["fi-ykslammin-talviuimapaikka-hausjarvi","sauna","note",/kaksi erillistä saunaa.*Tarkista järjestettyjen avantouintivuorojen/u],
];
for (const [id,key,detail,expected] of cases){
  test(id+": operator evidence only fills missing exact-field and preserves scope",()=>{
    const review=finnishVisitorReviews.find(r=>r.section===id),entry=review.entries.find(e=>e.checkedAt>="2027-01-01T01:30"&&e.amenities?.[key]);
    assert(entry);
    const section={id:review.section,name:review.name,website:review.website,environment:review.environment,address:review.address,
      reservationOnly:review.reservationOnly,amenities:{hotTub:{available:true}},hours:[{kind:"swim"}],exceptions:[],pools:[],
      admission:[{title:"Independent ticket"}],sources:{},notices:[{text:"Independent notice"}],
      visit:{notes:entry.priorNote?[entry.priorNote]:["Independent scope"],links:[{title:"Original",url:review.website}]}};
    const facility={id:review.facility??review.section,municipalityCode:review.code,sections:[section]};
    assert(matchesFinnishVisitorReview(review,facility,section));
    assert(!matchesFinnishVisitorReview(review,facility,{...section,address:"Unrelated address"}));
    assert(!matchesFinnishVisitorReview(review,facility,{...section,reservationOnly:!review.reservationOnly}));
    const before=structuredClone(section);
    assert(!recordFinnishVisitorFacts(section,entry,"2027-01-01T01:30:00Z"));
    assert.deepEqual(section,before);
    const page=finnishVisitorPages("fi",facility,now,true).find(p=>p.entry===entry);
    assert(page);
    const changedHTML="<title>Another programme</title><article>Not the same venue.</article>";
    assert.throws(()=>applyFinnishVisitorPage(page,section,changedHTML,now));
    assert.deepEqual(section,before);
    const synthetic="<title>Specific facility</title><article>Verified condition.</article>";
    applyFinnishVisitorPage({...page,entry:{...entry,digest:nordicPageFingerprint(synthetic,page.url).digest}},section,synthetic,now);
    assert.equal(section.amenities[key].available,true);
    assert.match(section.amenities[key][detail],expected);
    assert.equal(section.amenities[key].source.url,entry.url);
    if(entry.note){
      assert.deepEqual(section.visit.notes,[entry.note]);
      assert(section.visit.links.some(l=>l.url===entry.url));
      section.visit=before.visit;delete section.sources.visit;
    }
    delete section.amenities[key];assert.deepEqual(section,before);
    section.amenities[key]={available:false,source:{url:review.website,checkedAt:now}};
    section.visit.notes=["Newer independent notice"];
    section.sources.visit={url:review.website,checkedAt:now};
    const preserved=structuredClone(section);
    assert(!recordFinnishVisitorFacts(section,entry,now));
    assert.deepEqual(section,preserved);
  });
}

test("Aurajärvi missing address and partial accessibility note do not claim full access or erase known admission",()=>{
  const review=finnishVisitorReviews.find(r=>r.section==="fi-aurajarvi-sastamala");
  const [address,visit]=review.entries;
  const section={id:review.section,name:review.name,website:review.website,environment:review.environment,
    amenities:{},hours:[],exceptions:[],pools:[],admission:[{title:"Independent ticket"}],sources:{},notices:[],
    visit:{notes:[visit.priorNote],links:[{title:"Original",url:review.website}]}};
  const facility={id:review.section,municipalityCode:review.code,sections:[section]};
  const catalogue={market:"fi",facilities:[facility]};
  assert(applyFinnishVisitorFacts(catalogue,now));
  assert.equal(section.address,address.correctedAddress);
  assert.equal(section.sources.address.url,address.url);
  assert.equal(section.amenities.accessible,undefined);
  assert.match(section.visit.notes[0],/ovet levennettiin.*esteettömyyttä ei ole vahvistettu/u);
  assert.deepEqual(section.admission,[{title:"Independent ticket"}]);
  assert(matchesFinnishVisitorReview(review,facility,section));
  assert(!applyFinnishVisitorFacts(catalogue,now));
  const other=structuredClone(section);other.address="Independent source address";other.sources.address={url:review.website,checkedAt:now};
  assert(!applyFinnishVisitorFacts({market:"fi",facilities:[{...facility,sections:[other]}]},now));
  assert.equal(other.address,"Independent source address");
});
