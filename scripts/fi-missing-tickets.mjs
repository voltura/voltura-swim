import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { helsinkiPageData } from "./fi-helsinki-filters.mjs";
import { finnishTicketArticle } from "./fi-ticket-articles.mjs";
import { vaalaWinterSwimTicket } from "./fi-vaala-ticket.mjs";
import { mustikkamaaShop,mustikkamaaShopData,verifyKeilisShop } from "./fi-mustikkamaa-current-programme.mjs";

const normalize = text => text.normalize("NFC").replace(/\s+/gu, " ").trim();
const shop = "https://kauppa.kolmekampusta.fi/en/tuote/public-swimming-at-the-pajulahti-swimming-pool/";
const title = "Public swimming at Pajulahti pool – single ticket";
const heading = "Public swimming at the Pajulahti swimming pool";
const variants = [
  ["Family ticket", 16], ["Adult", 7], ["Child (under 16 years old)", 4], ["Student or pensioner", 4],
];
const checkedAt = "2026-12-31T09:28:00.000Z";

// The operator's selectable product options are hidden until the customer
// opens the dropdown. Read exactly that enabled dropdown, not search results,
// unrelated products, an arbitrary hidden node or a displayed minimum price.
export function pajulahtiTicketArticle(html) {
  const $ = load(html);
  if ($("meta[http-equiv=refresh i]").length ||
      $("head > title").length !== 1 || $("head > title").text() !== title ||
      $("head link[rel=canonical]").length !== 1 || $("head link[rel=canonical]").attr("href") !== shop ||
      $("h1").length !== 1 || normalize($("h1").text()) !== heading)
    throw Error("Pajulahti swimming ticket identity changed");
  const product = $("#product-89712");
  const hidden = "[hidden],[inert],[aria-hidden=true i],s,del,strike";
  const hiddenStyle = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;
  const obscured = node => node.closest(hidden).length || node.parents().addBack().toArray().some(el => hiddenStyle.test($(el).attr("style") ?? ""));
  if (product.length !== 1 || !product.is(".product.instock.purchasable.product-type-variable") || obscured(product))
    throw Error("Pajulahti swimming ticket not offered");
  const dropdown = product.find(".kk-dd"), trigger = dropdown.children("button.kk-dd__btn");
  const menu = dropdown.children(".kk-dd__menu[role=listbox]");
  if (dropdown.length !== 1 || trigger.length !== 1 || obscured(trigger) ||
      trigger.is(":disabled,[aria-disabled=true i]") || trigger.attr("aria-haspopup") !== "listbox" ||
      trigger.attr("aria-expanded") !== "false" || normalize(trigger.text()) !== "Choose age group…" ||
      menu.length !== 1 || menu.attr("hidden") === undefined || menu.is("[inert],[aria-hidden=true i]"))
    throw Error("Pajulahti ticket dropdown changed");
  const options = menu.children("button.kk-dd__opt[role=option]");
  if (options.length !== variants.length || menu.children().length !== options.length)
    throw Error("Pajulahti ticket options changed");
  const ids = new Set();
  const seen = options.map((_, el) => {
    const option = $(el);
    const main = option.children(".kk-dd__optmain");
    const name = normalize(main.find(".kk-dd__nm").text());
    const price = Number(option.attr("data-price"));
    const id = option.attr("data-id");
    if (!/^\d+$/u.test(id ?? "") || ids.has(id) ||
        option.is(":disabled,[aria-disabled=true i],[hidden],[inert],[aria-hidden=true i]") ||
        hiddenStyle.test(option.attr("style") ?? "") || option.attr("data-name") !== name ||
        option.attr("aria-selected") !== "false" || main.length !== 1 ||
        normalize(main.text()) !== name + " " + price + " €")
      throw Error("Pajulahti selectable ticket changed");
    ids.add(id);
    return [name, price];
  }).get();
  // Cheerio's map flattens arrays. Preserve the exact option count and names.
  if (!same(seen, variants.flat())) throw Error("Pajulahti ticket price changed");
  // Scope the article to the actual named product; other shop products on
  // this page can change independently. Unhide only the validated dropdown.
  const copy = product.clone();
  copy.find(".kk-dd__menu").removeAttr("hidden");
  const article = nordicPageFingerprint("<html><head>" + $.html($("head > title")) +
    $.html($("head link[rel=canonical]")) + "</head><body><main>" + $.html($("h1")) +
    $.html(copy) + "</main></body></html>", shop);
  if (article.digest !== "5425fdc9bf6b3e5771b3aa9ebe19b73e255531bf2c35e12f15f54f826f6e12ac")
    throw Error("Pajulahti ticket conditions changed");
  return article;
}

