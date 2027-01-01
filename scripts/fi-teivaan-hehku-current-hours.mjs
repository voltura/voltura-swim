import { load } from "cheerio";
import { saunaHours } from "./fi-sauna-hours.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";

// Jan 1 native full footer still confirms all four exact dates and same booking restrictions.
const fullProof = "f22fed142b7b2789bb21c80c2a6d42af7112e87a330db9d5356964b2c9cff61e";
const previous = "b840b4e1310ff197cfc97aa5b48e8e8d3f51116f90e7d3644b60b5d1daae779a";
const url = "https://teivaanhehku.fi/";
const id = "fi-teivaan-hehku-lahti";
const dated = {
  "2026-12-31": "14-21",
  "2027-01-01": "14-22/reserved",
  "2027-01-02": "8.30-22",
  "2027-01-06": "14-21",
};

// The normal page fingerprint intentionally excludes common site footers.
// This operator publishes otherwise missing, dated public hours in its
// visible footer. Include that exact footer and fail closed on a changed
// or hidden notice. Do not treat restaurant, breakfast or private hire as
// swimming hours.
export function teivaanHolidayDocument(html) {
  const $ = load(html);
  const footer = $("footer"), notice = footer.find("p > strong").filter((_, el) =>
    $(el).text().trim() === "HEHKUN UUSI VUOSI AUKIOLOAJAT");
  if (footer.length !== 1 || notice.length !== 1 || notice.parents().add(notice).toArray().some(el =>
    $(el).is("[hidden],[inert],[aria-hidden=true i]") ||
    /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(el).attr("style") ?? ""))) {
    throw Error("Teivaan Hehku holiday notice changed");
  }
  footer[0].name = "section";
  return winterDocument($.html());
}

export function teivaanHolidayRoute(review, proof = fullProof) {
  if (review.id !== id || review.url !== url) throw Error("Wrong Teivaan Hehku review");
  const base = saunaHours({
    ...review,
    currentPrior: [...(review.currentPrior ?? []), previous],
    bookablePublic: true,
    changes: dated,
  });
  return {
    ...base,
    parse(html, source, key) {
      if (teivaanHolidayDocument(html).digest !== proof)
        throw Error("Teivaan Hehku holiday programme needs review");
      const result = base.parse(html, source, key);
      for (const row of result.exceptions) {
        if (row.kind !== "swim" || !Object.hasOwn(dated,row.from)) continue;
        row.source = { url, checkedAt: source.checkedAt };
        if (row.from === "2027-01-01") {
          row.intervals[0].note = "Saunavuorot ostetaan verkossa; talvi- ja vuosijäsenet voivat varata soittamalla tai kassalla. Edut eivät ole voimassa.";
        }
        // The extra notice provides session times, not latest entry.
        result.exceptions.push({from:row.from,to:row.to,kind:"entry",unconfirmed:true});
      }
      return result;
    },
  };
}
