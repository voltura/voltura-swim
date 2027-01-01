import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {createHash} from "node:crypto";
import {admissionVisible} from "../src/model.ts";
import {applyNordicTicketReview,isSupersededNordicTicket,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {klausturWallet,klausturPublicTicket,klausturTicketReview,checkKlausturWalletIdentity,parseKlausturPublicTicket,readKlausturPublicTicket} from "../scripts/iceland-public-wallet-tickets.mjs";

const owner=seed.facilities.find(f=>f.id===klausturTicketReview.sectionId),entry={facility:owner,section:owner.sections[0]};
const now="2027-01-01T04:47:00.000Z";
const footer="<footer>SKAFTÁRHREPPUR | 880 Kirkjubæjarklaustur</footer>";
const home='<html><head><title>Forsíða - Skaftárhreppur</title></head><body><div class="webApplication"><h2>Sundkort</h2><p>Íþróttamiðstöðin Kirkjubæjarklaustri er við Kirkjubæjarskóla á Síðu.</p><a href="/yfirlit?code=ESUND">Áfram</a></div>'+footer+'</body></html>';
const publicListing='<html><head><title>Yfirlit - Skaftárhreppur</title></head><body><h1>Sundkort</h1><article class="STAKURMIDISUND"><h2>Stakur miði í sund</h2><p class="text-center">Stakur miði í sund</p><p class="price fw-bold text-center">Verð <span>2.000</span> kr.</p><a href="/yfirlit/kaupa?code=STAKURMIDISUND&amp;type=ESUND&amp;wa=1">Halda áfram án auðkenningar</a></article>'+footer+'</body></html>';
const hash=b=>createHash("sha256").update(b).digest("hex");

test("Klaustur live municipal wallet source imports only current ordinary single swim ticket",()=>{
  const f=structuredClone(owner),s=f.sections[0];
  s.admission=[structuredClone(klausturTicketReview.previous)];
  const p=structuredClone(s);
  assert.equal(applyNordicTicketReview("is",f,s,entry,"2027-01-01T04:34:00Z"),false);
  assert.equal(applyNordicTicketReview("is",f,s,entry,now),true);
  assert.deepEqual(s.admission,[{url:klausturPublicTicket,checkedAt:klausturTicketReview.checkedAt,...klausturTicketReview.offer}]);
  assert.deepEqual(s.admission[0].prices,["Stakur miði í sund 2.000 ISK"]);
  assert.match(s.admission[0].terms.join(" "),/afsláttarkjör 2027 eru ekki staðfest/u);
  assert.equal(admissionVisible(s.admission[0],new Date(now)),true);
  assert.equal(admissionVisible(s.admission[0],new Date(Date.parse(klausturTicketReview.checkedAt)+86400001)),false);
  assert.equal(isSupersededNordicTicket(s,klausturTicketReview.previous),true);
  assert.deepEqual({...s,admission:p.admission},p);
  const a=nordicReviewedArticles("is",f,now,true).find(p=>p.url===klausturPublicTicket);
  assert.ok(a.readDocument);assert.equal(a.interval,24);
  assert.deepEqual(a.keys,["admission"]);
  applyNordicReviewedArticle(a,s,parseKlausturPublicTicket(publicListing),now);
  assert.equal(s.admission[0].checkedAt,now);
  s.admission=[{...klausturTicketReview.previous,prices:["Independently confirmed price"]}];
  const independent=structuredClone(s);
  assert.equal(recordNordicTicket(s,klausturTicketReview,{url:klausturPublicTicket,checkedAt:now},true),false);
  assert.deepEqual(s,independent);
});
test("Municipal wallet parser rejects changed owner, amount, authorization, location and hidden evidence",()=>{
  assert.equal(checkKlausturWalletIdentity(home),true);
  assert.equal(hash(parseKlausturPublicTicket(publicListing)),klausturTicketReview.digest);
  for(const s of [home.replace("Kirkjubæjarklaustri","Other venue"),home.replace("code=ESUND","code=OTHER"),home.replace("<h2>","<h2 hidden>")])assert.throws(()=>checkKlausturWalletIdentity(s));
  for(const s of [publicListing.replace("2.000","2.100"),publicListing.replace("wa=1","wa=0"),publicListing.replace("STAKURMIDISUND","OTHER"),publicListing.replace('class="price','hidden class="price'),publicListing.replace("880 Kirkjubæjarklaustur","Other town")])assert.throws(()=>parseKlausturPublicTicket(s));
});
test("Wallet collector requests only the public menu and offer list, never a checkout or login",async()=>{
  const seen=[];
  const fetchImpl=async(url,options)=>{
    seen.push([String(url),options.method??"GET"]);
    const r=new Response(String(url)===klausturWallet?home:publicListing,{status:200,headers:{"content-type":"text/html"}});
    Object.defineProperty(r,"url",{value:String(url)});return r;
  };
  assert.equal(hash(await readKlausturPublicTicket(klausturPublicTicket,fetchImpl)),klausturTicketReview.digest);
  assert.deepEqual(seen,[[klausturWallet,"GET"],[klausturPublicTicket,"GET"]]);
  await assert.rejects(readKlausturPublicTicket("https://klausturkort.is/yfirlit/kaupa?code=STAKURMIDISUND",fetchImpl));
});
test("Direct current municipal checkout listing confirms current public rate without any booking",{skip:process.env.IS_KLAUSTUR_WALLET_LIVE!=="1"},async()=>{
  const b=await readKlausturPublicTicket(klausturPublicTicket,fetch);
  assert.equal(hash(b),klausturTicketReview.digest);
});
