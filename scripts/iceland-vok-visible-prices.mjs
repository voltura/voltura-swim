import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

export const vokPricesUrl = "https://www.vokbaths.is/hours-prices";
export const vokNativePricesUrl = "https://www.vokbaths.is/is/pricing";
const hiddenAll = '[data-auto="flex-section"][data-hidden-on-desktop="true"][data-hidden-on-mobile="true"][data-hidden-on-tablet="true"]';

// Duda leaves retired tariff and holiday rows in flex sections explicitly
// hidden on all three devices. Both public pages were checked in a normal
// headless browser on 1 January 2027: the old rows are not rendered.
// This projection is restricted to that actual operator template and URL.
export function vokVisibleProjection(html, url) {
  if (![vokPricesUrl,vokNativePricesUrl].includes(url)) throw Error("Wrong Vök prices page");
  const $ = load(html);
  if ($("head link[rel=canonical]").length !== 1 || $("head link[rel=canonical]").attr("href") !== url ||
      $(".dmContent").length !== 1 || $(hiddenAll).length < 1) throw Error("Changed Vök price page identity or hidden sections");
  $(hiddenAll).remove();
  const remainingHidden = $('[data-hidden-on-desktop="true"],[data-hidden-on-mobile="true"],[data-hidden-on-tablet="true"]');
  if (remainingHidden.toArray().some(node => /Slaka|Relax|Adults \(16\+\)|Fullorðnir|January 1st:|Nýársdagur:/iu.test($(node).text()))) {
    throw Error("Ambiguous Vök device-specific prices or hours");
  }
  return $.html();
}

export function vokVisiblePriceFingerprint(html, url) {
  const result = nordicPageFingerprint(vokVisibleProjection(html,url),url);
  if (/(?:7[.,]690|3[.,]590|5[.,]290)/u.test(result.text)) throw Error("Vök previous price visible");
  return result;
}