const pajulahti = {
  section: "fi-pajulahden-uimahalli",
  owner: "Pajulahden uimahalli",
  operator: "",
  code: "398",
  name: "Pajulahden uimahalli",
  website: "https://www.kolmekampusta.fi/en/leisure/activities/pajulahti-swimming-hall",
  address: "Pajulahdentie 167, 15560 Nastola",
  environment: "indoor",
  url: shop,
  checkedAt,
  initialAdmission: [{
    url: "https://www.kolmekampusta.fi/en/leisure/activities/pajulahti-swimming-hall",
    checkedAt: "2026-12-12T10:34:00.000Z",
    title: "Sisäänpääsy",
    prices: [],
    terms: [
      "Yleisöuintivuorot (sivulla syyskausi 2025: ti ja to 18–21, la 19–21.30; uintiaika päättyy 30 min ennen sulkemista) — tarkista ajantasaiset vuorot operaattorilta.",
      "Liikuntakurssien ja uintileirien ohjelmaan sisältyvät uinnit sisältyvät hintaan; muille ryhmille varaus erikseen.",
      "Yleisöuinnin hintaa ei ole julkaistu operaattorin sivulla.",
      "Yleisouintivuorot sivulla edelleen syyskausi 2025 (ti/to 18-21, la 19-21.30) - vuoden 2026 vuoroja/hintaa ei julkaistu operaattorin sivulla.",
    ],
  }],
  offers: [],
  updated: [{
    title: "Yleisöuinnin kertalippu",
    prices: ["Aikuiset 7 €", "Alle 16-vuotiaat 4 €", "Opiskelijat ja eläkeläiset 4 €", "Perhelippu 16 €"],
    terms: [
      "Perhelippu kahdelle aikuiselle ja kahdelle alle 16-vuotiaalle tai yhdelle aikuiselle ja kolmelle alle 16-vuotiaalle.",
      "Verkkokaupan sähköpostivahvistus toimii pääsylippuna. Tarkista ajantasaiset yleisöuintivuorot operaattorilta.",
    ],
  }],
  verify(html) { pajulahtiTicketArticle(html); return true; },
};

// The public checkout and the current Finnish hall table disagree on the
// family single ticket. Preserve the exact purchasable checkout offer; add
// only separate products from the operator's named hall page. No cashier.
const pajulahtiHall = {
  section: pajulahti.section, owner: pajulahti.owner, operator: pajulahti.operator, code: pajulahti.code,
  name: pajulahti.name, website: pajulahti.website, address: pajulahti.address, environment: pajulahti.environment,
  url: "https://www.kolmekampusta.fi/fi/meista/tilat/pajulahden-uimahalli",
  checkedAt: "2026-12-31T14:33:14.512Z",
  digest: "5ef54ac20935c5950e6b95cb1c2a00c551dff0838d30c8228fb6c6a10b36b104",
  evidence: [
    "Osta kertaliput ja kausiliput uimahalliin verkkokaupastamme (HUOM! uimahallilla ei ole kassapistettä)",
    "Kertamaksu (Yleisöuintivuoro) Päiväkävijät Aikuiset 7 Lapset 0-15 v. 4 Eläkeläiset ja opiskelijat 4 Perhe (2 aik.+2 lasta) 17",
    "10-kortti Päiväkävijät Aikuiset 10-kortti 60 Lapset 0-15 v. 10-kortti 32 Eläkeläiset ja opiskelijat 10-kortti 33 Perhe (2 aik.+2 lasta) 10-kortti 155",
    "Ryhmät MA-PE Päiväkävijät Uimahalli ryhmille <= 30 hlöä 210 Uimahalli ryhmille > 30 hlöä 275 Ryhmät LA-SU Päiväkävijät Uimahalli ryhmille <= 30 hlöä 250 Uimahalli ryhmille > 30 hlöä 330",
  ],
  supplementalAdmission: { url: shop, offers: pajulahti.updated },
  offers: [
    { title: "Uimahallin 10 kerran kortit", scope: "Päiväkävijät", prices: ["Aikuiset 60 €", "Lapset 0–15 v. 32 €", "Eläkeläiset ja opiskelijat 33 €", "Perhe (2 aikuista ja 2 lasta) 155 €"], terms: ["Hallilla ei ole kassapistettä; liput ostetaan verkkokaupasta.", "Hallin hinnasto ilmoittaa perheen (2 aikuista ja 2 lasta) kertalipuksi 17 €, mutta verkkokaupan kertalippu on 16 €. Tarkista lopullinen hinta verkkokaupasta."] },
    { title: "Uimahallin ryhmävaraus", scope: "Erillinen ryhmävaraushinta, ei yleisöuinnin kertalippu", prices: ["Ma–pe: enintään 30 hlöä 210 €, yli 30 hlöä 275 €", "La–su: enintään 30 hlöä 250 €, yli 30 hlöä 330 €"], terms: ["Tarkista varauksen kesto ja vapaa aika operaattorilta."] },
  ],
};

