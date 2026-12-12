import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const halfDay = 12 * 60 * 60_000;

// Compare the entire offer (except its proof time) and the physical venue.
// A shared municipal page never qualifies another venue by URL alone.
function offerProof(facility) {
  const s = facility.sections[0];
  return hash(JSON.stringify([
    facility.id, facility.name, facility.operator, facility.municipalityCode,
    s.id, s.name, s.address, s.website, s.environment,
    Object.entries(s.admission[0]).filter(([key]) => key !== "checkedAt").sort(([a], [b]) => a.localeCompare(b)),
  ]));
}

function visiblePage(html, url, poster) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i]").length) throw Error("Tariff page redirected");
  $("script,style,noscript,svg,template,nav,footer,header,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  const content = $("main").length ? $("main") : $("body");
  if (poster && content.find("img").filter((_, img) => $(img).attr("src") === poster.url).length !== 1)
    throw Error("Tariff poster changed");
  $("br,p,li,div,tr,td,th,h1,h2,h3,h4,span").each((_, e) => { $(e).before(" ").after(" "); });
  const clean = node => node.text().replace(/[\s\u200b]+/gu, " ").trim();
  let body = clean(content);
  // Only ignore live counters, thermometers and the optional footer language switch.
  if (url.startsWith("https://adoarena.no/") || url.startsWith("https://nordnessjobad.no/")) {
    body = body.replace(/Besøkende \d+ (?:(?:Hovedbasseng|Kulp|Opplæringsbasseng|Ute|Basseng|Sjøvann) -?\d+(?:[,.]\d+)?°C ?)+(?:English )?/u, "");
  }
  // Bergen updates five timetables on the same page. Its two separate
  // ticket and age-policy accordions name the eligible halls and exceptions.
  if (url.startsWith("https://www.bergen.kommune.no/")) {
    const sections = ["Billetter og priser - svømmehaller", "Hva må jeg vite før jeg bader?"].map(label => {
      const heading = content.find("h2").filter((_, node) => clean($(node)) === label);
      const group = heading.parent(".accordion__item");
      if (heading.length !== 1 || group.length !== 1 || group.find("h2").length !== 1)
        throw Error("Bergen tariff section changed");
      const value = clean(group);
      group.remove();
      return value;
    });
    if (/\d\s*kr(?:oner)?\b|prisendring|nye priser/iu.test(clean(content)))
      throw Error("Additional Bergen price notice");
    body = sections.join(" ");
  }
  return hash(JSON.stringify([clean($("title")), body]));
}

