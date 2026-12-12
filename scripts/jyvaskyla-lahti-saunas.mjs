import { load } from "cheerio";
const norm = s => s.replace(/\s+/gu, " ").trim();
const slot = (a, b) => [{ start: a, end: b }];
function page(html, url, h1) {
  const $ = load(html);
  const canon = $('head link[rel="canonical"]');
  if (canon.length !== 1 || new URL(canon.attr("href")).href !== url) throw Error("identity canonical");
  const h = $("h1").map((_, e) => norm($(e).text())).get();
  if (h.length !== 1 || h[0] !== h1) throw Error("identity h1 " + JSON.stringify(h));
  $("script,style,noscript,template,nav,footer,[hidden],[aria-hidden=true i]").remove();
  return norm(($("main").length ? $("main") : $("body")).text());
}
function guardDate(source, through = "2026-12-22") {
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
  if (d < "2026-12-12" || d > through) throw Error("needs review: no dated holiday programme published");
}
const HOLIDAY = /joulu|uudenvuod|uusi vuosi|loppiainen|suljettu|poikkeusaukiolo|poikkeavat aukiolo/iu;
export function parseViilu(html, source, id) {
  const url = "https://satamanviilu.fi/saunaan/"; guardDate(source, "2027-02-28");
  if (id !== "fi-sataman-viilu-sauna-jyvaskyla" || source.url !== url) throw Error("id/url");
  const t = page(html, url, "Viilun saunat");
  const need = ["Saunojen aukioloajat:Ma-To 10–21.30Pe-la 10–22.30Su 10–19.30",
    "Joulukuusta helmikuuhun AAMUSAUNA TO & PE klo 7 alkaen. Huomioithan, että porealtaat ja Loiste-sauna aukeavat klo 10.",
    "Anniskeluaikoina (ke-la) saunatilamme ovat K18.",
    "Viilun saunamaailma muodostuu kolmesta erilaisesta saunasta sekä järvivesialtaasta ja kahdesta porealtaasta."];
  for (const n of need) if (!t.includes(n)) throw Error("anchor: " + n.slice(0, 40));
  if (HOLIDAY.test(t.replace("Joulukuusta helmikuuhun", ""))) throw Error("holiday programme appeared");
  const week = [slot(600,1290),slot(600,1290),slot(600,1290),slot(420,1290),slot(420,1350),slot(600,1350),slot(600,1170)];
  return { hours: [{ label: "Yleinen saunavuoro", kind: "entry", week, validFrom: "2026-12-12", validTo: "2027-02-28", source,
    notes: ["To–pe klo 7–10 aamusauna (joulu–helmikuu): vain Sisu- ja Valo-saunat sekä järvivesiallas; porealtaat ja Loiste-sauna aukeavat klo 10.",
            "Ke–la anniskeluaikoina K18.", "Laudepaikka suositellaan varattavaksi etukäteen; 2 h vuoro."] }],
    exceptions: ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"]
      .map(from => ({ from, to: from, kind: "entry", unconfirmed: true })) };
}
export function parseTeivaan(html, source, id) {
  const url = "https://teivaanhehku.fi/"; guardDate(source);
  if (id !== "fi-teivaan-hehku-lahti" || source.url !== url) throw Error("id/url");
  const t = page(html, url, "Saunatilat Lahdessa");
  const need = ["Aukioloaikamme Ma-To 14:00-21:00 Pe 6:30-22:00 La 8:30-22:00 Su 11:00-21:00",
    "Auringonottovuoroja säävarauksella Ma-pe kello 10:00-14:00La 10:00-16:00Su 11:00-16:00 Hinta 10€/hlö",
    "Yleisellä vuorolla vilvoittelet virkistävässä Vesijärvessä, hemmottelet itseäsi lämminvesialtaassa",
    "Puusaunan yhteydessä on myös poreallas ja saunakabinetti yksityiskäyttöön"];
  for (const n of need) if (!t.includes(n)) throw Error("anchor: " + n.slice(0, 40));
  if (HOLIDAY.test(t)) throw Error("holiday programme appeared");
  const week = [slot(840,1260),slot(840,1260),slot(840,1260),slot(840,1260),slot(390,1320),slot(510,1320),slot(660,1260)];
  return { hours: [{ label: "Yleinen saunavuoro", kind: "entry", week, validFrom: "2026-12-12", validTo: "2026-12-22", source,
    notes: ["Auringonottovuorot (säävaraus) eivät sisälly saunavuoroihin.",
            "Puusauna lämmin n. 1 h avaamisen jälkeen, ellei yksityiskäytössä; poreallas ja saunakabinetti vain yksityiskäyttöön.",
            "Laudepaikka suositellaan varattavaksi etukäteen; 2 h vuoro."] }], exceptions: [] };
}
export const jyvaskylaLahtiSaunas = [
  { id: "fi-sataman-viilu-sauna-jyvaskyla", url: "https://satamanviilu.fi/saunaan/", parse: parseViilu },
  { id: "fi-teivaan-hehku-lahti", url: "https://teivaanhehku.fi/", parse: parseTeivaan },
];
