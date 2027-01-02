import test from "node:test";
import assert from "node:assert/strict";
import {parseActicFriskvagen159,parseSundinskaRbu159,parseObbolaBuddy159,parseSaroStay159,parsePalomaOffer159,scopedAdmissionRules159,scopedAdmissionVenue159,collectScopedAdmission159} from "../scripts/swedish-scoped-admission159.mjs";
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

const buddyId="obbolabadet",buddy="https://www.umea.se/omsorgochstod/funktionsnedsattning/fritidsaktiviteterochmotesplatser/kompiskortet.4.1c16b00a1742340e02e2446.html";
const faq=buddy.replace("kompiskortet.4.1c16b00a1742340e02e2446.html","kompiskortet/fragorochsvaromkompiskortet.4.4ff54ec174f999469cd2b.html");
const obbola="https://www.umea.se/upplevaochgora/idrottmotionochfriluftsliv/simhallarbadhusutebassanger/obbolabadet.4.27a2de8b172da059ace1c50.html";
const buddyHtml=html("Kompiskortet - Umeå kommun","Kompiskortet","<p>två personer till priset av en. En vän kan följa med helt gratis. Du som bor i Umeå kommun och har ett LSS-beslut. Det finns ingen åldersgräns för medföljande kompis.</p><ul><li>Baden, på de kommunala baden i Umeå gäller Kompiskortet på inträde:<ul><li><a href='"+obbola+"'>Obbolabadet</a></li></ul></li></ul>",buddy);
const faqHtml=html("Frågor och svar om Kompiskortet - Umeå kommun","Frågor och svar om Kompiskortet","<p>Innehavare kan bjuda med en kompis gratis. Inget ändrat avtal om ledsagare/assistent utan extra kostnad.</p>",faq);
const obbolaHtml=html("Obbolabadet - Umeå kommun","Obbolabadet","<p>Obbolabadet är ett tempererat utebad. Linjevägen 96.</p>",obbola);
test("Kompiskort benefit only applies to exact named listed Obbolabadet and paid cardholder, not a universal fee waiver",async()=>{
 const rule=scopedAdmissionRules159[buddyId];assert.equal(scopedAdmissionVenue159(buddyId,buddyId,rule),buddyId);assert.equal(scopedAdmissionVenue159(buddyId,"wrong",rule),undefined);
 const result=parseObbolaBuddy159(buddyHtml,faqHtml,obbolaHtml);assert.match(result.prices[0],/när kortinnehavaren betalar entrén/);
 assert.match(result.terms[0],/inte gratis allmän badentré/);assert.match(result.terms[1],/LSS-beslut/);assert.match(result.terms[2],/ändrar inte.*avtal om ledsagare/);
 for(const changed of [buddyHtml.replace("Obbolabadet</a>","Vallabadet</a>"),buddyHtml.replace(obbola,"https://www.umea.se/other"),buddyHtml.replace("gäller Kompiskortet på inträde","gäller inte badet"),buddyHtml.replace("<a href=","<a hidden href="),buddyHtml.replace("två personer till priset av en","alla badar gratis")])assert.throws(()=>parseObbolaBuddy159(changed,faqHtml,obbolaHtml));
 assert.throws(()=>parseObbolaBuddy159(buddyHtml,faqHtml.replace("kompis gratis","kompis mot avgift"),obbolaHtml));
 assert.throws(()=>parseObbolaBuddy159(buddyHtml,faqHtml,obbolaHtml.replace("Linjevägen 96","Other road")));
 await assert.rejects(collectScopedAdmission159(rule,async()=>buddyHtml,"2027-07-01"));
});

const saro="https://sarohus.se/saro-kalla-spa/",saroPackages="https://sarohus.se/spapaket/",saroDay="https://sarohus.se/dagspa/";
const included="1 spaentré per bokat dygn ingår. Kan infalla på ankomst eller avresedagen. I mån av plats kan mer tid bokas på hotellet.";
const saroHtml=html("Säröhus","Spa &amp; relax – Särö Källa","<p>Gäller endast övernattande gäster "+included+"</p>",saro);
const packagesHtml=html("Alla paket - Säröhus","Spapaket, golfpaket, weekend på västkusten","<p>Som boende gäst har du tillgång till Särö Källa Spa. "+included+"</p>",saroPackages);
const dayHtml=html("Dagspa på Säröhus","Dagspa &amp; Kvällspa","<p>Åldersgränsen för Dagspa är 18 år.</p>",saroDay);
test("Särö Källa includes only one spa entry per booked hotel night, not general public admission",()=>{
 const r=parseSaroStay159(saroHtml,packagesHtml,dayHtml);assert.match(r.prices[0],/Övernattande gäster: en spaentré per bokat dygn ingår/);
 assert.match(r.terms[2],/ordinarie dag- och kvällsentré är inte bekräftat/);
 for(const changed of [saroHtml.replace("1 spaentré","2 spaentréer"),saroHtml.replace("övernattande gäster","alla gäster"),saroHtml.replace("<p>","<p hidden>")])assert.throws(()=>parseSaroStay159(changed,packagesHtml,dayHtml));
 assert.throws(()=>parseSaroStay159(saroHtml,packagesHtml.replace("Som boende gäst","Som besökande gäst"),dayHtml));
});
const palomaBook="https://book.thedockhotel.se/?wid=f6aee12c-7782-4441-afab-4a21d947a71f";
const palomaHtml=html("Spa i Södertälje | Paloma Pool Club &amp; Spa på The Dock öppnar 3 juli 2026","Palomapool club &amp; Spa","<p>Just nu erbjuder vi Spapaket från 950 kr per person samt spaentré 2 för 1 på utvalda datum.</p><p>Spaentrén ger tillgång till hela spaområdet under den bokade tiden.</p><a href='"+palomaBook+"'>2 för 1 på Spaentré</a>");
const palomaDayHtml=html("Day Spa","Day Spa","<p>Tre timmar av stillhet, rörelse och återhämtning på Paloma Pool Club &amp; Spa. Måndag–torsdag kl. 15.00–18.00 med en exklusiv prisförmån på 50 %. Med koden WELLNESS50.</p><a href='"+palomaBook+"'>Boka dagsspa</a>");
test("Paloma selected spa discounts require exact named venue, day, time, offer and booking route, no hotel package rate",async()=>{
 const r=parsePalomaOffer159(palomaHtml,palomaDayHtml);assert.equal(r.prices.length,2);assert.match(r.prices[1],/50 %.*WELLNESS50.*15.00–18.00/);assert.doesNotMatch(JSON.stringify(r),/950/);
 for(const changed of [palomaHtml.replace("spaentré 2 för 1","spaentré 3 för 2"),palomaHtml.replace("<a href=","<a hidden href="),palomaHtml.replace(palomaBook,"https://www.thedockhotel.se/other")])assert.throws(()=>parsePalomaOffer159(changed,palomaDayHtml));
 assert.throws(()=>parsePalomaOffer159(palomaHtml,palomaDayHtml.replace("50 %","25 %")));
 await assert.rejects(collectScopedAdmission159(scopedAdmissionRules159["paloma-pool-club-spa"],async()=>palomaHtml,"2027-02-01"));
});
