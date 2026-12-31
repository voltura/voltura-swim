import { load } from "cheerio";
import { saunaHours } from "./fi-sauna-hours.mjs";

// The park's opening hours describe the season. Its activity page lists
// three daily sessions. The gap between sessions is not public sauna time.
const rovaniemi = {
  id: "fi-rovaniemi-sauna-world",
  code: "698",
  name: "Rovaniemi Sauna World",
  operator: "Lapland Winter Park",
  address: "Olleronvaarantie 160, 96100 Rovaniemi",
  environment: "mixed",
  url: "https://laplandwinterpark.com/experiences/rovaniemi-sauna-world/",
  proof: "f3c296cc74b13bb740c4793bb01111d21ddeefab8f35e3b0302cbd1863995a32",
  supplement: {
    url: "https://laplandwinterpark.com/opening-times/",
    proof: "1eddfa0fb84c72ac9c89adb00c0e086998e8c4fed3f79c231566d772bfe79c35",
  },
  prior: "685511511520a06766c85077bb8fd8d60305ffa241a59587b5e8a9466a734ca3",
  // The checked-in and published entry-only editions had different review dates.
  seedPrior: "25bc76a0ce99828a77da1cbeacbb0732bfa1a36aa2699e826f089f23921f9f3d",
  through: "2027-03-31",
  sessions: [{
    label: "Saunavuorot (90 min)",
    times: Array(7).fill("12-13.30+14.30-16+17-18.30").join(" "),
    notes: [
      "Aluelippua ei tarvita. Tarkista vuoron saatavuus varauskalenterista.",
      "Saunat ovat yhteiskäytössä. Ota mukaan uimapuku tai vuokraa se paikan päältä.",
    ],
  }],
};

// Only this December promotions banner has a dismissal control marked
// as an alert. Its removal is harmless, any new message requires review.
function winterParkPage(html) {
  if (typeof html !== "string" || !html.trim()) throw Error("Missing Lapland Winter Park page");
  const $ = load(html);
  const banner = $("#page > section.s-announcement-section");
  if (!banner.length) return html;
  const links = banner.find("a[href]");
  banner.find("script").remove();
  const message=banner.text().trim().replace(/\s+/gu," ");
  const december="Notification was closed. Undo IN DECEMBER: ADDITIONAL ACTIVITIES SELL OUT FAST! Please book your additional activities in advance to avoid disappointment.";
  const prior=banner.find("[role=alert]").length===1&&links.length===1&&
    links.attr("href")==="https://laplandwinterpark.com/special-offers/"&&message===december;
  // Dec31 adds the general park hours. The banner's "12 AM" is inconsistent
  // with the expressly named sauna starts and the 12:00–19:00 hours page.
  // Both of those independent complete documents still have to match.
  const current=banner.find("[role=alert]").length===2&&links.length===2&&
    links.eq(0).attr("href")==="https://laplandwinterpark.com/experiences/"&&
    links.eq(1).attr("href")==="https://laplandwinterpark.com/opening-times/"&&
    message===december+" Notification was closed. Undo We are open from 11:00 AM to 6:00 PM and Rovaniemi Sauna World 12 AM - 7 PM.";
  if (banner.length!==1||banner.find("img,iframe,object").length||(!prior&&!current)) {
    throw Error("Lapland Winter Park announcement needs review");
  }
  banner.remove();
  return $.html();
}

// The operator profiles give the start times. The tourism guides confirm
// public winter access for Harkon and the earlier sauna cut-off at Bodom.
const bodom = {
  id: "fi-bodom-bar-sauna",
  code: "049",
  name: "Bodom Bar & Sauna",
  address: "Merituulentie 35, 02200 Espoo",
  environment: "indoor",
  website: "https://www.bodombar.com/",
  before: "https://www.bodombar.com/",
  url: "https://www.instagram.com/bodombar/",
  proof: "b4b058a5091e498fc0be5444a7d5b54094c0216017ed5e162b7fef64db99a087",
  supplement: {
    url: "https://www.visitespoo.fi/en/visitor/see-do/sauna/espoos-public-saunas",
    proof: "51c40df507a4abaa669b9ab6bc3ae2ed9ab412d6f1b73143263168224bf1a1bb",
  },
  prior: "2e9b7373303f941e8968e038c41748ce6d11a0ee08e6c04fa51fced4637b1847",
  through: "2027-01-31",
  sessions: [{
    label: "Yleinen saunavuoro",
    times: "16-23 16-23 16-23 16-23 14-23 12-23 ?",
    notes: [
      "Sunnuntaivuorot klo 14–20 vain erikseen ilmoitettuina päivinä. Tarkista päivä etukäteen.",
      "Sekasauna viikonloppuisin tai pyynnöstä. Ilman varausta.",
    ],
  }],
  // The holiday listing says open on 6 January without giving times.
  changes: { "2027-01-01": "-" },
  holidaySource: {
    url: "https://www.visitespoo.fi/matkailija/nae-ja-koe/joulunaika/joulunajan-aukioloajat-2026-2027",
    checkedAt: "2026-12-30T13:25:36.587Z",
  },
};