const tervo = {
  section: "fi-tervon-avantouintipaikka",
  owner: "Tervon avantouintipaikka",
  operator: "Tervon kunta",
  code: "844",
  name: "Tervon avantouintipaikka",
  website: "https://www.suomi.fi/palvelut/palvelupiste/avantouinti-tervon-kunta/ea4d7116-0a21-4f3b-b5e1-531809c40efc",
  address: "Lekunniementie 2, 72210 Tervo",
  environment: "outdoor",
  url: "https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/",
  checkedAt,
  // Season dates aren't specified; cap this reviewed winter edition at the
  // end of April and require another review rather than certify next year.
  through: "2027-04-30",
  digest: "de1a7ee77b3681bbf54320720e644ecf79008513d670a90efcce116805ac4bcb",
  evidence: [
    "Tervon kunnan avantouintipaikka sijaitsee Tervonsalmen Venesatamassa, Lekunniementien päässä",
    "Avantouinnin kausimaksu syksystä kevääseen on 18,33 € (sis. alv).",
    "Kausimaksun maksamalla saat uintioikeuden avantouintipaikalle ja käyttöösi avaimen pukutiloihin.",
  ],
  initialAdmission: [],
  offers: [],
  updated: [{
    title: "Avantouinnin kausimaksu",
    prices: ["Kausimaksu 18,33 € (sis. alv)"],
    terms: ["Syksystä kevääseen; maksu sisältää uintioikeuden ja pukutilojen avaimen. Tarkkoja kausipäiviä ei ole julkaistu."],
  }],
};

const ykslammiUrl = "https://www.ryttylankiri.fi/hinnasto";
const ykslammiTariff = "Avantouinti 6€/krt/hlö HUOM! kymppikortti 45€/jäsenet ja muut 50€";

export function ykslammiTicketArticle(html) {
  const $ = load(html);
  const region = $(".ksk_middle_area#content");
  const title = $("head > title");
  const hidden = "[hidden],[inert],[aria-hidden=true i],s,del,strike";
  const hiddenStyle = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;
  const obscured = node => node.closest(hidden).length || node.parents().addBack().toArray().some(el => hiddenStyle.test($(el).attr("style") ?? ""));
  if (title.length !== 1 || normalize(title.text()) !== "Hinnasto | Ryttylän Kiri" ||
      $("head link[rel~=canonical i],meta[http-equiv=refresh i]").length ||
      region.length !== 1 || obscured(region) || region.find("h1").length !== 1 || normalize(region.find("h1").text()) !== "Hinnasto")
    throw Error("Unexpected Ryttylän Kiri tariff article");
  // The adjacent calendar and photo carousel change with time, but the
  // entire visible main tariff article remains subject to the proof.
  const article = nordicPageFingerprint("<title>Hinnasto | Ryttylän Kiri</title><main>" + $.html(region) + "</main>", ykslammiUrl);
  if (article.digest !== "e0e372fa555b35688e0065e2ab34f077314988f19af2cb60a1c9cec3a6252ac1" ||
      !article.text.includes(ykslammiTariff))
    throw Error("Ryttylän Kiri entry prices or conditions changed");
  return article;
}

