import test from "node:test";
import assert from "node:assert/strict";
import {hellandPriceUrl as url,hellandPriceFingerprint} from "../scripts/norwegian-helland-price.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
const id="no-kjole-haet",at="2026-12-31T15:38:00Z";
const html=(stock=5,ordinary=200)=>`<title>Hellandbadstue.no Vestnes Møre og Romsdal</title><link rel="canonical" href="${url}"><main><h1>Booking</h1><p>${stock} ledig</p><div><h2>Kan nå også bestilles for 1 person</h2><p>Velkommen til “KJØLE HÆT”</p><p>Booking :ordinær pris kr ${ordinary} , medlemmer kr 150,-</p></div><div><h2>Medlemskap og klippekort</h2><p>10 klipp kr 1300,- for medlemmer</p></div><div><h2>Privat booking</h2><p>Velg "privat" booking kr 900,- for å booke hele badstua , inntil 10 personer</p></div><p>på Hagneset</p></main>`;
test("Helland price projection ignores only independent calendar stock, not tariff or identity",()=>{
 const a=hellandPriceFingerprint(html(),url);
 assert.equal(hellandPriceFingerprint(html(0),url).digest,a.digest);
 assert.notEqual(hellandPriceFingerprint(html(5,300),url).digest,a.digest);
 for(const changed of [html().replace("KJØLE HÆT","Other"),html().replace("<h2>Privat booking","<h2 hidden>Privat booking"),html().replace("</main>","<h2>Privat booking</h2></main>"),html().replace(url,url+"other")])assert.throws(()=>hellandPriceFingerprint(changed,url));
});
test("Actual Helland public price cards define scoped booking offers, not availability",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],before=structuredClone(s),page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url),r=await fetch(url,{signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);assert.equal(r.url,url);const data=await r.text(),article=hellandPriceFingerprint(data,url);
 for(const proof of page.rules[0].proofs)assert.ok(article.text.includes(proof));
 applyNordicReviewedArticle(page,s,data,at);assert.deepEqual(s.admission[0].prices,["Ordinær enkeltplass 200 kr","Medlem 150 kr","10 klipp for medlemmer 1 300 kr","Privat hele badstuen, inntil 10 personer: 900 kr"]);
 for(const key of ["hours","pools","amenities","exceptions","booking","reservationOnly"])assert.deepEqual(s[key],before[key]);
});
