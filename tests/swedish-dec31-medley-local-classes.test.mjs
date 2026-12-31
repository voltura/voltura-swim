import test from "node:test";
import assert from "node:assert/strict";
import {parseMedley} from "../scripts/medley.mjs";
const url="https://www.medley.se/rasslabadet/", stamp="2026-12-31T12:00:00Z";
const venue={id:"rasslabadet",url,name:"Råsslabadet",environment:"indoor"};
const home=(heading="Råsslabadet i Kolmården SIMSKOLA",temp="28",school="Simskola & Simkurser",story="Medley driftar Råsslabadet sedan december 2024. Råsslabadet har en multibassäng, ett litet fik och bastu. Här bedrivs simskolor på vardagar och helger.")=>
  '<script type="application/ld+json">{"geo":{"latitude":59,"longitude":18},"address":{"streetAddress":"Gatan 1"}}</script>'
  + '<link rel="canonical" href="'+url+'"><header class="header-v2-facility-hero"><h1>'+heading+'</h1><ul class="feature-list">'
  + '<li><i class="icon-temperature"></i><span title="°C">'+temp+'</span></li><li><i class="icon-swim-school"></i><span title="Simskola & Simkurser">'+school+'</span></li></ul></header><p>'+story+'</p>';
const opening='<table><tbody><tr><td>Simhall</td>'+ '<td><time datetime="10:00">10:00</time>–<time datetime="15:00">15:00</time></td>'.repeat(7)+'</tr></tbody></table>';
const info=(length=16)=>'<link rel="canonical" href="'+url+'tillganglighetsinformation-rasslabadet/"><main><h1>Tillgänglighetsinformation Råsslabadet</h1><p>Efter att du har passerat duschrummen når du simhallen. Här finns en '+length+'-metersbassäng vars djup är mellan 90 cm till 1,5 m.</p></main>';
const read=(page=home(), facts=info())=>parseMedley(venue,page,opening,facts,"2026-12-31",stamp).sections[0];
test("Råssla’s exact marketed temperature belongs only to its single 16 m basin; course badge requires local witness",()=>{
 const section=read();
 assert.deepEqual(section.pools[0].temperature,[28,28]);
 assert.equal(section.pools[0].temperatureSource.url,url);
 assert.deepEqual(section.amenities.classes,{available:true,source:{url,checkedAt:stamp}});
 assert.equal(read(home("Wrong facility")).pools[0].temperature,undefined);
 assert.equal(read(home(undefined,"28-34")).pools[0].temperature,undefined);
 assert.equal(read(home(),info(25)).pools[0].temperature,undefined);
 assert.notEqual(read(home(undefined,undefined,"Other activity")).amenities.classes.available,true);
});
test("Seasonal Medley course badge and exact local course link do not open a winter pool",()=>{
 const id="simstadion", url2="https://www.medley.se/simstadion/";
 const fixture=home("Simstadion UTEBAD").replaceAll(url,url2)
   .replace('<p>Medley driftar Råsslabadet sedan december 2024. Råsslabadet har en multibassäng, ett litet fik och bastu. Här bedrivs simskolor på vardagar och helger.</p>',
     '<a href="/simstadion/simskola-simkurser/">Alla Simskolor & Kurser</a>');
 const closed='<main><h1>Öppettider Simstadion</h1></main>';
 const readSeasonal=html=>parseMedley({id,url:url2,name:"Simstadion",environment:"outdoor"},html,closed,"","2026-12-31",stamp).sections[0];
 const section=readSeasonal(fixture);
 assert.equal(section.amenities.classes.available,true);
 assert.match(section.visit.notes.join(" "),/Kontrollera säsong och kursbokning/);
 assert.equal(section.closure.text,"Stängt för säsongen");
 assert.notEqual(readSeasonal(fixture.replace("/simstadion/simskola-simkurser/","/else/simskola-simkurser/")).amenities.classes.available,true);
 assert.notEqual(readSeasonal(fixture.replace('class="icon-swim-school"','class="other"')).amenities.classes.available,true);
});
