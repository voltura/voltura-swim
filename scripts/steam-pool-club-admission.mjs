import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const steamPoolClubOfferUrl = "https://kokpunkten.se/biljetter-erbjudanden/";
const hidden = "[hidden],[aria-hidden=true i],[inert],s,strike,del,script,template,noscript,[style*='display:none' i],[style*='display: none' i],[style*='visibility:hidden' i],[style*='visibility: hidden' i],[style*='line-through' i]";
const packageName = "Dagspa till Steam Hotel";

// The adjacent Actionbad and combined packages have different rates.
// Use only the named day spa card in the joint operator's public offer list,
// including its exact linked booking product; no calendar or checkout access.
export function parseSteamPoolClubAdmission(html, rule) {
  const $ = load(html);
  if (rule.url !== steamPoolClubOfferUrl ||
      $("title").text() !== "Biljetter & Erbjudanden - Actionpark" ||
      $('link[rel="canonical"]').length !== 1 ||
      $('link[rel="canonical"]').attr("href") !== steamPoolClubOfferUrl ||
      $("base,meta[http-equiv=refresh i]").length) throw Error("Unexpected Kokpunkten offer page");
  $(hidden).remove();
  const heading = $("h4").filter((_, node) => normal($(node).text()) === packageName);
  const card = heading.closest(".fusion_builder_column:not(.fusion_builder_column_inner)");
  if (heading.length !== 1 || card.length !== 1 || card.find("h4").length !== 1) {
    throw Error("Missing unique Steam Hotel day-spa card");
  }
  const paragraphs = card.find("p").map((_, node) => {
    const row = $(node).clone();
    row.find("br").replaceWith(" ");
    return normal(row.text());
  }).get();
  const inclusion = "Paket inkluderar: -Entré till vår Pool Club -Lån av rock, tofflor och handduk -Tillgång till vårt Power House Gym";
  const age = "16 år i målsmans sällskap fram till kl. 13:30. Övriga tider: 18 år";
  const links = card.find("a[href]");
  const link = links.length === 1 && new URL(links.attr("href"), steamPoolClubOfferUrl);
  if (paragraphs.length !== 3 || paragraphs[1] !== inclusion || paragraphs[2] !== age ||
      !link || link.origin !== "https://online.bookvisit.com" || link.username || link.password || link.hash ||
      link.pathname !== "/extras/d6f9c25a-de41-40a1-bf18-b40fa59a473f" ||
      link.searchParams.size !== 2 ||
      link.searchParams.get("channelid") !== "8739994d-d5c9-4599-a9ea-7273c61bab6a" ||
      link.searchParams.get("category") !== "Pool Club dagsentré" ||
      normal(links.text()) !== "Läs mer & Boka") throw Error("Missing exact Steam Hotel day-spa product scope");
  const amount = /^Fr[.] ([1-9]\d{0,3}) kr\/person$/u.exec(paragraphs[0]);
  if (!amount) throw Error("Missing advertised Steam Hotel day-spa starting price");
  return {
    prices: ["Dagspa inklusive gym – från " + Number(amount[1]).toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr/person"],
    terms: ["Kokpunkten annonserar separat bokningsbar dagsentré till Steam Hotels Pool Club inklusive Power House Gym, lån av rock, tofflor och handduk.",
      "16 år i målsmans sällskap fram till kl. 13.30; övriga tider 18 år.",
      "Detta är ett annonserat frånpris för angivet paket, inte fast pris eller separat Pool Club-entré utan gym. Bekräfta pris och lediga tider i bokningen."],
  };
}