const ykslammi = {
  section: "fi-ykslammin-talviuimapaikka-hausjarvi",
  owner: "Ykslammin talviuimapaikka",
  operator: "Hausjärven kunta",
  code: "086",
  name: "Ykslammin talviuimapaikka",
  website: "https://www.suomi.fi/palvelut/palvelupiste/ykslammin-talviuimapaikka-hausjarven-kunta/5da6a9b9-a7a2-4deb-a0aa-0bc9f9508faf",
  address: "Riihiviidantie 624, 12310 Ryttylä",
  environment: "mixed",
  url: ykslammiUrl,
  checkedAt: "2026-12-31T10:19:00.000Z",
  // The club's Kuntoliikunta page explicitly identifies the Ykslammi
  // winter swim. It does not publish exact season end dates.
  through: "2026-12-31",
  initialAdmission: [],
  initialAdmissionMayBeAbsent: true,
  offers: [],
  updated: [{
    title: "Avantouinti",
    prices: ["Kertamaksu 6 €/henkilö", "10 kerran kortti jäsenille 45 €", "10 kerran kortti muille 50 €"],
    terms: ["Ryttylän Kirin talviuinti Ykslammella. Tarkista voimassa olevat uintivuorot järjestäjältä."],
  }],
  verify(html) { ykslammiTicketArticle(html); return true; },
};

const ykslammi2027Url = "https://www.ryttylankiri.fi/uutiset.html?259322";
export function ykslammi2027TicketArticle(html) {
  const $ = load(html);
  const title = $("head > title");
  const canonical = $("head link[rel~=canonical i]");
  const region = $(".ksk_middle_area#content .news_item").filter((_i, el) => $(el).find("h1").length === 1);
  const hidden = "[hidden],[inert],[aria-hidden=true i],s,del,strike";
  const hiddenStyle = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;
  if (title.length !== 1 || normalize(title.text()) !== "Avantokausi on käynnissä | Ryttylän Kiri" ||
      canonical.length !== 1 || canonical.attr("href") !== "/uutiset.html?259322" ||
      $("meta[http-equiv=refresh i]").length || region.length !== 1 ||
      normalize(region.find("h1").text()) !== "Avantokausi on käynnissä" ||
      region.closest(hidden).length || region.parents().addBack().toArray().some(el => hiddenStyle.test($(el).attr("style") ?? "")))
    throw Error("Unexpected Ryttylän Kiri 2027 season announcement");
  const article = nordicPageFingerprint("<title>Avantokausi on käynnissä | Ryttylän Kiri</title><main>" + $.html(region) + "</main>", ykslammi2027Url);
  if (article.digest !== "429a23285251e325420c3e4ccc326e5b522eb5c55eac4b42b8fac51d2ecaa549" ||
      !article.text.includes("vuonna 2027 avantouintihinnat nousevat: Kertamaksu 7€, 10-kortti 45€ (jäsenet), ja 60€ (ei jäsenet)") ||
      !article.text.includes("Vuoden 2027 ensimmäiset avantouinnit on torstaina 7.1 klo 17-20."))
    throw Error("Ryttylän Kiri 2027 entry prices or conditions changed");
  return article;
}
const ykslammi2027 = {
  ...ykslammi,
  previousUrl: ykslammiUrl,
  url: ykslammi2027Url,
  checkedAt: "2026-12-31T10:41:16.608Z",
  from: "2027-01-01",
  through: "2027-03-31",
  offers: ykslammi.updated,
  updated: [{
    title: "Avantouinti 2027",
    prices: ["Kertamaksu 7 €/henkilö", "10 kerran kortti jäsenille 45 €", "10 kerran kortti muille 60 €"],
    terms: ["Ryttylän Kirin talviuinti Ykslammella. Vuoden ensimmäinen uintivuoro 7.1.2027 klo 17–20; kausi jatkuu kysynnän mukaan. Tarkista uintivuorot järjestäjältä."],
  }],
  verify(html) { ykslammi2027TicketArticle(html); return true; },
};

const liminkaUrl = "https://liminka.asio.fi/onlinekalenteri/liminka/guest.php?cat=Avantouinti&enroll=284&id_event=131&jn=AU";

