import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { huvudstabadetRampPage, importMedley, medleyHours, parseMedley } from "../scripts/medley.mjs";

const date = "2026-12-03", checkedAt = date + "T12:00Z";
const venue = { id: "solna-simhall", name: "Solna simhall", url: "https://www.medley.se/solna-simhall/", environment: "indoor" };
const week = "<table><tbody><tr><td>Simhall</td>" + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
const site = (labels, url = venue.url, extra = "") => {
  const page = '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
  return page + '<link rel="canonical" href="' + url + '"><header class="header-v2-facility-hero"><ul class="feature-list">'
    + labels.map(([label, text = label]) => '<li><span title="' + label + '">' + text + '</span></li>').join("") + "</ul></header>" + extra;
};

test("Centralbadet applies verified access ramps to both areas without implying a ramp into the water", async () => {
  const operator = "https://www.medley.se/centralbadet/";
  const url = operator + "tillganglighetsinformation/";
  const ids = ["centralbadet", ...Array.from({ length: 11 }, (_, i) => "fixture-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>'
    + ids.map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const ramp = "Ramp anpassad för Barnvagnar och rullstolsbundna finns i anslutning till entren, simhall och utebadet.";
  const shower = "<h4>Omklädningsrum</h4><p>I anslutning till herr- damomklädningsrum finns förutom duschavdelning, två bastur och hk-dusch.</p>";
  const refresh = (body, previous) => importMedley(async source => {
    if (source.endsWith("/vara-anlaggningar/")) return directory;
    if (source === operator) return site([], source);
    if (source === operator + "oppettider/") return week;
    if (source === url && body !== undefined) return '<link rel="canonical" href="' + url + '"><main><h1>Tillgänglighetsinformation Centralbadet</h1>' + body + "</main>";
    throw new Error("Source unavailable");
  }, async (source, run) => {
    if (source.includes("/fixture-")) return;
    try { return await run(); } catch { return undefined; }
  }, previous, checkedAt, date);
  const { venues } = await refresh("<h4>Parkering</h4><p>" + ramp + "</p>" + shower);
  const [indoor, outdoor] = venues[0].sections;
  assert.deepEqual(outdoor.amenities.accessible, { available: true, source: { url, checkedAt } });
  assert.match(indoor.visit.notes.join(" "), /ramp vid entrén och till simhallen.*anpassad dusch/u);
  assert.ok(outdoor.visit.notes.includes("Tillgänglighet – Det finns ramp till utebadet."));
  assert.doesNotMatch(outdoor.visit.notes.join(" "), /ner i vattnet|anpassad dusch/u);
  const outage = await refresh(undefined, { facilities: venues });
  assert.deepEqual(outage.venues[0].sections[1].amenities.accessible, outdoor.amenities.accessible);
  const changed = await refresh(shower, { facilities: venues });
  assert.equal(changed.venues[0].sections[0].amenities.accessible.available, true);
  assert.equal(changed.venues[0].sections[1].amenities.accessible, undefined);
});

test("Medley reports confirmed pool lifts, preserves the guide on outage, and withdraws it when only a reception lift remains", async () => {
  const homepage = "https://www.medley.se/jarfallabadet/";
  const access = homepage + "tillganglighetsinformation/";
  const names = ["jarfallabadet", ...Array.from({ length: 11 }, (_, i) => "test-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>";
  const lifts = "Direkt via FLEX, når du Multibassäng 1 som är utrustad med lyftplan för att man via särskild rullstol kan ta sig ner i bassängerna. "
    + "Du behöver säga till om assistans från personalen för att nyttja dessa lyftplan. Även 50 m bassängen har lyftplan.";
  const refresh = async (poolGuide, previous) => {
    const result = await importMedley(async url => {
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url.endsWith("/sitemap-0.xml")) return `<urlset><url><loc>${access}</loc></url></urlset>`;
      if (url === homepage) return site([], homepage);
      if (url === homepage + "oppettider/") return week;
      if (url === access && poolGuide !== undefined) return `<link rel="canonical" href="${access}"><main>
        <h1>Tillgänglighetsinformation Järfällabadet</h1><h4>Inne i badhuset</h4><p>Hiss finns till receptionen.</p><h4>Till bassängrummet</h4><p>${poolGuide}</p></main>`;
      throw new Error("Source unavailable");
    }, async (_url, read) => { try { return await read(); } catch { return undefined; } }, previous,
    previous ? date + "T13:00Z" : checkedAt, date);
    return result.venues[0];
  };
  const confirmed = await refresh(lifts);
  const section = confirmed.sections[0];
  assert.deepEqual(section.amenities.accessible, { available: true, source: { url: access, checkedAt } });
  assert.ok(section.visit.notes.some(note => note.includes("Multibassäng 1 och 50-metersbassängen har lyftplattformar")));
  const previous = { facilities: [confirmed] };
  const outage = (await refresh(undefined, previous)).sections[0];
  assert.deepEqual(outage.amenities.accessible, section.amenities.accessible);
  assert.deepEqual(outage.visit.notes, section.visit.notes);
  const removed = (await refresh("Multibassäng 1 nås från flexomklädningsrummet.", previous)).sections[0];
  assert.ok(!removed.visit.notes.some(note => note.startsWith("Tillgänglighet – ")));
});

test("Medley Munktellbadet identifies different lifts for the two named basins", async () => {
  const homepage = "https://www.medley.se/munktellbadet/";
  const access = homepage + "tillganglighetsinformation-munktellbadet/";
  const names = Array.from({ length: 12 }, (_, i) => "test-" + i);
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>'
    + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>"
    + '<div class="region"><h4>Övriga Sverige</h4><a href="/munktellbadet/">Munktellbadet</a></div>';
  const { venues } = await importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return directory;
    if (url === homepage) return site([], homepage);
    if (url === homepage + "oppettider/") return week;
    if (url === access) return `<link rel="canonical" href="${access}"><main><h1>Tillgänglighetsinformation Munktellbadet</h1>
      <h4>Till omklädningsrummen</h4><p>FLEX-omklädningsrummen utrustade med hytter där två har lyftanordning. Duschbrits finns i FLEX.</p>
      <h4>Till bassängrummet</h4><p>Multibassäng 1 som är utrustad med lyftplan för att man via särskild rullstol kan ta sig ner i bassängerna.
      Du behöver säga till om assistans från personalen för att nyttja dessa lyftplan.</p><p>50 m bassängen har portabel lift.</p></main>`;
    throw new Error("Unconfigured source");
  }, async (_label, read) => { try { return await read(); } catch { return undefined; } }, undefined, checkedAt, date);
  const section = venues.find(venue => venue.id === "medley-munktellbadet").sections[0];
  assert.deepEqual(section.amenities.accessible, { available: true, source: { url: access, checkedAt } });
  assert.match(section.visit.notes.join(" "), /50-metersbassängen har en portabel lift\. Multibassäng 1 har lyftplattform.*Be personalen om hjälp/u);
  assert.doesNotMatch(section.visit.notes.join(" "), /Multibassäng 2/u);
});

test("Tyresö Aquarena publishes changing room equipment independently of its confirmed pool lift", async () => {
  const homepage = "https://www.medley.se/tyreso-aquarena/";
  const access = homepage + "tillganglighetsinformation/";
  const names = ["tyreso-aquarena", ...Array.from({ length: 11 }, (_, i) => "test-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>'
    + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>";
  const changingRoom = "Varje omkl. är utrustad med RWC med skötbord och i hk omkl. finns rullstol att låna anpassad till simhallen.";
  const lift = "Multibassängen är utrustad av en hiss för rullstolsbundna. Be personal om hjälp för att använda den.";
  const refresh = async (publishedText, waterAccess = lift) => {
    const result = await importMedley(async url => {
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url.endsWith("/sitemap-0.xml")) return `<urlset><url><loc>${access}</loc></url></urlset>`;
      if (url === homepage) return site([], homepage);
      if (url === homepage + "oppettider/") return week;
      if (url === access) return `<link rel="canonical" href="${access}"><main><h1>Tillgänglighetsinformation Tyresö Aquarena</h1>
        <p>${publishedText}</p><p>${waterAccess}</p></main>`;
      throw new Error("Unconfigured source");
    }, async (_label, read) => { try { return await read(); } catch { return undefined; } }, undefined, checkedAt, date);
    return result.venues.find(venue => venue.id === "medley-tyreso-aquarena").sections[0];
  };
  const confirmed = await refresh(changingRoom);
  assert.deepEqual(confirmed.amenities.accessible, { available: true, source: { url: access, checkedAt } });
  assert.match(confirmed.visit.notes.join(" "), /tillgängliga toaletter med skötbord.*låna en rullstol/u);
  const changed = await refresh("Fråga personalen om tillgängliga hjälpmedel.");
  assert.deepEqual(changed.amenities.accessible, confirmed.amenities.accessible);
  assert.match(changed.visit.notes.join(" "), /Multibassängen har en bassänglift/u);
  assert.doesNotMatch(changed.visit.notes.join(" "), /låna en rullstol/u);
  const withoutLift = await refresh(changingRoom, "Multibassängen har höj- och sänkbar botten.");
  assert.deepEqual(withoutLift.amenities.accessible, confirmed.amenities.accessible);
  assert.match(withoutLift.visit.notes.join(" "), /låna en rullstol/u);
  assert.doesNotMatch(withoutLift.visit.notes.join(" "), /bassänglift/u);
});

test("Medley accessibility refresh verifies facility identity, water-entry scope and source dates", async () => {
  const operator = "https://www.medley.se/";
  const nacken = operator + "nackenbadet/tillganglighetsinformation-nacka-simhall/";
  const solna = operator + "solna-simhall/tillganglighetsinformation-solna-simhall/";
  const sora = operator + "sora-simhall/tillganglighetsinformation-sora-simhall/";
  const ljungsbro = operator + "ljungsbro-fritidscenter/tillganglighetsinformation/";
  const tinnerbacks = operator + "tinnerbacksbadet/tillganglighetsinformation-tinnerbacksbadet/";
  const municipal = "https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/";
  const ids = ["nackenbadet", "solna-simhall", "sora-simhall", "norskogsbadet", "ljungsbro-fritidscenter", "tinnerbacksbadet"];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + [...ids, ...Array.from({ length: 8 }, (_, i) => "other-" + i)]
    .map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const guide = (url, title, body) => `<link rel="canonical" href="${url}"><main><h1>${title}</h1>${body}</main>`;
  const nackenTitle = "Tillgänglighetsinformation Näckenbadet";
  const lift = "<h3>Hiss</h3><ul><li>Inne i simhallen finns det hiss för att komma ner i bägge bassängerna.</li></ul>";
  const tinnerbacksTitle = "Tillgänglighetsinformation Tinnerbäcksbadet";
  const tinnerbacksChanging = "<p>I anläggningen finns special omklädningsrum med dusch och toalett. Ett av dessa omklädningsrum är även utrustat med brits och taklift. I omklädningsrummen finns skåp och möjlighet att låna badrullstolar.</p>";
  const tinnerbacksLift = "<p>BASSÄNGERNA</p><p>Vi har möjlighet att använda lift i fler av våra bassänger som underlättar när en rörelsehindrad person ska hjälpas ner i vattnet. Det finns i:</p><ul><li><p>50 m bassäng</p></li><li><p>25 m bassäng</p></li><li><p>Undervisningsbassäng</p></li><li>Varmbassäng <a>Läs mer</a></li></ul>";
  const sources = {
    [nacken]: guide(nacken, nackenTitle, lift),
    [solna]: guide(solna, "Tillgänglighetsinformation Solna simhall", "<h3>Till bassängrummet</h3><p>Direkt via FLEX, når du simhallen.</p>"),
    [sora]: guide(sora, "Tillgänglighetsinformation Söra Simhall", "<h3>Inne i badhuset</h3><p>Receptionen ligger en trappa upp och nås via trappor eller hiss i entréplan.</p><h3>Till omklädningsrummen</h3><p>En duschstol finns i anslutning till herrarnas duschrum.</p>"),
    [ljungsbro]: guide(ljungsbro, "Tillgänglighetsinformation Ljungsbro fritidscenter",
      "<h4>Hitta till Ljungsbro fritidscenter</h4><p>Dörröppnare på väggen till höger om entrén</p><h4>Till omklädningsrummen</h4><p>I anslutning till herr- damomklädningsrum finns förutom duschavdelning också bastu samt RWC</p><h4>Till simhallen</h4><p>Handikappstege finns till 25-m bassängen</p>"),
    [tinnerbacks]: guide(tinnerbacks, tinnerbacksTitle, tinnerbacksChanging + tinnerbacksLift),
    [municipal]: guide(municipal, "Näckenbadet", "<h2>Fakta</h2><ul><li>Tillgänglighetsanpassad bassänghiss.</li></ul>"),
  };
  const stamp = date + "T13:15Z", later = date + "T17:15Z";
  const refresh = (pages, stamp, previous) => importMedley(async url => {
    if (url === operator + "vara-anlaggningar/") return directory;
    if (url === operator + "sitemap-0.xml") return `<urlset><url><loc>${nacken}</loc></url></urlset>`;
    if (Object.hasOwn(pages, url)) {
      if (!pages[url]) throw new Error("Source unavailable");
      return pages[url];
    }
    const [, id, path] = new URL(url).pathname.split("/");
    if (!ids.includes(id)) throw new Error("Unconfigured venue");
    if (!path) return site([], url);
    if (path === "oppettider") return week;
    throw new Error("Unconfigured source");
  }, async (_url, fn) => { try { return await fn(); } catch { return undefined; } }, previous, stamp, date);
  const section = ({ venues }, id) => venues.find(venue => venue.id === "medley-" + id).sections[0];
  const note = (result, id) => section(result, id).visit?.notes.find(note => note.startsWith("Tillgänglighet – "));
  const flag = (result, id) => section(result, id).amenities.accessible;
  const result = await refresh(sources, stamp);
  assert.deepEqual(flag(result, "nackenbadet"), { available: true, source: { url: nacken, checkedAt: stamp } });
  assert.match(note(result, "nackenbadet"), /hiss ner i vattnet i två bassänger/u);
  assert.doesNotMatch(note(result, "nackenbadet"), /25-meters|undervisning|småbarn/u);
  assert.ok(section(result, "nackenbadet").visit.links.some(link => link.url === nacken));
  assert.deepEqual(flag(result, "solna-simhall"), { available: true, source: { url: solna, checkedAt: stamp } });
  assert.match(note(result, "solna-simhall"), /direkt ingång till simhallen/u);
  assert.deepEqual(flag(result, "sora-simhall"), { available: true, source: { url: sora, checkedAt: stamp } });
  assert.match(note(result, "sora-simhall"), /från entréplanet till receptionen/u);
  assert.doesNotMatch(note(result, "sora-simhall"), /bassänglift|ner i vattnet/u);
  assert.equal(flag(result, "norskogsbadet"), undefined);
  assert.deepEqual(flag(result, "ljungsbro-fritidscenter"), { available: true, source: { url: ljungsbro, checkedAt: stamp } });
  assert.match(note(result, "ljungsbro-fritidscenter"), /25-metersbassängen har en anpassad badstege.*toalett.*höger om entrén/u);
  assert.doesNotMatch(note(result, "ljungsbro-fritidscenter"), /lift|hiss/u);
  assert.deepEqual(flag(result, "tinnerbacksbadet"), { available: true, source: { url: tinnerbacks, checkedAt: stamp } });
  assert.match(note(result, "tinnerbacksbadet"), /inomhusbassängerna på 50 och 25 meter, undervisningsbassängen och varmbassängen.*brits och taklift.*Badrullstol/u);
  assert.equal(result.venues.find(venue => venue.id === "medley-tinnerbacksbadet").sections[1].amenities.accessible, undefined);

  const missing = await refresh({ ...sources, [nacken]: undefined }, later, { facilities: result.venues });
  assert.deepEqual(flag(missing, "nackenbadet"), flag(result, "nackenbadet"));
  assert.equal(note(missing, "nackenbadet"), note(result, "nackenbadet"));
  const reduced = await refresh({ ...sources,
    [tinnerbacks]: guide(tinnerbacks, tinnerbacksTitle, tinnerbacksChanging + tinnerbacksLift.replace("Varmbassäng", "Hoppbassäng")),
  }, later, { facilities: result.venues });
  assert.deepEqual(flag(reduced, "tinnerbacksbadet"), { available: true, source: { url: tinnerbacks, checkedAt: later } });
  assert.match(note(reduced, "tinnerbacksbadet"), /brits och taklift/u);
  assert.doesNotMatch(note(reduced, "tinnerbacksbadet"), /bassänglift|varmbassängen/iu);
  const corrected = await refresh({ ...sources,
    [nacken]: guide(nacken, nackenTitle, "<h3>Omklädningsrum</h3><p>Här finns en tillgänglighetsanpassad toalett.</p>"),
  }, later, { facilities: result.venues });
  assert.equal(note(corrected, "nackenbadet"), undefined);
  assert.equal(flag(corrected, "nackenbadet"), undefined);
  const wrongVenue = await refresh({ ...sources,
    [nacken]: guide(nacken, "Tillgänglighetsinformation Nacka simhall", lift),
  }, later);
  assert.deepEqual(flag(wrongVenue, "nackenbadet"), { available: true, source: { url: municipal, checkedAt: later } });
  assert.match(note(wrongVenue, "nackenbadet"), /Nacka kommun uppger att det finns en bassänglift/u);
});

test("Huvudstabadet's municipal renovation report names the constructed main pool", () => {
  const title = "10 Tekniska nämnden - Årsredovisning 2020";
  const description = "Huvudstabadets renovering avslutades i början av sommaren. Den stora poolen har fått ny dränering,\nnytt ytskikt och en handikappramp.";
  assert.equal(huvudstabadetRampPage(["Mål och uppdrag", title + "\n" + description]), 2);
  assert.equal(huvudstabadetRampPage([title + " I samband med upprustningen av Huvudstabadet installerades en handikappramp."]), undefined);
  assert.equal(huvudstabadetRampPage([title + " " + description.replace("Huvudstabadets", "Huvudsta strandbads")]), undefined);
});

test("Medley reads explicit features at the current venue and requires specific evidence for a diving tower", () => {
  const labels = [["Bastu", "2 Bastur"], ["Bastu"], ["Café"], ["Gym"], ["Bubbelpool", "Bubbelpooler"], ["Relax"],
    ["Vattenträning"], ["Gruppträning"], ["Tillgänglighet"], ["Hopptorn & trampolin"], ["Trampolin"], ["Simskola & Simkurser"]];
  const parse = (page, hours = week, facts = "") => parseMedley(venue, page, hours, facts, date, checkedAt).sections[0];
  const result = parse(site(labels));
  for (const key of ["sauna", "cafe", "gym", "hotTub", "relaxArea", "classes"]) assert.equal(result.amenities[key].available, true);
  assert.equal(result.amenities.sauna.count, 2);
  assert.deepEqual(result.sources.amenities, { url: venue.url, checkedAt });
  assert.equal(result.amenities.divingTower, undefined);
  assert.equal(result.amenities.accessible, undefined);
  assert.equal(result.amenities.babysim, undefined);
  assert.equal(parse(site(labels, venue.url + "wrong/")).amenities.sauna.available, null);
  const clipped = site([["Café", "Café tillfälligt stängt"]], venue.url, '<nav><ul class="feature-list"><li><span title="Gym">Gym</span></li></ul></nav>');
  assert.equal(parse(clipped).amenities.cafe, undefined);
  assert.equal(parse(site([["Café"]], venue.url, "<main><p>Caféet är tillfälligt stängt.</p></main>")).amenities.cafe, undefined);
  assert.equal(parse(clipped).amenities.gym.available, null);
  assert.equal(parse(site(labels), week + "<p>Lördagar, lek (3:ans hopptorn öppet)</p>").amenities.divingTower.available, true);
  assert.equal(parse(site(labels), week, "<main><p>Hoppbassäng med hopptorn på 1, 3 och 5 meter.</p></main>").amenities.divingTower.available, true);
  const future = { ...venue, id: "myrsjo-badhus", url: "https://www.medley.se/myrsjo-badhus/" };
  const upcoming = parseMedley(future, site(labels, future.url, "<main><h1>Snart öppnar Myrsjö badhus!</h1></main>"), "", "", date, checkedAt);
  assert.equal(upcoming.upcoming, true);
  assert.equal(upcoming.sections[0].amenities.cafe, undefined);
});

test("Medley withdraws removed homepage features even if the secondary facts page is unavailable", async () => {
  const names = [venue.id, ...Array.from({ length: 11 }, (_, i) => "test-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>";
  const refresh = (labels, previous) => importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return directory;
    if (url === venue.url) return site(labels);
    if (url === venue.url + "oppettider/") return week;
    throw new Error("Source unavailable");
  }, async (_, read) => { try { return await read(); } catch { return undefined; } }, previous, checkedAt, date);
  const { venues } = await refresh([["Café"], ["Bastu"]]);
  assert.equal(venues[0].sections[0].amenities.cafe.available, true);
  const retry = await refresh([], { facilities: venues });
  assert.equal(retry.venues[0].sections[0].amenities.cafe, undefined);
  assert.equal(retry.venues[0].sections[0].amenities.sauna.available, null);
});

test("Medley shows the Myrsjö opening estimate only before regular public swimming starts", async () => {
  const myrsjo = "https://www.medley.se/myrsjo-badhus/";
  const campaign = myrsjo + "vinterkampanj/";
  const names = ["myrsjo-badhus", ...Array.from({ length: 11 }, (_, i) => "test-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>";
  const open = '<td><time datetime="08:00">08:00</time>–<time datetime="18:00">18:00</time></td>';
  const regular = "<table><tbody><tr><td>Simhall</td>" + open.repeat(7) + "</tr></tbody></table>";
  const refresh = async (today, opening, edition, prior, homeHeading = "<h1>Snart öppnar Myrsjö badhus</h1>") => {
    const { venues } = await importMedley(async url => {
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url === myrsjo) return site([], myrsjo, "<main>" + homeHeading + "</main>");
      if (url === myrsjo + "oppettider/") return opening;
      if (url === campaign && edition) return '<link rel="canonical" href="' + campaign + '"><main>'
        + "<p>Du köper medlemskapet nu. Det börjar gälla när Myrsjö Badhus öppnar i februari.</p>"
        + "<ul><li><p>" + edition + "</p></li></ul></main>";
      throw new Error("Source unavailable");
    }, async (_, read) => { try { return await read(); } catch { return undefined; } }, prior, today + "T12:00Z", today);
    return venues[0];
  };
  const edition = "Erbjudandet gäller 27 november 2026 till 1 februari 2027";
  const before = await refresh(date, "", edition);
  assert.equal(before.upcoming, true);
  assert.deepEqual(before.sections[0].closure, {to:"2027-01-31",url:campaign,text:"Badhuset har inte öppnat än."});
  const outage = await refresh(date, "", undefined, {facilities:[before]});
  assert.deepEqual(outage.sections[0].closure,before.sections[0].closure);
  assert.equal((await refresh("2027-02-01", "", edition)).sections[0].closure,undefined);
  assert.deepEqual(before.sections[0].hours, []);
  assert.deepEqual(before.sections[0].notices, [{
    text: "Medley planerar att öppna Myrsjö badhus i februari 2027.", url: campaign, to: "2027-02-28",
  }]);

  for (const [today, replacement] of [[date, undefined], [date, edition.replace("2027", "2026")], ["2027-03-01", edition]]) {
    const unconfirmed = await refresh(today, "", replacement);
    assert.equal(unconfirmed.sections[0].closure,undefined);
    assert.deepEqual(unconfirmed.sections[0].notices, [{ text: "Snart öppnar Myrsjö badhus", url: myrsjo }]);
  }
  const opened = await refresh("2027-02-26", regular, edition);
  assert.equal(opened.upcoming, undefined);
  assert.equal(opened.sections[0].closure,undefined);
  assert.ok(opened.sections[0].hours.some(group => group.kind === "swim"));
  assert.deepEqual(opened.sections[0].notices, []);

  const headline = "<h1>Den 22 februari 2027 öppnar Myrsjö badhus</h1>";
  const exact = await refresh("2027-02-20", regular, edition, undefined, headline);
  assert.equal(exact.upcoming, true, "published future hours do not mean the pool has opened");
  assert.deepEqual(exact.sections[0].closure, { to: "2027-02-21", url: myrsjo, text: "Badhuset har inte öppnat än." });
  assert.deepEqual(exact.sections[0].notices, [{
    text: "Medley anger 22 februari 2027 som öppningsdatum för Myrsjö badhus.", url: myrsjo, to: "2027-02-22",
  }]);
  const lostHeading = await refresh("2027-02-21", regular, edition, {facilities:[exact]}, "<h1>Myrsjö badhus</h1>");
  assert.deepEqual(lostHeading, exact);
  const openingDay = await refresh("2027-02-22", regular, edition, {facilities:[exact]}, headline);
  assert.equal(openingDay.upcoming, undefined);
  assert.equal(openingDay.sections[0].closure, undefined);
  assert.deepEqual(openingDay.sections[0].notices, []);

  const hidden = await refresh("2027-02-20", regular, edition, undefined, '<div hidden>' + headline + '</div>');
  assert.equal(hidden.sections[0].closure, undefined);
});

test("Medley assigns a diving tower to the section its sources describe", () => {
  const open = '<td><time datetime="14:00">14:00</time>–<time datetime="18:00">18:00</time></td>';
  const closed = '<td><span class="closed">Stängt</span></td>';
  const parse = (id, towerCell, outdoor) => {
    const url = `https://www.medley.se/${id}/`;
    const opening = `<link rel="canonical" href="${url}oppettider/"><table><tbody><tr><td>Simhall</td>${open.repeat(7)}</tr>
      <tr><td>Hopptorn</td>${closed.repeat(6)}${towerCell}</tr></tbody></table>`;
    return parseMedley({ id, url, environment: "indoor" }, site([], url), opening,
      "<main><h3>Hopptorn &amp; svikter</h3></main>", date, checkedAt, undefined, outdoor).sections;
  };
  const [lidingo] = parse("lidingo-simhall", open);
  assert.deepEqual(lidingo.amenities.divingTower, { available: true,
    source: { url: "https://www.medley.se/lidingo-simhall/oppettider/", checkedAt } });
  assert.deepEqual(lidingo.hours.map(group => group.label), ["Simhall"]);
  assert.equal(parse("lidingo-simhall", closed)[0].amenities.divingTower, undefined);
  const outdoorUrl = "https://www.medley.se/centralbadet/utomhusbad/";
  const [inside, outside] = parse("centralbadet", closed,
    `<link rel="canonical" href="${outdoorUrl}"><main><h4>Fakta</h4><ul><li>3-10 meters hopptorn</li></ul></main>`);
  assert.equal(inside.amenities.divingTower, undefined);
  assert.deepEqual(outside.amenities.divingTower, { available: true, source: { url: outdoorUrl, checkedAt } });
});

test("Medley uses Näckenbadet's municipal sauna evidence and keeps its check time on outage", async () => {
  const municipal = "https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/";
  const operator = "https://www.medley.se/nackenbadet/";
  const names = ["nackenbadet", ...Array.from({ length: 11 }, (_, i) => "test-" + i)];
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + "</div>";
  const refresh = (state, previous) => importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return directory;
    if (url === operator) return site([], operator);
    if (url === operator + "oppettider/") return week;
    if (url === operator + "bad/" && state !== "removed") return "<main></main>";
    if (url === municipal && state !== "outage") {
      return `<link rel="canonical" href="${municipal}"><main><h1>Näckenbadet</h1><ul>
        <li>${state === "listed" ? "Bastu finns i både damernas och herrarnas omklädningsrum." : "Plaskdamm och barnpool."}</li></ul></main>`;
    }
    throw new Error("Source unavailable");
  }, async (_url, read) => { try { return await read(); } catch { return undefined; } }, previous,
  previous ? date + "T13:00Z" : checkedAt, date);
  const confirmed = await refresh("listed");
  const previous = { facilities: confirmed.venues };
  const sauna = ({ venues }) => venues[0].sections[0].amenities.sauna;
  assert.deepEqual(sauna(confirmed), { available: true, count: 2, source: { url: municipal, checkedAt } });
  assert.deepEqual(sauna(await refresh("outage", previous)), sauna(confirmed));
  assert.deepEqual(sauna(await refresh("removed", previous)), { available: null });
});

test("Täby applies only the changing-room evidence scoped to FLEX, and retains it through an outage", async () => {
  const homepage = "https://www.medley.se/taby-simhall/";
  const access = homepage + "tillganglighetsinformation/";
  const flex = "FLEX-omklädningsrummen utrustade med hytter där en har lyftanordning. Duschbrits finns i FLEX.";
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>'
    + ["taby-simhall", ...Array.from({ length: 11 }, (_, i) => "fixture-" + i)]
      .map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const scoped = "<h4>Hitta till Täby Simhall</h4><p>Det finns 4 st hk-platser i direkt anslutning till entrén.</p>";
  const cafe = "<p>Från bassängplan kan du handla från caféet.</p>";
  const guide = (heading, text, extras = false) => '<link rel="canonical" href="' + access + '"><main><h1>Tillgänglighetsinformation Täby simhall</h1>'
    + (extras ? scoped : "")
    + "<h4>" + heading + "</h4><p>" + text + "</p><h4>Plan 2 - Bassäng</h4>"
    + "<p>Multibassäng 1 och 2 samt stora bassäng är tillgänglighetsanpassade med trappa och hiss ner i bassäng.</p>"
    + (extras ? cafe : "") + "</main>";
  const refresh = async (html, before) => (await importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return directory;
    if (url.endsWith("/sitemap-0.xml")) return "<urlset><url><loc>" + access + "</loc></url></urlset>";
    if (url === homepage) return site([], homepage);
    if (url === homepage + "oppettider/") return week;
    if (url === access && html) return html;
    throw new Error("Missing");
  }, async (_label, read) => { try { return await read(); } catch { return undefined; } },
  before ? { facilities: [before] } : undefined, before ? date + "T13:00Z" : checkedAt, date)).venues[0];
  const confirmed = await refresh(guide("Plan 2 - Korridor & omklädningsrum", flex, true));
  const section = confirmed.sections[0];
  assert.match(section.visit.notes.join(" "), /hiss ner i vattnet.*hytt med lyftanordning och en duschbrits/u);
  assert.match(section.visit.notes.join(" "), /fyra tillgängliga parkeringsplatser.*caféet på bassängplanet/u);
  const decoy = await refresh(guide("Plan 2 - Korridor & omklädningsrum", flex, true)
    .replace("Hitta till Täby Simhall", "Besök vårt andra bad").replace("Från bassängplan", "Från entrén"), confirmed);
  assert.equal(decoy.sections[0].amenities.accessible.available, true);
  assert.doesNotMatch(decoy.sections[0].visit.notes.join(" "), /fyra tillgängliga|caféet på bassängplanet/u);
  const outage = (await refresh(undefined, confirmed)).sections[0];
  assert.deepEqual(outage.amenities.accessible, section.amenities.accessible);
  assert.deepEqual(outage.visit.notes, section.visit.notes);
  const outOfScope = (await refresh(guide("Plan 1 - Gym", flex), confirmed)).sections[0];
  assert.match(outOfScope.visit.notes.join(" "), /hiss ner i vattnet/u);
  assert.doesNotMatch(outOfScope.visit.notes.join(" "), /duschbrits/u);
});

