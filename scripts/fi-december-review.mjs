import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import { saunaReviews } from "./fi-reviewed-sauna-hours.mjs";
import { applyFinnishVisitorFacts } from "./fi-visitor-facts.mjs";

// Migrate the December review into existing snapshots. Values stay in the
// reviewed catalogue. A later source or a different destination wins.
const operators = new Set([
  "fi-allas-pool",
  "fi-aulanko-ulkoilumajan-sauna",
  "fi-ikaalisten-kylpyla",
  "fi-imatran-kylpyla",
  "fi-jarvisydamen-jarvikylpyla",
  "fi-kampin-liikuntakeskuksen-uima-allas",
  "fi-keinonkankaan-maauimala",
  "fi-kruunupuiston-kylpyla",
  "fi-kuninkaanlahteen-maauimala",
  "fi-kunnonlahde-uimahalli",
  "fi-kylpyla-sanifani",
  "fi-kylpylahotelli-kunnonpaikka",
  "fi-levi-hotel-spa",
  "fi-lillonkarin-rantasauna-rauma",
  "fi-lylyn-pisara",
  "fi-rajamaen-uimahalli",
  "fi-koivusaaren-maauimala-kouvola",
]);
const contacts = new Set([
  "fi-bomba-spa",
  "fi-holiday-club-caribian-kylpyla",
  "fi-katinkullan-kylpyla",
  "fi-koli-relax-spa",
  "fi-kunnonlahde-uimahalli",
  "fi-kuortaneen-uintikeskus-oy",
  "fi-kylpyla-sanifani",
  "fi-kylpyla-scandic-laajavuori",
  "fi-kylpylahotelli-kunnonpaikka",
  "fi-kylpylahotelli-rauhalahti",
  "fi-levi-hotel-spa",
  "fi-lillonkarin-rantasauna-rauma",
  "fi-lylyn-pisara",
  "fi-scandic-aulangon-kylpyla",
  "fi-ulvilan-uimahalli",
]);
const holidays = new Set([
  "fi-ametistikylpyla",
  "fi-base-eat-heat-kuusamo",
  "fi-hyvinvointikeskus-onnin-uima-allas",
  "fi-saunatemppeli-tampere",
  "fi-kulttuurisauna-helsinki",
  "fi-oriveden-uimahalli",
  "fi-padasjoen-uimahalli-jokihelmi",
  "fi-porvoon-uimahalli",
  "fi-sannan-sauna-helsinki",
  "fi-sotainvalidien-sauna-helsinki",
  "fi-tampereen-maauimala",
  "fi-holiday-club-vierumaen-kylpyla",
  "fi-viikinsaaren-rantasauna-tampere",
  "fi-saunaravintola-flou-tampere",
  "fi-pihlajasaaren-aalto-sauna-helsinki",
  "fi-pihlajasaaren-rantasauna-helsinki",
  "fi-kaunissaaren-niemen-sauna-helsinki",
  "fi-usva-spa-helsinki",
  "fi-rantalan-sauna-lempaala",
  "fi-ruostejarven-sauna-tammela",
  "fi-haikusauna-muurame",
  "fi-metsakylpyla-lahde-tahko",
]);
const oldAddresses = {
  "fi-aulanko-ulkoilumajan-sauna": "Aulanko, Hämeenlinna",
  "fi-koli-relax-spa": "Ylä-Kolintie 39, 83960 Koli",
  "fi-lillonkarin-rantasauna-rauma": "Lillonkarintie 57a, Unaja"
};
const oldSites = {
  "fi-ulvilan-uimahalli": "https://api.lipas.fi/v1/sports-places/506002",
  "fi-kylpylahotelli-rauhalahti": "https://www.rauhalahti.fi/",
  "fi-oriveden-uimahalli": "https://api.lipas.fi/v1/sports-places/505925",
  "fi-pajulahden-uimahalli": "https://pajulahti.com/wp-content/uploads/2025/01/Yleishinnasto_2025_2.pdf#page=4"
};
const kouvola = new Set(["fi-inkeroisten-uimahalli", "fi-kuusankosken-uimahalli", "fi-valkealatalon-uimahalli"]);

