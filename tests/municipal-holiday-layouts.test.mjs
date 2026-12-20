import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseRegistered } from "../scripts/registered.mjs";

const registry = JSON.parse(await readFile(new URL("../data/registered-venues.json", import.meta.url), "utf8"));
const read = (id, html, date = "2026-12-20", prior) => {
  const venue = registry.find(v => v.id === id);
  return parseRegistered(venue, html, html, date, date + "T12:00:00Z", undefined, prior).sections[0];
};

test("Holjebadet's December edition distinguishes reception, public swimming and 16+ relax", () => {
  const weekdays = ["söndag","måndag","tisdag","onsdag","torsdag","fredag","lördag"];
  const rows = Array.from({length: 21}, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 21 + i));
    const label = date.getUTCDate() + "/" + (date.getUTCMonth() + 1) + " " + weekdays[date.getUTCDay()];
    const cells = i === 3 ? ["Stängt","Stängt","Stängt","Stängt","Stängt"]
      : ["11.00-14.00","11.00-15.00",i === 1 ? "06.00-08.00" : i === 16 ? "" : "-", "09.00-15.00","09.00-16.00"];
    return "<tr><td>"+label+"</td>"+cells.map(t=>"<td>"+t+"</td>").join("")+"</tr>";
  });
  const html = `<main><div class="olof-expandable-box"><h3>Jullovsöppettider</h3>
    <table><tr><th></th><th>Reception</th><th>Bad</th><th>Relaxsim 16-årsgräns</th><th>Bastu och IR-Bastu</th><th>Gym</th></tr>
    ${rows.join("")}</table></div><p>Uppdaterad: 20 december 2026</p></main>`;
  const s = read("holjebadet", html);
  const on = (d, label) => s.exceptions.find(x => x.from === d && x.label === label);
  assert.equal(s.exceptions.length, 63);
  assert.deepEqual(on("2026-12-21", "Reception").intervals, [{start:660,end:840}]);
  assert.deepEqual(on("2026-12-21", "Allmänbad").intervals, [{start:660,end:900}]);
  assert.deepEqual(on("2026-12-22", "Relaxsim").intervals, [{start:360,end:480,restricted:true,note:"Från 16 år"}]);
  assert.deepEqual(on("2026-12-24", "Allmänbad").intervals, []);
  assert.equal(on("2027-01-06","Relaxsim").unconfirmed, true);
  assert.throws(() => read("holjebadet", html.replace(rows[5], rows[6])), /Invalid Holjebadet Christmas date/u);
  assert.throws(() => read("holjebadet", html.replace("<h3>Jullovsöppettider</h3>", ""), "2026-12-21", s),
    /Missing previously verified Holjebadet Christmas edition/u);
  assert.throws(() => read("holjebadet", html.replace("06.00-08.00", ""), "2026-12-21", s),
    /Missing previously verified Holjebadet Relaxsim hours on 2026-12-22/u);
  assert.equal(read("holjebadet", html, "2026-12-21", s).exceptions.length, 63);
  assert.throws(() => read("holjebadet", html.replace("Uppdaterad: 20 december 2026", "Uppdaterad: 20 december 2025")), /Unconfirmed/u);
});

test("Kaskad reads adjacent sentences in the published holiday notice without losing the cutoff", () => {
  const week = ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"]
    .map(day=>`<tr><th>${day}</th><td>10.00–18.00</td></tr>`).join("");
  const html = `<main><h1>Öppettider badhuset Kaskad</h1><div class="pagecontent"><h2>Ordinarie öppettider</h2>
    <table>${week}</table><ul><li>Uppstigning ur bassängen 30 minuter före badhusets stängning.</li></ul>
    <h2>Öppettider under jul-, nyårs- och trettondagshelgerna</h2>
    <p><strong>21 december–6 januari 2027</strong> har Kaskad öppet klockan 10.00–16.00 varje dag förutom på julafton och juldagen samt nyårsafton och nyårsdagen, då det är stängt. Tänk på att tiderna för gamla och nya terapibassängen samt tiderna för egenträning följer öppettiderna.Från och med 7 januari 2027 gäller våra ordinarie öppettider.</p></div></main>`;
  const result = read("badhuset-kaskad", html);
  assert.equal(result.exceptions.length,17);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2026-12-24").intervals,[]);
  assert.deepEqual(result.exceptions.find(x=>x.from==="2027-01-06").intervals,[{start:600,end:930}]);
  assert.throws(()=>read("badhuset-kaskad", html.replace("7 januari 2027","8 januari 2027")), /Conflicting Kaskad/u);
});

