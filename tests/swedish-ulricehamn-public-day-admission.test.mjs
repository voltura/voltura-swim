import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "cheerio";
import { ulricehamnPublicDayAdmission, ulricehamnPublicSauna } from "../scripts/swedish-public-kallbad.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import rules from "../data/admission-sources.json" with { type: "json" };

const id = "ulricehamns-kallbadhus";
const url = "https://ulricehamnskallbad.se/kallbadhuset/";
const stamp = "2026-12-31T20:48:02.456Z";
const source = {url,checkedAt:stamp};
const title = "Välkommen till kallbadhuset";
const hours = "Kallbadhuset är öppet för alla, året runt, varje dag kl. 06.00–22.00.";
const access = "Du behöver inte vara medlem för att besöka oss. Vid entrén finns en kortläsare där du enkelt får tillträde med årskort, förbetalt badkort eller vanligt betalkort.";
const door = "Kallbadhuset är öppet för alla. Vid entrén finns en kortläsare där du kan få tillträde med årskort, förbetalt badkort eller vanligt betalkort.";
const nonmember = "Du behöver inte vara medlem i Ulricehamns Kallbadhusförening för att besöka kallbadhuset.";
const fee = "Ett enstaka besök kostar 85 kr och betalas enkelt med vanligt betalkort i kortläsaren vid entrén.";
const page = '<html><head><title>Kallbadhuset – Ulricehamns Kallbadhusförening</title><link rel="canonical" href="' + url +
  '"></head><body><main><article><div class="entry-content"><h1>' + title + '</h1>' +
  [hours,access,door,nonmember,fee].map(text => "<p>" + text + "</p>").join("") + '</div></article></main></body></html>';
const priorPage = page.replace("<p>"+door+"</p>","").replace("<p>"+nonmember+"</p>","")
  .replace("<p>"+fee+"</p>","<p>Alla dagar, året runt. Kl. 06.00–22.00.</p>");
const read = html => ulricehamnPublicSauna(load(html), undefined, source);
const ticket = html => ulricehamnPublicDayAdmission(load(html), source);

test("Ulricehamn replacement article retains exact current year-round public bathing and one named visitor tariff", () => {
  const expected = Array.from({length:7},()=>[{start:360,end:1320}]);
  assert.deepEqual(read(page).hours[0].week, expected);
  assert.deepEqual(read(priorPage).hours[0].week, expected);
  assert.deepEqual(ticket(page), {prices:["Ett enstaka besök – 85 kr"],terms:["Betalas enkelt med vanligt betalkort i kortläsaren vid entrén."]});
  assert.deepEqual(ticket(page.replace("85 kr","95 kr")).prices, ["Ett enstaka besök – 95 kr"]);
  assert.throws(()=>ticket(priorPage),/Missing Ulricehamn public single-visit tariff/u);
});

test("Ulricehamn second exact editorial edition independently states matching hours and nonmember admission", () => {
  const alternate = page.replace("<p>"+access+"</p>", "<p>Kl. 06.00–22.00 – alla dagar, året runt.</p>")
    .replace("<p>"+hours+"</p>", "<p>Välkommen till Ulricehamns kallbadhus.<br>"+hours+"<br>Varmt välkommen!</p>");
  assert.deepEqual(read(alternate).hours[0].week, Array.from({length:7},()=>[{start:360,end:1320}]));
  assert.deepEqual(ticket(alternate), {prices:["Ett enstaka besök – 85 kr"],terms:["Betalas enkelt med vanligt betalkort i kortläsaren vid entrén."]});
  for (const html of [
    alternate.replace("Kl. 06.00–22.00 – alla dagar", "Kl. 06.00–17.00 – alla dagar"),
    alternate.replace("Kallbadhuset – Ulricehamns Kallbadhusförening", "Restaurangen"),
    alternate.replace("<p>Kl. 06.00", "<p hidden>Kl. 06.00"),
    alternate.replace("<p>"+door, "<p hidden>"+door),
    alternate.replace("<p>"+nonmember, "<p hidden>"+nonmember),
    alternate.replace("<p>"+fee, "<p hidden>"+fee),
    alternate.replace(fee,fee+"</p><p>"+fee.replace("85 kr","95 kr")),
    alternate.replace(fee,fee+"</p><p>Endast medlemmar. Kl. 12.00–13.00"),
    alternate.replace(fee,fee+"</p><p>Du behöver vara medlem för att besöka oss."),
    alternate.replace(fee,fee+"</p><p>Alla dagar, året runt. Kl. 06.00–17.00."),
    alternate.replace(fee,fee+"</p><p>Kl. 06.00–22.00 – alla dagar, året runt."),
  ]) {
    assert.throws(()=>read(html),/Ulricehamn/u);
    assert.throws(()=>ticket(html),/Ulricehamn/u);
  }
});