// Reviewed 12 December 2026 against docs/norway-admission-review.md.
// The offer hash pins venue identity, URL, prices and terms. The page hash
// pins the operator's title and visible text. Review both before changing.
const offers = {
  "no-ado-arena": "bad49cbadabaa88d8400819c0234d102618554b166f87080b910d7452ae86e26",
  "no-austevollbadet": "0734660231658c1437569d1bf0faf6754fce6af1f3ac6663e2238677b475cbe7",
  "no-badeparken-i-langesund": "cf071c80ecd37ec2de4836d68209be5098c24e5c40e90b6372fc9a28e5b1affa",
  "no-barduhallen-svommehall": "e2aadebbf3850f3469f6e0af30a7bd6c11eec1c1ea14b35f285fc55080400c75",
  "no-baerum-idrettspark-svommehall": "c6fa4a8ce7dd6b1177dc2d04cc659003affd41bb6de8395ea9b03a78f2ee8ac3",
  "no-djupet-aukra-kulturhus": "105d48dbd41b09bf3df6be42fe5a426eb0b78a7da022f9362bdba9d74ccced84",
  "no-folkebadet-hemnes": "80a4832aed03247bf9029ed23c10fe12a62ae60488c1608e42f3c834e8a32a61",
  "no-garnes": "50ec2b50df289f9ada08cc242074409ca30fcefebdf438177526b4da5614f152",
  "no-holmen-svommehall": "f2dcefe3cd5af215297bbdebd8064f8005f23b5ae446f34f550ab3fefcac8f80",
  "no-hovden-badeland": "be88c4dea6f82cbdd5b6e8ffa6e6eb66cddc90e51644a74a4d6387a949bc8c1c",
  "no-kulturbadet-sandnessjoen": "2d6ec06149c8c717c1e8ced8808d22c5006bd9514069834a6a0222eb4599d8e9",
  "no-nadderudhallen": "76b34d71aaf7133adf964e2270b18fb59bc014a3f0617c758e3ff5635228b778",
  "no-nordlandsbadet": "1f9a2022ff926e129e892303b7e044b4624c68eef1a233ffa570a09d0763948c",
  "no-nordlysbadet": "00ed664e4d5d4489384c32a290914cb9e20514d5919927efce4027061f7f0cbb",
  "no-nordnes-sjobad": "b5cef076c26876e14d8680a846177b084dbb0d06320c71dcdf3cb9670f537377",
  "no-ortun": "b564842d1ec38faa44d6ddd8133c5f05a256ae50afb6197db23416870176df65",
  "no-osbadet": "9a7fa7b92db42035ec990368ffbbbe928d8d246a9b149f646cf13f367a2101fd",
  "no-risenga-svommehall": "7c88e696517738ed69bc522f638e0cedc55d768c27ab1f92eccc5c58853abf87",
  "no-romskog-spa": "a8b57f078a9b80755f2a683013f895df813432118ac528f3352ae1907feb6acd",
  "no-roykenbadet": "36c9d60be397ce7286e0d56306019f3e5d36b0d43504c29d31ec2ea7acab2642",
  "no-slatthaughallen": "1263408f30cce411e60e3c2cbc0f6bf3641102329b478300cdb7269ac7c76e61",
  "no-stemmemyren-svommehall": "5f0a70c7cc9e79ca43b1fc966967acd89874c85475b6073384ae0e024fd8ea02",
  "no-stinta-svommehall": "4f4edcd9d265a891f109b546a7cbc0072593901540dc0cbef6742277df426d17",
  "no-vannkanten-badeland": "f4d3cd000fd1d1f798c92068c99296baad613d65ec5bcd5ca4c46d87f5f5e888",
  "no-astveit-svommehall": "7e76024c55afdf6758d40e14f3fc3594eac1adb5bc525b33e90309ae34589436"
};

const pages = {
  "https://adoarena.no/billetter/": "e4803d1f4d4a03d54c7a249af83d45de5bfced50caca854f8e3ccff6c7582870",
  "https://www.austevollbadet.no/opningstider/prisar": "e03a9b7f55bb8e3d7dca2aec9224e1e3f8af89e7749c217315f870b129ada2b8",
  "https://badeparken.no/apningstider-og-priser": "167b1fc38a33f807627b8798de9b42a8c3309e2c77d1d5cbd76e7d976a5a0a26",
  "https://www.bardu.kommune.no/offentlig-bading.543611.no.html": "376e3bc347fdff8aea40441d046f4cbba1249156f34e95e63bae88c2f9fb23dd",
  "https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/barum-idrettspark-svommehall/": "6832d498612c226fde8c1a49ffb77f170e54aeddf553ee5945fa14711e1b53dd",
  "https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/": "77878bf57b6d730b61185d5029b6d0f820f4dc8d0de0f0c82739981bf1bbfa05",
  "https://www.shiul.no/folkebadet": "22b0a92d149d64d87f23c10fdcf9e81f63df9a3368544ca6a109ec0bc54f741a",
  "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller": "d9e6d46043fdf749e48fe06f1c038337276ccbc76ba0acc93de137285bedcde9",
  "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/": "8683131820f21eff2b2f4447d99087230825920ad1d6ad49ae801283744917c2",
  "https://hovden.com/hovden-fjellbad/priser-og-medlemskap": "afd3ec7cebb496b1e06eaeb2841bffcb70715534a2ef6ea52351a08a5f697519",
  "https://www.kulturbadet.no/priser": "8348aced5695c558a17ab9b048c2c81b8a88e7558a2583ab456765581ec03c60",
  "https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/nadderudhallen/": "6e0c3d9879cde881e7656275b5df771f1adae5d67faeba2c2c946e890000d4de",
  "https://bodospektrum.no/nordlandsbadet/priser-og-apningstider/": "87dd7fd9020e1fc9e12cb7f36a41607ac873c031a8f9b2234e048abd145bd8a9",
  "https://www.nordlysbadet.no/priser/": "aba744f2a558e94569866b83331c9e7406f49e541e7018ecc37f32a059536828",
  "https://nordnessjobad.no/billetter/": "47ba35908fb8b251c2ebe8c20b9fc479ce3bb6ff54f6f296fb9c58bb19cc2dff",
  "https://www.osbadet.no/priser": "49c0d8abbe395d697f6d8e5e1c45981ab8c9628e4329fbd78c92ecf6d50314d3",
  "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/": "e948aa18161901309fb2baed11a884827de46452243df683b0059a8b62a42ed3",
  "https://romskogspa.no/dagspa/": "af3f21285c87f7c30d2c8e1da0ebb6220ebe43a44efc0b83cc611eba9844adb3",
  "https://www.roykenbadet.no/priser": "d7e2560028c965974d22085a81acad31686067c0bf918a392a9823444d8a70c2",
  "https://www.arendal.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller-og-basseng/stinta-svommehall/": "aa6e50d7adf3bc4a64fdc3a884396237e745255da00373852f20e6c24dfa4a3e",
  "https://vestkantenopplevelser.no/priser": "a185faa7e3c549258fd772132085b4e1baa849912a3074d6c32dc45e4285693b",
  "https://nordnessjobad.no/arrangementer/julebadet-2026/": "53b59d746162e6690d992a88c883c772ec585d1c3d001b1cc04e1cff12a3dc70"
};