test("Nybro accepts the new dated board but never treats reservations as drop-in", () => {
  const names = ["Söndag","Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag"];
  const special = new Map([
    [3,"Julafton"],[4,"Juldagen"],[5,"Annandag jul"],[10,"Nyårsafton"],[11,"Nyårsdagen"],
    [15,"Trettondagsafton tisdag"],[16,"Trettondedag jul onsdag"],
  ]);
  const published = Array.from({length:21},(_,i)=>{
    const date=new Date(Date.UTC(2026,11,21+i));
    const label=(special.get(i) ?? names[date.getUTCDay()]) + " " + date.getUTCDate()+"/"+(date.getUTCMonth()+1);
    const head=[0,7,14].includes(i)?`<h2>Vecka ${[52,53,1][i/7]}</h2>`:"";
    const note=i===1?"<p>Motionssim/frisim från kl. 10:00</p><p>Familjebad öppnar 12:30 pga Babysim</p>":"";
    const day=i===5||i===11?"<p>STÄNGT</p>":`<p>Badpass 1 kl. 12:30-15:00</p>${i===3?"":"<p>Drop in mellan kl. 15:00-17:00</p>"}<p><a href="https://nybrosimhall.goactivebooking.com/service-categories/3">Boka badpass</a></p>`;
    return head+`<p>${label}</p>`+note+day+"<hr>";
  }).join("");
  const box=(label,content)=>`<button class="faq-button">${label}</button><div class="faq_answer">${content}</div>`;
  const week=names.map(day=>`<p>${day}: 10:00-18:00</p>`).join("");
  const html=`<head><link rel="canonical" href="https://nybrosimhall.se/oppettider/"></head><main id="mainContent"><h1>Öppettider</h1>
     <ul><li>Kassan stänger 60 minuter innan badet.</li></ul>
     ${box("Jullovs öppettider vecka 52-1", "<h2></h2>" + published)}
     ${box("Receptionstider",week+"<h2>Vecka 52</h2><p>Måndag: 01:00-02:00</p>")}
     ${box("Stora bassängen","<h3>Motionssim</h3>"+week+"<h3>Frisim</h3>"+week)}
     ${box("Familjebad",week)}
     ${box("Avvikande tider","<p>Juldagen 25 december: 10:00-14:00</p><h2>2027</h2>")}
     </main>`;
  const section=read("nybro-simhall",html);
  const day=(date,label)=>section.exceptions.find(x=>x.from===date&&x.label===label);
  assert.deepEqual(section.hours[0].week[0],[{start:600,end:1080}]);
  assert.deepEqual(day("2026-12-21","Simhallens avvikande tider").intervals,[{start:900,end:1020}]);
  assert.equal(day("2026-12-21","Motionssim").unconfirmed,true);
  assert.equal(day("2026-12-24","Simhallens avvikande tider").unconfirmed,true);
  assert.equal(day("2026-12-25","Simhallens avvikande tider").unconfirmed,true);
  assert.ok(section.notices.some(n=>n.from==="2026-12-25"&&n.text.includes("Olika stängningstider")));
  assert.ok(section.notices.some(n=>n.from==="2026-12-22"&&n.text.includes("Familjebadet börjar 12.30")));
  assert.deepEqual(day("2026-12-26","Simhallens avvikande tider").intervals,[]);
  assert.throws(()=>read("nybro-simhall",html.replace("Familjebad öppnar 12:30 pga Babysim","Familjebad öppnar senare")), /Unrecognized Nybro/u);
  const omitDetail = html.replace("<p>Motionssim/frisim från kl. 10:00</p><p>Familjebad öppnar 12:30 pga Babysim</p>", "");
  assert.throws(()=>read("nybro-simhall",omitDetail,"2026-12-20",section), /Missing previously verified Nybro programme details/u);
  const omitDropIn = html.replace("<p>Drop in mellan kl. 15:00-17:00</p>", "");
  assert.throws(()=>read("nybro-simhall",omitDropIn,"2026-12-20",section), /Missing previously verified Nybro programme details/u);
  const explicitClosure = html.replace(/(<p>Måndag 21[/]12<[/]p>).*?<hr>/u, "$1<p>Stängt</p><hr>");
  const closed=read("nybro-simhall",explicitClosure,"2026-12-20",section);
  assert.deepEqual(closed.exceptions.find(x=>x.from==="2026-12-21"&&x.label==="Simhallens avvikande tider").intervals, []);
});

test("Aquarena accepts the municipal caption change and never treats Monday cashier hours as swimming", () => {
  const days=["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"];
  const weekly=days.map((day,i)=>`<tr><th>${day}</th><td>${i===0?"Stängt för bad.<br>Kassan öppen 08.30-19.30.":"09.30-16.00"}</td></tr>`).join("");
  const html=`<main><div class="sv-text-portlet-content"><table><caption>Ordinarie öppettider</caption>
    <tr><th>Dag</th><th>Öppet</th></tr>${weekly}</table>
    <p>Kassan stänger en timme innan sluttid.</p><p>Bassängerna stänger 30 minuter innan sluttid.</p>
    <table><caption>Öppettider helgdagar och högtider</caption><tr><th>Helgdag</th><th>Öppet</th></tr>
      <tr><th>Julafton</th><td>Stängt</td></tr><tr><th>Trettondagen</th><td>09.30-14.30</td></tr></table></div></main>`;
  const result=read("aquarena-soderhamn",html);
  assert.deepEqual(result.hours.map(x=>x.week[0]),[[],[]]);
  assert.deepEqual(result.hours.map(x=>x.week[1]),[[{start:570,end:900}],[{start:570,end:930}]]);
  assert.deepEqual(result.exceptions.filter(x=>x.from==="2027-01-06").map(x=>x.intervals),
    [[{start:570,end:810}],[{start:570,end:840}]]);
  assert.throws(()=>read("aquarena-soderhamn",html.replace("Ordinarie öppettider","Reception")), /Missing Aquarena hours/u);
  const partial=html.replace(/<tr><th>Trettondagen.*?<[/]tr>/u, "");
  assert.throws(()=>read("aquarena-soderhamn",partial,"2026-12-21",result),
    /Missing previously verified Aquarena holiday or term hours/u);
  const revised=read("aquarena-soderhamn",html.replace("09.30-14.30","09.30-15.30"),"2026-12-21",result);
  assert.deepEqual(revised.exceptions.filter(x=>x.from==="2027-01-06").map(x=>x.intervals),
    [[{start:570,end:870}],[{start:570,end:900}]]);
});
