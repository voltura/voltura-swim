import { load } from "cheerio";

export async function refreshBabysim(id, source, prior, fetchOfficial, trySource, checkedAt, today) {
  if (source.validTo && source.validTo < today) return null;
  const { url, evidence } = source;
  const verified = await trySource("Babysim at " + id + " " + url, async () => {
    if (typeof evidence !== "string" || !evidence.trim()) throw new Error("Missing babysim source evidence");
    const $ = load(await fetchOfficial(url));
    $("script,style,noscript").remove();
    const text = ($("main").text() || $("body").text()).replace(/\s+/gu, " ");
    return new RegExp(evidence, "iu").test(text) ? { url, checkedAt } : null;
  });
  return verified === undefined && prior?.url === url ? prior : verified;
}
