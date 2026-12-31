import test from "node:test";
import assert from "node:assert/strict";
import { collectVerifiedSwedishFilters } from "../scripts/swedish-verified-visitor-filters.mjs";
const now = "2026-12-31T15:22:00Z";
const later = "2027-01-01T10:00:00Z";
const p = s => "<p>" + s + "</p>";
const page = (url, heading, title, body) => '<title>' + title + '</title><link rel="canonical" href="' + url + '"><main><h1>' + heading + '</h1>' + body + '</main>';
const facility = (id, pools) => ({ id, sections: [{ id, pools, amenities: {} }] });
async function collect(f, pages, previous, at = now) {
  return (await collectVerifiedSwedishFilters(f, previous, at, async url => {
    if (!pages.has(url)) throw new Error("Offline");
    return pages.get(url);
  }, async (_, read) => read(), at.slice(0, 10))).sections[0];
}

test("Kungsör, Bålsta and Holjebadet preserve named water evidence and qualifiers", async () => {
  const cases = [
    { id: "kungsors-badhus", name: "Bassäng", length: 16,
      url: "https://kungsor.se/uppleva-och-gora/simma-och-bada/badhuset/om-badhuset.html",
      heading: "Om badhuset", title: "Om badhuset - Kungsörs kommun",
      text: "Bassängen i badhuset är 6x16 m, vattendjupet 1,50 m till 3 m och vattnet håller en temperatur på 26-27 grader året om.", expected: [26, 27] },
    { id: "medley-balsta-simhall", name: "Rehabbassängen",
      url: "https://www.habo.se/uppleva-och-gora/balsta-simhall/trana/vattengympa.html", heading: "Vattengympa",
      title: "Vattengympa - Håbo", text: "Passen hålls i rehabbassängen, där vattentemperaturen är cirka 34 grader.", approx: 34 },
    { id: "holjebadet", name: "Varmvattenbassäng",
      url: "https://olofstrom.se/uppleva-och-gora/idrott-motion-och-friluftsliv/holjebadet/simundervisning",
      heading: "Simundervisning", title: "Simundervisning - Olofström",
      text: "Babysim är startskottet för ett underbart äventyr i vattnet med ditt barn. Vattnet i vår varmvattenbassäng håller 34 grader och omfamnar, masserar.", expected: [34, 34] },
  ];
  for (const { id, name, length, url, heading, title, text, expected, approx } of cases) {
    const input = facility(id, [{ name, length, kind: "teaching" }, { name: "Annan bassäng", kind: "lap" }]);
    const html = page(url, heading, title, p(text));
    const verified = await collect(input, new Map([[url, html]]));
    assert.deepEqual(verified.pools[0].temperature, expected);
    assert.equal(verified.pools[0].temperatureApproximate, approx);
    assert.deepEqual(verified.pools[0].temperatureSource, { url, checkedAt: now });
    assert.equal(verified.pools[1].temperatureSource, undefined);
    for (const invalid of [html.replace(url, url + "-other"), html.replace(text, "Temperatur ej publicerad.")]) {
      assert.equal((await collect(input, new Map([[url, invalid]]))).pools[0].temperatureSource, undefined);
      assert.deepEqual((await collect(input, new Map([[url, invalid]]), verified, later)).pools[0], verified.pools[0]);
    }
  }
});

