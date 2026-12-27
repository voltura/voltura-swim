import type { Market } from "./markets.ts";

const countryCode = { se: "46", dk: "45", fi: "358", ax: "358", is: "354", no: "47" } as const;

// A contact field may list several desks with their own numbers and labels.
// Keep the original display wording and make each number a separate call.
export function phoneContacts(value: string | undefined, market: Market) {
  const code = countryCode[market];
  return (value ?? "").split(/[,;/]/u).flatMap(part => {
    const label = part.trim();
    const dial = label.replace(/[^+\d()]/gu, "").replace(/^00/u, "+")
      .replace(/^\+?(46|358)\(0\)/u, "+$1").replace(/[()]/gu, "");
    if (!/^\+?\d{5,15}$/u.test(dial)) return [];
    const international = dial.startsWith("+") ? dial : "+" + code +
      (code === "46" || code === "358" ? dial.replace(/^0/u, "") : dial);
    return international.length <= 16 ? [{ label, number: international }] : [];
  });
}
