import { isDeepStrictEqual as same } from "node:util";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";
import { parseInterval } from "./finnish-pool-hours-shared.mjs";

const copenhagen = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const from = "2026-12-30", eve = "2026-12-31", newYear = "2027-01-01";
const saturday = "2027-01-02", sunday = "2027-01-03", monday = "2027-01-04", through = "2027-01-31";
const day = text => text === null ? null : text ? text.split("+").map(part => {
  const [range, note] = part.split(/[|~]/u);
  return { ...parseInterval(range), ...(note && { note }), ...(part.includes("|") && { restricted: true }) };
}) : [];
const weekly = (...patterns) => patterns.map(day);
const on = (label, date, times, to = date) => ({ kind: "swim", label, from: date, to, intervals: day(times) });
const breakDays = label => on(label, eve, "", newYear);
const ordinary = "Offentlig svømning";
const group = (label, source, week, validFrom = from, validTo = through, notes = []) =>
  ({ kind: "swim", label, facilityOnly: true, source, week, validFrom, validTo, notes });
const current = (previous, validFrom = from) => previous.hours.map(g => ({ ...g, validFrom, validTo: through }));

function falsterCup(previous) {
  // The operator lists ordinary hours only through 18 December and a
  // holiday schedule through 3 January. Preserve both and add only the
  // specifically named closed meet weekend. No January reopening guessed.
  return { ...previous, exceptions: [...previous.exceptions,
    on(ordinary, "2027-01-16", "", "2027-01-17")] };
}

function aabenraa(previous) {
  // The ticket deadline moved to the swimming page. Admission closes
  // 30 minutes before the building closes, water time ends five minutes early.
  const ticket = previous.exceptions.find(x => x.kind === "entry")?.label;
  const swim = previous.exceptions.filter(x => x.kind === "swim");
  const entry = swim.map(row => ({ ...row, kind: "entry", label: ticket,
    intervals: row.intervals.map(i => ({ ...i, end: i.end - 25 })) }));
  const hours = current(previous);
  // The separate senior programme and the front page disagree on the
  // two January time slots. Neither is an ordinary public session.
  hours[0].notes = [...hours[0].notes, "Spørg svømmehallen om aktuelle pensionist- og seniortider."];
  return { hours, exceptions: [...swim, ...entry] };
}

function oestervraa(previous) {
  return {
    hours: current(previous), exceptions: [
      on(ordinary, "2026-12-23", "", "2026-12-27"), on(ordinary, "2026-12-28", "13-15"),
      on(ordinary, "2026-12-29", "15-17"), on(ordinary, from, "19-20:30|Fra 16 år, saunagus og nytårsbobler"),
      breakDays(ordinary),
    ],
  };
}

function ringkoebing(previous, source) {
  return {
    hours: [group(ordinary, source, Array(7).fill(null), from, monday)],
    exceptions: [
      on(ordinary, from, "9-12+14-17"), breakDays(ordinary), on(ordinary, saturday, "7-15"),
      on(ordinary, sunday, "9-15"), on(ordinary, monday, "9-12+14-17"),
    ],
  };
}

function nyborg(previous, source) {
  return {
    hours: [group(ordinary, source, Array(7).fill(null), from, sunday,
      ["Bassinerne skal forlades 30 minutter før lukketid. Før kl. 08 på hverdage kræves et armbånd købt på forhånd."])],
    exceptions: [
      on(ordinary, from, "7-8|Kun med forudkøbt adgangsarmbånd+8-15:30"), breakDays(ordinary),
      on(ordinary, saturday, "10-15:30"), on(ordinary, sunday, "8-13:30"),
    ],
  };
}

function nordAls(previous) {
  return {
    hours: current(previous), exceptions: [
      on(ordinary, "2026-12-19", "", "2026-12-26"),
      on(ordinary, "2026-12-27", "13-15:45", "2026-12-28"),
      on(ordinary, "2026-12-29", "", sunday),
    ],
  };
}

function hjallerup(previous) {
  return {
    hours: current(previous),
    exceptions: previous.exceptions.map(row => row.from === saturday
      ? on(ordinary, saturday, "12-14|Voksensvømning fra 18 år") : row),
  };
}

