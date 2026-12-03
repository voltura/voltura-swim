import { test } from "node:test";
import assert from "node:assert/strict";
import { importMedley, parseMedley } from "../scripts/medley.mjs";

const date = "2026-12-03", checkedAt = date + "T12:00Z";
const venue = { id: "solna-simhall", name: "Solna simhall", url: "https://www.medley.se/solna-simhall/", environment: "indoor" };
const week = "<table><tbody><tr><td>Simhall</td>" + '<td class="closed">Stängt</td>'.repeat(7) + "</tr></tbody></table>";
const site = (labels, url = venue.url, extra = "") => {
  const page = '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>';
  return page + '<link rel="canonical" href="' + url + '"><header class="header-v2-facility-hero"><ul class="feature-list">'
    + labels.map(([label, text = label]) => '<li><span title="' + label + '">' + text + '</span></li>').join("") + "</ul></header>" + extra;
};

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
        <h4>Inne i badhuset</h4><p>Hiss finns till receptionen.</p><h4>Till bassängrummet</h4><p>${poolGuide}</p></main>`;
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
  const refresh = async (today, opening, edition) => {
    const { venues } = await importMedley(async url => {
      if (url.endsWith("/vara-anlaggningar/")) return directory;
      if (url === myrsjo) return site([], myrsjo, "<main><h1>Snart öppnar Myrsjö badhus</h1></main>");
      if (url === myrsjo + "oppettider/") return opening;
      if (url === campaign && edition) return '<link rel="canonical" href="' + campaign + '"><main>'
        + "<p>Du köper medlemskapet nu. Det börjar gälla när Myrsjö Badhus öppnar i februari.</p>"
        + "<ul><li><p>" + edition + "</p></li></ul></main>";
      throw new Error("Source unavailable");
    }, async (_, read) => { try { return await read(); } catch { return undefined; } }, undefined, today + "T12:00Z", today);
    return venues[0];
  };
  const edition = "Erbjudandet gäller 27 november 2026 till 1 februari 2027";
  const before = await refresh(date, "", edition);
  assert.equal(before.upcoming, true);
  assert.deepEqual(before.sections[0].hours, []);
  assert.deepEqual(before.sections[0].notices, [{
    text: "Medley planerar att öppna Myrsjö badhus i februari 2027.", url: campaign, to: "2027-02-28",
  }]);

  for (const [today, replacement] of [[date, undefined], [date, edition.replace("2027", "2026")], ["2027-03-01", edition]]) {
    const unconfirmed = await refresh(today, "", replacement);
    assert.deepEqual(unconfirmed.sections[0].notices, [{ text: "Snart öppnar Myrsjö badhus", url: myrsjo }]);
  }
  const opened = await refresh("2027-02-26", regular, edition);
  assert.equal(opened.upcoming, undefined);
  assert.ok(opened.sections[0].hours.some(group => group.kind === "swim"));
  assert.deepEqual(opened.sections[0].notices, []);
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