test("Solskiftesbadet confirms booked baby swimming without moving the filter to Söra or opening a public session", async () => {
  const operator = "https://www.medley.se/";
  const sol = operator + "solskiftesbadet/", sora = operator + "sora-simhall/";
  const roster = '<div class="region"><h4>Stor-Stockholm</h4>' +
    ["solskiftesbadet", "sora-simhall", ...Array.from({ length: 10 }, (_, index) => "spare-" + index)]
      .map(id => '<a href="/' + id + '/">' + id + "</a>").join("") + "</div>";
  const title = "Bad &amp; upplevelser på Solskiftesbadet";
  const line = "Här bedrivs även babysimskola och minisimskola.";
  const proof = (heading, text) => '<link rel="canonical" href="' + sol + 'bad/"><main><h1>' + heading + "</h1><p>" + text + "</p></main>";
  const refresh = (details, timestamp, previous) => importMedley(async url => {
    if (url === operator + "vara-anlaggningar/") return roster;
    if (url === operator + "sitemap-0.xml") return "<urlset/>";
    if (url === sol || url === sora) return site([], url);
    if (url === sol + "oppettider/" || url === sora + "oppettider/") return week;
    if (url === sora + "simskola-simkurser/") return '<link rel="canonical" href="' + url + '"><main><p>Observera att babysimskola och minisimskola genomförs på Solskiftesbadet.</p></main>';
    if (url === sol + "bad/" && details) return details;
    throw new Error("Unconfigured source");
  }, async (url, run) => { if (!url.includes("spare-")) try { return await run(); } catch { return undefined; } },
  previous, timestamp, date);
  const section = ({ venues }, id) => venues.find(venue => venue.id === id).sections[0];
  const result = await refresh(proof(title, line), checkedAt);
  const finding = section(result, "medley-solskiftesbadet");
  assert.deepEqual(finding.amenities.babysim, { available: true, source: { url: sol + "bad/", checkedAt } });
  assert.equal(section(result, "medley-sora-simhall").amenities.babysim.available, false);
  assert(!finding.hours.filter(group => group.kind === "swim").some(group => group.week.some(value => value?.length)));
  const later = date + "T13:00Z";
  const previous = { facilities: result.venues, directories: [] };
  const offline = section(await refresh(undefined, later, previous), "medley-solskiftesbadet");
  assert.deepEqual(offline.amenities.babysim, finding.amenities.babysim);
  const absent = section(await refresh(proof(title, "Aktiviteter bokas separat."), later, previous), "medley-solskiftesbadet");
  assert.notEqual(absent.amenities.babysim?.available, true);
  const wrong = section(await refresh(proof("Bad &amp; upplevelser på Söra", line), later), "medley-solskiftesbadet");
  assert.notEqual(wrong.amenities.babysim?.available, true);
});