test("Ulricehamn fails closed on changed source or programme, missing/hidden access, and conflicting prices", () => {
  for (const html of [
    page.replace(url,"https://example.test/other/"),
    page.replace(title,"Välkommen till restaurangen"),
    page.replace(hours,hours.replace("22.00","17.00")),
    page.replace(access,access.replace("inte vara medlem","vara medlem")),
    page.replace(door,door.replace("öppet för alla","öppet för medlemmar")),
    page.replace("<p>"+nonmember,"<p hidden>"+nonmember),
    page.replace("<p>"+fee,"<p hidden>"+fee),
    page.replace(fee,fee+"<p>"+fee.replace("85 kr","95 kr")+"</p>"),
    page.replace(fee,fee.replace("vanligt betalkort","medlemskort")),
    page.replace(fee,fee+"</p><p>Alla dagar, året runt. Kl. 06.00–17.00."),
    page.replace("</head>",'<link rel="canonical" href="'+url+'"></head>'),
  ]) {
    assert.throws(()=>read(html),/Ulricehamn/u);
    assert.throws(()=>ticket(html),/Ulricehamn/u);
  }
  assert.throws(()=>ticket(page.replace("Ett enstaka besök kostar","Ett årskort kostar")),/Ulricehamn/u);
  assert.throws(()=>ulricehamnPublicDayAdmission(load(page),{url:"https://example.test/other/"}),/Ulricehamn/u);
});

test("current day admission uses the same article source while separate membership proof is preserved; no tariff expiry inferred", async () => {
  const [member,day] = rules[id];
  assert.equal(day.url,url);
  assert.equal(member.title,"Årskort för bad och bastu");
  const membership = { title:member.title,url:member.url,checkedAt:"2026-12-31T20:38:00.777Z",scope:"Årskort",
    prices:["Januari–mars – 1 300 kr – Till och med 31 december samma år","April-september – 1 000 kr – Till och med 31 december samma år",
      "Oktober-december – 1 300 kr – Till och med 31 december nästkommande år",
      "Ordinarie pris för ungdomar upp till 19 år är 850 kr. Reducerat pris kan förekomma beroende på när under året kortet köps. Kontakta föreningen för aktuellt pris."],
    terms:["Årskortet är personligt och ger tillgång till bad och bastu under kortets giltighetstid. Medlemskap i Ulricehamns Kallbadhusförening ingår i priset."] };
  for (const today of ["2026-12-31","2027-01-01"]) {
    const section = {id}; const at=today === "2026-12-31" ? stamp : today+"T12:00:00Z"; const calls=[];
    await refreshAdmission([{name:id,sections:[section]}],{[id]:rules[id]},new Map([[id,{admission:[membership]}]]), async address=>{
      calls.push(address);
      if(address===url)return page;
      throw Error("no simulated member refresh");
    },async(_,fn)=>{try{return await fn()}catch{return undefined}},at,today);
    assert.deepEqual(new Set(calls),new Set([member.url,url]));
    assert.deepEqual(section.admission[0],membership);
    assert.deepEqual(section.admission[1],{title:day.title,url,checkedAt:at,
      prices:["Ett enstaka besök – 85 kr"],terms:["Betalas enkelt med vanligt betalkort i kortläsaren vid entrén."]});
  }
});
