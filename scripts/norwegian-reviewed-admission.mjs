import {farris161,matchFarrisVenue161,matchFarrisOffer161} from "./norwegian-farris-tariff161.mjs";
import {suldalBookingUrl,suldalTariffRoute,readSuldalBooking,applySuldalBookingTariff} from "./norwegian-suldal-booking-ticket.mjs";
import { isNorefjellBathPair } from "./norwegian-norefjell-boseter.mjs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { correctedDalenDestination, correctedFyresdalDestination, correctedGaustadDestination } from "./norwegian-reviewed-location.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const hash = value => createHash("sha256").update(value).digest("hex");
const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const halfDay = 12 * 60 * 60_000;

// The retired Barduhallen visitor page was split in two. The municipal
// fee register supplies both ticket durations, the public swimming page
// the payment conditions. Neither is sufficient to renew the offer alone.
const bardu = {
  id: "no-barduhallen-svommehall",
  reviewed: Date.parse("2026-12-30T13:11:37.367Z"),
  website: "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/",
  oldWebsite: "https://www.bardu.kommune.no/barduhallen.533378.no.html",
  previous: "https://www.bardu.kommune.no/offentlig-bading.543611.no.html",
  fees: "https://www.bardu.kommune.no/priser-og-gebyrer/",
  destination: ["Barduhallen svømmehall", "Bardu kommune", "5520", "Barduhallen svømmehall", "Altevannsveien 16", "indoor", false],
};
const barduUrls = [bardu.fees, bardu.website + "offentlig-bading/"];

function matchesBardu(section) {
  const prior = section.admission?.[0];
  return section.id === bardu.id && !section.memberSwimming && !section.closure && !section.reservationOnly &&
    [bardu.oldWebsite, bardu.website].includes(section.website) && section.admission?.length === 1 &&
    [bardu.previous, bardu.fees].includes(prior.url) && isDeepStrictEqual(prior, {
      url: prior.url, checkedAt: prior.checkedAt, title: "Priser og billetter",
      scope: "Offentlig bading 2026 · per time / fri badetid",
      prices: ["Voksen 97 / 130 kr · barn og pensjonist 70 / 100 kr", "Familie (2 voksne og 2 barn) 235 / 335 kr"],
      terms: ["Betal på stedet med Vipps eller Visa."],
    });
}

function barduPage(html, url) {
  if (url !== bardu.fees) return nordicPageFingerprint(html, url).digest;
  const $ = load(html);
  const group = $('main article.artikkel .faqWrapper[data-id="faqkategori-314"]');
  const row = group.children('.faq[data-id="faqsporsmal-1395"]');
  const button = row.children(".divFaqSporsmal").children("button.js-toggle-faq-button");
  const answer = row.children(".divFaqSvar");
  const table = answer.children('[data-id="tabell-288"]').children("table");
  if (group.length !== 1 || group.prevAll("h2").first().text().trim() !== "Barduhallen" ||
      row.length !== 1 || button.length !== 1 || button.text().trim() !== "Leiepriser svømmehall" ||
      button.attr("aria-expanded") !== "false" || !button.attr("aria-controls") ||
      answer.length !== 1 || answer.attr("id") !== button.attr("aria-controls") ||
      answer.attr("aria-hidden") !== "true" || table.length !== 1 ||
      table.find("thead th").map((_, cell) => $(cell).text().trim()).get().join("|") !== "Offentlig bading|Pris i 2025|Pris i 2026" ||
      table.find("tbody tr").length !== 8 || table.find("tbody tr").toArray().some(row => $(row).children("td").length !== 3))
    throw Error("Barduhallen price panel changed: " + url);
  // Only the controlled swimming tariff panel is opened for comparison.
  answer.removeAttr("aria-hidden");
  return nordicPageFingerprint($.html(), url).digest;
}

// Compare the entire offer (except its proof time) and the physical venue.
// A shared municipal page never qualifies another venue by URL alone.
function offerProof(facility) {
  const s = facility.sections[0];
  return hash(JSON.stringify([
    facility.id, facility.name, facility.operator, facility.municipalityCode,
    s.id, s.name, correctedDalenDestination(facility,s,"Kinnveien 56, 1903 Gan")?"Kinnveien 56, 1903 Gan":
      correctedFyresdalDestination(facility,s,"Klokkarhamaren 6, 3870 Fyresdal")?"Klokkarhamaren 6, 3870 Fyresdal":
      correctedGaustadDestination(facility,s,"Lervikveien 9, 1626 Fredrikstad")?"Lervikveien 9, 1626 Fredrikstad":s.address, s.website, s.environment,
    Object.entries(s.admission[0]).filter(([key]) => key !== "checkedAt").sort(([a], [b]) => a.localeCompare(b)),
  ]));
}

const priceAccordions = new Map([
  ["https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/apningstider-og-priser/", "1853"],
  ["https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/nar-har-vi-apent-og-hva-koster-det/", "1624"],
]);
const sorlandsbadet = "https://sorlandsbadet.no/priser";

const copyrightLines = new Map([
  ["https://thewell.no/spa/ditt-spabesoek/priser-og-aapningstider/", [".rich-text p > span", "© 2026 The Well"]],
  ["https://drammensbadet.no/billetter-og-priser/", ["#footer-outer #copyright p", "© 2026 Drammensbadet."]],
  ["https://farrisbad.no/en/day-packages", ["#footer-no-wrap #text-844 p", "Copyright © 2026 Farris Bad"]],
]);

