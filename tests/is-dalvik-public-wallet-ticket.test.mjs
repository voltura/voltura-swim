import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {createHash} from "node:crypto";
import {admissionVisible} from "../src/model.ts";
import {applyNordicTicketReview,isSupersededNordicTicket,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {dalvikWallet,dalvikPublicTicket,dalvikWalletTicketReview,checkDalvikWalletIdentity,parseDalvikPublicTicket,readDalvikPublicTicket} from "../scripts/iceland-public-wallet-tickets.mjs";

const owner=seed.facilities.find(f=>f.id===dalvikWalletTicketReview.sectionId),entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T04:47:00.000Z";
const footer="<footer>DALVÍKURBYGGÐ | 620 Dalvíkurbyggð | 620598-2089</footer>";
const home='<html><head><title>Forsíða - Dalvíkurbyggð</title></head><body><div class="webApplication"><h2>Íþróttamiðstöð - Sundlaug</h2><p>Íþróttamiðstöð- sundlaug var tekin í notkun haust 1994.</p><a href="/yfirlit?code=ESUND">Áfram</a></div>'+footer+'</body></html>';
const publicListing='<html><head><title>Yfirlit - Dalvíkurbyggð</title></head><body><h1>Íþróttamiðstöð - Sundlaug</h1><article class="1_STK_FULL_SUND"><h2>Fullorðnir stakt skipti - sund</h2><p class="text-center">Fullorðnir stakt skipti - sund</p><p class="price fw-bold text-center">Verð <span>1.400</span> kr.</p><a href="/yfirlit/kaupa?code=1_STK_FULL_SUND&amp;type=ESUND&amp;wa=1">Halda áfram án auðkenningar</a></article>'+footer+'</body></html>';
const hash=b=>createHash("sha256").update(b).digest("hex");

test("Dalvík live municipal wallet source imports only current ordinary single swim ticket",()=>{
  const f=structuredClone(owner),s=f.sections[0];
  s.admission=[structuredClone(dalvikWalletTicketReview.previous)];
  const p=structuredClone(s);
  assert.equal(applyNordicTicketReview("is",f,s,entry,"2027-01-01T04:36:00Z"),false);
  assert.equal(applyNordicTicketReview("is",f,s,entry,now),true);
  assert.deepEqual(s.admission,[{url:dalvikPublicTicket,checkedAt:dalvikWalletTicketReview.checkedAt,...dalvikWalletTicketReview.offer}]);
  assert.deepEqual(s.admission[0].prices,["Fullorðnir 1.400 ISK"]);
  assert.match(s.admission[0].terms.join(" "),/afsláttarkjör 2027 eru ekki staðfest/u);
  assert.equal(admissionVisible(s.admission[0],new Date(now)),true);
  assert.equal(admissionVisible(s.admission[0],new Date(Date.parse(dalvikWalletTicketReview.checkedAt)+86400001)),false);
  assert.equal(isSupersededNordicTicket(s,dalvikWalletTicketReview.previous),true);
  assert.deepEqual({...s,admission:p.admission},p);
  const a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===dalvikPublicTicket);
  assert.ok(a.readDocument);assert.equal(a.interval,24);
  assert.deepEqual(a.keys,["admission"]);
  applyNordicReviewedArticle(a,s,parseDalvikPublicTicket(publicListing),now);
  assert.equal(s.admission[0].checkedAt,now);
  s.admission=[{...dalvikWalletTicketReview.previous,prices:["Independently confirmed price"]}];
  const independent=structuredClone(s);
  assert.equal(recordNordicTicket(s,dalvikWalletTicketReview,{url:dalvikPublicTicket,checkedAt:now},true),false);
  assert.deepEqual(s,independent);
});
test("Municipal wallet parser rejects changed owner, amount, authorization, location and hidden evidence",()=>{
  assert.equal(checkDalvikWalletIdentity(home),true);
  assert.equal(hash(parseDalvikPublicTicket(publicListing)),dalvikWalletTicketReview.digest);
  for(const s of [home.replace("haust 1994","Other venue"),home.replace("code=ESUND","code=OTHER"),home.replace("<h2>","<h2 hidden>")])assert.throws(()=>checkDalvikWalletIdentity(s));
  for(const s of [publicListing.replace("1.400","1.500"),publicListing.replace("wa=1","wa=0"),publicListing.replace("1_STK_FULL_SUND","OTHER"),publicListing.replace('class="price','hidden class="price'),publicListing.replace("620598-2089","Other town")])assert.throws(()=>parseDalvikPublicTicket(s));
});
test("Wallet collector requests only the public menu and offer list, never a checkout or login",async()=>{
  const seen=[];
  const fetchImpl=async(url,options)=>{
    seen.push([String(url),options.method??"GET"]);
    const r=new Response(String(url)===dalvikWallet?home:publicListing,{status:200,headers:{"content-type":"text/html"}});
    Object.defineProperty(r,"url",{value:String(url)});return r;
  };
  assert.equal(hash(await readDalvikPublicTicket(dalvikPublicTicket,fetchImpl)),dalvikWalletTicketReview.digest);
  assert.deepEqual(seen,[[dalvikWallet,"GET"],[dalvikPublicTicket,"GET"]]);
  await assert.rejects(readDalvikPublicTicket("https://kort.dalvikurbyggd.is/yfirlit/kaupa?code=1_STK_FULL_SUND",fetchImpl));
});
test("Direct current municipal checkout listing confirms current public rate without any booking",{skip:process.env.IS_DALVIK_WALLET_LIVE!=="1"},async()=>{
  const b=await readDalvikPublicTicket(dalvikPublicTicket,fetch);
  assert.equal(hash(b),dalvikWalletTicketReview.digest);
});
