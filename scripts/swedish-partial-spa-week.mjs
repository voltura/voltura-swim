import { parseSpaDayHours } from "./swedish-spa-season.mjs";

export function parsePartialSpaWeek($, venue, source, today, accessPage) {
  // A scoped booked offer may deliberately cover only some weekdays. Leave the
  // other days unknown rather than copying hotel/packages or charting closures.
  if (!venue.spaDayHours?.publicBooking || !venue.spaDayHours.publicBookingProof) {
    throw new Error("Missing independent access scope for a partial spa week");
  }
  return { ...parseSpaDayHours($, venue, source, today, accessPage), datedOnly: true };
}
