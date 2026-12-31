import { clean, closure, pool } from "./norwegian-municipal-article.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const flaa = "https://flaa.kommune.no/meny/kultur-og-fritid/svommehall/";
export const flaaPool = pool("no-fla-svommehall", flaa, "2027-01-05", (article, verify, html, extra) => {
  const { $, content } = article(html, "Svømmehall", "Flå");
  content.find("br").replaceWith(" ");
  const programme = content.find("p").filter((_, p) => clean($(p)).startsWith("Åpningstider"));
  verify(programme.length === 1 &&
    /^Åpningstider tirsdager og fredager: Kl\. 17\.45-18\.45: Barn 0-12 år og foresatte Kl\. 18\.45-20\.00: Ungdom fra 13 år og voksne$/u.test(clean(programme)),
  "public sessions");
  programme.remove();
  verify(!/steng|avlys|ferie|unntak|avvik|jul|åpningstid|kl\.|\d{1,2}[:.]\d\d\s*-/iu.test(clean(content)), "additional notice");
  const news = article(extra, "Åpningstider i jul og nyttår", "Flå");
  const heading = news.content.find("h2").filter((_, h) => clean(news.$(h)) === "Svømmehall");
  const notice = heading.nextUntil("h2");
  verify(heading.length === 1 && notice.length === 3 &&
    /^Siste bading før jul og nyttår er fredag 18\. desember 2026\.$/u.test(clean(notice.eq(0))) &&
    /^Bading starter opp igjen tirsdag 05\.01\.2027\.$/u.test(clean(notice.eq(1))) &&
    notice.eq(2).find("a").attr("href") === flaa.slice(0, -1), "Christmas notice");
  notice.remove();
  heading.remove();
  verify(!/svømmehall|bading/iu.test(clean(news.content)), "competing Christmas notice");
  const sessions = () => [{ start: 1065, end: 1125, restricted: true }, { start: 1125, end: 1200, restricted: true }];
  return { week: [[], sessions(), [], [], sessions(), [], []], exceptions: [closure("2026-12-19", "2027-01-04")] };
}, "https://flaa.kommune.no/aktuelt/apningstider-i-julen");

const days = ["måndag", "tysdag", "onsdag", "torsdag", "fredag", "laurdag", "søndag"];
const family = "Leik-moro og familie";
const training = "Trening Aukra revmatikerforening";
const morning = "Morgonsvømming";
const baby = "Babysvømming";
const senior = "Aktiv senior og Aktiv på dagtid";
const exercise = "Mosjon";
const audiences = [[family, training], [morning, baby, training], [senior, family, exercise],
  [morning], [family, exercise], [family], [baby, family]];
const minutes = clock => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(-2));

export const aukraPool = pool("no-djupet-aukra-kulturhus",
  "https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/",
  "2027-01-01", (article, verify, html) => {
    const { $, content } = article(html, "Svømmebasseng", "Aukra");
    const header = content.find("h2").filter((_, h) => clean($(h)) === "Opningstider");
    const schedule = header.nextUntil("h2");
    const notice = schedule.find("h3");
    const changes = notice.next("ul").children();
    verify(header.length === 1 && notice.length === 1 && clean(notice) === "Endra opningstider desember 2026" &&
      changes.length === 5 && [
        /^14\. til 17\. desember stengt grunna vedlikehald$/u,
        /^18\. til 22\. desember vanlege opningstider$/u,
        /^23\. til 26\. desember stengt$/u,
        /^27\. til 30 desember ope kl\. 11\.00-15\.00 - Hinderløypa vert lagt ut 28\. desember kl\. 13\.00-15\.00$/u,
        /^31\. desember til 1\. januar stengt$/u,
      ].every((rule, i) => rule.test(clean(changes.eq(i)))), "holiday and maintenance notice");
    changes.remove();
    notice.remove();
    const tables = schedule.find("table");
    verify(tables.length === 7, "weekday count");
    const week = days.map((day, i) => {
      const table = tables.eq(i);
      const rows = table.find("tbody tr");
      verify(clean(table.find("caption")) === "Opningstider basseng " + day && rows.length === audiences[i].length, day);
      const slots = [];
      rows.each((j, tr) => {
        const cells = $(tr).children("td");
        const match = /^kl\. ([01]\d\.[0-5]\d|2[0-3]\.[0-5]\d)\s*-\s*([01]\d\.[0-5]\d|2[0-3]\.[0-5]\d)$/u.exec(clean(cells.first()));
        const activity = clean(cells.last());
        verify(cells.length === 2 && match && activity === audiences[i][j], day + " activity");
        const start = minutes(match[1]), end = minutes(match[2]);
        verify(start < end, day + " interval");
        if (activity === training || activity === senior) return;
        const prior = slots.at(-1);
        if (activity === exercise) {
          verify(prior?.start === start && prior.end === end, day + " shared basin");
          prior.note = "Familiebading og mosjon";
        } else {
          verify(!prior || prior.end <= start, day + " overlap");
          slots.push({ start, end, note: activity === family ? "Familiebading" : activity,
            ...(activity === baby && { restricted: true }) });
        }
      });
      return slots;
    });
    tables.remove();
    header.remove();
    verify(!/steng|avlys|ferie|unntak|avvik|vedlikehald|opningstid|kl\.\s*\d/iu.test(clean(content)), "additional notice");
    return { week, exceptions: [
      closure("2026-12-14", "2026-12-17"), closure("2026-12-23", "2026-12-26"),
      { kind: "swim", from: "2026-12-27", to: "2026-12-30", intervals: [{ start: 660, end: 900 }] },
      closure("2026-12-31", "2027-01-01"),
    ] };
  });

