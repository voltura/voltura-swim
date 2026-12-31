import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { finnishMissingTickets, ykslammiTicketArticle, ykslammi2027TicketArticle } from "../scripts/fi-missing-tickets.mjs";
import { finnishTicketPages, applyFinnishTicketPage, applyReviewedFinnishTickets } from "../scripts/fi-ticket-pages.mjs";
const item = finnishMissingTickets.find(row => row.section === "fi-ykslammin-talviuimapaikka-hausjarvi" && row.from === "2027-01-01");
const old = finnishMissingTickets.find(row => row.section === item.section && row !== item);
const at = "2026-12-31T21:59:59Z", next = "2026-12-31T22:00:00Z";
const html = read(new URL("./fixtures/fi-ykslammi-tickets-2026-12-31/price.projected.html", import.meta.url), "utf8");
const news = '<title>Avantokausi on käynnissä | Ryttylän Kiri</title><link rel="canonical" href="/uutiset.html?259322"><div class="ksk_middle_area" id="content"><div class="news_item"><h1>Avantokausi on käynnissä</h1><p>12.11.2026 Uusi avantouinti kausi on aloitettu. Joulukahvit ja viimeinen kerta on 17.12.2026. Vuoden 2027 ensimmäiset avantouinnit on torstaina 7.1 klo 17-20. Avantokausi jatkuu niin kauan kuin väkeä riittää. Huomiothan, että vuonna 2027 avantouintihinnat nousevat: Kertamaksu 7€, 10-kortti 45€ (jäsenet), ja 60€ (ei jäsenet) Rauhallista joulun aikaa ja hyvää uutta vuotta 2027! Tervetuloa jälleen uuteen vuoteen!</p></div></div>';
function destination() {
  const section = { id: item.section, name: item.name, website: item.website, address: item.address, environment: item.environment };
  const facility = { id: item.section, name: item.owner, operator: item.operator, municipalityCode: item.code, sections: [section] };
  return { section, facility };
}
test("Ykslammi old tariff is not refreshed into the 2027 season", () => {
  const {section, facility} = destination();
  assert.ok(ykslammiTicketArticle(html));
  assert.throws(()=>ykslammiTicketArticle(html.replace("6€/krt/hlö","7€/krt/hlö")));
  assert.throws(()=>ykslammiTicketArticle(html.replace('id="content"','id="content" hidden')));
  assert.equal(finnishTicketPages("fi", facility, at, true).some(p=>p.item===old),false);
  assert.equal(finnishTicketPages("fi", facility, at, true).some(p=>p.item===item),false);
  assert.equal(applyReviewedFinnishTickets({market:"fi", facilities:[facility]}, at),false);
  assert.equal(section.admission,undefined);
});
test("Ykslammi dated public notice admits exact prior or empty tariff only after New Year", () => {
  assert.ok(ykslammi2027TicketArticle(news));
  for(const initial of [undefined, old.updated.map(row=>({...row,url:old.url,checkedAt:old.checkedAt}))]) {
    const {section, facility} = destination();
    if (initial) section.admission=initial;
    assert.equal(applyReviewedFinnishTickets({market:"fi", facilities:[facility]}, next),false);
    const page = finnishTicketPages("fi", facility, next, true).find(p=>p.item===item);
    assert.ok(page);
    assert.throws(()=>applyFinnishTicketPage(page,section,news,at));
    assert.throws(()=>applyFinnishTicketPage(page,section,news.replace("Kertamaksu 7€","Kertamaksu 6€"),next));
    assert.throws(()=>applyFinnishTicketPage(page,section,news.replace('class="news_item"','class="news_item" hidden'),next));
    assert.equal(applyFinnishTicketPage(page,section,news,next),true);
    assert.deepEqual(section.admission,item.updated.map(row=>({...row,url:item.url,checkedAt:next})));
    assert.equal(finnishTicketPages("fi", facility, "2027-04-01T00:00:00Z", true).some(p=>p.item===item),false);
    assert.equal(finnishTicketPages("fi", {...facility, operator:"Other"}, next, true).length,0);
  }
});
