// Reviewed tariff descriptors share the same required display fields as
// the catalogue schema. An author must explicitly provide an empty list.
export const validFinnishOfferShape = row => typeof row?.title === "string" &&
  (row.scope === undefined || typeof row.scope === "string") &&
  Array.isArray(row.prices) && row.prices.every(value=>typeof value==="string") &&
  Array.isArray(row.terms) && row.terms.every(value=>typeof value==="string");
