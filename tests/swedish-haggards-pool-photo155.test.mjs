import assert from "node:assert/strict";
import test from "node:test";
import {verifyHaggardsGallery155,verifiedHaggardsImage155,haggardsPoolReviews155} from "../scripts/swedish-haggards-pool-photo155.mjs";
const photo1="//files.builder.misssite.com/12/41/12417408-8aea-48d6-9776-4001862e33e6.jpg";
const photo2="//files.builder.misssite.com/1f/ba/1fba0147-6597-40db-afcd-581b17235d58.jpg";
const title="<title>Haggårdsbadet | Förvaltning i Skönvik</title>";
const html="<html><head>"+title+title+"</head><body><h2>Haggårdsbadet</h2><p class='js-text-content'>"+haggardsPoolReviews155[0].proof+" Anläggningen har stolhiss, omklädningsrum, träningslokal. Badanläggningen kan även bokas av privatpersoner för enstaka tider varje vecka.</p><ul class='gallery__gallery-list gallery--items-10'>"+[photo1,photo2,...Array.from({length:8},(_,i)=>"example-"+i)].map(u=>"<li class='gallery__gallery-item'><img src='"+u+"'></li>").join("")+"</ul></body></html>";
test("Haggårdsbadet exact owner, complete gallery and opposing pool photos",()=>{
 assert.ok(verifyHaggardsGallery155(html).includes(haggardsPoolReviews155[0].proof));
 for(const bad of [html.replace(photo1,"//example.com/other.jpg"),html.replace(photo2,photo2+"?other=1"),html.replace("Haggårdsbadet</h2>","Other</h2>"),html.replace("src='"+photo2,"hidden src='"+photo2),html.replace("gallery--items-10","gallery--items-9"),html.replace("stolhiss, omklädningsrum, träningslokal","changing")])assert.throws(()=>verifyHaggardsGallery155(bad));
 assert.throws(()=>verifiedHaggardsImage155(new Uint8Array([255,216,255,1]),0),/photograph/u);
 assert.deepEqual(haggardsPoolReviews155.map(r=>[r.key,r.available]),[["hotTub",false],["divingTower",false]]);
 assert.match(haggardsPoolReviews155[0].guidance,/december 2018.*eventuella nyare förändringar/u);
});
