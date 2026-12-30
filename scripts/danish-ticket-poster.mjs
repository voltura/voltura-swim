import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id = "dk-them-svoemmehal";
const url = "https://themhallerne.dk/priser";
const image = "/media/jhyfxogh/priser_them_hallerne_med_vand.jpg?quality=80&v=1dd5b0de1eea9c0";
const poster = new URL(image, url).href;
const sha256 = "465908250b79da7e3117a0bdb5d5b899f0df2f7ae6df58db136abac6129e736c";
const destination = ["Them Svømmehal", "", "740", "Them Svømmehal", "Frisholmvej 13B, 8653 Them", "indoor", false];
const offer = {
  url, title: "Entré", scope: "Almindelig svømning",
  prices: ["Voksen: 65 kr", "Barn (0–15 år): 38 kr", "Familie: 195 kr"],
  terms: ["Familiebillet: 2 voksne og højst 3 børn."],
};
// The image covers ordinary swimming only. Do not recertify a separate
// event condition from an older review without that event's own source.
const priorTerms = ["Familiebillet: 2 voksne og højst 3 børn. Priserne gælder ikke særskilt billet til kuraften."];

function matches(section) {
  const prior = section?.admission?.[0];
  return section?.id === id && section.website === "https://themhallerne.dk/" && section.admission?.length === 1 &&
    (isDeepStrictEqual(prior, { ...offer, checkedAt: prior.checkedAt }) ||
      isDeepStrictEqual(prior, { ...offer, terms: priorTerms, checkedAt: prior.checkedAt }));
}

// The swimming and fitness tables share one image. Reconfirm both the
// operator's visible price page and the exact reviewed poster on each run.
async function readPoster(target, fetchImpl, canStartSource) {
  if (target !== url) throw Error("Unexpected Them price page");
  const html = await fetchNordicSource(url, { fetchImpl, retries: 0 });
  const $ = load(html);
  const heading = $("main h1").filter((_, el) => $(el).text().trim() === "Prisoversigt");
  const img = heading.closest(".umb-block-grid__layout-item").next().find("img");
  if (heading.length !== 1 || img.length !== 1 || img.attr("src") !== image || img.is("[srcset]") ||
      img.attr("alt") !== "Priser Them Hallerne Med Vand" || img.parents("picture").length || $("base").length)
    throw Error("Them tariff poster link changed");
  // Include the poster in the visible text check, so a hidden copy fails.
  img[0].name = "span";
  img.text("Priser Them Hallerne Med Vand");
  if (nordicPageFingerprint($.html(), url).digest !== "da69f046afde78d6eab17f33967e5aad33ca463255a9d231fd162d0d5fcc991a")
    throw Error("Them tariff page changed");
  if (!canStartSource()) throw Error("Them tariff poster budget reached");
  const response = await fetchSourceResponse(poster, { redirect: "error", signal: AbortSignal.timeout(12000) }, fetchImpl);
  if (response.status !== 200 || response.url !== poster || response.redirected ||
      !/^image\/jpeg(?:;|$)/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("Missing Them tariff poster: " + poster);
  }
  return createHash("sha256").update(await readSourceResponse(response, "bytes")).digest("hex");
}

export function danishTicketPoster(market, facility, checkedAt, planning, canStartSource) {
  const section = facility.sections[0];
  const now = Date.parse(checkedAt);
  if (market !== "dk" || facility.id !== id || facility.sections.length !== 1 || !matches(section) ||
      !matchesNordicReviewPin(facility, section, destination) || !(now >= Date.parse("2026-12-30T09:32:03.623Z")) ||
      (!planning && !(now - Date.parse(section.admission[0].checkedAt) >= 12 * 60 * 60_000))) return;
  return { sectionId: id, url, keys: ["admission"], readDocument: (target, fetchImpl) => readPoster(target, fetchImpl, canStartSource) };
}

export function applyDanishTicketPoster(page, section, digest, checkedAt) {
  if (page.url !== url || page.sectionId !== id || !matches(section) || digest !== sha256 ||
      !(Date.parse(checkedAt) - Date.parse(section.admission[0].checkedAt) >= 12 * 60 * 60_000))
    throw Error("Changed Them ticket or tariff poster: " + poster);
  section.admission = [{ ...structuredClone(offer), checkedAt }];
}
