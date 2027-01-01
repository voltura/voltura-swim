import { createHash } from "node:crypto";
import { load } from "cheerio";
import { helsinkiPageData } from "./fi-helsinki-filters.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { saunaDocument } from "./fi-sauna-hours.mjs";

const helsinki = "https://liikunta.hel.fi/fi/pages/hinnasto";
const helsinkiFamily = helsinki + "/uimahallien-perhelippu-lomakausille";
const padasjoki = "https://www.padasjoki.fi/hyvinvointi-ja-kulttuuri/vapaa-aika-ja-liikunta/uimahalli-jokihelmi";
const forssa = "https://www.forssa.fi/en/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/";
const valvatti = "https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61";
const hannukuru = "https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61";
const hannukuruHistoricDigest = "1d97a2c8ad220ebb2933c356cd428028793ed6757d216bca87cf470a30671755";
const kuusamo = "https://www.kuusamo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntakeskus/liikuntakeskuksen-hinnasto/";
const jukupark = "https://jukupark.fi/turku/liput-ja-hinnat/";
const valkeakoski = "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/";
const haikko = "https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla";
const repeatedTitles = new Set([
  "https://www.heinavesi.fi/vapaa-aika-ja-kulttuuri/liikunta/allas-osaston-varaus/",
  "https://www.lieksa.fi/uimahalli/",
  "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/",
  "https://www.raakkyla.fi/kulttuuri-ja-vapaa-aika/liikunta/uimarannat/",
]);

// Read only the Finnish price article. The same Next payload also contains
// navigation, unrelated services and translations of other pages.
function helsinkiArticle($, url) {
  const family = url === helsinkiFamily;
  const slug = family ? ["hinnasto", "uimahallien-perhelippu-lomakausille"] : ["hinnasto"];
  const id = family ? "cG9zdDoyMDQ3MA==" : "cG9zdDoxMjU4Mg==";
  const title = family ? "Uimahallien perhelippu lomakausille" : "Helsingin liikuntapalveluiden hinnasto";
  const data = helsinkiPageData($);
  const page = data.props.pageProps.page;
  if ($("html").attr("lang") !== "fi" || $("link[rel~=canonical i],meta[http-equiv=refresh i]").length ||
      data.page !== "/pages/[...slug]" || data.query.slug?.length !== slug.length || !slug.every((value, index) => data.query.slug[index] === value) ||
      page?.__typename !== "Page" || page.id !== id || page.language?.locale !== "fi" ||
      page.title !== title || page.uri !== "/fi/pages/" + slug.join("/") + "/" ||
      page.lead || page.modules?.length !== 0 || typeof page.content !== "string") {
    throw Error("Helsinki tariff page changed");
  }
  return nordicPageFingerprint("<title>" + page.title + "</title><main>" + page.content + "</main>", url);
}

