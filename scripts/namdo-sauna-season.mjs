import { normal } from "./stockholm.mjs";
import { lines } from "./swedish-timetable.mjs";

export const archipelagoSaunas = "https://skargardsstiftelsen.se/var-verksamhet/tillganglig-skargard/bastu/";

export function namdoSeason($, source, today) {
  const canon = $('head link[rel="canonical"]');
  const stamp = $('meta[property="article:modified_time"]');
  const revision = stamp.attr("content")?.match(/^(20\d{2})-(10|11|12)-\d{2}T/u);
  if (source.url !== archipelagoSaunas || canon.length !== 1 || canon.attr("href") !== archipelagoSaunas ||
      stamp.length !== 1 || !revision || stamp.attr("content").slice(0,10) > today) return;
  const article = $("main .article__richtext");
  if (article.length !== 1 || !article.find(".wp-block-sage-emphasis p").toArray().some(el => normal($(el).text()) === "Nämdö")) return;
  const initial = lines($, article.find("p.wp-block-sage-preamble"));
  const faq = lines($, article.find('li:has(>strong:contains("Vilka öppettider har basturna?"))'));
  if (!initial.some(row=>row.startsWith("Våra bastur är nu stängda för säsongen. Tack för i år, och välkommen igen i april!")) ||
      !faq.includes("Våra bastur är nu stängda för säsongen och öppnar igen i april.")) return;
  // The operator gives a reopening month, not an opening date. Stop
  // asserting closure at the end of March without implying April 1 opening.
  const from = stamp.attr("content").slice(0,10);
  const to = `${Number(revision[1])+1}-03-31`;
  if (from <= today && today <= to) return {from,to,url:archipelagoSaunas,text:"Stängt för säsongen. Öppnar igen i april; datum ej publicerat."};
}
