import {matchesHornsyldCurrentEdition144} from "./danish-hornsyld-article-editions144.mjs";
import {matchesNaestved2027Edition144} from "./danish-naestved-article-editions144.mjs";
import {matchesJessheimVisitorEdition140} from "./norwegian-urban-tariffs140.mjs";
import { matchesSecretLagoonCurrentEdition } from "./iceland-secret-lagoon-current-edition.mjs";
import { matchesRoskilde2027Edition } from "./danish-roskilde-article-editions.mjs";

// These complete article projections are distinct only in the hotel's
// unrelated outdoor and cultural tourism recommendations. The same
// named pool, access, prices, dimensions, and temperatures were reviewed
// in both exact current editions. No other rule or URL can use them.
const rorosUrl = "https://www.roroshotellene.no/roroshotell/basseng";
const original = "185d921896c2be0c39692e83d3fbcc3f4aad44cd0c8fc85ac850cd194716b65a";
const alternatives = new Map([
  ["1457406bbe327e05e687d864d01ab6c1e2d0775f0e00cfb4c72798849db28c5a","2026-12-31T19:50:18.776Z"],
  ["552a48d9e47390e87545668fbbc2e9b2bd87719050662f4993962a356eaf8a9f","2026-12-31T19:53:52.751Z"],
]);

export function matchesReviewedArticleDigest(rule, digest, checkedAt) {
  return rule.digest === digest || matchesHornsyldCurrentEdition144(rule,digest,checkedAt) || matchesNaestved2027Edition144(rule,digest,checkedAt) || matchesJessheimVisitorEdition140(rule,digest,checkedAt) || matchesSecretLagoonCurrentEdition(rule,digest,checkedAt) || matchesRoskilde2027Edition(rule,digest,checkedAt) || rule.sectionId === "no-roros-hotell-badeanlegg" &&
    rule.url === rorosUrl && rule.digest === original &&
    Date.parse(checkedAt) >= Date.parse(alternatives.get(digest));
}
