// Keuruu + Simmari (Viitasaari) — pools closed for renovation.
// Municipal pages verified raw 2026-12-12 (worker-h round 2):
// - Keuruu: pool areas in renovation for the 2026–2027 season, opening
//   August 2027; sauna evenings/card loading break after Thu 17.12.2026
//   until Thu 7.1.2027, so no sauna evening 24.12 or 31.12. Gyms are a
//   separate programme and are never encoded as swim hours.
// - Simmari: renovation started summer 2026, reopening planned for the
//   autumn 2027 season (no exact day); gym/key-card and the card desk
//   (closed 24.12 + 31.12) are not swim access.
// Modelled on fi-huovinrinne-closure.mjs: an explicitly closed swim
// programme (every weekday []), a closure record via the visitor hook,
// ownsPrevious so no stale timetable survives, and a parser that fails
// closed if the municipality publishes a reopening or the edition
// window passes — that needs a reviewed timetable, not this programme.
import { hoursEntry, mainLines, normalized } from "./finnish-pool-hours-shared.mjs";

const helsinki = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki" });

const venues = {
  "fi-keuruun-uimahalli": {
    url: "https://keuruu.fi/vapaa-aika-ja-matkailu/uimahalli/",
    from: "2026-06-18",
    through: "2027-07-31",
    phrases: [
      "Syys-kevätkausi 2026-2027 uimahallin allastilat ovat remontissa ja avautuvat elokuussa 2027.",
      "Saunaillat päättyvät to 17.12.2026 ja jatkuvat to 7.1.2027.",
      "Korttien lataamiset jäävät myöskin tauolle to 17.12.2026 ja jatkuvat to 7.1.2027.",
    ],
    reopening: /allastilat ovat (?:avoinna|käytössä)|yleisöuinti (?:jatkuu|alkaa)|uimahalli avataan yleisölle/iu,
    text: "Uimahallin allastilat ovat suljettuina remontin vuoksi 18.6.2026 alkaen. " +
      "Arvioitu avaus on elokuussa 2027. Saunaillat ja korttien lataamiset ovat " +
      "tauolla 18.12.2026–6.1.2027 (jatkuvat to 7.1.2027); kuntosalit ovat erillinen palvelu.",
  },
  "fi-uimahalli-simmari": {
    url: "https://viitasaari.fi/kulttuuri-ja-vapaa-aika/simmari/",
    from: "2026-07-01",
    through: "2027-09-30",
    phrases: [
      "Uimahalli Simmarissa on käynnistynyt kesällä 2026 peruskorjaus.",
      "Uimahalli tullaan avaamaan vuoden 2027 syyskaudella.",
      "Uimahalli on kiinni peruskorjauksen takia",
      "To 24.12.26 KIINNI (jouluaatto)",
      "To 31.12.26 KIINNI (uudenvuodenaatto)",
    ],
    reopening: /uimahalli on avoinna|yleisöuinti (?:jatkuu|alkaa)|allasosasto avataan/iu,
    text: "Uimahalli on kiinni peruskorjauksen takia; avataan vuoden 2027 " +
      "syyskaudella, tarkkaa päivää ei ole vahvistettu. Kuntosali on käytössä " +
      "avainkortilla ja kassapalvelut erillisen aikataulun mukaan (kiinni 24.12. ja 31.12.).",
  },
};

export function renovationClosureUrl(id) {
  return venues[id]?.url;
}

function parse(id) {
  const venue = venues[id];
  return (html, source, candidate) => {
    if (candidate !== id || source?.url !== venue.url)
      throw new Error(`Not the ${id} closure notice: ${candidate}`);
    const checked = new Date(source.checkedAt ?? "");
    const day = Number.isFinite(checked.getTime()) ? helsinki.format(checked) : "";
    if (!day || day < "2026-12-12" || day > venue.through)
      throw new Error(`${id} closure edition expired; re-review before publishing`);
    const text = normalized(mainLines(html).join(" "));
    for (const phrase of venue.phrases) {
      if (!text.includes(normalized(phrase)))
        throw new Error(`${id} closure notice changed near ` + phrase.slice(0, 42));
    }
    if (venue.reopening.test(text))
      throw new Error(`${id} public swimming may have resumed; review before publishing`);
    const closure = { from: venue.from, to: venue.through, text: venue.text, url: venue.url };
    return {
      hours: [hoursEntry("Yleisöuinti", "swim", Array.from({ length: 7 }, () => []),
        venue.from, venue.through, source)],
      exceptions: [],
      closure,
    };
  };
}

function visitor(id) {
  const venue = venues[id];
  return (section, source) => {
    const closure = { from: venue.from, to: venue.through, text: venue.text, url: venue.url };
    return {
      fields: {
        closure,
        visit: {
          ...section.visit,
          notes: [...new Set([...(section.visit?.notes ?? []), venue.text])],
          links: section.visit?.links ?? [],
        },
      },
      sources: { status: source, visit: source },
    };
  };
}

export const renovationClosurePools = Object.keys(venues).map(id => ({
  id,
  url: venues[id].url,
  through: venues[id].through,
  parse: parse(id),
  visitor: visitor(id),
  // Never let a prior timetable survive as public hours during renovation.
  ownsPrevious: () => true,
}));

export const renovationClosureText = id => venues[id]?.text;