const holidayRows = (label, rows) => '<div class="info-box"><h4>' + label + '</h4>' + rows.map(([name, value]) =>
  '<div class="price-item"><span class="price-label">' + name + '</span><span class="price-value">' + value + '</span></div>').join("") + '</div>';

const ordinaryHours = label => '<tr><td>' + label + '</td>' +
  '<td><time datetime="09:00"></time><time datetime="17:00"></time></td>'.repeat(7) + '</tr>';

test("Fjärås rejects the stale Christmas edition without replacing ordinary hours", () => {
  const holidaySite = { id: "fjaras-simhall", url: "https://www.medley.se/fjaras-simhall/", environment: "indoor" };
  const labels = ["Motionssimbanor, lekbanor &amp; plaskbassäng", "Gym"];
  const parse = weekday => {
    const rows = [[weekday + " (23 Dec)", "10:00–18:00"], ["Julafton (24 Dec)", "Stängt"],
      ["Juldagen (25 Dec)", "10:00–15:00"], ["Annandag jul (26 Dec)", "10:00–15:00"],
      ["Nyårsafton (31 Dec)", "Stängt"], ["Nyårsdagen (1 Jan)", "Stängt"]];
    const html = '<link rel="canonical" href="' + holidaySite.url + 'oppettider/"><main><h1>Öppettider på Fjärås Simhall</h1>' +
      '<table><tbody>' + [...labels, "Endast motionssim från 12 år"].map(ordinaryHours).join("") + '</tbody></table>' +
      labels.map(label => holidayRows(label, rows)).join("") + '</main>';
    return medleyHours(load(html), holidaySite, date, checkedAt);
  };
  const stale = parse("Tisdag"), current = parse("Onsdag");
  const dates = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
  assert.deepEqual(stale.hours, current.hours);
  assert.deepEqual([...new Set(stale.exceptions.map(row => row.from))], dates);
  assert.ok(stale.exceptions.length >= 12 && stale.exceptions.every(row => row.unconfirmed && row.intervals === undefined));
  assert.ok(current.exceptions.some(row => row.kind === "swim" && row.from === "2026-12-25" && row.intervals[0].start === 600));
});