// The municipality's public product-details form advertises the exact
// season and prices before any user enters details. Use only visible
// labels and unit prices; never the form inputs, totals or scripts.
export function liminkaTicketArticle(html) {
  const $ = load(html);
  const title = $("head > title");
  const form = $("#main_form");
  const region = form.find(".enroll-form");
  const hidden = "[hidden],[inert],[aria-hidden=true i],s,del,strike";
  const hiddenStyle = /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu;
  const visible = node => {
    if (node.length !== 1 || node.closest(hidden).length || node.find(hidden).length ||
        node.parents().addBack().toArray().some(el => hiddenStyle.test($(el).attr("style") ?? "")) ||
        node.find("[style]").toArray().some(el => hiddenStyle.test($(el).attr("style") ?? "")))
      throw Error("Unexpected visible Liminka admission field");
    return normalize(node.text());
  };
  const heading = visible($("h2"));
  if (title.length !== 1 || normalize(title.text()) !== "Limingan kunnan tilojen nettikalenterit" ||
      $("link[rel~=canonical i],meta[http-equiv=refresh i]").length ||
      form.length !== 1 || form.attr("method")?.toLowerCase() !== "post" || region.length !== 1 ||
      heading !== "Talviuinnin pukusuojan käyttöoikeus / Talviuintikausi 2026–2027")
    throw Error("Unexpected Liminka winter swimming product");
  const intro = visible(region.find(".form-control-static > p").first());
  const rows = region.find("tr.product");
  if (rows.length !== 2 || !intro.includes("Käyttöoikeuden hinta on 22 euroa/uintikausi.") ||
      !intro.includes("rannekkeen hinta on 8,5 euroa"))
    throw Error("Liminka product prices changed");
  const values = [heading,intro];
  for (const el of rows.toArray()) {
    const row = $(el);
    values.push(visible(row.find(".product-name")),visible(row.find(".product-description")),visible(row.find(".col-unit-price")));
  }
  const digest = createHash("sha256").update(JSON.stringify([liminkaUrl,...values])).digest("hex");
  if (digest !== "9315652c60ca8f1ee7e5b384c6c47ba4fdd5b8f7fa8328897b6190a883917e61")
    throw Error("Liminka admission products or conditions changed");
  return { digest, text: values.join(" ") };
}
const liminka = {
  section: "fi-rantakylan-talviuintipaikka-liminka",
  owner: "Rantakylän talviuintipaikka",
  operator: "Limingan kunta",
  code: "425",
  name: "Rantakylän talviuintipaikka",
  website: "https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/",
  address: "Monttutie 4, 91900 Liminka",
  environment: "outdoor",
  url: liminkaUrl,
  checkedAt: "2026-12-31T10:55:25.370Z",
  through: "2027-05-31",
  initialAdmission: [],
  offers: [],
  updated: [{
    title: "Talviuintipaikan pukusuojan käyttöoikeus 2026–2027",
    prices: ["Pukusuojan kausimaksu 22 € (1.9.2026–31.5.2027)", "Uusi henkilökohtainen kulkuranneke 8,50 €"],
    terms: ["Maksu koskee pukusuojan käyttöä, ei erillistä uintilippua. Osta käyttöoikeus kunnan tilavarauspalvelusta; ensimmäisen rannekkeen voi noutaa Limingan kirjaston asiakaspalvelusta."],
  }],
  verify(html) { liminkaTicketArticle(html); return true; },
};

const kamppiUrl = "https://liikunta.hel.fi/fi/pages/ohjattu-liikunta/soveltavat-ryhmat";
const kamppiTitle = "Aikuisten ja ikääntyneiden soveltavan liikunnan kurssit";

