// Concrete, physically documented accessibility features at exact operating venues.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const checkedAt="2027-01-02T12:17:52.000Z",validTo="2027-06-30";
const sta="https://www.stavanger.kommune.no/";
const hund=sta+"kultur-og-fritid/svommehaller/hundvag-svommehall/";
const kver=sta+"kultur-og-fritid/svommehaller/kvernevik-svommehall/";
const image=(slug,num)=>sta+"siteassets/kultur-og-fritid/svommehaller/"+slug+"-svommehall/pt6a"+num+"-kopi.jpg?width=3840&height=2160&rmode=Min&h=8f89e09ca27217e16805041755a47e259e1e9b4caa99d078f3c3f145ad68c2c6";
const hundPic=image("hundvag",1009),kverPic=image("kvernevik",2027);
const sun="https://www.sunnmorsbadet.no/";
const sunarch="https://www.se-arkitektur.no/prosjekter/sunnmorsbadet";
export const photographedAccess156=[
 {sectionId:"no-hundvag-svommehall",website:hund,directory:"https://svom.no/svommehaller",checkedAt,
 destination:["Hundvåg Svømmehall","Stavanger kommune","1103","Hundvåg Svømmehall","Austbøgeilen 35, 4085 Hundvåg","indoor",false],location:[58.9946969,5.7402023],seedPools:[["Hovedbasseng","lap",25]],
 witnesses:[
 {url:hund,checkedAt:"2027-01-02T12:16:00.373Z",digest:"95bf1075db6f32e08a648f8453b56217b0fae5f2489dfe4bb3bbc1bd007423c1",proof:"Current municipal public swimming listing at Austbøgeilen 35, free entry for companion card, current images directly linked from gallery."},
 {url:hundPic,checkedAt:"2027-01-02T12:17:51.993Z",digest:"5bd92490f82adf61107770da639151af1e35c389281052cede3dc2583b599703",bytes:5699365,proof:"Current municipal published full-resolution pool photo clearly shows two wheelchair-symbol-marked doors at pool deck next to women's changing room; no pool lift demonstrated."},
 {url:"https://www.mercell.com/da-dk/m/file/getfile.ashx?id=37470441#page=25",proof:"Municipal original detailed construction document for Hundvåg explicitly specified wet HC changing room. Current owner published photograph corroborates concrete adapted rooms; not a claim about all old tender equipment."}
 ],url:hund,guidance:"Stavanger kommunes egne bilder viser rullestolmerkede dører direkte ved bassengområdet i Hundvåg svømmehall. Kommunens byggedokumentasjon beskriver HC-garderobe, og dagens besøksinformasjon gir gratis adgang for godkjent ledsager. Spør hallen om konkret garderobe, trinnfri adkomst, vannadkomst og nødvendig assistanse. Bassengheis er ikke bekreftet."},
 {sectionId:"no-kvernevik-svommehall",website:kver,directory:"https://svom.no/svommehaller",checkedAt,
 destination:["Kvernevik svømmehall","Stavanger kommune","1103","Kvernevik svømmehall","Traneveien 14, 4048 Hafrsfjord","indoor",false],location:[58.9659907,5.6107241],seedPools:[["Hovedbasseng","lap",25]],
 witnesses:[
 {url:kver,checkedAt:"2027-01-02T12:16:00.313Z",digest:"20ee0fc87d81edeab65b53f619f42694776de67ff523d0906eebb6b2eace3ba6",proof:"Current municipal specific public pool, Traneveien 14, companion card free; current owner photographs explicitly linked from page gallery."},
 {url:kverPic,checkedAt:"2027-01-02T12:17:13.000Z",digest:"bd5497be8733b29cd9d882fc379021a3d54f688be0ac4efdf457851f3107f49d",bytes:5510640,proof:"Full-resolution municipality published pool photo shows adjoining wheelchair-marked room and distinct wheelchair-and-clothes-hanger marked changing room, level with pool deck. No pool lift demonstrated."}
 ],url:kver,guidance:"Stavanger kommunes egne bilder av Kvernevik viser rullestolmerket rom og særskilt merket tilrettelagt garderobe direkte ved bassengområdet. Godkjent ledsager har gratis adgang etter kommunens regler. Avklar aktuell adkomst, garderobe, vannadkomst og eventuell assistanse med hallen. Bildene bekrefter ikke bassengheis."},
 {sectionId:"no-sunnmorsbadet-fosnavag-as",website:sun,directory:"https://badelandene.no/badeland/",checkedAt,
 destination:["Sunnmørsbadet Fosnavåg","Sunnmørsbadet Fosnavåg","1515","Sunnmørsbadet Fosnavåg","Lisjebøvegen 10B, 6091 Fosnavåg","indoor",false],location:[62.333,5.642],
 seedPools:[["Symjebasseng","lap",25],["Velverebasseng","leisure",null],["Bølgjebasseng","leisure",null],["Boblebad","leisure",null],["Barnelagune","leisure",null]],
 witnesses:[
 {url:sunarch,checkedAt:"2027-01-02T12:16:00.171Z",digest:"0f81216919a1f8b9c935b1db1d0e9c4ce47997ab7203328e9663249143961467",proof:"Architect SE's completed 2008–2015 as-built project exact Sunnmørsbadet states new entrance with stairs and elevator, distinguishes second-floor training centre. Only building-level adaptation."},
 {url:sun+"omoss",checkedAt:"2027-01-02T12:16:00.183Z",digest:"174967ec12a62be3a32c3bb09d10304a8d62d19a981cedd9e644def3da58eea8",proof:"Current operator verifies same 6400 m² complex with five pools."},
 {url:sun+"fasilitetar",checkedAt:"2027-01-02T12:16:00.164Z",digest:"ed1baff572513a8b78b018a31b7c25444edbcadabb7a7e4568d57640a8d4b163",proof:"Current operator facility inventory for the same active complex."},
 {url:"https://restaurant.norskesteder.eu/sunnm%C3%B8rsbadet-fosnavag-as/",checkedAt,proof:"Current independent exact venue listing marks wheelchair-accessible entrance, parking and toilet, consistent with as-built entrance adaptation; no lift into water asserted."}
 ],url:sunarch,guidance:"Arkitekten som bygde Sunnmørsbadet, dokumenterer inngangsparti med heis og trapp. En aktuell oppføring for akkurat dette badet angir rullestoltilpasset inngang, parkering og toalett. Dette gjelder bygningsadkomst, ikke bekreftet trinnfri adkomst til alle basseng. Avklar dagens heis, garderobe og vannadkomst med Sunnmørsbadet."},
 {sectionId:"no-langhusbadet",website:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",directory:"https://svom.no/svommehaller",checkedAt:"2027-01-02T12:19:32.000Z",
 destination:["Langhusbadet","Nordre Follo kommune","3207","Langhusbadet","Berghagan 6A","indoor",false],location:[59.760548,10.842152],seedPools:[["Konkurransebasseng","lap",25]],
 witnesses:[
 {url:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",checkedAt:"2027-01-02T12:16:00.426Z",digest:"b67b5019f20c3c15914e322ade16ccbfe7e0cb66f17c996f77d741c5dedbef21",proof:"Current municipality's public pool explicitly provides dedicated HC parking immediately at the venue via back route near Stil Arena; separate family changing room and adjustable floor."},
 {url:"https://ski-svommeklubb.idrettenonline.no/next/p/8479/publikumsbad",checkedAt:"2027-01-02T12:19:30.174Z",digest:"b70899607939445bd18b01e9aa4a4eebff7244e07405a9ab557dc0ebd4138c3c",proof:"Current operating swimming clubs independently confirm on-site HC parking and separate family changing room at the public bath."},
 {url:"https://www.oavis.no/idrettslag-infrastruktur-langhusbadet/vi-testet-nytt-basseng/932258",checkedAt:"2027-01-02T12:19:30.090Z",digest:"04140363d45c89f1314c7ab031063637209a8ab339b8b3cb2c2182c2b4cbf140",proof:"Oppegård Avis independent actual in-person test/photo of the completed new Langhusbadet June2024, specifically documents public floor plan from changing rooms to pool is all on one level, unlike previous Sofiemyr staircase layout."},
 {url:"https://norgeguide.com/nordre-follo/svommebasseng/langhusbadet/",checkedAt:"2027-01-02T12:19:30.408Z",digest:"9a816b10a1b90b443647000d7f4fb79b06cfd2222a202b29ec8d859e0e6b5a25",proof:"Current exact Berghagan 6A directory explicitly states wheelchair-accessible entrance, consistent with current official parking and actual visitor level-plan evidence."}
 ],url:"https://www.oavis.no/idrettslag-infrastruktur-langhusbadet/vi-testet-nytt-basseng/932258",guidance:"Langhusbadet har HC-parkering rett ved badet; kjør inn fra baksiden ved Stil Arena. Oppegård Avis bekreftet ved besøk i ferdig anlegg at garderobe og basseng er på samme plan, og en aktuell oppføring angir rullestoltilpasset inngang. Spør hallen om konkret trinnfri adkomst, tilrettelagt garderobe og hvordan du kommer i vannet. Bassengheis er ikke bekreftet."},
 {sectionId:"no-nordnes-sjobad",website:"https://nordnessjobad.no/",directory:"https://nordnessjobad.no/",checkedAt:"2027-01-02T12:21:25.000Z",
 destination:["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],location:[60.3990252,5.3026143],seedPools:[["25 m basseng","lap",25]],
 witnesses:[
 {url:"https://bitteater.no/arenaer/nordnes-sjobad/",checkedAt:"2027-01-02T12:21:22.164Z",digest:"d338881912f4bddbcc2f3472622de1604db19510836be0ddb03d2b2edcfcf503",proof:"Bergen International Theatre's surveyed physical venue availability at Nordnesparken 30: alternative lift entrance north of main steps, lift 90x120cm descends to pool deck; unisex changing/toilet room with 100cm door directly beside pool, two accessible parking spaces and step-free park access. Venue contact is named ADO arena representative."},
 {url:"https://nordnessjobad.no/",checkedAt:"2027-01-02T12:21:22.370Z",digest:"7164f5cb2671eb7ce6241a5eec82e6189b0e84cf7030b9cc380d06d6d4ad6036",proof:"Current operator page for the public Nordnes sjøbad, outdoor pool and sea bathing."},
 {url:"https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/nordnes-sjobad",checkedAt:"2027-01-02T12:21:24.764Z",digest:"c633f717ebdd43828914aecedd0dadab7ac735ec5abc304ceda049e9b831f8dc",proof:"Current municipal directory confirms exact 25m saltwater outdoor pool and the same municipal park location. This is not a claim about sea entry."}
 ],url:"https://bitteater.no/arenaer/nordnes-sjobad/",guidance:"Bergen Internasjonale Teaters kartlegging av selve Nordnes Sjøbad beskriver alternativ inngang nord for hovedtrappen med heis (90 × 120 cm) ned til bassengområdet, eget omkledningsrom med toalett ved bassenget (100 cm dør) og to HC-plasser. Trinnfri tilkomst finnes via Nordnesparken. Avklar heisdrift, garderobetilgang og vannadkomst med sjøbadet; ingen bassengheis eller sjøbadadkomst er bekreftet."}
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r){const p=s.pools?.map(p=>[p.name,p.kind??null,p.length??null]);return same(s.location,r.location)&&Array.isArray(p)&&(s.poolCount==null||s.poolCount===p.length)&&same(p,r.seedPools);}
export function applyPhotographedAccess156(market,f,s,entry,time){
 const r=photographedAccess156.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r)||!geom(entry.section,r)||!unknown(s.amenities.accessible)||!unknown(entry.section.amenities.accessible))return false;
 s.amenities.accessible={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo,guidance:r.guidance};return true;
}
