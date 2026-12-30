import { load } from "cheerio";
import { saunaDocument, saunaHours, saunaTimetableKey } from "./fi-sauna-hours.mjs";
import { finnishWinterTickets, merryCampingDocument } from "./fi-winter-tickets.mjs";

// The booking page also advertises changing holiday packages. Only its
// standing visitor instructions and Tuesday hours supplement the dated event.
function kuopioConditions(html) {
  if (!html) throw Error("Missing Kuopio sauna conditions");
  saunaDocument(html);
  const $ = load(html);
  const area = $("main#primary .menu-top-content");
  const heading = area.children("h2").filter((_, node) => $(node).text().trim() === "Vinkkejä saunailtaan");
  const rules = heading.next("p");
  const time = area.children("p").filter((_, node) => $(node).children("strong").first().text().trim() === "Tiistaisin klo 16–21");
  const parts = heading.add(rules).add(time);
  const hidden = "[hidden],[inert],[aria-hidden=true i],[style]";
  if (area.length !== 1 || heading.length !== 1 || rules.length !== 1 || rules.next().length ||
      time.length !== 1 || parts.parents().add(parts).add(parts.find("*")).is(hidden)) {
    throw Error("Kuopio sauna conditions need review");
  }
  $("body").empty().append(parts);
  return $.html();
}

// Fees and timetables are checked independently. The timetable additionally
// pins the full document, including notices and links outside the article.
export const winterOperatorReviews = {
  "fi-juuan-talviuimarit-laivaranta-juuka": {
    proof: "a76889338a61a1a534c66599207d62eae39a1153f97768512a65b70cc811d0c7",
    prior: "72939bc3dda204690ddd695d88a2cb9a98e79abed539a78f854417a2cf4b3622",
    through: "2027-04-29",
    // The recurrence, dates and temperature limit are in embedded activity data.
    verify: (item, html) => item.verify(html),
    sessions: [{
      label: "Yleinen saunavuoro",
      times: "- - 16.30-20 16.30-20 - - -",
      notes: ["Saunan pakkasraja on −18 °C."],
    }],
  },
  "fi-kivirannan-sauna-punkalaidun": {
    proof: "0d5a10db2a781e5b02066c82f641fc88b2bb0e42eacfbdfee2d105403d492503",
    supplementProof: "ba241731e3384c01b764cdfd4264018afaa265a9677f1153976266f8da0a41fe",
    prior: "f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
    through: "2027-05-30",
    // The venue links to the service, which supplies the access conditions.
    verify: (item, location, html) => item.verify({ location, html }),
    restriction: "Pirkanmaan ja Satakunnan 7–99-vuotiaille asukkaille",
    sessions: [{
      label: "Talviuinti ja sauna",
      times: "- - - - 16-20 - 16-20",
      notes: ["Talviuinti on tarkoitettu Pirkanmaan ja Satakunnan 7–99-vuotiaille asukkaille.",
        "Ennakkoilmoittautumista ei tarvita."],
    }],
  },
  "fi-merry-camping-avantosauna-merikarvia": {
    proof: "2ad11a75e5fd865a050ef0b388137b4016768c2569b9f6666b4179afbe470e32",
    prior: "f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
    through: "2027-04-30",
    normalize: merryCampingDocument,
    sessions: [{
      label: "Avantosauna",
      times: "- - - 17-19 - - 17-19",
      notes: ["Yhteinen sauna ja erilliset pukuhuoneet. Mene veteen aina kaverin kanssa."],
    }],
  },
  "fi-jatkankampan-savusauna": {
    proof: "e8b7086a0f6f80e1356f677c59d92c8e8caf970af998ad629c842352f4a15d0b",
    supplementUrl: "https://www.rauhalahti.fi/jatkankamppa/perinne-ja-savusaunaillat/",
    supplementProof: "25e961ee70972d0b64f65642e1309d1f0debb7fae72fd2ba56fcc7e367303ab4",
    normalizeSupplement: kuopioConditions,
    prior: "5deb893b7ed1b9ba5e1856a2ee2191578166afcc086a275630abc1dbe2ea131e",
    // The local seed names the hotel and runs through February. Keep its
    // filter route without letting the January review shorten those hours.
    seed: {
      operator: "Kylpylähotelli Rauhalahti",
      key: "9485ff06a4e61dab9657f368df3dffdcd64f33af929905a8621256f693f9bf1b",
    },
    // The price belongs to the event on 19 January. The same source confirms
    // regular Tuesdays from the 19th. Keep the existing January review limit.
    through: "2027-01-31",
    priorEntryExceptions: ["2026-12-22", "2026-12-29", "2027-01-05"],
    sessions: [{
      label: "Perinne- ja savusaunailta",
      start: "2027-01-19",
      times: "- 16-21 - - - - -",
      notes: ["Savusaunaillat jatkuvat tiistaisin 19.1.2027 alkaen.", "Varaa päivällinen etukäteen.",
        "Saunaan pääsee vain rannekkeella.", "Omia juomia ei saa tuoda – sauna on anniskelualuetta."],
    }],
  },
};

export function winterOperatorHours(ticket, review) {
  const { section: id, code, name, environment, website, previousUrl: before } = ticket;
  const supplement = review.supplementProof && { url: review.supplementUrl ?? ticket.url, proof: review.supplementProof };
  const entry = saunaHours({
    ...review, id, code, name, environment, website, before,
    url: ticket.place?.url ?? ticket.url,
    supplement,
  });
  return {
    ...entry,
    matches(facility, section) {
      return entry.matches(facility, section) && facility.name === ticket.owner &&
        section.address === ticket.address &&
        ((facility.operator ?? null) === ticket.operator || Boolean(review.seed && facility.operator === review.seed.operator &&
          section.sources.hours.url === before && saunaTimetableKey(section) === review.seed.key)) &&
        Boolean(section.sources.hoursSupplement) === Boolean(supplement && section.sources.hours.url === entry.url);
    },
    parse(html, source, key, extraHtml) {
      const page = review.normalize ? review.normalize(html) : html;
      if (!page || !(Date.parse(source.checkedAt) >= Date.parse(ticket.checkedAt)) ||
          (review.verify && !review.verify(ticket, page, extraHtml))) {
        throw Error(id + " winter sauna evidence needs review");
      }
      const extra = review.normalizeSupplement ? review.normalizeSupplement(extraHtml) : extraHtml;
      const result = entry.parse(page, source, key, extra);
      if (review.restriction) {
        for (const session of result.hours.filter(h => h.kind === "swim")) {
          for (const interval of session.week.flat()) {
            if (interval) Object.assign(interval, { restricted: true, note: review.restriction });
          }
        }
      }
      for (const date of review.priorEntryExceptions ?? []) {
        result.exceptions.push({ from: date, to: date, kind: "entry", unconfirmed: true });
      }
      return result;
    },
  };
}

export const finnishWinterOperatorHours = finnishWinterTickets.map(item =>
  winterOperatorHours(item, winterOperatorReviews[item.section]));
