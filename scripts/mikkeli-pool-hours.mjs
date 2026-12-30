import { createHash } from "node:crypto";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const city = "https://mikkeli.fi";
const base = city + "/kulttuuri-ja-vapaa-aika/liikunta-2/sisaliikunta/";
const files = city + "/wp-content/uploads/2026/06/";
const from = "2026-12-10";
// The linked timetables cover winter, not just the dated Christmas exceptions.
// Re-review before Naisvuori changes its Saturday programme in April.
const to = "2027-03-31";
const norm = value => value.replace(/[–—]/gu, "-").replace(/\s+/gu, " ").trim();
const rows = [
  {
    id: "fi-viihdeuimala-rantakeidas", name: "Viihdeuimala Rantakeidas",
    path: "viihdeuimala-rantakeidas/", pdf: "RK-poikkeavat-aukioloajat-2026-2027-pptx.pdf",
    digest: "43695dcd9e1844adafb86767c3588efd0c5bdd9c9448c1e1505ac68480e7b6e8",
    signals: ["ma-pe 13.15-20.30", "ti ja to 7.00-9.15", "la-su 11.00-18.00",
      "Lipunmyynti päättyy 60 minuuttia ja uintiaika 30 minuuttia ennen sulkemista. Aamu-uinneille vain kausi- ja sarjakorteilla."],
    week: [[795,1230],[795,1230],[795,1230],[795,1230],[795,1230],[660,1080],[660,1080]],
    dates: { "12-14": [], "12-23": [], "12-24": [], "12-25": [], "12-26": [660,1080], "12-27": [660,1080],
      "12-28": [660,1230], "12-29": [660,1230], "12-30": [660,1230], "12-31": [660,960], "01-01": [660, 1080], "01-06": [660,1080] },
    // Spring school break (ISO weeks 8–9, Mon–Thu) and Easter.
    spring: [["02-22", "02-25", [720,1230]], ["03-01", "03-04", [720,1230]], ["03-26", "03-29", [660,1080]]],
    note: "Aamu-uinti tiistaisin ja torstaisin vain kausi- ja sarjakorteilla. Lipunmyynti päättyy tuntia ennen hallin sulkemista.",
  },
  {
    id: "fi-naisvuoren-uimahalli", name: "Naisvuoren uimahallin aukioloajat",
    path: "naisvuoren-uimahalli/aukioloajat/", pdf: "NV-poikkeavat-aukioloajat-2026-2027-1.pdf",
    digest: "998c28c8df25d6dd03caaee83225aa419a7ae99eeaad53009e05fac4194f4b4a",
    signals: ["Maanantai - torstai 14.15-20.00", "Perjantaisin 13.30-20.00",
      "Lauantaisin naistenuinti klo 12.00-13.00 ja yleisöuinti 13.00-18.00 (syys-maaliskuu)",
      // Morning-swim access (card-only vs walk-in) and 8.15 end semantics are
      // unpublished, so it stays unencoded; the signal fail-closes on change.
      "Aamu-uinnit maanantaina, keskiviikkona ja perjantaina 6.00-8.15",
      "Kassa sulkeutuu tuntia ennen ja uinti- ja kuntosaliaika päättyy 30 minuuttia ennen uimahallin sulkeutumista."],
    week: [[855,1200],[855,1200],[855,1200],[855,1200],[810,1200],[780,1080],[]],
    // Saturday women's swim (Sep-Mar) precedes public swim; restricted, and
    // dated exceptions replace the whole day so closed Saturdays omit it.
    restrictedWeek: { 5: [{ start: 720, end: 780, restricted: true, note: "Naistenuinti" }] },
    dates: { "12-21": [780,1200], "12-22": [780,1200], "12-23": [720,1020],
      "12-24": [], "12-25": [], "12-26": [], "12-27": [], "12-28": [780,1200], "12-29": [780,1200],
      "12-30": [780,1200], "12-31": [720,1020], "01-01": [], "01-02": [], "01-06": [] },
    // ISO weeks 10–11, Mon–Fri. Sundays are already closed.
    spring: [["03-08", "03-12", [870,1200]], ["03-15", "03-19", [870,1200]], ["03-26", "03-27", []], ["03-29", "03-29", []]],
    note: "Lauantain naistenuinti on erillinen vuoro ennen yleisöuintia. Aamu-uinnit eivät sisälly näihin vahvistettuihin aikoihin. Kassa sulkeutuu tuntia ennen hallin sulkemista.",
  },
];

async function edition(url, { fetchImpl }) {
  const response = await fetchSourceResponse(url, {
    headers: { "User-Agent": "VolturaSwim/1.0 (+https://swim.voltura.se)" },
    signal: AbortSignal.timeout(16000),
  }, fetchImpl);
  if (!response.ok) throw new Error("Unavailable Mikkeli schedule edition");
  return createHash("sha256").update(await readSourceResponse(response, "bytes")).digest("hex");
}

export const mikkeliPools = rows.map(row => {
  const url = base + row.path;
  const pdfUrl = files + row.pdf;
  return { id: row.id, url, extra: options => edition(pdfUrl, options), parse(html, source, id, digest) {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" }).format(new Date(source.checkedAt));
    if (id !== row.id || source.url !== url || digest !== row.digest || date < from || date > to) {
      throw new Error("Mikkeli venue or exact 2026–27 PDF edition needs review");
    }
    const $ = load(html);
    $("main [hidden], main [aria-hidden=true], main template, main [style*='display:none'], main [style*='display: none']").remove();
    const main = $("main");
    main.find("br").replaceWith(" ");
    const content = norm(main.text());
    if (main.length !== 1 || norm(main.find("h1").text()) !== row.name ||
      !main.find("a[href]").toArray().some(a => $(a).attr("href") === pdfUrl) ||
      !row.signals.every(signal => content.includes(signal))) throw new Error("Mikkeli venue listing changed");
    const swim = (value, ordinary = false) => !value?.length ? value : [
      { start: value[0], end: value[1] - 60 },
      { start: value[1] - 60, end: value[1] - 30, restricted: true,
        ...(ordinary && { ticketSalesClosed: true }),
        note: "Lipunmyynti on päättynyt. Altaat ovat vielä auki." },
    ];
    const calendar = [...Object.entries(row.dates).map(([m, value]) => [m, m, value]), ...row.spring];
    const dated = m => (m.startsWith("12") ? "2026-" : "2027-") + m;
    const exceptions = calendar.flatMap(([first, last, value]) => {
      const period = { from: dated(first), to: dated(last) };
      // Entry exceptions mirror the seeded Christmas rows (ticket sales end
      // 60 min before close, pinned in signals): without them a refresh
      // overwrote the seeded entry rows with swim-only exceptions and the
      // proven last-entry times were lost (Rantakeidas, 2026-12-12). No
      // entry programme: ordinary entry stays encoded in the swim tail.
      return [{ ...period, kind: "swim", intervals: swim(value) },
        { ...period, kind: "entry",
          intervals: value.length ? [{ start: value[0], end: value[1] - 60 }] : [] }];
    });
    const window = { validFrom: from, validTo: to, source, notes: [row.note] };
    // Dated overrides cannot use the ordinary ticket-sale planner tail marker.
    // They still distinguish the known walk-up window from physical water time.
    return { hours: [
      { ...window, label: "Yleisöuinti", kind: "swim", facilityOnly: true, week: row.week.map((day, index) => [...(row.restrictedWeek?.[index] ?? []), ...swim(day, true)]) },
    ], exceptions, hoursSupplement: { ...source, url: pdfUrl } };
  } };
});