test("Harjagersbadet reports only the exact relax and family-area closure", () => {
  const holidaySite = { id: "harjagersbadet", url: "https://www.medley.se/harjagersbadet/", environment: "indoor" };
  const html = '<link rel="canonical" href="' + holidaySite.url + 'oppettider/"><main><table><tbody>' +
    ordinaryHours("Simhall") + '</tbody></table>' +
    holidayRows("Relax", [["Storstädning av poolen (15 Dec)", "Stängt"]]) +
    holidayRows("Vattenrutschkana", [["Barnlandet och vattenrutschbanan stängt pga storstädning i poolen (15 Dec)", "Stängt"]]) + '</main>';
  const result = medleyHours(load(html), holidaySite, date, checkedAt);
  assert.equal(result.notices.length, 2);
  assert.deepEqual(result.notices.map(row => row.from), ["2026-12-15", "2026-12-15"]);
  assert.deepEqual(result.notices.map(row => row.unavailableAmenities), [["relaxArea"], undefined]);
  assert.equal(result.exceptions.length, 0);
  assert.equal(result.closure, undefined);
  assert.equal(result.hours[0].week[1][0].start, 540);
  assert.equal(medleyHours(load(html.replace('/harjagersbadet/', '/annan-anlaggning/')), holidaySite, date, checkedAt).notices.length, 0);
});


