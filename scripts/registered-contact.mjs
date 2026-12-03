import { load } from "cheerio";
import { normal, parseContact } from "./stockholm.mjs";

// Some reception pages print the phone or email as text, without a tel: or mailto: link.
// Only use a standalone value when the reviewed contact block contains one distinct candidate.
export function receptionContact(html, selector, source) {
  const $ = load(html);
  const scope = $(selector);
  const linked = parseContact($, scope, source);
  const phones = new Set(), emails = new Set();
  for (const node of scope.find("p, a, li, dd, span")) {
    const line = normal($(node).text());
    const phone = /^(?:(?:telefon(?:,? reception)?|tel\.?)\s*:?\s*)?(0\d{1,3}[- ]\d[\d -]{4,11}\d)\.?$/iu.exec(line);
    if (phone) phones.add(phone[1]);
    const email = /^(?:e-post\s*:\s*)?([\w.%+-]+@[\w.-]+\.[a-z]{2,})$/iu.exec(line);
    if (email) emails.add(email[1]);
  }
  const phone = linked?.phone ?? (phones.size === 1 ? [...phones][0] : undefined);
  const email = linked?.email ?? (emails.size === 1 ? [...emails][0] : undefined);
  return phone || email || linked ? { ...linked, phone, email, source } : undefined;
}