test("Säffle's public bassin page preserves 50 m and multibasin readings independently", async () => {
  const id = "saffle-simhall", url = "https://saffle.se/uppleva-och-gora/idrott-friluftsliv-och-lek/saffle-simhall/bassanger.html";
  const first = "I 50-metersbassängen kan du motionsträna och simma många längder. Ta rampen ner i vattnet. Bassängen går från 1,2-3,8 meters djup och är uppvärmd till 28 grader.";
  const second = "Multibassängen bjuder in till lek och rörelse och standarddjupet är 100 centimeter. Bassängens golv går att sänka ner till 1.8 meters djup och är uppvärmd till mellan 30-34 grader.";
  const html = page(url, "Våra bassänger", "Bassänger - Säffle kommun", '<div class="pagecontent">' + p(first) + p(second) + "</div>");
  const input = facility(id,[{ name:"Delbar 50-metersbassäng",length:50,kind:"lap" },
    { name:"Multibassängen",length:12.5,kind:"teaching" },{ name:"Leklandet",kind:"leisure" }]);
  const out = await collect(input,new Map([[url,html]]));
  assert.deepEqual(out.pools.map(pool=>pool.temperature),[[28,28],[30,34],undefined]);
  const changed=await collect(input,new Map([[url,html.replace(second,"")]]),out,later);
  assert.equal(changed.pools[0].temperatureSource.checkedAt,later);
  assert.equal(changed.pools[1].temperatureSource.checkedAt,now);
  assert.equal(changed.pools[2].temperatureSource,undefined);
});

test("Lagunen course operator's exact pool identity must survive before refreshing 32 degrees", async () => {
  const id = "oasen-sim-och-ishall", url = "https://aquabarn.se/project/oasen-kungalv/";
  const heading = "Oasen Kungälv – Lagunen, varmbassäng", title = "Babysim & simskola Oasen Kungälv | Aqua Barn";
  const html=page(url,heading,title,"<ul><li>32 grader i vattnet</li><li>Bassängdjup 80–140 cm</li></ul>");
  const input=facility(id,[{name:"Lagunen",kind:"teaching"},{name:"25-metersbassängen",length:25,kind:"lap"}]);
  const out=await collect(input,new Map([[url,html]]));
  assert.deepEqual(out.pools[0].temperature,[32,32]);
  assert.equal(out.pools[1].temperatureSource,undefined);
  for(const invalid of [html.replace("Lagunen","Annat bad"), html.replace("80–140","90–150"),html.replace("<li>32","<li hidden>32")]){
    assert.equal((await collect(input,new Map([[url,invalid]]))).pools[0].temperatureSource,undefined);
  }
});

test("Nolhaga publishes actual tower and separately operated gym, not unrelated neighboring offers", async () => {
  const id = "nolhaga-parkbad", motion="https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/motionssim/",
    gym="https://www.friskis.com/sv-se/alingsas/nolhagahallen";
  const towerText="Nolhaga Parkbad har två 25-metersbassänger. Bassängen Mjörn är en tävlings-, tränings- och motionsbassäng med sex banor. Djupet varierar. Bassängen är utrustad med en 1-meterssvikt och ett 3-meters hopptorn.";
  const gymText="2011 flyttade vi några hundra meter till Nolhagahallen och erbjuder sedan dess en fullvärdig träningsanläggning med ett modernt och välutrustat gym samt fyra salar för gruppträning.";
  const entry="Övriga tider när Nolhaga Parkbads huvudentré är stängd används dörren till vänster, mot Nolhagaskolan, för entré till Friskis&Svettis Alingsås.";
  const pages=new Map([[motion,page(motion,"Motionssim","Motionssim - Alingsås kommun",p(towerText))],
    [gym,page(gym,"Nolhagahallen","Gym Nolhagahallen",p(gymText)+p(entry))]]);
  const input=facility(id,[]);
  const out=await collect(input,pages);
  assert.deepEqual(out.amenities.divingTower,{available:true,source:{url:motion,checkedAt:now}});
  assert.deepEqual(out.amenities.gym,{available:true,source:{url:gym,checkedAt:now}});
  assert.ok(out.visit.notes.some(note=>note.includes("separat träningskort")));
  const wrong=new Map(pages);
  wrong.set(motion,pages.get(motion).replace("3-meters hopptorn","3-meterssvikt"));
  wrong.set(gym,pages.get(gym).replace("Nolhaga Parkbads huvudentré","Annan entré"));
  const absent=await collect(input,wrong);
  assert.equal(absent.amenities.divingTower,undefined);
  assert.equal(absent.amenities.gym,undefined);
});
