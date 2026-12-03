import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { applyAccessibilityGuide, sitevisionAccessibility } from "../scripts/municipal-accessibility.mjs";
import { importRegistered } from "../scripts/registered.mjs";
import venues from "../data/registered-venues.json" with { type: "json" };

test("Jönköping Pluspolare applies only to a named venue in the official pool list", async () => {
  const venue = venues.find(item => item.id === "kumlabybadet");
  const url = "https://www.jonkoping.se/fritid-kultur--natur/motesplatser-och-fritidsgardar/traffpunkter-och-fritidsaktiviteter-for-dig-med-funktionsnedsattning/pluspolare-ta-med-nagon-som-stod";
  const date = "2026-12-03", stamp = date + "T19:00:00Z";
  const terms = 'Med pluspolarkortet får du ta med dig en "Pluspolare" som extra stöd och hjälp. Om arrangemanget eller aktiviteten är avgiftsbelagt, följer pluspolaren med utan kostnad medan du själv betalar ordinarie pris.';
  const table = (caption, name) => '<table><caption>' + caption + '</caption><tbody><tr><td><a href="/bad">'
    + name + "<span>Länk till annan webbplats.</span></a></td></tr></tbody></table>";
  const refresh = async (rows, previous) => {
    const facilities = await importRegistered(async source => {
      if (source !== url) return "<main><p>Badet är stängt för säsongen 2026.</p></main>";
      if (rows === undefined) throw new Error("Source unavailable");
      return "<main><h1>Pluspolare</h1><p>" + terms + "</p>" + rows + "</main>";
    }, async (label, run) => {
      if (![venue.name, venue.url, url].includes(label)) return;
      try { return await run(); } catch { return undefined; }
    }, previous, stamp, date);
    return { facilities };
  };
  const section = ({ facilities }) => facilities.find(facility => facility.id === venue.id).sections[0];
  const note = "Med Pluspolarkortet går en stödperson in gratis. Kortinnehavaren betalar ordinarie entré.";
  const confirmed = await refresh(table("Badanläggningar", venue.pluspolareName));
  assert.ok(section(confirmed).visit.notes.includes(note));
  assert.ok(section(confirmed).visit.links.some(link => link.url === url + "#h-Hargallerdittpluspolarkort"));
  assert.equal(section(confirmed).amenities.accessible, undefined);
  assert.deepEqual(section(await refresh(undefined, confirmed)).visit, section(confirmed).visit);
  const changed = await refresh(table("Badanläggningar", "Annat bad") + table("Organisationer", venue.pluspolareName), confirmed);
  assert.ok(!section(changed).visit?.notes.includes(note));
});

test("Parkbadet Kronan refreshes its own admission requirement from the shared Karlstad pool guide", async () => {
  const venue = venues.find(item => item.id === "parkbadet-kronan");
  const date = "2026-12-03", stamp = date + "T19:00:00Z";
  const rule = "<p>För att bada på Parkbadet Kronan utan vuxens sällskap ska du vara minst 10 år och simkunnig. Simkunnighet är 200 meter varav 50 meter på rygg.</p>";
  const note = "För att bada utan vuxen ska du ha fyllt 10 år och kunna simma 200 meter, varav 50 meter på rygg.";
  const refresh = async (indoor, outdoor, previous) => {
    const body = "<main><h2>Vålbergs simhall</h2>" + indoor + "<h2>Parkbadet Kronan</h2>" +
      "<p>Parkbadet Kronan på Kronoparken är öppet under juni-augusti.</p>" + outdoor + "</main>";
    const facilities = await importRegistered(async () => body, (label, run) => {
      if ([venue.name, venue.url].includes(label)) return run();
    }, previous, stamp, date);
    return { facilities };
  };
  const section = ({ facilities }) => facilities.find(facility => facility.id === venue.id).sections[0];
  const confirmed = await refresh("", rule);
  assert.ok(section(confirmed).visit.notes.includes(note));
  assert.equal(section(confirmed).amenities.accessible, undefined);
  const moved = await refresh(rule, "", confirmed);
  assert.ok(!section(moved).visit?.notes.includes(note));
});

