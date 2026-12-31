import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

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

export const finnishMissingTickets = [pajulahti, tervo, ykslammi, ykslammi2027, liminka];
