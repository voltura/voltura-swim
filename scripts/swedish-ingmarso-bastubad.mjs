import { normal } from "./stockholm.mjs";
import { bookingHidden } from "./swedish-timetable.mjs";

export const ingmarsoSaunaId = "ingmarso-bastubad";
export const ingmarsoSaunaOperator = "https://ingmarsogasthamn.se/bastu/";
export const ingmarsoSaunaBooking = "https://www.bokadirekt.se/places/ingmarso-bastubad-38090";
const placeName = "Ingmarsö Bastubad";
const everyone = "Öppen för alla, båtgäst som öbo, som förbipasserande.";
const privateGroup = "Bastun bokas endast för privata sällskap.";
const products = [
  [1276441, "Bastu 1 tim max 4 pers.", 3600, "upp till fyra personer"],
  [1276462, "Bastu 1 tim grupp (5 pers och uppåt)", 3600, "sällskap med fem eller fler"],
  [1276662, "Bastu 2 tim max 4 pers.", 7200, "upp till fyra personer"],
  [1276663, "Bastu 2 tim grupp (5 pers och uppåt)", 7200, "sällskap med fem eller fler"],
];

function guard(condition) {
  if (!condition) throw new Error("Unverified Ingmarsö public sauna booking evidence");
}
function canonical($, url) {
  return $("link[rel=canonical]").length === 1 && $("link[rel=canonical]").attr("href") === url;
}

function bookingState($) {
  const opening = "window.__PRELOADED_STATE__ = ";
  const scripts = $("script:not([src])").toArray().map(node => $(node).text().trimStart())
    .filter(text => text.startsWith(opening));
  guard(scripts.length === 1);
  // Parse only the exact inline JSON assignment, never any following JavaScript.
  const row = scripts[0].split(/\r?\n/u, 1)[0].slice(opening.length).trimEnd().replace(/;$/u, "");
  guard(row.length > 0 && row.length < 150_000);
  return JSON.parse(row);
}

export function parseIngmarsoBastubad($, venue, source, _today, booking) {
  guard(venue.id === ingmarsoSaunaId && source.url === ingmarsoSaunaOperator &&
    venue.hoursCalendarUrl === ingmarsoSaunaBooking && venue.reservationOnly === true &&
    canonical($, ingmarsoSaunaOperator) && booking && canonical(booking, ingmarsoSaunaBooking));
  const links = $(`p a[href='${ingmarsoSaunaBooking}']`).filter((_, node) => !$(node).closest(bookingHidden).length);
  guard(links.length === 1 &&
    normal(links.closest("p").text()).startsWith("Vår fina bastuavdelning hittar ni i samma byggnad som Ingmarsö Gästhamns hamnkontor,") &&
    normal(links.closest("p").text()).includes("Bokning sker via bokadirekt, via telefon"));
  guard($("p").toArray().some(node => !$(node).closest(bookingHidden).length &&
    normal($(node).text()).startsWith("Bastun är uppvärmd vid den bokade tiden,")));
  guard(booking("h1").length === 1 && normal(booking("h1").text()) === placeName &&
    booking("#description").length === 1 && !booking("#description").closest(bookingHidden).length &&
    normal(booking("#description").text()).includes(everyone));

  const state = bookingState(booking);
  const place = state.ssrPlace, titles = booking("header h3 > button").toArray().map(node => normal(booking(node).text()));
  guard(place?.id === 38090 && place.about?.active === true && place.about.name === placeName &&
    normal(place.about.description ?? "").includes(everyone) && normal(place.about.welcomeText ?? "").includes(privateGroup) &&
    titles.length === products.length && state.services?.ids?.length === products.length);
  const prices = products.map(([id, name, duration, group]) => {
    const offer = state.services.all?.[id];
    guard(offer?.id === id && offer.place === 38090 && offer.name === name && offer.duration === duration &&
      state.services.ids.includes(id) && offer.extra?.inactive === false && Number.isSafeInteger(offer.price) &&
      offer.price > 0 && offer.price <= 30_000 && titles.filter(title => title === name).length === 1);
    return `${duration === 3600 ? "1 timme" : "2 timmar"} för ${group}: ${offer.price} kr per sällskap.`;
  });
  const title = "Boka bastu och se lediga tider";
  return {
    reservationOnly: true,
    booking: [{ title, url: ingmarsoSaunaBooking }],
    bookingSource: { url: ingmarsoSaunaBooking, checkedAt: source.checkedAt },
    visit: {
      notes: ["Bastun bokas för ett privat sällskap i taget. Gästplats i hamnen behövs inte.", ...prices],
      links: [{ title: "Om bastun vid hamnkontoret", url: ingmarsoSaunaOperator }, { title, url: ingmarsoSaunaBooking }],
    },
  };
}