test("municipal access pages distinguish actual adaptations, mixed entrance access and a withdrawn lift", () => {
  const source = "https://example.se/pontusbadet";
  const page = body => load("<title>Pontusbadet - Luleå kommun</title><main>" + body + "</main>");
  const heading = "<h3>Tillgänglighet på Pontusbadet</h3>";
  const barrier = "<p>Ramp finns vid entré Bastugatan. Ramp saknas vid entré Skomakargatan.</p>";
  const lift = "<p>Lift vid bassäng.</p>";
  const active = sitevisionAccessibility(page(heading + barrier + lift), "Pontusbadet");
  assert.match(active.description, /Ramp saknas vid entré Skomakargatan.*Lift vid bassäng\./u);
  const old = { amenities: {} };
  applyAccessibilityGuide(old, undefined, source, "2026-12-03T11:00:00Z", active);
  const other = sitevisionAccessibility(page(heading + lift), "Gammelstads badhus");
  assert.equal(other, undefined);
  const failed = { amenities: {} };
  applyAccessibilityGuide(failed, old, source, "2026-12-03T12:00:00Z", other);
  assert.deepEqual(failed, old);
  const withdrawn = sitevisionAccessibility(page(heading + barrier + "<p>Lift vid bassäng saknas.</p><h3>Annat bad</h3>" + lift), "Pontusbadet");
  applyAccessibilityGuide(failed, old, source, "2026-12-03T13:00:00Z", withdrawn);
  assert.deepEqual(failed.amenities, {});
  assert.deepEqual(failed.visit, { notes: [], links: [] });
});

test("Fagerstahallen keeps indoor and seasonal outdoor lift details in their own sections", async () => {
  const indoor = venues.find(venue => venue.id === "fagerstahallen");
  const outdoor = venues.find(venue => venue.id === "fagerstahallen-utebad");
  const source = indoor.amenitiesPage.url;
  const stamp = "2026-12-03T19:00:00Z";
  const indoorDescription = "I simhallen finns en bassänglyft som kan användas för att lätt kunna ta sig ner i bassängen. Vi har även en separat lyft för bubbelpoolen.";
  const outdoorDescription = "När vi har öppet utomhus finns även en lyft i anslutning till stora bassängen.";
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const rows = weekdays.map(day => "<tr><td>" + day + "</td><td>12.00–16.00</td></tr>").join("");
  const pages = new Map([
    [indoor.hoursUrl, "<main><table><tr><th>Dag</th><th>Simhallen</th></tr>" + rows + "</table></main>"],
    [outdoor.url, "<main><h2>Utomhusbadet</h2><p>" + outdoor.requiredText + ".</p></main>"],
    [source, "<main><h2>Bassänglyft</h2><p>" + indoorDescription + " " + outdoorDescription + "</p></main>"],
  ]);
  const facilities = await importRegistered(async url => pages.get(url) ?? "", (label, run) => {
    if (label === indoor.name || label === outdoor.name || pages.has(label)) return run();
  }, undefined, stamp, "2026-12-03");
  const sections = facilities.flatMap(facility => facility.sections);
  for (const [venue, description] of [[indoor, indoorDescription], [outdoor, outdoorDescription]]) {
    const section = sections.find(item => item.id === venue.id);
    assert.deepEqual(section?.amenities.accessible, { available: true, source: { url: source, checkedAt: stamp } });
    assert.deepEqual(section.visit.notes.filter(note => note.startsWith("Tillgänglighet – ")), ["Tillgänglighet – " + description]);
  }
});