// The city's public course article is rendered from its Next page content.
// Verify only the named season introduction and aquatic-exercise section;
// never infer a pool rate from other sports, venue tables or hidden modules.
export function kamppiCourseTicketArticle(html) {
  const $ = load(html);
  const data = helsinkiPageData($);
  const page = data.props?.pageProps?.page;
  if ($("html").attr("lang") !== "fi" || $("link[rel~=canonical i],meta[http-equiv=refresh i]").length ||
      data.page !== "/pages/[...slug]" || !same(data.query?.slug, ["ohjattu-liikunta","soveltavat-ryhmat"]) ||
      page?.__typename !== "Page" || page.id !== "cG9zdDozOTE5" || page.title !== kamppiTitle ||
      page.language?.locale !== "fi" || page.uri !== "/fi/pages/ohjattu-liikunta/soveltavat-ryhmat/" ||
      page.lead || page.modules?.length !== 1 || typeof page.content !== "string") throw Error("Unexpected Helsinki course page");
  const root = load(page.content);
  const season = root("h2").filter((_, el) => normalize(root(el).text()) === "Kevätkauden 2027 aikuisten ja ikääntyneiden soveltava liikunta");
  const aqua = root("h2").filter((_, el) => normalize(root(el).text()) === "Sovellettu vesiliikunta");
  const intro = season.nextUntil("h2"), aquatic = aqua.nextUntil("h2");
  if (season.length !== 1 || aqua.length !== 1 ||
      !same(intro.toArray().map(el => el.name), ["p","p","p"]) ||
      !same(aquatic.toArray().map(el => el.name), ["p","p"])) throw Error("Unexpected Helsinki aquatic course section");
  const projection = root.html(season) + intro.toArray().map(el => root.html(el)).join("") +
    root.html(aqua) + aquatic.toArray().map(el => root.html(el)).join("");
  const article = nordicPageFingerprint("<title>" + kamppiTitle + "</title><main>" + projection + "</main>", kamppiUrl);
  if (article.digest !== "e1204a2b8dfca4a10027b80a272f8851d912e9d0e1f53432b4dec63f6f636178" ||
      !article.text.includes("Ilmoittautuminen kevätkauden 11.1.–14.5.2027 ryhmäliikuntatunneille, vesiliikuntaan ja kuntosalikursseille alkaa keskiviikkona 9.12.2026") ||
      !article.text.includes("Sovellettu vesiliikunta Hinta 47 € (alennusryhmän hinta on huomioitu)") ||
      !article.text.includes("Kampin liikuntakeskus, Malminkatu 3 D ma klo 12.45–13.15 ma klo 13.30–14.00") ||
      !article.text.includes("Vesijumppa on tarkoitettu henkilöille, joilla on jokin pitkäaikaissairaus, vamma tai muu pysyvä tai väliaikainen toiminta- tai liikuntarajoite") ||
      !article.text.includes("Tunteja ei järjestetä viikolla 8 eikä arkipyhinä.")) throw Error("Helsinki aquatic course evidence changed");
  return article;
}
const kamppi = {
  section: "fi-kampin-liikuntakeskuksen-uima-allas",
  owner: "Kampin liikuntakeskuksen uima-allas",
  operator: "Helsingin kaupunki",
  code: "091",
  name: "Kampin liikuntakeskuksen uima-allas",
  website: "https://palvelukartta.hel.fi/fi/unit/45928",
  address: "Malminkatu 3, 00100 Helsinki",
  environment: "indoor",
  reservationOnly: true,
  url: kamppiUrl,
  checkedAt: "2026-12-31T11:26:18.399Z",
  from: "2026-12-09",
  through: "2027-05-14",
  initialAdmission: [{"url": "https://www.suomi.fi/palvelut/palvelupiste/kampin-liikuntakeskus-uima-allas-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/27921436-39de-4561-bd3d-8eebc9ea2ef1", "checkedAt": "2026-12-12T10:34:00.000Z", "title": "Sisäänpääsy", "prices": [], "terms": ["Allasalue ei ole vapaassa käytössä — ainoastaan varattuja vuoroja; yksittäistä sisäänpääsyä tai vapaaharjoittelumahdollisuutta ei ole.", "Sauna käytettävissä liikuntakurssien aikana.", "Liikuntakeskuksessa vain varattuja vuoroja ma-su 8-21; joulu: 23.12 8-15 varauksella, 24.-26.12 suljettu, 31.12 8-15 varauksella, 1.1 suljettu (suomi.fi, paivitetty 29.11.2026)."]}],
  offers: [],
  updated: [{
    title: "Sovellettu vesiliikunta – kevät 2027",
    scope: "Vain ilmoittautumista edellyttävä Helsingin kaupungin ohjattu kurssi 11.1.–14.5.2027.",
    prices: ["Kausimaksu 47 € (alennusryhmän hinta huomioitu)"],
    terms: ["Kurssi on tarkoitettu henkilöille, joilla on pitkäaikaissairaus, vamma tai muu liikunta- tai toimintarajoite. Avustajan tai liikkumisen apuvälineen kanssa voi osallistua.",
      "Ilmoittaudu kaupungin liikuntakaupassa. Tunteja ei järjestetä viikolla 8 eikä arkipyhinä.",
      "Allasalue ei ole vapaassa käytössä; yksittäistä yleisöuintilippua ei myydä. Sauna on käytettävissä liikuntakurssien aikana."],
  }],
  verify(html) { kamppiCourseTicketArticle(html); return true; },
};

