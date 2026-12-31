import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { refreshAdmission } from "../scripts/admission.mjs";
const rules = JSON.parse(readFileSync(new URL("../data/admission-sources.json", import.meta.url), "utf8"));
const collect = async (id, pages) => {
  const section = { id };
  await refreshAdmission([{ name: id, sections: [section] }], rules, new Map(), async url => pages[url] ?? "",
    async (_label, action) => { try { return await action(); } catch { return undefined; } }, "2026-12-31T11:14:36Z", "2026-12-31");
  return section.admission ?? [];
};

test("Storfors resident-only private rental does not charge the separately described club swim", async () => {
  const id = "storfors-simbassang", url = rules[id][0].url;
  const html = `<main class="pagecontent"><h2>Simbassäng</h2><p>Storfors kommun har en liten simbassäng. Bassängen används i första hand av skolan för simundervisning. Det går även bra för kommuninvånarna att hyra bassängen via Bokamera (länk finns längst ner på sidan) till en kostnad på 300 kronor per timme. På torsdagar erbjuder Filipstads simklubb motionssim klockan 19.00-20.00 under terminstid (ej under skollov).</p><h3>Vattenmotion</h3><p>Avgiften är 560 kronor för tolv tillfällen.</p></main>`;
  assert.deepEqual((await collect(id, { [url]: html }))[0].prices, ["Bassänghyra för kommuninvånare – 300 kronor per timme via Bokamera"]);
  assert.deepEqual(await collect(id, { [url]: html.replace("kommuninvånarna", "föreningar") }), []);
});

test("Oasen memberships keep annual, senior and family eligibility separate from day admission", async () => {
  const id = "oasen-bad-motion-kungsholmen", url = rules[id][0].url, family = rules[id].at(-1).url;
  const html = `<div id="c3879"><p>CLUB OASEN</p><p>Trygghetsmedlemskap 12 månader<br>5.690:- (autogiro 569-/mån)<br>Basmedlemskap 12 månader<br>5.190:- (autogiro 469:-/mån)</p><p>Med vårt autogiroupplägg kan medlemskapet betalas per månad under perioden. I båda medlemskapen ingår motionssim samt familjesim.</p><p>18 års åldersgräns.</p></div>
  <div id="c3363"><p>CLUB SENIOR</p><p>Trygghetsmedlemskap 12 månader<br>5.390:- (autogiro 480:-/mån)<br>Basmedlemskap 12 månader<br>4.890:- (autogiro 440:-/mån)</p><p>All träning för Club Senior medlemskap sker på: Vardagar mellan kl 06.30-11.00 samt kl 14.00-17.00.</p></div>
  <div id="c3827"><p>CLUB UNGDOM</p><p>Ungdomsmedlemskap 12 månader<br>4.690:-</p><p>Träning för dig som är mellan 15 och 17 år</p></div>
  <div id="c4918"><p>GRAVIDITETSMEDLEMSKAP</p><p>Månadskort för gravida<br>550:- per månad</p><p>Till dig som är gravid erbjuder vi ett månadskort som gäller fram till förlossningen. Motionssimning ingår enligt bassängschema.</p><h1>CLUB STUDENT</h1><p>Medlemskap för studenter 12 månader</p><p>5.190:- Trygghetsmedlemskap</p><p>4.690:- Basmedlemskap</p></div>`;
  const pool = `<div class="module text"><p>Endast medlemmar (årsmedlemskap) får delta på familjesim, dvs det är<br>inte möjligt att köpa dagsentré eller<br>provträningsvecka för att delta på familjesim.</p></div>`;
  const rows = await collect(id, { [url]: html, [family]: pool });
  assert.deepEqual(rows.map(row => row.prices.length), [1,1,1,1,2,0]);
  assert(rows[1].terms[0].includes("06.30-11.00"));
  assert(rows[5].terms[0].includes("inte möjligt att köpa dagsentré"));
  assert.equal((await collect(id, { [url]: html.replace("CLUB SENIOR", "PRESENTKORT"), [family]: pool })).some(row => row.title.startsWith("Club Senior")), false);
});