const harkon = {
  id: "fi-harkon-sauna-tohmajarvi",
  code: "848",
  name: "Harkon Sauna",
  address: "Harkontie 33, 82655 Tohmajärvi",
  environment: "mixed",
  before: "https://www.instagram.com/p/Dgsh0nIxFa_/",
  url: "https://www.instagram.com/harkonsauna/",
  proof: "1de02217a7e2849b8bceeec1a6a8b301963af6b35b40eae605595a92825712b2",
  supplement: {
    url: "https://www.visitkarelia.fi/yleiset-saunat-pohjois-karjalassa/",
    proof: "478478892aa7e95bee7bb4789d6c2616ccfe6e53d468388b58209cfcfc95dad4",
  },
  prior: "6e62e03f6259001fd51f1e086be542f585084ff6eaef77ea132c8b3e71d3c5c2",
  // The public sessions are winter-only. The operator gives no last day.
  through: "2027-02-28",
  sessions: [{ label: "Yleinen avantosaunavuoro", times: "- - - - - 18-21 -" }],
};

// Instagram serves the public profile biography in its description. Keep
// its exact text, including the operator name, address and times. Only
// account counters may vary. Text nodes keep the biography out of markup.
function operatorProfile(html, url) {
  if (typeof html !== "string" || !html.trim()) throw Error("Missing sauna profile");
  const $ = load(html);
  const meta = selector => {
    const tag = $("head meta" + selector);
    if (tag.length !== 1 || !tag.attr("content")) throw Error("Missing or ambiguous sauna profile metadata");
    return tag.attr("content");
  };
  if ($("head link[rel~=canonical i]").attr("href") !== url || meta('[property="og:url"]') !== url ||
      meta('[property="og:type"]') !== "profile" || meta('[property="og:title"]') !== $("head title").text()) {
    throw Error("Unexpected sauna operator profile");
  }
  const description = meta("[name=description i]").replace(
    /^[\d,.]{1,14}[KMB]? Followers, [\d,.]{1,14}[KMB]? Following, [\d,.]{1,14}[KMB]? Posts - /u, "");
  // Instagram varies the depth of its empty application container.
  // Never strip a profile with notice text, media or additional links.
  const mount = $("body > div[id^=mount_]");
  if (mount.length === 1 && !mount.text().trim() && !mount.is("[role],[aria-label]") &&
      !mount.find(":not(div,template),[role],[aria-label]").length) mount.remove();
  $("body").prepend($("<p>").text(description));
  return $.html();
}

export const saunaVisitorReviews = [rovaniemi, bodom, harkon];

export function visitorSaunaHours(review) {
  const entry = saunaHours(review);
  const seed = review.seedPrior && saunaHours({ ...review, prior: review.seedPrior });
  const holiday = review.holidaySource;
  return {
    ...entry,
    matches(facility, section) {
      const prior = section.sources.hoursExceptions;
      return entry.matches(facility, section) && facility.name === review.name &&
        facility.operator === (review.operator ?? review.name) && section.address === review.address &&
        (!prior || Boolean(holiday && prior.url === holiday.url && prior.checkedAt === holiday.checkedAt));
    },
    ownsPrevious(section, replacement, now) {
      return entry.ownsPrevious(section, replacement, now) || Boolean(seed?.ownsPrevious(section, replacement, now));
    },
    parse(html, source, id, supplement) {
      if (holiday && Date.parse(source.checkedAt) < Date.parse(holiday.checkedAt)) {
        throw Error("Sauna check precedes the Espoo holiday notice review");
      }
      if (id === rovaniemi.id) return entry.parse(winterParkPage(html), source, id, winterParkPage(supplement));
      return entry.parse(operatorProfile(html, review.url), source, id, supplement);
    },
    // The independently reviewed holiday notice keeps its own timestamp.
    ...(holiday && { visitor: () => ({ sources: { hoursExceptions: { ...holiday } } }) }),
  };
}

export const finnishSaunaVisitorHours = saunaVisitorReviews.map(visitorSaunaHours);
