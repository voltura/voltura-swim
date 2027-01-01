import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { laholmMorningSwim } from "../scripts/laholm-morning-swim.mjs";
const url="https://laholm.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall";
const stamp="2027-01-01T07:30:00Z";
const html=`<head><link rel="canonical" href="/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall"></head><main><h1>Simhall</h1>
<div><h2 id="h-Bokningarvarverksamheter">Bokningar vårverksamheter</h2><p>Verksamheter våren 2027</p></div>
<div class="sv-text-portlet-content"><h2 id="h-Morgoncafe">Morgoncafé</h2>
<p>Morgoncafé har juluppehåll nu och startar igen vecka 3.<br>Tisdagar klockan 7-8 har vi morgoncafé hos oss på Folkhälsocentrum.</p>
<p>Alla är välkomna hit för att umgås och fika. Vi bjuder på kaffe och en macka. Vill du passa på att motionera eller relaxa när du är här så har vi morgonsim klockan 6-8. Då är både bassänger, bastur och friskvårdsgym öppna.</p>
<p>Varmt välkommen!</p></div></main>`;
const parse=(body=html,today="2027-01-01",source={url,checkedAt:stamp})=>laholmMorningSwim(load(body),source,today);
test("Laholm exact January 2027 morning swim restart, separate café time and unknown other opening dates",()=>{
 const group=parse();
 assert.equal(group.validFrom,"2027-01-19");
 assert.equal(group.validTo,"2027-01-19");
 assert.deepEqual(group.week,[null,[{start:360,end:480,note:"Morgonsim (motionssim)"}],null,null,null,null,null]);
 assert.match(group.notes[0],/07.00–08.00, morgonsim 06.00–08.00/);
 assert.equal(group.source.checkedAt,stamp);
 assert.equal(parse(html,"2027-01-20"),undefined);
 assert.equal(parse(html,"2028-01-01"),undefined);
 for(const wrong of [
   html.replace("Verksamheter våren 2027","Verksamheter våren 2026"),
   html.replace("startar igen vecka 3","startar igen vecka 4"),
   html.replace("morgonsim klockan 6-8","morgonsim klockan 7-8"),
   html.replace("Alla är välkomna","Endast medlemmar är välkomna"),
   html.replace('<div class="sv-text-portlet-content">','<div hidden class="sv-text-portlet-content">'),
   html.replace("morgonsim klockan","morgonträning klockan"),
 ])assert.equal(parse(wrong),undefined);
});
