import { load } from "cheerio";
import { normal, parseContact } from "./stockholm.mjs";

// Some reception pages print the phone or email as text, without a tel: or mailto: link.
// Only use a standalone value when the reviewed contact block contains one distinct candidate.
export function receptionContact(html, selector, source) {
  const $ = load(html);
  const scope = $(selector);
  const linked = parseContact($, scope, source);
  const phones = new Set(), emails = new Set();
  const rows = "p, a, li, dd, span";
  for (const node of scope.filter(rows).add(scope.find(rows))) {
    const copy = $(node).clone();
    copy.find("br").replaceWith("\n");
    for (const value of copy.text().split("\n")) {
      const line = normal(value);
      const phone = /^(?:(?:telefon(?:nummer|,? reception)?|tel\.?|(?:har du andra frågor, )?kontakta vår reception)\s*:?\s*)?(0\d{1,3}[- ]\d[\d -]{3,11}\d)\.?$/iu.exec(line);
      if (phone) phones.add(phone[1]);
      const email = /^(?:e-post\s*:\s*)?([\w.%+-]+@[\w.-]+\.[a-z]{2,})$/iu.exec(line);
      if (email) emails.add(email[1]);
    }
  }
  const phone = linked?.phone ?? (phones.size === 1 ? [...phones][0] : undefined);
  const email = linked?.email ?? (emails.size === 1 ? [...emails][0] : undefined);
  return phone || email || linked ? { ...linked, phone, email, source } : undefined;
}