test("Hjortensbergsbadet keeps the relax cold pool and staff-assisted water entry separate", async () => {
  const homepage = "https://www.medley.se/hjortensbergsbadet/";
  const access = homepage + "tillgaenglighetsinformation/";
  const names = Array.from({ length: 12 }, (_, i) => "fixture-" + i);
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + names.map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + '</div><div class="region"><h4>Övriga Sverige</h4><a href="/hjortensbergsbadet/">Hjortensbergsbadet</a></div>';
  const swim = '<h4>Till badhuset</h4><ul><li><p>Vid behov finns vår höj/sänkbara stol för dig som behöver assistans ner i bassäng. Be personalen om hjälp.</p></li>' +
    '<li><p>I vår relax har vi bubbelpool, bastu,fuktbastu och kallpool med 13 grader i.</p></li></ul>';
  const changing = '<h4>Till omklädningsrummen</h4><p>kombi-omklädningsrummet utrustat med dusch, skåp, duschstol, toalett</p>';
  const refresh = async (guide, previous) => {
    const {venues} = await importMedley(async url => {
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url === homepage) return site([], homepage);
      if (url === homepage + "oppettider/") return week;
      if (url === access && guide !== undefined) return '<link rel="canonical" href="' + access + '"><main><h1>Tillgänglighetsinformation Hjortensbergsbadet</h1>' + guide + '</main>';
      throw new Error("Source unavailable");
    }, async (_label, run) => { try { return await run(); } catch { return undefined; } }, previous, previous ? date + "T13:00Z" : checkedAt, date);
    return venues.find(x => x.id === "medley-hjortensbergsbadet");
  };
  const initial = await refresh(changing + swim);
  const section = initial.sections[0];
  const cold = section.pools.find(x => x.name === "Kallpool i relaxavdelningen");
  assert.deepEqual(cold, {name:"Kallpool i relaxavdelningen",kind:"leisure",temperature:[13,13],temperatureSource:{url:access,checkedAt}});
  assert.equal(section.amenities.accessible.available,true);
  assert(section.visit.notes.some(x => x.includes("höj- och sänkbara stolen")));
  assert(!section.pools.some(p => p !== cold && p.temperature?.includes(13)));
  const previous = { facilities: [initial] };
  assert.deepEqual((await refresh(undefined, previous)).sections[0].pools.find(x => x.name === cold.name), cold);
  assert.deepEqual((await refresh(changing, previous)).sections[0].pools.find(x => x.name === cold.name), cold);
  const updated = (await refresh(changing + swim.replace("13 grader","14 grader"), previous)).sections[0];
  assert.deepEqual(updated.pools.filter(x => x.name === cold.name).map(pool => pool.temperature), [[14,14]]);
});

