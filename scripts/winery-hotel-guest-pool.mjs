import { normal } from "./stockholm.mjs";

const poolUrl = "https://www.thewineryhotel.se/besok/pool";
const faqUrl = "https://www.thewineryhotel.se/besok/faq";
const poolRule = "Poolen ingår i alla hotellpaket. Som hotellgäst får du alltså alltid tillgång till poolen. Externa besökare kan vid lugnare dagar välkomnas upp på takterrassen för ett glas vin i baren men tillåts tyvärr inte bada i poolen.";
const packageRule = /^ (?:Vår erbjuder|Vi erbjuder) även dagspaket där poolen är öppen även för externa besökare under utvalda dagar\.$/u;

function answer($, url, title, question, tag) {
  if (!$ || $("link[rel=canonical]").attr("href") !== url ||
      $("h1").length !== 1 || normal($("h1").text()) !== title) return undefined;
  const heading = $(tag).filter((_, node) => normal($(node).text()) === question);
  if (heading.length !== 1 || !heading.next("p").length) return undefined;
  return normal(heading.next("p").text());
}

// Public roof-bar access is not swimming access. Two scoped answers support
// withdrawing the old public timetable, not closing the hotel or promising
// a separately limited day-package slot.
export function parseWineryHotelGuestPool($, venue, source, _today, faq) {
  const ordinary = answer($, poolUrl, "ROOFTOP POOL", "Är poolen öppen för alla?", "h3");
  const policy = answer(faq, faqUrl, "Vanliga frågor inför besöket", "Kan vi bada i poolen utan att bo på hotellet?", "h2");
  const remaining = ordinary?.startsWith(poolRule) ? ordinary.slice(poolRule.length) : undefined;
  const packageMention = packageRule.test(remaining ?? "");
  if (venue.id !== "the-winery-hotel-rooftop-pool" || source.url !== poolUrl ||
      policy !== "Nej. Poolen är enbart till för gäster som bor på hotellet." || (remaining !== "" && !packageMention)) {
    throw new Error("Unconfirmed Winery rooftop public access policy");
  }
  return {
    hours: [],
    reservationOnly: true,
    booking: [],
    bookingSource: { ...source },
    visit: {
      notes: [
        "Ordinarie bad i takpoolen är till för hotellgäster. Externa besökare kan besöka takbaren i mån av plats, men ett barbesök ger inte tillgång till poolen.",
        ...(packageMention ? ["Hotellets poolsida nämner separata dagspaket på utvalda datum. Tillgängliga datum och badtider för dagspaket är inte bekräftade."] : []),
      ],
      links: venue.visit.links,
    },
  };
}