function svendborg(previous, source) {
  const pool = (label, opens) => {
    const weekday = opens + "-20";
    return group(label, source, weekly(weekday, weekday, weekday, weekday, weekday, "9-16", "9-16"));
  };
  const hours = [pool("Sportsbassin", "6"), pool("Aktivitetsbassiner, spa og soppebassin", "8")];
  const exceptions = hours.flatMap(({ label }, index) => [
    on(label, from, index ? "8-18" : "6-18"), breakDays(label), on(label, saturday, "9-16"),
  ]);
  return { hours, exceptions };
}

function skanderborg(previous, source) {
  const pool = (poolName, week) => ({
    kind: "swim", label: poolName, poolName, source, week, validFrom: monday, validTo: through, notes: [],
  });
  const holiday = "Offentligt åbent i julen";
  const mainPool = lane => {
    const morning = "6-8" + lane, evening = "20-21:45" + lane;
    return weekly(morning + "+" + evening, morning + "+14-16", morning + "+14-16" + lane + "+" + evening,
      morning + "+14-16", morning + "+14-15", "10-16", "9-16");
  };
  const multi = "10-12+14-21:45";
  return {
    hours: [
      group(holiday, source, Array(7).fill(null), "2026-12-21", sunday),
      pool("25 m bassin", mainPool("~Kun banesvømning")),
      pool("Babybassin", mainPool("")),
      pool("Multibassin", weekly(multi, multi, "14-21:45", multi, "13-20:45", "10-16", "8-16")),
      pool("Varmtvandsbassin", weekly("6-8+20-21:45", "6-8+14-16+18-21:45", "6-8+20-21:45",
        "6-8+14-15+20-21:45", "6-8+13-15+18-20:45", "10-16", "8-16")),
    ],
    exceptions: previous.exceptions.filter(row => row.label === holiday).map(row =>
      row.from === "2026-12-29" ? on(holiday, row.from, "10-17") : row),
  };
}

function ringsted(previous, source) {
  const hours = current(previous);
  const adults = "6-7:45|Morgensvømning for voksne";
  hours.push(group("Morgensvømning", source, weekly(adults, adults, adults, adults, adults, "", ""), monday, through,
    ["Om morgenen er 25-meterbassinet, undervisningsbassinet og saunaen åbne. Varmtvandsbassinet bruges af foreninger."]));
  const exceptions = previous.exceptions.map(row => {
    const date = row.from;
    if (date < "2026-12-28" || date > from) return row;
    const end = date === "2026-12-29" ? 21 : 18;
    const minutes = row.kind === "entry" ? 60 : 20;
    return { label: row.label, kind: row.kind, from: date, to: date, intervals: [{ start: 600, end: end * 60 - minutes }] };
  });
  return { hours, exceptions };
}

function ebeltoft(previous, source) {
  // The centre's homepage lists café hours. Only the dedicated pool page
  // is a source for either public swimming or the separate holiday rota.
  return {
    hours: [group(ordinary, source, weekly("6-11+17-20|For gæster over 17 år", "", "6-11+18-20", "15-17:30",
      "6-11", "10-15", "10-15"))],
    exceptions: [
      on(ordinary, "2026-12-21", "10-15", "2026-12-22"), on(ordinary, "2026-12-23", "", "2026-12-26"),
      on(ordinary, "2026-12-27", "10-15", from), breakDays(ordinary),
    ],
  };
}

function sakskoebing(previous) {
  const hours = current(previous);
  hours[0].notes = ["Der kaldes op af vandet 30 minutter før lukketid. Svømmehallen åbner igen 4. januar 2027."];
  return { hours, exceptions: [on(ordinary, "2026-12-19", "", sunday)] };
}

function odder(previous) {
  const hours = current(previous);
  hours[0].notes = [...hours[0].notes,
    "I det almindelige program er vipperne åbne onsdag kl. 18–22 og i weekenderne, én ad gangen.",
    "Vandrutsjebanen åbner en time efter start og lukker en time før slut onsdag aften og i weekenderne.",
  ];
  return { hours, exceptions: previous.exceptions };
}