test("Medley keeps changing-room evidence local and separates the rules for prebooked Solskiftesbadet sessions", async () => {
  const base = "https://www.medley.se/";
  const ids = ["lidingo-simhall", "nacka-simhall", "sora-simhall", "solskiftesbadet"];
  const [lido, nacka, sora, sol] = ids;
  const titles = ["Lidingö Simhall", "Nacka simhall", "Söra Simhall"];
  const pages = Object.fromEntries(ids.slice(0, 3).map(id => [id, base + id + "/tillganglighetsinformation"
    + (id === sora ? "-sora-simhall/" : "/")]));
  const ticket = base + sol + "/oppet-bad/";
  const roster = '<div class="region"><h4>Stor-Stockholm</h4>'
    + [...ids, ...Array.from({ length: 8 }, (_, i) => "spare-" + i)]
      .map(id => '<a href="/' + id + '/">' + id + '</a>').join("") + '</div>';
  const main = (url, heading, body) => '<link rel="canonical" href="' + url + '"><main><h1>' + heading + '</h1>' + body + '</main>';
  const a = '<h3>Till omklädningsrummen</h3><p>Kombi-omklädningsrummen utrustade med hytter där två har lyftanordning. Rullstolar för våt miljö och duschbrits finns i Kombi.</p>'
    + "<p>Samtliga omklädningsrum är utrustade med skötbord</p><h3>Till bassängrummet</h3><p>Vid barnpoolområdet finns en gemensam bastu</p>"
    + "<p>Direkt via KOMBI, når du Multibassängen som är utrustad med lyftplan för att man via särskild rullstol kan ta sig ner i bassängerna. Du behöver säga till om assistans från personalen.</p>";
  const b = "<h3>Bassängerna</h3><p>Det finns en mobil lift från bassängkanten ner till bassängen.</p>"
    + "<h3>Omklädningsrum, toaletter och duschar</h3><p>Automatiska dörröppnare till omklädningsrummen och ut till simhallen.</p>"
    + "<p>RWC finns på duschavdelningen i herrarnas- och damernas omklädningsrum och även skötbord.</p>"
    + "<p>I anläggningen finns ett specialomklädningsrum. De kan exempelvis användas av personer som har en ledsagare av motsatt kön. Det finns dock ingen dusch eller toalett där.</p>";
  const c = "<h3>Inne i badhuset</h3><p>Receptionen ligger en trappa upp och nås via trappor eller hiss i entréplan.</p>"
    + "<h3>Till omklädningsrummen</h3><p>En duschstol finns i anslutning till herrarnas duschrum."
    + " I anslutning till herr- och damomklädningsrum finns duschrum och bastu. Skötbord finns på WC i både herr- och damomklädningsrum.</p>"
    + "<p>Barnstolar finns i anslutning till duschrummen.</p>";
  const open = '<medley-product-search enable-event-search="true" event-search-name="*öppet*"></medley-product-search>'
    + "<p>Tiderna är öppna för allmänheten och bokas och betalas för varje tillfälle.</p>";
  const terms = "<p>Barn är välkomna, en vuxen per barn.</p><p>Aktiviteten ligger utanför vårt ordinarie utbud, och därför gäller kostnaden för öppet bad även dig som har medlemskap hos oss. Även ledsagare behöver betala för badet.</p>";
  const sources = new Map([
    ...[a, b, c].map((body, i) => [pages[ids[i]], main(pages[ids[i]], "Tillgänglighetsinformation " + titles[i], body)]),
    [ticket, main(ticket, "Öppet bad", open + terms)],
  ]);
  const run = async (previous, replace = new Map()) => {
    const { venues } = await importMedley(async url => {
      if (url === base + "vara-anlaggningar/") return roster;
      if (url === base + "sitemap-0.xml") return "<urlset>" + [...sources.keys()].map(url => "<url><loc>" + url + "</loc></url>").join("") + "</urlset>";
      const html = replace.has(url) ? replace.get(url) : sources.get(url);
      if (typeof html === "string") return html;
      if (ids.some(id => url === base + id + "/")) return site([], url);
      if (ids.some(id => url === base + id + "/oppettider/")) return week;
      throw new Error("Unconfigured source");
    }, async (url, read) => { if (!url.includes("spare-")) try { return await read(); } catch { return undefined; } },
    previous && { facilities: [...previous.values()] }, previous ? date + "T13:00Z" : checkedAt, date);
    return new Map(venues.map(v => [v.id, v]));
  };
  const sec = (venues, id) => venues.get("medley-" + id).sections[0];
  const notes = (venues, id) => sec(venues, id).visit.notes.join(" ");
  const notices = (venues, id) => sec(venues, id).notices.map(x => x.text).join(" ");
  const now = await run();
  assert.match(notes(now, lido), /två hytter med lyftanordning.*gemensam bastu/);
  assert.match(notes(now, nacka), /ingen dusch eller toalett.*automatiska dörröppnare.*tillgänglig toalett/);
  assert.match(notes(now, sora), /Skötbord.*Barnstolar.*bastu/);
  assert.match(notices(now, sol), /varje barn ha en vuxen.*medlemmar och ledsagare betalar/);
  assert.doesNotMatch(notices(now, sora), /medlemmar och ledsagare/);
  const outage = await run(now, new Map([[pages[nacka], null], [ticket, null]]));
  assert.equal(notes(outage, nacka), notes(now, nacka));
  assert.equal(notices(outage, sol), notices(now, sol));
  const next = await run(now, new Map([[pages[nacka], main(pages[nacka], "Tillgänglighetsinformation Nacka simhall", b.replace("Omklädningsrum, toaletter och duschar", "Gymmet"))], [ticket, main(ticket, "Öppet bad", open + "<p>Barn är välkomna.</p>")]]));
  assert.doesNotMatch(notes(next, nacka), /separata omklädningsrummet|automatiska dörröppnare/);
  assert.match(notes(next, nacka), /mobil bassänglift/);
  assert.doesNotMatch(notices(next, sol), /vuxen med sig|medlemmar och ledsagare/);
});

