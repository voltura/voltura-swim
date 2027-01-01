import { dateIn, parseInterval, weekdayOf } from "./finnish-pool-hours-shared.mjs";
import { winterDocument } from "./nordic-winter-document.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import { isDeepStrictEqual as same } from "node:util";
export { winterDocument };

const day = value => value == null ? null : value === "" ? [] :
  value.split("+").map(part => {
    const [range, note] = part.split("|");
    return { ...parseInterval(range), ...(note && { restricted: true, note }) };
  });
const week = (...values) => values.map(day);
const daily = range => week(...Array(7).fill(range));
const weekdays = (range, sat, sun = sat) => week(...Array(5).fill(range), sat, sun);
const unknown = (...dates) => dates.map(from => ({ from, to: from, unconfirmed: true }));
const change = (from, to, range, kind) => ({ from, to, intervals: day(range), ...(kind && { kind }) });
const newYear = "2027-01-01", eve = "2026-12-31", epiphany = "2027-01-06";
const seasonFrom = "2026-12-30", monthEnd = "2027-01-31";

export function winterPool(spec) {
  const { id, code, name, url, proof, website = url, before = url, through = monthEnd,
    extraUrl, extraProof, booking = false } = spec;
  return {
    id, url, through, ...(extraUrl && { extraUrl }),
    matches(facility, section) {
      return facility.id === id && facility.municipalityCode === code && facility.sections.length === 1 &&
        section.id === id && section.name === name && section.website === website &&
        Boolean(section.reservationOnly) === booking && !section.closure && !section.nonPublicAccess &&
        [before, url].includes(section.sources.hours?.url);
    },
    parse(html, source, key, extraHtml) {
      const today = dateIn(source);
      if (key !== id || source.url !== url || today < seasonFrom || today > through ||
        winterDocument(html).digest !== proof ||
        extraUrl && (!extraHtml || winterDocument(extraHtml).digest !== extraProof)) {
        throw Error(id + " winter opening hours or published notices need review");
      }
      const result = spec.schedule();
      const programme = (kind, label, rows, notes = []) => {
        if (rows.length !== 7) throw Error("Incomplete Finnish weekly timetable");
        return { label, kind, week: rows, validFrom: seasonFrom, validTo: through, notes, source };
      };
      const hours = [programme("swim", result.label, result.swim, result.notes)];
      if (result.entry) hours.push(programme("entry", result.entryLabel ?? "Viimeinen sisäänpääsy", result.entry));
      const exceptions = [...(result.exceptions ?? [])];
      // Unlisted holiday opening is unknown. A normally inactive weekday
      // does not imply a special opening or an observed holiday closure.
      for (const date of result.unknown ?? [eve, newYear, epiphany]) {
        if (result.swim[weekdayOf(date)]?.length && !exceptions.some(rule => rule.from <= date && date <= rule.to)) {
          exceptions.push(...unknown(date));
        }
      }
      return { hours, exceptions, ...(extraUrl && { hoursSupplement: { url: extraUrl, checkedAt: source.checkedAt } }) };
    },
    ownsPrevious(section, replacement, now) {
      const stamp = section.sources.hours.checkedAt;
      if (stamp && !(Date.parse(stamp) <= +new Date(now))) return false;
      if (section.hours.some(group => ![before, url].includes(group.source?.url) ||
        group.validTo > through || !replacement.hours.some(next => next.kind === group.kind))) return false;
      const today = dateIn({ checkedAt: now });
      return section.exceptions.every(rule => rule.to < today ||
        replacement.exceptions.some(next => next.from <= rule.from && next.to >= rule.to &&
          (!next.kind || next.kind === rule.kind) && (!next.label || next.label === rule.label) &&
          (rule.unconfirmed || !next.unconfirmed && !(rule.intervals?.length === 0 && next.intervals?.length !== 0))));
    },
  };
}

