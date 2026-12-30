import { createHash } from "node:crypto";
import { load } from "cheerio";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const juuka = "https://www.facebook.com/juuantalviuimarit2022/";
const oldEvent = "https://www.hellokuopio.fi/tapahtuma/perinne-ja-savusaunailta/2026-02-03/";
const beaches = "https://www.suomi.fi/palvelut/palvelupiste/uimarannat-punkalaitumen-kunta/02aa5d1d-8c2b-49e0-b4d9-444b8d88f73a";
const camping = "https://merikarvia.fi/en/vapaa-aika-ja-hyvinvointi/ulkoilu/ulkoliikuntapaikat/";

function matchesArticle(html, item) {
  const article = nordicPageFingerprint(html, item.url);
  return article.digest === item.digest && item.evidence.every(phrase => article.text.includes(phrase));
}

// Lähellä renders the price and the activity description from its public
// Next data. The list of upcoming dates changes each day. Pin the full
// activity traits (including the recurrence, exclusions, place and fee)
// and the season endpoints, not the count of dates still to come.
function verifyLaivaranta(html) {
  if (typeof html !== "string" || html.length > 1_000_000) return false;
  const $ = load(html);
  const payload = $("body > script#__NEXT_DATA__[type='application/json']");
  const identity = $('head meta[property="og:url"]');
  if (payload.length !== 1 || $("[id=__NEXT_DATA__]").length !== 1 || payload.attr("src") !== undefined ||
      identity.length !== 1 || identity.attr("content") !== this.url + "/" ||
      $("html").attr("lang") !== "fi-FI") return false;
  let page;
  try {
    page = JSON.parse(payload.text());
  } catch {
    return false;
  }
  const props = page?.props?.pageProps;
  const activity = props?.activity;
  const channels = activity?.tags?.channels;
  const events = channels?.[0]?.events;
  const event = events?.[0];
  const traits = activity?.traits;
  const price = traits?.translations?.fi?.pricing;
  if (page?.page !== "/activities/[...slug]" || page.locale !== "fi-FI" ||
      page.query?.slug?.length !== 1 || page.query.slug[0] !== "216809880102" ||
      props?.groupTitle !== this.operator || activity?.kind !== "Activity" || activity.deleted !== null ||
      activity._key !== "216809880102" || activity._id !== "activities/216809880102" ||
      activity.group !== "7328045053" || !Array.isArray(channels) || channels.length !== 1 ||
      !Array.isArray(events) || events.length !== 1 || event?.channel !== 0 || event.event !== 0 || event.type !== "4" ||
      event.minDate !== Date.parse("2026-11-25T00:00:00+02:00") ||
      event.maxDate !== Date.parse("2027-04-29T00:00:00+03:00") || event.totalCount !== 46 ||
      typeof price !== "string" || !price.includes("Kertamaksu 4€/henkilö.")) return false;
  return createHash("sha256").update(JSON.stringify(traits)).digest("hex") === this.traitsDigest &&
    matchesArticle(html, this);
}

// Suomi.fi separates the operator's fee from the venue's timetable. A
// changed link or a moved activity invalidates the pair even if the price
// stays the same. Never follow a URL supplied by the downloaded document.
function matchesLinkedPage(html, item, other) {
  if (typeof html !== "string" || !matchesArticle(html, item)) return false;
  const $ = load(html);
  const links = $('main a[href^="/palvelut/"]');
  return links.length === 1 && links.attr("href") === new URL(other.url).pathname;
}

async function readKiviranta({ url, html, canStartSource, readPage }) {
  if (url !== this.url || !matchesLinkedPage(html, this, this.place)) {
    throw Error("Kiviranta winter swimming service changed");
  }
  if (!canStartSource()) throw Error("Kiviranta location check deferred");
  return { html, location: await readPage(this.place.url) };
}

function verifyKiviranta(pair) {
  return matchesLinkedPage(pair?.html, this, this.place) && matchesLinkedPage(pair?.location, this.place, this);
}