const violaBabyUrl = "https://tatu.fi/uimakoulut/lapsi-aikuinen/";
export function violaBabyTicketArticle(html) {
  const article = finnishTicketArticle(html, violaBabyUrl);
  // The first (beginner baby swim) product explicitly states spring
  // registration. Other adjacent product descriptions still say autumn,
  // so do not use those prices as an independently confirmed spring fee.
  if (article.digest !== "6bb165a992c8b5ba6b3f1b374479dfb3678803545a9ace3e00dbe711992b572f" ||
      !article.text.includes("Vauvauinti on vauvaikäisen (3-9 kk) lapsen ja hänen vanhempiensa yhteinen leikki- ja touhuhetki lämpöisessä vedessä.") ||
      !article.text.includes("Edellytys osallistumiselle on vauvan 3kk ikä sekä 5kg paino") ||
      !article.text.includes("Vauvauinnista voi jatkaa ryhmään: Jatkavat vauvat Hinta: 255e Harjoituskertoja: 15 (1 per viikko) Uintikerran kesto: 30min Uintipaikka: Tampereen Portti ja Viola-Koti Kevään ryhmien ilmoittautuminen alkaa 23.11.2026 klo 17.00."))
    throw Error("Viola-Koti beginner baby swim price or term changed");
  return article;
}
const violaBaby = {
  section: "fi-viola-kodin-uima-allas",
  owner: "Viola-kodin uima-allas",
  operator: "Viola-kotiyhdistys ry",
  code: "837",
  name: "Viola-kodin uima-allas",
  website: "https://api.lipas.fi/v1/sports-places/525517",
  address: "Juhlatalonkatu 4, 33100 Tampere",
  environment: "indoor",
  reservationOnly: true,
  url: violaBabyUrl,
  checkedAt: "2026-12-31T11:28:37.739Z",
  from: "2026-11-23",
  through: "2027-04-24",
  initialAdmission: [],
  initialAdmissionMayBeAbsent: true,
  offers: [],
  updated: [{
    title: "TaTU Tampere – vauvauinti (kevät 2027)",
    scope: "Vain ilmoittautumista edellyttävä 3–9 kuukauden ikäisten vauvojen ja vanhempien ohjattu vauvauintikurssi.",
    prices: ["Kurssimaksu 255 € / 15 käyntikertaa"],
    terms: ["Vauvan on oltava vähintään 3 kuukauden ikäinen ja painettava vähintään 5 kg ennen uintien aloittamista.",
      "Uintikerta 30 minuuttia kerran viikossa. Tarkista vapaat paikat, kurssin ajankohdat ja ilmoittaudu TaTU Tampereen kautta.",
      "Ei yksittäinen yleisöuintilippu."],
  }],
  verify(html) { violaBabyTicketArticle(html); return true; },
};

const kiikoinenUrl = "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/vammalan-ja-kiikoisten-rantasaunat/";
export function kiikoinenRentalTicketArticle(html) {
  const article = finnishTicketArticle(html, kiikoinenUrl);
  if (article.digest !== "f75bee997f8c66d5e139bbad45755f46cb0dfc99498a1b41ff098725cd8ece1e" ||
      !article.text.includes("Kiikoisten rantasauna sijaitsee osoitteessa Rajalahdentie 45, 38360 Sastamala.") ||
      !article.text.includes("Tuote Alle 6 tuntia* Yli 6 tuntia Vuokra paikkakuntalaiselle 80 € 115 € Vuokra ulkopaikkakuntalaiselle 100 € 165 €") ||
      !article.text.includes("Alle 6 tunnin vuokraan ei sisälly saunaa. Kaikki saunan käytön sisältävät varaukset hinnoitellaan yli 6 tunnin mukaan.") ||
      !article.text.includes("Rantasaunoja vuokrataan ympäri vuoden, pois lukien juhannus, joulu ja uusivuosi sekä kesän yleisövuorot.") ||
      !article.text.includes("Rantasaunan voi varata klo 10–24 välille tai lyhyemmäksi ajaksi.") ||
      !article.text.includes("Kiikoisten rantasaunalla uimaranta on julkinen uimaranta, jota voi käyttää yksityisestä varauksesta huolimatta."))
    throw Error("Kiikoisten municipal sauna rental or its terms changed");
  return article;
}
const kiikoinen = {
  section: "fi-kiikoisten-rantasauna-sastamala",
  owner: "Kiikoisten Rantasauna",
  operator: "",
  code: "790",
  name: "Kiikoisten Rantasauna",
  website: "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/",
  address: "Rajalahdentie 45, 38360 Sastamala",
  environment: "indoor",
  url: kiikoinenUrl,
  checkedAt: "2026-12-31T11:32:20.760Z",
  initialAdmission: [{"url": "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/", "checkedAt": "2026-12-12T06:20:00.000Z", "title": "Rantasaunojen yleisövuorot", "prices": [], "terms": ["Maksulliset yleisövuorot kesäisin ja talvella; talvikaudella 2026–2027 Kiikoisten avantouimarit ke, pe ja su klo 16–20.", "Hinnastot ja maksutavat yhdistyksen omilta tiedotuskanavilta — hintaa ei ole julkaistu kaupungin sivulla."]}],
  offers: [],
  updated: [{
    title: "Kiikoisten rantasaunan yksityisvuokraus",
    scope: "Yksityinen saunavaraus, ei yleisövuoron kertalippu.",
    prices: ["Saunan sisältävä vuokra paikkakuntalaiselle 115 €", "Saunan sisältävä vuokra ulkopaikkakuntalaiselle 165 €"],
    terms: ["Kaikki saunan sisältävät varaukset hinnoitellaan yli 6 tunnin hinnalla. Varaus ajalle klo 10–24; ei yöpymistä.",
      "Yksityisvuokraus ympäri vuoden, paitsi juhannuksena, jouluna, uutenavuotena ja kesän yleisövuoroilla.",
      "Maksulliset yleisövuorot ovat erillinen palvelu. Talvikauden 2026–2027 hinnat ja maksutavat tarkistetaan Kiikoisten avantouimareilta. Uimaranta on julkinen myös yksityisvarauksen aikana."],
  }],
  verify(html) { kiikoinenRentalTicketArticle(html); return true; },
};

