const base = "https://idraet.gladsaxe.dk/idraetsanlaeg/";
const outdoor = "https://idraet.gladsaxe.dk/aktiviteter/friluftsbadet";
const checkedAt = "2026-12-11T09:29:00.000Z";
const source = url => ({ url, checkedAt });
const lift = "https://gladsaxe.dk/borger/fritid-og-oplevelser/lokaler-og-pladser/lokaler-i-bagsvaerd-svoemmehal";
const common = "Børn under 7 år skal ledsages af en betalende person over 16 år i badetøj. Blebørn skal bruge både badeble og tætsluttende babybadebukser.";
const price = "Dagsbillet for voksne fra 16 år: 52 kr. Der er ikke et særskilt armbåndsgebyr for dagsbilletter. Med ledsagerkort kan en ledsager komme gratis med, mens den besøgende betaler egen entré (kontrolleret 11. december 2026).";

const venues = [
  {
    slug: "gladsaxe-svoemmehal", name: "Gladsaxe Svømmehal", address: "Vandtårnsvej 55, 2860 Søborg",
    point: [55.735314, 12.4980748], directory: "https://svomning.dk/haller/", hasOutdoor: true,
    amenities: ["sauna", "classes"],
    notes: [
      "Ét fysisk 50-meterbassin på 26,5–27 °C er normalt delt til 25-meterbaner. Den lave ende har hævebund på 0,90–1,80 m; den dybe ende er 1,80–4,20 m. De almindelige åbningstider garanterer ikke en bestemt banelængde.",
      "To bassiner på 33 °C: et på 3 × 8 m med massagedyser, 1,40 m dybt, og et soppebassin på 2,5 × 5 m, 0–0,50 m dybt. Det store varmvandsbassin er især til familier med børn på 0–4 år, brugere med handicap og ældre.",
      "I dame- og herreomklædningen findes sauna og infrarøde kabiner. Hallen tilbyder vandgymnastik, vandaerobic og Waterfit. Der er springvipper på 1 og 3 m; 3-meter-vippen har begrænsede tider.",
    ],
  },
  {
    slug: "bagsvaerd-svoemmehal", name: "Bagsværd Svømmehal", address: "Værebrovej 158, 2880 Bagsværd",
    point: [55.7575065, 12.4323392], amenities: ["sauna", "cafe", "accessible"],
    notes: [
      "25-meterbassinet er 28 °C og 1,20–1,40 m dybt. En del er afsat til motionssvømning; antallet af ledige baner er ikke bekræftet. Et andet bassin på 28 °C har rutsjebane, modstrøm, udspring og klatrevæg (1,20 m ved rutsjebanen og 3,20 m ved udspringet).",
      "Strandbredden er et soppebassin på 33 °C, 0–0,40 m dybt. Det separate varmvandsbassin er 33 °C og 1,40 m dybt med direkte adgang fra familieomklædningen. Varmtvandsbassinet er især til familier med børn på 0–4 år, brugere med handicap og ældre.",
      "Der er separat familie- og handicapomklædning. Kommunen oplyser, at der findes en stolslift til nedsænkning i et bassin; den oplyser ikke hvilket bassin eller hvem der betjener liften. Spørg svømmehallen inden besøget, hvis du har brug for liften.",
      "Sauna i omklædningsrummene og infrarød kabine i svømmehallen er inkluderet i entréen. Der er café i foyeren. Svømmeundervisning hos klub eller svømmeskole er et særskilt tilbud.",
    ],
  },
];

const urlFor = (slug, child) => `${base}${slug}/${child}`;
function matches(facility, section, v, hours) {
  const other = facility.sections[1];
  return facility.name === v.name && facility.municipality === "Gladsaxe" && facility.municipalityCode === "159" &&
    facility.operator === "Gladsaxe Idrætsanlæg" && facility.directory === (v.directory ?? hours) &&
    !facility.hotel && !facility.upcoming && facility.sections.length === (v.hasOutdoor ? 2 : 1) &&
    (!v.hasOutdoor || other?.id === "dk-gladsaxe-friluftsbad" && other.website === outdoor && other.environment === "outdoor") &&
    section.id === facility.id && section.name === v.name && section.website === hours && section.address === v.address &&
    section.environment === "indoor" && section.location?.length === 2 &&
    v.point.every((coordinate, i) => section.location[i] === coordinate) && section.pools?.length === 0 &&
    !section.reservationOnly && !section.memberSwimming && !section.statusRequired && !section.outdoorStatusRequired && !section.closure;
}

export function applyGladsaxeVisitorFacts(catalogue, now) {
  if (catalogue.market !== "dk" || !(Date.parse(checkedAt) <= Date.parse(now))) return false;
  let changed = false;
  for (const v of venues) {
    const matching = catalogue.facilities.filter(facility => facility.id === `dk-${v.slug}`);
    if (matching.length !== 1) continue;
    const [facility] = matching, [section] = facility.sections;
    const hours = urlFor(v.slug, `aabningstider-for-${v.slug}`);
    if (!section || !matches(facility, section, v, hours)) continue;
    const welcome = urlFor(v.slug, `velkommen-til-${v.slug}`);
    for (const key of v.amenities) {
      const previous = section.amenities[key];
      if (previous?.source || previous?.available === true || previous?.available === false) continue;
      section.amenities[key] = { available: true, source: source(welcome) };
      changed = true;
    }
    if (section.sources.visit && !(Date.parse(section.sources.visit.checkedAt) < Date.parse(checkedAt))) continue;
    const newLinks = [
      { title: "Svømmehallens bassiner og billeder", url: welcome },
      { title: "Varmtvandsbassin og adgang", url: urlFor(v.slug, "varmvandsbassin") },
      { title: "Dagsbillet og ledsagerkort", url: urlFor(v.slug, `priser-for-${v.slug}`) },
      { title: "Regler for børn og badetøj", url: urlFor(v.slug, "husorden") },
      ...(!v.hasOutdoor ? [{ title: "Kommunens oplysninger om stolslift", url: lift }] : []),
    ];
    const notes = [...new Set([...(section.visit?.notes ?? []), ...v.notes, common, ...(!section.admission?.length ? [price] : [])])];
    const links = [...new Map([...newLinks, ...(section.visit?.links ?? [])].map(link => [link.url, link])).values()];
    section.visit = { notes, links };
    section.sources.visit = source(welcome);
    changed = true;
  }
  return changed;
}