export function applyDecemberReview(candidate, seed, checkedAt) {
  if (candidate.market !== "fi" || seed?.market !== "fi" ||
      !(Date.parse(checkedAt) >= Date.parse("2026-12-14T00:00:00Z"))) return false;
  const byId = new Map(seed.facilities.map(f => [f.id, f]));
  const today = new Date(checkedAt).toLocaleDateString("sv-SE", { timeZone: "Europe/Helsinki" });
  let changed = applyFinnishVisitorFacts(candidate, checkedAt);
  for (const f of candidate.facilities) {
    const source = byId.get(f.id);
    if (!source || source.name !== f.name || source.municipalityCode !== f.municipalityCode) continue;
    for (const s of f.sections) {
      const row = source.sections.find(r => r.id === s.id && r.name === s.name && r.environment === s.environment);
      if (!row || (s.website !== row.website && (!oldSites[s.id] || s.website !== oldSites[s.id]))) continue;
      if (operators.has(f.id) && !f.operator && source.operator) {
        f.operator = source.operator;
        changed = true;
      }
      if (oldSites[s.id] && s.website === oldSites[s.id] && row.website?.startsWith("https://") && row.website !== s.website) {
        s.website = row.website;
        changed = true;
      }
      if (oldAddresses[s.id] && (!s.address || s.address === oldAddresses[s.id]) && row.address && row.address !== s.address) {
        s.address = row.address;
        changed = true;
      }
      if (contacts.has(s.id)) for (const key of ["email", "phone"]) {
        const proof = key + "Source";
        if (!row.contact?.[key] || !row.contact[proof]?.startsWith("https://") ||
            row.contact[proof].startsWith("https://api.lipas.fi/") ||
            (s.contact?.[key] && !s.contact[proof]?.startsWith("https://api.lipas.fi/"))) continue;
        s.contact = { ...s.contact, [key]: row.contact[key], [proof]: row.contact[proof] };
        changed = true;
      }
      if (kouvola.has(s.id) && s.admission?.length === 1 && row.admission?.length === 1) {
        const [old] = s.admission, [price] = row.admission;
        if (old.url === price.url && Date.parse(old.checkedAt) < Date.parse(price.checkedAt) &&
            Date.parse(price.checkedAt) <= Date.parse(checkedAt)) {
          s.admission = structuredClone(row.admission);
          changed = true;
        }
      }
      if (!holidays.has(s.id) || today > "2027-01-06") continue;
      // Ametisti's current day-visitor source confirms ordinary daily hours,
      // not a holiday edition. Do not restore the old seed's inferred holiday
      // rows over the exact newly reviewed programme.
      if(s.id==="fi-ametistikylpyla"&&s.sources.hours?.url===row.sources.hours?.url&&
        Date.parse(s.sources.hours.checkedAt)>Date.parse(row.sources.hours?.checkedAt)&&
        Date.parse(s.sources.hours.checkedAt)<=Date.parse(checkedAt)&&
        ["0602eea29cb0dd8ce8e71005be1fb75502634e46347e78a7c65c39465eeb764d",
          "5a1e55fbcf069f81f717983d6a635380527991440c1874fcbf1186c79d7354ba"].includes(finnishPreviousProgramme(s)))continue;
      // Porvoo's exact current spring programme keeps the ticket-desk
      // cutoff separate from unknown prepaid entry. The old seed's
      // Christmas/epiphany desk windows must not become entry gates again.
      if(s.id==="fi-porvoon-uimahalli"&&
        s.sources.hours?.url==="https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/porvoon-uimahalli/"&&
        s.sources.hoursSupplement?.url===s.sources.hours.url+"uimahallin-poikkeavat-aukioloajat/"&&
        s.sources.hours.checkedAt===s.sources.hoursSupplement.checkedAt&&
        Date.parse(s.sources.hours.checkedAt) > (Date.parse(row.sources.hours?.checkedAt)||0)&&
        Date.parse(s.sources.hours.checkedAt)<=Date.parse(checkedAt)&&
        finnishPreviousProgramme(s)==="894df0eaeb5e21b0d95431a909dcec2023d2a5a3844edd263544665e26789e9d")continue;
      // Never restore old entry-only holidays over newer public sessions.
      // In particular, Rantala publishes opening hours without a gate time.
      if (saunaReviews.some(r => r.id === s.id && r.url === s.sources.hours?.url &&
          s.hours.some(h => h.kind === "swim" &&
            (h.facilityOnly || r.sessions.some(session => session.waterOpen && session.label === h.label)) &&
            h.source?.url === s.sources.hours.url &&
            Date.parse(h.source.checkedAt) > (Date.parse(row.sources.hours?.checkedAt) || 0)))) continue;
      for (const e of row.exceptions) {
        if (e.from !== e.to || e.from < "2026-12-24" || e.from < today || e.to > "2027-01-06") continue;
        if (e.intervals?.length && !s.hours.some(h => h.kind === e.kind)) continue;
        const overlaps = s.exceptions.filter(o => o.kind === e.kind && o.from <= e.to && o.to >= e.from);
        // Only a single undifferentiated unknown day can be superseded.
        if (overlaps.length) {
          const [old] = overlaps;
          if (overlaps.length !== 1 || !old.unconfirmed || old.label || old.from !== e.from ||
              old.to !== e.to || e.unconfirmed || old.source) continue;
          s.exceptions.splice(s.exceptions.indexOf(old), 1);
        }
        s.exceptions.push(structuredClone(e));
        changed = true;
      }
    }
  }
  return changed;
}
