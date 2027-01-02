import {isDeepStrictEqual} from "node:util";
import {isAmetistiRegionalProgramme} from "./fi-ametisti-regional-hours132.mjs";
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
      // The exact current spa hours parser verifies the operator's temporary
      // pool-lift outage together with the January smoke-sauna notice. Align
      // only the two older source-owned lift instructions; other visit
      // guidance and the physical adaptation itself keep their own proofs.
      const vierumakiUrl="https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/vierumaki/kylpyla-ja-hoidot/";
      const liftOutage="Allasnostin on tilapäisesti poissa käytöstä teknisen vian vuoksi.";
      if(f.id==="fi-holiday-club-vierumaen-kylpyla"&&f.name==="Holiday Club Vierumäen kylpylä"&&f.municipalityCode==="111"&&
          s.id===f.id&&s.name===f.name&&s.website===vierumakiUrl&&s.address==="Urheiluopistontie 400, 19120 Heinola"&&
          s.environment==="mixed"&&!s.reservationOnly&&s.sources.hours?.url===vierumakiUrl&&
          Date.parse(s.sources.hours.checkedAt)>=Date.parse("2027-01-01T00:00:00Z")&&
          Date.parse(s.sources.hours.checkedAt)<=Date.parse(checkedAt)&&
          s.hours?.some(h=>h.kind==="swim"&&h.label==="Kylpylä"&&h.validFrom==="2026-12-12"&&h.validTo==="2027-01-31"&&
            h.source?.url===vierumakiUrl&&h.source.checkedAt===s.sources.hours.checkedAt&&h.notes?.includes(liftOutage))){
        const access=s.amenities.accessible;
        const oldAccess="Siirrettävä allashissi pyynnöstä vastaanotosta; porealtaat ja saunamaailman kylmäallas eivät ole esteettömiä, avustaja suositeltava.";
        const oldVisit="Esteettömyys vaihtelee: siirrettävä allasnostin tiedusteltavissa vastaanotosta, avustaja maksutta; porealtaat ja saunamaailman kylmäallas eivät ole esteettömiä, tiloissa on tasoja ja portaita.";
        const reported=new Date(s.sources.hours.checkedAt).toLocaleDateString("fi-FI",{timeZone:"Europe/Helsinki"});
        const caution="Ylläpitäjän "+reported+" tarkistetussa käyntitiedossa allasnostin oli tilapäisesti poissa käytöstä teknisen vian vuoksi. Varmista nostimen tämänhetkinen käyttötilanne ennen käyntiä.";
        if(access?.available===true&&access.note===oldAccess&&
            access.source?.url==="https://www.holidayclubresorts.com/en/hotels-resorts/vierumaki/spa-and-treatments/"&&
            access.source.checkedAt==="2026-12-12T23:04:00.000Z"){
          access.note=caution+" Porealtaat ja saunamaailman kylmäallas eivät ole esteettömiä, avustaja suositeltava.";
          changed=true;
        }
        if(s.sources.visit?.url===vierumakiUrl&&s.sources.visit.checkedAt==="2026-12-12T13:55:00.000Z"&&s.visit?.notes?.includes(oldVisit)){
          s.visit.notes=s.visit.notes.map(n=>n===oldVisit?caution+" Esteettömyys vaihtelee: avustaja maksutta; porealtaat ja saunamaailman kylmäallas eivät ole esteettömiä, tiloissa on tasoja ja portaita.":n);
          changed=true;
        }
      }
      // Paimio's exact historical timetable note duplicated prices that
      // changed on 1 January. Verify the separately owned actual §79 price
      // proof, exact schedule identity and original note; remove only the
      // stale duplicate, retain rental days, date gates and all proof dates.
      const paimioUrl="https://www.paimio.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/ulkoliikunta/uimarannat/maauimalan-sauna/";
      const paimioTariffUrl="https://julkaisu.paimio.fi/dynasty10/cgi/DREQUEST.PHP?id=87243A7BX653CX44EBX9D1BX49BB976949E1-8&page=meetingitem";
      const oldPaimioNote="Kertamaksu aikuinen 3 €, eläkeläiset/opiskelijat/työttömät 1,50 €, alle 15-vuotiaat 0 €. Pe–la vain vuokraus.";
      const tariff=s.admission?.[0];
      if(today>="2027-01-01"&&today<="2027-01-31"&&f.id==="fi-maauimalan-sauna-paimio"&&f.name==="Maauimalan sauna"&&f.municipalityCode==="577"&&f.operator===""&&
          s.id===f.id&&s.name===f.name&&s.website===paimioUrl&&(s.address??null)===null&&s.environment==="indoor"&&!s.reservationOnly&&s.pools?.length===0&&
          s.admission?.length===1&&tariff?.url===paimioTariffUrl&&Date.parse(tariff.checkedAt)>=Date.parse("2026-12-31T10:50:28.596Z")&&Date.parse(tariff.checkedAt)<=Date.parse(checkedAt)&&
          tariff.title==="Ankkalammen saunan käyttövuorohinnat 1.1.2027 alkaen"&&
          isDeepStrictEqual(tariff.prices,["Kertamaksu aikuinen 5 €","Kertamaksu eläkeläiset, opiskelijat ja työttömät 2,50 €","Kertamaksu alle 15-vuotiaat 0 €","Kausikortti (6 kk) 40 €","Vuosikortti (kalenterivuosi) 80 €"])&&
          isDeepStrictEqual(tariff.terms,["Hyvinvointilautakunnan hyväksymä hinnasto 3.12.2026 § 79. Tarkista kausi- ja maksuehdot Paimion kaupungilta."])&&
          s.sources.hours?.url===paimioUrl&&Date.parse(s.sources.hours.checkedAt)<=Date.parse(checkedAt)&&s.hours?.length===1){
        const h=s.hours[0];
        if(h.kind==="entry"&&h.label==="Kaupungin avoin saunavuoro"&&h.validFrom==="2026-12-11"&&h.validTo==="2027-01-06"&&
            h.source?.url===paimioUrl&&h.source.checkedAt===s.sources.hours.checkedAt&&
            isDeepStrictEqual(h.week,[[{start:840,end:960}],[{start:960,end:1290}],[{start:540,end:780}],[{start:960,end:1290}],[],[],[{start:540,end:780},{start:960,end:1290}]])&&
            isDeepStrictEqual(h.notes,[oldPaimioNote])){h.notes=["Pe–la vain vuokraus."];changed=true;}
      }
      if (!holidays.has(s.id) || today > "2027-01-06") continue;
      if(isAmetistiRegionalProgramme(s)&&Date.parse(s.sources.hours.checkedAt)<=Date.parse(checkedAt))continue;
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
