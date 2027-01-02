import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {nesFullTariffUrl141,nesFullTariffEvidence141,readNesFullTariff141,nesTariffUrl} from "../scripts/norwegian-framsikt-tariff-source.mjs";
import {nordicTicketReviews,applyNordicTicketReview,recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
const rules=nordicTicketReviews.get("no-nes-svommehall");
const rule=rules.find(x=>x.url===nesFullTariffUrl141),old=rules.find(x=>x.url===nesTariffUrl);
const at="2027-01-02T09:00:00Z";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const owner=seed.facilities.find(f=>f.id===rule.sectionId);
const municipal='<main><h1>Priser, avgifter og gebyrer</h1><h2>Vedtatt gebyrliste 2027</h2><a href="'+nesFullTariffUrl141+'">Gebyrliste Framsikt</a></main>';
const title={documentTitle1:"Økonomiplan 2027-2030 med budsjett 2027",documentTitle2:""};
const definitions=[
  ["t-87","Enkeltbillett","14090",[
    ["Barn 3 - 17 år enkeltbillett","Pris per billett","87","90","3","3%"],
    ["Student / honnør enkeltbillett","Pris per billett","122","130","8","7%"],
    ["Voksen enkeltbillett","Pris per billett","158","165","7","4%"]]],
  ["t-90","Familiebillett","14097",[
    ["Familiebillett (2 voksen og 2 barn) helårskort","Pris per år","8 706","9 100","394","5%"],
    ["Familiebillett (2 voksene og 2 barn)","Pris per familie pr. gang","399","420","21","5%"],
    ["Familiebillett (tillegg per ekstra barn utover 2 barn)","Pris per barn utover 2 barn","77","80","3","4%"],
    ["Familiebillett halv år (2 voksene og 2 barn)","Familie halvår","5 890","6 155","265","4%"]]],
  ["t-93","Halvårskort","14091",[
    ["Barn 3 - 17 år halvårskort","Pris per halvår","1 275","1 335","60","5%"],
    ["Student / honnør halvårskort","Pris per halvår","1 898","1 999","101","5%"],
    ["Voksen halvårskort","Pris per halvår","2 407","2 525","118","5%"]]],
  ["t-96","Helårskort","14092",[
    ["Barn 3 - 17 år helårskort","Pris per år","2 111","2 225","114","5%"],
    ["Student / honnør helårskort","Pris per år","3 448","3 625","177","5%"],
    ["Voksen helårskort","Pris per år","4 233","4 450","217","5%"]]],
  ["t-99","Klippekort","14093",[
    ["Barn 3 - 17 år klippekort - 12 klipp","Pris per klippekort","806","850","44","5%"],
    ["Barn 3 - 17 år klippekort - 25 klipp","Pris per klippekort","1 550","1 625","75","5%"],
    ["Student / honnør klippekort - 12 klipp","Pris per klippekort","1 280","1 350","70","5%"],
    ["Student / honnør klippekort - 25 klipp","Pris per klippekort","2 407","2 525","118","5%"],
    ["Voksen klippekort - 12 klipp","Pris per klippekort","1 607","1 680","73","5%"],
    ["Voksen klippekort - 25 klipp","Pris per klippekort","2 999","3 150","151","5%"]]],
  ["t-102","Morgensvømming fra kl. 06 til kl. 12","14094",[
    ["Barn 3 - 17 år","Pris per billett","77","80","3","4%"],
    ["Barn 3 - 17 år","Pris per år","1 785","1 870","85","5%"],
    ["Student / honnør","Pris per billett","107","112","5","5%"],
    ["Student / honnør helårskort","Pris per år","2 785","2 935","150","5%"],
    ["Voksen","Pris per billett","133","140","7","5%"],
    ["Voksen helårskort","Pris per år","3 427","3 600","173","5%"]]],
  ["t-105","Månedskort","14096",[
    ["Barn 3 - 17 år månedskort","Pris per månedskort","408","430","22","5%"],
    ["Student / honnør månedskort","Pris per månedskort","576","605","29","5%"],
    ["Voksen månedskort","Pris per månedskort","699","735","36","5%"]]],
  ["t-108","Tilgang til sauna","14095",[
    ["Billett voksen","Pris per billett","77","80","3","4%"],
    ["Månedskort sauna","Pris per mnd","408","430","22","5%"]]],
];
const tableName=id=>"feemangementcitylevel-4983-"+id;
const chapter='<section id="t-83" tooltiptext="Nes svømmehall"><div role="heading">Nes svømmehall</div></section>'+definitions.map(([id,label,ref])=>'<section id="'+id+'" tooltiptext="'+label+'"><div role="heading">'+label+'</div><div type="table" dataid="/summary/feesmanagemant/'+tableName(ref)+'"></div></section>').join("");
const columns=["Gebyr","Enhet","Sats 2026","Sats 2027","Endring i kr","Endring i %","Trendpil","Merknad"];
const tables=()=>definitions.map(([, ,ref,rows])=>({caption:"Gebyrliste",tableName:tableName(ref),type:"table",column:columns.map((title,i)=>({title,field:"column"+i})),
  data:rows.map(row=>Object.fromEntries([...row,"",""].map((x,i)=>["column"+i,'<span class="content2 '+(i>=2&&i<=5?"right":"left")+'">'+x+'</span>'])))}));
const evidence=(m=municipal,ch=chapter,t=tables())=>nesFullTariffEvidence141(m,title,ch,t);
test("Nes full adopted 2027 exact 30 rows, venue chain, year columns, and public municipal link",()=>{
  assert.equal(definitions.reduce((n,x)=>n+x[3].length,0),30);
  const bytes=evidence();assert.equal(createHash("sha256").update(bytes).digest("hex"),rule.digest);
  for(const p of rule.proofs)assert.ok(bytes.toString().includes(p),p);
  assert.throws(()=>evidence(municipal.replace("Vedtatt gebyrliste","Forslag gebyrliste")));
  assert.throws(()=>evidence(municipal,chapter.replaceAll("Nes svømmehall","Nes kulturhus")));
  assert.throws(()=>evidence(municipal,chapter.replace("t-90","t-91")));
  assert.throws(()=>evidence(municipal,chapter,tables().slice(0,7)));
  const wrong=tables();wrong[7].column[3].title="Sats 2028";assert.throws(()=>evidence(municipal,chapter,wrong));
  const edited=tables();edited[6].data[0].column3='<span class="content2 right">431</span>';assert.notEqual(createHash("sha256").update(evidence(municipal,chapter,edited)).digest("hex"),rule.digest);
});
test("Nes exact historical receipt replaced, independent product stays and old edition no longer renews",()=>{
  const facility=structuredClone(owner),section=facility.sections[0],entry={facility:owner,section:owner.sections[0]};
  section.admission=[structuredClone(rule.previous)];
  const before=structuredClone(section);
  assert.ok(applyNordicTicketReview("no",facility,section,entry,at));
  assert.deepEqual(section.admission,[{url:rule.url,checkedAt:rule.checkedAt,...rule.offer}]);
  before.admission=section.admission;assert.deepEqual(section,before);
  assert.ok(!nordicReviewedArticles("no",facility,at,true).some(p=>p.rules.includes(old)));
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(rule));assert.equal(page.readDocument,readNesFullTariff141);
  applyNordicReviewedArticle(page,section,evidence(),at);
  assert.equal(section.admission[0].checkedAt,at);
  section.admission=[{...rule.previous,url:section.website}];const independent=structuredClone(section.admission);
  assert.equal(recordNordicTicket(section,rule,{url:rule.url,checkedAt:at},true),false);
  assert.deepEqual(section.admission,independent);
  assert.ok(!nordicReviewedArticles("no",facility,rule.until,true).some(p=>p.rules.includes(rule)));
});
