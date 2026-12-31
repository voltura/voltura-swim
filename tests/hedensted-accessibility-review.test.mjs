import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const id="dk-hedenstedcentret", review=nordicVisitorReviews.get(id).find(r=>r.amenities?.accessible);
test("Hedensted verified lowered pool stairs do not replace independent access evidence or existing visit guidance",()=>{
  const source={url:review.url,checkedAt:"2026-12-31T10:00:00Z"}, oldNotes=["Babysvømning for 0–3 år tirsdag kl. 14–16."];
  const s={id,amenities:{},sources:{},visit:{notes:oldNotes,links:[]}};
  assert.ok(recordNordicVisitorFacts(s,review,source,true));
  assert.deepEqual(s.amenities.accessible,{available:true,source});assert.deepEqual(s.visit.notes,oldNotes);
  const prior={available:false,source:{url:"https://example.org/independent-access",checkedAt:"2026-12-30T12:00:00Z"}};
  s.amenities.accessible=prior;assert.equal(recordNordicVisitorFacts(s,review,source,true),false);assert.deepEqual(s.amenities.accessible,prior);
  assert.match(review.note,/Lift eller fuld kørestolsadgang er ikke bekræftet/u);
});
