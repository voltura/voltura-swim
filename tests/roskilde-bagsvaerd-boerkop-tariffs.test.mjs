import {test} from "node:test";
import assert from "node:assert/strict";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicTicketReviews,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
const b=nordicTicketReviews.get("dk-boerkop-svoemmehal").find(r=>!r.from);
const panel=(title,i)=>'<button class="c-accordion-header" id="control-'+i+'" aria-controls="panel-'+i+'">'+title+'</button><div class="c-accordion-panel" role="region" id="panel-'+i+'" style="display:none;"><p>Verified text '+i+'</p></div>';
const html='<html><head><title>Børkop Svømmehal</title></head><body><main><div class="c-accordion-group">'+panel("Dagsbillet og 10-turskort",0)+panel("Særligt for blebørn",1)+panel("Urelateret",2)+'</div></main></body></html>';
test("Børkop only expands its public named tariff and diaper panels",()=>{
  const p=reviewedArticleFingerprint(html,b.url);
  assert.ok(p.text.includes("Verified text 0"));
  assert.ok(p.text.includes("Verified text 1"));
  assert.ok(!p.text.includes("Verified text 2"));
  for(const bad of [html.replace('aria-controls="panel-0"','aria-controls="panel-2"'),
    html.replace('id="panel-0"','id="panel-2"'),html.replace('style="display:none;"','style="visibility:hidden;"'),
    html.replace('class="c-accordion-header"','class="c-accordion-header" disabled')]){
    assert.throws(()=>reviewedArticleFingerprint(bad,b.url),/Missing or changed Børkop price panel/);
  }
  assert.notEqual(reviewedArticleFingerprint(html.replace("Verified text 0","Changed amount"),b.url).digest,p.digest);
});
for(const id of ["dk-roskildebadet","dk-maglegaardsbadet"]){
  test(id+" 2026-to-2027 price transition preserves the correct admission category",()=>{
    const [old,next]=nordicTicketReviews.get(id).toSorted((a,b)=>Date.parse(a.from??a.checkedAt)-Date.parse(b.from??b.checkedAt));
    const section={id},before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
    assert.ok(recordNordicTicket(section,old,{url:old.url,checkedAt:before},true));
    assert.equal(recordNordicTicket(section,next,{url:next.url,checkedAt:before},true),false);
    assert.equal(recordNordicTicket(section,old,{url:old.url,checkedAt:after},true),false);
    assert.ok(recordNordicTicket(section,next,{url:next.url,checkedAt:after},true));
    assert.match(section.admission[0].scope,/2027/);
    if(id.includes("maglegaard")){
      assert.match(section.admission[0].scope,/ingen enkeltbillet/);
      assert.ok(section.admission[0].prices.includes("10-turskort voksen 18–66 år 575 kr."));
      assert.ok(section.admission[0].prices.every(price=>!/Enkeltbillet/u.test(price)));
      assert.ok(section.admission[0].terms.some(t=>t.includes("chiparmbånd hentes i Roskilde Badet")));
    }else{
      assert.ok(section.admission[0].prices.some(price=>price.includes("67 kr. hverdag / 85 kr.")));
      assert.match(section.admission[0].scope,/Enkeltbillet/);
    }
    const independent={id,admission:[{...old.offer,url:old.url,checkedAt:before,prices:["Independent"]}]};
    assert.equal(recordNordicTicket(independent,next,{url:next.url,checkedAt:after},true),false);
  });
}
test("Bagsværd and Børkop exact current prices retain distinct access conditions",()=>{
  const bags=nordicTicketReviews.get("dk-bagsvaerd-svoemmehal")[0],s={id:bags.sectionId};
  assert.equal(recordNordicTicket(s,bags,{url:bags.url,checkedAt:new Date(Date.parse(bags.checkedAt)-1).toISOString()},true),false);
  assert.ok(recordNordicTicket(s,bags,{url:bags.url,checkedAt:bags.checkedAt},true));
  assert.ok(s.admission[0].prices.includes("Voksen fra 16 år 52 kr."));
  assert.ok(s.admission[0].terms.some(t=>t.includes("Dagsbillet kræver ikke køb af armbånd")));
  const ss={id:b.sectionId};
  assert.ok(recordNordicTicket(ss,b,{url:b.url,checkedAt:"2026-12-31T12:00:00Z"},true));
  assert.ok(ss.admission[0].prices.includes("Voksen fra 15 år 50 kr."));
  assert.ok(ss.admission[0].terms.some(t=>t.includes("engangsbadeble")));
});
