import test from "node:test";
import assert from "node:assert/strict";
import sources from "../data/admission-sources.json" with { type: "json" };
import { refreshAdmission } from "../scripts/admission.mjs";
import { filbornaFaqPrices, filbornaNewsPrices } from "../scripts/filborna-admission.mjs";

const faq = '<p>En badentré ger tillgång till motionssim och allmänt bad under ett tillfälle.</p><p>Vuxen: 65 kr.<br>Barn: 40 kr.</p><p>Köps på plats i vår reception.</p>';
const faqHtml = (content, name = "Vad kostar entré till badet?") => '<title>Filborna Arena – simhall</title><script>window.HOMEPAGE_CONFIG = ' +
  JSON.stringify({ config: { routes: [{ path: "/vatten", config: [{ component: "zoezi-text-next", name, props: { html: content } }] }] } }) + ';</script>';
const news = {
  id: 24, title: "Staden höjer badpriserna från 1 januari 2027", published: "2026-12-22 00:00:00", slug: "staden-hojer-badpriserna-fran-1-januari-2027",
  content: '<h1>Nya badpriser från 1 januari 2027</h1><p>Från och med den 1 januari 2027 höjer Helsingborgs stad priserna för bad. Priserna gäller Filborna Arena.</p>' +
    '<p><strong>Engångsentré</strong><br>Vuxen: 75 kr<br>Ungdom: 45 kr</p><p><strong>Klippkort – 10 klipp</strong><br>Ungdom: 405 kr</p>',
};
const collect = async (id, today, fetchOfficial) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], sources, new Map(), fetchOfficial,
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, today + "T10:00:00Z", today);
  return section.admission ?? [];
};
test("Filborna reads the visible, exact FAQ answer and switches to the public named news tariff only on January 1", async () => {
  assert.deepEqual(filbornaFaqPrices(faqHtml(faq)).prices, ["Vuxen: 65 kr.", "Barn: 40 kr."]);
  assert.throws(() => filbornaFaqPrices(faqHtml(faq, "Vad kostar gym?")), /unique/);
  assert.throws(() => filbornaFaqPrices(faqHtml(faq.replace("allmänt bad", "gruppträning"))), /terms/);
  assert.deepEqual(filbornaNewsPrices(JSON.stringify([news])).prices, ["Vuxen: 75 kr", "Ungdom: 45 kr"]);
  assert.throws(() => filbornaNewsPrices(JSON.stringify([{ ...news, title: "Julpriser" }])), /announcement/);
  assert.throws(() => filbornaNewsPrices(JSON.stringify([{ ...news, content: news.content.replace("Ungdom: 45 kr", "Senior: 45 kr") }])), /Incomplete/);
  const seen = [];
  const fetchOfficial = async url => {
    seen.push(url);
    return url === "https://filbornaarena.se/vatten" ? faqHtml(faq) : JSON.stringify([news]);
  };
  assert.deepEqual((await collect("filborna-arena", "2026-12-31", fetchOfficial)).map(item => item.prices), [["Vuxen: 65 kr.", "Barn: 40 kr."], []]);
  assert.deepEqual(seen, ["https://filbornaarena.se/vatten"]);
  seen.length = 0;
  assert.deepEqual((await collect("filborna-arena", "2027-01-01", fetchOfficial)).map(item => item.prices), [[], ["Vuxen: 75 kr", "Ungdom: 45 kr"]]);
  assert.deepEqual(seen, ["https://filbornaarena.se/api/news/list/get?categories=1"]);
});

test("Rehab admission preserves eligibility and 10-visit price context and excludes unrelated activities", async () => {
  const html = '<link rel="canonical" href="https://stromstad-bad.se/rehabbassang"><main><h1>Rehabbassäng</h1><p>Bassängen är tillgänglig för dig med särskilda behov av vattenträning och rehabilitering.</p>' +
    '<h3>Entrépriser: / Klippkort 10 ggr:</h3><dl>' + [["Pensionär", "60 kr / 450 kr"], ["Vuxen", "75 kr / 595 kr"], ["Ungdom 7-19 år", "50 kr / 350 kr"], ["Barn 2-6 år", "40 kr / 300 kr"], ["Vattengympa", "89 kr / 695 kr"]]
      .map(([label, price]) => '<div><dt>' + label + '</dt> <dd>' + price + '</dd></div>').join("") + '</dl><h3>Lokalhyra</h3></main>';
  const entries = await collect("stromstads-rehabbassang", "2026-12-31", async () => html);
  assert.deepEqual(entries[0].prices, ["Pensionär 60 kr / 450 kr", "Vuxen 75 kr / 595 kr", "Ungdom 7-19 år 50 kr / 350 kr", "Barn 2-6 år 40 kr / 300 kr"]);
  assert.match(entries[0].title, /rehabilitering/);
  assert.deepEqual(await collect("stromstads-rehabbassang", "2026-12-31", async () => html.replace("särskilda behov", "simkunniga gäster")), []);
});
