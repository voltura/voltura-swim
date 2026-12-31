import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import { vaalaWinterSwimTicket as item, vaalaProduct } from "../scripts/fi-vaala-ticket.mjs";
import { applyFinnishTicketPage, applyReviewedFinnishTickets, finnishTicketPages } from "../scripts/fi-ticket-pages.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const at="2026-12-31T15:20:00.000Z";
const proof = checkedAt => ({checkedAt,venue:"872de798229c9857e0c758e8f0676a56bf52586137a5de14bad3b31922601427",listing:"c67cc280c2fdccdb40e208c5448b26a80083d25c83ccad93104359ecf58cf610",product:"392cf205df3a8e09ee3a586c1b539b5d39ce3c3e5c15030ad43c27a9438eb01d"});
function venue() {
  const section={ id:item.section, name:item.name, website:item.website,address:item.address,environment:item.environment,admission:[] };
  return {id:item.section,name:item.owner,operator:item.operator,municipalityCode:item.code,sections:[section]};
}

test("Vaalan access pass needs three fresh exact linked public sources and a matching section",()=>{
  const f=venue(), s=f.sections[0], [page]=finnishTicketPages("fi",f,at,true);
  assert.equal(page.item,item);assert.equal(applyReviewedFinnishTickets({market:"fi",facilities:[f]},at),false);
  for(const key of ["venue","listing","product","checkedAt"])assert.throws(()=>applyFinnishTicketPage(page,s,{...proof(at),[key]:"changed"},at));
  assert.deepEqual(s.admission,[]);assert.equal(applyFinnishTicketPage(page,s,proof(at),at),true);assert.deepEqual(s.admission[0].prices,["Kausimaksu 30 € (voimassa 12 kk ostohetkestä)"]);
  assert.equal(applyFinnishTicketPage(page,s,proof(at),at),false);
  s.admission[0].prices=["Changed independently"];
  const next="2026-12-31T16:00:00Z";assert.equal(applyFinnishTicketPage(page,s,proof(next),next),false);
  assert.deepEqual(s.admission[0].prices,["Changed independently"]);
  f.operator="Other";assert.equal(finnishTicketPages("fi",f,at,true).length,0);
});

test("no official Vaalan price is inferred from a failed, unrelated or incomplete booking page",async()=>{
  let calls=0;
  const context={url:item.url,html:"<title>Unrelated</title>",checkedAt:at,ordinaryDownload:true,canStartSource:()=>true,readPage:async()=>{calls++;return "";}};
  await assert.rejects(item.read(context));assert.equal(calls,0);
  await assert.rejects(item.read({...context,url:item.url+"?other"}));assert.equal(calls,0);
  assert.throws(()=>vaalaProduct('<form id="main_form" method="post"><table><tr class="product" data-unit-price="30">Avantouinti</tr></table></form>'));
});

test("Vaalan live product reflects the mandatory selected 30 EUR access pass",{skip:process.env.VOLTURA_LIVE_FI_VAALA_PRICE!=="1"},async()=>{
  const now=new Date().toISOString(), f=venue(), [page]=finnishTicketPages("fi",f,now,true);
  const readPage=u=>fetchNordicSource(u,{retries:0});
  const found=await item.read({url:item.url,html:await readPage(item.url),checkedAt:now,ordinaryDownload:true,canStartSource:()=>true,readPage});
  assert.equal(item.verify(found,now),true);assert.equal(applyFinnishTicketPage(page,f.sections[0],found,now),true);
  const html=await readPage("https://seniortek.asio.fi/onlinekalenteri/vaala/guest.php?cat=Avantouinti&jn=%25");
  assert.equal(vaalaProduct(html),true);
  for(const edit of [
    $=>$("tr.product").attr("data-unit-price","31"),
    $=>$("tr.product").attr("data-selected-quantity","0"),
    $=>$("tr.product").attr("data-product-code","KUNTOSALI"),
    $=>$("tr.product .product-description").text("Voimassa 6kk ostohetkestä."),
  ]) {const $=load(html);edit($);assert.throws(()=>vaalaProduct($.html()));}
});