export const winterAccessEditions = [
  {
    id: "fi-kakarlammen-talviuintipaikka", code: "636", name: "Kakarlammen talviuintipaikka",
    url: "https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/",
    proof: "2b4efa5d9b9a350fd573545c4eec9f0b111dd3c8e7e2780e5bc29c465120f62e",
    extraUrl: "https://poytyankunta.johku.com/fi_FI/kakarlampi/kakarlammen-saunatupa",
    extraProof: "c5743ee28b321f0df9d6a45c846606afb0995ba95c23082aacf17834467f5393",
    through: "2027-05-31",
    schedule: () => ({
      label: "Avantouinti", swim: week("", "", "", "", "17-20", "", ""),
      unknown: [newYear, "2027-03-26", "2027-04-30"],
      notes: ["Kakarlammen yleisövuoro perjantaisin talvikaudella 1.10.–31.5."],
    }),
  },
  {
    id: "fi-kalikan-talviuintipaikka", code: "636", name: "Kalikan talviuintipaikka",
    url: "https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/",
    proof: "2b4efa5d9b9a350fd573545c4eec9f0b111dd3c8e7e2780e5bc29c465120f62e",
    schedule: () => ({
      label: "Haukimökin saunavuorot ja kylmäuinnit", swim: week("18-21", "", "", "", "", "", ""),
      notes: ["Jos Haukimökissä on varaus, kylmäuinti peruuntuu. Tarkista kunnan ajankohtaiset tiedotteet."],
    }),
  },
  {
    id: "fi-valasrannan-talviuintipaikka", code: "636", name: "Valasrannan talviuintipaikka",
    url: "https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/",
    proof: "2b4efa5d9b9a350fd573545c4eec9f0b111dd3c8e7e2780e5bc29c465120f62e",
    extraUrl: "https://www.valasranta.fi/",
    extraProof: "cac3008e1aecb68b99374fe9b4d9d443518046d28ef2b35a45036a217bcc3a6e",
    through: "2027-04-30",
    schedule: () => ({
      label: "Avantouintisauna", swim: week("", "", "", "", "", "", "14-19"),
      unknown: ["2027-03-28"], notes: ["Sunnuntaisin marraskuun alusta huhtikuun loppuun."],
    }),
  },
  {
    id: "fi-black-sauna-kempele", code: "244", name: "Black Sauna",
    url: "https://blacksauna.fi/puusauna/",
    proof: "49a6e283229b784ca71c789e0360f6edc7a8fe67e53e1b5518b23bd1e77525b9",
    website: "https://blacksauna.fi/puusauna",
    before: "https://blacksauna.fi/puusauna",
    schedule: () => ({
      label: "Yleinen sauna", swim: week("17-23", "17-23", "17-23", "17-23", "17-24", "17-24", "16-21"),
      notes: ["Kylmäallas sisältyy saunalippuun. Poreallas on lisämaksullinen."],
    }),
  },
  {
    id: "fi-rastilan-talviuintipaikka-helsinki", code: "091", name: "Rastilan talviuintipaikka",
    url: "https://helsinginlatu.fi/talviuinti-rastilassa/",
    proof: "7981070da17ed2d0033c3b2378636b932670dc084f9ee596d5b172cccbc15b6a",
    through: "2027-04-30",
    schedule: () => ({
      label: "Kertamaksullinen yleisövuoro (sauna + avanto)",
      swim: week("", "", "", "", "", "", "12.30-16"), entry: week("", "", "", "", "", "", "12.30-14.30"),
      entryLabel: "Kertamaksun lipunmyynti", unknown: ["2027-01-03", "2027-03-28"],
      notes: ["Kaikille avoin sekavuoro, uimapuku pakollinen. Lipunmyynti rantasaunalla päättyy klo 14.30."],
    }),
  },
  {
    id: "fi-hotel-kalevala", code: "290", name: "Hotel Kalevala",
    url: "https://hotellikalevala.fi/en/saunas/",
    proof: "05dea8ec4098b797a9f95a9af669ef4a6a249364ce4b35a0b0936211e3de99ae",
    schedule: () => ({
      label: "Iltasauna", swim: daily("18-20"),
      notes: ["Myös muut kuin hotellivieraat voivat osallistua maksulliseen iltasaunaan."],
    }),
  },
  {
    id: "fi-kakola-spa", code: "853", name: "Kakola Spa",
    url: "https://kakolaspa.fi/info/",
    proof: "e94f12fc2b39134338361e82b80fa360c58f0a8edecee019aa92c7fd81aa9d3b",
    extraUrl: "https://kakolaspa.fi/info/kaytannon-tietoa/",
    extraProof: "78e248ce3832b9e4c91057e08d598daf3f3a3097068ceaddde6a5f04343506b2",
    schedule: () => ({
      label: "Spa",
      swim: week(...Array(5).fill("14-17+17-20.45|K18"), "10-21.45|K18", "10-17+17-18.45|K18"),
      exceptions: [
        change("2026-12-27", eve, "11-17+17-20.45|K18"),
        change(newYear, newYear, "11-17+17-19.45|K18"), change(epiphany, epiphany, "11-17+17-19.45|K18"),
      ],
      notes: ["Allas- ja sauna-aika päättyy 15 min ennen sulkemista. Vierailu 3 h sisältää pukeutumisen.",
        "K18 lauantaisin ja muina päivinä klo 17 alkaen. Lasten on oltava uimataitoisia ja yli 120 cm pitkiä."],
    }),
  },
  {
    id: "fi-liipolanjarven-talviuintipaikka", code: "284", name: "Liipolanjärven talviuintipaikka",
    url: "https://koski.fi/kunnan-uimaranta-ja-sauna/",
    proof: "3f68decf35c158093c5c68df19b2aa9fd388c740121bb21094ac90ec7c940d99",
    through: "2027-05-09",
    schedule: () => ({
      label: "Avantouinti ja sauna", swim: week("", "", "14-20", "", "", "", "14-20"),
      unknown: ["2026-12-30", epiphany, "2027-03-28"],
    }),
  },
  {
    id: "fi-kuopion-saana", code: "297", name: "Kuopion Saana",
    url: "https://www.kuopionsaana.fi/aukioloajat/",
    proof: "7d3bf9aa57711680f6c217060a1f81785fb04d54319b93a3423fbd7808535b88",
    extraUrl: "https://www.kuopionsaana.fi/sauna-kylpyla/",
    extraProof: "ce81cf5c9ec37999d178271a37b30495fb7142efbc837cebb9d61130d72213ea",
    website: "https://www.kuopionsaana.fi/sauna-kylpyla/",
    before: "https://kuopionsaana.fi/yhteys/aukioloajat/",
    schedule: () => ({
      label: "Sauna & kylpylä",
      swim: week(...Array(4).fill("11-18+18-21|K18"), "11-18+18-22|K18", "11-18+18-22|K18", "12-18"),
      exceptions: [change(eve, eve, "11-18+18-22|K18"), change(newYear, newYear, "12-18"), change(epiphany, epiphany, "12-18")],
      notes: ["Savusauna lämpenee klo 13 alkaen. K18 päivittäin klo 18 alkaen. 0–12-vuotiaat tarvitsevat täysi-ikäisen valvojan."],
    }),
  },
  {
    id: "fi-herralan-kylasauna", code: "145", name: "Herralan kyläsauna",
    url: "https://kylmarinki.weebly.com/",
    proof: "98d010ccec8e89a46b1024e921b6e236b4f3de016849f28b76883eacbfa0c441",
    schedule: () => ({
      label: "Sauna ja avantouinti", swim: week("", "17-21", "", "17-21", "", "", "17-21"),
      entry: week("", "17-20.30", "", "17-20.30", "", "", "17-20.30"),
      notes: ["Talvikausi loka–huhtikuussa. Saavu viimeistään klo 20.30."],
    }),
  },
  {
    id: "fi-laitakarin-merihelmi-eurajoki", code: "051", name: "Laitakarin Merihelmi",
    url: "https://laitakarinmerihelmi.fi/",
    proof: "a9e69e7527fe9e971670e762d733fce9530a54bd635cd7803f0d8328db06411a",
    booking: true,
    schedule: () => ({
      label: "Yleinen saunavuoro (varattava ennakkoon)", swim: week("", "", "15-21", "", "", "", "13-21"),
      unknown: ["2026-12-30", "2027-01-03", epiphany], notes: ["Varaa saunavuoro aina etukäteen."],
    }),
  },
  {
    id: "fi-peurungan-kylpyla", code: "410", name: "Peurungan kylpylä",
    url: "https://peurunka.fi/kylpyla/",
    proof: "4e3377c89107c1d7f1a03158b60d59b18d178efb612de81131ee4aee043b6ae1",
    schedule: () => ({
      label: "Kylpylä", swim: daily("8-21"), notes: ["Uintiaika on kolme tuntia."],
    }),
  },
  {
    id: "fi-kumpulan-talviuintipaikka", code: "601", name: "Kumpulan rantasauna ja talviuintipaikka",
    url: "https://pihtipudas.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/avantouinti/",
    proof: "41d6408549aed7fe9997b2d9bfd80b03826a03f0d9ffe9a99e211e12c6a41fec",
    schedule: () => ({
      label: "Saunavuorot", swim: week("", "", "16-20", "", "15-21", "", "14-19"),
      notes: ["Talvikauden saunavuorot 1.11.–30.4. Tarkista vuoron varaaminen järjestäjältä."],
    }),
  },
  {
    id: "fi-taivalkosken-uimahalli", code: "832", name: "Taivalkosken uimahalli",
    url: "https://tieraresort.fi/uimahalli/",
    proof: "a24d5711e8ab51eafb7a823944ed6b76e497769d1ccf13137cac57f20a7afb47",
    schedule: () => ({
      label: "Uima-allas ja sauna", swim: week("17-19", "", "17-19", "", "17-19", "", ""),
      notes: ["Uima-allas ja sauna ovat avoinna myös muille kuin hotellivieraille."],
    }),
  },
  {
    id: "fi-veneskosken-avantosauna", code: "743", name: "Veneskosken avantosauna",
    url: "https://veneskoski.fi/avantosauna/",
    proof: "8050cd6a949218f9e4061ed438efd7f7ceb208868fcb1ebeb1b80ec5510488a7",
    schedule: () => ({
      label: "Avantosauna", swim: week("", "", "18-20", "", "", "16-19", ""),
      notes: ["Loka–huhtikuussa. Saunaan mahtuu enintään 12 henkilöä. Ei peseytymismahdollisuutta."],
    }),
  },
  {
    id: "fi-jarvisydamen-jarvikylpyla", code: "681", name: "Järvisydämen Järvikylpylä",
    url: "https://www.jarvisydan.com/jarvikylpyla-day-spa/",
    proof: "9b0d52139d11dabbdec757b4099a524dd8bac6eb9ddb3c0b5135c210ae3d2b4d",
    schedule: () => ({
      label: "Järvikylpylä", swim: daily("10-18+18-20|Yli 18-vuotiaille"),
      notes: ["Klo 18 jälkeen vain yli 18-vuotiaille. Romanttinen iltakylpylä on erillinen ennakkoon varattava palvelu."],
    }),
  },
  {
    id: "fi-mustajarven-rantasauna", code: "400", name: "Mustajärven rantasauna",
    url: "https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/uimarannat/",
    proof: "1c13ede3f005000d55dae13d2a07ad91d43c091fb2a700629f6b2cd31ffc3a3e",
    through: "2027-05-31",
    schedule: () => ({
      label: "Sauna ja talviuinti", swim: week("", "", "", "", "", "15.30-18", ""),
      unknown: ["2027-03-27", "2027-05-01"], notes: ["Lauantain yleisövuoro. Muina aikoina sauna varataan erikseen."],
    }),
  },
  {
    id: "fi-ouluntullin-avantosaunat", code: "244", name: "Ouluntullin Avantosaunat",
    url: "https://www.montunsaunacafe.fi/",
    proof: "477fbe0463ba5568162ff5cbc083068276dba869e3f871566ae01540c89488f4",
    schedule: () => ({
      label: "Yleisösauna", swim: daily("0-1+7-24"),
      notes: ["Yleisösauna avoinna päivittäin klo 7–1. Saunalippu on voimassa kaksi tuntia."],
    }),
  },
  {
    id: "fi-saariselan-sauna", code: "148", name: "Saariselän Sauna",
    url: "https://www.saariselkavillas.fi/saariselansauna/",
    proof: "60cd52b4b8606ec4d9d946cba4bf4f78539273996f8d358cacad785a29d6ff14",
    through: "2027-03-31",
    schedule: () => ({
      label: "Yleinen saunavuoro", swim: week("", "", "12-22", "", "12-22", "", "12-22"),
      notes: ["Vuorot alkavat kahden tunnin välein klo 12–20. Viimeinen vuoro päättyy klo 22."],
    }),
  },
  {
    id: "fi-kimmel-spa-joensuu", code: "167", name: "Kimmel Spa",
    url: "https://www.sokoshotels.fi/hotellit/joensuu/original-sokos-hotel-kimmel/kylpyla",
    proof: "62cf173ca36ad076d24f25947a5c7cd765b208a11d3fcba50226bd31fd93a47d",
    schedule: () => ({
      label: "Kylpylä",
      swim: week(...Array(4).fill("11-21"), "11-18+18-23|K18", "10-18+18-23|K18", "10-21"),
      notes: ["K18 perjantaisin ja lauantaisin klo 18 alkaen."],
    }),
  },
  {
    id: "fi-bomba-spa", code: "541", name: "Bomba Spa",
    url: "https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/kylpyla",
    proof: "8f7d5d18ab7b713bc2ff7536f815e912e42d526a8d48ba81aa0666d2e4ce08a8",
    schedule: () => ({
      label: "Kylpylä", swim: week("10-20", "7-9.30+10-20", "10-20", "10-20", "10-20+20-22|K18",
        "7-8.30+9-20+20-22|K18", "9-20"),
      exceptions: [change("2026-12-25", "2027-01-02", "9-20+20-22|K18"), change("2027-01-05", "2027-01-05", "10-20")],
      notes: ["Aamu-uinti tiistaisin ja lauantaisin 6.1. alkaen. Käytössä iso allas ja yksi sauna.",
        "K18 klo 20–22 perjantaisin ja lauantaisin sekä 25.12.–2.1. joka ilta."],
    }),
  },
  {
    id: "fi-saaronniemen-talviuinti-turku", code: "853", name: "Saaronniemen talviuinti",
    url: "https://www.suomi.fi/palvelut/palvelupiste/saaronniemen-talviuinti-turun-kaupunki/fa32f333-eaa5-4e13-84be-4efedc42605c",
    proof: "ec9a1244270050c6a7af27032dad4703a3f419a5894e516b85a6b8b656da6abb",
    through: "2027-04-30",
    schedule: () => ({
      label: "Talviuinti ja saunat", swim: weekdays("15-20", "12-17"), unknown: [],
    }),
  },
  {
    id: "fi-vaasan-sisasataman-avantouintipaikka", code: "905", name: "Sisäsataman avantouintipaikka",
    url: "https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/",
    proof: "26135e41aa02246bbba311bdd2bcb8e391d24b59b675880099db50d11106e39d",
    schedule: () => ({
      label: "Talviuinti", swim: daily("6-21"), unknown: [],
      notes: ["Kaikille avoin ja maksuton talviuintikaudella."],
    }),
  },
];

