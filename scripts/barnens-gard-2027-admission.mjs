import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const barnensGardAdmissionUrl = "https://barnensgard.se/priser-biljetter/";
const hidden = "[hidden],[aria-hidden=true i],[inert],script,template,noscript,[style*='display:none' i],[style*='display: none' i]";

export function parseBarnensGard2027Admission(html, rule) {
  const $ = load(html);
  if (rule.url !== barnensGardAdmissionUrl || $('link[rel="canonical"]').length !== 1 ||
      $('link[rel="canonical"]').attr("href") !== barnensGardAdmissionUrl ||
      $("title").text() !== "Priser & biljetter | BarnensGård") throw Error("Unexpected Barnens Gård admission page");
  $(hidden).remove();
  if ($("h1").filter((_, node) => normal($(node).text()) === "Priser & biljetter 2027").length !== 1 ||
      $(".b43-opening").length !== 1 ||
      normal($(".b43-opening").text()) !== "☀️ Sommaren 2027 12 juni – 15 augusti 10.00–18.00 Stängt midsommarafton, 25 juni.") {
    throw Error("Missing current 2027 Barnens Gård season");
  }
  const exact = (heading, text) => $("details").filter((_, node) =>
    normal($(node).children("summary").text()) === heading && $(node).find("p").toArray().some(p => normal($(p).text()) === text)).length === 1;
  if (!exact("Vad ingår i biljetten?", "Entré till hela Karlskrona Sommarland Barnens Gård med vattenlandet, leklandet och våra gårdsdjur. Parkering, mat och vissa tilläggsaktiviteter betalas separat.") ||
      !exact("Hur fungerar valfri dag?", "Köp biljetten nu och välj besöksdag senare under sommarsäsongen 2027 enligt biljettvillkoren och i mån av plats.")) {
    throw Error("Missing Barnens Gård full-park admission terms");
  }
  const card = $(".b43-body").filter((_, node) => $(node).children("h2").length === 1 && normal($(node).children("h2").text()) === "Valfri dag");
  if (card.length !== 1 || card.find("a[href]").length !== 1 || normal(card.find("a[href]").text()) !== "Köp valfri dag →" ||
      new URL(card.find("a[href]").attr("href"), rule.url).href !== "https://barnensgard.se/kop-valfri-dag/" || card.find(".b43-price").length !== 1) {
    throw Error("Missing unique bookable Barnens Gård prepaid day ticket");
  }
  const price = /^([1-9]\d{0,3}) kr$/u.exec(normal(card.find(".b43-price").text()));
  if (!price) throw Error("Missing current prepaid ticket price");
  return {
    prices: ["Valfri dag 2027 (förköp) – " + price[1] + " kr/biljett"],
    terms: ["Engångsentré till hela anläggningen inklusive vattenlandet. Förköp nu, boka besöksdag i mån av plats 12 juni–15 augusti 2027; stängt 25 juni. Parkering, mat och vissa tilläggsaktiviteter betalas separat; kontrollera eventuella bokningsavgifter."],
  };
}