function frederiksvaerk(previous) {
  const hours = current(previous);
  hours[0].notes = [...hours[0].notes,
    "I weekender, på helligdage og i skoleferier er der banesvømning kl. 10–11.15. Fra kl. 11.15–13.30 er 25-meterbassinet til leg, men bane 6 er til svømning. Legetiden kan blive forlænget.",
  ];
  const dates = [
    ["2026-12-21", "2026-12-21", 6, 18], ["2026-12-22", "2026-12-22", 10, 16],
    ["2026-12-23", "2026-12-26"], ["2026-12-27", from, 10, 16], [eve, newYear],
  ];
  const exceptions = hours.flatMap(({ kind, label }) => dates.map(([start, end, open, close]) => ({
    from: start, to: end, kind, label,
    intervals: open ? [{ start: open * 60, end: close * 60 - (kind === "entry" ? 60 : 30) }] : [],
  })));
  return { hours, exceptions };
}

export const reviewedYearEnd = [
  { id: "dk-arena-aabenraa", name: "Arena Aabenraa", code: "580",
    website: "https://arenaaabenraa.dk/svoemmehal/",
    proof: "7523c2f4229093d495fba2f20c69acdaec52cb9a61a0f152d2ee49d19de335dc",
    extraUrl: "https://arenaaabenraa.dk/svoemmehal/",
    extraProof: "7465a41835bc2a617b903c164f52e3c60fbd4b44a37915c46b26ace0832ace4e",
    schedule: aabenraa },
  { id: "dk-oestervraa-svoemmehal", name: "Østervrå Svømmehal", code: "813",
    website: "https://www.oikc.dk/",
    proof: "849e90e490d44b48a62ea00386d57ae18ba457162088a8ea389a5016ab08c2b7",
    schedule: oestervraa },
  { id: "dk-ringkoebing-svoemmehal", name: "Ringkøbing Svømmehal", code: "760",
    website: "https://www.ringkobingsvommehal.dk/",
    proof: "71a09365da2bbccfdb79d44a6d5795ea79e896cc633cbccaa9e31bf3a87f56c4",
    last: monday,
    schedule: ringkoebing },
  { id: "dk-nyborg-svoemme-og-badeland", name: "Nyborg Svømme- og Badeland", code: "450",
    website: "https://ni-f.dk/",
    proof: "09e5a9cea33cd513a250a0ad9ac17f4010d551cc469e8b9975ec5bf7ce8590b6",
    extraUrl: "https://ni-f.dk/",
    extraProof: "512df63a279b8507e920dace5829a42f087f373b85dc8bb5881f8aeb63c79d76",
    // Both current operator pages still show the exact remaining holiday
    // dates. The changed ordinary Wednesday/Friday table is not reviewed
    // as a new standing schedule: Friday includes an undated meet notice.
    successor: { from: saturday, proof: "4319343453d863cbc37ffd2b8d23b8cefe8c2abe7cbb2c616c0684f34d340d5e",
      extraProof: "9d870fb467e491def97f5c78f0df6166d1f76839c410758c885f46c8510375e2" },
    last: sunday,
    schedule: nyborg },
  { id: "dk-nord-als-idraetscenter", name: "Nord-Als Idrætscenter", code: "540",
    website: "https://www.n-i-c.dk/",
    proof: "0de0b078b2623a30671075fccf193cc72ccb5e1448d43e6b407c95dcc629b388",
    extraUrl: "https://www.n-i-c.dk/",
    extraProof: "19b08e364f6e3e1db064578357b8fe5210af88d5de4604281bfc9b32597b3cc9",
    schedule: nordAls },
  { id: "dk-hjallerup-svoemmehal", name: "Hjallerup Svømmehal", code: "810",
    website: "https://www.hjallerup-ic.dk/",
    proof: "447f1baf593a41482ce54b0b5f6a824bd0f59ebd904eefc962df1f5ef173035d",
    extraUrl: "https://www.hjallerup-ic.dk/bningstider-i-julen",
    extraProof: "02ad1d7660a32a31e669991a4fbc6baa3d656c4cef3189b6a566cd605046c291",
    schedule: hjallerup },
  { id: "dk-svendborg-svoemmeland", name: "Svendborg Svømmeland", code: "479",
    website: "https://www.svendborgsvoemmeland.dk/da/",
    proof: "31b64d009bddea22b00667a8c1e7e5540536a9da21205bfa7841b9e2068c7726",
    extraUrl: "https://www.svendborgsvoemmeland.dk/da/aabningstider/ferie-og-helligdage/",
    extraProof: "ee298ecc3f923404b7427040f806b50a13e7e276f6b67c78f695756cdc96bb5a",
    schedule: svendborg },
  { id: "dk-skanderborg-svoemmehal", name: "Vandvirke Skanderborg Svømmehal", code: "746",
    website: "https://vandvirke.dk/information/reglement/",
    proof: "2e885f7ff196144f8f367a9f56414f6d4e10a6696f824872adc52b8c39fa0e9e",
    posters: [
      { url: "https://vandvirke.dk/media/dsfdfbim/primaer.png",
        sha256: "9a54208cfef362c76fe60424d5633bbec79ec8dd00799f984f82477ecb7d4905" },
      { url: "https://vandvirke.dk/media/lpsnkxjw/forslag-til-aendring-af-primaer-1.png",
        sha256: "4a4222f0d28eba3b42509d179ab77d2027cca8fc040af5a1296d701d8eeaafbe" },
    ],
    schedule: skanderborg },
  { id: "dk-ringsted-svoemmeland", name: "Ringsted Svømmeland", code: "329",
    website: "https://ringstedsportscenter.dk/",
    proof: "9ec94f7c592b607dc1d64fed870830e68deb997123e550138f703dabeeb65af3",
    extraUrl: "https://ringstedsportscenter.dk/ringsted-svoemmeland/morgensvoemning/",
    extraProof: "c8e65907cf5bad0ab3846d6a635e562273f5b06a880f1f076c0c813f79ae028c",
    schedule: ringsted },
  { id: "dk-ebeltoft-svoemmehal", name: "Ebeltoft Svømmehal", code: "706",
    website: "https://www.ebic.dk/",
    proof: "7cf59b5b12f5fadf6fda766fad90d7aa5f7ace0546e3fda487a83120e5db3e12",
    replacementUrl: "https://www.ebic.dk/faciliteter/svoemmehallen/",
    schedule: ebeltoft },
  { id: "dk-svommecenter-falster", name: "SvømmeCenter Falster", code: "376",
    website: "https://www.guldborgsund.dk/borger/kultur-idraet-og-oplevelser/fritid-og-idraet/svoemmehaller",
    destination: ["SvømmeCenter Falster","Guldborgsundhallerne","376","SvømmeCenter Falster","Kringelborg Alle 3, 4800 Nykøbing Falster","indoor",false],
    reviewedAt: "2026-12-31T10:45:58.951Z",
    proof: "9603b27e959e1d1bd952358aef74d32c22f233397b6209630bb456b0184211ff",
    schedule: falsterCup },
  { id: "dk-sakskoebing-svoemmehal", name: "Sakskøbing Svømmehal", code: "376",
    website: "https://saxsport.dk/svoemmehallens-aabningstider/",
    proof: "187bfe36457fe3b15a46e83b0437858929deca34fee014d3a8048fae25eb6a92",
    schedule: sakskoebing },
  { id: "dk-spektrum-odder-svoemmehal", name: "Spektrum Odder Svømmehal", code: "727",
    website: "https://spektrumodder.dk/svoemmehallen/",
    proof: "754a4c92135b77fca244e7f43cafaacfecd92abe6a0f426ae66cb8a4ab4786a3",
    schedule: odder },
  { id: "dk-frederiksvaerk-svoemmehal", name: "Frederiksværk Svømmehal", code: "260",
    website: "https://halsnaes.dk/fritid/idraetshaller/svoemmehal",
    proof: "488621386dd0fbd02bc1994494b22ca819748799af63bada373d76c3b2a4fcff",
    schedule: frederiksvaerk },
];