// A private reservation announced in the current English operator article
// changes one Wednesday, not the weekly programme or the general age limits.
// Keep the separately verified FAQ (15-minute exit rule) as hoursSupplement.
const kakolaExceptionUrl = "https://kakolaspa.fi/en/special-opening-hours/";
const kakolaExceptionProof = "6e2f99862c0da34888ef8e6b44e27ad0f27d26f534704c6a5f43d8eedcc88248";
const kakolaReviewedAt = "2027-01-01T02:31:31.192Z";
const kakolaPrivateDate = "2027-01-13";
const kakolaException = { from: kakolaPrivateDate, to: kakolaPrivateDate, intervals: [{ start: 840, end: 945 }] };
const kakolaEventNote = "13.1.2027 spa avoinna yleisölle klo 14–16; allas- ja sauna-aika päättyy klo 15.45. Yksityistilaisuus klo 16 alkaen.";
const kakolaEventLink = { title: "13.1. yksityistilaisuus", url: kakolaExceptionUrl };
export function kakolaEventPool(spec, proof = kakolaExceptionProof) {
  const ordinary = winterPool(spec);
  const eventActive = source => Date.parse(source.checkedAt) >= Date.parse(kakolaReviewedAt) &&
    dateIn(source) <= kakolaPrivateDate;
  return { ...ordinary,
    matches(facility, section) {
      return ordinary.matches(facility, section) && section.address === "Graniittilinnankatu 2 F, 20100 Turku" &&
        section.environment === "indoor" && !section.holidays?.length && !section.sources?.specialHours &&
        (!section.sources?.hoursExceptions || section.sources.hoursExceptions.url === kakolaExceptionUrl);
    },
    async readPages({ fetchImpl, canStartSource, source, priorPage }) {
      const read = async url => {
        const previous = await priorPage?.(url);
        if (typeof previous === "string") return previous;
        if (!canStartSource()) throw Error("Kakola supplementary hours review deferred");
        return fetchNordicSource(url, { fetchImpl });
      };
      return [await read(spec.url), { conditions: await read(spec.extraUrl),
        ...(eventActive(source) && { event: await read(kakolaExceptionUrl) }) }];
    },
    parse(html, source, id, extra) {
      const result = ordinary.parse(html, source, id, extra?.conditions);
      if (!eventActive(source)) return result;
      const event = nordicPageFingerprint(extra?.event, kakolaExceptionUrl);
      if (event.digest !== proof || event.title !== "Special opening hours - Kakola Spa" ||
        !event.text.includes("January 13, 2027, 14:00–16:00; private event in the Spa from 16:00 onwards.")) {
        throw Error("Kakola private event needs review");
      }
      result.exceptions.push(structuredClone(kakolaException));
      result.hours[0].notes.push(kakolaEventNote);
      result.eventSource = { url: kakolaExceptionUrl, checkedAt: source.checkedAt };
      return result;
    },
    ownsPrevious(section, replacement, now) {
      if (!ordinary.ownsPrevious(section, replacement, now)) return false;
      const previous = section.sources?.hoursExceptions;
      if (previous && (previous.url !== kakolaExceptionUrl || Date.parse(previous.checkedAt) < Date.parse(kakolaReviewedAt) ||
          !(Date.parse(previous.checkedAt) <= Date.parse(now)))) return false;
      if (!replacement.eventSource) return true;
      if (section.exceptions.some(e => e.to >= kakolaPrivateDate && e.from <= kakolaPrivateDate &&
          !(same(e,kakolaException) && previous || e.unconfirmed && e.from === kakolaPrivateDate && e.to === kakolaPrivateDate))) return false;
      return true;
    },
    applyDetails(_facility, section, result) {
      if (result.eventSource) {
        section.sources.hoursExceptions = result.eventSource;
        if (section.visit && Array.isArray(section.visit.links) &&
            !section.visit.links.some(l => l.url === kakolaExceptionUrl)) section.visit.links.push({...kakolaEventLink});
      } else if (section.sources?.hoursExceptions?.url === kakolaExceptionUrl &&
          result.hours[0].validFrom <= kakolaPrivateDate && dateIn(result.hours[0].source) > kakolaPrivateDate) {
        // The ended event no longer describes current opening. Retire only
        // this exact old supplemental citation, never another venue notice.
        delete section.sources.hoursExceptions;
        if (Array.isArray(section.visit?.links)) section.visit.links = section.visit.links.filter(l => !same(l,kakolaEventLink));
      }
    },
  };
}

export const winterAccessPools = winterAccessEditions.map(spec => spec.id === "fi-kakola-spa" ? kakolaEventPool(spec) : winterPool(spec));
