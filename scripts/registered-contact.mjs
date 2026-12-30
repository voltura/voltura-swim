import { load } from "cheerio";
import { normal, parseContact } from "./stockholm.mjs";

export function interbookPoolContact(details, { contactObjectName, address, contactUrl }) {
  if (details?.fullName !== contactObjectName || details?.address !== address || typeof details?.telephoneNumber !== "string") {
    return undefined;
  }
  const phone = details.telephoneNumber.trim();
  return /^\+?\d{7,15}$/u.test(phone.replace(/[ -]/gu, "")) ? { phone, source: contactUrl } : undefined;
}

export function pdfReceptionContact(text, pattern, source) {
  const phone = new RegExp(pattern, "iu").exec(normal(text ?? ""))?.groups?.phone;
  if (!phone || !/^\+?\d{7,15}$/u.test(phone.replace(/[ -]/gu, ""))) return undefined;
  return { phone, source };
}

// Some operator pages use Cloudflare's public email markup in place of a mailto link.
function protectedEmail(encoded) {
  if (!/^(?:[\da-f]{2}){2,255}$/iu.test(encoded)) return undefined;
  const [key, ...bytes] = Buffer.from(encoded, "hex");
  return Buffer.from(bytes.map(byte => byte ^ key)).toString("utf8");
}

// Some reception pages print the phone or email as text, without a tel: or mailto: link.
// Only use a standalone value when the reviewed contact block contains one distinct candidate.
export function receptionContact(html, selector, source, venueName) {
  const $ = load(html);
  const scope = $(selector);
  const linked = parseContact($, scope, source);
  const phones = new Set(), emails = new Set();
  const venue = venueName && RegExp.escape(venueName);
  const venueLabel = venue && new RegExp(`^(?:(?:Kontakt|Telefon\\.?nr) till\\s+${venue}\\s*:?|${venue}\\s*(?::|[-–—]\\s*(?=(?:tel|tfn)\\b)))\\s*`, "iu");
  const rows = "p, a, li, dd, span, .contact-info-section";
  for (const node of scope.find(".__cf_email__[data-cfemail]")) {
    const email = protectedEmail($(node).attr("data-cfemail"));
    if (email && /^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/iu.test(email)) emails.add(email);
  }
  for (const node of scope.filter(rows).add(scope.find(rows))) {
    const copy = $(node).clone();
    copy.find("br").replaceWith("\n");
    const lines = copy.text().split(/\n|\s+\|\s+/u).map(normal);
    for (const line of lines) {
      const direct = (venueLabel ? line.replace(venueLabel, "") : line).replace(/[–—]/gu, "-")
        .replace(/^för bokning kontakta badet[;,:]\s*/iu, "");
      // Some clubs list two visitor contacts together. Keep the first published phone.
      const enquiry = /^vid frågor kontakta [^()\d]+?\s+\(([\d -]+)\)(?:\s+eller\s+.+)?\.?$/iu.exec(direct);
      const listed = lines[0] === "Kontakter:" ? /^[\p{L}][\p{L} .'-]*\s+(0[\d -]+)$/u.exec(direct)
        : /^Lokal: Storfors bassäng vid Vargbroskolan\.?$/u.test(lines[0])
          ? /^Information: [\p{L}][\p{L} .'-]*\s+(0[\d -]+)\.?$/u.exec(direct) : undefined;
      const phone = /^(?:(?:telefon(?:nummer(?: entrén)?|,? reception|\.?nr till badet(?: under öppettiderna)? är)?|vårt telefonnummer|(?:tel|tfn)\.?|badet|receptionen|(?:övrig tid )?kansliet|(?:har du andra frågor, )?kontakta vår reception)\s*:?\s*)?((?:0\d{1,3}(?:\s*-\s*| )?|\+46\s*(?:\(0\)\s*)?)\d[\d -]{3,11}\d)(?:\s*\([^()]+\))?\.?$/iu.exec(enquiry?.[1] ?? listed?.[1] ?? direct);
      if (phone) phones.add(phone[1]);
      const email = /^(?:(?:e-?post|mejl|mail)\s*:\s*)?([\w.%+-]+@[\w.-]+\.[a-z]{2,})$/iu.exec(line)
        ?? /^bokning:\s+skicka din bokningsförfrågan(?: i god tid)? via mejl till\s+([\w.%+-]+@[\w.-]+\.[a-z]{2,})(?=\s|\.?$)/iu.exec(line)
        ?? /(?:^|\.\s+)får ni problem med bokningen skicka ett mail till\s+([\w.%+-]+@[\w.-]+\.[a-z]{2,})(?=\s|\.?$)/iu.exec(line);
      if (email) emails.add(email[1]);
    }
  }
  const phone = linked?.phone ?? (phones.size === 1 ? [...phones][0] : undefined);
  const email = linked?.email ?? (emails.size === 1 ? [...emails][0] : undefined);
  return phone || email || linked ? { ...linked, phone, email, source } : undefined;
}