test("Medley keeps Friday lap and play notes scoped to the exact venue, source and row", () => {
  const cases = [
    ["ljungsbro-fritidscenter", "Simhall", "06:30", "19:30", "Endast motionssim från 17:00", /endast motionssim/u],
    ["fjaras-simhall", "Motionssimbanor, lekbanor &amp; plaskbassäng", "11:00", "19:00", "Kl 17-19 har vi lekkväll i hela bassängen!", /avsedd för lek/u],
  ];
  for (const [id, label, start, end, extra, expected] of cases) {
    const url = "https://www.medley.se/" + id + "/";
    const venue = { id, url, environment: "indoor" };
    const cells = Array.from({ length: 7 }, (_, index) =>
      '<td><time datetime="' + start + '"></time><time datetime="' + end + '"></time>' +
      (index === 4 ? '<small class="oh-info">' + extra + "</small>" : "") + "</td>");
    const source = '<link rel="canonical" href="' + url + 'oppettider/">';
    const content = "<main><table><tbody><tr><td>" + label + "</td>" + cells.join("") + "</tr></tbody></table></main>";
    const run = text => medleyHours(load(text), venue, "2026-12-14", checkedAt).hours.find(g => g.kind === "swim");
    const verified = run(source + content);
    assert.ok(verified.notes.some(note => expected.test(note)));
    const wrongSource = run(source.replace(id, "wrong-sibling") + content);
    const wrongDay = run(source + content.replace('<small class="oh-info">', '<small hidden class="oh-info">'));
    assert.ok(!wrongSource.notes.some(note => expected.test(note)));
    assert.ok(!wrongDay.notes.some(note => expected.test(note)));
    assert.deepEqual(verified.week, wrongSource.week);
  }
});

test("Safiren confirms lane allocation separately from physical lanes and keeps verified details on source outage", async () => {
  const home = "https://www.medley.se/safiren/", facts = home + "bad/", access = home + "tillganglighetsinformation/";
  const ids = Array.from({ length: 12 }, (_, i) => "fixture-" + i);
  const roster = '<div class="region"><h4>Stor-Stockholm</h4>' + ids.map(id => '<a href="/' + id + '/">' + id + '</a>').join("")
    + '</div><div class="region"><h4>Övriga Sverige</h4><a href="/safiren/">Safiren</a></div>';
  const swim = '<main><h1>Bad &amp; upplevelser i Vagnhärad</h1><p>Familjevänliga Safiren finns en 25-metersbassäng med fyra banor. '
    + 'Två banor är alltid tillgängliga för motionssim och två banor till lek. Vi har även en varmpool för dig som gillar lite varmare temperaturer, '
    + 'den håller sköna 34 grader och är cirka 5x5 meter. I undervisningsbassängen, som är 12x5 meter, håller vi simskola, den djupaste delen är 90 centimeter.</p></main>';
  const guide = '<main><h1>Tillgänglighetsinformation Safiren</h1><ul><li>Handikappsparkering i nära anslutning till entrén</li>'
    + '<li>Dörröppnare tillgängliga för entrédörren in/ut</li><li>Vid behov finns vår höj/sänkbara stol för dig som behöver assistans ner i bassäng. '
    + 'Be personalen om hjälp.</li></ul></main>';
  const replay = (mode, previous) => importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return roster;
    if (url === home) return site([], home);
    if (url === home + "oppettider/") return week;
    if (mode !== "down" && (url === facts || url === access)) {
      return '<link rel="canonical" href="' + (mode === "wrong" ? "https://www.medley.se/sibling/" : url) + '">' + (url === facts ? swim : guide);
    }
    throw new Error("Source unavailable");
  }, async (url, run) => {
    if (url.includes("/fixture-")) return;
    try { return await run(); } catch { return undefined; }
  }, previous, checkedAt, date);
  const original = await replay("valid");
  const section = original.venues[0].sections[0];
  const wrong = (await replay("wrong")).venues[0].sections[0];
  const outage = (await replay("down", { facilities: original.venues })).venues[0].sections[0];
  for (const fragment of ["två för motionssim", "som djupast 90 cm", "cirka 5 × 5", "parkering finns nära", "Entrédörren har dörröppnare"]) {
    assert.ok(section.visit.notes.some(note => note.includes(fragment)), fragment);
    assert.ok(!wrong.visit.notes.some(note => note.includes(fragment)), fragment);
    assert.ok(outage.visit.notes.some(note => note.includes(fragment)), fragment);
  }
  assert.deepEqual(outage.amenities.accessible, section.amenities.accessible);
  assert.deepEqual(outage.hours, section.hours);
  assert.deepEqual(wrong.hours, section.hours);
});

test("Harjagersbadet collects two named multipools but never publishes them as public swim sessions", async () => {
  const home = "https://www.medley.se/harjagersbadet/", access = home + "tillganglighetsinformation/";
  const ids = Array.from({ length: 12 }, (_, i) => "fixture-" + i);
  const roster = '<div class="region"><h4>Stor-Stockholm</h4>' + ids.map(id => '<a href="/' + id + '/">' + id + '</a>').join("")
    + '</div><div class="region"><h4>Övriga Sverige</h4><a href="/harjagersbadet/">Harjagersbadet</a></div>';
  const list = "Bassängerna består av 25 m bassäng, Multibassäng 1 och 2, bubbelpool samt barnpoolområde med attraktioner och rutschkanor";
  const lifts = "Direkt via FLEX, når du Multibassäng 1 som är utrustad med lyftplan för att man via särskild rullstol kan ta sig ner i bassängerna. "
    + "Du behöver säga till om assistans från personalen för att nyttja dessa lyftplan. Även 25 m bassängen och Multibassäng 2 har lyftplan.";
  const refresh = (mode, previous) => importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return roster;
    if (url === home) return site([], home);
    if (url === home + "oppettider/") return week;
    if (url === access && mode !== "down") return '<link rel="canonical" href="' + (mode === "wrong" ? home : access)
      + '"><main><h1>Tillgänglighetsinformation Harjagersbadet</h1><p>' + (mode === "changed" ? "Övriga bassänger." : list) + "</p><p>" + lifts + "</p></main>";
    throw new Error("Source unavailable");
  }, async (url, run) => {
    if (url.includes("/fixture-")) return;
    try { return await run(); } catch { return undefined; }
  }, previous, checkedAt, date);
  const original = await refresh("valid");
  const section = original.venues[0].sections[0];
  const picks = v => v.venues[0].sections[0].pools.filter(pool => pool.name.startsWith("Multibassäng"));
  const previous = { facilities: original.venues };
  assert.deepEqual(picks(original), [{ name: "Multibassäng 1" }, { name: "Multibassäng 2" }]);
  assert.deepEqual(picks(await refresh("wrong")), []);
  assert.deepEqual(picks(await refresh("changed", previous)), []);
  assert.deepEqual(picks(await refresh("down", previous)), picks(original));
  assert.deepEqual(section.hours, (await refresh("wrong")).venues[0].sections[0].hours);
  assert.ok(!section.hours.some(group => group.label.startsWith("Multibassäng")));
});