export function merryCampingDocument(html) {
  if (typeof html !== "string") return false;
  const $ = load(html);
  // This template has no main element. Normalize only the club copyright
  // year, which rolls over during the October–April swimming season.
  const credit = $("body > #main #footer .copyright");
  if (credit.length !== 1 || !/^© 202[67] Merikarvian Lukko ry$/u.test(credit.text().trim())) return false;
  credit.text("© 2026 Merikarvian Lukko ry");
  return $.html();
}

function verifyMerryCamping(html) {
  const document = merryCampingDocument(html);
  return Boolean(document && matchesArticle(document, this));
}

function verifyKuopio(html, checkedAt) {
  // A dated event can be advertised early, but the complete 24-hour
  // freshness period must end before its published closing time.
  return Date.parse(checkedAt) + 86_400_000 < Date.parse(this.expiresAt) &&
    matchesArticle(html, this);
}

export const finnishWinterTickets = [
  {
    section: "fi-juuan-talviuimarit-laivaranta-juuka",
    code: "176",
    owner: "Juuan Talviuimarit — Laivaranta",
    operator: "Juuan Talviuimarit ry",
    name: "Laivarannan talvisauna",
    environment: "mixed",
    address: "Satamakuja 36, Juuka",
    website: juuka,
    previousUrl: juuka + "posts/pfbid02YEgk34n6sstgvDLrxTV1SAUXPW6j77KZfFuhzYNBQKVXbN6UzQ4zm7XPjCb8DKs3l",
    url: "https://www.lahella.fi/fi-FI/activities/216809880102",
    checkedAt: "2026-12-30T13:53:31.386Z",
    through: "2027-04-29",
    digest: "0250c9757fb6c678664537ba62a2163f1932e6ba5b8c45f78019e4b38078541d",
    traitsDigest: "6a5a337382dbf4617e19efd9d0ead7678942e39a25e86d5a171f765f6a33a115",
    evidence: ["Sauna lämpiää Laivarannassa", "Toiminnan järjestäjä Juuan Talviuimarit ry"],
    verify: verifyLaivaranta,
    offers: [{ title: "Saunamaksu", prices: ["Kertamaksu 4 €"], terms: [] }],
    updated: [{
      title: "Saunamaksu",
      prices: ["Kertamaksu 4 €/henkilö"],
      terms: ["Maksu paikan päällä, mieluiten tasarahalla.", "Saunan pakkasraja on −18 °C."],
    }],
  },
  {
    section: "fi-kivirannan-sauna-punkalaidun",
    code: "619",
    owner: "Kivirannan sauna",
    operator: "Punkalaitumen kunta",
    name: "Kivirannan sauna",
    environment: "mixed",
    address: "Itäinen Rantatie 24, 31900 Punkalaidun",
    website: beaches,
    previousUrl: beaches,
    url: "https://www.suomi.fi/palvelut/talviuinti-punkalaitumen-latu-ja-polku-ry/7cb0dbb1-ed80-45c0-a90b-4a727b9c7f74",
    checkedAt: "2026-12-30T13:53:31.705Z",
    through: "2027-05-30",
    digest: "80e9ce1b3e5157bc28c8cd2c17da6b084a64b0b0b959a6ca6a6f28ce87312ff6",
    evidence: ["Saunamaksu 5 €", "7–99-vuotiaille", "Pirkanmaa ja Satakunta"],
    place: {
      url: "https://www.suomi.fi/palvelut/palvelupiste/talviuinti-palvelun-jarjestamispaikka-punkalaitumen-latu-ja-polku-ry/8f1c4550-8dca-44c6-93f6-9914afccc9de",
      digest: "99f256014aadb13399f16c1df666b60baa9ff68e7f43b8a639d3f92a364f70df",
      evidence: ["Kivirannan uimarannassa", "20.9.2026–30.5.2027 perjantai 16.00–20.00 sunnuntai 16.00–20.00"],
    },
    read: readKiviranta,
    verify: verifyKiviranta,
    offers: [{ title: "Saunamaksu", prices: ["Kertamaksu 5 €"], terms: ["Talviuinnin järjestää Punkalaitumen Latu ja Polku ry."] }],
    updated: [{
      title: "Talviuinnin saunamaksu",
      prices: ["Kertamaksu 5 €"],
      terms: [
        "Talviuinti on tarkoitettu Pirkanmaan ja Satakunnan 7–99-vuotiaille asukkaille.",
        "Maksu käteisellä tai MobilePaylla paikan päällä annettujen ohjeiden mukaan.",
        "Punkalaitumen Latu ja Polku ry ja 4H-yrittäjät järjestävät vuorot vuoroviikonlopuin.",
      ],
    }],
    retiredPriceNote: "Yleisövuoroja/maksua ei ole julkaistu kunnan sivulla — tarkista järjestäjältä.",
  },
  {
    section: "fi-merry-camping-avantosauna-merikarvia",
    code: "484",
    owner: "Merry Camping avantosauna",
    operator: "Merikarvian Lukko ry",
    name: "Merry Camping avantosauna",
    environment: "mixed",
    address: "Palosaarentie 67, Merikarvia",
    website: camping,
    previousUrl: camping,
    url: "https://merikarvianlukko.sporttisaitti.com/avantouinti/",
    checkedAt: "2026-12-30T13:53:31.413Z",
    through: "2027-04-29",
    digest: "9f505a2391fd0632b3447c8899f581994a3b608b826f2aca7a9913a2ca94ce97",
    evidence: ["sunnuntaina 4.10.2026", "MerryCampingin leirintäalueella", "jäsenille 5€/kerta tai 10krt kortti on 40€", "Ei-jäsenet vain kertamaksu 8€"],
    verify: verifyMerryCamping,
    offers: [{ title: "Avantosauna", prices: ["Ei-jäsenet 8 €", "Jäsenet 5 €, 10-kortti 40 €"], terms: ["Maksu käteisellä tai tilisiirrolla."] }],
  },
  {
    section: "fi-jatkankampan-savusauna",
    code: "297",
    owner: "Jätkänkämpän savusauna",
    operator: "",
    name: "Jätkänkämpän savusauna",
    environment: "indoor",
    address: "Katiskaniementie 8, 70700 Kuopio",
    website: oldEvent,
    previousUrl: oldEvent,
    url: "https://www.hellokuopio.fi/tapahtuma/jatkankampan-perinne-ja-savusaunaillat-eli-tukkilaisperinneillat/",
    checkedAt: "2026-12-30T13:53:31.332Z",
    through: "2027-01-19",
    expiresAt: "2027-01-19T21:00:00+02:00",
    digest: "478f00333fd8bddf7dd9b0b6caa319aa1692f2b0da13ac3c05dc9b234f950926",
    evidence: ["19.01.2027 klo 16:00 - 21:00", "Savusauna erikseen 17 € / 8,50 €", "Hinnat 47€ / hlö"],
    verify: verifyKuopio,
    offers: [{
      title: "Savusauna",
      prices: ["Savusauna 17 €", "Lapset 4–12 v 8,50 €", "Eläkeläiset ja opiskelijat 12 €", "Majoittuville 10 € / 5 € (lapset 4–12 v)"],
      terms: ["Pyyhkeen vuokraus 3 €, tossut 3 €.", "Elämysiltapaketti (savusauna + buffetpäivällinen + ohjelma) 47 €/hlö."],
    }],
    updated: [{
      title: "Savusaunailta 19.1.2027 klo 16–21",
      prices: ["Savusauna 19.1.2027 17 €", "Lapset 4–12 v 8,50 €", "Eläkeläiset ja opiskelijat 12 €", "Majoittuville 10 € / 5 € (lapset 4–12 v)"],
      terms: ["Pyyhkeen vuokraus 3 €, tossut 3 €.", "Elämysiltapaketti (savusauna + buffetpäivällinen + ohjelma) 47 €/hlö.", "Varaa päivällinen etukäteen."],
    }],
  },
];
