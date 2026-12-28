import type { Language } from "./i18n.ts";
import names from "../data/catalogue-localized/common.json" with { type: "json" };
import phrases from "../data/catalogue-english.json" with { type: "json" };

const phraseKey = (text: string) => text.normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("sv");
const english = new Map(Object.entries(phrases).map(([original, translation]) => [phraseKey(original), translation]));

export function reviewedCatalogueName(text: string) {
  return Object.hasOwn(names, text) ? text : undefined;
}

export function reviewedCatalogueEnglish(text: string) {
  const key = phraseKey(text);
  const week = key.match(/^kombibassängen · vecka (\d{1,2}) \(pdf\)$/u)?.[1];
  const guestPrice = key.match(/^gästbiljett kostar (\d{1,4}) kr\.$/u)?.[1];
  const freeAge = key.match(/^barn och unga under (\d{1,2}) år badar gratis i målsmans sällskap\.$/u)?.[1];
  return english.get(key) ?? reviewedBooking(text, "en") ?? (week && `Combination pool · week ${week} (PDF)`)
    ?? (guestPrice && `Guest admission costs SEK ${guestPrice}.`)
    ?? (freeAge && `Under-${freeAge}s swim free when accompanied by a parent or guardian.`);
}

// Only the two identified booking offices use this form. Leave any extra
// conditions untouched and always use contact details from the current feed.
const bookingText: Record<Exclude<Language, "sv">, readonly [string, string]> = {
  en: ["Swimming pool bookings", "Department of Culture and Leisure"],
  da: ["Book svømmehallen", "Kultur- og fritidsafdelingen"],
  de: ["Hallenbad buchen", "Abteilung für Kultur und Freizeit"],
  es: ["Reservas de la piscina cubierta", "Departamento de Cultura y Ocio"],
  fi: ["Uimahallin varaukset", "Kulttuuri- ja vapaa-aikaosasto"],
  fr: ["Réservation de la piscine couverte", "Service de la culture et des loisirs"],
  is: ["Bókanir í sundhöllina", "Menningar- og frístundadeild"],
  it: ["Prenotazioni della piscina coperta", "Ufficio cultura e tempo libero"],
  ja: ["屋内プールの予約", "文化・余暇活動課"],
  nb: ["Bestill svømmehallen", "Kultur- og fritidsavdelingen"],
  nl: ["Overdekt zwembad reserveren", "Afdeling Cultuur en Recreatie"],
  pl: ["Rezerwacja krytej pływalni", "Wydział Kultury i Rekreacji"],
  "pt-BR": ["Reserva da piscina coberta", "Departamento de Cultura e Lazer"],
  "pt-PT": ["Reserva da piscina coberta", "Departamento de Cultura e Lazer"],
  "zh-TW": ["室內游泳池預約", "文化與休閒部門"],
};

export function reviewedBooking(text: string, locale: Language) {
  if (locale === "sv" || !text.startsWith("Bokning av simhallen: ")) return;
  const match = /^Bokning av simhallen: (Kultur- och fritidsavdelningen|Hammerdals IF), (0\d{1,3}- ?\d{3} \d{2}(?:,? [\w.+-]+@[\w.-]+\.[a-z]+)?)$/u.exec(text);
  if (!match) return;
  const [book, department] = bookingText[locale];
  return [book, match[1] === "Hammerdals IF" ? match[1] : department, match[2]].join(" · ");
}