const keilisWinter="https://laguuniin.fi/talviuinti-avanto/";
const keilisPrimary="https://laguuniin.fi/m-s-laguuni-on-taalla-uusi-sauna-keilaniemen-laiturilla/";
const keilisCold={
  section:"fi-laguuni-keilaniemi",owner:"Laguuni Keilaniemi",operator:"Laguuni",code:"049",
  name:"Laguuni Keilaniemi",website:keilisPrimary,address:"Keilalahdentie 8, 02150 Espoo",environment:"mixed",
  url:mustikkamaaShop,checkedAt:"2026-12-31T12:07:01.939Z",through:"2027-04-11",
  supplementalAdmission:{url:keilisPrimary,offers:[
    {title:"Yleiset saunavuorot (hinnat 14.11.2026 alkaen)",prices:["Yleinen saunavuoro 1 h 16 €/henkilö","Yleinen saunavuoro 2 h 26 €/henkilö","Yleinen saunavuoro 3 h 36 €/henkilö"],terms:["Vuoro varataan etukäteen verkkokaupasta.","Pyyhevuokra 5 €.","Enintään 10 henkilöä kerrallaan M/S Laguunissa; saavu n. 15 min ennen vuoroa."]},
  ]},
  offers:[{title:"Talviuinnin kausikortit 2026–2027 (ei saunalippu)",prices:["Keilaniemen kausikortti 109 €","Keilaniemen ja Mustikkamaan yhdistelmäkausikortti 120 €"],
    terms:["Itsenäinen pääsy talviuintipaikalle ja pukuhuoneisiin Keilaniemessä päivittäin klo 6–22.","Kausikorttilaiselle 4,50 € alennus yleisistä saunavuoroista. Sauna ei sisälly talviuintikorttiin.","Operaattori ilmoittaa myös 5 € talviuinnin kertakäynnin ilman saunaa; varmista kertalipun saatavuus operaattorilta."]}],
  async read({url,html,readPage,canStartSource}){
    if(url!==mustikkamaaShop||typeof html!=="string"||!canStartSource())throw Error("Unconfirmed Keilaniemi shop");
    const winter=finnishTicketArticle(await readPage(keilisWinter),keilisWinter);
    if(!canStartSource())throw Error("Keilaniemi check deferred");
    const data=JSON.parse(await readPage(mustikkamaaShopData));
    return {winter,data};
  },
  verify({winter,data}){
    return winter?.digest==="b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d"&&
      ["Keilaniemessä klo 6–22 ja Mustikkamaalla klo 6–21","4,50 euron alennuksen kaikille yleisille saunavuoroille","Keilaniemen talviuintipaikalle pääset myös kertakäynnillä hintaan 5 €","kertakäynti ei sisällä saunaa"].every(p=>winter.text.includes(p))&&verifyKeilisShop(data);
  },
};

export const finnishMissingTickets = [pajulahti, tervo, ykslammi, ykslammi2027, liminka, kamppi, violaBaby, kiikoinen, keilisCold, pajulahtiHall, vaalaWinterSwimTicket];
