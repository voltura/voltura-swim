import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { parseRegistered } from "../scripts/registered.mjs";
import { vattenhusetAccessibility, vattenhusetBabysim } from "../scripts/vattenhuset.mjs";

test("Vattenhuset verifies the location's accessibility symbol and retains published stair directions", () => {
  const url = "https://vattenhuset.com/vara-anlaggningar/alvsjo";
  const label = "Denna anläggning är anpassad för personer med funktionsnedsättning.";
  const page = (icon, title, caption) => load('<link rel="canonical" href="' + url + '"><ul class="list-symbols"><li><span title="' +
    title + '"><i class="' + icon + '"></i></span><div class="symbol-desc">' + caption + '</div></li></ul>' +
    '<div class="content"><p><strong>Entré</strong></p><p>En trappa upp och en trappa ned. För kod kontakta receptionen.</p></div>');
  const yes = page("fa-wheelchair", label, label);
  assert.match(vattenhusetAccessibility(yes, url).description, /anpassad för personer.*En trappa upp och en trappa ned\.$/u);
  assert.equal(vattenhusetAccessibility(yes, url + "-annan"), undefined);
  assert.equal(vattenhusetAccessibility(page("fa-child", label, label), url).description, "");
  assert.equal(vattenhusetAccessibility(page("fa-wheelchair", label, "Denna anläggning är inte anpassad."), url).description, "");
  assert.equal(vattenhusetAccessibility(load('<link rel="canonical" href="' + url + '"><p>Hela anläggningen är i ett plan.</p>'), url).description, "");
});

test("Vattenhuset requires the named location page and keeps class times out of public hours", () => {
  const url = "https://vattenhuset.com/vara-anlaggningar/sickla-curanten";
  const venue = { id: "vattenhuset-sickla", name: "Vattenhuset Sickla", operator: "Vattenhuset", municipalityCode: "0182",
    format: "factsOnly", reservationOnly: true, requiredSourceHeading: "Sickla-Curanten", url };
  const page = (canonicalUrl, title) => `<link rel="canonical" href="${canonicalUrl}">
    <nav><a href="${url}">Sickla-Curanten</a></nav><h1>${title}</h1>
    <div class="content"><p>Vattenträning tisdag 18.00–18.45.</p></div>`;
  const parse = html => parseRegistered(venue, html, html, "2026-12-03", "2026-12-03T11:00:00Z").sections[0];
  const section = parse(page(url, venue.requiredSourceHeading));
  assert.equal(section.sources.facts.url, url);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(section.hours, []);

  assert.throws(() => parse(page("https://vattenhuset.com/andra-aktiviteter", "Andra aktiviteter")), /Unrecognized facility page/u);
  assert.throws(() => parse(page(url, "Andra aktiviteter")), /Unrecognized facility page/u);
  assert.throws(() => parse(page("https://vattenhuset.com/vara-anlaggningar/tyreso", venue.requiredSourceHeading)), /Unrecognized facility page/u);
});

test("one Vattenhuset course template verifies the exact venue, not the operator menu", () => {
  const slugs = [["vasastan", "Vasastan"], ["hammarby-sjostad", "Hammarby Sjöstad"], ["alvsjo", "Älvsjö"],
    ["ostermalm", "Östermalm"], ["solnabergshamra", "Solna/Bergshamra"], ["tyreso", "Tyresö"],
    ["saltskogsodertalje", "Saltskog/Södertälje"]];
  for (const [slug, label] of slugs) {
    const url = "https://vattenhuset.com/vara-anlaggningar/" + slug;
    const html = `<head><link rel="canonical" href="${url}"></head><nav>Babysimskola</nav>
      <div class="column"><h1>${label}</h1><div class="content">
      <p><strong>Kursutbud</strong></p><p>Här har vi kurserna babysimsimskola nybörjare till 3, miniplask och simskola.</p>
      </div></div>`;
    assert.equal(vattenhusetBabysim(load(html), url), true);
    assert.equal(vattenhusetBabysim(load(html.replace(label, "En annan anläggning")), url), undefined);
    assert.equal(vattenhusetBabysim(load(html.replace("babysimsimskola nybörjare till 3, ", "")), url), undefined);
    assert.equal(vattenhusetBabysim(load(html), url + "-annan"), undefined);
  }
});
