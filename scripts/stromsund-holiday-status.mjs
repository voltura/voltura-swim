import { lines } from "./swedish-timetable.mjs";

const url = "https://www.stromsund.se/bad";
const yearEnd = "2027-01-03", epiphany = "2027-01-06";
const repairEnd = "2027-05-30";
const municipality = "Alla simhallar är helt stängda 22 december–3 januari och den 6 januari.";
const repair = "Simhallen är stängd för allt bad från 21 december på grund av reparationer.";
const clubsOnly = "Föreningsbadet återupptas 4 januari. Det finns inget bekräftat datum för allmänbadets återöppning.";
const hammerdal = "Föreningsbad från 4 januari. Allmänbadet öppnar 11 januari.";
const hoting = "Allmänbadet är stängt vecka 2, 11–17 januari.";

const sharedProof = "ALLA simhallar är helt stängda mellan 22 december och 3 januari samt 6 januari. Respektera detta!";
const records = {
  "stromsunds-simhall": {
    until: repairEnd,
    marker: /^Simhallen i Strömsund är stängd för allt bad från och med måndag 21 december/iu,
    proof: "Simhallen i Strömsund är stängd för allt bad från och med måndag 21 december på grund av reparationer. Öppnar för föreningsbad igen 4 januari.",
    owned: [repair, clubsOnly],
  },
  "hammerdals-simhall": {
    until: "2027-01-11",
    marker: /^Allmänna badet i Hammerdal öppnar igen 11 januari/iu,
    proof: "Allmänna badet i Hammerdal öppnar igen 11 januari 2027. Okej för föreningsbad från och med 4 januari.",
    owned: [hammerdal],
  },
  "hotings-simhall": {
    until: "2027-01-17",
    marker: /^Allmänna badet i Hoting är stängt vecka 2[.]/iu,
    proof: "Allmänna badet i Hoting är stängt vecka 2.",
    owned: [hoting],
  },
};

export function stromsundHolidayStatus($, current, venue, source, today, prior, hours) {
  const local = records[venue.id];
  const localActive = local && today <= local.until;
  const sharedActive = today <= epiphany;
  if (!sharedActive && !localActive) return { exceptions: [], notices: [] };
  const rows = lines($, current.find("li"));
  const retained = label => prior?.notices?.some(row => row.url === url && row.to >= today && row.text === label);
  const localSignal = localActive && (rows.some(row => local.marker.test(row)) || local.owned.some(retained));
  const sharedSignal = sharedActive && (rows.some(row => /^ALLA simhallar är helt stängda mellan 22 december/iu.test(row)) || retained(municipality));
  if (!localSignal && !sharedSignal) return { exceptions: [], notices: [] };
  const canonical = $("link[rel=canonical]").attr("href");
  const stamp = $("main time[datetime]").toArray().map(node => $(node).attr("datetime"))
    .find(text => text?.startsWith("2026-12-15T"));
  if (source.url !== url || current.length !== 1 || !canonical || new URL(canonical, url).href !== "https://www.stromsund.se/968.html" || !stamp) {
    throw new Error("Missing reviewed Strömsund municipal holiday edition");
  }
  const exact = text => rows.filter(row => row === text).length === 1;
  if (sharedSignal && !exact(sharedProof) || localSignal && !exact(local.proof)) {
    throw new Error("Missing or incomplete verified Strömsund holiday notice");
  }
  const exceptions = [], notices = [];
  const notice = (from, to, text) => {
    if (to >= today) notices.push({ from, to, url, text });
  };
  const closed = (from, to) => {
    if (to >= today) exceptions.push({ from, to, kind: "swim", intervals: [] });
  };
  const unknown = (from, to) => {
    if (to >= today) exceptions.push({ from, to, kind: "swim", label: "Allmänbad", unconfirmed: true });
  };
  if (sharedSignal) {
    closed("2026-12-22", yearEnd);
    notice("2026-12-22", yearEnd, municipality);
    closed(epiphany, epiphany);
    notice(epiphany, epiphany, municipality);
  }
  if (localSignal && venue.id === "stromsunds-simhall") {
    if (!hours.some(group => group.validFrom === "2027-01-04" && group.validTo === repairEnd)) {
      throw new Error("Missing Strömsund public timetable boundary during repair notice");
    }
    closed("2026-12-21", yearEnd);
    notice("2026-12-21", yearEnd, repair);
    closed("2027-01-04", "2027-01-04");
    unknown("2027-01-05", "2027-01-05");
    // The published ordinary term is not a dated public return.
    // Keep the separately confirmed municipal January 6 closure.
    unknown("2027-01-07", repairEnd);
    notice("2027-01-04", repairEnd, clubsOnly);
  } else if (localSignal && venue.id === "hammerdals-simhall") {
    if (!hours.some(group => group.validFrom === "2027-01-11")) throw new Error("Missing Hammerdal public return timetable");
    closed("2027-01-04", "2027-01-10");
    notice("2027-01-04", "2027-01-11", hammerdal);
  } else if (localSignal && venue.id === "hotings-simhall") {
    closed("2027-01-11", "2027-01-17");
    notice("2027-01-11", "2027-01-17", hoting);
  }
  return { exceptions, notices, shared: sharedSignal };
}
