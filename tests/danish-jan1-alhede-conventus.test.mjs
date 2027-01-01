import test from "node:test";
import assert from "node:assert/strict";
import {readAlhedeConventus,alhedeConventusArticle,alhedeConventusPage,alhedeConventusScript,alhedeConventusProof} from "../scripts/danish-alhede-conventus.mjs";
import {swimOrganiserCollector} from "../scripts/swim-organisers.mjs";
import {swimOrganiserReviews} from "../scripts/swim-organisers-reviewed.mjs";
import {readFileSync} from "node:fs";
const q=String.fromCharCode(39);
const title="SVØ - Lille Bassin - Far/Mor & Barn 2026/27";
const desc="På dette hold er der vandtilvænning gennem leg og øvelser. Derudover lærer børnene, at modtage en kollektiv besked og fastholdes i aktiviteten. Vi svømmer på tirsdage i Alhedehallernes svømmehal i Frederiks.";
const parent=`<html><head><title>Tilmelding / kontingent - Svømmeklub - Afdelinger - kkik2023</title></head><body><h1>Karup Kølvrå Idrætsklub</h1><h1>Tilmelding / kontingent Svømmeklub</h1><table class="elmrawhtml" id="Page_Layout_Elm4758461_Content"><tr><td><script src="${alhedeConventusScript.replace(/&/gu,"&amp;")}"></script></td></tr></table></body></html>`;
const uiUrl="https://www.conventus.dk/js/gruppeaktiviteter/gruppeaktiviteter.js?updated=1798803694";
const ui=`o(".con_btn_info").prop("disabled",!1);o(".con_activity_description").find(".long").show();o(".con_activity_info").siblings(".con_activity_advanced_info").show()`;
const card=`<div class="con_activity" data-age="0-3" data-date="01-09-2026/16-03-2027"><div class="con_activity_inner"><div class="con_activity_description"><div class="short"><h2>${title}</h2></div><div class="long" id="long_1"><h2>${title}</h2><p>${desc}</p></div></div><div class="con_activity_info"><div class="con_activity_price">Pris: 550 kr.</div><div class="con_activity_where">D. 01.09 - 16.03 - kl. 17:00 - 17:40</div><div class="con_activity_btns"><button type="button" class="con_btn_info" disabled aria-expanded="false" aria-controls="long_1 advanced_1">Info</button><button type="button" class="con_btn_register">Tilmeld</button></div></div><div class="con_activity_advanced_info" id="advanced_1">Deltagere: 0 - 3 år</div></div></div><script>document.write(unescape(${q}%3Cscript src="${uiUrl}"%3E%3C/script%3E${q}));</script>`;
const wrap=html=>"document.write("+q+html.replaceAll(q,"\\"+q)+q+");";
const source=wrap(card);
test("Alhede exact public embed binds venue, 0–3 age, named season, and publicly expandable detail",()=>{
  const actual=alhedeConventusArticle(parent,source,ui);
  assert.equal(actual.text,alhedeConventusProof);
  assert.equal(actual.digest,"42f85cc151aa83a2ee4aee1006630ae50969737ef622de6ea5cf69f1ca0ccbae");
  for(const [a,b,c] of [[parent.replace("2350","2351"),source,ui],[parent.replace("<td>","<td hidden>"),source,ui],
    [parent,wrap(card.replace("0-3","1-3")),ui],[parent,wrap(card.replace("0 - 3 år","1 - 3 år")),ui],
    [parent,wrap(card.replace("16-03-2027","17-03-2027")),ui],[parent,wrap(card.replace(desc,"Another pool")),ui],
    [parent,wrap(card.replace("aria-controls=\"long_1 advanced_1\"","aria-controls=\"another\"")),ui],
    [parent,wrap(card.replace("class=\"con_activity\"","class=\"con_activity\" hidden")),ui],
    [parent,wrap(card.replace("<h2>"+title,"<h2>Cancelled "+title)),ui],
    [parent,source+"document.write(unknown());",ui],[parent,source,ui.replace("disabled\",!1","disabled\",!0")],
    [parent,wrap(card.replace(uiUrl,"https://example.org/program.js")),ui]])assert.throws(()=>alhedeConventusArticle(a,b,c),/Changed Alhede/u);
});
test("Alhede bundle checks public source budget and retains exact term gate",async()=>{
  const urls=[];const docs=new Map([[alhedeConventusPage,parent],[alhedeConventusScript,source],[uiUrl,ui]]);
  const download=async u=>{urls.push(u);assert.ok(docs.has(u));return docs.get(u);};
  await assert.rejects(readAlhedeConventus(download,()=>true),/Changed Alhede public UI script/u);
  assert.deepEqual(urls,[alhedeConventusPage,alhedeConventusScript,uiUrl]);
  urls.length=0;let checks=0;
  await assert.rejects(readAlhedeConventus(download,()=>++checks===1),/budget/u);
  assert.deepEqual(urls,[alhedeConventusPage,alhedeConventusScript]);
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const c=structuredClone(seed),id="dk-alhede-hallernes-svoemmehal",s=c.facilities.find(f=>f.id===id).sections[0];
  const baby=swimOrganiserReviews.find(r=>r.url===alhedeConventusPage),classes=swimOrganiserReviews.find(r=>r.sectionId===id&&r.key==="classes");
  const api=swimOrganiserCollector([classes,baby]);const noDownload=()=>assert.fail("unexpected download");
  await api.refreshNordicSwimOrganisers({candidate:c,reviewedSeed:seed,checkedAt:"2027-01-01T11:48:00Z",canStartSource:()=>false,sharedDownload:noDownload,report:noDownload});
  assert.equal(s.amenities.babysim.available,true);assert.equal(s.amenities.babysim.source.url,alhedeConventusPage);
  assert.equal(s.amenities.classes.source.url,classes.url);
  await api.refreshNordicSwimOrganisers({candidate:c,reviewedSeed:seed,checkedAt:"2027-03-17T12:00:00Z",canStartSource:()=>false,sharedDownload:noDownload,report:noDownload});
  assert.notEqual(s.amenities.babysim?.available,true);
});