const posters = {
  "https://www.austevollbadet.no/opningstider/prisar": {
    "url": "https://cdn.yourvismawebsite.com/img/04/6ca2dde6-904d-4b5c-b96d-3ff0aa643df5/1920",
    "sha256": "3f25e11e7787875e0709d9610fa50720ed3cd0b71db6cb315d4468ae61704018"
  },
  "https://www.shiul.no/folkebadet": {
    "url": "https://static.wixstatic.com/media/df945f_554b8b94e7d949458ef901c584bcae94~mv2.png/v1/fill/w_250,h_328,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Skjermbilde%202024-11-19%20kl_%2008_06_52.png",
    "sha256": "683c6550589b22fc73b786919d4ab59e8fbb8ceab0cf9e055e2d490fbef05a41"
  }
};

const christmas = "https://nordnessjobad.no/arrangementer/julebadet-2026/";

// Review tooling only. Fingerprint a locally captured official page without
// writing the manifest, changing the catalogue or advancing any timestamp.
export function norwegianTariffFingerprint(facility, html) {
  const url = facility.sections[0].admission[0].url;
  return { id: facility.id, offer: offerProof(facility), url, page: visiblePage(html, url, posters[url]) };
}

export function norwegianTariffRoute(facility, now, plan) {
  const section = facility.sections[0];
  const day = oslo.format(now);
  // Stop a day early. A successful check is displayed for another 24 h.
  const through = "2026-12-30";
  if (day < "2026-12-12" || day > through || facility.sections.length !== 1 ||
      section.admission?.length !== 1 || !Object.hasOwn(offers, facility.id) ||
      offers[facility.id] !== offerProof(facility)) return;
  const [offer] = section.admission;
  const urls = [offer.url];
  if (facility.id === "no-nordnes-sjobad") urls.push(christmas);
  if (plan) {
    for (const url of urls) {
      plan(section.id, "admission", "norwegianReviewedTariff", url, undefined, through);
      if (posters[url]) plan(section.id, "admission", "norwegianTariffPoster", posters[url].url, undefined, through);
    }
    return;
  }
  if (now.getTime() - Date.parse(offer.checkedAt) >= halfDay) return urls;
}

async function verifyPoster(poster, fetchImpl) {
  const response = await fetchSourceResponse(poster.url, {
    redirect: "error", signal: AbortSignal.timeout(12000),
  }, fetchImpl);
  if (response.status !== 200 || response.url !== poster.url ||
      !/^image\/(?:jpeg|png)\b/iu.test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("Tariff poster unavailable: " + poster.url);
  }
  if (hash(await readSourceResponse(response, "bytes")) !== poster.sha256)
    throw Error("Tariff poster changed: " + poster.url);
}

// Return false only on budget exhaustion. Source failures are isolated by
// the caller, so they cannot suppress a successful hours or amenity check.
export async function verifyNorwegianTariff(urls, page, fetchImpl, canStartSource) {
  for (const url of urls) {
    if (!canStartSource()) return false;
    const poster = posters[url];
    if (visiblePage(await page(url), url, poster) !== pages[url])
      throw Error("Tariff or conditions changed: " + url);
    if (poster) {
      if (!canStartSource()) return false;
      await verifyPoster(poster, fetchImpl);
    }
  }
  return true;
}
