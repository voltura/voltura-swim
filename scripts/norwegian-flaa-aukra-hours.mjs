import { load } from "cheerio";

const oslo = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" });
const clean = node => node.text().replace(/\s+/gu, " ").trim();
const closure = (from, to) => ({ kind: "swim", from, to, intervals: [] });
const from = "2026-12-11";

function pool(id, page, through, read, extraUrl) {
  function verify(ok, reason) {
    if (!ok) throw Error(id + " needs review: " + reason);
  }
  function article(html, title, municipality) {
    const $ = load(html ?? "");
    $("script,style,template,noscript,nav,footer,[hidden],[style*='display:none' i],[style*='display: none' i]").remove();
    // Aukra keeps its seven public day tables in collapsed accordion panels.
    for (const panel of $("main article .divFaqSvar[aria-hidden=true]").toArray()) {
      const button = $("main article button[aria-controls]").filter((_, el) => $(el).attr("aria-controls") === panel.attribs.id);
      if (button.length === 1 && button.is(".js-toggle-faq-button") && panel.attribs.id &&
          clean($(panel).find("caption")) === "Opningstider basseng " + clean(button).toLowerCase()) {
        $(panel).removeAttr("aria-hidden");
      }
    }
    $("[aria-hidden=true]").remove();
    const content = $("main article");
    verify(content.length === 1 && clean($("title")) === title + " - " + municipality + " kommune" &&
      clean(content.find("h1")) === title && !$("[role=alert]").length, "page identity or alert");
    return { $, content };
  }
  return {
    id, through, url: key => key === id ? page : undefined, extraUrl,
    parse(html, source, key, extra) {
      const stamp = new Date(source?.checkedAt ?? "");
      const day = Number.isFinite(stamp.getTime()) ? oslo.format(stamp) : "";
      verify(key === id && source?.url === page && day >= from && day <= through, "edition");
      const { week, exceptions } = read(article, verify, html, extra);
      return {
        hours: [{ kind: "swim", label: "Publikumsbading", facilityOnly: true, validFrom: from, validTo: through, week, notes: [], source }],
        exceptions, ...(extraUrl && { hoursSupplement: { ...source, url: extraUrl } }),
      };
    },
  };
}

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
