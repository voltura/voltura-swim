import test from "node:test";
import assert from "node:assert/strict";
import { swimOrganiserArticle } from "../scripts/swim-organisers-source.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";

const row=swimOrganiserReviews.find(r=>r.sectionId==="is-nautholsvik"&&r.key==="classes"&&r.url==="https://sjor.is/naestu-vidburdir/");
const months=["jan","feb","mar","apr","maí"];
const dates=Array.from({length:20},(_,i)=>new Date(Date.UTC(2027,0,2+i*7))).map(d=>`${months[d.getUTCMonth()]} ${d.getUTCDate()}, `);
const body=[
  "Við hittumst á Ylströndinni í Nauthólsvík á laugardögum kl. 13 í vetur og syndum saman.",
  "Stefnt er að sundi út að kaðli og mögulega lengra þegar aðstæður leyfa. Vegalengd og tími í sjónum miðast við aðstæður, getu og reynslu hvers og eins.",
  "Í upphafi förum við yfir aðstæður og öryggisatriði. Við höldum hópinn, hlustum á líkamann og njótum þess að synda saman.",
  "Stjórn og nefndir félagsins skiptast á að hafa umsjón með æfingunum.",
  "Æfingarnar eru fyrir félagsmenn SJÓR, en nýliðar eru velkomnir í prufutíma.",
  "Skráðu mætingu í Abler svo við vitum hverra er von.",
  "Sjáumst í sjónum! 💙"
];
function fixture() {
  const links=`<link rel="canonical" href="${row.url}">`.repeat(2);
  return `<html><head><title>Næstu viðburðir - SJÓR Sund- og sjóbaðsfélag Reykjavíkur</title>${links}</head><body><h1>Næstu viðburðir</h1>
   <div id="cff_2179289382994002" class="cff-event author-238396473322782 cff-upcoming-event" data-cff-timestamp="1792846800"><div class="cff-details">
   <p class="cff-event-title">Laugardagssund SJÓR</p><p class="cff-date"><span class="cff-start-date">jan 2, 1:00e.h.</span><span class="cff-end-date"> - jan 2, 4:00e.h.</span>
   <span class="cff-multiple-dates">${dates.map(d=>`<span class="cff-multiple-date">${d}1:00e.h. - ${d}4:00e.h.</span>`).join("")}</span></p>
   <p class="cff-location">Ylströndin Nauthólsvík</p><p class="cff-desc">Komdu í sjóinn með SJÓR! 🌊</p>
   ${body.join('<div class="cff-linebreak"></div>')}<span class="cff-expand">... See MoreSee Less</span><div class="cff-event-meta">38 interested · 2 going</div></div></div></body></html>`;
}
test("SJÓR event fingerprint binds venue, programme, dates and excludes only social counters",()=> {
  const html=fixture(), result=swimOrganiserArticle(html,row.url);
  assert.equal(result.digest,row.digest);
  assert.ok(result.text.includes(row.proof));
  assert.equal(row.validTo,"2027-05-15");
  assert.equal(swimOrganiserArticle(html.replace("38 interested · 2 going","200 interested · 70 going"),row.url).digest,row.digest);
  assert.notEqual(swimOrganiserArticle(html.replace("nýliðar eru velkomnir","nýliðar eru ekki velkomnir"),row.url).digest,row.digest);
  assert.notEqual(swimOrganiserArticle(html.replace("jan 9, 1:00e.h.","jan 9, 2:00e.h."),row.url).digest,row.digest);
  for(const broken of [html.replace("Ylströndin Nauthólsvík","A different beach"),html.replace('class="cff-details"','class="cff-details" hidden'),html.replace("cff-upcoming-event","cff-past-event"),html.replace("1792846800","1790000000"),html.replace('href="'+row.url+'"','href="https://invalid.example/"')]) assert.throws(()=>swimOrganiserArticle(broken,row.url));
});
