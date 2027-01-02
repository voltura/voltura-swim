import test from "node:test";
import assert from "node:assert/strict";
import {parseActicFriskvagen159,parseSundinskaRbu159,scopedAdmissionRules159,scopedAdmissionVenue159,collectScopedAdmission159} from "../scripts/swedish-scoped-admission159.mjs";
const actic="actic-friskvagen-varberg",rbu="sundinska-vreten",city="https://www.actic.se/hitta-gym/gym-i-varberg/",local=city+"varberg-friskvagen/",bath=local+"bad/";
const html=(title,heading,body,canonical="")=>"<html><head><title>"+title+"</title>"+(canonical?"<link rel='canonical' href='"+canonical+"'>":"")+"</head><body><main><h1>"+heading+"</h1>"+body+"</main></body></html>";
const cityHtml=amount=>html("Gym i Varberg - Träna på Actic gym i Varberg - Actic","Träna i hela Varberg","<a href='"+local+"'>Varberg Friskvågen</a><p>Fri tillgång till simning och bad på Friskvågen</p><div class='col-md-10'><h2>Träna i hela Varberg med Plus-medlemskapet</h2><p>1 Bad &amp; simhall</p><a href='https://www.actic.se/bli-medlem/'>"+amount+" kr/mån</a></div>");
const venueHtml=html("Gym &amp; bad i Varberg - Actic Friskvågen","Gym &amp; bad Actic Varberg, Friskvågen","<p>Strandgatan 5, VARBERG</p><p>Allt samlat under ett och samma medlemskap.</p>");
const bathHtml=html("Gym &amp; bad i Varberg – Actic Friskvågen","Bada &amp; simma på Actic Friskvågen","<p>med gymkort hos oss har tillgång till både bad och gym. Vår 12,5-metersbassäng.</p>");
const rbuUrl="https://vastmanland.rbu.se/bad/",rbuAbout="https://vastmanland.rbu.se/om-oss/";
const activity=html("Bad – RBU Västmanland &amp; Västerås","Bad","<article><div class='prose'><p>Sundinska Vreten i Västerås. Sundinska Vreten har två varmbassänger.</p><p>Begränsat antal så viktigt att du anmäler dig, för att säkra en plats.</p><p>Varmt välkommen att komma och prova på 2ggr utan kostnad. Kontakta oss innan du kommer.</p><p>Kostnad: Medlemskap i RBU Västerås</p></div></article>",rbuUrl);
const about=html("Om RBU Västmanland och RBU Västerås – RBU Västmanland &amp; Västerås","Om RBU Västmanland och RBU Västerås","<p>familjer med någon form av rörelsehinder. Vi anordnar familjebad.</p>",rbuAbout);
test("Actic exact local Plus price includes Friskvågen swimming and gym, not unrelated single-entry admission",()=>{
 assert.ok(scopedAdmissionVenue159(actic,actic,scopedAdmissionRules159[actic]));
 assert.equal(scopedAdmissionVenue159(actic,"wrong",scopedAdmissionRules159[actic]),undefined);
 for(const price of [549,599]){
  const offer=parseActicFriskvagen159(cityHtml(price),venueHtml,bathHtml);
  assert.deepEqual(offer.prices,["Varberg Plus-medlemskap: "+price+" kr/mån (gym och bad på Friskvågen)"]);
  assert.match(offer.terms[0],/enskild badentré är inte bekräftat/);
 }
 for(const changed of [cityHtml(549).replace("Plus-medlemskapet","Other membership"),cityHtml(549).replace("1 Bad &amp; simhall","1 Gym"),cityHtml(549).replace("Fri tillgång","Begränsad tillgång"),cityHtml(549).replace("549 kr/mån","<span hidden>549 kr/mån</span>"),cityHtml(549).replace(local,city+"another-gym/")])assert.throws(()=>parseActicFriskvagen159(changed,venueHtml,bathHtml));
 assert.throws(()=>parseActicFriskvagen159(cityHtml(549),venueHtml,bathHtml.replace("bad och gym","gym")));
});
test("RBU trial admission is exclusively pre-booked eligible family bath with membership afterwards",()=>{
 assert.ok(scopedAdmissionVenue159(rbu,rbu,scopedAdmissionRules159[rbu]));
 const offer=parseSundinskaRbu159(activity,about);
 assert.deepEqual(offer.prices,["RBU:s familjebad: två provtillfällen utan kostnad"]);
 assert.match(offer.terms[0],/rörelsehinder. Inte ett ordinarie allmänt bad/);
 assert.match(offer.terms[1],/medlemskap i RBU Västerås/);
 for(const changed of [activity.replace("2ggr","3ggr"),activity.replace("Kontakta oss innan du kommer.","Kontakta oss efter besöket."),activity.replace("Sundinska Vreten","Other place"),activity.replace("Kostnad: Medlemskap i RBU Västerås","Kostnad: Betalning på plats"),activity.replace("<p>Varmt","<p hidden>Varmt")])assert.throws(()=>parseSundinskaRbu159(changed,about));
 assert.throws(()=>parseSundinskaRbu159(activity,about.replace("rörelsehinder","sporter")));
});
test("official fetch and active period required",async()=>{
 const pages=new Map([[city,cityHtml(549)],[local,venueHtml],[bath,bathHtml],[rbuUrl,activity],[rbuAbout,about]]);
 for(const id of [actic,rbu]){
  assert.ok((await collectScopedAdmission159(scopedAdmissionRules159[id],async u=>pages.get(u),"2027-01-02")).prices.length);
  await assert.rejects(collectScopedAdmission159(scopedAdmissionRules159[id],async u=>pages.get(u),"2027-06-01"));
 }
});
