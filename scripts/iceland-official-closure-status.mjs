import { load } from "cheerio";
import { readSourceResponse } from "./source-response.mjs";

const beerSpa = Object.freeze({ id: "is-bjorbodin", url: "https://www.bjorbodin.is/" });
const reykholt = Object.freeze({ id: "is-reykholtslaug", url: "https://www.blaskogabyggd.is/is/thjonusta/ithrottir-og-utivist/ithrottamidstodvar-og-sundlaugar-1" });

export const icelandOfficialClosures = Object.freeze([beerSpa, reykholt]);

const normalize = text => text.replace(/\s+/gu, " ").trim();
const exact = ($, selector, text) => $(selector).filter((_, node) => normalize($(node).text()) === text).length === 1;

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
  const $ = load(await readSourceResponse(response, "html"));
  const closure = { url: official.url, ongoing: true };
  if (official === beerSpa) {
    // The operator posts a public announcement on its password landing page.
    // No password, private page, alternate URL, or credentials are requested.
    if (!exact($, "h1", "Welcome to Bjórböðin") ||
        !exact($, '[data-slice-type="body"] > p', "Bjórböðin Spa is currently undergoing some exciting changes and is temporarily closed.")) {
      throw new Error("Bjórböðin closure announcement changed");
    }
    closure.text = "Bjórböðin eru lokuð tímabundið. Enginn enduropnunardagur hefur verið tilkynntur.";
  } else {
    if (!exact($, "h1", "Íþróttamiðstöðvar og sundlaugar") ||
        !exact($, ".entryContent > p", "Í íþróttamiðstöðinni í Reykholti má finna útisundlaug með rennibraut og heitum pottum, kalt ker, líkamsræktaraðstöðu og íþróttasal.") ||
        !exact($, ".entryContent > p", "Athugið að vegna framkvæmda við endurnýjun sundlaugarsvæðisins í Reykholti er sundlaugin og líkamsræktin lokuð. Íþróttahús er opið.")) {
      throw new Error("Reykholt pool and gym closure announcement changed");
    }
    closure.text = "Sundlaugin og líkamsræktin í Reykholti eru lokaðar vegna framkvæmda. Íþróttahúsið er opið.";
    closure.unavailableAmenities = ["gym"];
  }
  // Cached evidence must not gain a new freshness window on each fetch.
  const evidenceAt = age ? new Date(Date.parse(checkedAt) - age * 1000).toISOString() : checkedAt;
  return { closure, status: { url: official.url, checkedAt: evidenceAt } };
}