// The culture-house operator explicitly confirms the ordinary programme
// from 2 January. The city's own current tables and Christmas exception
// agree with it; do not extend a December-only table on its own.
const aukraOperator = "https://aukrakulturhus.no/bassenget";
const aukraReviewedAt = "2026-12-31T13:07:21.745Z";
const aukraJanuaryThrough = "2027-01-31";
const aukraOslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const aukraMunicipalProof = "4a35d41760e010c2769710fc52f60caca1ab1d96699479321bec17ae909c704f";
const aukraOperatorProof = "c54e9dec620341545e839deba2fca6b2bc7f12d80a306bf61e5feb5c55f504da";
export function aukraJanuaryRoute(facility, now) {
  const section = facility.sections[0], page = aukraPool.url(aukraPool.id);
  if (facility.id !== aukraPool.id || facility.name !== "Djupet – Aukra kulturhus" ||
      facility.operator !== "Aukra kommune" || facility.municipalityCode !== "1547" ||
      facility.sections.length !== 1 || section.id !== facility.id || section.name !== facility.name ||
      section.website !== page || section.address !== "Aukraringen 3, 6480 Aukra" ||
      section.environment !== "indoor" || section.reservationOnly ||
      !(now >= new Date(aukraReviewedAt)) || aukraOslo.format(now) > aukraJanuaryThrough) return;
  return {id: aukraPool.id, through: aukraJanuaryThrough, url: aukraPool.url, extraUrl: aukraOperator,
    parse(html, source, key, extra) {
      if (key !== aukraPool.id || source.url !== page || !(Date.parse(source.checkedAt) >= Date.parse(aukraReviewedAt)) ||
          aukraOslo.format(new Date(source.checkedAt)) > aukraJanuaryThrough ||
          reviewedArticleFingerprint(html, page).digest !== aukraMunicipalProof ||
          reviewedArticleFingerprint(extra ?? "", aukraOperator).digest !== aukraOperatorProof) {
        throw Error("Aukra January programme needs review");
      }
      // Replay the exact municipal December parser to retain every exception
      // and restricted audience. Reissue its unchanged ordinary week only
      // after both exact current editions confirm the January reopening.
      const prior = aukraPool.parse(html, {url:page, checkedAt:aukraReviewedAt}, key);
      return aukraJanuaryProgramme(prior, source);
    }
  };
}

export function aukraJanuaryProgramme(prior, source) {
  const old = prior.hours[0];
  return { hours:[{...old, source}, {...old, validFrom:"2027-01-02", validTo:aukraJanuaryThrough, source}],
    exceptions:prior.exceptions, hoursSupplement:{url:aukraOperator,checkedAt:source.checkedAt},
    visitNoteReplacement:{
      before:"Onsdag til fredag er vatnet 29,5–30 °C, laurdag 32 °C og søndag 33 °C. Ved revmatikarsvømming måndag og tysdag er det 34 °C.",
      after:"Kommunen oppgir 29,5–30 °C onsdag–fredag, 32 °C laurdag og 33 °C søndag. Kulturhuset oppgir 29,5–30 °C tysdag–fredag og 32 °C laurdag–søndag, med 33 °C ved babysvømming. Begge oppgir 34 °C ved revmatikarsvømming. Stadfest temperaturen med badeverten ved behov."
    }
  };
}