test("Malmö accessibility uses visible features for the public pool section", async () => {
  const indoor = venues.find(venue => venue.id === "hylliebadet");
  const outdoor = venues.find(venue => venue.id === "rosengardsbadet");
  const indoorSource = indoor.amenitiesPages.find(page => page.accessibilityGuide).url;
  const outdoorSource = outdoor.amenitiesPage.url;
  const stamp = "2026-12-03T19:00:00Z";
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => "<p>" + day + " 09.00–17.00</p>").join("");
  const hours = "<main><h2>Ordinarie öppettider</h2>" + rows + "<h2>Avvikande öppettider</h2>"
    + "<p>60 minuter innan stängning: insläpp</p>\n<p>30 minuter innan stängning: bassänger</p></main>";
  const loanEquipment = "Du kan bland annat låna badrullstolar, badliftar och flythjälpmedel.";
  const indoorGuide = (visibleEquipment) => `<div>
    <div class="af-ng__main"><main><h1>Tillgänglighet på Hylliebadet</h1></main></div>
    <p>Om du har Malmönyckeln kan du ta med dig en stödperson som inte behöver betala entré.</p>
    <p>Bassängen Vågen är särskilt anpassad. Här finns en lyftplatta för ned- och uppgång i vattnet, och djupet i bassängen går att anpassa.</p>
    ${visibleEquipment}<script>const cachedDescription = "${loanEquipment}";</script></div>`;
  const outdoorGuide = (outdoorLift) => `<main><h1>Tillgänglighet på Rosengårdsbadet</h1>
    <p>Badrullstolar finns tillgängliga att använda på utomhusbadet samt vid inomhusbassängen.
    En elektrisk lift för upp- och nedgång i bassängen finns vid inomhusbassängen.
    ${outdoorLift} Kontakta personalen så hjälper de dig.</p>
    <h2>Omklädningsrum inomhus</h2><p>Det finns en duschbrits.</p></main>`;
  const pages = new Map([
    [indoor.hoursUrl, hours],
    [outdoor.hoursUrl, "<main><p>Badet håller öppet för allmänheten 1 juni–31 augusti.</p></main>"],
    [indoorSource, indoorGuide("<p>" + loanEquipment + "</p>")],
    [outdoorSource, outdoorGuide("Liften går även att använda utomhus.")],
  ]);
  const importSections = async previous => {
    const facilities = await importRegistered(async url => pages.get(url) ?? "", (label, run) => {
      if (label === indoor.name || label === outdoor.name || pages.has(label)) return run();
    }, previous, stamp, "2026-12-03");
    return { facilities };
  };
  const confirmed = await importSections();
  const section = (catalogue, id) => catalogue.facilities.find(facility => facility.id === id).sections[0];
  assert.deepEqual(section(confirmed, indoor.id).amenities.accessible, {
    available: true, source: { url: indoorSource, checkedAt: stamp },
  });
  assert.deepEqual(section(confirmed, outdoor.id).visit.notes, [
    "Tillgänglighet – Badrullstolar finns på utebadet. Den elektriska bassängliften går att använda utomhus. Be personalen om hjälp.",
  ]);
  pages.set(indoorSource, indoorGuide(""));
  pages.set(outdoorSource, outdoorGuide("Liften används inomhus."));
  const changed = await importSections(confirmed);
  assert.ok(!section(changed, indoor.id).visit.notes.some(note => note.startsWith("Tillgänglighet – ")));
  assert.ok(!section(changed, outdoor.id).visit?.notes.some(note => note.startsWith("Tillgänglighet – ")));
});

test("Lindängsbadet refreshes youth admission without claiming physical access", async () => {
  const venue = venues.find(item => item.id === "lindangsbadet");
  const [{ url, title }] = venue.visitPages;
  const date = "2026-12-03", checkedAt = date + "T19:00:00Z";
  const ageRule = "Du som är 12–17 år måste vara registrerad medlem för att bada på Lindängsbadet och Rosengårdsbadet utan vuxet sällskap. Du måste också vara simkunnig.";
  const reRegistration = "Har du registrerat dig före införandet av vårt nya bokningssystem under hösten 2026 behöver du registrera dig på nytt.";
  const notes = [
    "Du som är 12–17 år behöver vara registrerad och simkunnig för att bada utan vuxet sällskap.",
    "Registrera dig på nytt om ditt medlemskap registrerades före bytet av bokningssystem hösten 2026.",
  ];
  const importPage = async (publicText, previous) => {
    const facilities = await importRegistered(async source => {
      if (source === venue.hoursUrl) return "<main><p>Badet håller öppet för allmänheten 1 juni–31 augusti.</p></main>";
      if (source !== url) return "";
      if (publicText === undefined) throw new Error("Source unavailable");
      return "<main><h1>Medlemskap för unga</h1>" + publicText + "</main>";
    }, (label, run) => {
      if ([venue.name, venue.hoursUrl, url].includes(label)) return run().catch(() => undefined);
    }, previous, checkedAt, date);
    return { facilities };
  };
  const section = ({ facilities }) => facilities.find(facility => facility.id === venue.id).sections[0];
  const reviewed = await importPage("<p>" + ageRule + "</p><p>" + reRegistration + "</p>");
  assert.deepEqual(section(reviewed).visit, { notes, links: [{ title, url }] });
  assert.equal(section(reviewed).amenities.accessible, undefined);
  assert.deepEqual(section(await importPage(undefined, reviewed)).visit, section(reviewed).visit);
  const corrected = await importPage("<p>" + ageRule + "</p><script>" + reRegistration + "</script>", reviewed);
  assert.deepEqual(section(corrected).visit, { notes: notes.slice(0, 1), links: [{ title, url }] });
  assert.equal(section(corrected).amenities.accessible, undefined);
});

