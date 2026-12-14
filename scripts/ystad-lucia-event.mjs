import { load } from "cheerio";
import { normal } from "./stockholm.mjs";

export const ystadLuciaCity = "https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/nyheter-ystad-arena-bad/nyhetsarkiv/2026-12-07-yss-lucia-2026";
export const ystadLuciaClub = "https://www.ystadsim.com/om-oss/nyheter/2026-12/18-lucia-2026/";
const date = "2026-12-14";
const label = "Motionsbassäng";
const text = "Motionsbassängen stänger 18.15 inför luciatåget.";

function cityConfirms(html) {
  const page = load(html);
  return normal(page("main h1").text()) === "YSS Lucia 2026" &&
    page("main p.preamble").toArray().some(node =>
      /^Måndag den 14 december kl[.]\s*18[.:]30 är det dags för YSS årliga Luciatåg!$/iu.test(normal(page(node).text()))) &&
    page("main p.normal").toArray().some(node =>
      /^Motionsbassängen stänger kl[.]\s*18[.:]15 denna dag[.]/iu.test(normal(page(node).text())));
}

function clubConfirms(html) {
  const page = load(html);
  const scope = page("#main .NewsItem .news-content");
  return scope.length === 1 && scope.find(".news-excerpt p").toArray().some(node =>
    /^Lucia måndag den 14 december 2026 kl[.]\s*18[.:]30[.]$/iu.test(normal(page(node).text()))) &&
    /på Ystad Arena Bad måndagen den 14 december 18[.:]30 startar tåget[.]/iu.test(normal(scope.text()));
}

export async function collectYstadLucia(section, prior, today, fetchOfficial, trySource) {
  if (today < "2026-12-13" || today > date) return;
  if (!section.hours.some(group => group.kind === "swim" && group.label === label) ||
    section.exceptions.some(rule => rule.from <= date && date <= rule.to &&
      (!rule.kind || rule.kind === "swim") && (!rule.label || rule.label === label))) return;
  const verified = await trySource(ystadLuciaCity, async () => {
    if (!cityConfirms(await fetchOfficial(ystadLuciaCity))) return false;
    return clubConfirms(await fetchOfficial(ystadLuciaClub));
  });
  const retained = prior?.exceptions?.some(rule => rule.from === date && rule.to === date &&
    rule.label === label && rule.kind === "swim" && rule.cap === 1095) &&
    prior?.notices?.some(notice => notice.from === date && notice.to === date &&
      notice.text === text && notice.url === ystadLuciaCity);
  if (!(verified === true || verified === undefined && retained)) return;
  section.exceptions.push({ from: date, to: date, label, kind: "swim", cap: 1095 });
  if (!section.notices.some(notice => notice.from === date && notice.url === ystadLuciaCity)) {
    section.notices.push({ from: date, to: date, text, url: ystadLuciaCity });
  }
}

