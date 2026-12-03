import { load } from "cheerio";

export function bookingPoolDetails(venue, record) {
  if (record?.facilityName !== "Simhallar" || record.objectName?.toLowerCase() !== venue.district.toLowerCase() + " simhall"
    || !record.generalInformation?.trim()) throw new Error("Missing booking information for " + venue.name);
  const $ = load(record.generalInformation);
  $("h5").each((_, heading) => $(heading).after("\n"));
  $("br").replaceWith("\n");
  const descriptions = $.text().split("\n").map(line => line.replace(/\s+/gu, " ").trim());
  const text = descriptions.join(" ");
  const dimensions = text.match(/\bstorlek\s+(\d+(?:[,.]\d+)?)\s*[x×]\s*(\d+(?:[,.]\d+)?)\s*m(?:eter)?\b/iu);
  const lanes = Number(text.match(/\bbanor\s+(\d+)\s*st\b/iu)?.[1]);
  const sauna = Number(text.match(/\bbastu\s+(\d+)\s*st\b/iu)?.[1]);
  const saunaListed = descriptions.some(line => /^Banor Omklädningsrum Dusch Bastu$/iu.test(line));
  const phone = text.match(/Hyrning av tider? sker via Kultur (?:o|och) Fritid\s+(0\d{2,3}[- ][\d ]{5,12}\d)\b/iu)?.[1];
  const pools = dimensions ? [{
    name: "Simbassäng", kind: "lap", length: Math.max(...dimensions.slice(1).map(value => Number(value.replace(",", ".")))),
    ...(lanes > 0 && { lanes }),
  }] : venue.pools ?? [];
  return { pools, sauna, saunaListed, phone };
}