export function finnishTicketArticle(html, url) {
  if (url === "https://www.tahmelanhuvila.fi/sauna/") {
    // The operator's social feed has volatile relative ages and engagement
    // counts. Use the already reviewed, strict sauna-document projection:
    // all actual captions, identities, timestamps and ticket terms remain pinned.
    const article = nordicPageFingerprint(html, url);
    if (article.canonical !== url || article.title !== "Sauna | Tahmelan Huvilan Sauna Pyhäjärven Rannalla." ||
        article.headings.length !== 2 || article.headings[0] !== "Sauna" || article.headings[1] !== "Seuraa meitä somessa")
      throw Error("Tahmela tariff identity changed");
    const reviewed = saunaDocument(html, { id: "fi-tahmelan-huvilan-sauna-tampere", url });
    return { ...article, digest: reviewed.digest };
  }
  if (url === helsinki || url === helsinkiFamily) return helsinkiArticle(load(html), url);
  if (repeatedTitles.has(url)) {
    // These municipal templates emit the same title twice. Keep both
    // identity checks and reject any disagreement before removing the copy.
    const $ = load(html);
    const titles = $("head > title");
    if (titles.length !== 2 || titles.first().text().trim() !== titles.last().text().trim() ||
        $('head link[rel~="canonical" i]').attr("href") !== url) throw Error("Ambiguous municipal tariff title");
    titles.last().remove();
    return nordicPageFingerprint($.html(), url);
  }
  if (url === kuusamo) {
    // The municipal page has two renderings (with and without SEO tags).
    // Both must identify the same WordPress post and the same tariff.
    const $ = load(html);
    const title = $("head > title");
    const canonical = $('head link[rel~="canonical" i]');
    if ($("body.page-id-1830.wp-theme-kuusamo").length !== 1 || title.length !== 1 ||
        canonical.length > 1 || (canonical.length ? canonical.attr("href") !== url ||
          title.text() !== "Liikuntakeskuksen hinnasto - Kuusamo" : title.text() !== "Liikuntakeskuksen hinnasto – Kuusamo")) {
      throw Error("Unexpected Kuusamo tariff page");
    }
    canonical.remove();
    title.text("Liikuntakeskuksen hinnasto - Kuusamo");
    return nordicPageFingerprint($.html(), url);
  }
  if (url === jukupark) {
    // Two enquiry forms rotate a validation field label per request.
    // Leave every ticket, additional service, condition and amount intact.
    const $ = load(html);
    for (const [form, number] of [[3, 22], [4, 21]]) {
      const id = form + "_" + number;
      const field = $("form#gform_" + form + " #field_" + id + ".gform_validation_container");
      const label = field.children('label[for="input_' + id + '"]');
      const info = field.children("#gfield_description_" + id);
      if (field.length !== 1 || label.length !== 1 || label.children().length ||
          field.find("input#input_" + id).length !== 1 || !/^[\p{L} ]{1,32}$/u.test(label.text()) ||
          info.length !== 1 || info.text() !== "Kenttä on validointitarkoituksiin ja tulee jättää koskemattomaksi.") {
        throw Error("JukuPark enquiry form changed");
      }
      label.text("Contact");
    }
    return nordicPageFingerprint($.html(), url);
  }
  if (url === valvatti || url === hannukuru) {
    // The operator renders a different date picker each day. Only dates,
    // weekdays and week labels may vary after the permit quantity prompt.
    const page = nordicPageFingerprint(html, url);
    // Keep the exact independently observed historical full digest usable
    // before Hannukuru's newer currentProof, without admitting any other
    // historical raw article or widening the calendar/venue guard.
    if (url === hannukuru && page.digest === hannukuruHistoricDigest) return page;
    const { canonical, title, headings, text } = page;
    const [article, dates, extra] = text.split(" Valitse lupien määrä Henkilö ");
    if (extra !== undefined || !dates || !/^(?:tammi|helmi|maalis|huhti|touko|kesä|heinä|elo|syys|loka|marras|joulu)kuu 20\d\d Viikko /u.test(dates) ||
        dates.replace(/^\p{L}+kuu 20\d\d /u, "").replace(/Viikko \d{1,2}(?: \(20\d\d\))?|(?:ma|ti|ke|to|pe|la|su) \d{1,2}\.\d{1,2}\./gu, "").trim()) {
      throw Error(url === valvatti ? "Valvatti permit calendar changed" : "Hannukuru permit calendar changed");
    }
    const digest = createHash("sha256").update(JSON.stringify([url, canonical, title, headings, article])).digest("hex");
    return { canonical, title, headings, text: article, digest };
  }
  if (url === forssa) {
    const $ = load(html);
    for (const [id, label] of [[459, "Sauna sessions"], [460, "Use of the changing rooms"]]) {
      const link = $("a.foxy-accordion-link#foxy-accordionlink_" + id + "_6006");
      const panel = link.next("div.foxy-accordion#foxy-accordion_" + id + "_6006");
      if (link.length !== 1 || link.text().trim() !== label || link.attr("href") !== url + "?accordionid=" + id ||
          link.closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]").length ||
          panel.length !== 1 || panel.attr("style") !== "display:none;") throw Error("Lamminranta sauna panel changed");
      panel.removeAttr("style");
    }
    return nordicPageFingerprint($.html(), url);
  }
  if (url === valkeakoski) {
    // The municipal swimming rates are in the first public accordion.
    // Other panels describe facilities and do not establish ticket prices.
    const $ = load(html);
    const button = $("main .js-accordion__item > h2 > button.js-accordion__button#accordion__button-0");
    const panel = button.parent().siblings(".js-accordion__content#accordion__content-0");
    if (button.length !== 1 || button.attr("aria-controls") !== "accordion__content-0" ||
        button.attr("aria-expanded") !== "false" || button.text().trim() !== "Uimahallimaksut 1.8.2026 alkaen" ||
        button.closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]").length ||
        panel.length !== 1 || panel.attr("aria-labelledby") !== button.attr("id") || panel.attr("aria-hidden") !== "true" ||
        $("#accordion__content-0").length !== 1 || $("#accordion__button-0").length !== 1 ||
        $('head link[rel~="canonical" i]').attr("href") !== url) throw Error("Valkeakoski pool tariff panel changed");
    panel.removeAttr("aria-hidden");
    return nordicPageFingerprint($.html(), url);
  }
  if (url === padasjoki) {
    // Open only the two swim tariffs, never the nearby gym or rental fees.
    const $ = load(html);
    for (const id of ["aikuiset", "lapset-4-17v-ja-padasjokelaiset-elakelaiset"]) {
      const button = $("main .accordion-item > h3 > button.accordion-trigger#accordion-" + id);
      const panel = button.parent().siblings(".accordion-panel[role=region][hidden]");
      if (button.length !== 1 || button.attr("aria-controls") !== id || button.attr("aria-expanded") !== "false" ||
          button.closest("[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i]").length ||
          panel.length !== 1 || panel.attr("id") !== id || panel.attr("aria-labelledby") !== button.attr("id") ||
          $("#" + id).length !== 1) throw Error("Padasjoki swimming ticket panel changed");
      panel.removeAttr("hidden");
    }
    return nordicPageFingerprint($.html(), url);
  }
  if (url === haikko) {
    // Haikko streams the complete main element into a React boundary.
    // Only that exact, activated boundary is visible to visitors.
    const $ = load(html);
    const container = $('body > div[hidden][id="S:0"]');
    const activate = $("body > script:not([src])").filter((_, script) =>
      $(script).text().trim().endsWith('$RC("B:0","S:0")'));
    if ($("main").length !== 1 || container.length !== 1 || container.children("main").length !== 1 ||
        $('template[id="B:0"]').length !== 1 || activate.length !== 1 ||
        $('head link[rel~="canonical" i]').attr("href") !== url) throw Error("Haikko spa article changed");
    container.removeAttr("hidden");
    return nordicPageFingerprint($.html(), url);
  }
  return nordicPageFingerprint(html, url);
}

// Visit Oulu renders unrelated rotating content around this article. Pin
// only the unique named sauna subsection, not other destinations or ads.
export function mallassaunaTicketProof(html) {
  const url="https://visitoulu.fi/saunat-ja-saunalautat-oulussa/";
  const {text,title,canonical,headings}=finnishTicketArticle(html,url);
  if(title!=="Sauno kuin paikallinen – Oulun yleiset saunat ja saunalautat - Visit Oulu"||canonical!==url||
      headings.length!==1||headings[0]!=="Sauno kuin paikallinen – Oulun yleiset saunat ja saunalautat")return false;
  const hits=[...text.matchAll(/Mallassauna Pikisaaressa sijaitseva Mallassauna.+?(?= Black Sauna)/gu)];
  return hits.length===1 && hits[0][0].includes("Asiakkaat pääsevät saunaan ilmaiseksi") &&
    createHash("sha256").update(hits[0][0]).digest("hex")==="7e4b341f2f8d506d5e2de104a6a1edf7aba05a62ed062ccf3c339a0510b9e4e9";
}
