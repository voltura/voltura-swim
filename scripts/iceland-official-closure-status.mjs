import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { readSourceResponse } from "./source-response.mjs";
import { dateIn, ICELAND_TZ } from "./iceland-pool-hours-shared.mjs";
import { heidarborgNotice, heidarborgClosure, heidarborgStatus } from "./heidarborg-reopening-notice.mjs";

const beerSpa = Object.freeze({ id: "is-bjorbodin", url: "https://www.bjorbodin.is/" });
const reykholt = Object.freeze({ id: "is-reykholtslaug", url: "https://www.blaskogabyggd.is/is/thjonusta/ithrottir-og-utivist/ithrottamidstodvar-og-sundlaugar-1" });
const hraunsnef = Object.freeze({ id: "is-hraunsnef-natturubod", url: "https://www.hraunsnef.is/opening-hours" });

export const icelandOfficialClosures = Object.freeze([beerSpa, reykholt, hraunsnef, heidarborgNotice]);

const normalize = text => text.replace(/\s+/gu, " ").trim();
const exact = ($, selector, text) => $(selector).filter((_, node) =>
  isVisibleIcelandEvidence($,node) && normalize($(node).text()) === text).length === 1;

export async function fetchIcelandOfficialClosure(descriptor, checkedAt, fetchImpl = globalThis.fetch) {
  const official = icelandOfficialClosures.find(({ id, url }) => descriptor?.id === id && descriptor?.url === url);
  if (!official || !Number.isFinite(Date.parse(checkedAt))) throw new Error("Unknown Iceland closure source or check time");
  const response = await fetchImpl(official.url, {
    redirect: "manual", signal: AbortSignal.timeout(15000), headers: { accept: "text/html" },
  });
  const type = response.headers.get("content-type") ?? "";
  const rawAge = response.headers.get("age") ?? "0";
  const age = /^[0-9]+$/u.test(rawAge) ? Number(rawAge) : NaN;
  if (response.url !== official.url || !/^text\/html(?:[;\s]|$)/iu.test(type) ||
      !Number.isFinite(age) || age < 0 || age >= 10800 ||
      (response.status !== 200 && !(official === beerSpa && response.status === 401))) {
    await response.body?.cancel();
    throw new Error("Unexpected Iceland closure source response");
  }
  const html = await readSourceResponse(response, "html");
  const $ = load(assertVisibleIcelandHoursDocument(html));
  const closure = { url: official.url, ongoing: true };
  if (official === beerSpa) {
    // The operator posts a public announcement on its password landing page.
    // No password, private page, alternate URL, or credentials are requested.
    if (!exact($, "h1", "Welcome to Bjórböðin") ||
        !exact($, '[data-slice-type="body"] > p', "Bjórböðin Spa is currently undergoing some exciting changes and is temporarily closed.")) {
      throw new Error("Bjórböðin closure announcement changed");
    }
    closure.text = "Bjórböðin eru lokuð tímabundið. Enginn enduropnunardagur hefur verið tilkynntur.";
  } else if (official === reykholt) {
    if (!exact($, "h1", "Íþróttamiðstöðvar og sundlaugar") ||
        !exact($, ".entryContent > p", "Í íþróttamiðstöðinni í Reykholti má finna útisundlaug með rennibraut og heitum pottum, kalt ker, líkamsræktaraðstöðu og íþróttasal.") ||
        !exact($, ".entryContent > p", "Athugið að vegna framkvæmda við endurnýjun sundlaugarsvæðisins í Reykholti er sundlaugin og líkamsræktin lokuð. Íþróttahús er opið.")) {
      throw new Error("Reykholt pool and gym closure announcement changed");
    }
    closure.text = "Sundlaugin og líkamsræktin í Reykholti eru lokaðar vegna framkvæmda. Íþróttahúsið er opið.";
    closure.unavailableAmenities = ["gym"];
  } else if (official === heidarborgNotice) {
    if (Date.parse(checkedAt) < Date.parse(heidarborgNotice.checkedAt) ||
        !exact($, "h1", "Heiðarborg – opnun íþróttamannvirkja fram undan") ||
        !exact($, ".entryInfo .date", "30. desember 2026") ||
        !exact($, ".entryContent > p", "Stefnt er að því að opna líkamsræktaraðstöðu og sundlaug, auk þess að hefja almenna íþrótta- og æfingastarfsemi í húsinu, þegar líður á janúarmánuð. Nákvæm tímasetning opnunar ræðst meðal annars af því hvernig tekst að manna starfsemina og ganga frá þeim atriðum sem enn standa út af. Opnun heitu pottanna verður á síðari stigum.") ||
        !exact($, ".entryContent > p", "Opnun líkamsræktaraðstöðunnar og sundlaugarinnar fyrir almenning, sem og upphaf almennrar íþrótta- og æfingastarfsemi, verður kynnt sérstaklega með fréttatilkynningu um leið og tímasetningar liggja fyrir. Samhliða verða veittar upplýsingar um opnunartíma og fyrirkomulag starfseminnar.")) {
      throw new Error("Heiðarborg reopening announcement changed");
    }
    // The dated announcement can remain online even after a future reopening.
    // Rechecking the archive must not extend the original status freshness.
    return {closure:heidarborgClosure(),status:heidarborgStatus()};
  } else {
    const baths = $("h2").filter((_, node) => isVisibleIcelandEvidence($,node) && normalize($(node).text()) === "🛁 Náttúruböð");
    if (baths.length !== 1 || !normalize(baths.parent().text()).endsWith("Desember & janúar Lokað")) {
      throw new Error("Hraunsnef bathing closure row changed");
    }
    delete closure.ongoing;
    closure.text = "Lokað í desember og janúar.";
    const today = dateIn({ checkedAt }, ICELAND_TZ);
    const year = Number(today.slice(0, 4));
    const winterStartYear = today.slice(5, 7) === "01" ? year - 1 : year;
    closure.from = `${winterStartYear}-12-01`;
    closure.to = `${winterStartYear + 1}-01-31`;
  }
  // Cached evidence must not gain a new freshness window on each fetch.
  const evidenceAt = age ? new Date(Date.parse(checkedAt) - age * 1000).toISOString() : checkedAt;
  return { closure, status: { url: official.url, checkedAt: evidenceAt } };
}