function visiblePage(html, url, poster) {
  if (barduUrls.includes(url)) return barduPage(html, url);
  const $ = load(html);
  if ($("meta[http-equiv=refresh i]").length) throw Error("Tariff page redirected");
  // Match each Lørenskog hall's own ticket button to the table it reveals.
  if (priceAccordions.has(url)) {
    const row = $('main .faq[data-id="faqsporsmal-' + priceAccordions.get(url) + '"]');
    const question = row.children(".divFaqSporsmal"), button = question.children("button");
    const answer = question.next(".divFaqSvar");
    if (row.length !== 1 || button.length !== 1 || button.text().trim() !== "Enkeltbilletter" ||
        button.attr("aria-expanded") !== "false" || !button.attr("aria-controls") ||
        answer.length !== 1 || button.attr("aria-controls") !== answer.attr("id") ||
        answer.attr("aria-hidden") !== "true" || answer.find("table").length !== 1)
      throw Error("Lørenskog ticket accordion changed");
    answer.removeAttr("aria-hidden");
  }
  // Sørlandsbadet renders prices from embedded product JSON. Compare all
  // ticket classes, notes, enabled flags and seasons as well as visible text.
  let productData = "";
  if (url === sorlandsbadet) {
    const data = $('script.sbd-root-data[type="application/json"]');
    if (data.length !== 1 || !data.text().trim()) throw Error("Sørlandsbadet product data changed");
    const payload = JSON.parse(data.text());
    if (!Number.isSafeInteger(payload.serverTime) || !Array.isArray(payload.products))
      throw Error("Sørlandsbadet price schema changed");
    delete payload.serverTime;
    productData = JSON.stringify(payload);
  }
  // A click on "Priser" exposes this municipal FAQ. Pin the separate
  // relocation notice as well, so the common tariff cannot leak to Ålgård.
  if (url === "https://www.gjesdal.kommune.no/tjenester/kultur-og-fritid/fritid/svommehall/") {
    for (const [id, label] of [["1108", "Priser"], ["1579", "Publikumsbading - Åpningstider"]]) {
      const row = $('main .faq[data-id="faqsporsmal-' + id + '"]');
      const question = row.children(".divFaqSporsmal"), answer = question.next(".divFaqSvar");
      if (row.length !== 1 || question.length !== 1 || question.text().trim() !== label ||
          answer.length !== 1 || answer.attr("aria-hidden") !== "true")
        throw Error("Gjesdal tariff accordion changed");
      answer.removeAttr("aria-hidden");
    }
  }
  $("script,style,noscript,svg,template,nav,header,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(node.attribs.style)).remove();
  // Østfoldbadet identifies the applicable year only in its footer price link.
  if (url === "https://ostfoldbadet.no/info/priser/") {
    const year = $('footer a[href="https://ostfoldbadet.no/info/priser"]');
    if (year.length !== 1 || year.text().trim() !== "Priser 2026") throw Error("Østfoldbadet tariff year changed");
  }
  $("footer").remove();
  const content = $("main").length ? $("main") : $("body");
  if (poster) {
    const images = content.find("img").filter((_, img) => {
      const src = $(img).attr("src");
      if (!poster.lazy) return src === poster.url &&
        (!poster.srcset || hash($(img).attr("srcset") ?? "") === poster.srcset);
      return src?.startsWith("data:image/svg+xml;base64,") && $(img).attr("data-lazyloaded") === "1" &&
        $(img).attr("data-src") === poster.url && hash($(img).attr("data-srcset") ?? "") === poster.srcset;
    });
    if (images.length !== 1) throw Error("Tariff poster changed");
  }
  // The Drammen offer sits outside its daily list of available slots. A
  // new price in that widget would need a separate comparison.
  if (url === "https://oppkokbadstue.no/badstuer/drammen") {
    const slots = content.find("section#ledige-tider");
    if (slots.length !== 1 || !slots.text().includes("Sanntid fra Periode") ||
        /(?:\bkr\b|NOK|pris|kroner|rabatt)/iu.test(slots.text())) throw Error("Drammen booking terms changed");
    slots.remove();
  }
  $("br,p,li,div,tr,td,th,h1,h2,h3,h4,span").each((_, e) => { $(e).before(" ").after(" "); });
  const clean = node => node.text().replace(/[\s\u200b]+/gu, " ").trim();
  // Fyresdal varies the order of its related article links between requests.
  // Keep the labels but sort just those list items before hashing.
  if (url === "https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall") {
    content.find(".sv-marketplace-sitevision-nkm-categories-list ul.normal").each((_, ul) => {
      const items = $(ul).children("li").toArray();
      $(ul).append(items.sort((a, b) => clean($(a)) < clean($(b)) ? -1 : clean($(a)) > clean($(b)) ? 1 : 0));
    });
  }
  // Fet displays both current and struck-through historical prices.
  if (url === "https://www.fetsk.no/folkebad/") {
    const retired = content.find("del").toArray().map(el => clean($(el)));
    // The Christmas edition additionally marks both entire old pool
    // descriptions as retired. They must never refresh active pool facts.
    // Accept only this witnessed complete retired list, or the prior three
    // crossed-out amounts. The current visible page remains independently pinned.
    const christmasRetired = retired.length === 19 && hash(JSON.stringify(retired)) ===
      "a1a813e045b92789ca9af85e488969ecfb70adc4f3b3d6dc03df75f027e12f06";
    if ((!christmasRetired && retired.join("|") !== "kr 40,-|kr 60,-|kr 130,-") || content.find("s,strike").length)
      throw Error("Fet retired prices changed");
    content.find("del").remove();
  }
  // Crossed-out prices are not active, even if a replacement has not yet
  // appeared. Fet’s known historical entries were checked separately above.
  content.find("s,del,strike").remove();
  content.find("[style]").filter((_, node) => /line-through/iu.test($(node).attr("style"))).remove();
  // These sites include a copyright year inside the ticket article.
  // Ignore only a 2027 rollover of that exact line, never any tariff year.
  const copyright = copyrightLines.get(url);
  if (copyright) {
    const [selector, label] = copyright;
    const line = content.find(selector).filter((_, node) =>
      !$(node).children().length && clean($(node)) === label.replace("2026", "2027"));
    if (line.length === 1) line.text(label);
  }
  let body = clean(content) + productData;
  // Only ignore live counters, thermometers and the optional footer language switch.
  if (url.startsWith("https://adoarena.no/") || url.startsWith("https://nordnessjobad.no/")) {
    body = body.replace(/Besøkende (?:\d+|-) (?:(?:Hovedbasseng|Kulp|Opplæringsbasseng|Ute|Basseng|Sjøvann) -?\d+(?:[,.]\d+)?°C ?)+(?:English )?/u, "");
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
  // Additional tickets checked 30 December 2026.
  "no-polarbadet": "58797178d4654329d1f99271db5441e0b2490b8056a9fe76d565534395351a6d",
  "no-the-well": "25c57d5b5faa69effce803992d24162e33af8ca59dcc84f1c06a41ca9e3ca9a5",
  // Batch 5, Lillehammer through Namsos.
  "no-dalen-svommehall": "b7c0114a45cea48f36e6138475092769b940f0caf2518c61e137adc9c05a2529",
  "no-fjellhamar": "a04f0e0b99574121715e840c09d9befe3408cede091f3537a4a42397cbfedde9",
  "no-gimse-svommehall": "87e6c4b112913de0d21e3b6ed93f31750ff3e107676a7a34c86a2b663eaf4423",
  "no-gullbringbadet": "ab4a2fff3229023341bc6ccd0a5a596c75c1d67d2e53e3a5722a3d25f2e7ffcc",
  "no-jorekstad-fritidsbad": "7752e8368026c4e6816ea24422388fdadf2d77ba0479a24258ba0a9e20f82414",
  "no-kjenn-folkebad": "d64bcdcf63166db3a1841c27a97c119828c667f1585455824ab23b897537d34d",
  "no-lustrabadet": "6aa3f35592a5f8bf6b842cb9cb2cfaee30bb58fd03c45faf4563068265a79bb3",
  "no-melvold-svommehall": "762f12dc4fc41e6aa6d4362b4a9630a5663f20fb0ac964f7bb67251bc8a69519",
  "no-meloy-fritidsbad": "a4394b51b1495b85e00b1bcc915ed0e42d982f82d9ceaa1487dfd31c20cc6e19",
  "no-moldebadet": "60df194e2ec8d157291156b7355a3f202c3434c07e4fdf3a4fd362cde60dd855",
  "no-nesset-folkebad": "7b4551a231dae805307f568741efd43ea399c29b3a1123d6a665b26d89506829",
  "no-skjetten-svommehall": "f21ee7e6bc7f2363c0e63f7225aabad2222d86596a8dc2833cba369ef26c558d",
  "no-sorlandsbadet": "89334193db6966f658d1ca663fae1c88468e199ab9ce1ab37f525de5dcce3c08",
  // Batch 4, Indre Østfold through Lier.
  "no-aquarama": "c9bfe87ac596cd4b012abb950747f22c1e640dabf56c2f2bdf580430b89f0b22",
  "no-atlanterhavsbadet": "5e1d6be3da837ecd1d662dca2696054eca860d66878b3399784e3b66011345a0",
  "no-farris-bad": "d3232302912e483b637cbd056fc95c9d8a8189c3bbf0a4a405cc487d0ff58019",
  "no-farrishallen": "150b49e8280411a9aabea58e6c853df5200f2aacc8d067fd642044e999c16ebe",
  "no-hardangerbadet": "66e1fdd2b303d9278d4384f4d9fd6a08a9917fa67ef1247d82229e483daed241",
  "no-hedrum-svommehall": "98117590996ff76e06c2180b7ff007c6fa328627eb6a84de6d638b4c7fafed15",
  "no-karmoyhallen": "3e7e1e6e0e2827af11f7028d362a17b01e238aa1da014cd66b80f15a03601683",
  "no-knapstad-svommehall": "8334770961b8fc9c622cc1d16d3b8d99bc165f4fb66a07a0171db14f9f6293ce",
  "no-kongsbadet": "42e593f1124b18dd333fe356f6e1c7ced605e455c2b66f7c663fcb6432d7adaa",
  "no-kragero-resort-spa": "b8c2b15ed8fd2e86c4909f599dcbbe556c87fcdf05b6ace69685f7e87c859f1e",
  "no-kragero-svommehall": "53b4bbfcfcd2c5f272b9b60597f99b66d5f00ed55abd0222f4cca8800d35720e",
  "no-kvinabadet": "e29bd2f983257ea1b66c7881b605bd9d1574211c8cdb9d696cc71c6be652f913",
  "no-lier-svommehall": "70da9d982e18f6c3b3630b924e963e3fd95b835e2f4f77ec723c7134b9dcdbaa",
  "no-norefjell-velvaere-spa": "b87564de33e684ba7ce1a1999702cf6d43c5c097ab139b6e77b8ab5dbd2cc346",
  "no-tronderhallen": "8796daa3eb9667458cf79855a27bc9be45498844f80a4bf5fe5182bdafc5fe94",
  "no-ostfoldbadet": "d7a5a56d23726e6a205df4c91b645e8619b24f4346dfd32178b810ad29e59db0",
  // Batch 3, Hábmer through Indre Fosen.
  "no-ankerskogen-svommehall-og-idrettspark": "82eab5366519ce6d828ddcc694bdafe4386d1b0b1c2d7763253c9587e8b6ceb7",
  "no-bakkenteigen-svommehall": "bfcf7aee556e94e8cd69274ef066ed1d8bb387eafa84892793d8e99bd67294f6",
  "no-breidablikk-svommebasseng": "ac044779f3dc2f1a0b85cb674bbe93fd3f4287e98547cd8074bb300243fbffa4",
  "no-drag-svommebasseng": "e072390114929ef8ea330f491c5f6914490ed8090f05e4d41a2a8599f7f2be55",
  "no-fyri-pool-club": "3efc067bcda1584275699edceb3675f6cd03b4cb304124b2246cf304d9f69ac0",
  "no-grottebadet": "001fb3e7ef1d80bcee1650cda43e2d250e2ca02d348990f5ae269c2255694986",
  "no-hitrahallen-svommebasseng": "ea56da318e2c8c4f782829c920f168fd08218f3c671e86ec29bcf2b119fc906d",
  "no-holmestrand-svommehall": "ce7129673c85dcbb0b701e53698be0c1b37363ff11a5b34b71c52a5361d36d1d",
  "no-horten-svommehall": "ccaf7bdb3cc2b06a858cfbbdd4deb011d5ba7d1a476e1446c4531b0d21fb2615",
  "no-hoyangerbadet": "395b3386ab72e1b85de610f0014bdb9be51dd4821400ef6ed36189e9de317c97",
  "no-isbjornhallen": "677cced2091d2c34cddd2ac9cddbc3c577e15a53ba8f613000c6e5a633876bf7",
  "no-remmen-svommehall": "ca86d390d65103c037ef7781d8cae026c8ec794597aad0452b382d4bf57c9074",
  "no-ringeriksbadet": "947792345acb24f6a4c7829705ced972d6dc65de790ef0bda9ec2326e3970117",
  "no-sanitetsbadet-hammerfest": "2ae81bb70dd0293e6879fa1cbc2404b4d783ab6aa0fbb22adc0f13789145faa0",
  "no-sunnmorsbadet-fosnavag-as": "8470a8bc41737747bb8357705b0a0beea2e62a629ab2f2b32e8669c150b59c6c",
  // Batch 2, Drammen through Grimstad.
  "no-bolgen-badebyen-drobak": "cc6bcf7efcb0f289619db54760e57d396ffd17f33888ea5653215a66449392b2",
  "no-drammensbadet": "ccc2a104b2873e4892f1981035cb5c3b299f20de1404729ab5543e402333793d",
  "no-eknes-svommehall": "c4f0ec2bd67a536881573deeb97d438921cd7dfbe6f16b7e0431f3e40bff93ca",
  "no-elverum-svommehall": "bd5c3e6f2a920e4d1b3784f6dd2a226bab3998afa978041877cb4215b130d589",
  "no-fauskebadet": "3cfb38a3726c4446864077fb60dfd2da68e43b32d94719051e71f911ab8d7e07",
  "no-fla-svommehall": "36fd8cca045c3eb4ac0288c5eaa067a8495502e912caf84406049f567d10b243",
  "no-frolandia-bad": "16c91122db5f3e697aafd1d85309262d704ae20fe4cb56f877ad1293e4d9847c",
  "no-fyresdal-symjehall": "14b2a622e6438fa314a82f41585aaf435d6cb1acca2e7e4df2866ba4ee48c124",
  "no-gaustadbadet": "61041bb9ddb2518a3b316ce71b2cb2d124bdfa9d8ecc570b0463726de0ac563e",
  "no-grimstad-svommehall": "73106f223ab31299f182b5ffa71637df977e9c8965cac878f8a1a30ec66e42c0",
  "no-kongstenbadet": "38e960507410c9c49c1b4f1f202ef2da96182d540647cc0e914d0ac5a2081f0a",
  "no-oltedal-svommehall": "6c160e5282f58d52ff24531b73f5b41fa73fcfe27cd5e83d432f84ab4867ef9a",
  "no-svommehallen-gol": "b365fc28b0c24afb944131847024663aeb4491bec6ffaa0ea87490ec95b4122f",
  "no-tropicana-badeland": "1d3a060d93a3cbeef3d3f68590df1d7c6110494f835fb25584d45fa9b8f72818",
  "no-ueneshallen": "40904066ed7f8b37187938fb608b9e9f8f3802beae63f6d607fd34fa5970b744",
  "no-muritunet-svommebasseng": "0b6be4c70df6e6d65945fbeff6cadbe765dcc8c23315f311d8a9dd7019a39090",
  "no-stordal-skule-symjebasseng": "e1a9455226c252db00d515146fd7373de7f988728241b39282f636582709ee6d",
  "no-meretes-garden-badehus": "7c37f696da784c56486b443b2fabded2f86fb3a2d6080eb3518637d1c0c0c2a2",
  "no-oppkok-drammen": "c3dc13f551273f50497ced65b001b41b3e83358d8a595c002935bd467dd655f9",
  // Batch 1, Alstahaug through Bærum.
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

// Lustrabadet published its 2027 poster on a separate announcement page.
// Both editions are pinned so an independent price or site edit survives.
const luster2027 = {
  url: "https://www.lustrabadet.no/heim/nye-prisar-fr-1-januar-2027",
  offer: "f20a5196153359348e083b30971c9fd4dfd1f5a0d93c4b858fac47bcaf57cebf",
  title: "Prisar og billettar",
  scope: "Einskildbillett 2027",
  prices: ["Vaksen frå 18 år 215 kr · barn 2–10 år og ungdom 10–17 år 180 kr", "Student og honnør 180 kr · baby 0–2 år 95 kr"],
  terms: ["10 % rabatt ved kjøp av tre eller fleire einskildbillettar. Avklar billettype for toåringar med resepsjonen."],
};

// The live Drammensbadet tariff changed before New Year; the new table
// has no future effective date. It is not a recheck of the previous offer.
const drammenCurrent = {
  id: "no-drammensbadet",
  website: "https://drammensbadet.no/",
  url: "https://drammensbadet.no/billetter-og-priser/",
  reviewed: Date.parse("2026-12-31T19:49:48.313Z"),
  digest: "e8e88a398efa763ef4b61dc0d1ed23889043561cdb8dafe9484ecc8b688c0e9a",
  destination: ["Drammensbadet","Drammensbadet","3301","Drammensbadet","Danvikgata 40, 3045 Drammen","mixed",false],
  previous: {
    title: "Priser og billetter", scope: "Enkeltbillett bad · mandag–fredag / helg",
    prices: ["Voksen 210 / 220 kr · barn 6–17 år 140 / 150 kr · barn 0–5 år 70 / 80 kr",
      "Student 175 / 185 kr · honnør 180 / 190 kr · familie (2 voksne og 2 barn) 575 / 605 kr"],
    terms: [],
  },
  offer: {
    title: "Priser og billetter", scope: "Enkeltbillett bad · mandag–fredag / helg",
    prices: ["Voksen 215 / 225 kr","Barn og ungdom 6–17 år 140 / 150 kr","Barn 3–5 år 70 / 80 kr",
      "Barn 0–2 år gratis","Honnør / student 180 / 190 kr","Familie (2 voksne og 2 barn) 575 / 605 kr",
      "Familiebillett ekstra barn 70 / 80 kr","Tilskuerbillett 125 kr"],
    terms: [],
  },
};
function matchesDrammenOffer(section, offer) {
  const active = section.admission?.[0];
  return section.id === drammenCurrent.id && section.website === drammenCurrent.website && !section.reservationOnly &&
    section.admission?.length === 1 && Number.isFinite(Date.parse(active.checkedAt)) &&
    isDeepStrictEqual(active, { ...offer, url: drammenCurrent.url, checkedAt: active.checkedAt });
}

const pages = {
  [bardu.fees]: "cd7af388fc6e0a15e8d1b4f0228b22106348b8e6e28d34816e2b4afd2a9cdecd",
  [barduUrls[1]]: "8c2fc4081dfd3e76246f75188683acaa9fa17b04e1b79bdc3abb1bb6e1f05d84",
  [luster2027.url]: "a11c7ddf5a3e12a23d3596173911ab14c0e39320572e6be35745150a6716cbe1",
  // Additional tickets checked 30 December 2026.
  "https://www.polarbadet.no/priser/": "cc8b494e3be16512be7fcffc2932eeb635134f73c4481599341e5a0331d0c4cd",
  "https://thewell.no/spa/ditt-spabesoek/priser-og-aapningstider/": "cae48b9cb10df92ea3df59840947295fea7dca71cb77b702689595525a032082",
  // Batch 5, Lillehammer through Namsos.
  "https://www.fetsk.no/folkebad/": "167d603c88f3cb51a0811d2606005371586c6f4655b5c88ea9d0dcc44c2060b7",
  "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/apningstider-og-priser/": "48d526fe66b547fe071fb1a1479b22c60f9f1c6e62a47eaa263fc67e0ba5cfeb",
  "https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/gimse-svommehall": "31f994857a62e7f1d9ea1fe202ba7b7d495e1ea323dea0f0b18a73b80fb7c0c5",
  "https://www.gullbring.no/bad": "3e355defcb6d1087212df2ab3d3747d73fba71306f0cc43661df9a7102132136",
  "https://jorekstad.no/priser/": "623ed5699532b5ea4906da12962e8ca757cc77b06cda85f719d278a989493f0a",
  "https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/kjenn-folkebad/nar-har-vi-apent-og-hva-koster-det/": "05694f394963af46953aaae257e4be3712d3c6494f3aa94ac10b30f5889c23ac",
  "https://www.lustrabadet.no/prisar": "02e0a5898bf7f83051c11d6cba9f9cea22aab27a9f13e2f0f065958d3eba43d5",
  "https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/folkebadet-pa-frogner---melvold-svommehall/": "a372f95bed58eadc94607ed08b6e1069eea3c91a04abd82318718f646aa9c4b8",
  "https://www.meloy.kommune.no/fritidsbad": "8965ae0aab79e53faa2f57cdf0edbf201c58dda7d3bafcf4b07dfbcdb1d08fc1",
  "https://www.moldebadet.no/priser/": "ea6539828614c7d9aa388b40a4221982dd23918b7332cb7624f8f0ba8ef2eeab",
  "https://www.molde.kommune.no/kultur-idrett-og-fritid/fritid/svommehall-eidsvag/": "55f476849f056e25ecb3058ef104ca814af04d5ccdd267bac5a90f33311c2696",
  "https://www.tritonlillestrom.no/folkebad": "ad9a8be5d0e3bb7d064412d08f56722aaf8e98196e63adbe4853c9873f2de090",
  "https://sorlandsbadet.no/priser": "61582bdef8a8b0ed86807f360aaf506e31782d5c4fc83a162f6a249a15c3a1e8",
  // Batch 4, Indre Østfold through Lier.
  "https://aquarama.no/badeland/priser": "5f9497f7facb4c95648cfc36f8a8a41e7c19cda53c659b0d91f2caaa0c8b2a33",
  "https://www.atlanterhavsbadet.no/priser/ordinaere-priser/": "71061c6a893fbd4b48b50923998fef42695ca79ea93dae01b4901bb0569e05df",
  "https://farrisbad.no/en/day-packages": "baf4e627a86dea7c7ae9f4c619c74a6cc65daa5d786fe0f8b9a5bb66749433f1",
  "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/farrishallen/": "ac51fe091f5fcaf31acb330d871270fb057945ee68d2675cee66347af8f22dde",
  "https://www.hardangerbadet.no/prisar/": "98bac3717c0f97bd5d7ca8ec53f764e07d65530b02fedb2e639cc49aef9829c2",
  "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/": "410cb14ae28d983a80b6e7064106e22bfe8e306a4b219036a570ad305e78ed8c",
  "https://www.karmoy.kommune.no/innbygger/kultur-og-fritid/karmoyhallen/": "68bad077a5bdded33cb0012b93ca913f953ccb6a7f59db6b2b8cef6ab50c1851",
  "https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/kultur-og-fritidsaktiviteter/svommehaller-og-bad/folkebadet-pa-knapstad/": "acf10d425aaddaed5b131a8bc361d3f1c5724ab84bae22703609265982ca103d",
  "https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/": "c7ba179b35db9851bc8103f9a38c242886b8fe31a658c1ece02501ffc428e7a4",
  "https://krageroresort.try.be/offerings/categories/692da37d50cc14ce5e09499a/dagspa#results": "eabbaf223aea50b267c5aed65621f6980c0134434e32156b84691ed5bfc34939",
  "https://www.kragero.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrett/apningstider-svommehallen/": "1052cf0f85066a08672bce2f0344a3c3437eb29ec1d6b4b6aee48e11f527150d",
  "https://kvinabadet.no/priser/": "5a6c16150a6176fc944156b48ea1ac7a6c18d12189121e690f2ad00ebdec508d",
  "https://www.lier.kommune.no/kultur-og-fritid/lierhallen/": "b0bb9202ef4a81be834c58453489b7023561dbfac3caa34a9679ab81e883d07f",
  "https://norefjellskiogspa.try.be/items/662266ace6ea4649b9047545/spainngang": "e0aa6429ee5c9bdab6f64a0a2a6b8706731fcbc59b442cfa70dd10b1fbfe6879",
  "https://www.levangerarena.no/priser/": "07885d3bcdc645d32fbe9d85fd15de73732c3063cfe3e9aa3c51e5c42aa3da23",
  "https://ostfoldbadet.no/info/priser/": "6e3aae08a00ea4d6c2e71a9a25660cf96655abc23e4be73fa5ecdedd16fce9cc",
  "https://www.krageroresort.no/en/spa-2/": "fc604dad08c16f3f2fe6c864656c1bfdc8b320d343d7dd0b277b915d1c684ab1",
  // Batch 3, Hábmer through Indre Fosen.
  "https://www.ankerskogen.no/svommehall/": "5d500818943e984fc0aef7e54f2b28bbef956df7e75333248862486038d958bd",
  "https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold": "3a9eb609d135f9b4f8170b208e7b38e0d6cbc77078392403a6e23f0970b1aca5",
  "https://hammerfest.kommune.no/ung/fritidstilbud/liste-a-a/svommehaller/breidablikk-svommebasseng/": "9b6f67c7310f01be6d55a23d194246ed773cdef6cee931a4059db2ddbadb1d86",
  "https://www.hamaroy.kommune.no/tjenester/barn-unge-og-familie/svommebasseng": "52e4d0614d4de940079efd910a0ce576d2d450ff56fe6976667005e1b6b5e2ea",
  "https://fyrinorway.com/pool-club/": "8e3261e019c262efe7ff5a95a236874cde09334d23cacaa7f59bfa2d8b204f62",
  "https://grottebadet.no/priser/": "001a99ea836be0ad191277487b7601455069070c9201d557214d0d33141427d2",
  "https://www.hitrahallen.com/svommehall/": "d768f28d4af4ea0b1ded3ce75f1e362b2f5d453e81e1aa585a01c62a1e37d310",
  "https://www.holmestrandif.no/svomming/": "1b338469df7059ba55df31a75cfad242501ad61999186af4335ac0a5232be25c",
  "https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/": "a09b944860834cd60555dc67fedcebd6153195aebb91af22c803a0d6bf6567f1",
  "https://www.hoyanger.kommune.no/hoyangerbadet/prisar/": "92228ccf4561a5bbe47fcdd6ebfd05d14d18f57b627e31cef08fb47c61ed11f9",
  "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/isbjornhallen-svommebasseng/": "c5ed8f7055f0ff3d69dfe1330a0ee16c61d9b84825411fa49a444d6eb1012821",
  "https://www.halden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/idrettsanlegg/remmen-svommehall/": "6fb6334b7114e6450adfed02088b83498fb466c5153548ea459ef8cb5763a371",
  "https://ringeriksbadet.no/priser/": "3c03d41eab30856bdf2e230abcd0cc15a0c6c33d485d1b0644c72beca3fa6913",
  "https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/sanitetsbadet/": "6065c365689f37091c2161acf93795b2620c19f0d485c873948973e0ff000628",
  "https://www.sunnmorsbadet.no/prisar": "e9f18db387d852f20be4559c7bd4cd411018c16ba1b556b5d6e810ae35233449",
  // Batch 2, Drammen through Grimstad.
  "https://bolgenbad.no/priser/": "522b699de8997c4317bd17b1cf1879f5d85e842b5b7a2f3770fc4ae57b8acd15",
  "https://drammensbadet.no/billetter-og-priser/": "287c76e621258063e43c0d2709c77e46d1220d6f7a7a373d2a702d8c0ddb2ded",
  "https://drammensbadet.no/eknes-svommehall/": "c34a60bed0cf74b0e90bafd28e1bdc334780f3444971e5c09366d48857ba60de",
  "https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/": "0648f6cea2a6b9dcdc634dbd50a0c648c65641014592f079ebb0b6e052fbb7d7",
  "https://www.fauske.kommune.no/tjenester/kultur-og-fritid/svommehaller": "c5a347521f1d11a3ad0de03a5218d73cdfa963081517b121f0061fb9e67637ae",
  "https://flaa.kommune.no/meny/kultur-og-fritid/svommehall/": "9de04155b98f6d1007fe62df75d09610bbae242a53bd1bad5ec05aa880938914",
  "https://www.froland.kommune.no/frolandia/bad/priser/": "ac300157d0522cfd46bcdf187f8cc34960f250a4e2f359e7d25adf98c18339ef",
  "https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall": "57f35463eff8fe83c934356572c020127334de93ce029d24a180ac9d1859cddc",
  "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/": "efda99c207e76d3db6ff1312d62f09499f4c648d73c6884f398f3be736528661",
  "https://www.grimstad.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/": "fd848f5d5b89583ce99b62bf9b659b4f583718a5935780e07832fe11b8e3ca49",
  "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/": "e2cf1c9ffca5d28cade3bbd8ebcc3fde888833a8072801b480d6f8ec113ecea5",
  "https://www.gjesdal.kommune.no/tjenester/kultur-og-fritid/fritid/svommehall/": "9a8e5d0cb2a83bb13290c816299ebe82d473686567293c18401e91b8789fc4b5",
  "https://gol.kommune.no/meny/kultur-fritid-og-aktivitet/offentleg-bading/": "2ccad6c11292ba7acf314d12a7045f16aab74f8a966d67766a82df151af88d59",
  "https://pers.no/tropicana-badeland/": "f7fda1872450cf47d40b4f207e4b54d06575af692873d5cf6a4e22d301052659",
  "https://www.flekkefjord.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettsanlegg/svommehall/": "9d06b069c87448e5f61f0f5d258bea7270ec0c63b1fd09150eea07dac241f7e6",
  "https://www.muritunet.no/offentleg-bading": "b2e21e29056f827ecaaf42fc6194e755f0b487f2e0452553975f94b13e4ea44a",
  "https://www.fjord.kommune.no/sjolvbetening/betalingssatsar/barnehage-og-skule/stordal-skule-leigeprisar.64991.aspx": "17b7d207aea4989e60684491359000e6717bae67c01c504813d97bd425aaa500",
  "https://meretesgarden.no/meditasjon-yoga-spa/": "5d1eac6e17d069c89e31cdd3fb2b23c2eb55f22c4b04bdd4c0c92ddeb0255d3b",
  "https://oppkokbadstue.no/badstuer/drammen": "3f2d87d376615131c358f272b1562c38b1db2c4f11a17c6adf4397b803fa5508",
  // Batch 1, Alstahaug through Bærum.
  "https://adoarena.no/billetter/": "e4803d1f4d4a03d54c7a249af83d45de5bfced50caca854f8e3ccff6c7582870",
  "https://www.austevollbadet.no/opningstider/prisar": "6d9c5e2dc5b5b2d453e867a58b41d8d202ae320c68f0c26638b81ba4c0f03416",
  "https://badeparken.no/apningstider-og-priser": "167b1fc38a33f807627b8798de9b42a8c3309e2c77d1d5cbd76e7d976a5a0a26",
  "https://www.bardu.kommune.no/offentlig-bading.543611.no.html": "376e3bc347fdff8aea40441d046f4cbba1249156f34e95e63bae88c2f9fb23dd",
  "https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/barum-idrettspark-svommehall/": "344daa3c5b9b25f4d7cec37a5d27898f85c85940b81840d29546d9d1f7a17dad",
  "https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/": "77878bf57b6d730b61185d5029b6d0f820f4dc8d0de0f0c82739981bf1bbfa05",
  "https://www.shiul.no/folkebadet": "22b0a92d149d64d87f23c10fdcf9e81f63df9a3368544ca6a109ec0bc54f741a",
  "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller": "d9e6d46043fdf749e48fe06f1c038337276ccbc76ba0acc93de137285bedcde9",
  "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/": "8683131820f21eff2b2f4447d99087230825920ad1d6ad49ae801283744917c2",
  "https://hovden.com/hovden-fjellbad/priser-og-medlemskap": "afd3ec7cebb496b1e06eaeb2841bffcb70715534a2ef6ea52351a08a5f697519",
  "https://www.kulturbadet.no/priser": "8348aced5695c558a17ab9b048c2c81b8a88e7558a2583ab456765581ec03c60",
  "https://www.baerum.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/svommehallene/nadderudhallen/": "7ba042e46884b85b7c0af183ae975434f783d0e9869c5fd3da8980d6e4f5a3e7",
  "https://bodospektrum.no/nordlandsbadet/priser-og-apningstider/": "87dd7fd9020e1fc9e12cb7f36a41607ac873c031a8f9b2234e048abd145bd8a9",
  "https://www.nordlysbadet.no/priser/": "aba744f2a558e94569866b83331c9e7406f49e541e7018ecc37f32a059536828",
  "https://nordnessjobad.no/billetter/": "47ba35908fb8b251c2ebe8c20b9fc479ce3bb6ff54f6f296fb9c58bb19cc2dff",
  "https://www.osbadet.no/priser": "49c0d8abbe395d697f6d8e5e1c45981ab8c9628e4329fbd78c92ecf6d50314d3",
  "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/": "bd56b705c00dce8b380c18ed43a8659f2104610267ec1d25d67c987a34bd3bc9",
  "https://romskogspa.no/dagspa/": "af3f21285c87f7c30d2c8e1da0ebb6220ebe43a44efc0b83cc611eba9844adb3",
  "https://www.roykenbadet.no/priser": "d7e2560028c965974d22085a81acad31686067c0bf918a392a9823444d8a70c2",
  "https://www.arendal.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller-og-basseng/stinta-svommehall/": "aa6e50d7adf3bc4a64fdc3a884396237e745255da00373852f20e6c24dfa4a3e",
  "https://vestkantenopplevelser.no/priser": "a185faa7e3c549258fd772132085b4e1baa849912a3074d6c32dc45e4285693b",
  "https://nordnessjobad.no/arrangementer/julebadet-2026/": "53b59d746162e6690d992a88c883c772ec585d1c3d001b1cc04e1cff12a3dc70"
};

const posters = {
  [luster2027.url]: {
    url: "https://images.squarespace-cdn.com/content/v1/61f93be8ad75195f57fbe332/2513ea67-9d94-495e-84b8-9055208e68f3/Prisliste+2027.jpg",
    sha256: "f0d0831506b2b9e083d4830e48521608d23e741bcab02d88a0c92d22d91fc15a",
    srcset: "378668814becbb7776ce871aacc950a0834b25eb0fc153489de964b54cd6d4c6",
    webp: true,
  },
  "https://www.lustrabadet.no/prisar": {
    "url": "https://images.squarespace-cdn.com/content/v1/61f93be8ad75195f57fbe332/470e98da-fed2-44f5-9bf6-47109b1796eb/Prisar+2026.jpg",
    "sha256": "6e5f39f709bbab2ff54038cd947a9cfa542976d2a96e460540644c70a69c5f32",
    "srcset": "45ea0156f0e38ffec4d4c8a1d9fa700594cea2e110423b8c87d442a8e8aba2a1",
    "webp": true
  },
  "https://bolgenbad.no/priser/": {
    "url": "https://bolgenbad.no/wp-content/uploads/2026/02/2026-Prisliste-in-progress-scaled.png",
    "sha256": "1c2bc113b18f6bba49d1c7ff5aa6d65c7cbfcf4d7babe0fb8517f66d2c3e5d6b",
    "lazy": true,
    "srcset": "7a48b04671bffa425a88eef434c1b64e38ac1c7b50415294eb08e5255be69c7b"
  },
  "https://www.austevollbadet.no/opningstider/prisar": {
    "url": "https://cdn.yourvismawebsite.com/img/04/6ca2dde6-904d-4b5c-b96d-3ff0aa643df5/1920",
    "sha256": "3f25e11e7787875e0709d9610fa50720ed3cd0b71db6cb315d4468ae61704018"
  },
  "https://www.shiul.no/folkebadet": {
    "url": "https://static.wixstatic.com/media/df945f_554b8b94e7d949458ef901c584bcae94~mv2.png/v1/fill/w_250,h_328,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Skjermbilde%202024-11-19%20kl_%2008_06_52.png",
    "sha256": "683c6550589b22fc73b786919d4ab59e8fbb8ceab0cf9e055e2d490fbef05a41"
  }
};

const supplements = new Map([
  ["no-nordnes-sjobad", "https://nordnessjobad.no/arrangementer/julebadet-2026/"],
  ["no-kragero-resort-spa", "https://www.krageroresort.no/en/spa-2/"],
]);

const lastChecks = new Map([
  ["no-skjetten-svommehall", "2026-12-17"],
  ["no-bakkenteigen-svommehall", "2026-12-13"],
  ["no-hedrum-svommehall", "2026-12-16"],
  ["no-holmestrand-svommehall", "2026-12-18"],
  // The next operator editions have independent live article checks, with
  // separate start dates for the January prices and Muritunet reopening.
  ["no-aquarama", "2026-12-29"],
  ["no-atlanterhavsbadet", "2026-12-29"],
  ["no-djupet-aukra-kulturhus", "2026-12-29"],
  ["no-horten-svommehall", "2026-12-29"],
  ["no-muritunet-svommebasseng", "2026-12-18"],
  ["no-dalen-svommehall", "2027-01-31"],
  ["no-nordlandsbadet", "2026-12-29"],
  ["no-tronderhallen", "2026-12-29"],
  ["no-ueneshallen", "2026-12-29"],
  // 30 December recheck. Keep the 2026 default below for annual tariffs.
  // Only these unchanged, undated or explicitly cross-year offers continue
  // after New Year. Stop a day before the next season or tariff boundary.
  ["no-ankerskogen-svommehall-og-idrettspark", "2027-12-30"],
  ["no-austevollbadet", "2027-12-30"],
  ["no-badeparken-i-langesund", "2027-12-30"],
  ["no-drag-svommebasseng", "2027-04-29"],
  ["no-drammensbadet", "2027-12-30"],
  ["no-farris-bad", "2027-12-30"],
  ["no-farrishallen", "2027-06-12"],
  ["no-fjellhamar", "2027-12-30"],
  ["no-fla-svommehall", "2027-12-30"],
  ["no-folkebadet-hemnes", "2027-12-30"],
  ["no-frolandia-bad", "2027-12-30"],
  ["no-fyresdal-symjehall", "2027-04-29"],
  ["no-gimse-svommehall", "2027-04-29"],
  ["no-grottebadet", "2027-12-30"],
  ["no-hardangerbadet", "2027-12-30"],
  ["no-hitrahallen-svommebasseng", "2026-12-31"],
  ["no-hovden-badeland", "2027-12-30"],
  ["no-hoyangerbadet", "2027-12-30"],
  ["no-jorekstad-fritidsbad", "2027-12-30"],
  ["no-karmoyhallen", "2027-03-30"],
  ["no-kjenn-folkebad", "2027-12-30"],
  ["no-knapstad-svommehall", "2027-04-29"],
  ["no-kongsbadet", "2027-12-30"],
  ["no-kragero-resort-spa", "2027-12-30"],
  ["no-kragero-svommehall", "2027-12-30"],
  ["no-kulturbadet-sandnessjoen", "2027-12-30"],
  ["no-lier-svommehall", "2027-12-30"],
  ["no-melvold-svommehall", "2027-05-30"],
  ["no-meretes-garden-badehus", "2027-12-30"],
  ["no-nesset-folkebad", "2027-03-18"],
  ["no-nordlysbadet", "2027-12-30"],
  ["no-norefjell-velvaere-spa", "2027-12-30"],
  ["no-oltedal-svommehall", "2027-12-30"],
  ["no-oppkok-drammen", "2027-12-30"],
  ["no-osbadet", "2027-12-30"],
  ["no-polarbadet", "2027-12-30"],
  ["no-remmen-svommehall", "2027-05-30"],
  ["no-ringeriksbadet", "2027-12-30"],
  ["no-risenga-svommehall", "2027-12-30"],
  ["no-sorlandsbadet", "2027-12-30"],
  ["no-stinta-svommehall", "2027-12-30"],
  ["no-stordal-skule-symjebasseng", "2027-12-30"],
  ["no-sunnmorsbadet-fosnavag-as", "2027-12-30"],
  ["no-svommehallen-gol", "2027-03-19"],
  ["no-the-well", "2027-12-30"],
  ["no-tropicana-badeland", "2027-06-12"],
]);

// Review tooling only. Fingerprint a locally captured official page without
// writing the manifest, changing the catalogue or advancing any timestamp.
export function norwegianTariffFingerprint(facility, html, url = facility.sections[0].admission[0].url) {
  if (url !== facility.sections[0].admission[0].url && url !== supplements.get(facility.id) &&
      !(facility.id === bardu.id && barduUrls.includes(url)))
    throw Error("Unreviewed tariff supplement");
  return { id: facility.id, offer: offerProof(facility), url, page: visiblePage(html, url, posters[url]) };
}

export function norwegianTariffRoute(facility, now, plan) {
  if(facility.id==="no-suldal-bad")return suldalTariffRoute(facility,now,plan);
  const section = facility.sections[0];
  const day = oslo.format(now);
  if (facility.id === "no-dalen-svommehall" && day < "2027-01-10") return;
  // Stop a day early. A successful check is displayed for another 24 h.
  const newLuster = facility.id === "no-lustrabadet" && day >= "2027-01-01";
  const through = newLuster ? "2027-12-30" : lastChecks.get(facility.id) ?? "2026-12-30";
  if ((facility.id === "no-polarbadet" || facility.id === "no-the-well") &&
      (!(now >= new Date("2026-12-30T09:32:04Z")) || section.reservationOnly)) return;
  if (day < "2026-12-12" || day > through || (facility.sections.length !== 1 && !isNorefjellBathPair(facility)) ||
      section.admission?.length !== 1 || !Object.hasOwn(offers, facility.id) ||
      (newLuster && section.reservationOnly)) return;
  const newBardu = facility.id === bardu.id && now.getTime() >= bardu.reviewed;
  const newDrammen = facility.id === drammenCurrent.id && now.getTime() >= drammenCurrent.reviewed;
  const newFarris=facility.id===farris161.id&&now.getTime()>=Date.parse(farris161.checkedAt);
  if(newFarris){
    if(!matchFarrisVenue161(facility,section)||Date.parse(section.admission[0].checkedAt)>now.getTime())return;
  } else if (newDrammen) {
    if (!matchesNordicReviewPin(facility, section, drammenCurrent.destination) ||
        ![drammenCurrent.previous, drammenCurrent.offer].some(offer => matchesDrammenOffer(section, offer)) ||
        Date.parse(section.admission[0].checkedAt) > now.getTime()) return;
  } else if (newBardu) {
    if (!matchesBardu(section) || !matchesNordicReviewPin(facility, section, bardu.destination)) return;
  } else {
    const proof = offerProof(facility);
    if (proof !== offers[facility.id] && !(newLuster && proof === luster2027.offer)) return;
  }
  const [offer] = section.admission;
  const urls = newBardu ? [...barduUrls] : [newLuster ? luster2027.url : offer.url];
  if (supplements.has(facility.id)) urls.push(supplements.get(facility.id));
  if (plan) {
    for (const url of urls) {
      plan(section.id, "admission", "norwegianReviewedTariff", url, undefined, through);
      if (posters[url]) plan(section.id, "admission", "norwegianTariffPoster", posters[url].url, undefined, through);
    }
    return;
  }
  if (newFarris&&matchFarrisOffer161(section,farris161.previous)||newDrammen && matchesDrammenOffer(section, drammenCurrent.previous) ||
      now.getTime() - Date.parse(offer.checkedAt) >= halfDay) return urls;
}

// Called on the isolated draft only after every planned page and poster
// matched. The ordinary route advances just the verification timestamp.
export function applyVerifiedNorwegianTariff(section, urls, checkedAt, verified) {
  if(urls[0]===suldalBookingUrl)return applySuldalBookingTariff(section,urls,checkedAt,verified);
  if(section.id===farris161.id&&Date.parse(checkedAt)>=Date.parse(farris161.checkedAt)){
    if(!verified||!isDeepStrictEqual(urls,[farris161.url])||![farris161.previous,farris161.offer].some(o=>matchFarrisOffer161(section,o))||Date.parse(section.admission[0].checkedAt)>Date.parse(checkedAt))return;
    if(matchFarrisOffer161(section,farris161.offer)&&Date.parse(checkedAt)-Date.parse(section.admission[0].checkedAt)<halfDay)return;
    section.admission=[{url:farris161.url,checkedAt,...structuredClone(farris161.offer)}];
  } else if (section.id === drammenCurrent.id && Date.parse(checkedAt) >= drammenCurrent.reviewed) {
    if (!isDeepStrictEqual(urls, [drammenCurrent.url]) ||
        ![drammenCurrent.previous, drammenCurrent.offer].some(offer => matchesDrammenOffer(section, offer)) ||
        Date.parse(section.admission[0].checkedAt) > Date.parse(checkedAt)) return;
    if (matchesDrammenOffer(section, drammenCurrent.offer) &&
        Date.parse(checkedAt) - Date.parse(section.admission[0].checkedAt) < halfDay) return;
    section.admission = [{ url: drammenCurrent.url, checkedAt, ...structuredClone(drammenCurrent.offer) }];
  } else if (urls[0] === bardu.fees) {
    const time = Date.parse(checkedAt);
    if (!isDeepStrictEqual(urls, barduUrls) || !matchesBardu(section) ||
        !(time >= bardu.reviewed && time < Date.parse("2026-12-30T23:00:00Z")) ||
        !(time - Date.parse(section.admission[0].checkedAt) >= halfDay)) return;
    section.admission = [{ ...section.admission[0], url: bardu.fees, checkedAt }];
  } else if (urls[0] === luster2027.url) {
    const day = oslo.format(new Date(checkedAt));
    if (section.id !== "no-lustrabadet" || day < "2027-01-01" || day > "2027-12-30") return;
    const { url, title, scope, prices, terms } = luster2027;
    section.admission = [{ url, checkedAt, title, scope, prices: [...prices], terms: [...terms] }];
  } else if (section.id === "no-hitrahallen-svommebasseng" && urls[0] === "https://www.hitrahallen.com/svommehall/" &&
      oslo.format(new Date(checkedAt)) >= "2027-01-01") {
    // The independently adopted 2027 edition supersedes this exact old operator table.
    return;
  } else if (section.id === "no-dalen-svommehall" &&
      (oslo.format(new Date(checkedAt)) < "2027-01-10" || oslo.format(new Date(checkedAt)) > "2027-01-31")) {
    return;
  } else if (section.admission[0].url === urls[0]) {
    section.admission[0].checkedAt = checkedAt;
  }
}

async function verifyPoster(poster, fetchImpl) {
  const response = await fetchSourceResponse(poster.url, {
    redirect: "error", signal: AbortSignal.timeout(12000),
  }, fetchImpl);
  if (response.status !== 200 || response.url !== poster.url ||
      !(poster.webp ? /^image\/webp\b/iu : /^image\/(?:jpeg|png)\b/iu).test(response.headers.get("content-type") ?? "")) {
    await response.body?.cancel();
    throw Error("Tariff poster unavailable: " + poster.url);
  }
  if (hash(await readSourceResponse(response, "bytes")) !== poster.sha256)
    throw Error("Tariff poster changed: " + poster.url);
}

// Return false only on budget exhaustion. Source failures are isolated by
// the caller, so they cannot suppress a successful hours or amenity check.
export async function verifyNorwegianTariff(urls, page, fetchImpl, canStartSource, checkedAt = new Date().toISOString()) {
  if(isDeepStrictEqual(urls,[suldalBookingUrl]))return readSuldalBooking(checkedAt,fetchImpl,canStartSource);
  for (const url of urls) {
    if (!canStartSource()) return false;
    const poster = posters[url];
    const expected = url === drammenCurrent.url && Date.parse(checkedAt) >= drammenCurrent.reviewed
      ? drammenCurrent.digest : url===farris161.url&&Date.parse(checkedAt)>=Date.parse(farris161.checkedAt)?farris161.digest:pages[url];
    if (visiblePage(await page(url), url, poster) !== expected)
      throw Error("Tariff or conditions changed: " + url);
    if (poster) {
      if (!canStartSource()) return false;
      await verifyPoster(poster, fetchImpl);
    }
  }
  return true;
}
