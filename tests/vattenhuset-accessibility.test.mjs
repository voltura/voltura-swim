import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { vattenhusetAccessibility } from "../scripts/vattenhuset.mjs";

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
