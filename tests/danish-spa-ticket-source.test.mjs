import test from "node:test";
import assert from "node:assert/strict";
import {manonSpaTariffFingerprint,manonSpaTariffUrl,sauna85TariffDocument,sauna85TariffUrl} from "../scripts/danish-spa-ticket-source.mjs";

test("Manon's dynamic outside booking date does not taint the complete day-pass offer",()=>{
 const html='<title>Spa Day Pass at Manon Les Suites | JungleFish Pool &amp; Spa</title><link rel="canonical" href="'+manonSpaTariffUrl+'"><article><h1>Spa Day Pass</h1><h1>Experience Bali in Copenhagen</h1><p>995 DKK four hours</p><h1>Spa Day Pass Packages</h1><p>Adults only</p></article><aside>December 31</aside>';
 const current=manonSpaTariffFingerprint(html);
 assert.equal(current.digest,manonSpaTariffFingerprint(html.replace("December 31","January 1")).digest);
 assert.notEqual(current.digest,manonSpaTariffFingerprint(html.replace("995 DKK","999 DKK")).digest);
 assert.notEqual(current.digest,manonSpaTariffFingerprint(html.replace("Adults only","Adults and children")).digest);
 assert.throws(()=>manonSpaTariffFingerprint(html.replace("<article>","<article hidden>")));
});
test("Sauna85 requires current vs struck price role and the exact public venue groups",()=>{
 const ids=["bacba15","8ac9154","90e7697","5573594","f78ce32","d16bcdf"],values=[800,1000,1500,2000,7000,10000];
 const widget=i=>'<div class="elementor-element-'+ids[i]+'">'+values[i]+' DKK</div>';
 const html='<title>Billetter og klippekort - Sauna85</title><link rel="canonical" href="'+sauna85TariffUrl+'"><link rel="stylesheet" href="/wp-content/uploads/elementor/css/post-2068.css?ver=123"><h2>Køb et klippekort</h2><p>Fra 15 år</p><p>5 Tickets København</p>'+widget(0)+widget(1)+'<p>10 Tickets København</p>'+widget(2)+widget(3)+'<p>50 Tickets København</p>'+widget(4)+widget(5)+'<p>IntrotilbudSaunagus på Bornholm 100 kr. · til og med 31. december · Læs mere</p><p>5 Tickets Bornholm</p><h2>Special events billetter</h2><p>1 Ticket Rentemestervej 200 DKK</p><h2>PRIVATE EVENTS</h2>';
 const css=[1,3,5].map(i=>'.elementor-element-'+ids[i]+'{text-decoration:line-through}').join("");
 const d=sauna85TariffDocument(html,css);
 assert.deepEqual(d,sauna85TariffDocument(html.replace("<p>IntrotilbudSaunagus på Bornholm 100 kr. · til og med 31. december · Læs mere</p>",""),css));
 assert.throws(()=>sauna85TariffDocument(html,css.replace("line-through","none")));
 assert.throws(()=>sauna85TariffDocument(html,css+'.elementor-element-bacba15{text-decoration:line-through}'));
 assert.throws(()=>sauna85TariffDocument(html.replace("post-2068.css","post-999.css"),css));
 assert.throws(()=>sauna85TariffDocument(html.replace("800 DKK","900 DKK"),css));
});

import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";
test("New Manon article projection refreshes the exact existing independent gym proof only after a live match",()=>{
 const review=danishVisitorReviews.find(r=>r.sectionId==="dk-manon"&&r.previousAvailable?.gym),source={url:review.url,checkedAt:review.checkedAt};
 const section={id:review.sectionId,sources:{},amenities:{gym:structuredClone(review.previousAvailable.gym)}};
 assert.equal(recordNordicVisitorFacts(section,review,source,false),false);
 assert.equal(recordNordicVisitorFacts(section,review,source,true),true);
 assert.deepEqual(section.amenities.gym,{available:true,source});
 section.amenities.gym={available:true,source:{url:"https://example.org/gym",checkedAt:review.checkedAt}};
 const before=structuredClone(section);
 assert.equal(recordNordicVisitorFacts(section,review,source,true),false);
 assert.deepEqual(section,before);
});
