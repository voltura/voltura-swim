import { bookingHidden, dateOf } from "./swedish-timetable.mjs";
import { normal } from "./stockholm.mjs";

export const selmaClosureUrl = "https://stockholm.selmacityspa.se/faq-stangning";
const text = "Selma City Spa är stängt för renovering.";
const expected = "Vilka datum håller Selma City Spa stängt?";

export function selmaCitySpaWorks(venue, page, today, checkedAt, prior) {
  if (venue.id !== "selma-city-spa-stockholm" || venue.hoursCalendarUrl !== selmaClosureUrl) return;
  const { closure, sources } = prior ?? {};
  const retained = closure?.url === selmaClosureUrl && closure.text === text && closure.to >= today &&
    sources?.hours?.url === selmaClosureUrl && sources.hours.checkedAt
    ? { closure, hoursSource: sources.hours } : undefined;
  if (!page) return retained;
  if (page("link[rel=canonical]").length !== 1 ||
      page("link[rel=canonical]").attr("href") !== selmaClosureUrl) return retained;
  const header = page('h3[itemprop="name"]').filter((_, el) => normal(page(el).text()) === expected &&
    !page(el).closest(bookingHidden).length);
  if (header.length !== 1) return retained;
  const lines = header.closest('[itemprop="mainEntity"]').find('[itemprop="text"] p').toArray()
    .filter(node => !page(node).closest(bookingHidden).length)
    .map(node => /^Selma City Spa håller stängt från och med (\d{1,2} \p{L}+ 20\d{2}) till och med (\d{1,2} \p{L}+ 20\d{2})\./u.exec(normal(page(node).text())))
    .filter(Boolean);
  if (lines.length !== 1) return retained;
  const from = dateOf(lines[0][1], today), to = dateOf(lines[0][2], today);
  if (!from || !to || from > to || Date.parse(to) - Date.parse(from) > 366 * 86_400_000) return retained;
  if (to < today) return;
  return { closure: { from, to, text, url: selmaClosureUrl }, hoursSource: { url: selmaClosureUrl, checkedAt } };
}
