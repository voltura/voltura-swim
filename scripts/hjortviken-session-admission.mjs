import { load } from "cheerio";
import { bookVisitProductRows } from "./swedish-day-pass-hours.mjs";

const canonical = "https://booking.hjortviken.se/sv/extras/70347fd4-ba53-464a-896e-9c0b1a8a4a8f";
// The same request is already shared with the public day-pass hours collector.
export const hjortvikenSessionUrl = "https://booking.hjortviken.se/extras/70347fd4-ba53-464a-896e-9c0b1a8a4a8f?category=POOL+CLUB+SESSION";
const product = "DAYSESSION POOL CLUB 2027";
const sessions = [
  ["EARLY MORNING SESSION", "09:00–11:30"],
  ["LATE MORNING SESSION", "10:00–12:30"],
  ["DAY SESSION", "13:00–16:00"],
  ["EARLY EVENING SESSION", "18:00–21:30"],
  ["LATE EVENING SESSION", "19:00–22:30"],
];

export function parseHjortvikenSessionAdmission(html, rule) {
  const $ = load(html);
  if (rule.url !== hjortvikenSessionUrl || rule.validFrom !== "2027-01-01" || rule.validTo !== "2027-12-31" ||
      $("title").text() !== product + " – Hjortviken Country Club" || $("base,meta[http-equiv=refresh i]").length) {
    throw Error("Unexpected Hjortviken 2027 session page");
  }
  $("s,strike,del,[style*='line-through' i],[style*='visibility:hidden' i],[style*='visibility: hidden' i]").remove();
  const rows = bookVisitProductRows($, canonical, product);
  if (rows.length !== 34 || rows[0] !== product + "Pick your time. Press play." ||
      !rows[1].startsWith("Du behöver inte stanna över natten för att få en bit av Hjortviken.") ||
      !rows[1].includes("inomhus- och utomhuspooler, bastu, daybeds och sprakande eldstäder, året runt.") ||
      !rows.includes("Ta med vänner, din partner eller bara dig själv. Boka din session i förväg, platserna är begränsade.") ||
      !rows.includes("• Inomhuspool & poolside lounge • Eldrelax med day beds och öppen spis • Uppvärmd utomhuspool • Bastu") ||
      !rows.includes("OBS 16-årsgräns gäller i Pool Club. Läs mer i villkor.") ||
      !rows.includes("Vänligen notera, vid köp av DaySpa så ingår en entré till Pool Club samt lån av badrock, tofflor och handduk. Vi garanterar inte plats på en Sunbed")) {
    throw Error("Missing exact Hjortviken 2027 shared day-pass scope");
  }
  const prices = sessions.map(([name, time], i) => {
    const index = 2 + i * 5;
    const amount = /^Från ([1-9]\d{0,3}) kr per person$/u.exec(rows[index + 4]);
    if (rows[index] !== name || rows.filter(row => row === name).length !== 1 ||
        rows[index + 3] !== time || !amount) throw Error("Missing exact Hjortviken named advertised session price");
    return name + " " + time + " – från " + Number(amount[1]).toLocaleString("sv-SE").replace(/\u00a0/g, " ") + " kr/person";
  });
  return { prices,
    terms: ["Förbokad dagsentré 2027 till Bay Bay Pool Club med inomhus- och utomhuspooler, bastu samt lån av badrock, tofflor och handduk. Ingen övernattning krävs. Åldersgräns 16 år.",
      "De namngivna passen, tiderna och frånpriserna är annonserade produktbeskrivningar, inte bekräftade lediga pass eller fasta priser. Välj datum i bokningen för faktiska tider, platser och pris. Plats på Sunbed garanteras inte."] };
}