test("GoCo pool measurements require its exact swimming page and retain last-good on outage", async () => {
  const home = "https://www.medley.se/goco/", facts = home + "simning/";
  const ids = Array.from({ length: 12 }, (_, i) => "fixture-" + i);
  const roster = '<div class="region"><h4>Stor-Stockholm</h4>' + ids.map(id => '<a href="/' + id + '/">' + id + '</a>').join("")
    + '</div><div class="region"><h4>Övriga Sverige</h4><a href="/goco/">GoCo Active</a></div>';
  const body = '<main><h1>Simning på GoCo Active</h1><p>På GoCo finns två bassänger. En är 25×8 m lång och 130-200 cm djup, den andra är 10×6 m lång och 0-200 cm djup.</p></main>';
  const replay = (mode, previous) => importMedley(async url => {
    if (url.endsWith("/vara-anlaggningar/")) return roster;
    if (url === home) return site([], home);
    if (url === home + "oppettider/") return week;
    if (url === facts && mode !== "outage") {
      return '<link rel="canonical" href="' + (mode === "wrong" ? "https://www.medley.se/sibling/" : facts) + '">' + body;
    }
    throw new Error("Source unavailable");
  }, async (url, run) => {
    if (url.includes("/fixture-")) return;
    try { return await run(); } catch { return undefined; }
  }, previous, checkedAt, date);
  const first = await replay("valid");
  const [section] = first.venues[0].sections;
  const note = section.visit.notes.find(value => value.includes("25 × 8 m"));
  assert.ok(note?.includes("1,30–2,00 m") && note.includes("10 × 6 m") && note.includes("0–2,00 m"));
  assert.ok(section.visit.links.some(link => link.url === facts));
  const wrong = (await replay("wrong", { facilities: first.venues })).venues[0].sections[0];
  const outage = (await replay("outage", { facilities: first.venues })).venues[0].sections[0];
  assert.ok(!wrong.visit.notes.includes(note));
  assert.ok(outage.visit.notes.includes(note));
  assert.deepEqual(outage.hours, section.hours);
});

test("Simstadion fixed tower is distinguished from a springboard and remains exact to the outdoor venue", () => {
  const v = { id: "simstadion", name: "Simstadion", url: "https://www.medley.se/simstadion/", environment: "outdoor" };
  const page = (label, attrs = "", canonical = v.url, title = "Simstadion UTEBAD", extra = "") =>
    site([], canonical, extra).replace('</ul></header>', '<li ' + attrs + '><i class="icon-diving-board"></i><span title="' + label + '">' + label + '</span></li></ul></header>').replace('<ul class="feature-list">','<h1>' + title + '</h1><ul class="feature-list">');
  const parse = (html, venue = v) => parseMedley(venue, html, week, "", date, checkedAt).sections[0].amenities.divingTower;
  assert.deepEqual(parse(page("Hopptorn & trampolin")), {available:true,source:{url:v.url,checkedAt}});
  assert.equal(parse(page("Trampolin"))?.available, undefined);
  assert.equal(parse(page("Hopptorn & trampolin","hidden"))?.available, undefined);
  assert.equal(parse(page("Hopptorn & trampolin",'style="display: none"'))?.available, undefined);
  assert.equal(parse(page("Hopptorn & trampolin","",v.url,"Annan anläggning"))?.available, undefined);
  assert.equal(parse(page("Hopptorn & trampolin"), {...v, environment:"indoor"})?.available, undefined);
});


test("Simstadion exact Medley importer publishes the outdoor rest deck with shared municipality identity and no second owner read", async () => {
  const root = "https://www.medley.se/simstadion/", facts = root + "bad/", dmo = "https://visitvarberg.se/uppleva/simstadion";
  const time = "2027-01-01T20:30:00Z";
  const text = "Stort soldäck och stora grönområden så här finns det gott om plats att solbada, fika eller läsa.";
  const page = (url, title, heading, body) => `<head><title>${title}</title><link rel="canonical" href="${url}"></head><main><h1>${heading}</h1><p>${body}</p></main>`;
  const fixtureIds = Array.from({length: 12}, (_, i) => "fixture-" + i);
  const other = "https://www.medley.se/solna-simhall/";
  const directory = '<div class="region"><h4>Stor-Stockholm</h4>' + [...fixtureIds, "solna-simhall"].map(id =>
    `<a href="/${id}/">${id === "solna-simhall" ? "Solna simhall" : id}</a>`).join("") + '</div><div class="region"><h4>Varberg</h4><a href="/simstadion/">Simstadion</a></div>';
  const swimWeek = '<table><tbody><tr><td>Simhall</td>' + '<td>10:00–18:00</td>'.repeat(7) + '</tr></tbody></table>';
  const refresh = async ({valid = true, address = "Strandgatan 23", transport = false, previous, stamp = time} = {}) => {
    const reads = [];
    const result = await importMedley(async url => {
      reads.push(url);
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url === root) return site([], root).replace("Gatan 1", address);
      if (url === root + "oppettider/") return swimWeek;
      if (url === other + "oppettider/") return week;
      if (url === other) return site([], other);
      if (url === facts) {
        if (transport) throw new Error("Owner article unavailable");
        return page(facts, "Bad i Simstadion – Medley", "Bad & upplevelser i Varberg", text);
      }
      if (url === dmo) return page(dmo, "Simstadion | Visit Varberg", "Simstadion", valid ? text : "Stort grönområde.");
      throw new Error("Unavailable synthetic fixture");
    }, async (url, run) => {
      if (url.includes("/fixture-")) return undefined;
      try { return await run(); } catch { return undefined; }
    }, previous, stamp, stamp.slice(0, 10));
    return { venues: result.venues, reads };
  };
  const clean = await refresh({valid: false}), added = await refresh();
  const before = clean.venues.find(f => f.id === "medley-simstadion"), after = added.venues.find(f => f.id === "medley-simstadion");
  assert.ok(before && after);
  const section = after.sections[0];
  assert.deepEqual({id: section.id, name: section.name, address: section.address, website: section.website, environment: section.environment,
    municipality: after.municipality, operator: after.operator},
  {id: "medley-simstadion", name: "Simstadion", address: "Strandgatan 23", website: root, environment: "outdoor", municipality: "Varberg", operator: "Medley"});
  assert.equal(after.municipalityCode, undefined, "normal catalogue geography assignment remains later");
  assert.equal(before.sections[0].amenities.relaxArea?.available, undefined);
  assert.equal(section.amenities.relaxArea.available, true);
  assert.deepEqual(section.amenities.relaxArea.source, {url: facts, checkedAt: time});
  assert.equal(section.amenities.relaxArea.validTo, "2027-06-30");
  assert.match(section.amenities.relaxArea.guidance, /soldäck/u);
  assert.ok(section.visit.notes.includes(section.amenities.relaxArea.guidance));
  assert.ok(section.visit.links.some(l => l.url === dmo));
  assert.equal(added.reads.filter(url => url === facts).length, clean.reads.filter(url => url === facts).length);
  assert.equal(added.reads.filter(url => url === dmo).length, 1);
  assert.ok(added.venues.some(f => f.id === "medley-solna-simhall"));
  assert.deepEqual(added.venues.filter(f => f.id !== after.id), clean.venues.filter(f => f.id !== before.id));
  const stripped = structuredClone(after);
  delete stripped.sections[0].amenities.relaxArea;
  stripped.sections[0].visit = before.sections[0].visit;
  assert.deepEqual(stripped, before);
  const wrong = await refresh({address: "Strandgatan 24"});
  assert.equal(wrong.venues.find(f => f.id === after.id).sections[0].amenities.relaxArea?.available, undefined);
  assert.equal(wrong.reads.filter(url => url === dmo).length, 0);
  const later = "2027-01-03T20:30:00Z";
  const outage = await refresh({transport: true, previous: {facilities: added.venues}, stamp: later});
  assert.deepEqual(outage.venues.find(f => f.id === after.id).sections[0].amenities.relaxArea, section.amenities.relaxArea);
  const contradicted = await refresh({valid: false, previous: {facilities: added.venues}, stamp: later});
  assert.equal(contradicted.venues.find(f => f.id === after.id).sections[0].amenities.relaxArea?.available ?? null, null);
  const independent = structuredClone(added.venues);
  independent.find(f => f.id === after.id).sections[0].amenities.relaxArea = {available: false, source: {url: root, checkedAt: time}};
  const retained = await refresh({previous: {facilities: independent}, stamp: later});
  assert.deepEqual(retained.venues.find(f => f.id === after.id).sections[0].amenities.relaxArea, {available: false, source: {url: root, checkedAt: time}});
  assert.equal(retained.reads.filter(url => url === dmo).length, 0);
});