function matchesPublished(section, draft) {
  return same(section.hours, draft.hours) && same(section.exceptions, draft.exceptions) &&
    same(section.sources.hoursSupplement, draft.hoursSupplement);
}

// A dated holiday-only page does not reverify a regular timetable. Keep
// its exact source, and use only a previously checked unbounded edition.
function appendOrdinary(spec, priorSource, prior, next) {
  if (!spec.last) return next;
  const start = spec.last === sunday ? monday : "2027-01-05";
  if (!priorSource?.checkedAt || priorSource.url !== next.hours[0].source.url ||
      !(Date.parse(priorSource.checkedAt) <= Date.parse(next.hours[0].source.checkedAt)) ||
      prior.hours.length !== 1 || prior.hours[0].validTo || prior.hours[0].validFrom ||
      prior.exceptions.some(e => e.to >= start)) throw Error("Unexpected regular Danish swimming programme");
  const stamp = new Intl.DateTimeFormat("da-DK", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Copenhagen" })
    .format(new Date(priorSource.checkedAt));
  const group = prior.hours[0];
  return { ...next, hours: [...next.hours, { ...group, validFrom: start, notes: [
    ...group.notes, `De almindelige åbningstider blev senest bekræftet ${stamp}. Tjek dem hos svømmehallen inden besøget.`,
  ] }] };
}

export function yearEndPool(legacy, project, verifyPoster, spec = reviewedYearEnd.find(entry => entry.id === legacy.id)) {
  if (!spec) return legacy;
  const url = spec.replacementUrl ?? legacy.url;
  const supplement = spec.extraUrl ?? spec.posters?.[0].url;
  const selected = source => source?.checkedAt && copenhagen.format(new Date(source.checkedAt)) >= from &&
    (!spec.reviewedAt || Date.parse(source.checkedAt) >= Date.parse(spec.reviewedAt));
  const ownProof = Symbol(spec.id);
  const edition = source => spec.successor && copenhagen.format(new Date(source.checkedAt)) >= spec.successor.from ? spec.successor : spec;
  const draft = source => ({
    ...spec.schedule(project(source), source),
    ...(supplement && { hoursSupplement: { ...source, url: supplement } }),
  });
  return {
    ...legacy, url,
    ...(supplement && { extraUrl: supplement }),
    async extra(context) {
      const { source, section, facility, html, fetchImpl } = context;
      if (!selected(source)) return legacy.extra?.(context);
      if (facility.id !== spec.id || facility.name !== spec.name || facility.municipalityCode !== spec.code ||
          facility.sections.length !== 1 || section.name !== spec.name || section.id !== spec.id ||
          section.website !== spec.website || (spec.destination && !matchesNordicReviewPin(facility, section, spec.destination)) ||
          section.environment !== "indoor" || section.holidays.length ||
          section.closure || section.reservationOnly || section.sources.specialHours || section.nonPublicAccess ||
          spec.posters && !["25 m bassin", "Babybassin", "Multibassin", "Varmtvandsbassin"].every(
            name => section.pools.some(p => p.name === name))) throw Error("Danish swimming destination changed");
      if (spec.extraUrl) {
        const extra = await fetchNordicSource(spec.extraUrl, { fetchImpl });
        if (winterDocument(extra).digest !== edition(source).extraProof) throw Error(spec.extraUrl + " supplementary hours need review");
      }
      for (const poster of spec.posters ?? []) await verifyPoster(html, poster, fetchImpl);
      return ownProof;
    },
    parse(html, source, id, proof) {
      if (!selected(source)) {
        if (spec.replacementUrl) throw Error("The former source is not a pool timetable");
        return legacy.parse(html, source, id, proof);
      }
      const today = copenhagen.format(new Date(source.checkedAt));
      if (source.url !== url || id !== spec.id || proof !== ownProof || today > (spec.last ?? through) ||
          winterDocument(html).digest !== edition(source).proof) throw Error(spec.id + " public winter timetable needs review");
      return draft(source);
    },
    retainRegular(section, next) {
      const source = next.hours[0].source;
      if (!selected(source)) return next;
      const previous = section.sources.hours;
      const old = section.hours.at(-1)?.source;
      const legacyProof = previous?.url === legacy.url && matchesPublished(section, project(previous));
      if (!previous?.checkedAt || !(Date.parse(previous.checkedAt) <= Date.parse(source.checkedAt)) ||
          !old?.checkedAt || !legacyProof && (old.url !== url || previous.url !== url ||
            !matchesPublished(section, appendOrdinary(spec, old, project(old), draft(previous))))) {
        throw Error(spec.id + " has an independent timetable or notice");
      }
      return appendOrdinary(spec, old, project(old), next);
    },
  };
}