test("Actic partner pool guides preserve the named basin and the assistant admission conditions", async () => {
  const multi = venues.find(venue => venue.id === "arena-skovde-multibassang");
  const lap = venues.find(venue => venue.id === "arena-skovde-motionssim");
  const flen = venues.find(venue => venue.id === "flens-simhall");
  const date = "2026-12-03", stamp = date + "T19:00:00Z";
  const hours = '<main><h2>Öppettider</h2><ol class="week-list"><li class="week-day-list">'
    + '<span class="short-date">3 december</span><span class="day">Torsdag</span><span class="time">12:00–16:00</span>'
    + "</li></ol></main>";
  const access = '<main><h1>Om multibassängen</h1><ul class="nobullets">'
    + "I anslutning till bassängen finns även en hiss för rörelsenedsatta.</ul></main>";
  const rows = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
    .map(day => "<tr><td>" + day + "</td><td>12:00–16:00</td></tr>").join("");
  const flenPage = (terms) => "<main><table><caption>Tabell över öppettider simhall</caption>"
    + rows + "</table><p>Kassan stänger alltid 30 min innan badtidens slut.</p>"
    + "<p>På de lugna avdelningarna finns det anpassade toaletter.</p><p>" + terms + "</p></main>";
  const terms = "Har du en assistent eller annan personal som hjälper dig så betalar ni endast entré för en person. Mot uppvisande av intyg eller motsvarande.";
  const pages = new Map([[multi.url, hours], [lap.url, hours], [multi.amenitiesPage.url, access], [flen.url, flenPage(terms)]]);
  const labels = new Set([multi.name, lap.name, flen.name, ...pages.keys()]);
  const refresh = async previous => {
    const facilities = await importRegistered(async url => pages.get(url) ?? "", (label, run) => {
      if (labels.has(label)) return run();
    }, previous, stamp, date);
    return { facilities };
  };
  const section = ({ facilities }, venue) => facilities.flatMap(facility => facility.sections).find(item => item.id === venue.id);
  const confirmed = await refresh();
  assert.deepEqual(section(confirmed, multi).amenities.accessible, {
    available: true, source: { url: multi.amenitiesPage.url, checkedAt: stamp },
  });
  assert.ok(section(confirmed, multi).visit.notes.includes("Tillgänglighet – I anslutning till multibassängen finns en hiss för rörelsenedsatta."));
  assert.equal(section(confirmed, lap).amenities.accessible, undefined);
  assert.match(section(confirmed, flen).visit.notes.join(" "), /assistent eller annan personal.*entré för en person mot intyg eller motsvarande/u);
  pages.set(flen.url, flenPage("Alla som vistas i simhallen ska betala entré och vara ombytta."));
  const changed = await refresh(confirmed);
  assert.doesNotMatch(section(changed, flen).visit?.notes.join(" ") ?? "", /entré för en person/u);
});

test("Fredriksbergsbadet's ramp evidence belongs to the named outdoor pool", async () => {
  const venue = venues.find(item => item.id === "fredriksbergsbadet");
  const date = "2026-12-03", checkedAt = date + "T19:00:00Z";
  const pool = "<p>Två bassänger varav en är barn/ bebisbassäng med 20 cm djup och en stor bassäng på 25m med ett djup från 90 till 140 cm.</p>";
  const access = "<p>Finns en ramp för funktionshindrade i den stora bassängen. Bassängerna har en temperatur på ca 28 grader.</p>"
    + "<p>Två uteduschar finns på badplatsen och vi har även tre omklädningsrum med toalett varav en herr-, en dam- och en RWC-toalett.</p>";
  const refresh = async (operatorBody, previous) => {
    const facilities = await importRegistered(async url => {
      if (url === venue.url) return "<article><h2>Fredriksbergsbadet</h2>" + operatorBody + "</article>";
      if (url === venue.hoursUrl) return "<main><p>" + venue.outdoorSummerOnly + ".</p></main>";
      return "";
    }, (label, run) => {
      if ([venue.name, venue.url, venue.hoursUrl].includes(label)) return run();
    }, previous, checkedAt, date);
    return { facilities };
  };
  const section = ({ facilities }) => facilities.find(facility => facility.id === venue.id).sections[0];
  const confirmed = await refresh(pool + access);
  assert.deepEqual(section(confirmed).amenities.accessible, { available: true, source: { url: venue.url, checkedAt } });
  assert.match(section(confirmed).visit.notes.join(" "), /25-metersbassängen har ramp ner i vattnet/u);
  const unrelated = await refresh(pool + "<h2>Ett annat bad</h2>" + access, confirmed);
  assert.equal(section(unrelated).amenities.accessible, undefined);
  assert.doesNotMatch(section(unrelated).visit.notes.join(" "), /ramp ner i vattnet/u);
});
