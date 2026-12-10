import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

export const laugardalslaugId = "is-laugardalslaug";
const venuePath = "/laugardalslaug";
const expectedId = "9a254a40-1d33-4c13-9bc5-d650dddf396b";
export const laugardalslaugNoticeUrl = "https://reykjavik.is" + venuePath;
// This is the municipality's own anonymous feed used by its landing-page
// JavaScript. The static landing HTML contains only the alert placeholder.
export const reykjavikAlertsUrl = "https://reykjavik.is/sitewide_alert/load";
const from = "2026-07-02"; // Start and south-side detail from the city's dated July 2 notice.
const text = "Borgin tilkynnir að fimm heitir pottar sunnan stúkunnar, eimbaðið og tveir af fjórum sérklefum séu lokuð. Athugaðu nýjustu stöðu og aðgengi hjá sundlauginni.";
const expected = "Fimm heitir pottar, eimbað og tveir af fjórum sérklefum eru lokaðir um ófyrirséðan tíma. Við biðjumst velvirðingar á óþægindum.";
const normalize = value => value.replace(/\s+/gu, " ").trim();

export async function fetchLaugardalslaugAmenityNotice(checkedAt, request = globalThis.fetch) {
  const response = await fetchSourceResponse(reykjavikAlertsUrl, {
    signal: AbortSignal.timeout(10000), headers: { accept: "application/json" },
  }, request);
  if (!response.ok || !/^application\/json\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw new Error("Reykjavík visitor alert feed is unavailable or not JSON");
  }
  const { sitewideAlerts } = await readSourceResponse(response, "json");
  if (!Array.isArray(sitewideAlerts) || !sitewideAlerts.every(row => typeof row?.uuid === "string" &&
    Array.isArray(row.showOnPages) && row.showOnPages.every(path => typeof path === "string") &&
    typeof row.negateShowOnPages === "boolean" && typeof row.renderedAlert === "string") ||
    new Set(sitewideAlerts.map(row => row.uuid)).size !== sitewideAlerts.length) {
    throw new Error("Unexpected Reykjavík visitor alert feed");
  }
  const row = sitewideAlerts.find(alert => alert.uuid === expectedId);
  if (!row || row.negateShowOnPages || !row.showOnPages.includes(venuePath)) return undefined;
  const $ = load(row.renderedAlert);
  $("[hidden], [aria-hidden=true i], template, script, style").remove();
  if (normalize($("body").text()) !== expected) throw new Error("Laugardalslaug's partial closure requires review");

  // The validity bound is the checked Reykjavík calendar date (UTC all
  // year), not a predicted reopening or rolling 24-hour claim. If the
  // feed becomes unavailable, the old notice cannot cross midnight.
  const checkedDate = new Date(checkedAt).toISOString().slice(0, 10);
  return { text, url: laugardalslaugNoticeUrl, from, to: checkedDate };
}

export function replaceLaugardalslaugAmenityNotice(notices, current) {
  const prior = notices.find(notice => notice.url === laugardalslaugNoticeUrl && notice.text === text);
  if ((!prior && !current) || (prior && current && prior.to === current.to)) return notices;
  return [...notices.filter(notice => notice.url !== laugardalslaugNoticeUrl || notice.text !== text), ...(current ? [current] : [])];
}
