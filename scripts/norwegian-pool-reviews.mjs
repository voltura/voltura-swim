import {andebuDetail130} from "./norwegian-andebu-detail130.mjs";
import {norwegianRegisteredNominal129,norwegianRegisteredNominal130,norwegianRegisteredNominal131,elvetunRegisteredNominal130} from "./norwegian-registered-pools.mjs";
import {solabadetGeometry129} from "./norwegian-solabadet-panels129.mjs";
import { hitraNamedGeometry121, romskogNamedPartial121 } from "./norwegian-hitra-romskog-physical121.mjs";
import {kvinnheradPhysicalReviews} from "./norwegian-kvinnherad-pool-inventory.mjs";
// Individual basin details as shown on the operator page at the listed review date.
export const norwegianPoolReviews = [
  ...norwegianRegisteredNominal129,
  elvetunRegisteredNominal130,
  solabadetGeometry129,
  ...kvinnheradPhysicalReviews, ...norwegianRegisteredNominal130, ...norwegianRegisteredNominal131, hitraNamedGeometry121, romskogNamedPartial121,
  // The regional federation's invitation for 25–26 April 2026 generally
  // describes the same 25m main basin and approximate water temperature,
  // not a real-time measure or the warmer small basins. Current municipal
  // operator's exact three-basin inventory (checked 2027-01-01T13:29:11.024Z,
  // digest 88aad47472a3d3fc052bb87dc7e3d9f9cb12a4b4bef3f8eaf673e37a1c1bbd54)
  // corroborates the exact same competition hall and distinct other pools.
  {sectionId:"no-isbjornhallen",
    website:"https://hammerfest.kommune.no/tjenester/kultur-fritid-friluftsliv/kff/svommehaller/isbjornhallen-svommebasseng/",
    destination:["Isbjørnhallen","Hammerfest kommune","5603","Isbjørnhallen","Meridiangata 8, 9601 Hammerfest","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/April/20260425HammerfestSLKIsbjOrnsvOmI.pdf",
    checkedAt:"2027-01-01T13:29:03.787Z",digest:"65576daec04403de1100f07072de2999c912e7a5dd4d98abc04ea03185f8a363",pdfPage:1,
    pools:[{name:"Stor-bassenget",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Bassenget i Hammerfest er 25 m langt, har kloret ferskvann, 6 baner og bølgebrytende banetau. Vanntemperaturen er ca. 27 °C."}]},

  // The named health warm-water pool is explicitly separate from the
  // public 25m pool on Stavanger's current Tastahallen facility page.
  // Owner health page explicitly gives nominal 33°C; current federation
  // course location independently identifies Tastahallen (Varmtvann).
  // No 2026 hours or general drop-in access transfer; restricted basin.
  {sectionId:"no-tastahallen",
    website:"https://www.stavanger.kommune.no/kultur-og-fritid/svommehaller/tastahallen/",
    destination:["Tastahallen","Stavanger kommune","1103","Tastahallen","Fredtunveien 10","indoor",false],
    url:"https://www.stavanger.kommune.no/helse-og-omsorg/helsehuset-stavanger/apent-tilbud-i-varmtvannsbasseng/",
    checkedAt:"2027-01-01T12:51:27.843Z",digest:"0b5b4bbd7cda82f5521fc206337d6164412dfd33486d85197aa6e311ee25d637",
    inventory:["Hovedbasseng"],
    pools:[{name:"Varmtvannsbasseng (begrenset adgang)",kind:"leisure",restricted:true,add:true,temperatureApproximate:33,
      proof:"Bassenget holder en temperatur på 33 grader."}]},
  // Current operator and Bergen municipal bathing-site directory agree
  // on the nominal temperature of this one heated 25m saltwater basin.
  // Regional tourism describes 29 degrees in an older summary; the
  // operator's own present stated nominal value is not a live reading.
  {sectionId:"no-nordnes-sjobad",website:"https://nordnessjobad.no/",
    destination:["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],
    url:"https://nordnessjobad.no/om-nordnes-sjobad/",checkedAt:"2027-01-01T11:43:57.341Z",
    digest:"c6c7ac57bf60c0f2022e3afd6aa7eada88f7095272dba52cd4cda25a14cb57d7",
    pools:[{name:"25 m basseng",length:25,kind:"lap",temperatureApproximate:30,
      proof:"Dette er et utendørs oppvarmet 25-meters saltvannsbasseng som holder deilige 30 grader"}]},
  // Current municipal inventory: exact four named school/public halls,
  // same historically recorded 25m main basin. Add only published widths
  // and depth limits, preserving independent admission, temperature and hours.
  {sectionId:"no-garnes",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Garnes svømmehall","Bergen kommune","4601","Garnes svømmehall","Garnesstølen 63","indoor",false],
    url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2027-01-01T11:18:01.519Z",
    digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    geometryPriorSource:{url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2026-12-07T18:50:06.463Z"},
    geometryPrior:[{name:"Hovedbasseng",kind:"lap",length:25}],
    pools:[{name:"Hovedbasseng",kind:"lap",measuredLength:25,width:8,depth:[1,3.10],
      proof:"Garnesstølen 63, ved Garnes ungdomsskule Bassenglengde: 25 meter Bassengbredde: 8 meter Bassengdybde: 100–310 cm"}]},
  {sectionId:"no-slatthaughallen",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Slåtthaughallen","Bergen kommune","4601","Slåtthaughallen","Slåtthaugvegen 142, 5222 Nesttun","indoor",false],
    url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2027-01-01T11:18:01.519Z",
    digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    geometryPriorSource:{url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2026-12-07T18:50:06.463Z"},
    geometryPrior:[{name:"Hovedbasseng",kind:"lap",length:25}],
    pools:[{name:"Hovedbasseng",kind:"lap",measuredLength:25,depth:[0.9,1.8],
      proof:"Bassenglengde: 25 meter Bassengdybde : 90-180 cm"}]},
  {sectionId:"no-stemmemyren-svommehall",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Stemmemyren svømmehall","Bergen kommune","4601","Stemmemyren svømmehall","Øyjordsveien 2, 5038 Bergen","indoor",false],
    url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2027-01-01T11:18:01.519Z",
    digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    geometryPriorSource:{url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2026-12-07T18:50:06.463Z"},
    geometryPrior:[{name:"Hovedbasseng",kind:"lap",length:25}],
    pools:[{name:"Hovedbasseng",kind:"lap",measuredLength:25,depth:[1,2],
      proof:"Bassenglengde: 25 meter Bassengdybde : 100-200 cm"}]},
  {sectionId:"no-astveit-svommehall",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Åstveit svømmehall","Bergen kommune","4601","Åstveit svømmehall","Tertnesveien 31, 5113 Bergen","indoor",false],
    url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2027-01-01T11:18:01.519Z",
    digest:"f08b37276acd334078a63959a3327ee87721a01cb7ac5e213eaeddba04c63cc0",
    geometryPriorSource:{url:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",checkedAt:"2026-12-07T18:50:06.463Z"},
    geometryPrior:[{name:"Hovedbasseng",kind:"lap",length:25}],
    pools:[{name:"Hovedbasseng",kind:"lap",measuredLength:25,depth:[1.15,1.55],
      proof:"Bassenglengde: 25 meter Bassengdybde: 115-155 cm"}]},

  // Both passages on the current municipal operator's Andebu school pool
  // page agree on width10 m. They disagree on length12/12.5 and water
  // temperature approx28/28–32°C. Publish only the common physical width.
  {sectionId:"no-andebu-svommehall",website:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/andebu-svommehall.30739.aspx",
    destination:["Andebu svømmehall","Sandefjord kommune","3907","Andebu svømmehall","Andebu Sentrum 8, 3158 Andebu","indoor",false],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/andebu-svommehall.30739.aspx",
    checkedAt:"2027-01-01T10:58:31.351Z",digest:"380ec11394716d99a12b4c0f40de3485a429ff1a58349e75a021fea274cb079d",inventory:[],
    pools:[{name:"Svømmebasseng",add:true,width:10,proof:"Svømmebasseng er 12,5 x 10 m."}]},
  andebuDetail130,

  // Meløy kommune's own local profiling programme ("Meløy tett på")
  // reports around 34°C specifically in the therapy pool. The current
  // municipal operator names that same warm/therapy pool as 12.5 m.
  // Leave the separate main 25 m basin's temperature and lanes untouched.
  {sectionId:"no-meloy-fritidsbad",website:"https://www.meloy.kommune.no/fritidsbad",
    destination:["Meløy fritidsbad","Meløy kommune","1837","Meløy fritidsbad","Ørnesveien 9, 8160 Glomfjord","indoor",false],
    url:"https://www.meloy.no/bygdene/glomfjord/",checkedAt:"2027-01-01T07:28:00.000Z",
    digest:"e70d71e78d5b81b9d94d2fd3a8d34c41d1934846a674f4eb59a615fd90c86ce4",
    pools:[{name:"12.5 m basseng",length:12.5,kind:"teaching",temperatureApproximate:34,
      proof:"I tillegg har de et terapibasseng som holder rundt 34 grader, noe som passer ypperlig for de minste."}]},

  // The actual 2017 replacement pool supplier names the municipal customer
  // and existing Eidebakken school, corroborated by the school's current
  // municipal directory and separate public swimming timetable. One
  // installed training/therapy basin; no temperature or lane inference.
  {sectionId:"no-eidebakken-svommehall",website:"https://www.lyngen.kommune.no/tjenester/kultur-og-fritid/svommehaller",
    destination:["Eidebakken svømmehall","Lyngen kommune","5536","Eidebakken svømmehall",null,"indoor",false],
    url:"https://public.steelpool.se/projects/1/",checkedAt:"2027-01-01T06:52:36.351Z",
    digest:"292b7afd8e4eb83011eabbc8a06403471481c0135fc95558dfa046f36626c936",inventory:[],
    pools:[{name:"Svømmebasseng",kind:"teaching",add:true,measuredLength:12.5,width:8.5,depth:[1.1,2.1],
      proof:"Eidebakken skole En ny simtränings- och terapibassäng installerades vid Eidebakken skole där befintlig bassäng revs. Inomhusbassängen används både till skolans simträning så väl som rehabilitering för äldre. Projektets totalkostnad: 14,8 MNOK. Mer info Typ av bassäng: Simtränings- och terapibassäng Mått: 12,5 x 8,5 x 1,1–2,1 m Tillbehör: Banmarkeringar, startpallar, undervattensbelysning samt ramp för bättre tillgänglighet med dubbla ledstänger på varje sida. Plats: Eidebakken, Norge Byggår: 2017 Kund: Lyngen kommune"}]},

  // Nordre Follo's 2020 existing-building needs plan (publicly hosted
  // by Nordre Follo Idrettsråd) describes the named Kråkstad school pool
  // rather than a proposal for a replacement. The 2021 municipal inventory
  // and adopted 2020–2030 sports plan each give the same physical size:
  // https://www.nordrefollo.kommune.no/globalassets/nordre-follo/okonomiske-analyser-og-planer/behovsanalyser-2021/behovsanalyse-idrett--endelig-versjon.pdf
  // https://www.nordrefollo.kommune.no/globalassets/nordre-follo/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/temaplan-fysisk-aktivitet-idrett-og-friluftsliv-2020---2030-1.pdf
  // The club's March 2026 12-day technical closure/reopening and current
  // municipal operating page identify the same school building, not a
  // new basin. Nominal structural dimensions only, no current temperature.
  {sectionId:"no-krakstad-svommehall",website:"https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Krakstad-bad/",
    destination:["Kråkstad svømmehall","Nordre Follo kommune","3207","Kråkstad svømmehall","Skolebakken 1B","indoor",false],
    url:"https://www.xn--idrettsrd-d3a.no/siteassets/viken/nordre-follo/motedokumenter/behovsplan-versjon-1.0.pdf",
    checkedAt:"2027-01-01T06:50:50.561Z",digest:"31595d050529d2b7ee80fb8fbdca8cba4a6c4660d421d01a503c9c4244d1498c",pdfPage:46,inventory:[],
    pools:[{name:"Svømmebasseng",kind:"teaching",add:true,measuredLength:12.5,width:8.5,
      proof:"Kråkstad bad Byggeår 1974 Rehabilitert bassengrom 2013 Rehabilitert garderober 2016 Svømmeflate 8,5X12,5 Skolebad Ja Folkebad Ja"}]},

  // Oslo municipality's directly delivered existing-facility inventory
  // (KVU bad Oslo vest, part 1, p. 8) explicitly records this private
  // pool at 17 × 9 m. The current on-site course provider independently
  // describes the same Torjusbakken 19 basin as approximately 17 × 9 m.
  // Nominal structural dimensions only; the newer independent 29°C
  // approximate water report retains its source, rather than the old
  // municipal inventory's 28°C.
  {sectionId:"no-montebello-bad-og-trim",website:"https://montebellobad.no/",
    destination:["Montebello bad og trim","Montebello bad og trim","0301","Montebello bad og trim","Torjusbakken 19, 0378 Oslo","indoor",false],
    url:"https://www.oslo.kommune.no/get-file/110117/a2102b4e75596f19708314a7914d2c44aabc14a7da2beb0b903eb32b91452687",
    checkedAt:"2027-01-01T06:33:32.920Z",digest:"c9744524d351fff81f17e2d2b9a29b49be6be94cb4b792923e5c3dd917212d1b",pdfPage:8,
    geometryPriorSource:{url:"https://montebellobad.no/",checkedAt:"2026-12-12T12:02:45.860Z"},
    geometryPrior:[{name:"Svømmebasseng",kind:"leisure"}],
    pools:[{name:"Svømmebasseng",kind:"leisure",measuredLength:17,width:9,
      proof:"Montebello bad og trim Ullern 28 grader 17m x 9m Privat"}]},

  // The municipality's public BookUp listing explicitly identifies the
  // same school/folkebad and one 12.5 x 10 m basin at approximately 28 C.
  // Universell utforming alone does not establish water-entry access.
  {sectionId:"no-knapstad-svommehall",website:"https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/kultur-og-fritidsaktiviteter/svommehaller-og-bad/folkebadet-pa-knapstad/",
    destination:["Knapstad svømmehall","Indre Østfold kommune","3118","Knapstad svømmehall","Tomterveien 15, 1823 Knapstad","indoor",false],
    url:"https://www.io.kommune.no/tjenester/kultur-idrett-og-fritid/se-ledige-lokaler/",
    checkedAt:"2027-01-01T05:55:31.195Z",digest:"9f0d1858e926e2141bc5ef1e2e0432c1ac879b0d5bff1a01ad2b149ea6af9400",
    knapstadBookup:true,inventory:[],
    pools:[{name:"Svømmebasseng",kind:"teaching",add:true,measuredLength:12.5,width:10,temperatureApproximate:28,
      proof:"Svømmehall 10 x 12,5 meter · Vannet i svømmehallen holder ca 28 grader."}]},
  // The regional tourism authority identifies the exact public single
  // basin and its approximate operating range; no geometry is restamped.
  {sectionId:"no-holmestrand-svommehall",website:"https://www.holmestrandif.no/svomming/",
    destination:["Holmestrand svømmehall","Holmestrand svømmehall","3903","Holmestrand svømmehall","Vesthøyveien 7A, 3080 Holmestrand","indoor",false],
    url:"https://visitvestfold.com/no/aktivitet/holmestrand-svommehall",checkedAt:"2027-01-01T04:30:12.860Z",
    digest:"3090e01069c65a21be7cd8d725f534645d8f25e414f26171536624cd90376bd3",
    pools:[{name:"Svømmebasseng",kind:"lap",length:25,temperatureRangeApproximate:[27,28],proof:"Vanntemperaturen i bassenget ligger på rundt 27 – 28 grader."}]},
  // Municipality's existing-hall inventory names the same Rakkestad
  // public bath. Its independently sourced weekday temperatures survive.
  {sectionId:"no-rakkestad-folkebad",website:"https://www.rakkestad.kommune.no/kommunen-var/kultur-og-fritidstilbud/badet",
    destination:["Rakkestad folkebad","Rakkestad kommune","3120","Rakkestad folkebad","Skoleveien 12, 1890 Rakkestad","indoor",false],
    url:"https://www.rakkestad.kommune.no/download/18.a771114197625840062655a/1750157386227/Plan%2Bfor%2Bidrett%2Bog%2Bfysisk%2Baktivtet%2B2019%2B-%2B2023.pdf",
    checkedAt:"2027-01-01T03:00:48.646Z",digest:"c1fc56af381f2f82cbaaee4a50caf926c727bbdc804b3cc0f587477efd495250",pdfPage:26,
    geometryPrior:[{name:"Svømmebasseng",kind:"teaching"}],
    pools:[{name:"Svømmebasseng",kind:"teaching",measuredLength:12.5,proof:"Rakkestad bad er et 12,5m basseng som tilbyr undervisning til skolebarn og barnehagebarn på dagtid."}]},
  // Independent hotel-chain statement identifies the already measured
  // Riviera Pool, not the two hot tubs or the cold plunge; keep geometry.
  { sectionId:"no-riviera-pool-wellness",website:"https://hotelriviera.no/en/day-spa",
    destination:["Riviera Pool & Wellness","Hotel Riviera","3103","Riviera Pool & Wellness","Bernt Ankers gate 2, 1534 Moss","mixed",true],
    url:"https://www.strawberry.no/hotell/norge/moss/hotel-riviera/",
    checkedAt:"2027-01-01T00:08:07.209Z",digest:"36ba943d669cb6ff343c52fe800245afa02efee7c589cccd7e3df736b24cb981",
    pools:[{name:"Riviera Pool",kind:"leisure",length:34,temperature:[34,34],
      proof:"et unikt Riviera-pool som holder en konstant temperatur på 34 grader året rundt"}] },
  // This operator statement identifies the cold plunge only; no transfer
  // to the wellness pool, nor any claim about current day access.
  { sectionId:"no-sola-strand-spa",website:"https://www.solastrandhotel.no/sola-strand-spa",
    destination:["Sola Strand Spa","Sola Strand Hotel","1124","Sola Strand Spa","Axel Lunds veg 27, 4055 Sola","indoor",false],
    url:"https://www.solastrandhotel.no/basseng-stavanger",
    checkedAt:"2027-01-01T00:08:07.310Z",digest:"8d85a726e9f2a325407fc96eac0d36c95dc5de9f293484fee2e27b6aba77fc13",
    pools:[{name:"Kaldtvannskulp",temperature:[4,4],
      proof:"Senk deg ned i kjølige fire grader og kjenn hvordan kroppen reagerer på temperaturendringen."}] },
  // Municipal room inventory names the same operating Bykle community hall.
  // Its current organizer calendar confirms the venue, not the measurements.
  { sectionId:"no-bykle-samfunnshus-symjehall",website:"https://bykle.friskus.com/events/54d6bded-d2ac-4f73-b6c5-de7e23529513",
    destination:["Bykle samfunnshus symjehall","Bykle kommune","4222","Bykle samfunnshus symjehall","Sarvsvegen 18, 4754 Bykle","indoor",false],
    url:"https://img5.custompublish.com/getfile.php/4752999.2245.kzjnjp7s7z7l7a/Lokaler%2Bi%2BBykle%2Bsamfunnshus%2B-%2Binfo%2Bog%2Bbilder.pdf",
    checkedAt:"2026-12-31T23:50:18.318Z",digest:"a02eb166b027a12ab94d0b03e9a8cd52c4460d8f76c5c18fd887ab00031f40e4",pdfPage:6,
    inventory:[],pools:[{name:"Symjebasseng",add:true,measuredLength:12.5,width:8,proof:"Basseng på 12,5 x 8 meter"}] },
  // One basin's operator describes a weekly heating pattern, not a second
  // warmer basin or constant exact 32°C. The existing note explains it.
  { sectionId:"no-velledalen-symjehall",
    destination:["Velledalen Symjehall","Driftsstyret Velledalen Symjehall","1528","Velledalen Symjehall","Vallavegen 243, 6220 Straumgjerde","indoor",false],
    url:"https://symjehall.satli.net/index.html",
    checkedAt:"2026-12-31T23:49:40.881Z",digest:"400eb7bf69822c29807e2ef452e56e425ed55a3c8e27828091a426895fc0de2f",
    inventory:[],pools:[{name:"Symjebasseng",add:true,temperatureRangeApproximate:[28,32],proof:"Laurdagar og søndagar blir vatnet varma opp til 32 grader. På vekedagane ligg temperaturen på ca 28 grader."}] },
  // Senja municipality’s 2023–26 sector plan, p. 11, names these already
  // existing 12.5 m basins; the current operator directory confirms their
  // identities. Geometry is durable, not evidence of present-day opening,
  // access, depth, temperature or a measured lane count.
  {"sectionId":"no-senjahopen-svommehall","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Senjahopen svømmehall","UIL Havørn","5530","Senjahopen svømmehall","Skoleveien 12, 9386 Senjahopen","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  {"sectionId":"no-husoy-svommebasseng","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Husøy svømmebasseng","Husøy IL","5530","Husøy svømmebasseng","Skolebakken 24, 9389 Husøy i Senja","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  {"sectionId":"no-vangsvik-svommebasseng","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Vangsvik svømmebasseng","Vangsvik IL","5530","Vangsvik svømmebasseng","Vikstrandveien 3, 9304 Vangsvik","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  {"sectionId":"no-stonglandseidet-svommebasseng","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Stonglandseidet svømmebasseng","Sør-Tranøy IL","5530","Stonglandseidet svømmebasseng","Hans Kr. Eriksens vei 8, 9392 Stonglandseidet","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  {"sectionId":"no-gibostad-svommebasseng","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Gibostad svømmebasseng","Gibostad IF","5530","Gibostad svømmebasseng","Lysnesveien 28, 9372 Gibostad","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  {"sectionId":"no-medby-svommehall","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Medby svømmehall","Søndre-Torsken IL","5530","Medby svømmehall","Medbyveien 109, 9395 Kaldfarnes","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  {"sectionId":"no-fjordgard-svommebasseng","website":"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/","destination":["Fjordgård svømmebasseng","Fjordgård IL","5530","Fjordgård svømmebasseng","Fjordgårdveien 15, 9388 Fjordgard","indoor",false],"url":"https://www.senja.kommune.no/_f/p1/ib3d01d46-c500-4ca7-82e4-7080529d97c9/sektorplan-idrett-kultur-og-frivillighet-2023-2026.pdf","checkedAt":"2026-12-31T19:00:07.940Z","digest":"2eb0524c23af4cfff634147e53d55ec62c772003e5e766870c1db7564ccf0b5a","pdfPage":11,"inventory":[],"pools":[{"name":"Svømmebasseng","add":true,"measuredLength":12.5,"proof":"I Kommunen finnes det i dag et 25-meters basseng på Finnsnes, i tillegg til ni 12,5- meters basseng som er plassert på Husøy, i Fjordgård, Rossfjord, Gibostad, Senjahopen, Vangsvik, Gryllefjord, Medby og Stonglandseidet."}]},
  { sectionId:"no-volla-svommehall",
    destination:["Volla svømmehall","Triton Lillestrøm svømme- og triatlonklubb","3205","Volla svømmehall","Nittedalsgata 59, 2000 Lillestrøm","indoor",false],
    url:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/volla-folkebad/",
    checkedAt:"2026-12-31T16:21:43.304Z",digest:"9220e8ef7dcc14ae19703a900bfd8b58e1304926c1f1ae63799e1a57a110833a",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,depth:[1,2],temperatureApproximate:28,
      proof:"Vanntemperatur: Ca. 28 grader Lengde på basseng: 25 meter Dybde: Fra 1 - 2 meter"}] },
  { sectionId:"no-kongsbadet",
    destination:["Kongsbadet","Kongsvinger kommune","3401","Kongsbadet","Markensvegen 4, 2212 Kongsvinger, Norge","indoor",false],
    url:"https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/",
    checkedAt:"2026-12-31T19:11:43.293Z",digest:"2ef5cb44c0dcd35b780674694d849b00b2b3c83432e673a1b56f4854a7646b99",
    pools:[{name:"Terapibasseng",kind:"teaching",temperature:[32,32],
      proof:"Vannet, som holder en temperatur på 32 grader"}] },
  // Visit Rjukan's named destination inventory distinguishes its warm
  // wellness basin from the already proven 25 m lap pool. Its temperature
  // belongs to this basin only; retain the independent geometry and lanes.
  { sectionId:"no-rjukanbadet",website:"https://rjukanbadet.no/",
    destination:["Rjukanbadet","Rjukanbadet","4026","Rjukanbadet","Svaddevegen 6, 3660 Rjukan","mixed",false],
    url:"https://visitrjukan.com/p/rjukanbadet/",
    checkedAt:"2026-12-31T19:11:43.383Z",digest:"a305d224a92a4551d4138d9eea127e5ad8d444c16b9d633837c89f0aad96c6dc",
    inventory:["25 m basseng"],pools:[{name:"Varmtvannsbasseng",kind:"leisure",add:true,temperature:[33,33],
      proof:"varmvannsbasssenget som holder 33 grader"}] },
  // Narvik municipality records the completed 2012 water surface in
  // the adopted school-concept appendix. Its current operator page still
  // identifies the same facility and reports an indefinite closure; this
  // structural fact does not restore access or infer current temperature.
  { sectionId:"no-ballangen-svommehall",website:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    destination:["Ballangen svømmehall","Narvik kommune","1806","Ballangen svømmehall","Ørnåsveien 37","indoor",false],
    url:"https://oldweb.narvik.kommune.no/_f/p-1/i47ef6361-90f1-440c-82ef-84a1ce0cf0a3/vedlegg-81-saksframlegg-og-kommunestyrets-vedtak-sak-08921-valg-av-konsept-ny-skole.pdf",
    checkedAt:"2026-12-31T15:08:42.659Z",digest:"6bd6b2918769840e6c93a2b3bc4231243fc4803d2df24b757db97ce74eef3489",pdfPage:7,
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,width:8.5,
      proof:"Ballangen svømmehall ble oppført i 2012 og består av en svømmeflate på 25 m x 8,5 m"}] },
  // The current municipality describes this single existing basin's
  // normal nominal temperature and explicitly reports indefinite closure.
  // This is a published normal-operation figure, not a current reading.
  {sectionId:"no-ballangen-svommehall",website:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",
    destination:["Ballangen svømmehall","Narvik kommune","1806","Ballangen svømmehall","Ørnåsveien 37","indoor",false],
    url:"https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/ballangen-svommehall/",checkedAt:"2027-01-01T12:01:49.898Z",
    digest:"78ae8d0e6c6cfd3b1a40c759d07a98524c6a2037807730d07057781b491399d3",
    pools:[{name:"Svømmebasseng",kind:"lap",length:25,temperatureApproximate:31,
      proof:"Med en behagelig vanntemperatur på 31 °C og tilrettelagte aktiviteter som babybad, aqua aerobic og voksensvømming"}]},
  // The November 2026 invitation identifies this exact pool and street.
  // Five competition lanes are not proof of total permanent lane inventory.
  { sectionId:"no-holmestrand-svommehall",website:"https://www.holmestrandif.no/svomming/",
    destination:["Holmestrand svømmehall","Holmestrand svømmehall","3903","Holmestrand svømmehall","Vesthøyveien 7A, 3080 Holmestrand","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/November/20261115HolmestrandIFDiamantstevnetHOst2026I.pdf",
    checkedAt:"2026-12-31T15:16:37.723Z",digest:"caf15f6c8191fbfb62a0a27c5cc2dab1897c37ca55baf2ea6ec1f9e49382fc7d",pdfPage:1,
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,proof:"Basseng: 25 meter med 5 baner (manuell tidtaking)"}] },
  { sectionId:"no-froya-svommehall",website:"https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/",
    destination:["Frøya svømmehall","Frøya kommune","5014","Frøya svømmehall","Rådhusgata 15, 7260 Sistranda","indoor",false],
    url:"https://visitfroya.no/opplevelser/sv%C3%B8mmehallen",checkedAt:"2026-12-31T13:32:42.222Z",
    digest:"9c94886d08d7a8d77c7ac70774909f4d7b6eb94876b7d193415065a3e569af7c",
    inventory:[],pools:[{name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,proof:"moderne badeanlegg med 25-meters basseng"}] },
  // The current public operator explicitly names the existing therapy
  // pool as closed indefinitely. The 2023 municipal protocol and
  // technical condition assessment already identify the two physical
  // basins; the DMO's child label is not a third pool.
  // https://www.froya.kommune.no/_f/p1/i7e07e678-50af-4e57-9388-d7c6538461f2/innkalling-kommunestyret-30-11-2023.pdf#page=19
  {sectionId:"no-froya-svommehall",website:"https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/",
    destination:["Frøya svømmehall","Frøya kommune","5014","Frøya svømmehall","Rådhusgata 15, 7260 Sistranda","indoor",false],
    url:"https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/",checkedAt:"2027-01-01T17:03:00.695Z",
    digest:"a5d4df8a9fcb606b14a276d042f8958f34f9cd76bb3a675bef334f5abbb70bcb",froyaTherapyExpansion:true,
    pools:[{name:"Terapibasseng",kind:"leisure",add:true,proof:"Terapi badet er for tiden stengt på ubestemt tid, men hoved bassenget er åpent."}]},
  { sectionId:"no-finnsnes-folkebad",website:"https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/",
    destination:["Folkebadet Finnsnes","Senja kommune","5530","Folkebadet Finnsnes","Øvre Hamna 48, 9300 Finnsnes","indoor",false],
    url:"https://www.senja.kommune.no/_f/p1/i1b4f4ef9-df42-4120-8843-99ddcc690f20/anlegg-senja-kommune-eksisterende-pr-161122.pdf",
    checkedAt:"2026-12-31T13:26:24.553Z",digest:"0397deefff70e310729de20b2635c4464a6330b50887fe861219de9d19910ba9",pdfPage:7,
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,proof:"65950 Finnsnes ungdomsskole 25m svømmebasseng Finnsnes"}] },
  { sectionId:"no-sagene-folkebad",
    destination:["Sagene Folkebad","Oslo Badstuforening","0301","Sagene Folkebad","Sandakerveien 3, 0473 Oslo","indoor",false],
    url:"https://oslobadstuforening.no/sagene-folkebad/",
    checkedAt:"2026-12-31T13:20:57.908Z",digest:"d8af42302c1b0351aeaf14f784c9ec95a1c5cfb04d0ee5344cdf218e98d50470",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"leisure",add:true,measuredLength:12.5,width:6,
      proof:"klassisk svømmebasseng (12,5 x 6 m) under mange av badstuøktene."}] },
  // The November 2026 federation event specifies 25 m; the club's
  // invitation independently pins its venue to Gulsetringen 165.
  { sectionId:"no-gulset-svommehall",website:"https://skienfritidspark.no/aktiviteter/haller-og-utleie/kommunale-haller",
    destination:["Gulset svømmehall","Gulset svømmehall","4003","Gulset svømmehall","Gulsetringen 165, 3727 Skien, Norge","indoor",false],
    url:"https://www.medley.no/stevne.aspx?stevneid=6214",
    checkedAt:"2026-12-31T13:18:04.247Z",digest:"c9a1dadc9e2ebddc5c3434914afc62f91fd09ec9b686184733816b59a90d8043",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,proof:"Stevnested: Gulsethallen Stevnedata Gren: Svømming Antall baner: 6 Bassenglengde: 25m"}] },
  // The federation's 14 February 2026 meet names Borkenes, confirmed
  // independently by its official Kvæfjordhallen invitation. The number
  // of competition lanes is not necessarily the total physical inventory.
  { sectionId:"no-borkenes-svommehall",website:"https://www.kvafjord.kommune.no/tjenester/kultur-og-fritid/borkenes-svommehall",
    destination:["Borkenes svømmehall","Kvæfjord kommune","5510","Borkenes svømmehall","Husbyveien 3, 9475 Borkenes","indoor",false],
    url:"https://www.medley.no/stevne.aspx?stevneid=5868",
    checkedAt:"2026-12-31T13:17:09.256Z",digest:"f18a68e516b7102d16ec08959b921b4380d51df082627754ef6c4a8cda82e329",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,proof:"Bassengnavn: Borkenes svømmehall Stevnedata Gren: Svømming Antall baner: 6 Bassenglengde: 25m"}] },
  // The as-built basin in the adopted municipal plan is distinct from
  // the proposed new basin. The 3 December 2026 federation event again
  // confirms 25 m in the existing hall; its three competition lanes are
  // not proof of total lanes or ordinary public water temperature.
  { sectionId:"no-fordehuset-svommehall",website:"https://fordehuset.no/symjehallen",
    destination:["Førdehuset svømmehall","Førdehuset svømmehall","4647","Førdehuset svømmehall","Angedalsvegen 5","indoor",false],
    url:"https://www.sunnfjord.kommune.no/_f/p1/i6f9a0d13-bb66-42dc-b99f-76cc912e0fb6/okonomiplan-2021-2024-ajourfort-i-samsvar-med-kommunestyrevedtak.pdf",
    checkedAt:"2026-12-31T13:15:01.216Z",digest:"a341241151c1b88de87325b8365516b069ab96ba5f94443509a30091c3a99f2a",pdfPage:51,
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,width:12.5,proof:"dagens bassenganlegg, som består av eit 25 x 12,5 meter basseng"}] },
  { sectionId:"no-voldabadet",
    website:"https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx",
    destination:["Voldabadet","Volda kommune","1577","Voldabadet","Joplassvegen 1, 6103 Volda","indoor",false],
    url:"https://www.volda.kommune.no/voldabadet/i-voldabadet/innhald-i-anlegget/",
    checkedAt:"2026-12-31T13:13:24.555Z",digest:"685eae02c900793e8d1652a9e073ac7f45c2aa06750f663265f8bfb0a7aa868c",
    inventory:[],pools:[
      {name:"Hovudbasseng",kind:"lap",add:true,measuredLength:25,width:15,lanes:6,depth:[1.5,3.8],proof:"Hovudbasseng: 15 x 25 meter med 6 symjebanar. Djupne frå 1,5 m til 3,8 m."},
      {name:"Opplæringsbasseng/varmbasseng",kind:"teaching",add:true,depth:[0.9,1.6],proof:"Opplæringsbasseng/varmbasseng: Djupne frå 0,9 m til 1,6 m."},
      {name:"Plaskebasseng",kind:"leisure",add:true,proof:"Plaskebasseng: For dei aller minste."},
      {name:"Kaldkulp",kind:"leisure",add:true,temperature:[7,11],proof:"Kaldkulp: Like ved badstua. Held mellom 7-11 grader."},
      {name:"Jacuzzi utandørs",kind:"leisure",add:true,temperature:[38,39],proof:"Jacuzzi utandørs: 38-39 grader. Plass til 12 personar. Aldersgrense 16 år"}
    ] },
  { sectionId:"no-tynset-svommehall",
    destination:["Tynset svømmehall","Tynset kommune","3427","Tynset svømmehall","Ramm Østgaards gate 6, 2500 Tynset","indoor",false],
    url:"https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    checkedAt:"2026-12-31T13:10:03.614Z",digest:"9eed35164f43f9527ffb2fdfa7db3d831a0d00102c60a9087bd66c79fcb242ec",
    inventory:[],pools:[{name:"Svømmebasseng",add:true,measuredLength:12.5,width:10,proof:"Tynset svømmehall: 10x12,5 m"}] },
  { sectionId:"no-djupet-aukra-kulturhus",
    website:"https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/",
    destination:["Djupet – Aukra kulturhus","Aukra kommune","1547","Djupet – Aukra kulturhus","Aukraringen 3, 6480 Aukra","indoor",false],
    url:"https://aukrakulturhus.no/bassenget",checkedAt:"2026-12-31T13:05:35.904Z",
    digest:"c54e9dec620341545e839deba2fca6b2bc7f12d80a306bf61e5feb5c55f504da",
    geometryPrior:[{name:"25 m basseng",length:25,kind:"lap"}],
    pools:[{name:"25 m basseng",measuredLength:25,width:12,kind:"lap",proof:"Bassenget er 12 × 25 meter."}] },
  // Both the culture-house and the municipal pool page publish the same
  // 29.5–34°C envelope across several programmes. Their Sunday schedules
  // disagree, so preserve the existing explicit visit warning and use the
  // variable envelope only; do not infer a day-specific measurement.
  { sectionId:"no-djupet-aukra-kulturhus",
    website:"https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/",
    destination:["Djupet – Aukra kulturhus","Aukra kommune","1547","Djupet – Aukra kulturhus","Aukraringen 3, 6480 Aukra","indoor",false],
    url:"https://aukrakulturhus.no/bassenget",checkedAt:"2027-01-01T05:26:23.846Z",
    digest:"c54e9dec620341545e839deba2fca6b2bc7f12d80a306bf61e5feb5c55f504da",
    pools:[{name:"25 m basseng",length:25,kind:"lap",temperatureRangeApproximate:[29.5,34],
      proof:"Temperatur i bassenget: Trening i regi av Aukra Revmatikerforening: 34 grader Tysdag-fredag: 29,5-30 grader Laurdag-søndag: 32 grader Babysvømming: 33 grader"}] },
  { sectionId:"no-grottebadet",website:"https://grottebadet.no/",
    destination:["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/April/20260425HarstadSKGrottestevnetI.pdf",
    checkedAt:"2026-12-31T13:00:02.256Z",digest:"97bab466dbc45aad73674976bfd6c2b98c61504890a90e578da7f6dbf00a9c2e",pdfPage:2,
    geometryPriorSource:{url:"https://grottebadet.no/fasiliteter/",checkedAt:"2026-12-12T10:55:57.111Z"},
    geometryPrior:[{name:"Idrettsbasseng",kind:"lap"},{name:"Terapibasseng",kind:"teaching"},{name:"Bølgebasseng",kind:"leisure"},{name:"Plaskebasseng",kind:"leisure",quantity:2}],
    pools:[
      {name:"Idrettsbasseng",kind:"lap",measuredLength:25,proof:"Bassenget: 25 m, kloret ferskvann, vanntemperatur 27o, bølgebrytende baneskillere, 6 baner."},
      {name:"Terapibasseng",kind:"teaching"},
      {name:"Bølgebasseng",kind:"leisure"},
      {name:"Plaskebasseng",kind:"leisure",quantity:2}
    ] },
  { sectionId:"no-sor-aurdal-folkebad",website:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    destination:["Sør-Aurdal folkebad","Bagn Røde Kors","3449","Sør-Aurdal folkebad","Tingvollbakkin 15, Bagn","indoor",false],
    url:"https://www.sor-aurdal.kommune.no/_f/p1/ieaa305bc-18a7-4de9-943e-2e9e15d8c13e/kommunal-plan-for-idrett-fysisk-aktivitet-og-friluftsliv-i-sak-2026-2029-vedtatt-131125-ks-071-25.pdf",
    checkedAt:"2026-12-31T12:57:11.407Z",digest:"96d5c0993be3e63939b081dbf42ec2e8e38418ba4eb4bd76a9952f5b62d4ae00",pdfPage:18,
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,width:10.5,proof:"Sør-Aurdal Svømmehall, 10,5 x 25 meter treningsbasseng Spillemidler tilskudd kr 14 400 000. Status: Ferdigstilt."}] },
  { sectionId:"no-sor-aurdal-folkebad",website:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    destination:["Sør-Aurdal folkebad","Bagn Røde Kors","3449","Sør-Aurdal folkebad","Tingvollbakkin 15, Bagn","indoor",false],
    url:"https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/kulturplan-for-sor-aurdal-kommune/",
    checkedAt:"2026-12-31T12:57:13.952Z",digest:"3faa3a046e7b48ac0707d7f570c3212654f32ba605fbea813ef4a57a4926c116",pdfPage:18,
    pools:[{name:"Svømmebasseng",kind:"lap",length:25,lanes:5,proof:"Bassenget er 25 meter langt og har 5 baner."}] },
  { sectionId:"no-hedrum-svommehall",website:"https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/gratis-svoemmetilbud-paa-brunla-og-hedrum/",
    destination:["Hedrum svømmehall","Larvik kommune","3909","Hedrum svømmehall","Vikingveien 7","indoor",false],
    url:"https://tryggivannet.com/443553569/",checkedAt:"2026-12-31T12:55:35.649Z",digest:"a8ade4ebce219e233be88c17ee1b4855641d1e13c2053a62e9e98d841609829f",
    inventory:[],pools:[
      {name:"Svømmebasseng",add:true,measuredLength:12.5,depth:[0.9,1.8],temperature:[28,28],
        proof:"Hedrum Ungdomsskole, Larvik Onsdagskursene foregår på Hedrum ungdomsskole. Bassenget er 12,5 meter langt og holder 28 grader. Det er 90 cm høyt på den grunne delen og 1,80 meter høyt på den dype delen."}
    ] },
  { sectionId:"no-ostersund-svommehall",website:"https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/ostersund-svommehall/",destination:["Østersund svømmehall","Fet Svømmeklubb","3205","Østersund svømmehall","Kirkeveien 97, 1900 Fetsund","indoor",false],
    url:"https://www.fetsk.no/folkebad/",checkedAt:"2026-12-31T12:11:43.077Z",digest:"27c136a730a74743c377050307789e93d29fd3f177eb7cfdc89ad778747b822b",
    inventory:[],pools:[
      {name:"Svømmebasseng",kind:"lap",add:true,measuredLength:16+2/3,depth:[1.3,2.5],proof:"Bassenget er 16 2/3 m langt og fra 1,3 m til 2,5 m dypt."}
    ] },

  { sectionId:"no-dalebadet",destination:["Dalebadet","Vaksdal kommune","4628","Dalebadet","Dalseidvegen 7, 5722 Dalekvam","indoor",false],
    website:"https://www.vaksdal.kommune.no/artikkel/dalebadet-paa-dale-skule",
    url:"https://pooltech.no/dale-svommehall/",checkedAt:"2026-12-31T12:09:29.994Z",digest:"8a6138444aac44b56c86edba6725f480e66e1580a3349e89967962a6dce78666",
    inventory:[],pools:[
      {name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,width:8.5,depth:[0.9,1.6],proof:"Bassenget er 25×8,5 meter samt en rampe for enkel adgang til bassenget i tillegg. Her er bassenget 10 meter i bredde. Dybde er 0,9 meter ned til 1,6 meter."}
    ] },

  { sectionId:"no-skjak-svommehall",destination:["Skjåk svømmehall","Skjåk kommune","3433","Skjåk svømmehall","Ålmenningsvegen 4, 2690 Skjåk","indoor",false],
    url:"https://www.skjaak.kommune.no/kultur-idrett-og-fritid/idrett/svommehall/",checkedAt:"2026-12-31T12:06:12.610Z",digest:"a140d106a654f548cfa9ca037bba9b470c9f547ffb7418539676ba65a05d4f02",
    inventory:[],pools:[
      {name:"Hovudbasseng",kind:"lap",add:true,measuredLength:25,width:8.5,depth:[0.9,1.8],lanes:4,temperatureRangeApproximate:[27,28],proof:"Basseng med fire (4) baner med stupeplattform.Lengde basseng: 25,0m.Bredde : 8,5m.Dybde grunndelen av bassenget: 0,9m til 1,3m.Dybde djupdelen av bassenget: 1,6m til 1,80m.Temperaturen ca. 27-28 grader."},
      {name:"Varmtvassbasseng",kind:"teaching",add:true,measuredLength:12.5,width:8.5,depth:[0,1.6],temperatureApproximate:33,proof:"Mål: 12,5 x 8,5 meter. Hev og senk-botn.Maksimal dybde frå 0 til 1,60m.Temperaturen ca. 33 grader."}
    ] },

  { sectionId:"no-melkarn-svommehall",website:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",destination:["Melkarn svømmehall","Båtsfjord kommune","5632","Melkarn svømmehall","Skolegata 62, 9990 Båtsfjord","indoor",false],
    url:"https://www.batsfjord.kommune.no/alle-tjenester/kultur-idrett-og-fritid/basseng",checkedAt:"2026-12-31T11:55:32.624Z",digest:"8dd2f95d1123c9f8c5d0bf665c24e0e591c475d4507087eaba8e47b8a11521fb",
    inventory:[],pools:[
      {name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,proof:"Dette er et 25 meters basseng med boblebad, barnebasseng og sauna."},
      {name:"Barnebasseng",kind:"leisure",add:true,proof:"barnebasseng"},
      {name:"Boblebad",kind:"leisure",add:true,proof:"boblebad"}
    ] },

  { sectionId:"no-lundbadet",destination:["Lundbadet","Lund kommune","1112","Lundbadet","Nygårdsveien 6, 4460 Moi","indoor",false],
    url:"https://www.lund.kommune.no/lundbadet-ny.608607.no.html",checkedAt:"2026-12-31T11:53:28.564Z",digest:"4ff6a68017f573e00ac5771ead65177a972d71128546d1580bf3a7abcd91d485",
    inventory:[],pools:[
      {name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,temperature:[27,27],proof:"25 m svømmebasseng (27 °C)"},
      {name:"Terapibasseng",kind:"teaching",add:true,proof:"eget terapibasseng"},
      {name:"Badekulp",kind:"leisure",add:true,temperature:[38,38],proof:"egen badekulp (38 °C)"}
    ] },

  { sectionId:"no-bomlo-symjehall",website:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/",destination:["Bømlo symjehall","Bømlo kommune","4613","Bømlo symjehall","Idrettsvegen 89, 5430 Bremnes","indoor",false],
    url:"https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/fasilitetar-i-symjehallen/",checkedAt:"2026-12-31T11:50:14.524Z",digest:"4f76fe62efd40147fb7e2afced41eb830108036d3bc54b59d2d62ae5bc42d492",
    inventory:[],pools:[
      {name:"Konkurransebasseng",kind:"lap",add:true,measuredLength:25,width:15.5,depthMaximum:3.8,lanes:6,temperature:[28,28],proof:"Bassenget er 25 x 15,5 m, og er 3,8 m djupt på den djupaste delen. Her er 6 banar. Bassenget held ein temperatur på 28 grader"},
      {name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:12.5,depth:[0.9,1.6],temperature:[32,32],proof:"Opplæringsbassenget er 12,5 m. Det er 0,9 m djupt på grunna og 1,6 m på det djupaste. Bassenget held ein temperatur på 32 grader."}
    ] },

  { sectionId:"no-lillesand-svommehall",destination:["Lillesand svømmehall","Lillesand kommune","4215","Lillesand svømmehall","Prestholt 30, 4790 Lillesand","indoor",false],
    url:"https://www.lillesand.kommune.no/svommehall.html",checkedAt:"2026-12-31T11:47:50.491Z",digest:"703993f0c64670eefaf2567afbeb209f9d02d14759de71c70f4b54bff857a9c8",
    inventory:[],pools:[
      {name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,width:12.5,depth:[1,3],temperatureApproximate:28,proof:"Hovedbassenget er 25m x 12,5m og holder en temperatur på ca 28 grader. Dybde er fra 1m til 3m."},
      {name:"Varmtvannsbasseng",add:true,measuredLength:7.5,width:3.5,depth:[0.5,0.8],temperatureApproximate:34,proof:"Varmtvannsbassenget er 7,5m x 3,5m og holder en temperatur på ca 34 grader. Dybde er 0,5m- 0,8m"}
    ] },

  { sectionId:"no-oppdal-kulturhus-badeanlegg",website:"https://oppdalkulturhus.no/badeanlegget",destination:["Oppdal kulturhus badeanlegg","Oppdal kommune","5021","Oppdal kulturhus badeanlegg","Inge Krokanns veg 2, 7340 Oppdal","indoor",false],
    url:"https://oppdalkulturhus.no/innhold",checkedAt:"2026-12-31T11:43:30.952Z",digest:"0ada2bbccf039cfd76e087849960c5e6f41d8b6408723f1115b170d845942368",
    inventory:[],pools:[
      {name:"Idrettsbasseng",kind:"lap",add:true,measuredLength:25,temperature:[28,28],proof:"25 meter idrettsbasseng (28 grader)."},
      {name:"Velværebasseng",kind:"leisure",add:true,temperature:[34,34],proof:"Velværebasseng (34 grader) med vannkanon og jetstream."},
      {name:"Barnebasseng",kind:"leisure",add:true,temperature:[34,34],proof:"Barnebasseng (34 grader) med vannsopp."},
      {name:"Boblebad",kind:"leisure",add:true,temperature:[36,36],proof:"Boblebad (36 grader)."}
    ] },

  { sectionId:"no-snasa-svommebasseng",destination:["Snåsa svømmebasseng","Snåsa kommune","5041","Snåsa svømmebasseng","Ella Holm Bulls veg 4, 7760 Snåsa","indoor",false],
    url:"https://www.snasa.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng/",checkedAt:"2026-12-31T11:36:04.867Z",digest:"38795ecd04a3fee5c7eafd4fe279f349b947992889445665efcda1d78ae63599",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:16.6,lanes:4,proof:"Bassenget er 16,6 m. langt og har 4 baner."}] },
  { sectionId:"no-roros-hotell-badeanlegg",destination:["Røros Hotell badeanlegg","Røros Hotell AS","5025","Røros Hotell badeanlegg","An-Magritt-veien 120, 7374 Røros","indoor",false],
    url:"https://www.roroshotellene.no/roroshotell/basseng",checkedAt:"2026-12-31T11:31:57.053Z",digest:"185d921896c2be0c39692e83d3fbcc3f4aad44cd0c8fc85ac850cd194716b65a",
    inventory:[],pools:[
      {name:"Innendørs svømmebasseng",add:true,measuredLength:27,temperature:[32,32],
        proof:"27 meter langt innendørs svømmebasseng, boblebad og badstue."},
      {name:"Boblebad inne",kind:"leisure",add:true,temperature:[36,36],proof:"Innebassenget holder 32 grader hele året mens boblebad inne har 36 grader."},
      {name:"Plaskebasseng",kind:"leisure",add:true,proof:"For barna har vi et eget plaskebasseng"}
    ] },
  { sectionId:"no-eid-melhus-svommehall",destination:["Eid svømmehall","Melhus kommune","5028","Eid svømmehall","Hølondvegen 1920, 7212 Korsvegen","indoor",false],
    url:"https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/eid-svommehall",checkedAt:"2026-12-31T11:29:05.596Z",digest:"23a757216e918208c9a2354591808d105ff1ec93b1fcd7f0ec71b54094473c09",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"teaching",add:true,measuredLength:16.6,depth:[1.05,1.9],proof:"Bassenglengde: 16.6 meter. Bassengdybde: 1.05-1.9 meter."}]},
  { sectionId:"no-lundamo-svommehall",destination:["Lundamo svømmehall","Melhus kommune","5028","Lundamo svømmehall","Horghallvegen 10, 7232 Lundamo","indoor",false],
    url:"https://www.melhus.kommune.no/tjenester/kultur-og-fritidsaktiviteter/haller-og-samfunnshus/svommehaller/lundamo-svommehall",checkedAt:"2026-12-31T11:29:06.032Z",digest:"9e9d5c24c9a4cd4c522b4f3ed5314013c1d66efdcddfcdb88c811d305b6b0486",
    inventory:[],pools:[{name:"Svømmebasseng",kind:"teaching",add:true,measuredLength:16.7,depth:[0.95,3.5],proof:"Bassenglengde: 16.7 meter. Bassengdybde: 0.95-3.5 meter."}]},
  { sectionId:"no-smola-svommehall",destination:["Smøla svømmehall","Smøla kommune","1573","Smøla svømmehall","Vestsideveien 2565, 6570 Smøla","indoor",false],
    url:"https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",checkedAt:"2026-12-31T11:25:15.025Z",digest:"f3e94989377d399075dda25d875d251b8400db402f750433d3d4da31a7d931a7",
    inventory:[],pools:[{name:"Svømmebasseng",add:true,measuredLength:12,depthMaximum:1.4,temperature:[29.5,29.5],
      proof:"Temperaturen i bassenget holder konstant 29,5 grader. Bassenget er 12 meter langt og 1 m og 40 cm på den dypeste delen."}] },
  { sectionId:"no-vossabadet",website:"https://vossabadet.no/",destination:["Vossabadet","Vossabadet og Voss Idrettshall KF","4621","Vossabadet","Idrottsvegen 14, 5700 Voss","indoor",false],
    url:"https://vossabadet.no/fasiliteter/",checkedAt:"2026-12-31T11:19:24.016Z",digest:"a52dde9290e754a6039369ce869220df1f0d73fa06b303e1b67f15cd772244fe",
    inventory:[],pools:[
      {name:"25-meters basseng",kind:"lap",add:true,measuredLength:25,lanes:6,depth:[1,1.6],temperature:[28,28],
        proof:"Bassenget held 28 grader og kan delast i 6 baner. Dybden går frå 1 meter (sør) til 1,6 meter (nord)."},
      {name:"Opplæringsbasseng",kind:"teaching",add:true,depth:[0.8,1.6],
        proof:"På det grunnaste (mot aust) er bassenget 0,8 meter, og på det djupaste (mot vest) er det 1,6 meter."},
      {name:"Stupebasseng",kind:"diving",add:true,temperature:[28,28],depth:[3.85,3.85],
        proof:"Stupebassenget held ein temperatur på 28 grader. Dybde Bassenget er 3,85 meter djupt."}
    ] },
  { sectionId:"no-bjorkebadet",website:"https://www.bjorkebadet.no/",destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
    url:"https://www.bjorkebadet.no/fasiliteter/",checkedAt:"2026-12-31T11:16:44.761Z",digest:"b260bfdd30f491ae5de43f8dfb3ca6f8bc43497e066df6d358ee262740a64399",
    inventory:[],pools:[
      {name:"25-metersbasseng",kind:"lap",add:true,measuredLength:25,lanes:6,depth:[1,1.8],temperature:[28,28],proof:"25-metersbasseng 28 °C 1 - 1.8 meter Konkurransestandard med opptil 6 baner."},
      {name:"Terapibasseng",kind:"teaching",add:true,depth:[0,1.6],temperature:[32,34],proof:"Terapibasseng 32-34°C 0 - 160 cm"},
      {name:"Plaskebasseng",kind:"leisure",add:true,depth:[0.2,0.2],temperature:[32,34],proof:"Plaskebasseng 32 -34 °C 20 cm"},
      {name:"Boblebad",kind:"leisure",add:true,temperature:[38,38],proof:"Boblebad 38 °C"},
      {name:"Kaldkulp",kind:"leisure",add:true,depth:[1.4,1.4],temperatureApproximate:15,proof:"Kaldkulp ca 15°C 140 cm"}
    ] },
  { sectionId:"no-libadet",destination:["Libadet","Nittedal kommune","3232","Libadet","Birkelundveien 68A, 1481 Hagan","indoor",false],
    url:"https://www.nittedal.kommune.no/artikkel/folkebadet",checkedAt:"2026-12-31T11:10:30.005Z",digest:"985da4ca7738af02567bd2d52f78ed20bfc2bacd46d7ec03848015088c95ec06",
    inventory:[],pools:[{name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,width:12.5,temperature:[28,28],proof:"Bassenget er 25 x 12,5 m og holder en temperatur på 28°C."}] },
  { sectionId:"no-elvetangenbadet",destination:["Elvetangenbadet","Nittedal kommune","3232","Elvetangenbadet","Sloraveien 9, 1488 Hakadal","indoor",false],
    url:"https://www.nittedal.kommune.no/artikkel/folkebadet",checkedAt:"2026-12-31T11:10:30.005Z",digest:"985da4ca7738af02567bd2d52f78ed20bfc2bacd46d7ec03848015088c95ec06",
    inventory:[],pools:[
      {name:"Treningsbasseng",kind:"lap",add:true,measuredLength:25,width:12.5,proof:"et treningsbasseng på 25 x 12,5 m"},
      {name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:12.5,width:9.5,proof:"et opplæringsbasseng på 12,5 x 9,5 m."}] },
  { sectionId:"no-moheia-bad",
    destination:["Moheia bad","Rana kommune","1833","Moheia bad","Øvre Idrettsvei 4, Mo i Rana","indoor",false],
    url:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    checkedAt:"2026-12-31T10:54:51.765Z",digest:"3dce9570f18d964d49266ffda2e51a972d17d3b1085c23f753271b5c2cff1666",
    inventory:[],pools:[
      { name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,proof:"Hovedbasseng - 25 meter langt - 3,8 meter dypt" },
      { name:"Undervisningsbasseng",kind:"teaching",add:true,proof:"Undervisningsbasseng med motstrøm" },
      { name:"Varmebasseng",kind:"leisure",add:true,temperature:[33,33],proof:"Varmebasseng (33 °C)" },
      { name:"Plaskebasseng",kind:"leisure",add:true,proof:"Plaskebasseng for de minste" },
    ] },
  { sectionId:"no-moheia-bad",
    website:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    destination:["Moheia bad","Rana kommune","1833","Moheia bad","Øvre Idrettsvei 4, Mo i Rana","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/November/20261121RanaSKHavmannCupI.pdf",
    checkedAt:"2026-12-31T10:57:10.377Z",digest:"3750de90af0310684968c6fc1e3034dee95fa66cc996252971619f0b70e85ce3",pdfPage:2,
    pools:[{name:"Hovedbasseng",kind:"lap",length:25,lanes:6,proof:"25 meters lengde, 6 baner,"}] },
  { sectionId:"no-sandefjord-svommehall",
    destination:["Sandefjord svømmehall","Sandefjord kommune","3907","Sandefjord svømmehall","Stadionveien 15, Sandefjord","indoor",false],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/sandefjord-svommehall.1064.aspx",
    checkedAt:"2026-12-31T10:50:42.112Z",digest:"9b07070fbcf6511d0026bcc590eab106f9a3ab6fda7e86e436cb3c686b90f18f",
    inventory:[],pools:[
      { name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,lanes:8,depth:[1.2,1.8],temperature:[28,28],
        proof:"Hovedbassenget er 25 m langt og har åtte baner. Vannet er 28 grader. Dybden går fra 1,2m til 1,8 m." },
      { name:"Varmtvannsbasseng",kind:"teaching",add:true,measuredLength:12.5,width:7.7,depth:[0.9,1.5],temperature:[34,34],
        proof:"Varmtvannsbassenget er 12,5m langt og 7,7 m bredt. Vannet er 34 grader. Dybden går fra 0,9m til 1,5m." },
      { name:"Stupebasseng",kind:"diving",add:true,proof:"Stupeavdeling med 1, 3 og 5 meter stupebrett." },
      { name:"Plaskebasseng",kind:"leisure",add:true,proof:"Plaskebasseng for de aller minste barna." },
    ] },
  { sectionId:"no-bokemoa-svommehall",
    website:"https://stokkeil.no/bokemoa-svommehall",
    destination:["Bokemoa svømmehall","Stokke IL","3907","Bokemoa svømmehall","Frydenbergveien 14, 3160 Stokke","indoor",false],
    url:"https://www.sandefjord.kommune.no/kultur-idrett-fritid/idrett-og-idrettsanlegg/idrettshaller-og-idrettsanlegg/svommehaller/bokemoa-svommebasseng.1066.aspx",
    checkedAt:"2026-12-31T10:50:29.778Z",digest:"29b29a513109c2c43e47d0a3cea47bbc414e566529556539ab930f2800b14ad6",
    inventory:[],pools:[{ name:"Svømmebasseng",kind:"teaching",add:true,measuredLength:12.5,temperatureRangeApproximate:[26,28],
      proof:"Svømmebassenget er 12,5 meter. Vanntemperatur: 27 grader C (+/- 1 grad)." }] },
  { sectionId:"no-klepphallen-symjehall",
    destination:["Klepphallen symjehall","Klepp kommune","1120","Klepphallen symjehall","Stasjonsvegen 26A, 4350 Kleppe","indoor",true],
    url:"https://klepp.kommune.no/artikkel/klepphallen",
    checkedAt:"2026-12-31T10:37:51.521Z",digest:"7bf8a3d1acf2b89d82de5bbe8781a00e93dae71ecefc38fd46cb426c4184c509",
    inventory:[],pools:[
      { name:"Stort basseng",kind:"lap",add:true,measuredLength:25,depth:[1.1,3.8],temperature:[28,28],
        proof:"Symjehallen har eit 25 meters basseng med vasstemperatur på 28 grader. På grunna er det frå 1,10m djupt og på det djupaste er det 3.8m djupt." },
      { name:"Barnebasseng",kind:"leisure",add:true,depth:[0.5,0.8],temperature:[33,33],proof:"Barnebasseng med vasstemperatur på 33 grader, dette er frå 50 til 80 cm djupt." },
    ] },
  { sectionId:"no-rakkestad-folkebad",
    destination:["Rakkestad folkebad","Rakkestad kommune","3120","Rakkestad folkebad","Skoleveien 12, 1890 Rakkestad","indoor",false],
    url:"https://www.rakkestad.kommune.no/kommunen-var/kultur-og-fritidstilbud/badet",
    checkedAt:"2026-12-31T10:37:52.501Z",digest:"6c22e5c5cf98b7991b1e05fb5f29f011585e1c31cb88ae651e0915fe150bb67a",
    pools:[{ name:"Svømmebasseng",kind:"teaching",temperatureRangeApproximate:[28,34],
      proof:"Temperaturen i vannet på onsdager er 34 grader, ca 32 grader på torsdager. De andre dagene er temperaturen ca 28 grader." }] },
  // Physical basin measurements in club-published invitations hosted by
  // Norges Svømmeforbund. Each dated document is corroborated by the
  // current national facilities register and the named 2026 meet record.
  // This is geometry, not a promise of lanes available during public swim.
  {
    sectionId:"no-eid-svommehall",
    website:"https://www.stad.kommune.no/tenester/kultur-idrett-og-fritid/svommehall/",
    destination:["Eid Svømmehall","Stad kommune","4649","Eid Svømmehall","Skulevegen 89, 6770 Nordfjordeid, Norge","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/Oktober/20261031EidSKHauststemneI.pdf",
    checkedAt:"2026-12-31T10:36:54.917Z",digest:"61f9601fdf5579234ffa8e71ee8669333d5cee9f36a0f0cae8068e9246557d99",pdfPage:2,
    inventory:[],pools:[{ name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,lanes:6,proof:"BASSENGET: 25 m med 6 baner" }],
  },
  {
    sectionId:"no-vardo-svommehall",
    website:"https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall",
    destination:["Vardø svømmehall","Vardø kommune","5634","Vardø svømmehall","Kirkegata 4, 9950 Vardø","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/September/20260912VardOSKHOstkapp2026I.pdf",
    checkedAt:"2026-12-31T10:36:55.887Z",digest:"f1bc65c9ac52c1350497939c51640a13883b7e1c34967d2c46e4ad7359cf4f5b",pdfPage:2,
    inventory:[],pools:[{ name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,lanes:6,proof:"Bassenget er 25m langt og har 6 baner." }],
  },
  {
    sectionId:"no-ueneshallen",
    website:"https://www.flekkefjord.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettsanlegg/svommehall/",
    destination:["Ueneshallen","Flekkefjord kommune","4207","Ueneshallen","Tunveien 18, 4400 Flekkefjord","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/November/20261122FlekkefjordSKListerstevnetI.pdf",
    checkedAt:"2026-12-31T10:36:56.317Z",digest:"13a5debbc335db9c8c8b0d27309cc0eb87d93b84eeba262bd05d1e63fcd1207f",pdfPage:2,
    inventory:[],pools:[{ name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,lanes:6,proof:"Bassenget: 25 meter, 6 baner med bølgebrytende baneskillere." }],
  },
  { sectionId:"no-nesodden-folkebad",
    destination:["Nesodden folkebad","Nesodden kommune","3212","Nesodden folkebad","Bjørnemyrveien 11, 1453 Bjørnemyr","indoor",false],
    url:"https://nesodden.friskus.com/events/2a14f6c6-f27c-466a-8043-37bf2d5416e4",
    checkedAt:"2026-12-31T10:32:05.408Z",digest:"664f5c15ce21e09a05d527c43087641ab8c8a4279aee57091ac5d95fd3e97c7d",
    inventory:[],pools:[{ name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,temperature:[27,27],
      proof:"Bassenget er på 25 meter, og holder 27 grader i vannet." }] },
  { sectionId:"no-enebakk-folkebad",
    destination:["Enebakk folkebad","Enebakk kommune","3220","Enebakk folkebad","Lotterudveien 4, 1912 Kirkebygda","indoor",false],
    url:"https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
    checkedAt:"2026-12-31T10:27:48.661Z",digest:"907a1877b438fd5ad70c0177d92d223595fce56a32160ff427d474148df12016",
    inventory:[],pools:[{ name:"Svømmebasseng",kind:"leisure",add:true,measuredLength:12.5,depth:[1,1.5],temperature:[29,32],
      proof:"Vanntemperatur: 29-32 grader Lengde på basseng: 12,5 m Dybde: 1-1,5 m" }] },
  // The national facilities register rounds displayed basin dimensions to
  // whole metres; the measurements below are corroborated independently by
  // the named municipal operator or the architect who designed the facility.
  {
    sectionId: "no-sunndal-svommehall",
    website: "https://www.sunndal.kommune.no/toppmeny/apningstider/sunndal-svommehall/",
    destination: ["Sunndal svømmehall","Sunndal kommune","1563","Sunndal svømmehall",null,"indoor",false],
    url: "https://www.sunndal.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall-idrett-og-fritid/sunndal-svommehall/",
    checkedAt: "2026-12-31T10:27:15.192Z",
    digest: "06d09d1b85de38729ad9b9fea4d10bb665f7046909f09790802d3e00d13881b7",
    inventory: [],
    pools: [
      { name:"Hovedbassenget", kind:"lap", add:true, measuredLength:25, lanes:6, temperature:[28,28],
        proof:"Hovedbassenget 25 meter langt Inndelt i 6 baner Holder en temperatur på 28 grader" },
      { name:"Varmtvannsbassenget", kind:"leisure", add:true, measuredLength:12.5, lanes:6, temperature:[34,34],
        proof:"Varmtvannsbassenget 12,5 meter langt Inndelt i 6 baner Holder en temperatur på 34 grader" },
    ],
  },
  {
    sectionId: "no-gullbringbadet",
    website: "https://www.gullbring.no/bad",
    destination: ["Gullbringbadet","Gullbringbadet","4020","Gullbringbadet","Gullbringvegen 34, 3800 Bø","indoor",false],
    url: "https://midt-telemark.kommune.no/vare-tjenester/kultur-fritid-og-frivillighet/frivillighet-aktivitet-og-idrett/idrettshaller/",
    checkedAt: "2026-12-31T10:27:15.071Z",
    digest: "02eaa3b4ef913977d0c873ed655de7d0333179d529f9f71a64c9dd4d5637d624",
    inventory: [],
    pools: [
      { name:"Hovedbasseng", kind:"lap", add:true, measuredLength:25, proof:"Badet har 25 m svømmebasseng med stupetårn" },
      { name:"Terapibasseng", kind:"leisure", add:true, proof:"varmt terapibad" },
    ],
  },
  { sectionId:"no-gullbringbadet",website:"https://www.gullbring.no/bad",
    destination:["Gullbringbadet","Gullbringbadet","4020","Gullbringbadet","Gullbringvegen 34, 3800 Bø","indoor",false],
    url:"https://midt-telemark.kommune.no/vare-tjenester/helse-og-mestring/folkehelse-rehabilitering-fysio-og-ergoterapi/kommunal-fysio-og-ergoterapitjeneste/",
    checkedAt:"2026-12-31T19:13:29.830Z",digest:"80e572aea67abfe372d64c62cacc46cb9fb40513db82a26395aa6c768d7dd175",
    pools:[{name:"Terapibasseng",kind:"leisure",temperature:[34,34],
      proof:"Heitehølen med 34 graders vann brukes som terapibasseng."}] },
  {
    sectionId: "no-barentsbadet",
    website: "https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    destination: ["Barentsbadet","Barentshallene KF","5605","Barentsbadet","Presteveien 30, 9900 Kirkenes","indoor",false],
    url: "https://nilstveit.no/prosjekter/svommehall-og-idrett/barentsbadet/",
    checkedAt: "2026-12-31T10:27:14.820Z",
    digest: "5d980ab145f46f1d01bc62b76a5fbe952b6538d8fd1cf2837903cc2c153f64ea",
    inventory: [],
    pools: [
      { name:"Idrettsbasseng", kind:"lap", add:true, measuredLength:25, proof:"25m idrettsbasseng" },
      { name:"Terapibasseng", kind:"leisure", add:true, measuredLength:12.5, proof:"varmtvanns- og terapibasseng på 12,5 m" },
      { name:"Barnebasseng", kind:"leisure", add:true, proof:"barnebasseng for de minste" },
      { name:"Boblebad", kind:"leisure", add:true, proof:"boblebad" },
    ],
  },
  // The actual 2027 federation invitation and corresponding January
  // 2026 invitation both give the approximate general nominal temperature
  // of the exact 25m sports basin; the completed architect and municipal
  // current facility identity corroborate the distinct other pools.
  // 2026 corroboration checked 2027-01-01T13:36:49.873Z via
  // https://www.medley.no/dokumenter/innbydelser/2026/Januar/20260124KirkenesSKKirkenesOpenI.pdf
  // SHA256 6c9297b15601b5ef260fd7983a52769dcf92092e58c872801bc37a23ea50fd70.
  {sectionId:"no-barentsbadet",
    website:"https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    destination:["Barentsbadet","Barentshallene KF","5605","Barentsbadet","Presteveien 30, 9900 Kirkenes","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2027/Januar/20270130KirkenesSKKirkenesopenI.pdf",
    checkedAt:"2027-01-01T13:36:35.783Z",digest:"ee64ecbd6d87ca8998f3cc7abd8b4047e5fb5ee1aed1aa8a7c3356625e698e91",pdfPage:2,
    pools:[{name:"Idrettsbasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Barentsbadet er 25m langt og har 6 baner. Kloret ferskvann med temperatur på ca. 27 grader."}]},
  {
    sectionId: "no-eknes-svommehall",
    destination: ["Eknes svømmehall","Eknes svømmehall","3301","Eknes svømmehall","Gamle Riksvei 246 B, 3055 Krokstadelva","indoor",false],
    url: "https://drammensbadet.no/eknes-svommehall/",
    checkedAt: "2026-12-31T09:35:00.000Z",
    digest: "9e92ad901b96c13351f171d709861a068dce064685e91b2d4b06aab501317041",
    pools: [
      // The exact daily schedule remains in the visitor notes. This is the
      // approximate span for the same public pool, not a simultaneous range.
      { name: "Hovedbasseng", kind: "lap", length: 25, temperatureRangeApproximate: [28,31],
        proof: "Temperaturer: Mandag – Onsdag: Ca 28°C Torsdag: Ca 30°C Fredag: Ca 31°C Lørdag – Søndag: Ca 30°C" },
    ],
  },
  {
    sectionId: "no-fyri-pool-club",
    destination: ["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
    url: "https://fyrinorway.com/pool-club/",
    checkedAt: "2026-12-31T09:32:00.000Z",
    digest: "2afe2b2b91bfaf9e1659b5d4063cd4fac305023a72bf20836ecf463990970f8f",
    pools: [
      { name: "Innebasseng", kind: "leisure", temperature: [35,35], proof: "Heated pools inside and out, a daybed with your name on it, and a drink that arrives without much asking. A day in the mountains earns you this: 35°C water" },
      { name: "Utebasseng", kind: "leisure", temperature: [35,35], proof: "Heated pools inside and out, a daybed with your name on it, and a drink that arrives without much asking. A day in the mountains earns you this: 35°C water" },
    ],
  },
  {
    sectionId: "no-kippermoen-idrettssenter",
    website: "https://www.fritidivefsn.no/aktivitet/svommehall/",
    destination: ["Kippermoen folkebad","Vefsn kommune","1824","Kippermoen folkebad","Kippermovegen 30, 8661 Mosjøen","indoor",false],
    url: "https://kippermoen.no/artikler/velkommen-til-v%C3%A5re-nyrenoverte-basseng",
    checkedAt: "2026-12-31T09:29:00.000Z",
    digest: "23ec561b4f56c8c41ec8a8d62c9738ccfd19489df7fcdd82c25cd24e29f3223d",
    inventory: ["25 m basseng"],
    pools: [
      { name: "25 m basseng", kind: "lap", length: 25, temperature: [28,28], proof: "Vanntemperatur ligger på 28 grader." },
      { name: "Barnebassenget", kind: "leisure", add: true, temperature: [34,34], proof: "Vanntemperatur ligger på 34 grader. Her kan de aller minste leke og plaske" },
      { name: "Terapibassenget", kind: "leisure", add: true, temperature: [34,34], proof: "Vanntemperatur ligger her på 34 grader" },
    ],
  },
  {
    sectionId: "no-austratt-svommehall",
    website: "https://austratt.actorsmartbook.no/",
    destination: ["Austrått svømmehall","Sandnes kommune","1108","Austrått svømmehall","Kjervastadveien 2, 4325 Sandnes, Norge","indoor",false],
    url: "https://www.sandnes.kommune.no/artikkel/austraatt-svoemmehall",
    checkedAt: "2026-12-31T09:28:00.000Z",
    digest: "a2937e0407412eb51078ff1434cc97ee726768a99180f5706a607c24f5bad836",
    pools: [
      { name: "25 m basseng", kind: "lap", length: 25, temperature: [27.5,27.5], proof: "Vanntemperatur på 27,5 grader i hovedbassenget og 34 grader i terapibassenget" },
      { name: "Terapibasseng", kind: "leisure", temperature: [34,34], proof: "Vanntemperatur på 27,5 grader i hovedbassenget og 34 grader i terapibassenget" },
    ],
  },
  {
    sectionId: "no-leknes-svommehall",
    website: "https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    destination: ["Lofoten Arena svømmehall","Vestvågøy kommune","1860","Lofoten Arena svømmehall","Idrettsgata 56, 8370 Leknes","indoor",false],
    url: "https://www.lofotenarena.com/om-oss",
    checkedAt: "2026-12-31T05:58:00.000Z",
    digest: "1e0cc28d193e0e2115d2949217d38c00234977383cb8f543c498fa74b1180fb0",
    inventory: [],
    pools: [
      { name: "Hovedbasseng", kind: "lap", add: true, measuredLength: 25, proof: "25-meters svømmebasseng" },
      { name: "Terapibasseng", kind: "leisure", add: true, proof: "terapibasseng" },
      { name: "Babybasseng", kind: "leisure", add: true, proof: "babybasseng" },
      { name: "Jacuzzi", kind: "leisure", add: true, proof: "jacuzzi" },
      { name: "Kuldekulp", kind: "leisure", add: true, proof: "kuldekulp" },
    ],
  },
  {
    sectionId: "no-bjerkvik-svommehall",
    destination: ["Bjerkvik svømmehall","Narvik kommune","1806","Bjerkvik svømmehall","Nattmålsveien 11, 8530 Bjerkvik","indoor",false],
    url: "https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/",
    checkedAt: "2026-12-31T05:58:00.000Z",
    digest: "3bbffd6c74813a26ff037c5a8b2c13eda3fb064ea0a808b76478e594b09b1e5a",
    pools: [{ name: "25 m basseng", kind: "lap", length: 25, temperatureApproximate: 27.5,
      proof: "Vanntemperaturen ligger på rundt 27,5 grader i snitt." }],
  },
  {
    sectionId:"no-brattvag-svommehall",
    website:"https://bra-svom.com/",
    destination:["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false],
    url:"https://www.haram.kommune.no/kultur-idrett-og-fritid/idrett/idrettshallar-og-svommehall/",
    checkedAt:"2026-12-31T03:34:00.000Z",
    digest:"4e90fc71bdcd0d7d13aca7ff672d321cf114ce1a97092db64a89a799ab588f13",
    inventory:[],
    pools:[{name:"Hovedbasseng",kind:"lap",add:true,measuredLength:25,
      proof:"Svømmehallen har eit 25 m basseng."}],
  },
  {
    sectionId:"no-brattvag-svommehall",
    website:"https://bra-svom.com/",
    destination:["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false],
    url:"https://bra-svom.com/fredager",
    checkedAt:"2026-12-31T03:42:00.000Z",
    digest:"e7a1323f69d3ce608ce974ee75ae94a6f882dc6f384015de9e4055e5fe575bab",
    pools:[{name:"Hovedbasseng",kind:"lap",length:25,lanes:6,
      proof:"Rekrutt Svømmetrening BSK (Bane 1-2) kl.17.15 - 18.45 - B Svømmetrening BSK (Bane 3-4) kl.17.15 - 20.00 - A Svømmetrening BSK (Bane 5-6)"}],
  },
  {
    sectionId: "no-nordlysbadet",
    website: "https://www.nordlysbadet.no/",
    destination: ["Nordlysbadet","Nordlysbadet","5601","Nordlysbadet","Markedsgata 27, 9600 Alta","indoor",false],
    digest: "52698ba868c12df6a5cdbf78290b400b700fe3b899705c7513df89cd7399dc53",
    url: "https://www.nordlysbadet.no/om-oss/",
    checkedAt: "2026-12-31T01:11:00.000Z",
    inventory: ["Hovedbasseng","Opplæringsbasseng","Aktivitetsbasseng","Plaskebasseng","Barnebasseng","Boblebad"],
    pools: [
      { name: "Plaskebasseng", kind: "leisure", temperature: [30,30], proof: "Plaskebasseng: 0,9 m dybde. 30 grader" },
      { name: "Barnebasseng", kind: "leisure", temperature: [34,34], proof: "Barnebasseng: 0,35 m dybde. 34 grader" },
      { name: "Strømningskanal", kind: "leisure", add: true, temperature: [30,30], proof: "Strømningskanal: 1,2 m dybde. 30 grader" },
      { name: "Iskulp i velværeavdeling", kind: "leisure", add: true, temperature: [14,16], proof: "Iskulp i velværeavdeling: 14-16 grader" },
      { name: "Utendørs stamp", kind: "leisure", add: true, temperature: [38,38], proof: "Utendørs stamp: 38 grader" },
    ],
  },
  {
    sectionId: "no-agotnes",
    website: "https://www.bvsk.no/publikumssvomming/",
    url: "https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",
    checkedAt: "2026-12-30T07:58:08.705Z",
    inventory: [],
    destination: ["Ågotnes","Ågotnes","4626","Ågotnes","Hamramyra 10, 5363 Ågotnes","indoor",false],
    digest: "ca9aa6215fdc93310cc9ef7913f24ed59ea65c6861ac26c6315beafec6263da9",
    pdfPage: 18,
    pools: [
      { name: "Symjebasseng", add: true, measuredLength: 25, proof: "Ågotnes skule, svømmehall Ågotnes v/Ågotnes skule og Tranevågen U.skule 25 m basseng" },
    ],
  },
  {
    sectionId: "no-ardalshallen",
    url: "https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
    checkedAt: "2026-12-30T04:22:08.603Z",
    destination: ["Årdalshallen svømmebasseng","Årdal kommune","4643","Årdalshallen svømmebasseng","Jotunvegen 13","indoor",false],
    digest: "263d84f1854e3f68bdb762d06727e6fde51242a7463ca839d08b559f1c3867ca",
    pools: [
      { name: "25 m basseng", kind: "lap", length: 25, temperature: [25,27], proof: "Oppvarma 25-meters innandørs symjebasseng Vasstemperatur 25-27 grader" },
    ],
  },
  {
    sectionId: "no-asnes-svommehall",
    url: "https://www.asnes.kommune.no/tjenester/kultur-idrett-og-fritid/asnes-svommehall/",
    checkedAt: "2026-12-30T04:22:08.724Z",
    inventory: [],
    destination: ["Åsnes svømmehall","Åsnes kommune","3418","Åsnes svømmehall","Skolevegen 11, 2270 Flisa","indoor",false],
    digest: "abab0002fec89f1654fe81e456ee0a22e568b65826dca78eeaa5327642e0ce5b",
    pools: [
      { name: "25 m basseng", add: true, measuredLength: 25, proof: "Åsnes svømmehall har 25 meters basseng. Vanntemperatur er ca. 28 grader Celsius.", temperatureApproximate: 28 },
    ],
  },
  {
    sectionId: "no-badelandet-i-dyreparken",
    website: "https://www.dyreparken.no/badelandet/",
    url: "https://www.dyreparken.no/opplevelser/badelandet-inne/",
    checkedAt: "2026-12-30T06:37:50.900Z",
    inventory: ["Havbassenget ute","Bølgen"],
    destination: ["Badelandet i Dyreparken","Badelandet i Dyreparken","4204","Badelandet i Dyreparken","Badelandet, Kardemomme By, Kristiansand, Norge","mixed",false],
    digest: "aa3d7d5339a2c63c9d81243b5aa617d5bf6f4450673e831f687920125b0e91d0",
    pools: [
      { name: "Stampen", kind: "leisure", add: true, temperatureApproximate: 40, proof: "Stampen er et boblebad i Badelandet som holder rundt 40 grader." },
    ],
  },
  {
    sectionId: "no-beitostolen-helsesportsenter",
    url: "https://www.bhss.no/utleie/offentlig-bading",
    checkedAt: "2026-12-30T04:22:03.847Z",
    inventory: [],
    destination: ["Beitostølen helsesportsenter","Beitostølen helsesportsenter","3453","Beitostølen helsesportsenter","Sentervegen 4, 2953 Beitostølen","indoor",false],
    digest: "b13633508db4974fde05144724492ca481a302517ef364a5ec62df93f4081ac6",
    pools: [
      { name: "25 meters basseng", add: true, measuredLength: 25, proof: "ett 25 meters basseng som holder 27°C", temperature: [27,27] },
      { name: "Terapibasseng", kind: "leisure", add: true, temperature: [34,34], proof: "ett terapibasseng som holder 34°C" },
    ],
  },
  {
    sectionId: "no-britannia-spa",
    website: "https://britannia.no/en/spa/spa",
    url: "https://britannia.no/en/collector/britannia-spa-a-wellness-experience-in-trondheim",
    checkedAt: "2026-12-30T08:08:04.387Z",
    inventory: ["12.5 m basseng"],
    destination: ["Britannia Spa","Britannia Hotel","5001","Britannia Spa","Dronningens gate 5, 7011 Trondheim","indoor",false],
    digest: "44e51bbd92c4df8e7a7d4a67fddbec00f7acb2d0d6efdd9e1301f5fd49caeb7d",
    pools: [
      { name: "Velværebasseng", kind: "leisure", add: true, temperature: [37,37], proof: "The wellness pool is maintained at a comfortable 37 degrees" },
    ],
  },
  {
    sectionId: "no-bybadet",
    website: "https://bybadet.no/",
    url: "https://bybadet.no/fasiliteter",
    checkedAt: "2026-12-30T04:34:25.957Z",
    inventory: [],
    destination: ["Bybadet","Bybadet","1508","Bybadet","Parkgata 11B, 6003 Ålesund","indoor",false],
    digest: "359485a5013d47aefc8b56ca9a5a05c4243c907f64d5952bbde8b65254a54dbc",
    pools: [
      { name: "Svømmebassenget", kind: "lap", add: true, measuredLength: 50, proof: "Bassenget har 3 baner og er 50m langt, men er delt på midten slik at det er 3 stk 25 meterbaner på begge sider av midtdeleren. Svømmebassenget holder en temperatur ca 27,5 grader.", swimLength: 25, lanes: 3, temperatureApproximate: 27.5 },
      { name: "Bølgebasseng", kind: "leisure", add: true, depth: [0,1.8], proof: "Bølgebassenget har en dybde fra 0-1,8 meter" },
      { name: "Barnebasseng", kind: "leisure", add: true, depth: [0.3,0.3], proof: "Barnebasseng For våre minste gjester har vi et eget basseng med passelig dybde (0,3 meter dypt)" },
      { name: "Aktivitetsbasseng", kind: "leisure", add: true, depth: [1.5,4.1], proof: "Aktivitetsbasseng Vi har et stort basseng til lek og moro for store og små. Dybden på den grunnere delen er 1,5 meter, mens det er 4,1 meter på det dypeste." },
      { name: "Boblebad", kind: "leisure", add: true, temperatureApproximate: 36, proof: "Boblebadet holder en temperatur på ca. 36 grader." },
    ],
  },
  {
    sectionId: "no-dalen-svommehall",
    url: "https://www.fetsk.no/folkebad/",
    checkedAt: "2026-12-30T04:22:04.060Z",
    destination: ["Dalen svømmehall","Dalen svømmehall","3205","Dalen svømmehall","Kinnveien 56, 1903 Gan","indoor",false],
    digest: "7f16dc9663959b453a27f93f515cca118e33398c972eb0ccc4b1e89c7764f4de",
    pools: [
      { name: "Hovedbasseng", documentedTemperature: true, kind: "lap", length: 25, temperature: [29,30], proof: "hallen ved Dalen skole. Vannet holder 29-30 grader." },
    ],
  },
  {
    sectionId: "no-dampsaga-bad-gym",
    website: "https://dampsaga-bad.no/",
    url: "https://dampsaga-bad.no/vare-bassenger",
    checkedAt: "2026-12-30T04:35:07.585Z",
    inventory: [],
    destination: ["Dampsaga Bad & Gym","Dampsaga Bad & Gym","5006","Dampsaga Bad & Gym","Sagmesterveien 2B, 7725 Steinkjer","indoor",false],
    digest: "47cc7b764e9c0ebe8d8a9d1da80e83358c212919329cfda816a9b54b84406d06",
    pools: [
      { name: "25 m svømmebasseng", kind: "lap", add: true, measuredLength: 25, proof: "25 m svømmebasseng Dybde: 3.6 m på dypeste, 90 cm på grunneste. Temperatur: 28° C Bassenget har baneskillere hvor deler av bassenget er forbeholdt mosjonssvømming.", depth: [0.9,3.6], temperature: [28,28] },
      { name: "Opplæringsbasseng", kind: "teaching", add: true, depth: [0.75,0.75], proof: "Opplæringsbasseng Dybde: 75cm Temperatur: 31° C", temperature: [31,31] },
      { name: "Lekebasseng", kind: "leisure", add: true, depth: [0,0.9], proof: "Lekebasseng Dybde: 0-90 cm Temperatur: 31° C", temperature: [31,31] },
      { name: "Varmebasseng", kind: "leisure", add: true, depth: [0.9,1.6], proof: "Varmebasseng Dybde: 90 cm -1,6 m Temperatur: 34° C", temperature: [34,34] },
      { name: "Heve/senkebasseng", add: true, depth: [0,1.6], proof: "Heve/senkebasseng Dybde: 0-1,6 m Temperatur: 34° C", temperature: [34,34] },
      { name: "Babybasseng", kind: "leisure", add: true, depth: [0.2,0.2], proof: "Babybasseng Dybde: 20 cm Temperatur: 34° C", temperature: [34,34] },
      { name: "Aktivitetsbasseng", kind: "leisure", add: true, depth: [1.3,1.3], proof: "Aktivitetsbasseng Dybde: 1.30 m Temperatur: 31° C", temperature: [31,31] },
    ],
  },
  {
    sectionId: "no-dysjaland-svommehall",
    url: "https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/dysjalandshallen/",
    checkedAt: "2026-12-30T04:21:30.983Z",
    inventory: [],
    destination: ["Dysjaland svømmehall","Sola kommune","1124","Dysjaland svømmehall","Tjeltavegen 3, 4054 Tjelta","indoor",false],
    digest: "421e2f9079802d4966ca1b76500c3e4f58b2257ab01ad2a29743d63978f14e94",
    pools: [
      { name: "Svømmebasseng", add: true, measuredLength: 25, proof: "Bassengstørrelse: 25 x 12,5 meter. Dybde: 1 meter på det grunneste og 4,2 meter på det dypeste. Temperatur: 28,5 grader.", width: 12.5, depth: [1,4.2], temperature: [28.5,28.5] },
    ],
  },
  {
    sectionId: "no-elverum-svommehall",
    website: "https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    url: "https://en.visitostnorge.no/listing/elverum-sv%C3%B8mmehall/295203306/",
    checkedAt: "2026-12-30T07:58:20.624Z",
    inventory: [],
    destination: ["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],
    digest: "ca45350545ea731c2d73e966fa82f38324a26177cdeb3c0a75d05943e1d3d155",
    pools: [
      { name: "Svømmebasseng", add: true, measuredLength: 25, proof: "Elverum svømmehall har et svømmebasseng på 12,5 x 25 meter med stupetårn og barnebasseng.", width: 12.5 },
    ],
  },
  // Current regional full facility description, current municipality
  // same venue and current club independently distinguish the separate
  // small and large basins. Preserve the independent federation temp.
  {sectionId:"no-elverum-svommehall",
    website:"https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    destination:["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],
    url:"https://en.visitostnorge.no/listing/elverum-sv%C3%B8mmehall/295203306/",checkedAt:"2027-01-01T16:55:16.848Z",
    digest:"ca45350545ea731c2d73e966fa82f38324a26177cdeb3c0a75d05943e1d3d155",elverumChildExpansion:true,
    pools:[{name:"Barnebasseng",kind:"leisure",add:true,proof:"Elverum svømmehall har et svømmebasseng på 12,5 x 25 meter med stupetårn og barnebasseng."}]},
  // December 5, 2026 federation invitation describes the ordinary
  // physical competition basin and its published temperature. The result
  // is a nominal 27°C observation, not current measured water or an
  // assumption about any other pool.
  {sectionId:"no-elverum-svommehall",
    website:"https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    destination:["Elverum svømmehall","Elverum kommune","3420","Elverum svømmehall","Eivind Torps veg 6, 2408 Elverum","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205ElverumSvOmmingJulesvOm2026I.pdf",
    checkedAt:"2027-01-01T13:36:49.717Z",digest:"73ec09bcee1ac5e5be2b0f9dc946b9868b5cefb2f81665596104d75c5d726e62",pdfPage:1,
    pools:[{name:"Svømmebasseng",length:25,temperatureApproximate:27,
      proof:"Bassenget: 25 meter og 6 baner Ferskvann Bølgebrytende banetau Vanntemperatur 27oC"}]},
  {
    sectionId: "no-fron-badeland",
    website: "https://fronbadeland.no/",
    url: "https://fronbadeland.no/om-oss/",
    checkedAt: "2026-12-30T04:34:28.511Z",
    inventory: [],
    destination: ["Fron Badeland","Fron Badeland","3438","Fron Badeland","Glasmestermoen 10, 2647 Sør-Fron","indoor",false],
    digest: "896ce8d1536bdd64cffb44475e8242aa0632992793933026b7758fc539fac252",
    pools: [
      { name: "Svømmebasseng", kind: "lap", add: true, measuredLength: 25, proof: "25 meters svømmebasseng med 6 baner, startpaller og vendebrett.", lanes: 6 },
      { name: "Terapibasseng", kind: "leisure", add: true, measuredLength: 12.5, proof: "12,5 meters terapibasseng med rullestolrampe og 5 baner som alltid holder 32 graders varme.", lanes: 5, temperature: [32,32] },
    ],
  },
  {
    sectionId: "no-grevlingen-svommehall",
    url: "https://www.vestby.kommune.no/tjenester/kultur-og-idrett/svommehall",
    checkedAt: "2026-12-30T04:22:04.822Z",
    inventory: [],
    destination: ["Grevlingen svømmehall ","Vestby kommune","3216","Grevlingen svømmehall ","Sonsveien 53, 1555 Son","indoor",false],
    digest: "783955a7a941d7ce4cbd4f76569013099a9ced9f40f26e170779f530f7f00074",
    pools: [
      { name: "Svømmebasseng", add: true, measuredLength: 25, proof: "Bassenget er 25 x 12 meter. Temperaturen på badevannet i Grevlingen svømmehall er 28 grader.", width: 12, temperature: [28,28] },
    ],
  },
  {
    sectionId: "no-hjeltefjorden-arena-svommehall",
    website: "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/",
    url: "https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",
    checkedAt: "2026-12-30T07:58:08.705Z",
    inventory: [],
    destination: ["Hjeltefjorden Arena svømmehall","Øygarden kommune","4626","Hjeltefjorden Arena svømmehall","Ternholmvegen 61","indoor",false],
    digest: "ca9aa6215fdc93310cc9ef7913f24ed59ea65c6861ac26c6315beafec6263da9",
    pdfPage: 18,
    pools: [
      { name: "Hovudbasseng", add: true, measuredLength: 25, proof: "Hjeltefjorden arena og svømmehall Rong v/Øygarden u.skule 25 m basseng stupetårn" },
    ],
  },
  // The same reviewed municipal completed inventory also identifies a
  // distinct child basin (page 10), corroborated by the completed general
  // contractor reference https://www.ulveseth.no/prosjekter/hjeltefjorden-arena-symjehall/
  // (checked 2027-01-01T13:55:25.031Z, 250878fa6993d91f83d89a6c818fc1226b5c486fce848cb91f7cd0f5dc7fbbd5).
  // Keep the existing municipal geometry owner, exact main length and all
  // independent temperatures: no child dimension or water temp inferred.
  {sectionId:"no-hjeltefjorden-arena-svommehall",
    website:"https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/fritid/offentleg-bading/",
    destination:["Hjeltefjorden Arena svømmehall","Øygarden kommune","4626","Hjeltefjorden Arena svømmehall","Ternholmvegen 61","indoor",false],
    url:"https://www.oygarden.kommune.no/_f/p1/i3a7338b4-c9bf-46c5-ba03-14ba490aa6cb/behovsanalyse-idrettsanlegg-i-oygarden.pdf",
    checkedAt:"2027-01-01T13:55:26.141Z",digest:"ca9aa6215fdc93310cc9ef7913f24ed59ea65c6861ac26c6315beafec6263da9",pdfPage:10,
    inventory:[],priorLayout:{checkedAt:"2026-12-30T07:58:08.705Z",pools:[{name:"Hovudbasseng",measuredLength:25}]},
    pools:[{name:"Hovudbasseng",add:true,measuredLength:25,proof:"Hjeltefjorden arena og svømmehall 25 m basseng, stupetårn, barnebasseng"},
      {name:"Barnebasseng",kind:"leisure",add:true,proof:"Hjeltefjorden arena og svømmehall 25 m basseng, stupetårn, barnebasseng"}]},
  {
    sectionId: "no-holmlia-bad",
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/holmlia-bad/",
    checkedAt: "2026-12-30T04:21:15.302Z",
    destination: ["Holmlia bad","Oslo kommune","0301","Holmlia bad","Holmlia senter vei 34, 1255 Oslo","indoor",false],
    digest: "531044cb72f507baa2dba7b737f5cec70323deaa2c892415971386d572ab0d27",
    pools: [
      { name: "Hovedbasseng", documentedTemperature: true, kind: "lap", length: 25, temperature: [28,28], proof: "Hovedbasseng Lengde: 25 meter Dybde: 0,9-1.8 meter Temperatur: 28 grader" },
    ],
  },
  {
    sectionId: "no-horten-svommehall",
    url: "https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/",
    checkedAt: "2026-12-30T04:22:05.263Z",
    inventory: [],
    destination: ["Horten svømmehall","Horten kommune","3901","Horten svømmehall","Skolegata 9, 3182 Horten","indoor",false],
    digest: "816c5becf764c07ac5104d3a24674a1919fadcc897cb52db3fcf34971815c757",
    pools: [
      { name: "Svømmebasseng", kind: "lap", add: true, measuredLength: 25, proof: "et basseng på 25 x 12,5 meter for trening, mosjon og lek, stupefasiliteter (1, 3 og 5 m), vannsklie og badstue. Temperaturen i bassenget er 28,5 grader.", width: 12.5, temperature: [28.5,28.5] },
    ],
  },
  {
    sectionId: "no-jessheimbadet",
    website: "https://www.jessheimbadet.no/",
    url: "https://www.jessheimbadet.no/fasiliteter/",
    checkedAt: "2026-12-30T04:34:33.138Z",
    inventory: [],
    destination: ["Jessheimbadet","Jessheimbadet","3209","Jessheimbadet","Aktivitetsveien 11, 2050 Jessheim","indoor",false],
    digest: "c5d7332b82d6d1ed371f31544840f532e9362cf226f916e23c1191910eca6a36",
    pools: [
      { name: "Idrettsbassenget", kind: "lap", add: true, measuredLength: 25, proof: "Idrettsbassenget Størrelse: 25 x 21 meter Antall baner: 8 baner Dybde: 1,85 meter Temperatur: 27-28 grader", width: 21, lanes: 8, depth: [1.85,1.85], temperature: [27,28] },
      { name: "Stupebasseng", kind: "diving", add: true, measuredLength: 12.1, proof: "Stupebasseng Størrelse: 12,1 x 11,55 meter Dybde: 3,90 meter Stup: 1, 3 og 5 meter Temperatur: 27-28 grader", width: 11.55, depth: [3.9,3.9], temperature: [27,28] },
      { name: "Opplæringsbasseng", kind: "teaching", add: true, measuredLength: 12.5, proof: "Opplæringsbasseng – Med hev og senk bunn Størrelse: 12,5 x 9,6 meter Dybde: 0 – 160 cm – Bunnen kan fleksibelt tilpasses etter behov Temperatur: 32-34 grader", width: 9.6, depth: [0,1.6], temperature: [32,34] },
      { name: "Terapibasseng", kind: "leisure", add: true, measuredLength: 12.5, proof: "Terapibasseng Størrelse: 12,5 x 9,6 meter Dybde: 90 – 160 cm Temperatur: 32-34 grader", width: 9.6, depth: [0.9,1.6], temperature: [32,34] },
      { name: "Velværebasseng", kind: "leisure", add: true, measuredLength: 10.37, proof: "Velværebasseng Størrelse: 10,37 x 3,495 meter Dybde: 120 cm Temperatur: 32-34 grader", width: 3.495, depth: [1.2,1.2], temperature: [32,34] },
      { name: "Barnebasseng", kind: "leisure", add: true, depth: [0,0.3], proof: "Barnebasseng Størrelse: 36,6 m2 Dybde: 0 – 30 cm Temperatur: 32-34 grader", temperature: [32,34] },
      { name: "Boblebad", kind: "leisure", add: true, temperature: [37,39], proof: "Boblebad Kapasitet: 5 personer Temperatur: 37-39 grader" },
    ],
  },
  {
    sectionId: "no-kjolnesbadet",
    website: "https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
    url: "https://www.visittelemark.no/produkter/kjolnesbadet",
    checkedAt: "2026-12-30T07:25:41.777Z",
    inventory: [],
    destination: ["Kjølnesbadet","Porsgrunn kommune","4001","Kjølnesbadet","Kjølnes Ring 60","indoor",false],
    digest: "995fd8f6f877bc6cf8e17fcb94a937d0a20d988960e5e60614596a82b383e020",
    pools: [
      { name: "Hovedbasseng", kind: "lap", add: true, measuredLength: 25, proof: "Hovedbassenget måler 25 x 25 meter og har hele 10 svømmebaner. Temperatur: Bassenget holder ordinært en behagelig temperatur på 28Grad C.", width: 25, lanes: 10, temperature: [28,28] },
    ],
  },
  {
    sectionId: "no-kongstenbadet",
    url: "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    checkedAt: "2026-12-30T04:21:46.102Z",
    destination: ["Kongstenbadet svømmehall","Fredrikstad kommune","3107","Kongstenbadet svømmehall","Torsnesveien 12, 1630 Fredrikstad","indoor",false],
    digest: "067a88d9e388627b4e20a01f0a56dc72903e8e269a517a84dec35876146d02d2",
    pools: [
      { name: "25 m basseng", kind: "lap", length: 25, temperature: [28,28], proof: "Bassengstørrelsen er 25 m x 12,5 m med temperatur 28°" },
      { name: "Barne- og plaskebasseng", kind: "leisure", length: 10, temperature: [34,34], proof: "Barnebassenget er 10 m x 4 m med temperatur 34°C" },
    ],
  },
  {
    sectionId: "no-lier-svommehall",
    website: "https://www.lier.kommune.no/kultur-og-fritid/lierhallen/",
    url: "https://www.lier.kommune.no/contentassets/5a114756af5c4781952309b500752d58/vedtatt-anleggsplan-2022-26.pdf",
    checkedAt: "2026-12-30T07:59:45.671Z",
    inventory: [],
    destination: ["Lier svømmehall","Lier kommune","3312","Lier svømmehall","Jensvollveien 44, 3400 Lier, Norge","indoor",false],
    digest: "43d5dddfa51988488c0297502fe3b7db93aac7e8ddffa776d63c86025e71d56b",
    pdfPage: 18,
    pools: [
      { name: "Svømmebasseng", add: true, measuredLength: 25, proof: "Lier har en liten, tradisjonell svømmehall med 25m basseng i Lierhallen." },
    ],
  },
  {
    sectionId: "no-moa-svommehall",
    website: "https://moasvommehall.no/",
    url: "https://moasvommehall.no/fasiliteter/",
    checkedAt: "2026-12-30T04:34:32.865Z",
    inventory: [],
    destination: ["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false],
    digest: "274acc8f990b662cabd09924fcd5ad0534aa067f78caeba24c5d258a1da57602",
    pools: [
      { name: "Konkurransebasseng", kind: "lap", add: true, measuredLength: 25, proof: "25 meter konkurransebasseng" },
      { name: "Terapibasseng", kind: "leisure", add: true, temperature: [33,33], proof: "Oppvarmet terapibasseng (33 grader)" },
    ],
  },
  {
    sectionId: "no-moldebadet",
    website: "https://www.moldebadet.no/",
    url: "https://www.moldebadet.no/bassengene-vare/idrettsbassenget/",
    checkedAt: "2026-12-30T04:22:19.151Z",
    destination: ["Moldebadet","Moldebadet","1506","Moldebadet","Gideonvegen 1, 6412 Molde","indoor",false],
    digest: "42203b2f52b0cff9b8faba3b019a76a979d03194988a25a010af9d2865b37fbb",
    pools: [
      { name: "Idrettsbasseng", kind: "lap", length: 25, lanes: 6, proof: "Bassenget har plass til inntil seks svømmebaner, hver på 25 meter" },
    ],
  },
  {
    sectionId: "no-nannestad-svommehall",
    url: "https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/",
    checkedAt: "2026-12-30T04:22:06.454Z",
    inventory: [],
    destination: ["Nannestad svømmehall","Nannestad kommune","3238","Nannestad svømmehall","Smedstuvegen 6","indoor",false],
    digest: "aa5c8a22fb1fd0a99c00c63661bb3391595c122225023918f739e97d483f05dd",
    pools: [
      { name: "25 m basseng", kind: "lap", add: true, measuredLength: 25, proof: "Svøm kun på høyreside i treningsbanen i 25 meter bassenget." },
    ],
  },
  {
    sectionId: "no-nes-svommehall",
    website: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    url: "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/tilbud/fasiliteter-i-nes-svommehall/",
    checkedAt: "2026-12-30T04:34:34.986Z",
    inventory: [],
    destination: ["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    digest: "d7c88465685a0d4e481ad79ecf4407b1bc40144db2d14497874b682318c75b7e",
    pools: [
      { name: "25 m basseng", add: true, measuredLength: 25, proof: "25 meter basseng: 1,35-3,85 meter dypt. 27-28C", depth: [1.35,3.85], temperature: [27,28] },
      { name: "Terapibasseng", kind: "leisure", add: true, depth: [0.9,1.6], proof: "Terapi basseng: 0,9-1,6 meter dypt. 32-34C", temperature: [32,34] },
      { name: "Aktivitetsbasseng", kind: "leisure", add: true, depth: [1.2,1.2], proof: "Aktivitets basseng: Klatrevegg, Boblebenk, 1,2 meter dypt. 32-34C", temperature: [32,34] },
      { name: "Babybasseng", kind: "leisure", add: true, depth: [0.3,0.3], proof: "Babybasseng: Med en babysklie, 30 cm dypt. 32-34C", temperature: [32,34] },
    ],
  },
  // The current municipal operator describes the exact same main 25 m
  // basin and 1/3/5 m fixed platforms. The commissioned architect's
  // completed 2017 project explicitly identifies the six-lane training
  // basin. Lane count only: no promise that all six are open simultaneously.
  {sectionId:"no-nes-svommehall",website:"https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/",
    destination:["Nes svømmehall","Nes kommune","3228","Nes svømmehall","Kjuushagen 9, 2150 Årnes","indoor",false],
    url:"https://nunoarkitektur.no/prosjekter/bad/nes-sv%C3%B8mmehall",checkedAt:"2027-01-01T10:58:31.547Z",
    digest:"686b2a7ec2a0b506daa15c8a3a1f4afe9a93af3ea768af5722008002b6d1e013",
    pools:[{name:"25 m basseng",length:25,lanes:6,
      proof:"Svømmehallen inneholder treningsbasseng med 6 baner, stupetårn med en, tre og fem meter"}]},

  {
    sectionId: "no-orland-svommehall",
    url: "https://www.orland.no/idrett-og-aktiviteter/svomming",
    checkedAt: "2026-12-30T04:22:08.509Z",
    inventory: [],
    destination: ["Ørland svømmehall","Ørland svømmehall","5057","Ørland svømmehall","Kirkeveien 3A","indoor",false],
    digest: "6187004ae7d8750d6c7692aa7e5e574029029bd5ec114d8eda3cea4b5326eb52",
    pools: [
      { name: "Svømmebasseng i Brekstad", add: true, measuredLength: 25, proof: "Brekstad Svømmehall 27 grader i vannet 25m x 12,5m 50 m innendørs vannsklie Stupetårn (1 meter og 3 meter) 3,90 meter dypt på det dypeste", width: 12.5, depthMaximum: 3.9, temperature: [27,27] },
    ],
  },
  {
    sectionId: "no-polarbadet",
    website: "https://www.polarbadet.no/",
    url: "https://www.polarbadet.no/badelandet",
    checkedAt: "2026-12-30T04:34:35.709Z",
    destination: ["Polarbadet","Polarbadet","5524","Polarbadet","Ole Reistads vei 35, 9325 Bardufoss","indoor",false],
    digest: "92fe254d32e95a15ef833e68b346a3ac0b07d70a156b414a94bf5b21cab3bc7d",
    pools: [
      { name: "Terapibasseng", kind: "teaching", temperature: [34,34], proof: "Terapibasseng Her holder vannet 34 °C." },
    ],
  },
  // The same reviewed Polarbadet operator page identifies the sports basin
  // as 25 m. Move only the exact blank geometry inventory to this source;
  // temperatures already independently attributed to other basins survive.
  { sectionId:"no-polarbadet",website:"https://www.polarbadet.no/",
    destination:["Polarbadet","Polarbadet","5524","Polarbadet","Ole Reistads vei 35, 9325 Bardufoss","indoor",false],
    url:"https://www.polarbadet.no/badelandet",checkedAt:"2026-12-31T15:15:13.321Z",
    digest:"92fe254d32e95a15ef833e68b346a3ac0b07d70a156b414a94bf5b21cab3bc7d",
    geometryPriorSource:{url:"https://www.polarbadet.no/",checkedAt:"2026-12-12T11:48:10.325Z"},
    geometryPrior:[{name:"Idrettsbasseng",kind:"lap"},{name:"Terapibasseng",kind:"teaching"},{name:"Innendørs boblebad",kind:"leisure"},{name:"Utendørs boblebad",kind:"leisure"}],
    pools:[{name:"Idrettsbasseng",kind:"lap",measuredLength:25,proof:"Svømmebaner og stup Svøm i 25-metersbassenget eller prøv stupetårnet."},
      {name:"Terapibasseng",kind:"teaching"},{name:"Innendørs boblebad",kind:"leisure"},{name:"Utendørs boblebad",kind:"leisure"}] },
  {
    "sectionId": "no-as-svommehall",
    "destination": [
      "Ås svømmehall",
      "Ås kommune",
      "3218",
      "Ås svømmehall",
      "Langbakken 45, 1434 Ås",
      "indoor",
      false
    ],
    "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "73ea59e9a200fa60105b5b926069ef0ab36c93d693d09b0d047595d23bf8905a",
    "inventory": [],
    "pools": [
      {
        "name": "Varmtvannsbasseng",
        "kind": "teaching",
        "add": true,
        "measuredLength": 12.5,
        "depth": [
          1,
          1.5
        ],
        "temperature": [
          32,
          32
        ],
        "proof": "12,5 meters basseng Varmtvannsbad med vanntemperatur på 32 grader Badstu Dybde basseng: 1 - 1,5 meter"
      }
    ]
  },
  {
    "sectionId": "no-nordby-svommehall",
    "destination": [
      "Nordby svømmehall",
      "Ås kommune",
      "3218",
      "Nordby svømmehall",
      "Emily Kirkeruds vei 6, 1407 Vinterbro",
      "indoor",
      false
    ],
    "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "7110d8c1d4e229740aa1e354a4823ac1b8a7685c8e325dde64dbd4d89d849c3d",
    "inventory": [],
    "pools": [
      {
        "name": "Svømmebasseng",
        "kind": "lap",
        "add": true,
        "measuredLength": 25,
        "depth": [
          1,
          2
        ],
        "temperatureApproximate": 28,
        "proof": "25 meters basseng Vanntemperatur ca 28 grader Dybde basseng: 1-2 meter"
      }
    ]
  },
  {
    "sectionId": "no-naerbo-symjehall",
    "destination": [
      "Nærbø symjehall",
      "Hå kommune",
      "1119",
      "Nærbø symjehall",
      "Torlandsvegen 2, 4365 Nærbø",
      "indoor",
      false
    ],
    "url": "https://www.ha.no/kultur-og-fritid/fritid/symjehallar/symjehallen-pa-narbo/",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "0095cb3e2026f7f6651197f9881b4a5c7ecf0f708e0368050c9fce0e9a6cfbdd",
    "inventory": [],
    "pools": [
      {
        "name": "Symjebasseng",
        "kind": "lap",
        "add": true,
        "measuredLength": 25,
        "width": 8.5,
        "depth": [
          1,
          2.6
        ],
        "temperature": [
          28,
          28
        ],
        "proof": "25 meter x 8,5 meter. 1 meter til 2,6 meter djupt. Temperaturen er 28 grader C."
      }
    ]
  },
  {
    "sectionId": "no-stampen-terapibasseng",
    "destination": [
      "Stampen terapibasseng",
      "Hå kommune",
      "1119",
      "Stampen terapibasseng",
      "Lyngvegen 14, 4365 Nærbø",
      "indoor",
      true
    ],
    "url": "https://www.ha.no/kultur-og-fritid/fritid/symjehallar/stampen-terapibasseng/",
    "checkedAt": "2026-12-31T10:15:00.000Z",
    "digest": "ab1662e49a316b3ced91f31a0b4f287a6d809a181ec384e2ba9b60b69ebecfdb",
    "inventory": [],
    "pools": [
      {
        "name": "Terapibasseng",
        "kind": "teaching",
        "add": true,
        "measuredLength": 12.5,
        "width": 8.2,
        "depth": [
          0.9,
          1.7
        ],
        "temperature": [
          33.5,
          34
        ],
        "proof": "Bassenget 12,5 meter x 8,2 meter 0,9 meter til 1,7 meter djupt Temperaturen ligg mellom 33,5 og 34 grader C"
      }
    ]
  },
  {
    sectionId:"no-haraldshallen-svommehall",
    destination:["Haraldshallen svømmehall","Haugesund kommune","1106","Haraldshallen svømmehall","Hanne Hauglands veg 8, 5519 Haugesund","indoor",false],
    url:"https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/",
    checkedAt:"2026-12-31T10:10:00.000Z",inventory:[],
    digest:"184710d973c0694d2d952ccdfb42c4cdbaeb1f71165fcafa9e7b645c4595b3f6",
    pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,width:12.5,proof:"25x12,5m basseng"}],
  },
  // September 5–6, 2026 federation description corroborates the exact
  // same municipal 25 x 12.5m basin, nominal ca.27°C, not a current
  // thermometer reading or promise of event conditions.
  {sectionId:"no-haraldshallen-svommehall",
    website:"https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/",
    destination:["Haraldshallen svømmehall","Haugesund kommune","1106","Haraldshallen svømmehall","Hanne Hauglands veg 8, 5519 Haugesund","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/September/20260905HaugesundSKAraberswimI.pdf",
    checkedAt:"2027-01-01T13:36:35.517Z",digest:"51f0b42dc69bf0db465c5f1bb1a5e0110a50648a2fd675c54999ef6230abf532",pdfPage:1,
    pools:[{name:"Svømmebasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Bassenget inneholder kloret ferskvann, er 25 meter langt, har 6 baner og holder en temperatur på ca. 27 grader."}]},
  {
    sectionId:"no-fjord-line-hallen",
    website:"https://www.eigersund.kommune.no/organisasjon/tekniske-tjenester/svommehaller",
    destination:["Fjord Line-hallen","Eigersund kommune","1101","Fjord Line-hallen","Sjukehusveien 26, 4373 Egersund","indoor",false],
    url:"https://www.godeidrettsanlegg.no/forbildeanlegg/fjordline-hallen",
    checkedAt:"2026-12-31T10:10:00.000Z",inventory:[],
    digest:"000eb06fcbd45f1686b2a7ad1a86e1a18dc0d55eb5a690e98744d816fa2c1bea",
    pools:[{name:"Konkurransebasseng",kind:"lap",add:true,measuredLength:25,width:21,lanes:8,proof:"Konkurransebasseng 25 × 21 meter med 8 baner"},
      {name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:12.5,width:9.5,proof:"Opplæringsbasseng 12,5 × 9,5 meter med hev- og senkbar bunn"}],
  },
  {
    sectionId:"no-kongsberg-svommehall",
    destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],
    url:"https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall",
    checkedAt:"2026-12-31T10:10:00.000Z",inventory:[],
    digest:"266722a55e480d59d876aa3024c99dae89389835db4b4d931732bd7a51b2d227",
    pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,width:12.5,proof:"Bassenget er på 12,5 x 25 meter."}],
  },
  {
    sectionId:"no-revetal-svommehall",
    destination:["Revetal svømmehall","Tønsberg kommune","3905","Revetal svømmehall","Kåpeveien 24, 3174 Revetal","indoor",false],
    url:"https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/revetal-svommehall/",
    checkedAt:"2026-12-31T10:03:00.000Z",inventory:[],
    digest:"d4484c1d92763ebe2ee6c5ef0a6a36f1c17d2cc467c9e38e42b27111a9b13d1c",
    pools:[{name:"Svømmebasseng",add:true,measuredLength:16.7,depth:[0.95,3.1],temperature:[32,33],
      proof:"Svømmehallen har ett basseng på 16,7 meter. Dybden er 95 cm på det grunneste og 3,1 m på det dypeste. Bassenget holder temperatur på mellom 32-33 grader."}],
  },
  {
    sectionId:"no-engerdal-svommehall",
    destination:["Engerdal svømmehall","Engerdal kommune","3425","Engerdal svømmehall","Skoleveien 17, 2440 Engerdal","indoor",false],
    url:"https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
    checkedAt:"2026-12-31T10:03:00.000Z",inventory:[],
    digest:"66933114cd3b5e127e199a1d2e7a3188e09a8ec3ce6ddf89146410898ff2457b",
    pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:12.5,lanes:4,temperatureApproximate:31,
      proof:"Anlegget inneholder et svømmebasseng med 4 baner av 12,5 m lengde, 2 garderober og badstu samt et vaktrom for badevaktene. Fra svømmebassenget i Engerdal Engerdal kommune Gjennom åpningstiden holder vannet et middeltemperatur på ca. 31 grader."}],
  },
  {
    sectionId:"no-valer-ostfold-svommehall",
    website:"https://www.valer.kommune.no/aktuelt/na-apnes-svommehallen-pa-valer-ungdomsskole",
    destination:["Våler svømmehall","Vansjø/Svinndal IL","3114","Våler svømmehall","Skoleveien 1, 1592 Våler i Østfold","indoor",false],
    url:"https://ofk.no/aktuelt/spillemidler-sikret-ny-svommehall-i-valer-kommune.224006.aspx",
    checkedAt:"2026-12-31T10:03:00.000Z",inventory:[],
    digest:"b51d362c58092b6714d1b9bb7847186ca7ca87b1cd3483fe836cd5b3810c9489",
    pools:[{name:"Svømmebasseng",kind:"lap",add:true,measuredLength:25,lanes:8,
      proof:"Våler svømmehall er et topp moderne og fullverdig trenings og konkurransebasseng på 25m med 8 baner."}],
  },
  {
    sectionId: "no-sivdammen-helsebasseng",
    url: "https://www.time.kommune.no/tenester/kultur/symjehallar/sivdammen-helsebasseng/",
    checkedAt: "2026-12-30T04:21:43.922Z",
    inventory: [],
    destination: ["Sivdammen helsebasseng","Time kommune","1121","Sivdammen helsebasseng","Røyrvika 10, 4340 Bryne, Norge","indoor",false],
    digest: "d2fdaa73777fc166f3d8116edde2147bcb1fc382495b8e23ac0cd73243d60c7f",
    pools: [
      { name: "Helsebasseng", add: true, measuredLength: 12.5, proof: "Bassenget er 12,5 meter, 1,8 meter djupt og temperaturen i vatnet er 34 grader.", depth: [1.8,1.8], temperature: [34,34] },
    ],
  },
  {
    sectionId: "no-skien-fritidspark",
    website: "https://skienfritidspark.no/",
    url: "https://skienfritidspark.no/aktiviteter/bad",
    checkedAt: "2026-12-30T07:27:14.360Z",
    inventory: [],
    destination: ["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false],
    digest: "5df78b2baa38cdc8574bbc91ce38010a6e2b117fcd785e68d83a59e95d488761",
    pools: [
      { name: "Idrettsbasseng", kind: "lap", add: true, measuredLength: 25, proof: "Idrettsbasseng Bassenget er 25 meter langt og har 6 banedeler. Bassenget er 1 m på det grunneste og 2 m på det dypeste. Hver bane har egen stupepall. Vannet er ca 28°C.", depth: [1,2], temperatureApproximate: 28 },
      { name: "Bølgebasseng", kind: "leisure", add: true, depthMaximum: 1.8, proof: "Bølgebasseng med strandsone der bølgen går hver time. Vannet er 1,8 m på det dypeste. Ved bølgebassen er det vannsklie og strømkanal. Vannet er ca 31°C.", temperatureApproximate: 31 },
      { name: "Stupebasseng", kind: "diving", add: true, depth: [4.5,4.5], proof: "Stupebassenget er 4,5 meter dypt og har 4 høyder på stupebrett/stupetårn; 7,5 / 5 / 3 og 1-meter. Bassenget har også en 3 meter høy klatrevegg. Vannet er ca 28°C", temperatureApproximate: 28 },
      { name: "Barnebasseng", kind: "leisure", add: true, depthMaximum: 0.35, proof: "Barnebasseng med strandsone. Vannet er 35 cm på det dypeste. Bassenget her en klatre-øy, lekebekk og en sklie for de aller minste. Vannet er ca 32°C.", temperatureApproximate: 32 },
      { name: "Terapibasseng", kind: "leisure", add: true, measuredLength: 12.5, proof: "Terapibasseng Bassenget er 12,5 x 9 m med 1,0 m på det grunneste og 1,6 m på det dypeste. Egen rullestolrampe for enkel tilgang. Vannet er ca 33 - 34°C.", width: 9, depth: [1,1.6], temperatureRangeApproximate: [33,34] },
      { name: "Varmtvannsbasseng", kind: "leisure", add: true, depth: [0.8,1.4], proof: "Varmtvannsbasseng Bassenget er 81m ² og 0,8 m på det grunneste og 1,4 m på det dypeste. Bassenget har massasjedyser og et boblebad ved siden av. Vannet er ca 33°C.", temperatureApproximate: 33 },
    ],
  },
  {
    sectionId: "no-skjetten-svommehall",
    website: "https://www.tritonlillestrom.no/folkebad",
    url: "https://www.lillestrom.kommune.no/kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/skjetten-folkebad/",
    checkedAt: "2026-12-30T04:58:00.805Z",
    destination: ["Skjetten svømmehall","Skjetten svømmehall","3205","Skjetten svømmehall","Skjettenveien 78, 2013 Skjetten","indoor",false],
    digest: "7491f2040b975875be795de5c6ca2f8892ecd2ddf13f67080e68a5d5a38dcbc6",
    pools: [
      { name: "Hovedbasseng", documentedTemperature: true, kind: "lap", length: 25, temperatureApproximate: 28, proof: "Vanntemperatur: Ca. 28 grader Lengde på basseng: 25 meter Dybde: Fra 1 - 2 meter" },
    ],
  },
  {
    sectionId: "no-sor-odal-svommehall",
    url: "https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    checkedAt: "2026-12-30T04:22:07.752Z",
    inventory: [],
    destination: ["Sør-Odal svømmehall","Sør-Odal kommune","3415","Sør-Odal svømmehall","Skolevegen 8, 2100 Skarnes","indoor",false],
    digest: "ba6a60e710d24f942d7e70c717deafb899c9e43ea3d26d8769a73b359aa5875f",
    pools: [
      { name: "Svømmebasseng", add: true, measuredLength: 25, proof: "består av et basseng på 25 meter." },
    ],
  },
  // Current municipal facility/rental pages independently identify the
  // same 25 m hall at the former Sør-Odal school, while the municipality's
  // public object-information catalogue publishes exact width and depth.
  // This is not the separately bookable health-centre therapy pool.
  {sectionId:"no-sor-odal-svommehall",
    website:"https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    destination:["Sør-Odal svømmehall","Sør-Odal kommune","3415","Sør-Odal svømmehall","Skolevegen 8, 2100 Skarnes","indoor",false],
    url:"https://booking.sor-odal.kommune.no/objektinformation.aspx?objekt=20",
    checkedAt:"2027-01-01T10:35:00.000Z",digest:"0ad6b109c82fd3d045ad500d1b22ce112072c94ea65929e4914bc0a7b2c5f4cb",
    geometryPriorSource:{url:"https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",checkedAt:"2026-12-30T04:22:07.752Z"},
    geometryPrior:[{name:"Svømmebasseng",length:25}],
    pools:[{name:"Svømmebasseng",measuredLength:25,width:12.5,depth:[0.9,2.35],
      proof:"Object : Sør-Odal Svømmehall Area : Skarnes Bassenget : Lengde (m) : 25 Bredde (m) : 12,5 Dybde (m) : 0,90-2,35"}]},
  {
    sectionId: "no-sortlandshallen-svommehall",
    url: "https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/svommehall/",
    checkedAt: "2026-12-30T04:22:07.423Z",
    inventory: [],
    destination: ["Sortlandshallen svømmehall","Sortland kommune","1870","Sortlandshallen svømmehall","Skolegata 5, 8400 Sortland, Norge","indoor",false],
    digest: "1c63f28ecf2516d21a206d3160c0d678fe11014bfcfd673618c97623bb487c8c",
    pools: [
      { name: "25-meters basseng", add: true, measuredLength: 25, proof: "25-meters basseng: ca. 28 grader ved offentlig bading.", temperatureApproximate: 28 },
      { name: "Plaske-basseng", kind: "leisure", add: true, temperatureApproximate: 31, proof: "Plaske-basseng: ca. 31 grader" },
    ],
  },
  // Municipal swimming page links its public rental catalogue. The exact
  // pool object confirms the same 25m main basin has six lanes, with a
  // distinct splash pool. No claim about public lane allocations.
  {sectionId:"no-sortlandshallen-svommehall",
    website:"https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/svommehall/",
    destination:["Sortlandshallen svømmehall","Sortland kommune","1870","Sortlandshallen svømmehall","Skolegata 5, 8400 Sortland, Norge","indoor",false],
    url:"https://www.gibbs.no/listing/sortlandshallen-basseng/",checkedAt:"2027-01-01T10:58:33.334Z",
    digest:"9a54b06a8f98dde30cf1f33cc40680040ced0c6ab921a63bf334c4b1ed3e2624",
    pools:[{name:"25-meters basseng",length:25,lanes:6,proof:"25 meters basseng med 6 baner + plaskebasseng"}]},

  {
    sectionId: "no-stord-svommehall",
    url: "https://stord.kulturhus.no/symjehallen",
    checkedAt: "2026-12-30T04:22:07.493Z",
    inventory: [],
    destination: ["Stord Svømmehall","Stord Svømmehall","4614","Stord Svømmehall","Hamnegata 1, 5411 Stord","indoor",false],
    digest: "c9520cbfeec9272456b16b825a668506787edadd0c8109e8f6f7ffbc722971d3",
    pools: [
      { name: "25 m basseng", add: true, measuredLength: 25, proof: "25 meter basseng 28°C", temperature: [28,28] },
      { name: "Barnebasseng", kind: "leisure", add: true, temperature: [32,32], proof: "Barnebasseng 32°C" },
    ],
  },
  {
    sectionId: "no-straume-terapibad",
    url: "https://www.oygarden.kommune.no/tjenester/helse-omsorg-og-velferd/fysio-og-ergoterapi/terapibasseng/terapibasseng-straume/",
    checkedAt: "2026-12-31T09:35:00.000Z",
    priorLayout: {
      checkedAt: "2026-12-30T04:21:47.321Z",
      pools: [{ name: "Terapibasseng", add: true, measuredLength: 12.5 }],
    },
    inventory: [],
    destination: ["Straume Terapibad","Øygarden kommune","4626","Straume Terapibad","Blombakkane 7","indoor",false],
    digest: "c08f4b5fa4470ebe77d97b544eb9b6712890738cddea2d52f67983eb5eec6679",
    pools: [
      { name: "Terapibasseng", add: true, measuredLength: 12.5, temperatureApproximate: 33.9, proof: "Bassenget har ein gjennomsnittstemperatur på 33,9 grader. Det er 12,5 meter langt" },
    ],
  },
  {
    sectionId: "no-tonsberg-svommehall",
    url: "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/tonsberg-svommehall/",
    checkedAt: "2026-12-30T04:22:08.102Z",
    inventory: [],
    destination: ["Tønsberg svømmehall","Tønsberg kommune","3905","Tønsberg svømmehall","Wilhelm Wilhelmsens vei 1, 3112 Tønsberg","indoor",false],
    digest: "453472ff3775eb4b57dd69402ade9cb5c0741c276220b2f298e6e2bab8add5df",
    pools: [
      { name: "Nedre basseng", add: true, measuredLength: 25, proof: "Nedre basseng er 25 meter langt og holder 30 grader. Det er 90 cm på grunneste, og 150 cm på dypeste.", depth: [0.9,1.5], temperature: [30,30] },
      { name: "Øvre basseng", add: true, measuredLength: 25, proof: "Øvre basseng er 25 meter langt og holder 29 grader. Det er 90 cm på grunneste, 4 meter på dypeste.", depth: [0.9,4], temperature: [29,29] },
    ],
  },
  {
    sectionId: "no-totenbadet",
    website: "https://www.totenbadet.no/",
    url: "https://www.totenbadet.no/sv%C3%B8mmebasseng",
    checkedAt: "2026-12-30T04:57:21.670Z",
    inventory: [],
    destination: ["Totenbadet","Totenbadet","3443","Totenbadet","Storgata 4, 2830 Raufoss","indoor",false],
    digest: "3d939bf940f2d4f7e2de7dd54cf350b5f4f5af0d622ceb9b8f7aa0ab19d1a6bc",
    pools: [
      { name: "Svømmebasseng", kind: "lap", add: true, measuredLength: 25, proof: "Bassenget er 25 m langt og har stupetårn på 5 m, samt stupebrett på 3 m og 1 m. To baner blir forbeholdt svømmere" },
    ],
  },
  // Totenbadet's two independently named warm activity basins each
  // have their own official detail page and 35°C published value.
  // Massage jets are not evidence of a separate whirlpool or pool depth.
  {sectionId:"no-totenbadet",website:"https://www.totenbadet.no/",
    destination:["Totenbadet","Totenbadet","3443","Totenbadet","Storgata 4, 2830 Raufoss","indoor",false],
    url:"https://www.totenbadet.no/tjernet",checkedAt:"2027-01-01T07:25:00.000Z",
    digest:"8671f4c475cb24ae18ccd146ac053073d7045ce059f5dcfccfb3d5480edf4756",
    inventory:["Svømmebasseng"],
    pools:[{name:"Tjernet",kind:"leisure",add:true,temperatureApproximate:35,
      proof:"Aktivitetsbasseng med mange muligheter for vanntrim og massasje. Bassenget holder 35 grader."}]},
  {sectionId:"no-totenbadet",website:"https://www.totenbadet.no/",
    destination:["Totenbadet","Totenbadet","3443","Totenbadet","Storgata 4, 2830 Raufoss","indoor",false],
    url:"https://www.totenbadet.no/kulpen",checkedAt:"2027-01-01T07:25:00.000Z",
    digest:"74785e2e3f6b33a95c8f13ce430076b490e504b9fb13690d111b82ee42780340",
    inventory:["Svømmebasseng","Tjernet"],
    pools:[{name:"Kulpen",kind:"leisure",add:true,temperatureApproximate:35,
      proof:"Aktivitetsbasseng som inneholder vannmassasje for rygg og mage, samt en vannkanon for hals- og nakkemassasje. Bassenget holder 35 grader!"}]},
  {
    sectionId: "no-tromsobadet",
    website: "https://www.tromsobadet.no/",
    url: "https://www.tromsobadet.no/en/pools-sauna-and-facilities",
    checkedAt: "2026-12-30T06:03:06.026Z",
    inventory: ["50 m basseng"],
    destination: ["Tromsøbadet","Tromsøbadet","5501","Tromsøbadet","Templarheimvegen 35, 9010 Tromsø","indoor",false],
    digest: "3d739038772cecd27cf2d668f51f73887e002175a0c2ce0698f3f1745f0f3387",
    pools: [
      { name: "50 m basseng", kind: "lap", length: 50, temperature: [27,27], proof: "27°C 50-metre sports pool Swim laps or train in our 50-metre sports pool." },
      { name: "Varmtvannsbasseng", kind: "leisure", add: true, temperature: [34,34], proof: "34°C Warm-water pool A sheltered warm-water pool for a quieter swim or water workout." },
      { name: "Opplæringsbasseng", kind: "teaching", add: true, temperature: [34,34], proof: "34°C Teaching pool A warm pool with an adjustable floor for swimming lessons and activities." },
      { name: "Plaskebasseng", kind: "leisure", add: true, temperature: [34,34], proof: "34°C Splash pool A warm, shallow pool for our youngest visitors, beside the café and wave pool." },
      { name: "Bølgebasseng", kind: "leisure", add: true, temperature: [31,31], proof: "31°C Wave pool Bring a little seaside fun indoors." },
      { name: "Kuldekulp", kind: "leisure", add: true, temperatureRangeApproximate: [8,10], proof: "Around 8–10°C Cold plunge For a sharp contrast after the sauna, try a brief dip in the cold plunge. The water temperature varies and is normally around 8–10°C." },
      { name: "Hetegrotte", kind: "leisure", add: true, temperature: [38,38], proof: "38°C · Quiet zone Hot grotto Soft underwater lighting and warm water make the hot grotto a peaceful place to pause beside the Finnish sauna." },
      { name: "Utebasseng", kind: "leisure", add: true, temperature: [34,34], proof: "34°C Heated outdoor pool Swim out through the indoor channel into warm water and fresh Arctic air, with views towards Kvaløya." },
    ],
  },
  {
    sectionId: "no-vennesla-svommehall",
    url: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    checkedAt: "2026-12-30T04:22:08.395Z",
    inventory: [],
    destination: ["Vennesla Svømmehall","Vennesla kommune","4223","Vennesla Svømmehall","Skolevegen 7, 4700 Vennesla","indoor",false],
    digest: "e178f07bb5a5ef30784d44e85302a3a2f1ddc46faab33d8e8b181dc669cda85b",
    pools: [
      { name: "Konkurransebasseng", kind: "lap", add: true, measuredLength: 25, proof: "Anlegget består 25 meters konkurransebasseng" },
    ],
  },
  // The local tourism authority's current page explicitly identifies the
  // separate teaching basin with a wheelchair ramp at nominal 34°C.
  // The municipal facility page independently confirms the named teaching
  // pool and ramp at this same hall. The lap pool is not assigned the
  // tourism page's 28°C, since the 2025 club event reported 27°C there.
  {sectionId:"no-vennesla-svommehall",
    website:"https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    destination:["Vennesla Svømmehall","Vennesla kommune","4223","Vennesla Svømmehall","Skolevegen 7, 4700 Vennesla","indoor",false],
    url:"https://www.visitvennesla.no/vennesla-svmmehall",checkedAt:"2027-01-01T07:22:23.000Z",
    digest:"77a2969f5e90dbef2944e8353179a09b17d3ad181a8020f67b6e2b57591017b2",
    inventory:["Konkurransebasseng"],
    pools:[{name:"Opplæringsbasseng",kind:"teaching",add:true,temperatureApproximate:34,
      proof:"Det er i tillegg et opplæringsbasseng som holder 34 grader, med rullestolrampe."}]},
  // Current course provider identifies both venues independently by exact address.
  // Its approximate dimensions are not a replacement for measured geometry,
  // in particular the operator's own documented 12.5 × 6 m Sagene pool.
  {
    sectionId: "no-montebello-bad-og-trim",
    website: "https://montebellobad.no/",
    url: "https://www.svommeakademiet.no/praktisk-info/bassengene/",
    checkedAt: "2026-12-31T13:40:31.509Z",
    destination: ["Montebello bad og trim","Montebello bad og trim","0301","Montebello bad og trim","Torjusbakken 19, 0378 Oslo","indoor",false],
    digest: "699336e4957eb0a439d50baf0a813a8d5859bb9af0a2c1532ae7e29a3370738a",
    pools: [
      {name:"Svømmebasseng",kind:"leisure",temperatureApproximate:29,proof:"Bassenget er ca 17x9 meter og vanntemperatur på ca. 29 grader."},
    ],
  },
  {
    sectionId: "no-sagene-folkebad",
    website: "https://oslobadstuforening.no/sagene-folkebad/",
    url: "https://www.svommeakademiet.no/praktisk-info/bassengene/",
    checkedAt: "2026-12-31T13:40:31.509Z",
    destination: ["Sagene Folkebad","Oslo Badstuforening","0301","Sagene Folkebad","Sandakerveien 3, 0473 Oslo","indoor",false],
    digest: "699336e4957eb0a439d50baf0a813a8d5859bb9af0a2c1532ae7e29a3370738a",
    pools: [
      {name:"Svømmebasseng",kind:"leisure",length:12.5,temperatureApproximate:30,proof:"Vanntemperatur ca. 30 grader."},
    ],
  },
  {
    sectionId:"no-nannestad-svommehall",
    website:"https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/",
    destination:["Nannestad svømmehall","Nannestad kommune","3238","Nannestad svømmehall","Smedstuvegen 6","indoor",false],
    url:"https://www.nls-romerike.no/svommehaller/",
    checkedAt:"2026-12-31T13:56:25.780Z",digest:"7493c969ee3812955c4849417d8770c9c24aa8344f494cd7f062b43653d2400c",
    inventory:[],liveOnly:true,
    pools:[
      {name:"25 m basseng",kind:"lap",add:true,measuredLength:25,depth:[1.3,4],temperature:[28,28],proof:"Nannestad Smedstuvegen 6, 2030 Nannestad Lengde 25 meter / 12,5 meter Temperatur 28°C / 33°C Basseng Baner + opplæring Dybde 1,3-4m/ hev og senk"},
      {name:"Opplæringsbasseng",kind:"teaching",add:true,measuredLength:12.5,temperature:[33,33],proof:"Lengde 25 meter / 12,5 meter Temperatur 28°C / 33°C Basseng Baner + opplæring"},
    ],
  },
  {
    sectionId:"no-fjellhamar",
    website:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/",
    destination:["Fjellhamar","Lørenskog kommune","3222","Fjellhamar","Marcus Thranes vei 96, 1472 Fjellhamar","indoor",false],
    url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/fasiliteter-pa-fjellhamar-arena/",
    checkedAt:"2026-12-31T13:59:19.545Z",digest:"23fdfecec922401811cacd1d9beac9903795a3ad54fc08d91624de3eff13f35a",liveOnly:true,
    geometryPriorSource:{url:"https://www.lorenskog.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-fritidsaktiviteter/idrett/idrettsanlegg/fjellhamar-arena-svommehall/ofte-stilte-sporsmal/",checkedAt:"2026-12-11T02:11:00.000Z"},
    geometryPrior:[
      {name:"Konkurransebasseng",kind:"lap",length:25},
      {name:"Opplæringsbasseng",kind:"teaching",length:12},
    ],
    pools:[
      {name:"Konkurransebasseng",kind:"lap",measuredLength:25,width:21,depth:[1.3,2],proof:"Konkurransebassenget er 25 x 21 meter. Det er 2 meter på det dypeste og 1,3 meter på det grunneste."},
      {name:"Opplæringsbasseng",kind:"teaching",measuredLength:12,width:8.5,depth:[0,1.6],proof:"Opplæringsbassenget er 12 x 8,5 meter. Det er et hev/senk basseng som gjør at bunnen kan heves og senkes fra 0-1,6 meter."},
    ],
  },
  {
    sectionId:"no-bjorkebadet",website:"https://www.bjorkebadet.no/",
    destination:["Bjørkebadet","Aurskog-Høland kommune","3226","Bjørkebadet","Bassengveien 2, 1940 Bjørkelangen","indoor",false],
    url:"https://www.bjorkebadet.no/fasiliteter/varmtvannsbasseng/",
    checkedAt:"2026-12-31T13:59:19.877Z",digest:"b0824fcfb9a825f2d8310c813db7e068cde0469a6e9cb204c23b71f67b7283b0",liveOnly:true,
    geometryPriorSource:{url:"https://www.bjorkebadet.no/fasiliteter/",checkedAt:"2026-12-31T11:16:44.761Z"},
    geometryPrior:[
      {name:"25-metersbasseng",kind:"lap",length:25,depth:[1,1.8]},
      {name:"Terapibasseng",kind:"teaching",depth:[0,1.6]},
      {name:"Plaskebasseng",kind:"leisure",depth:[0.2,0.2]},
      {name:"Boblebad",kind:"leisure"},
      {name:"Kaldkulp",kind:"leisure",depth:[1.4,1.4]},
    ],
    pools:[
      {name:"25-metersbasseng",kind:"lap",measuredLength:25,depth:[1,1.8]},
      {name:"Terapibasseng",kind:"teaching",measuredLength:12.5,width:8.5,depth:[0,1.6],proof:"0 - 160 cm Justerbar dybde 12,5 meter Lengde 8,5 meter Bredde"},
      {name:"Plaskebasseng",kind:"leisure",depth:[0.2,0.2]},
      {name:"Boblebad",kind:"leisure"},
      {name:"Kaldkulp",kind:"leisure",depth:[1.4,1.4]},
    ],
  },
  // Existing named 25 m competition basins in the national government
  // register. Coarse integer widths and other uncorroborated values omitted.
  {
    sectionId:"no-kragero-svommehall",website:"https://www.kragero.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrett/apningstider-svommehallen/",
    destination:["Kragerø svømmehall","Kragerø kommune","4014","Kragerø svømmehall","Biørneveien 1, 3770 Kragerø","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"29681",checkedAt:"2026-12-31T16:13:00.000Z",digest:"82ec6f9024f1ae5b41886f809aae2f5a23ea563de379b9618c717b7438d8c8c8",
    inventory:[],pools:[{name:"Treningsbasseng",kind:"lap",add:true,measuredLength:25,proof:"Kragerø svømmehall · anleggsnummer 29681 · Lengde: 25 m"}],
  },
  // Current regional destination office and the municipality's own
  // operating venue confirm the same sole, already registered 25m basin.
  // The regional source publishes a variable nominal range, not a live
  // measurement or a weekday-specific temperature.
  {sectionId:"no-kragero-svommehall",website:"https://www.kragero.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrett/apningstider-svommehallen/",
    destination:["Kragerø svømmehall","Kragerø kommune","4014","Kragerø svømmehall","Biørneveien 1, 3770 Kragerø","indoor",false],
    url:"https://www.visittelemark.info/kragero/ting-a-gjore/kragero-svommehall-p514183",checkedAt:"2027-01-01T13:19:19.141Z",
    digest:"40a15058b2997c435ead3418dcd728889c137bd57d82d8dca0454e04bc9af7c5",
    pools:[{name:"Treningsbasseng",kind:"lap",length:25,temperatureRangeApproximate:[27,32],
      proof:"Temperaturen i vannet vil være mellom 27 - 32 grader."}]},
  {
    sectionId:"no-stryn-symjehall",website:"https://www.strynkulturhus.no/informasjon/om-symjehallen",
    destination:["Stryn symjehall","Stryn symjehall","4651","Stryn symjehall","Tinggata 18","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"2082",checkedAt:"2026-12-31T16:13:00.000Z",digest:"602863f54c8f6dbda4f9f77d1a5fc2dd9c049acf750618b9c2a8a8ea3761c6eb",
    inventory:[],pools:[{name:"Treningsbasseng",kind:"lap",add:true,measuredLength:25,proof:"Stryn symjehall, treningsbasseng · anleggsnummer 2082 · Lengde: 25 m"}],
  },
  {
    sectionId:"no-undarheim-svommehall",website:"https://www.kvinnherad.kommune.no/tenester/kultur-og-fritid/symjehallar-og-offentleg-bading/symjehallar",
    destination:["Undarheim symjehall","Kvinnherad kommune","4617","Undarheim symjehall","Røsslandsvegen 5, 5460 Husnes","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"44581",checkedAt:"2026-12-31T16:13:00.000Z",digest:"ea396912478dbdd46091e1ce3f564c26b1b2bfb751684b7e16742441d7793104",
    inventory:[],pools:[{name:"Treningsbasseng",kind:"lap",add:true,measuredLength:25,proof:"Undarheim skule, Husnes symjebasseng · anleggsnummer 44581 · Lengde: 25 m"}],
  },

  // The current public national registry's exact active named 25m basin
  // is within four metres of the reviewed Bygdarbøen 2 civic entrance.
  // Current municipal Folkebading programme independently identifies the
  // same operating site. Future extension plans are not part of this row.
  {sectionId:"no-odda-folkebad",website:"https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/",
    destination:["Odda folkebad","Ullensvang kommune","4618","Odda folkebad","Bygdarbøen 2, 5750 Odda","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"14374",checkedAt:"2027-01-01T22:06:51.892Z",
    digest:"51214015fe733bddd6880c463ec7866cf0fcc13c90ad335dcbef9b2ff34641d5",
    inventory:[],pools:[{name:"Treningsbasseng",kind:"lap",add:true,measuredLength:25,proof:"Odda folkebad 25m basseng · anleggsnummer 14374 · Lengde: 25 m"}]},
  // The operator identifies Idrettsbasseng amongst these six basins;
  // the exact government record names Sørlandsbadet 25m basseng. Retain
  // all other independently sourced basins; only fill this missing length.
  { sectionId:"no-sorlandsbadet",website:"https://sorlandsbadet.no/",
    destination:["Sørlandsbadet","Sørlandsbadet","4225","Sørlandsbadet","Agnefestveien 200, 4580 Lyngdal","indoor",false],
    url:"https://backoffice.anleggsregisteret.no/map-search",registryId:"51814",checkedAt:"2026-12-31T16:17:19.569Z",
    digest:"acd21633000a1db889484ac99c911666d4bbb6141ca3e0e8e9ea79c53383d952",
    geometryPriorSource:{url:"https://sorlandsbadet.no/aktiviteter-og-fasiliteter/familieaktiviteter",checkedAt:"2026-12-12T11:48:56.178Z"},
    geometryPrior:[{name:"Idrettsbasseng",kind:"lap"},{name:"Småbarnsbasseng",kind:"leisure"},{name:"Bølgebasseng",kind:"leisure"},{name:"Boblebad inne",kind:"leisure"},{name:"Velværebasseng",kind:"leisure"},{name:"Kaldkulp",kind:"leisure"}],
    pools:[{name:"Idrettsbasseng",kind:"lap",measuredLength:25,proof:"Sørlandsbadet 25m basseng · anleggsnummer 51814 · Lengde: 25 m"},{name:"Småbarnsbasseng",kind:"leisure"},{name:"Bølgebasseng",kind:"leisure"},{name:"Boblebad inne",kind:"leisure"},{name:"Velværebasseng",kind:"leisure"},{name:"Kaldkulp",kind:"leisure"}],
  },
  // Region Lister's current public venue feature identifies 34°C specifically
  // in the wellness section, its heated pool and separate seawater cold
  // plunge. The operator's independent 2021 case study also states 34°C
  // in that wellness water. Do not assign the generic 30°C to other basins.
  {sectionId:"no-sorlandsbadet",website:"https://sorlandsbadet.no/",
    destination:["Sørlandsbadet","Sørlandsbadet","4225","Sørlandsbadet","Agnefestveien 200, 4580 Lyngdal","indoor",false],
    url:"https://regionlister.no/historier/badebyen/",checkedAt:"2027-01-01T07:27:00.000Z",
    digest:"4e282d3e851773c08e56ca7b1029bd49d11093638fb83fc6d7c43527418cc52e",
    pools:[{name:"Velværebasseng",kind:"leisure",temperatureApproximate:34,
      proof:"34° i velværeavdelingen, 18 år og oppover"}]},

  // Recent federation invitations describe general nominal water
  // characteristics, not real-time measurements or special event heating.
  // Karmøy's 2027 venue is corroborated by the 2025 same description and
  // current owner exact two-basin inventory (idrettshaller-og-idrettsanlegg,
  // checked 2027-01-01T13:50:07.526Z, d564ab4ef20300a370c0beecbcc27ee09cf3f56ce071e55e6bbb106a50b22dff).
  {sectionId:"no-karmoyhallen",website:"https://www.karmoy.kommune.no/innbygger/kultur-og-fritid/karmoyhallen/",
    destination:["Karmøyhallen","Karmøy kommune","1149","Karmøyhallen","Eidsbakkane 13, 4250 Kopervik","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2027/Januar/20270109KarmOySKSkudenes_AakraSparebankOpenI.pdf",
    checkedAt:"2027-01-01T13:41:48.348Z",digest:"92ef2aa9cd45efb75bf5e0c216858a7ca414735585d28e7f7cf4f7d1cfbe852d",pdfPage:1,
    pools:[{name:"25 m basseng",length:25,temperatureApproximate:28,
      proof:"25m basseng, kloret ferskvann, 6 baner, temperatur ca. 28 grader."}]},
  // Exact Volda main basin: current municipal owner independently lists
  // 15 x 25m six lanes; other named basins and their temperatures unchanged.
  {sectionId:"no-voldabadet",website:"https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx",
    destination:["Voldabadet","Volda kommune","1577","Voldabadet","Joplassvegen 1, 6103 Volda","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205VoldaSKJulelaugetI.pdf",
    checkedAt:"2027-01-01T13:42:26.979Z",digest:"1dd14dcdf4b181b9234e65fb913c29930eeb877fd4e0e56245e7ce118d7e9f3c",pdfPage:2,
    pools:[{name:"Hovudbasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"25 m ferskvatn, 6 baner á 2,5 m breidde med bølgjebrytande baneskiljarar ø15, vasstemperatur ca. 27 °C."}]},
  // Åstveit exact Jan9, Jan16 2027 and Feb14 2026 invitations all describe
  // the same six-lane general nominal 27°C. Current Bergen owner documents
  // its 25m basin independently. Do not assign new width/lanes from this.
  {sectionId:"no-astveit-svommehall",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Åstveit svømmehall","Bergen kommune","4601","Åstveit svømmehall","Tertnesveien 31, 5113 Bergen","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2027/Januar/20270109AstveitSKFredagsmedleypAenlOrdag_5friI.pdf",
    checkedAt:"2027-01-01T13:43:34.969Z",digest:"76db8c5cfcad94b784cd7cba18364b8c26092845b4b16d0303709f18f8baf55d",pdfPage:1,
    pools:[{name:"Hovedbasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Bassenget har 6 baner og holder ca. 27 grader."}]},
  {sectionId:"no-slatthaughallen",website:"https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    destination:["Slåtthaughallen","Bergen kommune","4601","Slåtthaughallen","Slåtthaugvegen 142, 5222 Nesttun","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205DelfanaDelfanaMini-cupI.pdf",
    checkedAt:"2027-01-01T13:47:18.659Z",digest:"4fe3719df3ad21ced6e5e2c15e1baa710ddf8e9181ad20cc0a9f0e62bb6ed311",pdfPage:2,
    pools:[{name:"Hovedbasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Stevnet avholdes i Slåtthaughallen. Det er 25 meters basseng med seks baner og bølgebrytende baneskillere. Vanntemperatur ca. 27 °C."}]},
  // Moheia's post-renovation 2025, Feb and Nov 2026 invitations give the
  // same general characteristics; keep the separately reviewed November
  // lane provenance and all independent warm-basin data unchanged.
  {sectionId:"no-moheia-bad",website:"https://www.rana.kommune.no/vare-tjenester/kultur-park-og-fritid/moheia-bad-og-fritidspark/moheia-bad/",
    destination:["Moheia bad","Rana kommune","1833","Moheia bad","Øvre Idrettsvei 4, Mo i Rana","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/Februar/20260221RanaSKSbhOpenI.pdf",
    checkedAt:"2027-01-01T13:48:38.420Z",digest:"61a30e09f2a0e0f414b541127970ecd08ee7339e97fa2ce8da7053dd25f933ba",pdfPage:1,
    pools:[{name:"Hovedbasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Bassenget har kloret ferskvann og temperatur på ca. 27 grader. 25 meters lengde, 6 baner,"}]},
  // Current independent whole venue describes existing main + separate
  // diving and children's basins (native 19:12:53.155Z). The municipal
  // adopted existing-scope inventory already verified 2026-12-31
  // explicitly says 25x12.5 + stupebasseng + opplærings/plaskebasseng.
  // Current operator and municipal work status confirm same existing
  // venue; planned future project is separate. Only add the two names.
  {sectionId:"no-fordehuset-svommehall",website:"https://fordehuset.no/symjehallen",
    destination:["Førdehuset svømmehall","Førdehuset svømmehall","4647","Førdehuset svømmehall","Angedalsvegen 5","indoor",false],
    url:"https://www.idrettsarena.no/33-fylke/vestland/288-fordehuset.html",checkedAt:"2027-01-01T19:12:54.500Z",
    digest:"17258c1f669738d9327b442807faca8ed41975cb114348715acf885361f3e61c",fordehusetNamedExpansion116:true,
    pools:[{name:"Stupebasseng",kind:"diving",add:true,proof:"svømmehall med 25-meters basseng, stupebasseng, barnebasseng og badstue."},
      {name:"Barnebasseng",kind:"leisure",add:true,proof:"svømmehall med 25-meters basseng, stupebasseng, barnebasseng og badstue."}]},
  // The June2026 invitation is for the currently existing Førdehuset
  // basin, not a future proposed second competition pool.
  {sectionId:"no-fordehuset-svommehall",website:"https://fordehuset.no/symjehallen",
    destination:["Førdehuset svømmehall","Førdehuset svømmehall","4647","Førdehuset svømmehall","Angedalsvegen 5","indoor",false],
    url:"https://www.medley.no/dokumenter/innbydelser/2026/Juni/20260606FOrdeILSymjingMinisprintenI.pdf",
    checkedAt:"2027-01-01T13:49:16.410Z",digest:"b431ae2f7781e2441a99b9e5244b693d1d452cb249b91080dfe8f983e3e30240",pdfPage:2,
    pools:[{name:"Svømmebasseng",kind:"lap",length:25,temperatureApproximate:27,
      proof:"Bassenget: 25m ferskvatn, 27 grader C, 6 baner med bølgjedempande banetau."}]},


];
