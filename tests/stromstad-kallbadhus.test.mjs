
import { load } from "cheerio";
import test from "node:test";
import assert from "node:assert/strict";
import {parseStromstadKallbadhus} from "../scripts/stromstad-kallbadhus.mjs";

const url = "https://www.stromstad-bad.se/kallbadhus/", source={url,checkedAt:"2026-12-13T08:00:00Z"};
const venue={groups:[{label:"Sommarbad",kind:"swim"},{label:"Vinterbad med bastu",kind:"swim"}]};
const card=(title,rows)=>'<div class="q_elements_item_content"><h3>'+title+'</h3>'+rows.map(r=>'<p>'+r+'</p>').join("")+'</div>';
const html='<title>Kallbadhus - Strömstads Badanstalt</title><link rel="canonical" href="'+url+'"><h1>Kallbadhus</h1>'+
    card("Sommarbad",["Öppet Juni – Juli – Augusti","Mån – Fre 09.00 – 19.00","Lördag 10.00 – 16.00","Söndag 10.00 – 17.00","Fri entré!"])+
    card("Vinterbad med bastu",["Uppehåll under juni-juli-augusti","Bastu med salta bad!","Alkoholförbud råder.","Tisdagar kl. 15.00 – 20.00","Torsdagar kl. 15.00 – 20.00","Söndagar kl. 11.00 – 16.00","Pris: 60 kr / Alt. årskort 1200 kr"])+
    card("Bastu",["Juni-Juli-Augusti, endast efter Kallbadhusets ordinarie öppettid.","Hyra av 1 st. bastu: 1500 kr – 3 timmar – Upp till 12 personer"]);

test("Strömstad keeps free summer bathing separate from winter sauna and private hire",()=>{
    const [summer,winter]=parseStromstadKallbadhus(load(html),venue,source,"2026-12-13").hours;
    assert.deepEqual([summer.validFrom,summer.validTo,winter.validFrom,winter.validTo],["2027-06-01","2027-08-31","2026-09-01","2027-05-31"]);
    assert.deepEqual(summer.week[0],[{start:540,end:1140}]);assert.deepEqual(summer.week[5],[{start:600,end:960}]);
    assert.deepEqual(winter.week,[[],[{start:900,end:1200}],[],[{start:900,end:1200}],[],[],[{start:660,end:960}]]);
    const x = parseStromstadKallbadhus(load(html),venue,source,"2026-12-13").exceptions;
    assert(x.some(item => item.from === "2026-12-24" && item.unconfirmed && item.kind === "swim" && item.label === winter.label));
    assert.equal(parseStromstadKallbadhus(load(html),venue,source,"2027-06-01").hours[1].validFrom,"2027-09-01");
    assert.equal(parseStromstadKallbadhus(load(html),venue,source,"2027-09-01").hours[0].validFrom,"2028-06-01");
    for(const bad of [html.replace("Fri entré!","Endast medlemmar"),html.replace("Uppehåll under juni-juli-augusti","Uppehåll juli–augusti"),html.replace("<h1>Kallbadhus","<h1>Simhall"),html.replace("15.00 – 20.00","15.00 – 28.00")])
        assert.throws(()=>parseStromstadKallbadhus(load(bad),venue,source,"2026-12-13"));
});
