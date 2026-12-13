import { normal } from "./stockholm.mjs";
import { lines } from "./swedish-timetable.mjs";

const url = "https://www.gastis.se/kontakt-oppettider";
const prefix = "Spaet har avvikande tider efter jul.";
const closure = { from:"2026-12-22", to:"2026-12-25", text:"Spaet är julstängt.", url };
const notice = { from:"2026-12-26", to:"2026-12-31", url,
  text:`${prefix} Se bokningen för entrétider. Spaets öppethållande är inte en bokningsbar tid.` };
const exceptions = [{ from:notice.from, to:notice.to, label:"Spa", kind:"swim", unconfirmed:true }];

export function brosarpHoliday($, today, prior) {
  if (today > notice.to) return {};
  const root = $?.("#comp-lcl2pojc");
  const rows = root?.length === 1 ? lines($,root.find("p")) : [];
  const heading = rows.indexOf("Avvikande öppettider (SPA)");
  const verified = $?.('link[rel="canonical"]').attr("href") === url && heading >= 0 &&
    rows.slice(heading + 1, heading + 5).some(row=>/^3-6 april, 1 maj, 14-15 maj samt 26-30 december 2026 - 09:00-19:00$/u.test(normal(row))) &&
    rows.slice(heading + 1, heading + 5).includes("22-25 december - Julstängt");
  const retained = prior?.notices?.some(note=>note.url===url && note.from===notice.from && note.to===notice.to && note.text?.startsWith(prefix));
  if (!verified && !retained) return {};
  return {
    ...(today <= closure.to && (verified || prior?.closure?.url===url) && {closure}),
    notices:[notice], exceptions,
  };
}
