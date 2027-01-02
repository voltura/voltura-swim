// Finnish facility pages reviewed on 30 December 2026. Each record keeps its own
// proof timestamp. The catalogue refresh never dates these facts as new evidence.
import {stGeorgeEventProof} from "./fi-st-george-events.mjs";

import { adaptedAccessReviews } from "./fi-adapted-venue-source.mjs";
import {withReviewedSeparateIndoorWhirlpool,reviewedSeparateIndoorWhirlpoolAdditionalReviews} from "./fi-reviewed-separate-indoor-whirlpools.mjs";
import {withKatariinaPoolScope} from "./fi-katariina-pool-scope.mjs";
import {withFiSpaPhysical121,fiSpaPhysical121AdditionalReviews} from "./fi-spa-physical121.mjs";
import {withFiSpaTowers121Extra} from "./fi-spa-towers121-extra.mjs";

// Kurikka's exact standing village profile (published 2021) says the
// city organizes children's swimming school at this pool in summer.
// Its 2024 annual report indexed p.101 names Niemenkylä, while the
// still-published municipal 2026 programme covers Jurva outdoor pools.
// Current exact facility identity and seasonal operation corroborated.
// https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/
// Reviewed 2027-01-01T10:51:15.226Z: 4deaa638302bde4b97d90b6e39071713e1e8e2e3d4bfc24b7de816c7fcb269b1
// https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/uimahallit/uimakoulut/
// Reviewed 2027-01-01T10:51:14.600Z: bee45fcc409f0a8b279faa1b4f7ed12920fe3f86bd9c6a961038d4e4ebfb6a76
const niemenkylaSummerSchool = {url:"https://unelmienkaupunki.fi/kylaesittelyt/niemenkyla/",
  checkedAt:"2027-01-01T10:51:14.967Z",digest:"6d5c274724c7a5191beee64eebd186f484cf91a6b214d9efd300de7b4e5da32f",
  amenities:{classes:true},
  classGuidance:"Kurikan kaupungin kyläesittelyssä (julkaistu 2021, tarkistettu 1.1.2027) kerrotaan, että kaupungin liikuntatoimi järjestää Niemenkylän maauimalassa lasten uimakoulun kesäisin. Kesän 2027 päivämääriä tai ilmoittautumista ei ole vielä vahvistettu; tarkista kesän uimakoulut kaupungilta."};

// The village operator names the exact venue and previous dates;
// the historical events are not a confirmed new summer programme.
// https://www.narvijoki.com/vapaa-ajanalue/
// Reviewed 2027-01-01T10:53:00.240Z: 99542dd511b0de1c2a9f0e8d309050765c7006255e5b0681a2f55457565bc6b9
const narvijokiSchoolHistory = {url:"https://www.narvijoki.com/ajankohtaista2/",
  checkedAt:"2027-01-01T10:51:14.336Z",digest:"42b1e7c876bce8501ac56a2d489b3c5fd8f75f78c86410cb25070b0687d7d772",
  sectionId:"fi-narvijoen-maauimala",
  scopedNote:"Närvijoen kyläseuran kalenterissa on merkitty lasten uimakoulujen ajankohdat 1.–11.7.2024, 30.6.–10.7.2025 sekä Kurikan liikuntatoimen uimakoulu heinäkuussa 2026. Kesän 2027 uimakoulun järjestämistä, päivämääriä tai ilmoittautumista ei ole vahvistettu; tarkista mahdollinen uusi ohjelma kaupungilta ja kyläseuralta."};

// City Tilakeskus 11.2.2026 project plan p.8 describes EXISTING four indoor halls,
// not the future centre. Its exhaustive inventory counts exactly one whirlpool
// (Lahden), two cold pools (Kivimaa and Nastola), four main and four teaching
// pools, and one therapy pool (Lahden). It expressly says only Lahden has a
// fixed diving tower. Current exact city profiles corroborated every inventory
// including Lahden's sole separate whirlpool, on 1.1.2027 at 11:40 UTC:
// https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/kivimaan-uimahalli/
// 0a2713e1d4b3b42926cd9b88b849d33a2428c3fd88cbdc13d1591aaa69ea4d34
// https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/lahden-uimahalli/
// 428d2275fdab55c85b514222d518eeaf802cd65cb8cf4c2578e02d79d164f723
// https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/nastolan-uimahalli/
// eb6b8a490ab3bf7e392fe493ed5b439d0ac26b9ecd3ad0ba5a4bead2b4f6e497
// https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/saksalan-uimahalli/
// 791766b94aacb72a0588fccb8276482a69a4d485b499e19664e6ed02775e6881
const lahtiExistingInventory = [
  ["fi-kivimaan-uimahalli", "Kivimaan uimahalli", "Katajapolku 4, 15210 Lahti", true],
  ["fi-nastolan-uimahalli", "Nastolan uimahalli", "Urheilutie 4, 15550 Nastola", true],
  ["fi-saksalan-uimahalli", "Saksalan uimahalli", "Pyökkipolku 2, 15520 LAHTI", false],
].map(([section,name,address,cold])=>({section,name,address,code:"398",environment:"indoor",
  website:"https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/",
  entries:[{url:"https://www.lahti.fi/app/uploads/2026/05/lahden-vesiliikuntakeskus-hankesuunnitelma-11022026.pdf",
    checkedAt:"2027-01-01T11:40:23.008Z",digest:"334d584bf3007500954e210ceab17a0b02f4fc7855133bdfb25469bda349eb53",pdf:true,
    sectionId:section,negativeProofThrough:"2027-06-30",
    amenities:{hotTub:false,...(section==="fi-nastolan-uimahalli"&&{divingTower:false})},
    amenityNotes:{hotTub:`Lahden kaupungin 11.2.2026 hankesuunnitelman sivun 8 nykyisten neljän uimahallin allasluettelon mukaan erillinen poreallas on vain Lahden uimahallissa. ${name.replace("uimahalli","uimahallissa")} on 1.1.2027 tarkistetun kaupungin kohdesivun mukaan kunto- ja lastenallas${cold?" sekä kylmäallas":""}, ei poreallasta.`,
      ...(section==="fi-nastolan-uimahalli"&&{divingTower:"Lahden kaupungin 11.2.2026 hankesuunnitelman nykytilaselvityksen mukaan kiinteä hyppytorni on neljästä uimahallista vain Lahden uimahallissa. Nastolan nykyisen hallin allasluettelo tarkistettiin 1.1.2027; tieto ei koske altaan reunalta hyppäämisen tai lähtötelineiden sääntöjä."})}},
    // Current exact city full facility and independent current regional comparative all four sites: https://hyvinvointiopas.paijatha.fi/palveluhakemisto/uimahallit-2/
    // SHA d660b465ed0daa34b3da2f676642bf3412f651fcf5512bfb7f0d38e139409eaf explicitly describes cafés at Kivimaa, Lahden, Nastola separately.
    // Historic exact technical facility with completed renovation 2006-07 explicitly Kahvila Ei, https://www.uimahalliportaali.fi/SwimmingHalls/Details/119 SHA a1ede855c70b16231c5418c10be1680a520c74ace6b8f73a2c8cce2e4d682dd7;
    // current city adopts future closure on new centre completion, existing 2007 renovated facility still operating https://www.lahti.fi/uutiset/kaupunginvaltuuston-paatokset-14-12-valtuusto-paatti-aluepalveluohjelmasta/ SHA 60cfa94fc56e5a15caa682f9c66b5c6069c3217d9ea62b1eb6d57f5447e77182.
    // Own hall only, no vending or nearby retail denial.
    ...(section==="fi-saksalan-uimahalli"?[{"url":"https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/saksalan-uimahalli/","sectionId":"fi-saksalan-uimahalli","checkedAt":"2027-01-01T21:35:49.844Z","digest":"791766b94aacb72a0588fccb8276482a69a4d485b499e19664e6ed02775e6881","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Saksalan uimahallissa ei ole omaa varsinaista kahvilaa. Hallin nykyiseen palvelutarjontaan kuuluu altaiden ja sauna- ja pesutilojen lisäksi erillismaksullinen kuntosali; Kivimaan, Lahden ja Nastolan hallien kahviot ovat erillisiä kohteita. Viereinen K-Market Saksala on oma liiketilansa."}}]:[])]}));

const reviewedVisitorFacts = [
  // Current official municipality-authored PTV updated 15 Dec 2026 explicitly free natural-water winter swim, dock, changing and WC only. Current exact city site https://uudenkaupunginvesi.fi/fi/kohteet/santtion-laiturin-avanto native SHA 1bf9cb3161cdd2cf5baf97c69ba04f099135f2e3fc9d0b73ddae968f578de46b at 2027-01-02T03:05:59.204Z specific heated changing/path maintenance through 16 Apr. Independent exact active LIPAS V2 https://api.lipas.fi/v2/sports-sites/612386 SHA 09df297d1fc4773ec22be0ba8b4be449ff623788ea14017fea4c81db70674c78 at 03:05:33.359Z exact address, pier/WC/free/iceReduction/changing true. No omission inference; separate campground/summer property, existing sauna false retained.
  {"section":"fi-santtion-talviuintipaikka-uusikaupunki","name":"Santtion talviuintipaikka","code":"895","address":"Kalalokkikuja 14, 23500 Uusikaupunki","website":"https://uudenkaupunginvesi.fi/fi/kohteet/santtion-laiturin-avanto","environment":"outdoor","entries":[{"url":"https://www.suomi.fi/palvelut/palvelupiste/santtion-talviuintipaikka-uudenkaupungin-kaupunki/7a28e8e5-da27-42a5-a506-e2ff682e43c8","sectionId":"fi-santtion-talviuintipaikka-uusikaupunki","checkedAt":"2027-01-02T03:05:59.702Z","digest":"fc66ad88daf77ef3d61ce919ef10fa5ea3c3f69ef2614e50b29aeeb86319ba77","scoped123Amenity":true,"negativeProofThrough":"2027-04-16","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Santtion kaupungin maksuttoman talviuintipaikan omissa pukeutumistiloissa, wc-tilassa ja laiturialueella ei ole kuntosalia. Läheiset ulkoilu- ja muut liikuntapalvelut eivät kuulu tähän talviuintikohteeseen.","hotTub":"Santtion kaupungin maksuttoman talviuintipaikan omassa pukutila- ja laiturikokonaisuudessa ei ole erillistä lämmintä poreallasta. Kylmäuinti tapahtuu luonnonvedessä; tieto ei koske muita lähialueen kohteita.","cafe":"Santtion kaupungin maksuttoman talviuintipaikan omissa lämmitetyissä pukutiloissa, wc-tilassa ja laiturialueella ei ole omaa kahvilaa. Tieto ei koske erillisiä leirintäalueen, kesärannan tai muita palveluja."}}]},
  // Current municipal exact paid winter public changing cabin + lake access description, same independently published current regional tourism changing-room-only offer https://visitkeminmaa.fi/location/avantouinti/ native SHA 7ea0f113c255c3ff5467dbfb53c14c07b1c45b3bbb1f062b2a6129e0c2bed0ef at 2027-01-02T02:54:25.217Z. Official Jyväskylän yliopisto LIPAS exact current record https://api.lipas.fi/v1/sports-places/609914 SHA f6cc96a78fe00fcd982bec81140a8267d761e17fa32b6e4d5a62a67ddf5a176d at 02:53:34.328Z last modified 2023-11-17, construction 2022, changingRooms true, iceReduction true. Exact documented projection SHA b6f9146a5a5ffe307c89db340f327c05ccbf59eaddbb74325da6de5330556798 at 02:53:57.835Z confirms same municipal URL and point 65.79873710747744,24.53497720754915 (stored rounded), registry address Ainonkuja vs municipal Järventaustantie10. No location change and no inference from omitted registry properties; exact paid heated cabin and natural water only. Preserve summer/wider shore and do not infer tower/relaxation or water safety.
  {"section":"fi-kallijarven-avantouintipaikka","name":"Kallijärven avantouintipaikka","code":"241","address":"Järventaustantie 10, Keminmaa","website":"https://www.keminmaa.fi/vapaa-aika/liikunta-ja-luonto/uinti/avantouinti/","environment":"outdoor","entries":[{"url":"https://www.keminmaa.fi/vapaa-aika/liikunta-ja-luonto/uinti/avantouinti/","sectionId":"fi-kallijarven-avantouintipaikka","checkedAt":"2027-01-02T02:54:23.624Z","digest":"477de7b2b58e53c0f38148deaa042b0ffe9f92f22c4c183e111324b96eaf7a3a","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"sauna":false,"hotTub":false,"gym":false,"cafe":false},"amenityNotes":{"sauna":"Keminmaan kunnan Kallijärven maksullinen talviuintipalvelu käsittää lämmitetyn pukukopin ja avannon, ei saunaa. Tieto koskee vain tätä kunnan talviuintikauden pukukoppipalvelua; muu kesäranta ja yksityiset saunat eivät kuulu tähän tietoon.","hotTub":"Kallijärven kunnan talviuintipalveluun kuuluu lämmitetty pukukoppi ja luonnonvedessä avanto, ei erillistä lämmintä poreallasta. Muut rannan palvelut ovat eri asia.","gym":"Kallijärven kunnan talviuintipaikan omassa lämpimässä pukeutumiskopissa ja avantopalvelussa ei ole kuntosalia. Muut liikuntapalvelut ja rannan ulkoilu ovat eri asia.","cafe":"Kallijärven maksullisen talviuintipaikan omassa lämpimässä pukeutumiskopissa ja avantopalvelussa ei ole kahvilaa. Tieto ei koske kesärannan tai lähialueen muita palveluja."}}]},
  // Current exact owner whole public rooms Sauna, Uintipaikka (sole built river dock), Lounge, Pukuhuoneet, Baari, Terassi, food. Independent completed interior design https://sistem.fi/case/rauha-sauna-lounge/ native SHA a893b7f3502c1d64c44d171875da07a46af736ae8d36c9cdbc0e3fbe48d9e500 at 2027-01-02T02:37:52.792Z; recent firsthand Yle actual continuing same sauna and natural water https://yle.fi/a/74-20262507 SHA c14f8d8f62cc922d4541cf708411370cd9eed60f268547ed9cc76bc76ed56d98 at 02:37:54.317Z. Preserve independently booked classes, lounge/bar and surrounding park.
  {"section":"fi-rauha-sauna-lounge-pori","name":"Rauha Sauna & Lounge","code":"609","address":"Raatimiehenranta 1, 28100 Pori","website":"https://rauhasauna.fi/sauna-ja-lounge/paasymaksut/","environment":"mixed","entries":[{"url":"https://rauhasauna.fi/sauna-ja-lounge/tilat-ja-palvelut/","sectionId":"fi-rauha-sauna-lounge-pori","checkedAt":"2027-01-02T02:37:48.878Z","digest":"a57ef868e1730d4dbdd78b824223ff990c3986ad4cf995a32bb77fb41ad4b34b","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Rauha Sauna & Loungen omassa sauna-, pukeutumis-, lounge-, baari- ja terassikokonaisuudessa ei ole omaa kuntosalia. Erilliset ohjatut hyvinvointitunnit, juoksukoulu ja Kirjurinluodon muu ulkoilutarjonta ovat eri asia.","hotTub":"Rauha Sauna & Loungen omassa saunassa, pesutiloissa ja uintialueella ei ole erillistä lämmintä poreallasta. Uintipaikka on rakennettu laitureineen Kokemäenjoen suojaisaan uomaan; luonnonveden uinti, oleskelutilat ja baari ovat eri palveluja."}}]},
  // Current owner exact standing shared smoke-sauna offer, full recreation/peseytyminen/terrace+tupa, no inferred future programme. Current exact private smoke building detail https://kinkamonpirtti.fi/fi_FI/saunat/savusauna native SHA dadedf12be54cac0f40c9c8ba2945e49631bd94530fac81ee9c8b8769dcebe06 at 2027-01-02T02:34:00.904Z identifies completed 2015 building and exact Kinkamontie 80, shared Rantasauna/Kytötupa wash/changing. Independent current city exact property two named distinct hirsisauna/savusauna on Poskijärvi, communal and private forms, lodging separate https://keuruu.fi/kohde/saunapalvelut-keuruulla/ native SHA 00dcbe98dacce558df3872c9fcb96d0c3668e70ffd72262a118f5dcdfd733456 at 02:34:04.454Z; city lists property 94, owner exact smoke unit 80. Preserve 80, current kiosk/kota and recreational offer; no private cottage or natural water claims.
  {"section":"fi-kinkamon-pirtin-savusauna-keuruu","name":"Kinkamon pirtin savusauna","code":"249","address":"Kinkamontie 80, 42700 Keuruu","website":"https://kinkamonpirtti.fi/en_US/smoke-sauna-shift","environment":"mixed","entries":[{"url":"https://kinkamonpirtti.fi/fi_FI/saunat/savusaunavuoro-2","sectionId":"fi-kinkamon-pirtin-savusauna-keuruu","checkedAt":"2027-01-02T02:33:58.775Z","digest":"d0659a8529b46fae29a7c6503ff75aaa40654d9d30fecc220d26ff1b7bf3c4c5","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kinkamon Pirtin erillisessä vuonna 2015 valmistuneessa savusaunassa ja sen saunatuvassa, terassilla sekä pesu- ja pukeutumistiloissa ei ole omaa kuntosalia. Luontopolut, kota, laavu, vuokrattavat välineet ja muut Keuruun liikuntapalvelut ovat eri asia.","hotTub":"Kinkamon Pirtin savusaunan omassa terassi-, saunatupa- ja pesutilakokonaisuudessa ei ole erillistä lämmintä poreallasta. Virkistäytyminen tapahtuu Poskijärvessä, avannossa tai suihkutilassa. Tieto ei koske muita yksityisiä majoituskohteita eikä takaa uinnin olosuhteita tai vuoden 2027 yleisiä saunavuoroja."}}]},
  // Current exact owner both compact changing rooms, forbidden soap washing, water carried from quarry; separate mobile rental and municipal changing facilities. Independent current city tourism exact two self-service wood saunas https://visitoulu.fi/saunat-ja-saunalautat-oulussa/ native SHA a23412b14841a359803ab5b13727dad3e888694e200871576c8b60be81ca7cdf at 02:30:09.165Z; its older 24h schedule is NOT applied. Current municipality separate public beach https://kempele.fi/liikunta-ja-ulkoilu/liikuntapaikat/uimarannat/ SHA cce0cac87d37487029a6aceec19c399723620e8b61b8f353b45940eacedc7639 at 02:30:10.918Z. Only ordinary two sauna units; public beach jumping structures, separately offered kiosk and mobile rental excluded.
  {"section":"fi-ouluntullin-avantosaunat","name":"Ouluntullin Avantosaunat","code":"244","address":"Kokkokankaantie 414, 90450 Kempele","website":"https://www.montunsaunacafe.fi/","environment":"outdoor","entries":[{"url":"https://www.montunsaunacafe.fi/usein-kysytyt-kysymykset","sectionId":"fi-ouluntullin-avantosaunat","checkedAt":"2027-01-02T02:30:05.446Z","digest":"bd1bff7129be88a00769aa1ee8cf8a748815f8f7e6881f39c92fa62f148753ac","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Ouluntullin Montun itsepalveluyleisösaunassa ja erillisessä varaussaunassa on omat pienet pukuhuoneet, ei omaa kuntosalia. Kunnan isommat pukutilat, uimaranta, ulkoilu ja muu liikuntatarjonta ovat erillisiä.","hotTub":"Montun kahden puulämmitteisen itsepalvelusaunan ja kompaktien pukutilojen yhteydessä ei ole omaa lämmintä poreallasta; virkistäytyminen tapahtuu montun luonnonvedessä tai avannossa. Erikseen vuokrattava siirrettävä saunavaunu, uimaranta ja kesäkioski eivät kuulu tähän poreallastietoon."}}]},
  // Current exact owner Vello product and native club ordinary October-April Tue/Thu/Sun swimming https://kylmarinki.weebly.com/ SHA 2448c2c156509d687b2c5c7814011b38c6f88790eea0bc44be2e8b73c7423244 at 2027-01-02T02:26:05.328Z. Independent regional completed whole-room inventory (updated 3 July 2023) https://liiveri.net/juhlatalot/herralan-kylasauna/ native SHA 053a2458de4bb4317a108436c74272eaabc5880bd7af172f54db00463be4ad1c at 02:25:27.613Z describes two wash/changing rooms, shared sauna, accessible WC, one meeting room, covered separate cold pool, grill/fireplace. 2026 state project explicitly safety surfaces and ventilation, not expansion; https://maaseutuverkosto.fi/projects/herralan-kylasaunan-kayttoturvallisuuden-parantaminen/ SHA 4c275cb455a5b55e85fc7c73c8876879cb5b4e144edb273bb5f109d8d1b7ead6 at 02:25:32.038Z. Current separate municipal Ilmajoki-halli gym and cafe https://ilmajoki.fi/harrasta-ja-viihdy/liikunta/ilmajoki-halli/ SHA 9ec594259a3535c7c1aef2a90d8043ddaa048092c6f7adc3f6268780555f901a at 02:26:52.841Z. Owner booking explicitly identifies Könnintie 27A c and separate heritage building 27a. No location change; own private brought-in tub, summer river and other services remain distinct.
  {"section":"fi-herralan-kylasauna","name":"Herralan kyläsauna","code":"145","address":"Könnintie 27A, 60800 Ilmajoki","website":"https://kylmarinki.weebly.com/","environment":"outdoor","entries":[{"url":"https://vello.fi/kylasauna","sectionId":"fi-herralan-kylasauna","checkedAt":"2027-01-02T02:25:29.676Z","digest":"e3988993429a394f01463aaaedb6f95e3c95358227ffe6689a0fb12077daf2f8","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Herralan kyläsaunan omassa talviuintisaunassa, pukuhuoneissa, kokoushuoneessa ja katetun kylmävesialtaan yhteydessä ei ole omaa kuntosalia. Ilmajoki-hallin kuntosali ja kulttuurikeskuksen muut tilat ovat eri palveluja.","hotTub":"Herralan kyläsaunan tavallisen talviuintivuoron oma allas on erillinen katettu kylmävesiallas, ei lämmin poreallas. Yksityisvuokrauksessa voi tuoda erikseen oman lämminvesipaljun ennakkoilmoituksella ja lisämaksulla; se ei ole saunan oma poreallas.","cafe":"Herralan kyläsaunan tavallisen talviuintivuoron sauna-, pesu- ja pukuhuoneissa ja omassa kylmävesiallastilassa ei ole erillistä omaa kahvilaa. Kokoushuone, grillipaikka, myyntituotteet ja kulttuurikeskuksen tai muiden kohteiden palvelut ovat eri asia."}}]},
  // Current native owner exact private sauna and own lounge, year-round by advance booking, no ordinary walk-in/restaurant winter availability implication. Independent completed furniture supplier Restatop actual spring2026 opened restaurant+sauna/terraces https://restatop.fi/asiakkaat/dyyni-hanko native SHA ba202e1d183293f7f14d5a330fa4b39285ee79f170f7c1cb57e47346bf49e955 at 02:07:03.433Z and current municipality VisitHanko same reserved sauna building https://visithanko.fi/tuotesivu/dyyni_hanko/ native SHA 9feb8b804e75dd20fdbf2251c90aabf8fd8596d6600756ef04c975c25f33203d. Current owner original construction story https://www.dyynihanko.fi/our-story native SHA 38b1ce3fa85f26401613528041d13b108fb1943e3dfb665fc84c93efffd62cd5. No broader beach/tub or access claim.
  {"section":"fi-dyynin-sauna-hanko","name":"Dyynin sauna","code":"078","address":"Tulliniemen Rantapolku 11, 10940 Hanko","website":"https://www.dyynihanko.fi/sauna","environment":"mixed","reservationOnly":true,"entries":[{"url":"https://www.dyynihanko.fi/sauna","sectionId":"fi-dyynin-sauna-hanko","checkedAt":"2027-01-02T02:06:57.240Z","digest":"fe17f2ac4889c9d6a16cb7d33d59f0b30c15719b5e1c3013bba7ba9a3e6d9b7e","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Dyynin vuonna 2026 valmistuneen Tulliniemen ravintola- ja saunarakennuksen varattavassa 12 hengen saunassa, pesutilassa ja saunan omassa vilvoitteluolohuoneessa ei ole kuntosalia. Ravintola, terassit ja Tulliniemen muut ranta- tai ulkoilupalvelut ovat eri asia."}}]},
  // Current exact owner separate wood traditional sauna, no separate shower, carry lake water to stove tank, reserved direct grill/laavu and lake. Independent actual June2023 Caravan facility report same separate wood building at far end campsite/grill shelter and other electric two rooms https://leirintaopas.fi/etela-savo/luonnollinen-tommolansalmi SHA d9d390303daf085850df4cead4656ad332eef3ac1f11ada3e564dfdbae0e0510. Current property rules separate sauna areas/camping/restaurant https://www.tommolansalmi.fi/asiakasinfo/saannot/ SHA 2dac56d7ae5eeafe9368d662dc0c3f74ebf73f0ccddaa6f7fe42933d99cc244f. No scope transfer, no tower or lake depth.
  {"section":"fi-tommolansalmen-rantasauna-mantyharju","name":"Tommolansalmen puulämmitteinen rantasauna","code":"507","address":"Kouvolantie 2216, 52700 Mäntyharju","website":"https://www.tommolansalmi.fi/vanha_sivusto/traditional_sauna_en.html","environment":"mixed","reservationOnly":true,"entries":[{"url":"https://www.tommolansalmi.fi/palvelut/lomakeskuspalvelut/puusauna/","sectionId":"fi-tommolansalmen-rantasauna-mantyharju","checkedAt":"2027-01-02T01:57:14.017Z","digest":"2e1db3ed6eccc57f69037a6c45c92df6a54f7f664df9f8a51657bd57e1309ce5","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tommolansalmen erikseen vuokrattavassa perinteisessä puusaunassa, sen omatoimisessa pesutilassa, terassilla ja laavun/grillin yhteydessä ei ole omaa kuntosalia. Muut camping- ja ulkoilupalvelut ovat erillisiä.","hotTub":"Tommolansalmen puulämmitteisessä rantasaunassa pesuvesi kannetaan järvestä kiukaan vieressä olevaan vesisäiliöön; saunatilassa ei ole erillistä lämmintä poreallasta. Oma luonnonrantaan liittyvä palvelu, laavu ja grilli eivät ole poreallas. Tieto ei koske muita lomakeskuksen majoitus- tai saunapalveluja."}}]},
  // Current native operator exact sauna-world all seven and booked support rooms/pond. Independent 2022 actual World Sauna Forum visit all unusual sauna structures same area https://saunamaailmalla.com/humppilan-viikinkisauna/ native SHA fd8a8a449d0cb26eb0f150bf5affa1784d8cccc32bd554a7f72083119ab1f6d7. Independent construction association exact 2000 smoke sauna and 2002 separate wash/changing/event building https://www.luomura.com/talotarinoita/viikinkien-polkkysavisavusauna-h/ native SHA 332a52cf54d2000319d1504082daf0743b25a318bca0d3bd22c0348c3f82ddff at 01:57:34.024Z. No broader scope or café/tower claims.
  {"section":"fi-urpolan-kartano-viikinkisauna-humppila","name":"Viikinkisaunan Saunamaailma","code":"103","address":"Perkiöntie 14, 31640 Humppila","website":"https://www.urpolankartano.fi/in-english/saunas/","environment":"mixed","reservationOnly":true,"entries":[{"url":"https://www.urpolankartano.fi/saunat/","sectionId":"fi-urpolan-kartano-viikinkisauna-humppila","checkedAt":"2027-01-02T01:57:23.630Z","digest":"26679eb6507cb81f6bcccbf7949482f2af32f90642fdb6c792ff91b5a6265777","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Urpolan Kartanon erikseen varattavan Viikinkisaunamaailman nykyisiin seitsemään saunaan, pesu-, pukeutumis- ja wc-tiloihin sekä takkatupaan ei kuulu omaa kuntosalia. Kuumakylvyt, uimalampi, kartanon erilliset majoitus-, juhla- ja ohjelmapalvelut ovat eri asia."}}]},
  // Current owner full harbor support room scope and reserved sauna; independent current municipal whole harbor guest facility inventory https://hailuoto.fi/saapuminen/veneily/ native SHA 37600a08d7e599d6860b5d8341e1160b1d1858e2b646a65395e9685aed3f177d at 01:51:49.184Z exact toilets/showers/kitchen/onsite reserved sauna. Independent Antti Henttonen Caravan magazine Sep2019 actual firsthand explicitly same service building roof rooms and distinct separate cafe/smoke sauna https://leirintaopas.fi/pohjois-pohjanmaa/meren-ymparoima-hailuodon-majakkapiha native SHA a2606176284be2047baf2c61683b77a73cd7332eb01df35685335004d26ad586 at 01:51:50.686Z. No older rates, seasonal dates, natural depth, or other harbor use. Existing known cafe preserved.
  {"section":"fi-cafe-kaijan-sauna","name":"Café Kaijan sauna","code":"072","address":"Marjaniementie 821, 90480 Hailuoto","website":"https://www.cafekaija.fi/","environment":"indoor","reservationOnly":true,"entries":[{"url":"https://www.cafekaija.fi/","sectionId":"fi-cafe-kaijan-sauna","checkedAt":"2027-01-02T01:51:47.142Z","digest":"580c9b67d5b0141fc81d8cff5276b1486a0dd74101f74ddef8afe3260cac7075","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false,"gym":false},"amenityNotes":{"hotTub":"Café Kaijan Marjaniemen vierasvenesataman erikseen varattavassa huoltorakennuksen saunassa ja sen ilmoitetuissa wc-, suihku- ja keittiötiloissa ei ole erillistä lämmintä poreallasta. Luonnonranta, muut saunat ja sataman muut toimijat eivät kuulu tähän rajaukseen.","gym":"Café Kaijan Marjaniemen nykyisen huoltorakennuksen varattava sauna, wc-, suihku- ja keittiötilat eivät sisällä omaa kuntosalia. Erikseen toimiva kahvila, luonnonranta ja alueen ulkoilureitit ovat muita palveluja."}}]},
  // Current native owner complete named detached 1990–91 sauna building, washroom, fireplace meeting room and kitchen. Same current municipality-authored PTV native https://www.suomi.fi/palvelut/palvelupiste/helenansaari-parikkalan-kunta/0bb60b0c-9172-465e-a061-c83a4f8a5c21 SHA 88c3741b7b74525dd5fb3f4ae7df977b0289b975384c2bcd062d29e531541240 at 01:50:53. Independent 2022 technical built heritage survey p33 exact wooden 1990–91 meeting/kitchen/sauna room building (permit1985) https://parikkala.fi/wp-content/uploads/2024/01/LIITE-4-Parikkalan_kirkonkyla_KYS_131222.pdf SHA 249eaf2c369ccfd8fc5d75d6ed7ba150948a0ac7344fdc1777b856e281f2484c at 2027-01-02T01:51:54.186Z, bounded actual PDF read authorised, no raw capture. No shoreline or tower claim.
  {"section":"fi-helenansaaren-sauna-parikkala","name":"Helenansaaren sauna","code":"580","address":"Helenansaarenkuja 4, 59100 Parikkala","website":"https://www.suomi.fi/palvelut/palvelupiste/helenansaari-parikkalan-kunta/0bb60b0c-9172-465e-a061-c83a4f8a5c21","environment":"mixed","reservationOnly":true,"entries":[{"url":"https://parikkala.fi/asuminen-ja-ymparisto/kunnan-vuokrattavat-tilat/helenansaari/","sectionId":"fi-helenansaaren-sauna-parikkala","checkedAt":"2027-01-02T01:50:50.106Z","digest":"ea11f4e81dbd8fd4cf9f6e9e5034750dd1ce9755e4a73a4f2e27aefb8a6d9a0c","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false,"gym":false,"cafe":false},"amenityNotes":{"hotTub":"Helenansaaren erikseen vuokrattava, 1990–91 rakennettu sauna- ja pesutila sekä takkahuone ja keittiö eivät sisällä erillistä lämmintä poreallasta. Päärakennus ja saaren muut palvelut ovat eri asia.","gym":"Helenansaaren nykyinen erillinen varattava sauna-, pesu- ja kokoustilarakennus, jossa on takkahuone ja keittiö, ei sisällä omaa kuntosalia. Tieto ei koske muita kunnan liikuntatiloja tai saaren alueita.","cafe":"Helenansaaren erikseen vuokrattavassa saunarakennuksessa on asiakkaiden käyttöön keittiö ja kokoukseen sopiva takkahuone, ei omaa kahvilaa. Tämä ei koske erikseen vuokrattavaa päärakennusta tai mahdollisia erikseen tilattavia palveluja."}}]},
  // Current official Uurainen ASIO exact linked Retro-Sauna product native visible whole rented basement sauna, shower/changing, kitchenette/lounge and courtyard steps, same current 2025 municipal PDF identity. Linked current portal general inventory https://varaus.asio.fi/onlinekalenteri/uurainen/guest.php?enroll=4&id_event=3 SHA 37633fa1e8d04f88ce8b4614e85d85ecd0b67dc5a72bc4a99aea37efcecf86e3; current municipal school sports building https://uurainen.fi/kulttuuri-ja-vapaa-aika/ulkoilu-ja-liikunta/sisaliikuntapaikat/ SHA b469792510564314f4125c1cb7d9aaed9295af5f4695ab4a318c348f3fba1857. Independent documented prior exact 2023 municipal Kuntaviesti p1 same sauna/room/private kitchen and clearly nearby separate Keskipiste restaurant https://uurainen.fi/wp-content/uploads/2023/05/Kuntaviesti-6_2023.pdf SHA a27d37d25a412d1a05d8947f04a32b970c86313de146b415c58546954c437e44, no older rate transferred. No booking submission, slot guarantee or surrounding property claim.
    // Retro tariff reviewed 2027-01-02T01:47:40.315Z: exact product unchanged visible terms and whole room; raw native response SHA 992af4c3e551cf255177944faf2ecb72f0956cbc5c376d0bf1a23d3fbcc17503 varies dynamically. Normalized full visible article fingerprint used for both same-source entries; original four physical amenity receipt retained at 01:43:02.285Z (raw SHA e18587a819264ae03973d442735ea7ab930491b3c8bf64ca4c9b55d029e418db). No booking submission or walk-in schedule promise.
{"section":"fi-retrosauna-uurainen","name":"RetroSauna","code":"892","address":null,"website":"https://uurainen.fi/wp-content/uploads/2025/04/Tilavarausten-OHJEET25.pdf","environment":"indoor","reservationOnly":true,"entries":[{"url":"https://varaus.asio.fi/onlinekalenteri/uurainen/guest.php?ctila=15&kt=tila&laji=Retro-Sauna","sectionId":"fi-retrosauna-uurainen","checkedAt":"2027-01-02T01:43:02.285Z","digest":"3419e7cfff6febc8ab6a7c695fd95a5590564aa94549f5b4f89ea8cacce3c697","digestCheckedAt":"2027-01-02T01:47:40.315Z","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false,"cafe":false,"divingTower":false},"amenityNotes":{"gym":"RetroSaunan kunnanviraston pohjakerroksen vuokrattavaan sauna-, suihku-, pukeutumis-, keittiö- ja oleskelutilaan ei kuulu omaa kuntosalia. Kunnan erillinen kuntosali sijaitsee koulukeskuksessa Kuukantie 18:ssa.","hotTub":"RetroSaunan nykyiseen enintään kymmenen hengen varattavaan sauna- ja pesutilaan ei kuulu erillistä lämmintä poreallasta. Oleskelutila ja pieni keittiö ovat eri varustusta.","cafe":"RetroSaunan rajatussa vuokratilassa on oma pieni keittiö omatoimiseen tarjoiluun, ei erillistä kahvilaa. Läheinen Ravintola Keskipiste on muu palvelu; sen aukiolosta tai tarjoiluista ei tehdä päätelmiä.","divingTower":"Kunnanviraston pohjakerroksen RetroSaunan nykyiseen varattavaan sauna- ja suihkutilaan ei kuulu omaa uimapaikkaa eikä kiinteää uimahyppytornia. Tieto ei koske muita kunnan uimapaikkoja."}},{"url":"https://varaus.asio.fi/onlinekalenteri/uurainen/guest.php?ctila=15&kt=tila&laji=Retro-Sauna","sectionId":"fi-retrosauna-uurainen","checkedAt":"2027-01-02T01:47:40.315Z","digest":"3419e7cfff6febc8ab6a7c695fd95a5590564aa94549f5b4f89ea8cacce3c697","retroRentalPrice133":true,"priorAdmission":{"url":"https://verkkokauppa.uurainen.fi/tuote/retrosauna/","checkedAt":"2026-12-12T20:45:00.000Z","title":"Saunatilan vuokraus","prices":[],"terms":["Vuokraushintaa ei ole julkaistu verkkokaupassa — tarkista kunnalta.","Vuokrausaika klo 14.00–02.00, enintään 12 h; saunomaan mahtuu jopa 10 henkilöä."]},"admission":{"title":"RetroSaunan yksityinen tilavuokraus","scope":"Koko varattu sauna- ja oleskelutila, enintään 10 saunojaa – ei henkilökohtainen pääsylippu.","prices":["Kertavuokra 125,50 € / koko tila (100 € + alv)"],"terms":["Vain ennakkovarauksella. Vuokrauksen voi sijoittaa klo 14.00–02.00 välille, enintään 12 h; saunomaan mahtuu jopa 10 henkilöä. Tämä ei ole yleinen aukioloaika tai vahvistus vapaasta varausajasta.","Sovi avainten noudosta kunnanvirastolta tai Uuraspostista. Palauta avain vuokrauksen jälkeen kunnanviraston oven vieressä olevaan luukkuun. Ilta- tai viikonloppuvarauksen avainten noudosta ota yhteys päivystykseen.","Vuokralainen siivoaa saunatilat. Tarvittaessa ylimääräinen siivouskäynti 30 €/h."]}}]},
  // Current city exact same Santperäntie88 ordinary seasonal sauna and own 2024 beach photo https://www.rauma.fi/wp-content/uploads/2024/06/tenhonperan-ranta-928x575.jpg viewed showing simple shore entry. Independent actual 7.11.2026 same complete own beach and structure https://www.hagerlund.net/fi/rauman-uimarannat/tenhonper%C3%A4n-uimapaikka SHA d92b78285b1005b8692f87d608ad59d4160180ae1ed5789938910c160ec8325e at 2027-01-02T01:15:10.925Z including full small beach between reeds and no tower. No other shoreline or water safety claim.
  {"section":"fi-tenhonperan-rantasauna-rauma","name":"Tenhonperän rantasauna","code":"684","address":"Santperäntie 88, Rauma","website":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","environment":"indoor","entries":[{"url":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","sectionId":"fi-tenhonperan-rantasauna-rauma","checkedAt":"2027-01-02T01:15:07.929Z","digest":"f5f299399698469db0210286592c070d7757148477935f75e9d600733aabdb4d","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tenhonperän rantasaunan Santperäntie 88:n omalla pienellä uimarannalla ei ole erillistä kiinteää uimahyppytornia. Tämä tieto ei koske muita rantoja tai laitureita eikä määritä veden syvyyttä, hyppylupaa tai vuoden 2027 aukioloa."}}]},
  // Current owner sports hall/ground floor Lenkkisauna exact identity and 2026–27 programme link: https://asikkala.fi/kulttuuri-ja-vapaa-aika/liikunta/ SHA0ba412492da5e801ecb9b1c1aa3c836fe209669d2f5da9e96cbc8bedc09a64ce at 2027-01-02T01:12:23.430Z. Owner PDF p1 (native above receipt) specifically names same hall guided gym and circuit sessions within Jan11–Apr30 term, week9 holiday. Distinct from sauna and Padasjoki aquatic classes. Do not activate prior to Jan11.
  {"section":"fi-lenkkisauna-asikkala","name":"Lenkkisauna","code":"016","address":"Asikkalantie 14, 17200 Vääksy","website":"https://asikkala.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat2/","environment":"indoor","entries":[{"url":"https://asikkala.fi/wp-content/uploads/2026/08/Terveysliikuntaryhmat-2026-2027.pdf","sectionId":"fi-lenkkisauna-asikkala","checkedAt":"2027-01-02T01:12:21.697Z","digest":"8d16efc2590cf00b94f8169529d9071d87a0c056cc050693aa819a1b5f8445fc","scoped125Positive":true,"positiveProofThrough":"2027-04-30","courseValidFrom":"2027-01-11","amenities":{"classes":true},"amenityNotes":{"classes":"Asikkalan liikuntahallilla, jonka alakerrassa Lenkkisauna on, järjestetään erikseen ilmoittauduttavaa ohjattua kuntosaliharjoittelua ja laitekiertoharjoittelua kevätkaudella 11.1.–30.4.2027, ei hiihtolomaviikolla 9. Keskiviikon ja torstain ryhmät ovat salitoimintaa, eivät vesiliikuntaa tai saunamaksuun sisältyviä tunteja. Tarkista ilmoittautuminen ja vapaat paikat järjestäjältä."}}]},
      // Current exact owner sauna offering and independent completed opening interview June16 2026 https://savonmaa.fi/articles/article/saunakeskus-on-tiittalan-kartanon-uutuus/ SHA256 e62f1e5f1008f0c75c4f2e64198392458f3da3dca48e31e2d1850c820ff82529 explicitly one current sauna and later planned. Native owner completed investment https://www.tiittalankartano.fi/sulkavalainen-tiittala-events-oy-sai-merkittavan-matkailutuen/ SHA256 2575336af851b32de4c80a750e5e50581349186a2ebc498083ca65ea76c03bf2 confirms present sauna/store/café and future 2027–28 additions. Both observed 2027-01-01T23:59:35–39Z.
      // Current municipal distinct sports-hall gym https://sulkava.fi/vapaa-aika-ja-harrastukset/liikuntapaikat-ja-leikkipuistot/liikuntahalli/ SHA256 ee4e04dcf3f8917cb94c26485f81996e19ce3fc9f27b12eca79ee61e7fad4f68 and exact separate municipal indoor/outdoor sports inventory https://sulkava.fi/vapaa-aika-ja-harrastukset/liikuntapaikat-ja-leikkipuistot/ SHA256 e6f20a2d7daca309d1f93cd54a012597fdcaa749fc6e4fcc61281bef188d9075 checked 2027-01-01T23:59:39Z. Current public event physical room distinction https://www.suursoudut.fi/viihtyminen/saunat-ja-peseytyminen/ SHA256 04396afc6008449cde328674a6ad0e5f4cc22309a040d33f13ed5d24c926ebdd checked 2027-01-01T23:59:40Z. Do not extend to sports hall or future additions.
  {"section":"fi-saunakeskus-lempea-sulkava","name":"Saunakeskus Lempeä","code":"768","address":"Alanteentie 3, 58700 Sulkava","website":"https://tiittalankartano.fi/saunakeskus-lempea","environment":"mixed","entries":[{"url":"https://tiittalankartano.johku.com/fi_FI/saunat/maisemasauna-uitto-2h-perhelippu","sectionId":"fi-saunakeskus-lempea-sulkava","checkedAt":"2027-01-01T23:59:35.383Z","digest":"5c7f26f2c9d9725b35d949c50309e75cc5f06444c7c3aca1ec8d3626818b407e","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false,"gym":false},"amenityNotes":{"hotTub":"Saunakeskus Lempeän nykyiseen tavalliseen Maisemasauna Uiton palveluun kuuluvat yhteissauna, erilliset pesu- ja pukutilat sekä pulahtaminen Saimaaseen laiturilta; erillistä lämmintä poreallasta ei kuulu tähän sauna-alueeseen. Tulevia saunoja ei ole tässä arvioitu.","gym":"Maisemasauna Uiton nykyisellä sauna-alueella ei ole omaa kuntosalia. Rakennuksessa on sauna, kahvila ja myymälä; Sulkavan erillinen liikuntahallin kuntosali ja Kukkomäen ulkokuntosali eivät kuulu tähän saunakäyntiin. Säilytä erilliset liikunta- ja vuokrauspalvelut."}}]},
      // Municipality current exact destination identifies sun-lounging within water park. Actual independent poolside sun-chair use documented June 2017, not a current seat count: https://www.poikienaidit.fi/2017/06/24/puuhamaa/ SHA256 7e66b9dbcef02164b564afc672703d8aa509341035d1e58ace521d4fd0d4d8ae and https://eskokyro.fi/tag/puuhamaa/ SHA256 c413256cb9223ab4b16994ef8e8a13aaae635a24743f13a7fa53d7643b1b4169 native 2027-01-01T23:55:20Z. Current owner same active water park category SHA256 cd06c4791beafb50e8f5105b3e3079ec9d8346aaab2e79cfa0cb5ffec01c704e checked 2027-01-01T23:50:38Z.
  {"section":"fi-puuhamaan-vesipuisto","name":"Puuhamaan vesipuisto","code":"165","address":"Vähikkäläntie 11, 12400 Tervakoski","website":"https://www.puuhamaa.fi/","environment":"outdoor","entries":[{"url":"https://www.janakkala.fi/vapaa-aika-ja-matkailu/matkailu/nae-ja-koe/","sectionId":"fi-puuhamaan-vesipuisto","checkedAt":"2027-01-01T23:55:19.772Z","digest":"a4d810886118b064eefc569be5ae7d916f8a50913f4734817c0f2ed28bde7a08","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Puuhamaan vesipuistossa on kesäkävijöiden ulkona oleva aurinkotuolialue altaiden vierellä lepäämistä ja auringonottoa varten. Kyse ei ole erillisestä sisärentoutustilasta tai taatusta vapaasta paikasta; tarkista vesipuiston kauden ja aukiolon tiedot."}}]},

  // Municipality-maintained PTV updated November 12 2026 explicitly covers winter swim changing rooms and purchased mobile access. Current municipal own site SHA256 975dbccc40fd32ca8dea2ef656274a2c90accfbb3b42826497dfad98461c2a6f (2027-01-01T23:46:05.578Z) confirms this exact Ruununtörmäntie 1 venue.
  // Native current same property seller https://www.etuovi.com/kohde/v78692 SHA256 33f4e8cbf9c2bb6a382ba49f41b250b5d711045f8c04197008868c67f828bafe (2027-01-01T23:46:05.186Z) lists two municipal changing rooms with WC and shower, physically distinct from second-floor saunas and two outdoor whirlpools.
  // Native current private operator https://saraisniemi.fi/ SHA256 fa9f220cd03e1d1d92b7ab57c38d31cebc19300e0aea1be60b7158e68cf7f7c6 (2027-01-01T23:46:26.690Z) independently offers those saunas and two tubs only as separate event rentals. Scope the two negatives to the ordinary municipal winter swim service, not the shared building.
  {"section":"fi-saraisniemen-avantouintipaikka-vaala","name":"Säräisniemen avantouintipaikka","code":"785","address":"Ruunutörmäntie 1, 91760 Säräisniemi","website":"https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2","environment":"outdoor","entries":[{"url":"https://www.suomi.fi/palvelut/palvelupiste/saraisniemen-avantouintipaikka-vaalan-kunta/16943a01-3412-4636-8b46-3892f346bdb2","sectionId":"fi-saraisniemen-avantouintipaikka-vaala","checkedAt":"2027-01-01T23:46:04.256Z","digest":"872de798229c9857e0c758e8f0676a56bf52586137a5de14bad3b31922601427","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"sauna":false,"hotTub":false},"amenityNotes":{"sauna":"Vaalan kunnan tavallinen talviuintioikeus koskee pukuhuoneita, ei saunaa. Samassa osoitteessa Villa Säräisniemi vuokraa erilliset saunatilansa tapahtumavarauksella; ne eivät kuulu kunnan ilmoittamaan talviuintipalveluun.","hotTub":"Vaalan kunnan tavalliseen talviuintipalveluun kuuluvat pukuhuoneet, eivät porealtaat. Samassa kiinteistössä on Villa Säräisniemen kaksi erikseen tapahtumiin vuokrattavaa ulkoporeallasta; niiden käyttö ei kuulu kunnan talviuintioikeuteen."}}]},
  // Exact Finnish-language operator describes the winter ice hole's
  // width and approximate depth, not swim length/summer pool geometry.
  // Regional destination confirms the same large lake ice hole:
  // https://www.levi.fi/palvelut/arctic-sauna-world/
  // 2027-01-01T19:15:30.010Z 40e8ee76c637138576d586716edf50ac29f4553193424035d56d669ac525cf68.
  {section:"fi-arctic-sauna-world",name:"Arctic Sauna World",code:"498",
    address:"Jerisjärventie 91, 99300 Muonio",website:"https://harriniva.fi/en/arctic-sauna-world/",
    environment:"indoor",entries:[{
      sectionId:"fi-arctic-sauna-world",url:"https://harriniva.fi/fi/arctic-sauna-world/",
      checkedAt:"2027-01-01T19:15:29.473Z",digest:"ecfa5c36a34b0159607cf65fdf3fd6b41b88fb9cc32b2ecdde895b8bcc002269",
      scopedNote:"Arctic Sauna Worldin talvikauden 28.11.2026–11.4.2027 avannosta ilmoitetaan 1.1.2027 tarkistetulla omalla sivulla: leveys 15 m, syvyys noin 1,5 m ja veteen loivia, leveitä rappusia. Uimamatkan pituutta, esteetöntä vesille pääsyä tai kesäuinnin mittoja ei ole vahvistettu; tarkista avannon ajantasainen kunto ennen käyntiä."
    },
      // Current 2026–27 exact operator winter product and independent firsthand onsite architect visit https://edgeski.fi/artikkeli/arctic-sauna-world-viisi-vuodenaikaa-jerisjarvi-muonio-finnish-lapland SHA256 a24b64e1db32ba224c5ae5b5bba5da1626b87c9022a7c21fcaf1fa7ab57f374d checked 2027-01-02T00:00:21.187Z describes sauna/dressing/foyer/terraces around natural bathing area. Independent 2026 report https://y-lehti.fi/ukko-tapio-ja-vellamo-saunovat-jerisjarvella-harrinivan-viisi-saunaa-on-nimetty-666414dd/ SHA256 ae8b169e2eb17f2fa62f46ead33245ea975b1822c541ea4e14af56a62140d267 checked 2027-01-02T00:00:22.611Z confirms separate compound, five themed saunas and ice hole; current Levi exact destination corroborates sauna lounge/change and natural water only https://www.levi.fi/en/services/arctic-sauna-world/ SHA256 b3e369fa315c874b1ffd942e5d91a0f1ac690dee8462b4e48e07cea8f8c14262 checked 2027-01-02T00:00:22.252Z. Hold inaccessible municipal document; never infer hotel facilities.
      {"url":"https://harriniva.fi/en/arctic-sauna-world/?mode=winter","sectionId":"fi-arctic-sauna-world","checkedAt":"2027-01-02T00:00:21.987Z","digest":"8a2b005bd9f6802a162042ffa6e1623bd4f621fbd69fbc85cd502352ab6d7649","scoped123Amenity":true,"negativeProofThrough":"2027-04-11","amenities":{"hotTub":false,"gym":false},"amenityNotes":{"hotTub":"Arctic Sauna Worldin talvikauden 2026–27 tavallinen saunaelämys sisältää teemasaunat, lämpöhuoneen, lepohuoneen ja vilvoittumisen Jerisjärven luonnonvedessä; tähän sauna-alueeseen ei kuulu erillistä lämmintä poreallasta. Hotellin, majoitusten ja muiden palveluiden varustelu on erillinen.","gym":"Arctic Sauna Worldin oma talvikauden sauna-alue koostuu teemasaunoista, lämpöhuoneesta, puku- ja pesutiloista, oleskelutiloista sekä terasseista. Siihen ei kuulu omaa kuntosalia; erillisen hotellin tai muiden ulkoilu- ja liikuntapalveluiden tarjontaa tämä ei kuvaa."}}
    ]},
  // Exact current operator's separately dated LUX event, no standing
  // public timetable or ordinary price inferred. The ordinary and whole
  // sauna tariffs retain their own independent source and date.
  {section:"fi-solvallan-rantasaunat",name:"Solvallan rantasaunat",code:"049",
    address:"Nuuksiontie 82, 02820 Espoo",website:"https://saunat.fi/lippu/solvallan-rantasaunat/",
    environment:"indoor",reservationOnly:true,entries:[{
      sectionId:"fi-solvallan-rantasaunat",url:"https://www.solvalla.fi/fi/lux-noux-2027",
      checkedAt:"2027-01-01T17:56:32.904Z",digest:"8b69e3a8c56474c5e8a9fc718200cf42d2b0eb8ebee7b6a223a394363e059763",
      scopedNote:"Solvallan 1.1.2027 tarkistetussa LUX Nuuksio -erikoisohjelmassa rantasauna ja avanto on ilmoitettu pe 5.2.2027 klo 15–21 ja la 6.2.2027 klo 12–21, tapahtuman tavallinen lippu 14 €/hlö. Varaa etukäteen; vapaita vuoroja voi ostaa myös vastaanotosta. Tämä tieto koskee vain kyseisiä tapahtumapäiviä, ei jatkuvaa saunavuoroa tai yleistä hinnastoa. Tarkista saatavuus järjestäjältä."
    },
      // Current exact native owner full shore sauna rooms/terrace/pier; separate main building gym explicitly Folkhälsan https://www.folkhalsan.fi/boka/konferens-och-moten/konferens-och-mote-pa-solvalla native SHA 8af5cb7c2e7c8b8c7d0000dfd71829b4c753dc702a927070d10ae2f78e25c162. Current independent municipality VisitEspoo exact two beach saunas in same building https://www.visitespoo.fi/en/visitor/see-do/sauna/espoos-public-saunas native SHA eded0c894401d5f58ea6517cd77a0d07a283c6eaa6d1557c4d84e7e886e83657. Owner 2026 camp brochure p4 full two lounge/terraces+shared bathing pier and beach https://production.folkhalsan.fi/globalassets/bilder/yrkesverksamma/skola/aktiviteter-for-skolgrupper/lagerskola-2026.pdf SHA 9304feb07756ef3eed4a8aaceb90b1219df88d355ba4e257a85e882ebf4f3b68. Independent FDUV 2024 camp physical brochure p19 exact beach sauna and lake swimming https://www.fduv.fi/Site/Data/2594/Files/Lager/Laegerbroschyr_2024.pdf SHA 041c4c3b4b823ba7c733a92cdb5fa190c028744efc3fb21d4cafeb795def64c7. Preserve all independent main institute, restaurant, dated LUX event, no inclusion or access promise.
      {"url":"https://www.solvalla.fi/fi/rantasauna","sectionId":"fi-solvallan-rantasaunat","checkedAt":"2027-01-02T02:07:11.542Z","digest":"50dc28e5ff6a03b36c134928a5ee4692dff569a13a411fc75316986c74640914","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Solvallan erillisessä rantasaunarakennuksessa, jossa on kaksi varattavaa saunaa pesu- ja wc-tiloineen, oleskelutiloineen ja terasseineen, ei ole omaa kuntosalia. Solvalla Areenan päärakennuksen kuntosali ja muut urheiluopiston liikuntapalvelut ovat erillisiä.","hotTub":"Solvallan Pitkäjärven rannalla sijaitsevan rantasaunarakennuksen kahden nimetyn saunan, pesu-, wc- ja oleskelutilojen, oman terassin ja laiturin yhteydessä ei ole erillistä lämmintä poreallasta. Järviuinti ja urheiluopiston muut allas- ja liikuntatilat ovat eri palveluja."}},
    ]},
  {"section":"fi-harjanvatsan-talviuintipaikka-salo","name":"Härjänvatsan talviuintipaikka","code":"734","address":"Silvantie 2, 25390 Kiikala","website":"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","environment":"mixed",entries:[
      // Current owner winter listing updated 15.12.2026: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/
      // 2027-01-01T15:38:23.347Z 4aa0ce57810474a09004ac0ba2fc3ac0e52780a770267558da608804c109c459; separate complete municipal gyms
      // https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/kuntosalit/ 2027-01-01T15:38:23.572Z
      // 3e89cb3ca2e61999d79699e6c7ae86c4f813e4d2d50f433de9b1f81fbee31d04. Exact city 2025 site inventory
      // https://tiedotteet.salo.fi/wp-content/uploads/sites/4/2025/03/Kesaopas-2025-pdf.pdf#page=5 2027-01-01T15:39:31.660Z PDF SHA256
      // 38219d4a8c19b1baa3fad754a8d4976e6af977d811164899543e564c42a28ffe; 13.4.2026 exact winter rental scopes sauna/changing
      // https://tiedotteet.salo.fi/talviuintipaikkojen-vuorojen-haku-3/ 2027-01-01T15:38:28.329Z 9ddfb29dedbd91fb74feeb00b033851f1dc5b944096366aea2b74708335021a1.
      {"url":"https://kohteet.visitsalo.fi/harjanvatsan-uimaranta/","sectionId":"fi-harjanvatsan-talviuintipaikka-salo","checkedAt":"2027-01-01T15:38:23.644Z","digest":"39837242174153a19db9936df5559301435f98b5b013315ba1dcbd9c409e3169","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Salon kaupungin nykyisen talviuintipalvelun ja kohteen tilakuvauksen mukaan Härjänvatsan yhteinen sauna ja erilliset puku- ja pesutilat muodostavat kohteen saunapalvelun. Itsenäistä yleistä sisäkuntosalia ei ole tämän kohteen talviuintipalvelussa. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa."}},
    ]},
  {"section":"fi-marynummen-talviuintipaikka-salo","name":"Märynummen talviuintipaikka","code":"734","address":"Hirvitie 92, 25250 Märynummi","website":"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","environment":"mixed",entries:[
      // Current owner winter listing updated 15.12.2026: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/
      // 2027-01-01T15:38:23.347Z 4aa0ce57810474a09004ac0ba2fc3ac0e52780a770267558da608804c109c459; separate complete municipal gyms
      // https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/kuntosalit/ 2027-01-01T15:38:23.572Z
      // 3e89cb3ca2e61999d79699e6c7ae86c4f813e4d2d50f433de9b1f81fbee31d04. Exact city 2025 site inventory
      // https://tiedotteet.salo.fi/wp-content/uploads/sites/4/2025/03/Kesaopas-2025-pdf.pdf#page=5 2027-01-01T15:39:31.660Z PDF SHA256
      // 38219d4a8c19b1baa3fad754a8d4976e6af977d811164899543e564c42a28ffe; 13.4.2026 exact winter rental scopes sauna/changing
      // https://tiedotteet.salo.fi/talviuintipaikkojen-vuorojen-haku-3/ 2027-01-01T15:38:28.329Z 9ddfb29dedbd91fb74feeb00b033851f1dc5b944096366aea2b74708335021a1.
      {"url":"https://kohteet.visitsalo.fi/marynummen-uimaranta/","sectionId":"fi-marynummen-talviuintipaikka-salo","checkedAt":"2027-01-01T15:38:25.363Z","digest":"bee49d9d4148e093f5cbd854568a08d3150ebad6f6af9bd7809d317fcd54be2e","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Salon kaupungin nykyisen talviuintipalvelun ja kohteen tilakuvauksen mukaan Märynummen erilliset pukuhuoneet ja yhteiset sauna- ja pesutilat muodostavat kohteen saunapalvelun. Itsenäistä yleistä sisäkuntosalia ei ole tämän kohteen talviuintipalvelussa. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa. Rannan läheisyydessä on ulkokuntoilutelineitä; tieto ei koske ulkokuntoilua."}},
      // Current city exact front bathing pond identity and winter service above; current winter operator same public summer/winter pool https://www.marynummi.fi/ulkoliikuntapuisto/ SHA534853984d1a0a17c1cc5ae4aa44d4017865f8be26c3d4a1479b0a89b5a0a5b2 at 2027-01-02T01:09:07.682Z. The same operator 2022 formal initiative https://www.kuntalaisaloite.fi/fi/aloite/27949 SHA7b66b40e17175f0e4f6aaa549ee5ac5d7efce6812abd66d6e221a4ad4eddef36 at 01:09:09.186Z explicitly separates front Hirvitie92 sole sauna+dock vs rear pond. Actual winter2026 photo viewed publicly at https://www.huts.fi/suomi/varsinais-suomi/salo/talviuinti/marynummen-talviuintipaikka (attributed Märynummen kyläyhdistys, low simple stair pier). No native Huts verification: native request returned403; photo viewed independently in public web, no raw capture. No rear pond transfer, no safety/depth inference.
      {"url":"https://kohteet.visitsalo.fi/marynummen-uimaranta/","sectionId":"fi-marynummen-talviuintipaikka-salo","checkedAt":"2027-01-02T01:09:06.219Z","digest":"3f7f0329b4ed7591e593831c26a9613eef9743c77c3d470064384a8e301b0329","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Märynummen talviuintipaikan Hirvitie 92:n etulammen uimalassa on yksi uimiseen tarkoitettu matala, uimaportain varustettu laituri, ei erillistä kiinteää uimahyppytornia. Tämä ei koske takalampea eikä anna hyppylupaa."}},
    ]},
  {"section":"fi-naarjarven-talviuintipaikka-salo","name":"Naarjärven talviuintipaikka","code":"734","address":"Uimarannantie 245, 25540 Knaapila","website":"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","environment":"mixed",entries:[
      // Current owner winter listing updated 15.12.2026: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/
      // 2027-01-01T15:38:23.347Z 4aa0ce57810474a09004ac0ba2fc3ac0e52780a770267558da608804c109c459; separate complete municipal gyms
      // https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/kuntosalit/ 2027-01-01T15:38:23.572Z
      // 3e89cb3ca2e61999d79699e6c7ae86c4f813e4d2d50f433de9b1f81fbee31d04. Exact city 2025 site inventory
      // https://tiedotteet.salo.fi/wp-content/uploads/sites/4/2025/03/Kesaopas-2025-pdf.pdf#page=5 2027-01-01T15:39:31.660Z PDF SHA256
      // 38219d4a8c19b1baa3fad754a8d4976e6af977d811164899543e564c42a28ffe; 13.4.2026 exact winter rental scopes sauna/changing
      // https://tiedotteet.salo.fi/talviuintipaikkojen-vuorojen-haku-3/ 2027-01-01T15:38:28.329Z 9ddfb29dedbd91fb74feeb00b033851f1dc5b944096366aea2b74708335021a1.
      {"url":"https://kohteet.visitsalo.fi/naarjarven-uimaranta/","sectionId":"fi-naarjarven-talviuintipaikka-salo","checkedAt":"2027-01-01T15:38:25.397Z","digest":"4a08ff20ebbc27a03d0a60f49254fb41e9f468506475f59649cd41366db0b33e","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Salon kaupungin nykyisen talviuintipalvelun ja kohteen tilakuvauksen mukaan Naarjärven yhteinen sauna, erilliset puku- ja pesutilat ja grillikatos muodostavat kohteen saunapalvelun. Itsenäistä yleistä sisäkuntosalia ei ole tämän kohteen talviuintipalvelussa. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa."}},
    ]},
  {"section":"fi-niksaaren-talviuintipaikka-salo","name":"Niksaaren talviuintipaikka","code":"734","address":"Niksaarentie 340, 25640 Förby","website":"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","environment":"mixed",entries:[
      // Current owner winter listing updated 15.12.2026: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/
      // 2027-01-01T15:38:23.347Z 4aa0ce57810474a09004ac0ba2fc3ac0e52780a770267558da608804c109c459; separate complete municipal gyms
      // https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/kuntosalit/ 2027-01-01T15:38:23.572Z
      // 3e89cb3ca2e61999d79699e6c7ae86c4f813e4d2d50f433de9b1f81fbee31d04. Exact city 2025 site inventory
      // https://tiedotteet.salo.fi/wp-content/uploads/sites/4/2025/03/Kesaopas-2025-pdf.pdf#page=5 2027-01-01T15:39:31.660Z PDF SHA256
      // 38219d4a8c19b1baa3fad754a8d4976e6af977d811164899543e564c42a28ffe; 13.4.2026 exact winter rental scopes sauna/changing
      // https://tiedotteet.salo.fi/talviuintipaikkojen-vuorojen-haku-3/ 2027-01-01T15:38:28.329Z 9ddfb29dedbd91fb74feeb00b033851f1dc5b944096366aea2b74708335021a1.
      // Spring2027 city brochure p106 explicitly Niksaarentie340 exact public sauna
      // https://salo.fi/wp-content/uploads/2026/12/Salo_vapaalla_kevat_2027-PDF-versio.pdf#page=106 2027-01-01T15:40:08.309Z SHA256
      // 95d500a215ab40144d8c696dcde9752b4823b3a97c87511136c49361f60d2f27.
      {"url":"https://tiiranta.fi/sauna/","sectionId":"fi-niksaaren-talviuintipaikka-salo","checkedAt":"2027-01-01T15:38:26.641Z","digest":"91f4c938f227244babd4d7a9f55f2a853debff4d84c98ab9e3960d08ba46173f","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Salon kaupungin nykyisen talviuintipalvelun ja kohteen tilakuvauksen mukaan Niksaaren pieni hirsisauna sekä suihku- ja pukutilat muodostavat kohteen saunapalvelun. Itsenäistä yleistä sisäkuntosalia ei ole tämän kohteen talviuintipalvelussa. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa."}},
      // Exact current city whole small sauna and own current 2026 photographed rocky stairs pier, with winter ordinary sauna scope above, not public beach. Current local booking counterpart https://tiiranta.fi/sauna/ SHA22326ed5546c9847bc00610aa1b33e16374c8201663a173d1291e770d7c04b89 at 2027-01-02T01:04:35.672Z, independent firsthand same compact dock from both sides https://www.kotisaaressa.fi/sarkisalon-luontokohteet-visit-sarkisalo/ SHAd83e65c3a37dde17db545b6ca1e60ba1a899c2021e992ec1821aa95569fe58ac at 01:04:39.799Z. The independent account explicitly separately identifies Forby beach tower; its older public beach claim does not determine current access. No broader scope or event inference.
      {"url":"https://kohteet.visitsalo.fi/niksaaren-sauna/","sectionId":"fi-niksaaren-talviuintipaikka-salo","checkedAt":"2027-01-02T01:04:32.114Z","digest":"7df38e70826b7db34b8003ad030aa16a92a3e08dfbb88ef5d9e98696d1879b09","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Niksaaren tavallisen talviuintisaunan omalla kalliorannalla on uimaportain varustettu laituri, ei erillistä kiinteää uimahyppytornia. Tämä ei koske erillistä Förbyn uimapaikkaa tai muita saaren laitureita eikä anna hyppylupaa. Saunan rannan yleistä käyttöoikeutta ei tässä vahvisteta."}},
    ]},
  {"section":"fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo","name":"Varvojärven uimarannan sauna- ja kokoustila","code":"734","address":"Varvontie 478, Pertteli","website":"https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/","environment":"indoor",entries:[
      // Current owner winter listing updated 15.12.2026: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/
      // 2027-01-01T15:38:23.347Z 4aa0ce57810474a09004ac0ba2fc3ac0e52780a770267558da608804c109c459; separate complete municipal gyms
      // https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/kuntosalit/ 2027-01-01T15:38:23.572Z
      // 3e89cb3ca2e61999d79699e6c7ae86c4f813e4d2d50f433de9b1f81fbee31d04. Exact city 2025 site inventory
      // https://tiedotteet.salo.fi/wp-content/uploads/sites/4/2025/03/Kesaopas-2025-pdf.pdf#page=5 2027-01-01T15:39:31.660Z PDF SHA256
      // 38219d4a8c19b1baa3fad754a8d4976e6af977d811164899543e564c42a28ffe; 13.4.2026 exact winter rental scopes sauna/changing
      // https://tiedotteet.salo.fi/talviuintipaikkojen-vuorojen-haku-3/ 2027-01-01T15:38:28.329Z 9ddfb29dedbd91fb74feeb00b033851f1dc5b944096366aea2b74708335021a1.
      {"url":"https://salo.fi/avantoralli/","sectionId":"fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo","checkedAt":"2027-01-01T15:39:35.028Z","digest":"7325cf4395dfb098d1ecd0f62c49309e2ec0f9438d47c289756f4fe50de27753","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Salon kaupungin nykyisen talviuintipalvelun ja kohteen tilakuvauksen mukaan Iisakin Pirtin erilliset suihkut ja pukuhuoneet, yhteinen sauna ja iso evästupa muodostavat kohteen saunapalvelun. Itsenäistä yleistä sisäkuntosalia ei ole tämän kohteen talviuintipalvelussa. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa. Evästupa ja erilliset tilavaraukset säilyvät erillisinä palveluina."}},
      // Current city exact 30m named whole bathing shore sole pier + child slide, winter use exact Varvontie478 and organizer above; actual city dock photograph linked by current page shows low stair-only pier, 2022 independent firsthand site inventory and opposite view entire small bathing shore https://www.hagerlund.net/fi/salon-uimarannat/varvojarven-uimaranta SHA104821bf7843cff0c2be63c8bc18ca68b8df2ee6c492e4e2c407ab72e8f9cc61 at 2027-01-02T01:09:13.650Z. Same whole shore public municipal 2025 guide above; no safety, summer-slide winter use, or other property claim.
      {"url":"https://kohteet.visitsalo.fi/varvojarven-uimaranta/","sectionId":"fi-varvojarven-uimarannan-sauna-ja-kokoustila-salo","checkedAt":"2027-01-02T01:09:12.117Z","digest":"35d1fa0357cf39799318e969fa6055ad8a8ee240092ebe8ef3079e25f75348b5","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Iisakinpirtin Varvojärven talviuintisaunan yhteydessä samalla 30 metrin uimarannalla on uimaportain varustettu laituri, ei erillistä kiinteää uimahyppytornia. Rannalla on kaupungin kesävarustukseen kuuluva pieni lasten vesiliukumäki; sen talvikäyttöä tai hyppylupaa ei vahvisteta."}},
    ]},
  {"section":"fi-kiperin-talviuintipaikka-eura","name":"Kiperin talviuintipaikka","code":"050","address":"Kiperintie 83, Eura","website":"https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","environment":"mixed",entries:[
      // Existing built environment 9.10.2024 zoning report §§3.3/3.5, pages13–14
      // https://www.eura.fi/wp-content/uploads/2024/10/eura-kiperi-kaavaselostus-019-ehdotus.pdf#page=13 2027-01-01T15:39:33.361Z SHA256
      // 27799bf557df52d9684ac1cda5de27700085ae53e13efcbb60034e322ad2277a. Current exact city
      // https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/ 2027-01-01T15:38:28.355Z
      // fa0100232c2a8d650d527efd22c044ea6c8fe405d9f63eafed71aa47376143cc; complete separate city and private gyms
      // https://www.eura.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntapaikat-ja-tilat/koulujen-liikuntasalit/ 2027-01-01T15:38:30.548Z
      // 8acb4a7cc9b50a6064056b2c18e68240886133de5eff56cc44d9afc4d605b000.
      {"url":"https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem","sectionId":"fi-kiperin-talviuintipaikka-eura","checkedAt":"2027-01-01T15:38:30.667Z","digest":"c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Euran kunnan Kiperin nykyisen rakennuskannan ja palvelujen selvityksen sekä 14.10.2026 teknisen lautakunnan pöytäkirjan mukaan alueella on yleinen sauna, pesu- ja pukutilat sekä luonnonvesiuinti, mutta ei itsenäistä yleistä sisäkuntosalia. Kunnan kuntosalit ovat erillisissä osoitteissa; tieto ei koske frisbeegolfia tai muuta ulkoliikuntaa.","hotTub":"Kiperin nykyisen rakennuskannan ja palvelujen selvityksessä on luonnonvesiuinti, yleinen sauna ja pesutilat, ei erillistä lämmintä poreallasta. Tekninen lautakunta vahvisti 14.10.2026, ettei Kiperissä ollut merkittäviä muutoksia vuonna 2026. Tieto koskee vain tätä yleistä talviuintikohdetta."}},
      // National rural fund 17.2.2025 completed exact winter infrastructure with operator firsthand: pier atop breakwater, power, lighting, mat and pump. 14.10.2026 technical board same operator and no major 2026 hall/site works (native above exact digest c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241); current municipal site above. Independent firsthand winter 2026 https://hoods.fi/fi/blog/turun-seutu-avannot/ SHAecde93dfbab9f5af074d1985c6710f5a5fab622a14145c3ea3fa7fb56bd06285 at 2027-01-02T01:16:39.593Z, exact photo actual whole dock and stair access https://hoods.fi/wp-content/uploads/2026/02/eura_kiperi_avanto_knowyourhoods_800px-3.jpg viewed. No general shore, summer, price, safety or operation claim.
      {"url":"https://maaseutu.fi/tarina/eupapapat-toivat-avantouinnin-euraan-kunnan-ja-leader-tuen-avulla/","sectionId":"fi-kiperin-talviuintipaikka-eura","checkedAt":"2027-01-02T01:16:38.108Z","digest":"43e766ece2dab4783789f2c317fc334807a9cbc6a01e95555a9d7a6048861c00","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Kiperin tavallisen talviuintipaikan avanto on aallonmurtajan päälle rakennetun valaistun kulkulaiturin ja uimaportaiden yhteydessä, ilman erillistä kiinteää uimahyppytornia. Tämä tieto koskee vain Kiperin omaa talviuintipaikkaa, ei muita kesäuimarantoja tai saman järven laitureita, eikä anna hyppylupaa."}},
    ]},
  {"section":"fi-hietasaaren-sauna-taipalsaari","name":"Hietasaaren sauna","code":"831","address":"Hietasaari, Taipalsaari","website":"https://ekvas.fi/saunat/","environment":"indoor",entries:[
      // Government completed exact project https://maaseutuverkosto.fi/projects/hietasaaren-retkisataman-uudistus/ 2027-01-01T15:40:11.848Z
      // 13d9b7e3111d5e07e1e62f7daa287deca6d2b35796ff404efa2477e348abadee; public 1.5ha site current complete renovation. Current exact owner room inventory
      // https://ekvas.fi/saunat/ 2027-01-01T15:40:08.872Z 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef.
      {"url":"https://ekvas.fi/hietasaaren-retkisataman-uudistus/","sectionId":"fi-hietasaaren-sauna-taipalsaari","checkedAt":"2027-01-01T15:40:08.738Z","digest":"17c4ce9f99aa24129f167f6f31266c04acf5ad17717d16792b56f8ef59247603","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Etelä-Karjalan virkistysaluesäätiön kohdekuvauksissa on kuvattu Hietasaaren 2025 uudistetun retkisataman sauna, ulkopesupaikka ja luonnonvesilaituri. Tässä rajatussa retkisaunakohteessa ei ole itsenäistä yleistä sisäkuntosalia. Tieto ei koske muiden toimijoiden palveluja tai ulkoliikuntaa.","hotTub":"Virkistysaluesäätiön kohdekuvauksessa on kuvattu Hietasaaren 2025 uudistetun retkisataman sauna, ulkopesupaikka ja luonnonvesilaituri. Kohteen nykyiseen saunapalveluun ei kuulu erillistä lämmintä poreallasta; kyse on luonnonvesikohteesta. Tieto ei koske muita kohteita eikä tulevia muutoksia."}},
      // Current exact self-service operator plus independently completed state 2025 total island sauna/wash/dock/bench/grill shelter and WC inventory, current owner
      // same actual site. https://maaseutuverkosto.fi/projects/hietasaaren-retkisataman-uudistus/ SHA 13d9b7e3111d5e07e1e62f7daa287deca6d2b35796ff404efa2477e348abadee;
      // https://ekvas.fi/hietasaaren-retkisataman-uudistus/ SHA 17c4ce9f99aa24129f167f6f31266c04acf5ad17717d16792b56f8ef59247603
      {"url":"https://ekvas.fi/saunat/","sectionId":"fi-hietasaaren-sauna-taipalsaari","checkedAt":"2027-01-01T18:35:00.000Z","digest":"63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","scoped114Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Hietasaaren omatoimisessa retkisaaressa saunojat lämmittävät saunan itse. Julkisen saunan ja sen omien ranta- ja retkeilyrakenteiden yhteydessä ei ole kahvilaa; grillikatos, tulipaikka ja muut retkeilyrakenteet ovat erillisiä."}},
      // Completed exact 2025 state project sauna dock with purpose-built resting benches, current same owner exact physical public sauna and completed owner firsthand
      // report. https://ekvas.fi/saunat/ SHA 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef; https://ekvas.fi/hietasaaren-retkisataman-uudistus/ SHA
      // 17c4ce9f99aa24129f167f6f31266c04acf5ad17717d16792b56f8ef59247603
      {"url":"https://maaseutuverkosto.fi/projects/hietasaaren-retkisataman-uudistus/","sectionId":"fi-hietasaaren-sauna-taipalsaari","checkedAt":"2027-01-01T18:35:00.000Z","digest":"13d9b7e3111d5e07e1e62f7daa287deca6d2b35796ff404efa2477e348abadee","scoped114Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Hietasaaren retkisaunan omalla kunnostetulla saunalaiturilla on tarkoitukseen rakennetut ulkona olevat levähdyspenkit. Tieto koskee ulkolepopaikkaa, ei sisäoleskelutilaa eikä takaa käyttöolosuhteita."}},
    ]},
  {"section":"fi-haapasaaren-sauna-imatra","name":"Haapasaaren sauna","code":"153","address":"Haapasaari, Imatra","website":"https://ekvas.fi/saunat/","environment":"indoor","reservationOnly":true,entries:[
      // Current govt exact ongoing rehab existing roof/access WC https://maaseutuverkosto.fi/projects/haapasaari-kuntoon-kaikille/ 2027-01-01T15:40:11.956Z
      // 7d6b58ee61b2210ee2f119a5e842540adae5e3e1874eb7121a7dba11572356b5. Current exact owner room inventory https://ekvas.fi/saunat/ 2027-01-01T15:40:08.872Z
      // 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef.
      {"url":"https://ekvas.fi/2025/05/30/haapasaaresta-yhteinen-retkikohde/","sectionId":"fi-haapasaaren-sauna-imatra","checkedAt":"2027-01-01T15:40:11.479Z","digest":"cc2117492fb02c783c7c750901e6912b61ab0800359818c5d282e833c776c9c1","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Etelä-Karjalan virkistysaluesäätiön kohdekuvauksissa on kuvattu Haapasaaren nykyinen puusauna, kaksi pukutilaa, vilvoitteluterassi ja takkatupa; erilliset keittiörakennus ja aittamökit. Tässä rajatussa retkisaunakohteessa ei ole itsenäistä yleistä sisäkuntosalia. Tieto ei koske muiden toimijoiden palveluja tai ulkoliikuntaa.","hotTub":"Virkistysaluesäätiön kohdekuvauksessa on kuvattu Haapasaaren nykyinen puusauna, kaksi pukutilaa, vilvoitteluterassi ja takkatupa; erilliset keittiörakennus ja aittamökit. Kohteen nykyiseen saunapalveluun ei kuulu erillistä lämmintä poreallasta; kyse on luonnonvesikohteesta. Tieto ei koske muita kohteita eikä tulevia muutoksia."}},
      // Current govt exact ongoing rehab existing roof/access WC https://maaseutuverkosto.fi/projects/haapasaari-kuntoon-kaikille/ 2027-01-01T15:40:11.956Z
      // 7d6b58ee61b2210ee2f119a5e842540adae5e3e1874eb7121a7dba11572356b5. Current exact owner room inventory https://ekvas.fi/saunat/ 2027-01-01T15:40:08.872Z
      // 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef. Exact current separate remote foundation property and distinct public self-catering/room scope
      // confirmed. https://veneilysaimaa.com/satama/haapasaari/ SHA 91a6708d7fee13cc7c887d12bbf79a267a015a8b4896e12c3959cfaa8ff7fc2a
      {"url":"https://ekvas.fi/2025/05/30/haapasaaresta-yhteinen-retkikohde/","sectionId":"fi-haapasaaren-sauna-imatra","checkedAt":"2027-01-01T19:09:00.000Z","digest":"cc2117492fb02c783c7c750901e6912b61ab0800359818c5d282e833c776c9c1","scoped116Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nykyisen erikseen varattavan omatoimisen rantasaunan yhteydessä ei ole omaa kahvilaa. Erillinen vuokrattava keittiö- ja ruokailurakennus sekä yleinen grillikota eivät kuulu saunarakennuksen palveluun."}},
    ]},
  {"section":"fi-loylykontti-espoo","name":"Löylykontti Kivenlahti","code":"049","address":"Merivalkama 11, Espoo","website":"https://www.loylykontti.fi/fi/saunas/espoo/kivenlahti","environment":"indoor","reservationOnly":true,entries:[
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://www.espoo.fi/fi/toimipisteet/loylykontti-kivenlahti 2027-01-01T15:41:35.630Z 76d266e3775b563090a005b0068015351a0cad8bf048699ebed155d841518409. Current
      // exact owner corroboration https://www.loylykontti.fi/fi/saunas/espoo/kivenlahti 2027-01-01T15:41:44.337Z
      // ac36fcabfeb0f9091ec503724528e3ffdd516e3635030fe09162cf22b9b1484e; use stable documentary source for periodic fingerprint, no dynamic booking snapshot or
      // duplicate closure article renewal.
      {"url":"https://www.espoo.fi/fi/toimipisteet/loylykontti-kivenlahti","sectionId":"fi-loylykontti-espoo","checkedAt":"2027-01-01T15:41:35.630Z","digest":"76d266e3775b563090a005b0068015351a0cad8bf048699ebed155d841518409","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kohteen nykyisen Löylykontin palvelu- ja tilakuvauksen mukaan saunakäynnin käytössä ovat saunakontti, rannan erilliset pukutilat, WC ja luonnonvesiuinti. Itsenäistä sisäkuntosalia ei ole tämän Löylykontin saunapalvelussa. Tieto ei koske muita lähellä olevia liikuntapaikkoja."}},
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://www.espoo.fi/fi/toimipisteet/loylykontti-kivenlahti 2027-01-01T15:41:35.630Z 76d266e3775b563090a005b0068015351a0cad8bf048699ebed155d841518409. Current
      // exact owner corroboration https://www.loylykontti.fi/fi/saunas/espoo/kivenlahti 2027-01-01T15:41:44.337Z
      // ac36fcabfeb0f9091ec503724528e3ffdd516e3635030fe09162cf22b9b1484e; use stable documentary source for periodic fingerprint, no dynamic booking snapshot or
      // duplicate closure article renewal. Current owner FAQ https://www.loylykontti.fi/fi/faq digest edac9ad9624c412953e1dd2d0aa5f96de043fc61506683e96f3c341a3198c623
      // confirms bring own full bottle and remote access. Independent municipal beach separate summer kiosk/terrace
      // https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/kivenlahden-uimaranta
      // 0c1e28bd23908dbd7f90898f50d0ec427b487b7f7c0107843707ad14cf575f67.
      {"url":"https://www.espoo.fi/fi/toimipisteet/loylykontti-kivenlahti","sectionId":"fi-loylykontti-espoo","checkedAt":"2027-01-01T15:41:35.630Z","digest":"76d266e3775b563090a005b0068015351a0cad8bf048699ebed155d841518409","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän Löylykontin omatoimisessa, ennakkoon varattavassa saunakonttipalvelussa ei ole yleistä kahvilaa. Ota oma juomapullo mukaan. Kivenlahden uimarannan kioski ja kesäterassi ovat erillisiä rannan palveluja. Tieto ei koske muita toimijoita tai myyntiautomaatteja."}},
    ]},
  {"section":"fi-loylykontti-laaksolahti","name":"Löylykontti Laaksolahti","code":"049","address":"Lähdepurontie 1, 02720 Espoo","website":"https://www.loylykontti.fi/fi/saunas/espoo/laaksolahti","environment":"indoor","reservationOnly":true,entries:[
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://www.espoo.fi/fi/toimipisteet/loylykontti-laaksolahti 2027-01-01T15:41:37.728Z 89a70c022521d924bcea514ec7e4054cef30b96f8a2babc3cf9036aec38988f5.
      // Municipal exact separate neighbouring sports-park gym https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/laaksolahden-uimaranta
      // 2027-01-01T15:41:37.824Z 446ae135d26436e2bfbf14bdcfc16702319801319ca80231c6f953fe4c66e154. Current exact owner corroboration
      // https://www.loylykontti.fi/fi/saunas/espoo/laaksolahti 2027-01-01T15:41:44.525Z 5b40c5d25b56620cf1c8bc9fc258c68240efbc08673db29d050eb737b2a5373f; use stable
      // documentary source for periodic fingerprint, no dynamic booking snapshot or duplicate closure article renewal.
      {"url":"https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/laaksolahden-uimaranta","sectionId":"fi-loylykontti-laaksolahti","checkedAt":"2027-01-01T15:41:37.824Z","digest":"446ae135d26436e2bfbf14bdcfc16702319801319ca80231c6f953fe4c66e154","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kohteen nykyisen Löylykontin palvelu- ja tilakuvauksen mukaan saunakäynnin käytössä ovat saunakontti, suihku, pukutilat, WC ja järviuinti. Itsenäistä sisäkuntosalia ei ole tämän Löylykontin saunapalvelussa. Tieto ei koske muita lähellä olevia liikuntapaikkoja. Kaupungin erillinen Laaksolahden urheilupuiston kuntosali sijaitsee läheisyydessä; tarkista sen ehdot erikseen."}},
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://www.espoo.fi/fi/toimipisteet/loylykontti-laaksolahti 2027-01-01T15:41:37.728Z 89a70c022521d924bcea514ec7e4054cef30b96f8a2babc3cf9036aec38988f5.
      // Municipal exact separate neighbouring sports-park gym https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/laaksolahden-uimaranta
      // 2027-01-01T15:41:37.824Z 446ae135d26436e2bfbf14bdcfc16702319801319ca80231c6f953fe4c66e154. Current exact owner corroboration
      // https://www.loylykontti.fi/fi/saunas/espoo/laaksolahti 2027-01-01T15:41:44.525Z 5b40c5d25b56620cf1c8bc9fc258c68240efbc08673db29d050eb737b2a5373f; use stable
      // documentary source for periodic fingerprint, no dynamic booking snapshot or duplicate closure article renewal. Current owner FAQ
      // https://www.loylykontti.fi/fi/faq digest edac9ad9624c412953e1dd2d0aa5f96de043fc61506683e96f3c341a3198c623 confirms bring own full bottle and remote access.
      // Current separate public sports park/dressing building; explicit self-service container scope.
      {"url":"https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/uimarannat/laaksolahden-uimaranta","sectionId":"fi-loylykontti-laaksolahti","checkedAt":"2027-01-01T15:41:37.824Z","digest":"446ae135d26436e2bfbf14bdcfc16702319801319ca80231c6f953fe4c66e154","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän Löylykontin omatoimisessa, ennakkoon varattavassa saunakonttipalvelussa ei ole yleistä kahvilaa. Ota oma juomapullo mukaan. Muut Laaksolahden urheilupuiston palvelut ovat erillisiä. Tieto ei koske muita toimijoita tai myyntiautomaatteja."}},
    ]},
  {"section":"fi-loylykontti-matinkyla-espoo","name":"Löylykontti Matinkylä","code":"049","address":"Nokkalanpolku 3, Espoo","website":"https://www.loylykontti.fi/fi/saunas/espoo/matinkyla","environment":"indoor","reservationOnly":true,entries:[
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact https://www.espoo.fi/en/units/loylykontti-matinkyla
      // 2027-01-01T15:41:35.908Z be170457272b4e7e7611c10d0e414011101f943c84bc85e56fabf23143b4eb6e. Current exact owner corroboration
      // https://www.loylykontti.fi/fi/saunas/espoo/matinkyla 2027-01-01T15:41:46.680Z 4cb903a57f35a35e2df089ccf0ad0c835a78f5bf981e8286847ddd608003737e; use stable
      // documentary source for periodic fingerprint, no dynamic booking snapshot or duplicate closure article renewal.
      {"url":"https://www.espoo.fi/en/units/loylykontti-matinkyla","sectionId":"fi-loylykontti-matinkyla-espoo","checkedAt":"2027-01-01T15:41:35.908Z","digest":"be170457272b4e7e7611c10d0e414011101f943c84bc85e56fabf23143b4eb6e","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kohteen nykyisen Löylykontin palvelu- ja tilakuvauksen mukaan saunakäynnin käytössä ovat saunakontti, kaupungin erilliset rantapukutilat, WC ja luonnonvesiuinti. Itsenäistä sisäkuntosalia ei ole tämän Löylykontin saunapalvelussa. Tieto ei koske muita lähellä olevia liikuntapaikkoja."}},
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact https://www.espoo.fi/en/units/loylykontti-matinkyla
      // 2027-01-01T15:41:35.908Z be170457272b4e7e7611c10d0e414011101f943c84bc85e56fabf23143b4eb6e. Current exact owner corroboration
      // https://www.loylykontti.fi/fi/saunas/espoo/matinkyla 2027-01-01T15:41:46.680Z 4cb903a57f35a35e2df089ccf0ad0c835a78f5bf981e8286847ddd608003737e; use stable
      // documentary source for periodic fingerprint, no dynamic booking snapshot or duplicate closure article renewal. Current owner FAQ
      // https://www.loylykontti.fi/fi/faq digest edac9ad9624c412953e1dd2d0aa5f96de043fc61506683e96f3c341a3198c623 confirms bring own full bottle and remote access.
      // Independent municipal regulated private beach café/kiosk outside container
      // https://admin.espoo.fi/sites/default/files/2024-05/Matinkyl%C3%A4n%20uimavesiprofiilit%202024.pdf
      // 889df7070f42525617674c8f9f046c4cae2c1fe1d35ed72d76c86e12ee7d83a7.
      {"url":"https://www.espoo.fi/en/units/loylykontti-matinkyla","sectionId":"fi-loylykontti-matinkyla-espoo","checkedAt":"2027-01-01T15:41:35.908Z","digest":"be170457272b4e7e7611c10d0e414011101f943c84bc85e56fabf23143b4eb6e","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän Löylykontin omatoimisessa, ennakkoon varattavassa saunakonttipalvelussa ei ole yleistä kahvilaa. Ota oma juomapullo mukaan. Matinkylän uimarannan yksityinen kahvila ja kioski ovat erillisiä rannan palveluja. Tieto ei koske muita toimijoita tai myyntiautomaatteja."}},
    ]},
  {"section":"fi-loylykontti-sornainen-helsinki","name":"Löylykontti Sörnäinen","code":"091","address":"Sörnäisten Rantapromenadi 2, 00530 Helsinki","website":"https://www.loylykontti.fi/fi/saunas/helsinki/sornainen","environment":"indoor","reservationOnly":true,entries:[
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://paatokset.hel.fi/fi/asia/hel-2024-009870?paatos=abb2be6f-2a09-4e88-84e0-f321cdf603dd 2027-01-01T15:41:38.543Z
      // 32303781a94666e64661cb3f9dfd51d31698f39436b83a150c57c1cf25cf2fcf. Current exact owner corroboration https://www.loylykontti.fi/fi/saunas/helsinki/sornainen
      // 2027-01-01T15:41:46.710Z a8326707cf94eb1264093bf1f04094d4bb2b5fb4fe39ad576de231fae2e47905; use stable documentary source for periodic fingerprint, no dynamic
      // booking snapshot or duplicate closure article renewal.
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2024-009870?paatos=abb2be6f-2a09-4e88-84e0-f321cdf603dd","sectionId":"fi-loylykontti-sornainen-helsinki","checkedAt":"2027-01-01T15:41:38.543Z","digest":"32303781a94666e64661cb3f9dfd51d31698f39436b83a150c57c1cf25cf2fcf","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kohteen nykyisen Löylykontin palvelu- ja tilakuvauksen mukaan saunakäynnin käytössä ovat kaksi konttisaunaa Meri ja Suvi, pesu-, puku- ja WC-tilat sekä meressä uiminen. Itsenäistä sisäkuntosalia ei ole tämän Löylykontin saunapalvelussa. Tieto ei koske muita lähellä olevia liikuntapaikkoja. Vieressä toimivat erilliset Rautarannan kuntosali- ja padelpalvelut, joiden ehdot tarkistettava erikseen."}},
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://paatokset.hel.fi/fi/asia/hel-2024-009870?paatos=abb2be6f-2a09-4e88-84e0-f321cdf603dd 2027-01-01T15:41:38.543Z
      // 32303781a94666e64661cb3f9dfd51d31698f39436b83a150c57c1cf25cf2fcf. Current exact owner corroboration https://www.loylykontti.fi/fi/saunas/helsinki/sornainen
      // 2027-01-01T15:41:46.710Z a8326707cf94eb1264093bf1f04094d4bb2b5fb4fe39ad576de231fae2e47905; use stable documentary source for periodic fingerprint, no dynamic
      // booking snapshot or duplicate closure article renewal. Current owner FAQ https://www.loylykontti.fi/fi/faq digest
      // edac9ad9624c412953e1dd2d0aa5f96de043fc61506683e96f3c341a3198c623 confirms bring own full bottle and remote access. Independent firsthand current unchanged sauna
      // automated no staff https://www.vastaisku.fi/2026/01/tammikuun-2026-sauna-sorkan-loylykontissa/ 2754308804aad3995bbcb24169a7ac3f380ccf23329b813df98be59f005a6861;
      // separate restaurant named on current owner property article, no transfer.
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2024-009870?paatos=abb2be6f-2a09-4e88-84e0-f321cdf603dd","sectionId":"fi-loylykontti-sornainen-helsinki","checkedAt":"2027-01-01T15:41:38.543Z","digest":"32303781a94666e64661cb3f9dfd51d31698f39436b83a150c57c1cf25cf2fcf","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän Löylykontin omatoimisessa, ennakkoon varattavassa saunakonttipalvelussa ei ole yleistä kahvilaa. Ota oma juomapullo mukaan. Suvilahden erilliset ravintola- ja kulttuuripalvelut eivät kuulu saunakonttiin. Tieto ei koske muita toimijoita tai myyntiautomaatteja."}},
    ]},
  {"section":"fi-loylykontti-tahko-kuopio","name":"Löylykontti Tahko","code":"297","address":"Sääskiniementie 560, Kuopio","website":"https://www.loylykontti.fi/fi/saunas/kuopio/tahko","environment":"indoor","reservationOnly":true,entries:[
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact https://www.tahko.com/yritys/loylykontti-tahko/
      // 2027-01-01T15:41:40.776Z 976dfe9cf0c023530359c6ded5cb13569bf72eef787296840fdfff41739a3efc. Current exact owner corroboration
      // https://www.loylykontti.fi/fi/saunas/kuopio/tahko 2027-01-01T15:41:48.937Z 010229c6284e3c88cbadb2296b1b8cfc5b8e688da5fd64a3a6977b21d16bd8e2; use stable
      // documentary source for periodic fingerprint, no dynamic booking snapshot or duplicate closure article renewal.
      {"url":"https://www.tahko.com/yritys/loylykontti-tahko/","sectionId":"fi-loylykontti-tahko-kuopio","checkedAt":"2027-01-01T15:41:40.776Z","digest":"976dfe9cf0c023530359c6ded5cb13569bf72eef787296840fdfff41739a3efc","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kohteen nykyisen Löylykontin palvelu- ja tilakuvauksen mukaan saunakäynnin käytössä ovat saunakontti, suihkut, erilliset pukuhuoneet ja WC sekä Syvärin luonnonvesiuinti. Itsenäistä sisäkuntosalia ei ole tämän Löylykontin saunapalvelussa. Tieto ei koske muita lähellä olevia liikuntapaikkoja."}},
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact https://www.tahko.com/yritys/loylykontti-tahko/
      // 2027-01-01T15:41:40.776Z 976dfe9cf0c023530359c6ded5cb13569bf72eef787296840fdfff41739a3efc. Current exact owner corroboration
      // https://www.loylykontti.fi/fi/saunas/kuopio/tahko 2027-01-01T15:41:48.937Z 010229c6284e3c88cbadb2296b1b8cfc5b8e688da5fd64a3a6977b21d16bd8e2; use stable
      // documentary source for periodic fingerprint, no dynamic booking snapshot or duplicate closure article renewal. Current owner FAQ
      // https://www.loylykontti.fi/fi/faq digest edac9ad9624c412953e1dd2d0aa5f96de043fc61506683e96f3c341a3198c623 confirms bring own full bottle and remote access.
      // Independent current destination confirms complete self-service booked container and changing/shower/WC, separate resort services.
      {"url":"https://www.tahko.com/yritys/loylykontti-tahko/","sectionId":"fi-loylykontti-tahko-kuopio","checkedAt":"2027-01-01T15:41:40.776Z","digest":"976dfe9cf0c023530359c6ded5cb13569bf72eef787296840fdfff41739a3efc","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän Löylykontin omatoimisessa, ennakkoon varattavassa saunakonttipalvelussa ei ole yleistä kahvilaa. Ota oma juomapullo mukaan. Muut Tahkon matkailu- ja ravintolapalvelut ovat erillisiä. Tieto ei koske muita toimijoita tai myyntiautomaatteja."}},
    ]},
  {"section":"fi-loylykontti-tuira-oulu","name":"Löylykontti Tuira","code":"564","address":"Koskitie 58, Oulu","website":"https://www.loylykontti.fi/en/saunas/oulu/tuira","environment":"mixed","reservationOnly":true,entries:[
      // Independent Finnvera owner interview confirms containers built as saunas/dressing facilities
      // https://www.finnvera.fi/finnvera/uutishuone/artikkelit/finnveran-laina-vauhdittaa-konttisaunayrityksen-kasvua-uusia-saunoja-rakenteilla-ympari-suomen
      // 2027-01-01T15:41:35.814Z 66168106ae132df90536163e58a2ed9c201d3b7afa5dc2690cbd78e19372edbb. Independent exact
      // https://www.munoulu.fi/kulttuuri/tuiran-uimarannalle-yleinen-sauna-jo-talle-talviuintikaudelle-valiaikaista-apua-loylykontista/ 2027-01-01T15:41:41.330Z
      // bdb33b7ac662db01da4e9ee198ae576f9744d5c6da774c2296bb5f3727e27fa9. Current exact owner corroboration https://www.loylykontti.fi/fi/saunas/oulu/tuira
      // 2027-01-01T15:41:48.897Z 0ad79b95a85be4b0fefff0c99243f780807599746a9d808c522a71704536ee95; use stable documentary source for periodic fingerprint, no dynamic
      // booking snapshot or duplicate closure article renewal.
      {"url":"https://www.munoulu.fi/kulttuuri/tuiran-uimarannalle-yleinen-sauna-jo-talle-talviuintikaudelle-valiaikaista-apua-loylykontista/","sectionId":"fi-loylykontti-tuira-oulu","checkedAt":"2027-01-01T15:41:41.330Z","digest":"bdb33b7ac662db01da4e9ee198ae576f9744d5c6da774c2296bb5f3727e27fa9","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kohteen nykyisen Löylykontin palvelu- ja tilakuvauksen mukaan saunakäynnin käytössä ovat väliaikainen saunakontti ja viereisen Cafe Rantsun rakennuksen puku-, suihku- ja WC-tilat sekä Oulujoen luonnonvesiuinti. Itsenäistä sisäkuntosalia ei ole tämän Löylykontin saunapalvelussa. Tieto ei koske muita lähellä olevia liikuntapaikkoja. Tieto koskee nykyistä väliaikaista konttia, ei mahdollista uutta saunarakennusta."}},
    ]},
  {"section":"fi-lillonkarin-rantasauna-rauma","name":"Lillonkarin rantasauna","code":"684","address":"Lillonkarintie 57 A, 26910 Unaja","website":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","environment":"indoor",entries:[
      // Complete municipal gyms separately named https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/sisaliikuntatilat/kuntosalit/
      // 2027-01-01T15:43:18.220Z 6916a3adf6e967d6dac5b74c721053909f5c424c83bbb974c4ddd5ab6bb7ff34. Independent local operator association
      // https://www.unaja.fi/lillonkari/ 2027-01-01T15:43:18.866Z 080eac7d6ab99a8b1b7c7c3fbe4ff3abd961848e89a7365d6e13caa2bd232941; current city-authored PTV
      // https://www.suomi.fi/palvelut/palvelupiste/lillonkarin-rantasauna-rauman-kaupunki/e69ad912-e30d-4c07-9e1c-f332c5724308.
      {"url":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","sectionId":"fi-lillonkarin-rantasauna-rauma","checkedAt":"2027-01-01T15:43:18.109Z","digest":"d8d49e78c2a9e46b0eea3bf87372ff7b5c096608e5df98b782314ae9112f9c17","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Rauman kaupungin kohteen yksityiskohtaisen nykyisen tilaluettelon mukaan Lillonkarilla on puulämmitteinen sauna, kaksi pukuhuonetta, 25 m²:n takkahuone ja grillikatos. Tässä rantasaunassa ei ole itsenäistä yleistä sisäkuntosalia. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa.","hotTub":"Rauman kaupungin kohteen yksityiskohtaisen nykyisen tilaluettelon mukaan Lillonkarilla on puulämmitteinen sauna, kaksi pukuhuonetta, 25 m²:n takkahuone ja grillikatos. Tässä rantasaunakohteessa ei ole erillistä lämmintä poreallasta; kyse on luonnonvesikohteesta. Tieto ei koske muita tai yksityisiä palveluja."}},
    ]},
  {"section":"fi-noitajarven-rantasauna-rauma","name":"Noitajärven rantasauna","code":"684","address":"Noitajärventie 80, Vermuntila","website":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","environment":"indoor",entries:[
      // Complete municipal gyms separately named https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/sisaliikuntatilat/kuntosalit/
      // 2027-01-01T15:43:18.220Z 6916a3adf6e967d6dac5b74c721053909f5c424c83bbb974c4ddd5ab6bb7ff34. Current independent exact PTV
      // https://www.suomi.fi/palvelut/palvelupiste/noitajarven-rantasauna-rauman-kaupunki/b44b525b-46d6-4b71-bb54-b5c8e67427dd 2027-01-01T15:43:20.880Z
      // 1b13479ea6325590d47fadbd0698057d1ef4fa17d796b441882b43037f1bc713; govt project same public natural-water site
      // https://maaseutuverkosto.fi/projects/vesiston-kunnostus/ 2027-01-01T15:43:21.420Z 7e1db3dff99c9ba54b48e4c268d21e7c507d6934fc3ea3b81dd13dd71186e290.
      {"url":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","sectionId":"fi-noitajarven-rantasauna-rauma","checkedAt":"2027-01-01T15:43:18.109Z","digest":"d8d49e78c2a9e46b0eea3bf87372ff7b5c096608e5df98b782314ae9112f9c17","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Rauman kaupungin kohteen yksityiskohtaisen nykyisen tilaluettelon mukaan Noitajärvellä on kaksi puusaunaa, 36 m²:n mökki, pukuhuoneet, kaksi grillikatosta ja ulko-WC; juoksevaa vettä ei ole, ja pesuvetenä käytetään kannettua järvivettä. Tässä rantasaunassa ei ole itsenäistä yleistä sisäkuntosalia. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa.","hotTub":"Rauman kaupungin kohteen yksityiskohtaisen nykyisen tilaluettelon mukaan Noitajärvellä on kaksi puusaunaa, 36 m²:n mökki, pukuhuoneet, kaksi grillikatosta ja ulko-WC; juoksevaa vettä ei ole, ja pesuvetenä käytetään kannettua järvivettä. Tässä rantasaunakohteessa ei ole erillistä lämmintä poreallasta; kyse on luonnonvesikohteesta. Tieto ei koske muita tai yksityisiä palveluja."}},
      // Current city full ordinary actual Noitajärventie80 private/public compound and own 2024 photo of low seating pier https://www.rauma.fi/wp-content/uploads/2024/06/noitajarven-ranta-3-928x575.jpg viewed. Independent 7.11.2026 firsthand https://www.hagerlund.net/fi/rauman-uimarannat/noitajarven-uimaranta SHA c64bf3920f2485726787160317556b061acebebcccce484fdf2fb71c2fd595e1 at 2027-01-02T01:15:09.440Z explicitly identifies sole dock and separate springboard; two actual current pier images observed, rail-specific sign visible. No 2027 operating or safety assurance.
      {"url":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","sectionId":"fi-noitajarven-rantasauna-rauma","checkedAt":"2027-01-02T01:15:07.929Z","digest":"f5f299399698469db0210286592c070d7757148477935f75e9d600733aabdb4d","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Noitajärven rantasaunan oman uimapaikan laiturilla on erillinen matala hyppylauta, ei kiinteää uimahyppytornia. Vuoden 2026 käyntikuvassa näkyvä varoitus kieltää hyppäämisen veteen kaiteelta; tämä ei ole yleinen hyppykielto eikä hyppylaudan käyttöluvan tai ajantasaisen käyttökunnon vahvistus. Sesongin sauna- ja yksityisvuoroja koskevat rajoitukset säilyvät."}},
    ]},
  {"section":"fi-pitkajarven-rantasauna-rauma","name":"Pitkäjärven rantasauna","code":"684","address":"Kuusmontie 13, Vasarainen","website":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","environment":"indoor",entries:[
      // Complete municipal gyms separately named https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/sisaliikuntatilat/kuntosalit/
      // 2027-01-01T15:43:18.220Z 6916a3adf6e967d6dac5b74c721053909f5c424c83bbb974c4ddd5ab6bb7ff34. Current independent exact PTV
      // https://www.suomi.fi/palvelut/palvelupiste/pitkajarven-rantasauna-rauman-kaupunki/f9733d36-1b59-4008-86ce-744ac6b2a38e 2027-01-01T15:43:20.964Z
      // 581a78e283ba5cd1cca392ebc4ecf623e84d70fbfb5926c92c219c7b81183254.
      {"url":"https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/","sectionId":"fi-pitkajarven-rantasauna-rauma","checkedAt":"2027-01-01T15:43:18.109Z","digest":"d8d49e78c2a9e46b0eea3bf87372ff7b5c096608e5df98b782314ae9112f9c17","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Rauman kaupungin kohteen yksityiskohtaisen nykyisen tilaluettelon mukaan Pitkäjärvellä on puulämmitteinen sauna, pukuhuoneet ja 25 m²:n takkahuone. Tässä rantasaunassa ei ole itsenäistä yleistä sisäkuntosalia. Kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa.","hotTub":"Rauman kaupungin kohteen yksityiskohtaisen nykyisen tilaluettelon mukaan Pitkäjärvellä on puulämmitteinen sauna, pukuhuoneet ja 25 m²:n takkahuone. Tässä rantasaunakohteessa ei ole erillistä lämmintä poreallasta; kyse on luonnonvesikohteesta. Tieto ei koske muita tai yksityisiä palveluja."}},
    ]},
  {"section":"fi-kakarlammen-talviuintipaikka","name":"Kakarlammen talviuintipaikka","code":"636","address":"Parravahantie 244, 32300 Mellilä","website":"https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","environment":"outdoor",entries:[
      // Complete municipal physical inventory https://www.poytya.fi/koe-ja-nae/matkailu/virkistysalueet-ja-mokit/ 2027-01-01T15:43:23.970Z
      // bf8c1ea77843574b03627acda9b8fa7ecf7a38ccb8a8602a8421a172635ea1a6; municipal separate sports facilities https://www.poytya.fi/voi-hyvin/liikunta/
      // 2027-01-01T15:43:23.825Z 489464cd60072281611cc4039ac1ca5688eafccc6ac615470d5c56d8cab412ba. Exact booking inventory
      // https://poytyankunta.johku.com/fi_FI/kakarlampi/kakarlammen-saunatupa 2027-01-01T15:43:26.102Z 7a2b49df21d518b2e0b8a18550f7d139ee8eb44c2716505868747bd882497a4e.
      {"url":"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","sectionId":"fi-kakarlammen-talviuintipaikka","checkedAt":"2027-01-01T15:43:23.901Z","digest":"8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","scoped106Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Pöytyän kunnan nykyisen talvikausikuvauksen ja rakennuksen tilaluettelon mukaan Kakarlammen yleisen talviuintipaikan hirsirakennuksessa on kaksi saunaa, tupa, keittiö, kaksi sisä-WC:tä ja varasto. Tässä talviuintipalvelussa ei ole itsenäistä yleistä sisäkuntosalia; erilliset kuntosalit ja liikuntapaikat tarkistettava erikseen.","hotTub":"Pöytyän kunnan talvikausikuvauksen ja rakennuksen tilaluettelon mukaan Kakarlammen yleisen talviuintipaikan hirsirakennuksessa on kaksi saunaa, tupa, keittiö, kaksi sisä-WC:tä ja varasto. Tämän talviuintipalvelun käytössä ei ole erillistä lämmintä poreallasta; uinti tapahtuu luonnonvedessä. Tieto koskee vain tätä talvisaunaa, ei erillisiä kesä- tai vuokrapalveluja."}},
      // Complete municipal physical inventory https://www.poytya.fi/koe-ja-nae/matkailu/virkistysalueet-ja-mokit/ 2027-01-01T15:43:23.970Z
      // bf8c1ea77843574b03627acda9b8fa7ecf7a38ccb8a8602a8421a172635ea1a6; municipal separate sports facilities https://www.poytya.fi/voi-hyvin/liikunta/
      // 2027-01-01T15:43:23.825Z 489464cd60072281611cc4039ac1ca5688eafccc6ac615470d5c56d8cab412ba. Exact booking inventory
      // https://poytyankunta.johku.com/fi_FI/kakarlampi/kakarlammen-saunatupa 2027-01-01T15:43:26.102Z 7a2b49df21d518b2e0b8a18550f7d139ee8eb44c2716505868747bd882497a4e.
      // Current ordinary winter exact public sauna self-service/volunteer and current complete separate physical booking spaces confirmed. No claim separate tupa open
      // on every public shift or other grounds.
      {"url":"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","sectionId":"fi-kakarlammen-talviuintipaikka","checkedAt":"2027-01-01T19:09:00.000Z","digest":"8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen talviuintisaunan tavallisessa omatoimisessa palvelussa ei ole omaa kahvilaa. Kakarlammen saunatuvassa on kaksi saunaa ja omatoimiseen ruokailuun keittiö. Kävijät huolehtivat itse omista tarjoiluistaan, eikä muiden toimijoiden palveluja arvioida."}},
    ]},
  {"section":"fi-kalikan-talviuintipaikka","name":"Kalikan talviuintipaikka","code":"636","address":"Kalikantie 42, 21900 Yläne","website":"https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","environment":"outdoor",entries:[
      // Complete municipal physical inventory https://www.poytya.fi/koe-ja-nae/matkailu/virkistysalueet-ja-mokit/ 2027-01-01T15:43:23.970Z
      // bf8c1ea77843574b03627acda9b8fa7ecf7a38ccb8a8602a8421a172635ea1a6; municipal separate sports facilities https://www.poytya.fi/voi-hyvin/liikunta/
      // 2027-01-01T15:43:23.825Z 489464cd60072281611cc4039ac1ca5688eafccc6ac615470d5c56d8cab412ba. Exact booking inventory
      // https://poytyankunta.johku.com/fi_FI/kalikka/kalikan-hauki-mokki 2027-01-01T15:44:31.434Z 62e1a339cd50c05931bd800e67cb9a8145c03ae7c272573d32b4839b0323e9c3.
      {"url":"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","sectionId":"fi-kalikan-talviuintipaikka","checkedAt":"2027-01-01T15:43:23.901Z","digest":"8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","scoped106Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Pöytyän kunnan nykyisen talvikausikuvauksen ja rakennuksen tilaluettelon mukaan Kalikan talviuintipalvelu toimii Haukimökissä, jossa on kaksi saunaa, takkahuone ja pieni keittiö; erillinen kesärantasauna suljettiin 30.9.2026. Tässä talviuintipalvelussa ei ole itsenäistä yleistä sisäkuntosalia; erilliset kuntosalit ja liikuntapaikat tarkistettava erikseen.","hotTub":"Pöytyän kunnan talvikausikuvauksen ja rakennuksen tilaluettelon mukaan Kalikan talviuintipalvelu toimii Haukimökissä, jossa on kaksi saunaa, takkahuone ja pieni keittiö; erillinen kesärantasauna suljettiin 30.9.2026. Tämän talviuintipalvelun käytössä ei ole erillistä lämmintä poreallasta; uinti tapahtuu luonnonvedessä. Tieto koskee vain tätä talvisaunaa, ei erillisiä kesä- tai vuokrapalveluja."}},
      // Complete municipal physical inventory https://www.poytya.fi/koe-ja-nae/matkailu/virkistysalueet-ja-mokit/ 2027-01-01T15:43:23.970Z
      // bf8c1ea77843574b03627acda9b8fa7ecf7a38ccb8a8602a8421a172635ea1a6; municipal separate sports facilities https://www.poytya.fi/voi-hyvin/liikunta/
      // 2027-01-01T15:43:23.825Z 489464cd60072281611cc4039ac1ca5688eafccc6ac615470d5c56d8cab412ba. Exact booking inventory
      // https://poytyankunta.johku.com/fi_FI/kalikka/kalikan-hauki-mokki 2027-01-01T15:44:31.434Z 62e1a339cd50c05931bd800e67cb9a8145c03ae7c272573d32b4839b0323e9c3.
      // Current ordinary winter exact public sauna self-service/volunteer and current complete separate physical booking spaces confirmed. No claim separate tupa open
      // on every public shift or other grounds.
      {"url":"https://www.poytya.fi/ajankohtaista/virkistysalueilla-siirrytaan-talviaikaan-1102026-alkaen/","sectionId":"fi-kalikan-talviuintipaikka","checkedAt":"2027-01-01T19:09:00.000Z","digest":"8a18447624a9b43b60e25b10b147e6fdb323f092aa11438355738500342eac4d","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen talviuintisaunan tavallisessa omatoimisessa palvelussa ei ole omaa kahvilaa. Talvikaudella käytettävä Haukimökki on erillinen kahden saunan ja pienen omatoimikeittiön rakennus; kesärantasauna ja muut mökit eivät kuulu arvioon. Kävijät huolehtivat itse omista tarjoiluistaan, eikä muiden toimijoiden palveluja arvioida."}},
    ]},
  {"section":"fi-ruhan-sauna-taipalsaari","name":"Ruhan sauna","code":"831","address":"Ruha, Taipalsaari","website":"https://ekvas.fi/saunat/","environment":"indoor",entries:[
      // Government exact existing physical site inventory after summer2025 inspections Jan28 2026–Jul31 2027, current owner Sep29 report only upcoming sauna
      // refurbishment https://ekvas.fi/2026/09/29/satamonsaaressa-ja-ruuhonsaarilla-tapahtuu/ 2027-01-01T15:50:20.307Z
      // d8b50507cae3689d94f73e70403bb14f9e2a3039d51acf8796cffbee9adc4060, exact named public sauna still documented https://ekvas.fi/saunat/ 2027-01-01T15:40:08.872Z
      // 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef; no guarantee future reopening/current access.
      {"url":"https://maaseutuverkosto.fi/projects/satamon-ja-ruhan-retkisatamat-uuteen-kuosiin/","sectionId":"fi-ruhan-sauna-taipalsaari","checkedAt":"2027-01-01T15:50:20.025Z","digest":"6c1b9b1c77581a13cda31aede6ad9fee284dc2a2d69d87a25448b0fe74c82737","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Ruhan saaren nykyisen retkisataman virallisessa hankekuvauksessa on laiturit, grillikatokset, käymälät ja sauna. Tämän rajatun retkisataman saunapalvelussa ei ole itsenäistä yleistä sisäkuntosalia. Saunan kunnostus on suunnitteilla; tieto ei koske tulevia muutoksia tai muiden toimijoiden palveluja.","hotTub":"Ruhan nykyiseen retkisataman sauna- ja luonnonvesiuintipalveluun ei kuulu erillistä lämmintä poreallasta. Virallinen hankekuvaus luettelee laiturit, grillikatokset, käymälät ja saunan; suunniteltu saunan kunnostus ei osoita uutta palvelua. Tarkista tiedot ennen seuraavaa retkeilykautta."}},
      // Current exact self-service operator and independently state existing complete Ruha harbor structures with sauna, grills, WC, piers; planned repair limited
      // stairs/dock. No transfer Satamo or access promise. https://maaseutuverkosto.fi/projects/satamon-ja-ruhan-retkisatamat-uuteen-kuosiin/ SHA
      // 6c1b9b1c77581a13cda31aede6ad9fee284dc2a2d69d87a25448b0fe74c82737
      {"url":"https://ekvas.fi/saunat/","sectionId":"fi-ruhan-sauna-taipalsaari","checkedAt":"2027-01-01T18:35:00.000Z","digest":"63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","scoped114Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Ruhan nykyisessä omatoimisessa retkisaunassa ja sen omassa retkisatamassa ei ole kahvilapalvelua. Laitureiden ja portaiden kunnostushanke, grillikatokset ja WC:t ovat erillisiä. Tieto ei koske muita saaria."}},
    ]},
  {section:"fi-toivakan-avantouintipaikka",name:"Toivakan avantouintipaikka",code:"850",environment:"outdoor",
    address:"Toivakantie 62, 41660 Toivakka",website:"https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/",entries:[
      // Current comprehensive municipal sports facility plan 2025–29, published Apr 2026,
      // names the exact Uimala and separate public winter changing cabin, beach infrastructure
      // complete (changing facilities, outdoor WC, swing, rescue boat/ring, rug wash).
      // https://www.toivakka.fi/wp-content/uploads/2026/04/Toivakan-kunnan-liikuntapaikkasuunnitelma-2025%E2%80%932029.pdf#page=15
      // Native PDF reviewed 2027-01-01T15:33:26.383Z SHA256
      // 9993d550e890987821fb9da3987e4d3cc15ab6bc67f19a46f73aebe526643d47.
      // https://www.toivakka.fi/2026/05/21/toivakan-uimaranta-tarkastettu-ja-kaytettavissa/
      // Current city gym guide separately identifies school and Soivakka facilities:
      // https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/kuntosalin-kayttovuorot/
      // 2027-01-01T15:33:25.769Z 1494eb557b137a3a841701d139ddbec16171349ed7161f13c42faaf8861e1789.
      {url:"https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/",sectionId:"fi-toivakan-avantouintipaikka",
        checkedAt:"2027-01-01T15:33:25.700Z",digest:"9a2219fef5e556b771d1a19b4b207670d3a7436ac5dccc68f0a84a7f17b9d95b",
        scoped105Amenity:true,negativeProofThrough:"2027-04-30",amenities:{sauna:false,gym:false,hotTub:false},
        amenityNotes:{sauna:"Toivakan kunnan nykyisen Uimalan talviuintipaikan palvelukuvauksen ja vuosien 2025–2029 liikuntapaikkasuunnitelman mukaan yleinen talviuintipaikka on luonnonvesikohde, jossa on erillinen talviuintikoppi, ei yleiseksi talviuimapalveluksi tarkoitettua saunaa. Tieto koskee vain tätä kohdetta, ei muita saunoja.",
          gym:"Kunnan liikuntapaikkasuunnitelman ja nykyisen talviuintipaikan kuvauksen mukaan Uimalan alueella ei ole itsenäistä yleistä sisäkuntosalia. Kunnan erillisen kuntosalisivun mukaan kuntosalipalveluja on koulukeskuksessa (Salomonintie 3) ja Soivakassa (Jussilantie 13); tarkista niiden ehdot erikseen.",
          hotTub:"Kunnan vuosien 2025–2029 liikuntapaikkasuunnitelman ja nykyisen Uimalan kohdekuvauksen perusteella yleisen talviuintipaikan palveluna on luonnonvesiuinti pukutiloineen, ei erillistä lämmintä poreallasta. Tieto koskee vain tätä kohdetta, ei muita tai yksityisiä palveluja."}},
      // Current exact winter changing key-only cabin and previously same-day adopted complete municipal sports facility plan 2025–29 p15 names exact beach all
      // structures/change/outdoor WC/swing/rescue/rug wash; independent completed cabin refurbishment verified 105. No separate commercial or summer transfer.
      {"url":"https://www.toivakka.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/keskustan-liikuntapaikat/uimaranta/","sectionId":"fi-toivakan-avantouintipaikka","checkedAt":"2027-01-01T18:50:00.000Z","digest":"9a2219fef5e556b771d1a19b4b207670d3a7436ac5dccc68f0a84a7f17b9d95b","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Toivakan Uimalan nykyisessä julkisessa omatoimisessa talviuintipaikan pukukopissa ei ole kahvilapalvelua. Avaimen noutopaikka K-Marketissa ja muut kunnan palvelut ovat erillisiä."}},
    ]},
  {section:"fi-lamminjarven-talviuintipaikka-kirkkonummi",name:"Lamminjärven talviuintipaikka",code:"257",environment:"mixed",
    address:"Hyvänmielentie 9, 02880 Veikkola",website:"https://www.suomi.fi/palvelut/avantouintipaikat-kirkkonummen-kunta/98bf6bd8-3ef4-4334-9789-4e35d36ca1c7",entries:[
      // Current exact municipal winter changing-container site; independent
      // regulated 2025 entire Lamminjärvi equipment profile lists two piers,
      // changing shelter, WC and rescue boat. No public indoor gym at beach.
      // https://kirkkonummi.fi/wp-content/uploads/2026/05/Lamminjarven-uimaranta_Uimavesiprofiili_2025.pdf
      // Native PDF/text reviewed 2027-01-01T15:29:14.181Z SHA256
      // 6bd0e77f28fd304305627ded602165a3964ae96930103c2ab5803305ea4787e2.
      // Municipality's current visitor guide and pool site locate public gym
      // Gesterbyntie 41; current local club's school/library gyms separate.
      // https://kirkkonummi.fi/wp-content/uploads/2026/02/Kotona-Kirkkonummella-FI.pdf#page=12
      // 2027-01-01T15:29:14.419Z SHA256 3e80a2e9f80b4de414306abee76155c7a0d85e327a53f8e9e6fcb9f5a736d230
      // https://kirkkonummi.fi/uimahalli/
      // 2027-01-01T15:29:40.019Z b45598ea67d254f13ee9d5b3611e013420b1d737dd32e2decfaea31d2212b46b
      // https://veve.net/kuntosalit/
      // 2027-01-01T15:29:40.270Z 7c428aa7e0f8a7f2af38a706bac959a263aca1272c2d9d22f8220f142d12b6b8
      {url:"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/",sectionId:"fi-lamminjarven-talviuintipaikka-kirkkonummi",
        checkedAt:"2027-01-01T15:21:51.117Z",digest:"0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402",
        scoped105Amenity:true,negativeProofThrough:"2027-04-30",amenities:{gym:false},
        amenityNotes:{gym:"Kunnan Lamminjärven yleisessä talviuintipaikassa ei ole omaa yleisön omatoimikuntosalia sisätiloissa. Paikan talviuintipalveluun kuuluu pukukontin käyttö. Kunnan uimahallin kuntosali ja Veikkolan koulun ja kirjaston erilliset kuntosalipalvelut sijaitsevat muissa kohteissa; niiden käyttöehdot tarkistettava erikseen."}},
      // Current distinct exact named winter public heated changing container, independently regulated exact Lamminjärvi beach current equipment and physical scope,
      // address Hyvänmielentie9.
      {"url":"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","sectionId":"fi-lamminjarven-talviuintipaikka-kirkkonummi","checkedAt":"2027-01-01T19:25:00.000Z","digest":"0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai kunnan talviuintipaikan tavallisessa omatoimisessa pukutilapalvelussa ei ole omaa kahvilapalvelua. Kesärannan muut palvelut ovat erillisiä."}},
    ]},
  {section:"fi-hietamaan-talviuintipaikka",name:"Hietamaan talviuintipaikka",code:"748",environment:"outdoor",
    address:"Hietamaantie 96, 92400 Ruukki",website:"https://www.siikajoki.fi/talviuinti",entries:[
      // Current owner and regional authoritative complete public centre inventory
      // distinguish the winter heated changing cabin from separately rented club
      // service building with its own saunas. Exact Hietamaa regulated 2022 water
      // profile section 3.6 enumerates complete public beach services and winter
      // swimming. Current municipality winter page confirms public scope.
      // https://siikajoki.fi/hietamaan-vapaa-aikakeskus
      // https://www.siikajoki.fi/sites/siikajoki.fi/files/liitetiedostot/Uimavesiprofiili_Hietamaa%202022.pdf#page=6
      // https://pohde.fi/hyvinvoinnin-tueksi/vesiliikunta-uinti-talviuinti/
      // https://www.ruukinfk.com/vauhtimaja/
      // https://siikajoki.fi/sisaliikuntapaikat
      {url:"https://www.siikajoki.fi/talviuinti",sectionId:"fi-hietamaan-talviuintipaikka",
        checkedAt:"2027-01-01T15:21:50.708Z",digest:"b56b1331b96fa7b970c07fa969c404a61758364c4e99d389a313f19a783051f8",
        scoped105Amenity:true,negativeProofThrough:"2027-04-30",amenities:{"sauna":false,"gym":false},
        amenityNotes:{"sauna":"Kunnan Hietamaan yleisessä talviuintipaikassa on lämmitetty pukukoppi mutta ei omaa yleistä saunapalvelua. Samalla vapaa-aika-alueella Ruukin FK-kerhon erikseen vuokrattavassa Vauhtimajassa on miesten ja naisten saunat; niiden vuokraus ja käyttö ovat erillisiä.","gym":"Hietamaan yleisessä talviuintipaikassa ei ole omaa yleisön omatoimikuntosalia sisätiloissa. Vapaa-aikakeskuksessa on ulkokuntoilulaitteita ja kuntoportaat; kunnan sisäkuntosalit sijaitsevat muissa liikuntapaikoissa. Tieto ei koske muiden toimijoiden vuokratiloja."}},
      // Current exact public Hietamaa municipal winter changing hut; independently regulated complete exact public lake beach site and separate private Vauhtimaja
      // rent/saunas.
      {"url":"https://www.siikajoki.fi/talviuinti","sectionId":"fi-hietamaan-talviuintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"b56b1331b96fa7b970c07fa969c404a61758364c4e99d389a313f19a783051f8","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai kunnan talviuintipaikan tavallisessa omatoimisessa pukutilapalvelussa ei ole omaa kahvilapalvelua. Erillinen Ruukin FK-kerhon vuokrattava Vauhtimaja saunoineen ja ulkoliikuntapalvelut eivät kuulu arvioon."}},
    ]},
  {section:"fi-storsvikin-talviuintipaikka",name:"Störsvikin talviuintipaikka",code:"755",environment:"outdoor",
    address:"Kotilahden satama, 02580 Siuntio",website:"https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/",entries:[
      // Exact Oct28 2026 municipal completed winter changing cabin; current winter
      // conditions explicitly locate same named beach at Kotilahden satama and
      // grant changing-room only 1.11.2026–31.3.2027. Independent 2022 regulated
      // profile rehosted May2026 section 3.6 lists complete beach infrastructure;
      // private Villa has different address (Saunaniemenrinne 2) and hire scope.
      // https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimarannat/talviuinti/
      // https://www.siuntio.fi/wp-content/uploads/2026/05/Uimavesiprofiili-Storsvik-2022.pdf#page=7
      // https://www.villastorsvik.fi/
      // https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/sisaliikuntapaikat/
      // 2027-01-01T15:21:50.943Z 8874b939e43c9fbb9415fe0bcec506397ec5f28ccae49b4b2594e20dbaf52af9
      // Preserve current authority address/coordinates; beach profile pin discrepancy held separately.
      {url:"https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/",sectionId:"fi-storsvikin-talviuintipaikka",
        checkedAt:"2027-01-01T15:19:18.273Z",digest:"378ade04a27c672551b7da1f7a2d74a3b6b49d75562733ad7d1901d813aa5bf9",
        scoped105Amenity:true,negativeProofThrough:"2027-03-31",amenities:{"sauna":false,"gym":false},
        amenityNotes:{"sauna":"Störsvikin uimarannan kunnan talviuintipaikan kausilippu 1.11.2026–31.3.2027 oikeuttaa pukutilan käyttöön. Talviuintipaikka ei sisällä omaa yleistä saunapalvelua. Tämä koskee uimarannan kunnan palvelua, ei erillistä yksityisvarattavaa Villa Störsvikiä tai muita lähialueen kohteita.","gym":"Störsvikin uimarannan kunnan talviuintipaikka ei sisällä omaa yleisön omatoimikuntosalia sisätiloissa. Kunnan yleinen kuntosali on erikseen Siuntion uimahallin yhteydessä. Tämä tieto ei koske ulkoilua tai muiden toimijoiden palveluja."}},
      // Exact current October 2026 completed heated public changing cabin, regulated beach site independent complete physical inventory; same city source old Kotilahden
      // satama address; separate marina and private Villa, no pin/address edit.
      {"url":"https://www.siuntio.fi/2026/10/28/talviuimareiden-pukukoppi-on-avattu-storsvikissa/","sectionId":"fi-storsvikin-talviuintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"378ade04a27c672551b7da1f7a2d74a3b6b49d75562733ad7d1901d813aa5bf9","scoped117Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai kunnan talviuintipaikan tavallisessa omatoimisessa pukutilapalvelussa ei ole omaa kahvilapalvelua. Venesataman muut palvelut ja erillisen yksityisen huvilan palvelut eivät kuulu arvioon."}},
    ]},
  {section:"fi-koivusaaren-maauimala-kouvola",name:"Koivusaaren maauimala",code:"286",environment:"outdoor",
    address:"Suolasenkoskentie 18, 46800 Myllykoski",website:"https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/",entries:[
      // Exact regulated owner/health profile 3.6.2024 (linked by the current city
      // article) section 3.6 complete equipment at Suolasenkoskentie 18 and
      // same 2026 municipal inventory: no other public building; pumped river
      // water artificial bathing basin with three marked depth zones, not three
      // separate treated physical pools and no new lengths or temperatures.
      // https://www.kouvola.fi/wp-content/uploads/2024/06/uimavesiprofiili_koivusaari_2024.pdf#page=7
      // https://www.kouvola.fi/asuminen-ja-ymparisto/puistot-ja-viheralueet/puistot/koivusaari/
      // https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kuntosalit/
      // 2027-01-01T15:19:18.186Z 7651fb2b1355ff6dbedcbfbb5d74dc3d3ed7d523345762fc051985aa41169901
      // Current exact Sep8 2026 equipment census specifies a springboard only.
      // The city-linked full regulated site structure/equipment profile is
      // independently verified 2027-01-01T15:30:47.454Z SHA256
      // 0c6ea81aa043b829bfe9f5f411373329a88f740c6009298ee1b5f1e3de11bad4.
      // Retain the springboard as distinct from the fixed diving tower filter.
      {url:"https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/",sectionId:"fi-koivusaaren-maauimala-kouvola",
        checkedAt:"2027-01-01T15:16:54.609Z",digest:"c514f772380f6e4337365063c72f0641a096f08b6124f8ddc98a3589e27a22aa",
        scoped105Amenity:true,negativeProofThrough:"2027-06-30",amenities:{"sauna":false,"gym":false,"hotTub":false,"divingTower":false},
        amenityNotes:{"sauna":"Kaupungin Koivusaaren yleisen maauimalan uimavesiprofiili ja nykyinen varustelu eivät sisällä omaa yleistä saunapalvelua. Rannalla on pukusuojia ja wc. Tämä ei koske muita kohteita tai yksityisiä saunoja.","gym":"Koivusaaren maauimalan yleiselle uimarannalle ei kuulu omaa yleisön omatoimikuntosalia sisätiloissa. Rantalentopallo ja puiston ulkoliikuntamahdollisuudet ovat käytettävissä omien ehtojensa mukaan; kaupungin kuntosalit sijaitsevat erillisissä liikuntapaikoissa.","hotTub":"Kaupungin uimavesiprofiilin mukaan Koivusaaren maauimala on Kymijoesta pumpattavalla vedellä täytettävä tekoallas, jonka kolme laitureilla rajattua aluetta ovat eri syvyisiä. Yleisen maauimalan alueella ei ole erillistä lämmintä poreallasta. Tämä ei koske muita kohteita eikä ole veden lämpötilamittaus.","divingTower":"Kaupungin nykyisessä täydellisessä Koivusaaren maauimalan varustelussa on ponnahduslauta, mutta ei erillistä kiinteää hyppytornia. Tämä tieto ei tarkoita hyppykieltoa eikä vahvista ponnahduslaudan tai muiden rakenteiden senhetkistä käyttöä. Noudata paikan omia turvallisuusohjeita."}},
    ]},
  {section:"fi-liinalammin-talviuintipaikka-janakkala",name:"Liinalammin talviuintipaikka",code:"165",environment:"outdoor",
    address:"Liinalammintie 3, 14200 Turenki",website:"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/",entries:[
      // Current exact winter wristband 17.8.2026–23.5.2027 grants beach changing rooms;
      // Suruton sauna is a separate site. Current draft planning registry still records
      // possible future conversion of athletics changing rooms to sauna, not completed.
      // https://www.janakkala.fi/wp-content/uploads/2023/10/liinalammi_kaavaselostusoas_luonnos_21092023.pdf#page=22
      // https://www.janakkala.fi/asuminen-ja-ymparisto/kaavoitus/vireilla-olevat-kaavat/asemakaavat-2-2/
      // https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/liikuntaneuvonta-ja-vinkit/tanaan-voidaan-hyvin/tanaan-voidaan-hyvin-nostaa-puntteja/
      // 2027-01-01T15:19:17.865Z e45eba30959cbc4995bb8eb686f425e41f82acdd80d6201d1fd65b93e2e48510
      // https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ohjattu-liikunta/
      // 2027-01-01T15:21:50.556Z 73029173adf49dc3242cc6f64a241186258cc0ceb9eff7413c64a8e14aef26cd
      // Current municipality walking route documents separate outdoor exercise equipment.
      // https://www.janakkala.fi/vapaa-aika-ja-matkailu/luontoon/retkenarvoisia-paikkoja/liinalammin-tarinapolku/
      {url:"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/",sectionId:"fi-liinalammin-talviuintipaikka-janakkala",
        checkedAt:"2027-01-01T15:16:54.536Z",digest:"5a56c66b6c3c6a7aa2af78ac4a54fd9ed188acff6c24549a388d87ef49c3748e",
        scoped105Amenity:true,negativeProofThrough:"2027-05-23",amenities:{"sauna":false,"gym":false},
        amenityNotes:{"sauna":"Kunnan talviuintikaudella 17.8.2026–23.5.2027 Liinalammin rannekkeella pääsee pukutiloihin; omaa yleistä saunapalvelua ei ole tässä talviuintipaikassa. Suruttoman sauna Alasjärvellä on erillinen kohde. Tämä ei koske mahdollisia tulevia rakennushankkeita tai muita toimijoita.","gym":"Liinalammin talviuintipaikassa ei ole omaa yleisön omatoimikuntosalia sisätiloissa. Kunnan kuntosalit sijaitsevat Turengin ja Tervakosken liikuntahalleissa sekä kuntohuone Tervakosken uimahallilla. Liinalammin rannan ulkokuntoilulaitteet ovat erillinen palvelu."}},
      // Current exact winter wristband 17.8.2026–23.5.2027 grants public changing rooms, separate Suruton sauna. Complete municipal draft planning physical inventory
      // https://www.janakkala.fi/wp-content/uploads/2023/10/liinalammi_kaavaselostusoas_luonnos_21092023.pdf#page=22, proposed conversion only; current separate sports
      // route/outdoor gym and independent municipal winter site.
      {"url":"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/talviuinti/","sectionId":"fi-liinalammin-talviuintipaikka-janakkala","checkedAt":"2027-01-01T19:25:00.000Z","digest":"5a56c66b6c3c6a7aa2af78ac4a54fd9ed188acff6c24549a388d87ef49c3748e","scoped117Amenity":true,"negativeProofThrough":"2027-05-23","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai kunnan talviuintipaikan tavallisessa omatoimisessa pukutilapalvelussa ei ole omaa kahvilapalvelua. Erillinen Suruttoman sauna ja ulkokuntoiluvälineet eivät kuulu pukuhuonepalveluun."}},
      // Current exact municipality confirms 3 m tower. Adopted 14 Dec 2020 municipal plan https://www.janakkala.fi/wp-content/uploads/2020/12/Haka_Kaavaselostus_valtuusto_14122020.pdf p6 SHA256 aa15c776dd69ce60c16b26c263fb80a42cc2189e30e6b6be8f5cfbc3fe1b7539 checked 2027-01-02T00:32:59Z explicitly same pier with tower has winter ice-hole in front. Independent 2023 physical plan report p4 https://www.janakkala.fi/wp-content/uploads/2023/10/liinalammi_kaavaselostusoas_luonnos_21092023.pdf SHA256 b68ba5ca4fe7c4ca59e2d1faa389428da5741cd3d159b3f765776129ac1044b3 checked 2027-01-02T00:33:01Z confirms completed 2020 renewal of pier and tower. Current winter owner identity above; no winter use claim.
      {"url":"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat-ja-paikat/","sectionId":"fi-liinalammin-talviuintipaikka-janakkala","checkedAt":"2027-01-02T00:32:58.004Z","digest":"b0cd634fdb6814a7eb7ddc272f157e5c7c409c5422f7090e5333382e670fd33a","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"divingTower":true},"amenityNotes":{"divingTower":"Liinalammin kesäuimarannan ja talviuintipaikan yhteisen laiturin kiinteä, kunnan mukaan 3 metrin hyppytorni uusittiin vuonna 2020. Kyseessä on kesäuimarannan fyysinen rakenne; tieto ei tarkoita tornin käytettävyyttä talvella, hyppylupaa tai jään turvallisuutta."}},
    ]},
  {section:"fi-muukonsaaren-sauna-lappeenranta",name:"Muukonsaaren sauna",code:"405",environment:"indoor",
    reservationOnly:true,address:"Muukonsaari, Lappeenranta",website:"https://ekvas.fi/saunat/",entries:[
      // Official exact site report p36 https://ekvas.fi/wp-content/uploads/2025/04/EK_perinnemaisemaraportti.pdf#page=36 2027-01-01T15:40:13.502Z SHA256
      // 8b0ecd5858126e398352cb1a3f75c89a7102e677c838a88fd087c5c632b2584f; current Oct30 operator ferry winter removal, renovation planned spring, next rental May2027;
      // no reopening date fixed. Current exact owner room inventory https://ekvas.fi/saunat/ 2027-01-01T15:40:08.872Z
      // 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef. Current exact owner corroboration
      // https://ekvas.fi/2026/10/30/muukonsaaren-lossi-otettu-talveksi-pois-kaytosta/ 2027-01-01T15:40:13.744Z
      // 1c553255c2f30f320f6b6ed2e7890fedff48c53980f7ebd643e9c56b6f3b55ba; use stable documentary source for periodic fingerprint, no dynamic booking snapshot or
      // duplicate closure article renewal.
      {"url":"https://ekvas.fi/saunat/","sectionId":"fi-muukonsaaren-sauna-lappeenranta","checkedAt":"2027-01-01T15:40:08.872Z","digest":"63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Etelä-Karjalan virkistysaluesäätiön kohdekuvauksissa on kuvattu Muukonsaaren nykyinen puusauna, erillinen pesu- ja pukutila, saunatupa, vilvoitteluterassi ja luonnonvesilaituri; erillinen ruokala ja neljä leirimökkiä. Tässä rajatussa retkisaunakohteessa ei ole itsenäistä yleistä sisäkuntosalia. Tieto ei koske muiden toimijoiden palveluja tai ulkoliikuntaa.","hotTub":"Virkistysaluesäätiön kohdekuvauksessa on kuvattu Muukonsaaren nykyinen puusauna, erillinen pesu- ja pukutila, saunatupa, vilvoitteluterassi ja luonnonvesilaituri; erillinen ruokala ja neljä leirimökkiä. Kohteen nykyiseen saunapalveluun ei kuulu erillistä lämmintä poreallasta; kyse on luonnonvesikohteesta. Tieto ei koske muita kohteita eikä tulevia muutoksia."}},
      // The exact EKVAS October 30 article is already collected by the
      // reviewed sauna-hours route. The visitor copy alone retained an
      // unsafe older pier statement. Rechecked 2027-01-01T14:59:07.390Z,
      // article fingerprint 1c553255c2f30f320f6b6ed2e7890fedff48c53980f7ebd643e9c56b6f3b55ba.
      // Keep that one collector; do not schedule a duplicate visitor fetch.
      {url:"https://ekvas.fi/2026/10/30/muukonsaaren-lossi-otettu-talveksi-pois-kaytosta/",
        checkedAt:"2027-01-01T14:59:07.390Z",sectionId:"fi-muukonsaaren-sauna-lappeenranta",correctMuukonsaariPierVisit:true},
      // Official exact site report p36 https://ekvas.fi/wp-content/uploads/2025/04/EK_perinnemaisemaraportti.pdf#page=36 2027-01-01T15:40:13.502Z SHA256
      // 8b0ecd5858126e398352cb1a3f75c89a7102e677c838a88fd087c5c632b2584f; current Oct30 operator ferry winter removal, renovation planned spring, next rental May2027;
      // no reopening date fixed. Current exact owner room inventory https://ekvas.fi/saunat/ 2027-01-01T15:40:08.872Z
      // 63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef. Current exact owner corroboration
      // https://ekvas.fi/2026/10/30/muukonsaaren-lossi-otettu-talveksi-pois-kaytosta/ 2027-01-01T15:40:13.744Z
      // 1c553255c2f30f320f6b6ed2e7890fedff48c53980f7ebd643e9c56b6f3b55ba; use stable documentary source for periodic fingerprint, no dynamic booking snapshot or
      // duplicate closure article renewal. Exact current separate remote foundation property and distinct public self-catering/room scope confirmed.
      // https://retkikohteet.fi/kohde/muukonsaaren-retkikeskus/ SHA c2e660b2e22a81eadffc330b595fd302fb43ebdbf91556be7785215703dcccc5
      {"url":"https://ekvas.fi/saunat/","sectionId":"fi-muukonsaaren-sauna-lappeenranta","checkedAt":"2027-01-01T19:09:00.000Z","digest":"63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef","scoped116Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nykyisen erikseen varattavan omatoimisen rantasaunan yhteydessä ei ole omaa kahvilaa. Erilliset mökit, grillikatos ja muut saaren retkeilyrakenteet eivät kuulu saunan palveluun; juomavesi tuodaan itse."}},
    ]},
  {section:"fi-sotkun-talviuintipaikka",name:"Sotkun talviuintipaikka",code:"925",environment:"outdoor",
    address:"Härköniementie 16, 74200 Vieremä",website:"https://vierema.fi/vapaa-aika-ja-hyvinvointi/liikunta/liikuntapaikat/",entries:[
      // Current exact municipality complete beach equipment inventory
      // (changing hut, outdoor WC, two piers, summer tower and rescue
      // equipment) and 2026–27 winter access limited to left changing room.
      // Same municipal owner PTV corroborates the exact physical site:
      // https://www.suomi.fi/palvelut/palvelupiste/sotkun-uimaranta-viereman-kunta/1c91925d-9aa9-45a7-8f1a-1d56a6e3aeb2
      // 2027-01-01T15:02:34.964Z 9dae91b7ee47e110672fa57f965c23ebd2469ea718a735c2350a74fd5c06e198
      // https://vierema.fi/talviuintikausi-on-kaynnistynyt/
      // 2027-01-01T15:02:34.869Z 670137cc91496016749910356a2491d73a5c26b2b3ac43b2600bfbbfc2adc441
      // September10 current specific winter notice states active gym
      // agreement includes winter-swim user fee, but independent actual
      // municipal gym is in sports hall at Petterintie12.
      // https://www.suomi.fi/palvelut/palvelupiste/viereman-liikuntahallin-kuntosali-viereman-kunta/806499e3-cbcb-4515-8542-f145fb291933
      // 2027-01-01T15:02:34.930Z 1d0730f53b68b7d47fd9761810797d76e6999cd74cc5eecd7a8e761aedad9f54
      {url:"https://vierema.fi/vapaa-aika-ja-hyvinvointi/liikunta/liikuntapaikat/",sectionId:"fi-sotkun-talviuintipaikka",
        checkedAt:"2027-01-01T15:02:35.033Z",digest:"640a488854aebb2e729886752477aab0dddee244322c0fa847917c680c1cbe1c",
        negativeProofThrough:"2027-04-30",amenities:{sauna:false,gym:false},
        amenityNotes:{
          sauna:"Kunnan uimarannan varusteluettelon ja kauden 2026–2027 talviuintitiedotteen (10.9.2026) mukaan Sotkun talviuintipaikalla on talviuimareille vasemmanpuoleinen pukuhuone, ei omaa saunaa. Tämä ei koske muita kunnan kohteita.",
          gym:"Sotkun talviuintipaikalla ei ole omaa sisäkuntosalia. Kunnan liikuntahallin kuntosali sijaitsee Petterintie 12:ssa. Kunnan kausitiedotteen mukaan talviuinnin käyttömaksu kuuluu aktiiviseen kuntosalin käyttösopimukseen, mutta palvelut ovat eri paikoissa."}},
      // Current 2026 municipal exact winter locker-room offer. Independently exact current PTV and complete municipal regulated physical beach equipment
      // cabin/WC/docks/tower/lifesaving. Summer tower not winter availability. https://vierema.fi/vapaa-aika-ja-hyvinvointi/liikunta/liikuntapaikat/ SHA
      // 640a488854aebb2e729886752477aab0dddee244322c0fa847917c680c1cbe1c
      {"url":"https://vierema.fi/talviuintikausi-on-kaynnistynyt/","sectionId":"fi-sotkun-talviuintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"670137cc91496016749910356a2491d73a5c26b2b3ac43b2600bfbbfc2adc441","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"hotTub":false,"cafe":false},"amenityNotes":{"hotTub":"Sotkun tavallisessa talviuintipaikan vasemmanpuoleisessa pukuhuonepalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä.","cafe":"Sotkun tavallisessa talviuintipaikan vasemmanpuoleisessa pukuhuonepalvelussa ei ole omaa kahvilaa. Rannan kesäpalvelut ja erilliset kuntosalit eivät kuulu arvioon."}},
    ]},
  {section:"fi-vaasan-sisasataman-avantouintipaikka",name:"Sisäsataman avantouintipaikka",code:"905",environment:"outdoor",
    address:"Hietasaarenkatu, 65100 Vaasa",website:"https://www.vaasa.fi/en/outdoors-and-nature/sea-and-shores/the-winter-swimming-area-in-vaasas-inner-harbour/",entries:[
      // Yle 23.4.2024 on-location municipal manager article explicitly
      // identifies no sauna at the free city site, separate club sauna.
      // https://yle.fi/a/74-20085037
      // 2027-01-01T14:58:56.160Z 1e6915675097885ee9f0fb8b082c06d6159cd56ead38fcbc52cf4e46478798b1
      // City's 23.10.2026 issued press notice corroborates exact same
      // facility and complete equipment for winter 2026–27:
      // https://www.sttinfo.fi/tiedote/72437277/sisasataman-avantouintipaikka-aukeaa-611?lang=fi&publisherId=67975446
      // Current city winter attractions distinguish Pingviinit club sauna
      // at Hietasaari from exact free municipal facilities.
      // https://www.vaasa.fi/koe-ja-nae/aktiviteetit-ja-luonto/talviaktiviteetit/
      // 2027-01-01T14:58:56.042Z c6af6bda68488300c722353bdab128fb0e1182460931edfd5259233a8c208f10
      {url:"https://www.vaasa.fi/asu-ja-ela/vapaa-aika/meri-ja-rannat/sisasataman-talviuintipaikka/",sectionId:"fi-vaasan-sisasataman-avantouintipaikka",
        checkedAt:"2027-01-01T14:58:56.709Z",digest:"892d26b90aac4da68a015c3c33bf1bd29e704928f09da5b5930a645c2b45ef3b",
        negativeProofThrough:"2027-04-30",amenities:{sauna:false},
        amenityNotes:{sauna:"Kaupungin maksuttomalla Sisäsataman talviuintipaikalla on kaksi lämmitettyä pukukoppia, mutta ei saunaa. Ylen 23.4.2024 uutinen ja kaupungin 23.10.2026 kausitiedote kuvaavat saman uintipaikan. Hietasaaren Vaasan Pingviinien sauna on erillinen kohde."}},
      // Exact current city winter facility two heated changing cabins changing lockers/benches/dock only, same-day reviewed and native earlier; independent YLE
      // municipal manager exact actual two existing structures and city acquisition, separate club and harbour businesses. https://yle.fi/a/74-20116021 SHA
      // ee5bba4dbdf3213d05b060a7ff19c31ef748178d8b40602a1e3ae074fc1aee01
      {"url":"https://www.vaasa.fi/asu-ja-ela/vapaa-aika/meri-ja-rannat/sisasataman-talviuintipaikka/","sectionId":"fi-vaasan-sisasataman-avantouintipaikka","checkedAt":"2027-01-01T18:50:00.000Z","digest":"892d26b90aac4da68a015c3c33bf1bd29e704928f09da5b5930a645c2b45ef3b","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Vaasan kaupungin maksuttoman Sisäsataman talviuintipaikan kahdessa lämmitetyssä pukukopissa ei ole kahvilapalvelua. Muut satama-alueen yritykset ja erillinen Vaasan Pingviinien sauna eivät kuulu tähän arvioon."}},
      // Exact current municipal standalone winter site inventory (two heated changing cabins, lockers, benches, stairs, pier and water pump) and independent actual
      // opening 2023 and change of management 2024 at same unchanged city site. Other club Pinguins and separate public outdoor fitness sites excluded.
      // https://yle.fi/a/74-20064981 SHA a52f9845b93cb69a4a039d61abbf7d61aaf09f0f38b12e5a46c1d77ba9d01bdd; https://yle.fi/a/74-20116021 SHA
      // ee5bba4dbdf3213d05b060a7ff19c31ef748178d8b40602a1e3ae074fc1aee01; https://www.vaasa.fi/liikunta/ulkoliikuntapaikat/ulkokuntoilu-ja-kuntoportaat/ SHA
      // c33d043f3c6aa7ee7616233b6d2e89bc58250eccd6c849e481a94adcfb50342a
      {"url":"https://www.vaasa.fi/ulkoilu-ja-luonto/meri-ja-rannat/sisasataman-talviuintipaikka/","sectionId":"fi-vaasan-sisasataman-avantouintipaikka","checkedAt":"2027-01-01T20:01:00.000Z","digest":"5bc5d5b7624c9fd5947599066ef67b8238e1471e9157442d92bd4726111179b5","scoped119Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Vaasan Sisäsataman tämän yleisen talviuintipaikan palveluun kuuluvat lämmitetyt pukukopit ja uintilaituri, ei omaa omatoimikuntosalia. Muiden satama- ja ulkoliikuntakohteiden palvelut ovat erillisiä.","hotTub":"Vaasan Sisäsataman tämän yleisen talviuintipaikan uimiseen ei liity erillistä lämmintä poreallasta; uinti tapahtuu merivedessä. Muut sataman tai yksityiset palvelut eivät kuulu arvioon."}},
      // Exact city 23 Oct 2026 winter reopening bulletin issued through STT, with sole actual public dock steps/ladder and heated elements, independently completed 2023 firsthand Yle https://yle.fi/a/74-20064981 SHA256 a52f9845b93cb69a4a039d61abbf7d61aaf09f0f38b12e5a46c1d77ba9d01bdd verified 2027-01-02T00:15:35Z and same current facility 2025 https://yle.fi/a/74-20156881 SHA256 65d1780a026dd67e0aeb7a6157ebf3dc493856f0af3b447932d6bbffc4e0b9ca verified 2027-01-02T00:15:36Z. Exact municipal current native own site above; do not rely on outdated 404 article route.
      {"url":"https://www.sttinfo.fi/tiedote/72437277/sisasataman-avantouintipaikka-aukeaa-611?lang=fi&publisherId=67975446","sectionId":"fi-vaasan-sisasataman-avantouintipaikka","checkedAt":"2027-01-02T00:16:03.370Z","digest":"2273adafc3173957e6bf616e5e83d5f694a2061f6a9417720a5c6a1e9cfd5f2d","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Vaasan kaupungin maksuttoman Sisäsataman talviuintipaikan omassa laiturissa on portaat ja tikkaat avantoon, ei kiinteää uimahyppytornia. Tieto koskee vain tätä kaupungin julkista talviuintipaikkaa, ei muita sataman laitureita tai Vaasan Pingviinien erillistä kohdetta, eikä anna hyppylupaa."}},
    ]},
  {section:"fi-vartiokylan-talviuintipaikka-helsinki",name:"Vartiokylän talviuintipaikka",code:"091",environment:"outdoor",
    address:"Varjakanvalkama 21 A, 00950 Helsinki",website:"https://www.vrvk.fi/talviuinti-2024-2025",entries:[
      // Helsinki municipal list updated 16.12.2026 explicitly marks
      // this exact site as saunallinen, confirmed English 16.11.2026.
      // https://www.hel.fi/en/culture-and-leisure/outdoor-activities-parks-and-nature-destinations/public-beaches/winter-swimming-spots
      // 2027-01-01T14:58:56.158Z a4947b94ae3b0f2d0573b832fbd72987dd7a1fe3672e04ab6a8b3e2958819e37
      // Municipal 2023 winter swimming review p37 historically identifies
      // separate mobile sauna at the same marina; do not carry old
      // weekday/fee/provider to current season. Current club season
      // through 30.4.2027, independently city service-map id72031.
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf#page=37
      {url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/talviuintipaikat",sectionId:"fi-vartiokylan-talviuintipaikka-helsinki",
        checkedAt:"2027-01-01T14:58:56.162Z",digest:"09ea80490cadb24b26b9f2ac300e6d9c6259b679189fd107ff480deb92332844",
        positiveProofThrough:"2027-04-30",amenities:{sauna:true},
        amenityNotes:{sauna:"Helsingin kaupungin 16.12.2026 päivitetty talviuintipaikkaluettelo merkitsee Vartiokylän talviuintipaikan saunalliseksi. Sauna on venesatamassa erillinen palvelu. Varmista saunavuorojen ajankohta, käyttöehdot ja saatavuus erikseen ennen käyntiä."}},
      // Exact adopted city lease 1.10.2025–30.4.2027, changing container, immediate yard and allocated winter dock only. Current native club 2026–27 scope https://www.vrvk.fi/talviuinti-2024-2025 SHA 8949801990016ed920ba7dc81cfec04b8d2ecea40f0be21921e59ae64389c6dc at 2027-01-02T02:37:14.753Z; separate summertime Meridian kiosk and boat club rooms https://www.vrvk.fi/ SHA 8b1c11d7cb2d8cd418ef64734ac8badce1b6bec2e1776461b33fb912d8aba48e at 02:40:08.677Z. Existing independently verified nearby sauna preserved; no geofence-wide or rate inference, Dec20 trial expired.
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2025-014528/e36566fa-ece3-4ccf-9245-40b06cabe7f9?decision=e36566fa-ece3-4ccf-9245-40b06cabe7f9","sectionId":"fi-vartiokylan-talviuintipaikka-helsinki","checkedAt":"2027-01-02T02:37:13.081Z","digest":"1bcb6da1dfe667d7f045cb670bdb6fd16cd62e6b94b571a9a99540a2e356f54b","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Vartiokylän Ranta- ja Venekerhon talviuintikaudeksi 2026–2027 kaupungilta vuokraamassa pukukontissa, sen ja laiturin välisellä välittömällä piha-alueella sekä omalla talviuintilaiturilla ei ole kuntosalia. Venesataman erillinen saunapalvelu, muut kerhotilat ja ulkoilupalvelut ovat eri asia.","hotTub":"Vartiokylän Ranta- ja Venekerhon talviuintirannekkeen oma pukukontti- ja laiturikohde ei sisällä erillistä lämmintä poreallasta. Meriuinti ja venesataman erikseen tarjottava sauna ovat eri asioita; tieto ei koske muita yksityisiä palveluja.","cafe":"Vartiokylän Ranta- ja Venekerhon talviuintirannekkeen omassa pukukontissa ja laiturilla ei ole omaa kahvilaa. Rannalla erikseen toimiva kesäkioski Meridian sekä muut venesataman palvelut eivät kuulu tähän talviuintipalveluun."}},
    ]},
  {section:"fi-ohrasaaren-sauna-sysma",name:"Ohrasaaren sauna",code:"781",environment:"mixed",reservationOnly:true,
    address:"Ohrasaarentie 11, Sysmä",website:"https://sysma.fi/ohrasaari/",entries:[
      // Current exact municipality separates the island outdoor gym
      // and exercise route from this small independently bookable sauna.
      // Current site directly links its 2022 municipal use rules, describing
      // the basic sauna cabin, woodshed, swimming pier and outhouse.
      // https://sysma.fi/wp-content/uploads/files/62cd5a9cc910580dba00026b/Ohrasaaren_saunan_s__nn_t_2022_220712092700.pdf
      // 2027-01-01T14:54:55.777Z ba0bbb67b11b1037840c78a5898b69752cc73361fdec2d7cebae67540cd316b5
      // https://sysma.fi/ohrasaaren-ulkoilualue/
      // 2027-01-01T14:54:56.748Z 1968a55e8457cdcd30c144a08cd7637cf63364f78c24ee64234cce3817cb26e1
      {url:"https://sysma.fi/ohrasaari/",sectionId:"fi-ohrasaaren-sauna-sysma",
        checkedAt:"2027-01-01T14:54:55.766Z",digest:"e16ab450544a7a4fd7429459c3190de51e724968c2bbc76d4f76dcb52fffa685",
        negativeProofThrough:"2027-06-30",amenities:{gym:false},
        amenityNotes:{gym:"Kunnan saaripalvelukuvauksen ja saunan käyttösääntöjen perusteella varattavassa Ohrasaaren saunassa ei ole omaa yleisön sisäkuntosalia. Saarella on erillinen ulkokuntosali ja pururadan varrella kuntoiluvälineitä; nämä eivät ole saunamökin tiloja."}},
      // Exact complete municipal rented sauna/tupa/dock/WC and independent municipal local magazine p7 firsthand completed 2022 small sauna/tupa refurbishment. Prior
      // exact Ohrasaari outdoor gym independent of sauna. https://lahilehti.com/wp-content/uploads/2022/05/sykuti_2022_1.pdf SHA
      // ae5470cff542d49cf7d93ac4b9b2477f7860c6ea2909888ab820c6ec4d611db1
      {"url":"https://sysma.fi/ohrasaari/","sectionId":"fi-ohrasaaren-sauna-sysma","checkedAt":"2027-01-01T19:09:00.000Z","digest":"e16ab450544a7a4fd7429459c3190de51e724968c2bbc76d4f76dcb52fffa685","scoped116Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false,"cafe":false},"amenityNotes":{"hotTub":"Ohrasaaren omatoimisesti varattavan rantasaunan ja sen oman laiturin yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä; saaren muut palvelut ovat erillisiä.","cafe":"Ohrasaaren varattavassa omatoimisessa rantasaunassa ei ole kahvilapalvelua. Tieto koskee vain saunarakennusta ja sen tiloja, ei saaren muita toimijoita tai ulkoilupalveluja."}},
    ]},
  {section:"fi-kaunissaaren-niemen-sauna-helsinki",name:"Niemen sauna (Kaunissaari)",code:"091",environment:"indoor",
    address:"Kaunissaari, Helsinki",website:"https://www.kaunissaarenravintola.fi/uusi-sivu",entries:[
      // Exact city island inventory updated November 2026, operator comprehensive services + sauna rooms.
      // https://www.uunisaari.fi/sauna/
      // 2027-01-01T14:40:27.157Z c03f3ee60b274d8090e34ac2aaa2a80e4658f955d8d7b0d0cc49feb7b56b443d
      // https://www.uunisaari.fi/
      // 2027-01-01T14:40:27.308Z ba195fd1e0c83db87141fa5316d0fb0fb8cb87fa969bc72ad92781d048f25798
      {url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/kaunissaari",sectionId:"fi-kaunissaaren-niemen-sauna-helsinki",
        checkedAt:"2027-01-01T14:40:26.244Z",digest:"7ab128768e5dbe845661e13360090abb13b2a1588afc9d9f33f15345394bb4f0",negativeProofThrough:"2027-04-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin saaripalvelukuvauksen ja saunanpitäjän tilakuvauksen perusteella Niemen saunassa ei ole omaa yleisön omatoimikuntosalia. Tilat on tarkoitettu saunomiseen, peseytymiseen ja vilvoitteluun. Saaren muut ulkoilumahdollisuudet ovat erillisiä."}},
    ]},
  {section:"fi-kaunissaaren-perhesauna-helsinki",name:"Perhesauna (Kaunissaari)",code:"091",environment:"indoor",reservationOnly:true,
    address:"Kaunissaari, Helsinki",website:"https://www.kaunissaarenravintola.fi/uusi-sivu",entries:[
      // Exact city island inventory updated November 2026, operator comprehensive services + sauna rooms.
      // https://www.uunisaari.fi/sauna/
      // 2027-01-01T14:40:27.157Z c03f3ee60b274d8090e34ac2aaa2a80e4658f955d8d7b0d0cc49feb7b56b443d
      // https://www.uunisaari.fi/
      // 2027-01-01T14:40:27.308Z ba195fd1e0c83db87141fa5316d0fb0fb8cb87fa969bc72ad92781d048f25798
      {url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/kaunissaari",sectionId:"fi-kaunissaaren-perhesauna-helsinki",
        checkedAt:"2027-01-01T14:40:26.244Z",digest:"7ab128768e5dbe845661e13360090abb13b2a1588afc9d9f33f15345394bb4f0",negativeProofThrough:"2027-04-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin saaripalvelukuvauksen ja saunanpitäjän tilakuvauksen perusteella varattavassa Perhesaunassa ei ole omaa yleisön omatoimikuntosalia. Sauna, pesutila, pieni takkatila ja terassi ovat saunavarauksen tiloja; saaren muut ulkoilumahdollisuudet ovat erillisiä."}},
    ]},
  {section:"fi-uunisaaren-sauna-helsinki",name:"Uunisaaren sauna",code:"091",environment:"indoor",
    address:"Pohjoinen Uunisaari 2, 00140 Helsinki",website:"https://www.uunisaari.fi/sauna/",entries:[
      // Exact city island inventory updated November 2026, operator comprehensive services + sauna rooms.
      // https://www.uunisaari.fi/sauna/
      // 2027-01-01T14:40:27.157Z c03f3ee60b274d8090e34ac2aaa2a80e4658f955d8d7b0d0cc49feb7b56b443d
      // https://www.uunisaari.fi/
      // 2027-01-01T14:40:27.308Z ba195fd1e0c83db87141fa5316d0fb0fb8cb87fa969bc72ad92781d048f25798
      {url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/uunisaari",sectionId:"fi-uunisaaren-sauna-helsinki",
        checkedAt:"2027-01-01T14:40:26.890Z",digest:"6967c981b8344f3e4fb9197df67523ef631339816c7de943f392f4b32ac4ea98",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin saaripalveluiden ja ravintolan saunatilojen kuvauksissa Uunisaaren saunoissa ei ole omaa yleisön omatoimikuntosalia. Iso- ja Pikku-Uunin saunatilat ja terassit ovat saunan palveluja; tämä ei koske saaren muita ulkoilu- tai tapahtumamahdollisuuksia."}},
    ]},
  {section:"fi-haapajarven-uimahalli",name:"Haapajärven uimahalli",code:"069",environment:"indoor",
    address:"Ståhlberginkatu 10, 85800 Haapajärvi",website:"https://www.haapajarvi.fi/uimahalli",entries:[
      // Current exact indoor sports directory explicitly identifies the
      // pool basement as a bookable 69m² small group exercise room,
      // not the separate Monitoimitalo gym at Opintie 2.
      // https://www.haapajarvi.fi/palvelukanava/d4ec0712-cae8-4765-a910-23d008dc2c3c
      // 2027-01-01T14:33:26.774Z 65e5e6936e556f4e56180bfddc8f381acebcbce129509f92efd59cda00725757
      // Current full Ronkaala campus inventory expressly names pool and ice hall:
      // https://haapajarvi.fi/palvelukanava/a1bd3dbf-e362-4140-b0d7-660b7bbb341f
      // 2027-01-01T14:33:26.522Z d37ae985f7e2ba13f2aa83b0796886a423843665d5baa1e571f9449dada58784
      // Current owner pool address https://www.haapajarvi.fi/aukioloajat
      // 2027-01-01T14:33:27.039Z 8d7937dab1c65b2f88e7b6116db7355da60bd583938da1dac7f949a92b1f495a
      {url:"https://www.haapajarvi.fi/sisaliikuntapaikat",sectionId:"fi-haapajarven-uimahalli",
        checkedAt:"2027-01-01T14:33:26.174Z",digest:"21864a847acea0042cae6b94ac41ad8c406243de6fa1c76fa73db5ebf5873fa4",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin sisäliikuntapaikkaluettelon (tarkistettu 1.1.2027) perusteella uimahallin alakerrassa on pienryhmien erikseen varattava noin 69 m² liikuntatila ja kaksi pukuhuonetta, mutta ei omaa yleisön omatoimikuntosalia. Kunnan kuntosali on erillisessä Monitoimitalossa, Opintie 2. Tarkista kulku- ja varausehdot erikseen. Tieto ei ota kantaa liikuntatilan välineisiin tai ohjattuun toimintaan."}},
    ]},
  {section:"fi-porvoon-uimahalli",name:"Porvoon uimahalli",code:"638",environment:"indoor",
    address:"Linnankoskenkatu 2-6, 06100 Porvoo",website:"https://api.lipas.fi/v1/sports-places/505944",entries:[
      // Current exact owner complete other-room description explicitly
      // identifies the dry exercise hall as a group-instruction space.
      // City-wide 2026–27 programme names Kokonhalli/Urheiluhalli gym
      // activities separately. Those sites remain distinct municipal gyms.
      // https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntaa-ohjatusti-ja-omatoimisesti/
      // 2027-01-01T14:26:30.884Z d84484d81c0127f6f2f1bd6637990b47e112d61fc7d73c74967214cc2175a102
      // https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntatilat-ja-alueet/kokonhalli/
      // 2027-01-01T14:26:31.235Z 415a1f9ff9678c49f47240783d8f1a1201e0af573aa6d8760763b861b3a95990
      // https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntatilat-ja-alueet/varattavissa-olevat-sisaliikuntatilat/liikuntasalit/
      // 2027-01-01T14:26:32.407Z 9a15e5213821d6ec2928f0fbbc6b7ba0055537bce9089ba300b8240b35021f61
      // Exact current pool 2027-01-01T14:26:31.306Z a043e0a179b2664530d6e8fca0df8ee26785211fedc73f5138e97cde5abbae32
      // No weight equipment absence and no baby-swim inference.
      {url:"https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/porvoon-uimahalli/uimahallin-muut-tilat/",sectionId:"fi-porvoon-uimahalli",
        checkedAt:"2027-01-01T14:26:30.408Z",digest:"09345068f89c4d8cad7f9f007038c9e6d468404201841235e1c5f47576a67c68",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Porvoon uimahallin muiden tilojen esittelyn ja kaupungin 2026–2027 liikuntaryhmäohjelman (tarkistettu 1.1.2027) perusteella uimahallissa on ohjattujen ryhmäliikuntatuntien jumppasali, mutta ei omaa yleisön omatoimikuntosalia. Kuntosaleja on erillisissä Kokonhallissa ja Urheiluhallissa. Tarkista niiden käyttöehdot erikseen. Tieto ei ota kantaa jumppasalin välineisiin eikä estä osallistumista ryhmäliikuntaan."}},
    ]},
  {section:"fi-lylyn-pisara",name:"Lylyn Pisara",code:"849",environment:"indoor",address:"Lylyntie 30, 69410 Sykäräinen",website:"https://lylynpisara.fi/uimahalli-toholampi/",entries:[
      // Current owner explicitly describes the separate cold water pool,
      // corroborated by active three-basin site count LIPAS505898.
      // Restore existing seed record without making temperature claims.
      {url:"https://lylynpisara.fi/uimahalli-toholampi/",sectionId:"fi-lylyn-pisara",
        checkedAt:"2027-01-01T13:56:16.185Z",digest:"d0910be259e570318ea32d939e832d06db24f564a6ff0f1daecff81a529c43cd",namedPhysicalInventory:true},
  ]},

  ...lahtiExistingInventory,

  {section:"fi-vahajarven-rantasauna-eura",name:"Vähäjärven rantasauna",code:"050",environment:"mixed",
    address:"Äimäröntie 66, Honkilahti",website:"https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/",
    entries:[
      // Official Rural Network June2024 exact completed interview from
      // Honkilahden Vesat: the replaced pontoon-supported tower opened
      // late summer2023. Completed project final report confirms spring
      // diving inspection and bolts, no height/depth or 2027 permission.
      // https://maaseutuverkosto.fi/projects/hyppytorni/
      // reviewed 2027-01-01T13:43:03.033Z, 3cb57bb81252369e253d5826ed20d4b1155e39f6fafecd83435f3d913bd6daed.
      // Current exact municipal same beach/sauna, operator, address and
      // summer use 2026 confirmed 2027-01-01T13:42:12.361Z, fa0100232c2a8d650d527efd22c044ea6c8fe405d9f63eafed71aa47376143cc.
      // Municipal 2026 report confirms continued site operation/no major
      // investment/repair and every-spring underwater safety review:
      // https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem
      // reviewed 2027-01-01T13:43:02.709Z, c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241.
      {url:"https://maaseutu.fi/tarina/sukellus-syviin-vesiin-toi-vahajarven-rantasaunan-hyppytornin-takaisin/",sectionId:"fi-vahajarven-rantasauna-eura",
        checkedAt:"2027-01-01T13:42:12.445Z",digest:"aa72930eced68c2a68645bf74232119fa755fc6d795af98cd5fbd8870a2a273d",
        positiveProofThrough:"2027-06-30",amenities:{divingTower:true},
        amenityNotes:{divingTower:"Vähäjärven rantasaunan uimarannalle valmistui uusi ponttoonilla oleva hyppytorni loppukesällä 2023 Honkilahden Vesojen hankkeessa. Euran kunnan 1.1.2027 tarkistettujen tietojen mukaan sama uimaranta on kesäkäytössä. Tornin rappuset poistetaan talveksi ja turvallisuus tarkistetaan keväisin; varmista tornin käyttö ja rannan ohjeet kaudella. Tornin korkeutta tai veden nykyistä syvyyttä ei ole vahvistettu."}},
      // Current operator complete seasonal standing kiosk service, matching municipal identity and no major 2026 facility change as corroborated above.
      {"url":"https://www.honkilahdenvesat.com/vahajarvenrantasauna","sectionId":"fi-vahajarven-rantasauna-eura","checkedAt":"2027-01-01T22:06:07.172Z","digest":"d359009ab9a4dac6f96feac5c0bf01561183ba52ca399d39067ce1d6f3db703b","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"cafe":true},"amenityNotes":{"cafe":"Honkilahden Vesojen Vähäjärven rantasaunalla toimii saunan kesäaukiolojen mukaan kioski, jossa myydään suolaista ja makeaa syötävää sekä juotavaa. Kesän 2027 tarkkoja aukiolopäiviä ei ole vahvistettu; kioskia ei ole vahvistettu talvikaudelle."}},
    ]},

  {section:"fi-ilomantsin-uimahalli",name:"Ilomantsin uimahalli",code:"146",environment:"indoor",
    address:"Henrikintie 4, 82900 Ilomantsi",website:"https://api.lipas.fi/v1/sports-places/505817",
    entries:[
      // Municipality-authored official complete indoor services list all
      // two linked physical service locations (Liikuntahalli and Pogostan
      // alakoulu) and explicitly locates gym access in Liikuntahalli.
      // Separate municipal aquatic-service channels link swimming hall
      // and Tervaruukki beach. Both current exact PTV premises confirmed.
      // https://www.suomi.fi/palvelut/vesiliikunta-ilomantsin-kunta/a8f30ee1-b160-423a-be1c-9a9a40ba268c
      // 2027-01-01T14:20:46.988Z d99c574c0e83b8812a98536f2683e9e5adbbbefe95b1210221dcc21526c71217
      // https://www.suomi.fi/palvelut/palvelupiste/ilomantsin-liikuntahalli-ilomantsin-kunta/8e7af86d-f724-4eb1-8415-b883e37ca540
      // Updated 23.10.2026, reviewed 2027-01-01T14:21:35.972Z b63ef4d9ed321770b0716b01f94c2946b8584d45a6e2c32e41b2232f28b92bf1
      // https://www.suomi.fi/palvelut/palvelupiste/ilomantsin-uimahalli-ilomantsin-kunta/c3936276-0e1b-40b0-9f62-c433f35329ea
      // Reviewed 2027-01-01T14:21:36.306Z ded34214d4730c03f2018b9ca4b5ca93153d509594bfee9faf2443168553c067.
      // Current municipal general overview describes two buildings a walk
      // apart; municipal spring2026 public sports guide p10 agrees.
      // https://www.ilomantsi.fi/vapaa-aika/liikunta/
      // https://www.ilomantsi.fi/wp-content/uploads/2026/01/Voimaa-vanhuuteen_lehtinen-KEVAT-2026.pdf
      { url:"https://www.suomi.fi/palvelut/sisaliikuntapaikat-ilomantsin-kunta/d6fba2df-f138-459d-a8c9-af92c62136f9",sectionId:"fi-ilomantsin-uimahalli",
        checkedAt:"2027-01-01T14:20:46.692Z",digest:"bf5bb35c6b07e543d2d5617b7573b791efbe55560b63b72afaa231d869756c4d",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan sisäliikuntapalvelun ja erillisen vesiliikuntapalvelun kohdeluettelot tarkistettu 1.1.2027. Ilomantsin uimahallissa (Henrikintie 4) ei ole omaa yleisön kuntosalia. Kunnan kuntosali on erillisessä liikuntahallissa Pogostantie 13; varmista salin omat käyttöehdot. Tieto ei koske yksityisiä saleja tai mahdollisia muita huonetiloja."}},
      // Current municipality-authored PTV updated 31.8.2026 explicitly
      // describes five distinct pools including wading and whirlpool.
      // Active LIPAS505817 event2024-11-11 five typed basins total269m²,
      // same named wading and whirlpool dimensions/nominal temperatures.
      // The city's current page advertises 31.9°C, registry nominal32;
      // preserve the other three existing independently sourced values.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/ilomantsin-uimahalli-ilomantsin-kunta/c3936276-0e1b-40b0-9f62-c433f35329ea",
        sectionId:"fi-ilomantsin-uimahalli",checkedAt:"2027-01-01T13:36:04.723Z",
        digest:"ded34214d4730c03f2018b9ca4b5ca93153d509594bfee9faf2443168553c067",basinInventoryOnly:true},
    ]},

  {section:"fi-kumpulan-maauimala",name:"Kumpulan maauimala",code:"091",environment:"outdoor",
    address:"Allastie 1, 00560 Helsinki",website:"https://liikunta.hel.fi/fi/pages/liikuntapaikat/uimahallit",
    entries:[
      // Current exact owner lists four physical basins, corroborated by
      // active LIPAS 98177, event 2026-12-02, count4/793m². No separate
      // warm whirlpool within this seasonal outdoor pool inventory.
      {url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/kumpulan-maauimala",
        sectionId:"fi-kumpulan-maauimala",checkedAt:"2027-01-01T13:28:07.165Z",digest:"46f9f256a2eede9fa808751d0748690e919aba1cb136a64575717b940ff499fd",
        outdoorInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Helsingin kaupungin ja LIPASin 1.1.2027 tarkistamien tietojen mukaan Kumpulan maauimalassa on neljä allasta: 25 m:n uima-allas, lastenallas, kahluuallas ja hyppyallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee maauimalan kesäkäyttöä, ei uima-altaiden aukioloa tai hierontavarusteita."}},
    ]},
  {section:"fi-uimastadion-maauimala",name:"Uimastadion / Maauimala",code:"091",environment:"outdoor",
    address:"Hammarskjöldintie 5, 00250 Helsinki",website:"https://palvelukartta.hel.fi/fi/unit/41047",
    entries:[
      // Current owner describes four named swimming pools; active LIPAS
      // 98185 count5 does not reconcile with this partial list. Add
      // only three independently named omissions, no negative/count.
      {url:"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/maauimalat/uimastadion",
        sectionId:"fi-uimastadion-maauimala",checkedAt:"2027-01-01T13:28:07.220Z",digest:"8a9780ef4f94c3c555327e24227f201ecb742c0b3bf4e58ccc83218497a2add6",
        outdoorInventory:true},
    ]},
  {section:"fi-porin-maauimala",name:"Porin maauimala",code:"609",environment:"outdoor",
    address:"Metsämiehenkatu 8, 28500 Pori",website:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/",
    entries:[
      // Current owner complete outdoor facility (three pools, tower, slide, saunas
      // and changing rooms) and distinct public city gym catalogue.
      // https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/liikuntahallit/kuntosalit/
      // 2027-01-01T15:19:18.848Z 1410db6086e870acfbcf94e025f2b446c4600ade30d7332b1c2960dc8fe8c6ea
      {url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/",sectionId:"fi-porin-maauimala",
        checkedAt:"2027-01-01T15:16:55.604Z",digest:"93de62c64e60f6a29b5e0995c11e5ba662b387fd69a2e17e1b1dfde7c810127d",
        scoped105Amenity:true,negativeProofThrough:"2027-06-30",amenities:{"gym":false},
        amenityNotes:{"gym":"Porin maauimalan tila- ja palvelukuvauksen sekä kaupungin kuntosaliluettelon perusteella maauimala ei sisällä omaa yleisön omatoimikuntosalia sisätiloissa. Kuntosalit ovat erillisissä liikuntapaikoissa. Tieto ei koske ulkokuntoilua tai muita liikuntapaikkoja."}},
      // Owner's three ordinary swimming basins total 1425m² exactly;
      // active LIPAS98163 event 2026-10-19 confirms count3/1425m².
      // City's 17.6.2026 article separately identifies the slide catch
      // basin (not a whirlpool): reviewed 2027-01-01T13:29:09.284Z
      // https://www.pori.fi/uutinen/maauimalan-vesiliukumaki-on-toistaiseksi-suljettu-bakteeriloydoksen-takia/17/06/2026/
      // bb91e27629ce21077577bb988563bbc1391bcd6253628ea6ac63fc595e85f692.
      {url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/maauimala/",
        sectionId:"fi-porin-maauimala",checkedAt:"2027-01-01T13:28:26.475Z",digest:"93de62c64e60f6a29b5e0995c11e5ba662b387fd69a2e17e1b1dfde7c810127d",
        outdoorInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Porin kaupungin ja LIPASin 1.1.2027 tarkistamien tietojen mukaan maauimalan kolme varsinaista uima-allasta ovat 50 m:n iso allas ja kaksi lastenallasta. Vesiliukumäellä on lisäksi alastuloallas. Erillistä lämmintä poreallasta tai poreammetta ei ole; tieto ei koske liukumäen aukioloa tai hierontavarusteita."}},
    ]},
  {section:"fi-tampereen-maauimala",name:"Tampereen Maauimala",code:"837",environment:"outdoor",
    address:"Joukahaisenkatu 7 B, 33540",website:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala",
    entries:[
      // Complete outdoor municipal facility and explicit separate entrance/ticket.
      // https://www.tampere.fi/liikunta/liikunnan-verkkokaupan-ohjeet
      // 2027-01-01T15:19:18.777Z 8bd35cf7bc395c7f923667d09a2c6da9e102d01c8883226f31f045cc8a42d123
      // https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-uintikeskus
      // https://www.tampere.fi/liikunta/liikuntapaikat/kuntosalit-ja-ulkokuntosalit?page=0
      {url:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala",sectionId:"fi-tampereen-maauimala",
        checkedAt:"2027-01-01T15:16:54.769Z",digest:"b723ecab720fe8ed11af196e59ef83a22fc3651a22628a60eb3f1b43dbac4358",
        scoped105Amenity:true,negativeProofThrough:"2027-06-30",amenities:{"gym":false},
        amenityNotes:{"gym":"Tampereen maauimalassa ei ole omaa yleisön omatoimikuntosalia sisätiloissa. Viereisen uintikeskuksen kuntosali on erillinen palvelu. Kaupungin mukaan molemmissa uimalaitoksissa käyntiin tarvitaan yhdistelmälippu; kuntosalin käyttöehdot tarkistettava erikseen."}},
      // Current city explicitly enumerates all four pools; active LIPAS
      // 602802 event2024-06-06 count4, same exact venue. City's current
      // nominal temperatures 30 children, 27 other pools, 7 cold pool
      // where present; no nominal-temperature transfer between basins.
      // https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hyva-tietaa-uimahallien-ja-maauimalan-kaytosta
      // Reviewed 2027-01-01T13:29:08.714Z, b0ef0dc8a815d01f518d342d2d3ea2b1701f2a67910207d168be1ba0f52e917e.
      {url:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala",
        sectionId:"fi-tampereen-maauimala",checkedAt:"2027-01-01T13:28:07.376Z",digest:"b723ecab720fe8ed11af196e59ef83a22fc3651a22628a60eb3f1b43dbac4358",
        outdoorInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Tampereen kaupungin ja LIPASin 1.1.2027 tarkistamien tietojen mukaan maauimalassa on neljä allasta: 50 m:n uintiallas, lastenallas, kahluuallas ja hyppyallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee maauimalaa, ei viereisen uintikeskuksen sisäaltaita tai yksittäisten varusteiden käyttöä."}},
    ]},

  {section:"fi-ahveniston-maauimala",name:"Ahveniston maauimala",code:"109",environment:"outdoor",
    address:"Olympiakatu 18-20, 13130 Hämeenlinna",website:"https://api.lipas.fi/v1/sports-places/515409",
    entries:[
      // Current operator exact outdoor pool and heritage city building inventory
      // of the completed 2014 protected-site refurbishment, separate city gyms.
      // https://www.hameenlinna.fi/asuminen-ja-ymparisto/puistot-ja-metsat/puistojen-esittely/ahveniston-olympiapuisto/
      // 2027-01-01T15:19:18.425Z ec78a221653654c4688a73096fae5b3bfcc1cf44b681ddd94e77af1d50c51557
      // https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/liikunta/hameenlinnan-liikuntahallit-oy/liikuntapaikat/liikuntahallit-ja-salit/kuntosalit/
      // 2027-01-01T15:21:50.607Z 2ee1a888b580388ed3940e1e943d9bc81ecd2d7500bf21dac94b17f26b4f360a
      // https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/luonto-ja-ulkoilu/liikuttavat-luontokohteet/ahvenisto/ahveniston-aktiviteetit/
      {url:"https://www.appara.fi/ahveniston-maauimala",sectionId:"fi-ahveniston-maauimala",
        checkedAt:"2027-01-01T15:16:54.478Z",digest:"dc15ddd403f212f0b5cd414834ea8c525f07d8466044442236956d962a6781ce",
        scoped105Amenity:true,negativeProofThrough:"2027-06-30",amenities:{"gym":false},
        amenityNotes:{"gym":"Ahveniston maauimalan ja sen rakennusten nykyisen palvelukuvauksen perusteella maauimalassa ei ole omaa yleisön omatoimikuntosalia sisätiloissa. Ahveniston ulkoilureitit ja kuntoportaat sekä kaupungin kuntosalit ovat erillisiä palveluja."}},
      // Direct operator explicitly describes ONE large 26°C pool. Current
      // city tourism updated13.10.2026 corroborates same one:
      // https://www.hameenlinna.fi/matkailukohteet/ahveniston-maauimala/
      // checked 2027-01-01T13:31:32.148Z, a7a1a89c843e4cbc4b52241ec043af039b407ac49c67cb5f366d6a1f457ad515.
      // Active LIPAS515409 event2026-12-22 count1/900m² nominal25.
      // Preserve source discrepancy and do not transfer adjacent lake sauna.
      {url:"https://www.appara.fi/ahveniston-maauimala",sectionId:"fi-ahveniston-maauimala",priorListing:true,
        checkedAt:"2027-01-01T13:31:32.096Z",digest:"dc15ddd403f212f0b5cd414834ea8c525f07d8466044442236956d962a6781ce",
        outdoorInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Apparan Elämyskeskuksen ja Hämeenlinnan kaupungin 1.1.2027 tarkistamien tietojen mukaan maauimalassa on yksi suuri 50 m:n allas, jonka ilmoitettu lämpötila on noin 26 °C (LIPASissa 25 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee maauimalaa, ei erillistä rantasaunaa tai järviuintia."}},
      // Current exact Appara pool own dressing/shower rooms and current distinct lake sauna explicitly reserved separately: https://www.appara.fi/ahveniston-rantasauna
      // SHA fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f and current city independent full activity listing
      // https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/luonto-ja-ulkoilu/liikuttavat-luontokohteet/ahvenisto/ahveniston-aktiviteetit/ SHA b893739f758ce8facf5231e5ddf91119888bd0957885b6ad4d395047869a96a9.
      // Independent firsthand https://www.lahtoportti.fi/ahvenisto-sahkomaastopyorat-vuokraus/ SHA 1c059e1c7e7a1e2c7993cbc496e97f80ea666aa67ae4e3e1f7e7058845d22e5d confirms separate lakeside layout and changing rooms at shore sauna, not pool.
      // Heritage completed same exact configuration previously checked. No transfer or denial of separate Appara lake sauna.
      {"url":"https://www.appara.fi/ahveniston-maauimala","sectionId":"fi-ahveniston-maauimala","checkedAt":"2027-01-01T21:23:55.259Z","digest":"dc15ddd403f212f0b5cd414834ea8c525f07d8466044442236956d962a6781ce","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"sauna":false},"amenityNotes":{"sauna":"Ahveniston maauimalassa on omat pukuhuoneet ja suihkutilat, mutta ei maauimalan omaa yleisösaunaa. Apparan erillinen rantasauna sijaitsee Ahvenistonjärven rannalla, ja sen saunavuorot varataan erikseen. Tieto ei koske rantasaunan käyttöä."}},
    ]},
  {section:"fi-otanmaen-maauimala",name:"Otanmäen maauimala",code:"205",environment:"outdoor",
    address:"Rullaajantie 4, 88200 OTANMÄKI",website:"https://kajaani.fi/kulttuuri-ja-liikunta/liikunta/ulkoliikuntapaikat/otanmaen-maauimala/",
    entries:[
      // Exact current city main25 and child depth0.2–1.0; active
      // LIPAS98172 event2026-01-30 count2/330m² nominal26. Actual
      // outdoor temperature varies according to city's 2024 notice;
      // no current measured or child nominal value is inferred.
      // https://kajaani.fi/tiedotteet/otanmaen-maauimalan-veden-lampotilasta/
      // checked 2027-01-01T13:31:56.482Z, e2b503e402fc8b9c1f51660db796fad49cb39edfd9d2d9e55705285f00c0159f.
      {url:"https://kajaani.fi/kulttuuri-ja-liikunta/liikunta/ulkoliikuntapaikat/otanmaen-maauimala/",sectionId:"fi-otanmaen-maauimala",
        checkedAt:"2027-01-01T13:31:32.413Z",digest:"f663b89b5c47fd1f1126d6a159881605f61504227a6f3200590aea77f805b070",
        outdoorInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Kajaanin kaupungin ja LIPASin 1.1.2027 tarkistamien tietojen mukaan maauimalassa on 25 m:n pääallas ja 0,2–1,0 m syvä lastenallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Ulkoaltaan todellinen lämpötila vaihtelee; tarkista se uimalasta."}},
    ]},

  {section:"fi-siilashallin-uimahalli",name:"Siilashallin uimahalli",code:"758",environment:"indoor",
    address:"Siilastie 20, 99600 SODANKYLÄ",website:"https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/liikunta/sisaliikuntapaikat/",
    entries:[
      // Onsite March 2026 event organizer explicitly identifies exact
      // Siilastie20 sports hall and available washrooms/saunas and pool.
      // Current exact municipality public swim venue corroborates identity
      // and use of the same pool, not sauna admission inclusion/availability.
      // https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/liikunta/sisaliikuntapaikat/
      // Checked 2027-01-01T13:19:06.711Z, 5c36295c15cc427b774ead96a20632b1940f34a0c849dc03506968325f65000e.
      {url:"https://lappi.metsastajaliitto.fi/kilpailut/hirvenhiihdon-sm-kilpailut-2026/kilpailuohjeet",
        sectionId:"fi-siilashallin-uimahalli",checkedAt:"2027-01-01T13:19:06.553Z",
        digest:"98e5de2d19542fedb6619b61f13c2747462120ecce27deedfd7e7e2cc8e09fbe",
        positiveProofThrough:"2027-03-31",amenities:{sauna:true},
        amenityNotes:{sauna:"Siilashallissa oli 13.–15.3.2026 järjestetyn tapahtuman järjestäjän mukaan puku- ja pesutilojen yhteydessä saunat sekä uimahalli. Sodankylän kunnan 1.1.2027 tarkistama sivu vahvistaa saman uimahallin nykyisen yleisöuintikäytön. Varmista sauna- ja kulkuoikeus omalle uintivuorollesi; saunan aukioloa tai sisältymistä uintimaksuun ei ole vahvistettu."}},
    ]},


  {section:"fi-haukiputaan-uimahalli-vesi-jatuli",name:"Haukiputaan uimahalli Vesi-Jatuli",code:"564",environment:"indoor",
    address:"Jokelantie 20, 90830 Haukipudas",website:"https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli",
    entries:[
      // Current exact Oulu pool owner lists five entirely named basins;
      // city Jatuli activity centre profile corroborates total five.
      // https://www.ouka.fi/sisaliikuntapaikat/jatulin-liikuntakeskus
      // Checked 2027-01-01T13:12:20.775Z, 5068b77dd411950fee0d0f0df2bb0ab71c915a4837f652f52d1ec7cacd7e5ddc.
      // Current cold basin nominal6–14°C and depth1.1; preserve four
      // registry basins, no classification of warm multipurpose bubble seat.
      {url:"https://www.ouka.fi/uimahallit/uimahalli-vesi-jatuli",sectionId:"fi-haukiputaan-uimahalli-vesi-jatuli",
        checkedAt:"2027-01-01T13:12:20.738Z",digest:"37ae041ef7e81fba5e5dbbaeb2090b221559f067f818f3823bf51371cbb57603",
        basinInventoryOnly:true},
    ]},
  {section:"fi-raatin-uimahalli",name:"Raatin uimahalli",code:"564",environment:"indoor",
    address:"Raatintie 2, 90100 OULU",website:"https://www.ouka.fi/uimahallit/raatin-uimahalli",
    entries:[
      // Kaleva's public headline and lead 27.9.2024 (not paid contents):
      // https://www.kaleva.fi/oulun-uimahyppaajat-jaavat-vuosiksi-ilman-hyppytor/11345835
      // City stays without fixed diving tower after Raksila, Raatti
      // gets 1m springboard, higher does not fit. The public lead
      // attributes installation of the board to the city's facility manager,
      // not the headline's wording. Current city five-basin exact profile
      // verifies installation in deep pool, public use Mo/Thu/Sat.
      // Current local diving club corroborates all groups train at Raatti.
      // https://www.oulunuinti.fi/uimahypyt/
      // Checked 2027-01-01T13:12:21.098Z, 002f31c2ca98bea5d79480421247097bf5b5da575eb86cefff9abb17e75c4d58.
      {url:"https://www.ouka.fi/uimahallit/raatin-uimahalli",sectionId:"fi-raatin-uimahalli",
        checkedAt:"2027-01-01T13:12:20.806Z",digest:"a387d22ca5c471e5f9752d913bb6092fc52f298a735453aa2b3a5ad51b8ce8d5",
        negativeProofThrough:"2027-06-30",amenities:{divingTower:false},
        amenityNotes:{divingTower:"Raatin uimahallissa on metrin ponnahduslauta, ei kiinteää hyppytornia. 27.9.2024 julkaistun Kalevan uutisen mukaan korkeampi hyppypaikka ei mahdu halliin. Kaupungin 1.1.2027 tarkistaman sivun mukaan ponnahduslaudan yleisövuorot ovat ma ja to klo 17–18 sekä la klo 14–15. Tarkista mahdolliset poikkeukset kaupungilta."}},
    ]},


  {section:"fi-eskolan-maauimala",name:"Eskolan maauimala",code:"217",environment:"outdoor",
    address:"Leppilammentie 9, 69150 Eskola",website:"https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/",
    entries:[
      // City 16.1.2025 safety self-monitoring §7 p22 lists the complete
      // physical buildings at Leppilammentie9; the current city site
      // profile updated 12.5.2026 repeats exactly dressing huts, docks,
      // fixed diving tower and WC. Same named site, distinct from
      // Leppilampi; city sports directory also uses Leppilammentie11.
      // https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/
      // Checked 2027-01-01T13:09:13.139Z, 86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd.
      // https://kannus.fi/vapaa-aika/liikunta/liikuntapaikat-ja-tilat/
      // Checked 2027-01-01T13:09:14.271Z, 003a8c6d46c7b980386ada2bf80fe38a37570a429b005e361bddc967ad9b8763.
      {url:"https://kannus.fi/wp-content/uploads/2025/01/Turvallisuusasiakirja-2025.pdf",sectionId:"fi-eskolan-maauimala",
        checkedAt:"2027-01-01T13:09:11.277Z",digest:"a5ce7895ca268fff048f07dccc22f582592c3c0558486e3248f6fd21e18dbe7b",pdf:true,
        negativeProofThrough:"2027-05-31",amenities:{sauna:false},
        amenityNotes:{sauna:"Kannuksen kaupungin 16.1.2025 turvallisuusasiakirjan ja 12.5.2026 päivitetyn uimapaikkasivun (tarkistettu 1.1.2027) mukaan kaupungin Eskolan maauimalan rakennuksiin kuuluvat uimakopit, laiturit, hyppytorni ja WC; kaupungin uimapaikalla ei ole saunaa. Tieto ei koske muita tai yksityisiä saunoja lähialueella."}},
      // Current exact public city's complete building and equipment list repeats the 16.1.2025 safety self-monitoring p22 above, with dressing huts, docks, tower, WC and ordinary benches/rings.
      // Separately named nearby theatre's intermission cafe https://visitkannus.fi/aktiviteetti/eskolan-kesateatteri/ SHA 76fe979758d7ca771dae4557fff86ac5087bb6d7773fa807cd2ed551b94f961d;
      // official exact 2026 theatre event https://kannus.fi/40vuotta/ SHA 72d7b1358acfae5e7966329c885fd4da04118f09552421836773f3b3482ef20c confirms Leppilammentie8, distinct from pool9/11.
      // Preserve separately operated theatre/catering and outdoor recreation; no general denial or 2027 dates.
      {"url":"https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/","sectionId":"fi-eskolan-maauimala","checkedAt":"2027-01-01T21:26:44.878Z","digest":"86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"hotTub":false,"cafe":false},"amenityNotes":{"hotTub":"Eskolan kaupungin maauimalan tavallisessa uintikäytössä ei ole erillistä lämmintä poreallasta. Kunnan tarkistettu rakennus- ja varusteluettelo koskee omaa avointa uintipaikkaa, ei muita lähialueen kohteita.","cafe":"Eskolan maauimalan omissa rakenteissa ei ole varsinaista kahvilaa tai kioskia. Viereisen Eskolan kesäteatterin erillinen väliaikakahvila (Leppilammentie 8) on teatteripalvelu; tarkista sen tapahtuma-ajat erikseen."}},
      // Exact full ordinary maauimala 2025 safety/current municipal inventory as above. Independently verified active LIPAS https://api.lipas.fi/v2/sports-sites/98174 SHA256 e9f80edd73cddc86bb7c90bff179ecbf6a8c6a81402cb687b9382eb5265ec8f6 checked 2027-01-02T00:13:25.986Z exact current Leppilammentie 11 point and status. Municipal separate gym directory above and current municipal destination https://kannus.fi/matkailu/ohjelmapalvelut/ SHA256 552033db38e192b2676c26b73276ecb69c8d386c22488ca83ff92e2dca50046c checked 2027-01-01T21:26:47Z locates KitinVapari gym at Liikuntatie2, separately Eskolan maauimala. Current municipal tourism https://visitkannus.fi/kesavinkit-2026/ SHA256 9f2f5e78655f2ac5fcf539a04d1ff3de832dfcd4df31f980142133dca2a0dd5e checked 2027-01-01T21:26:49Z explicitly separate completed river market park outdoor gym. Do not extend to nearby outdoor activities.
      {"url":"https://kannus.fi/asuminen-ja-ymparisto/kadut-tiet-ja-yleiset-alueet/uimapaikat/","sectionId":"fi-eskolan-maauimala","checkedAt":"2027-01-01T21:26:44.878Z","digest":"86a686ef5b2dda28cd08f3f605a50b03643fa42c05aebe34d2d86c9b5f354abd","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false},"amenityNotes":{"gym":"Eskolan kaupungin maauimalan omassa uintipaikassa ei ole erillistä kuntosalia tai ulkokuntosalia. Kunnan liikuntapaikkaluettelossa Eskolan koulun lähiliikunta-alue (Koulutie 3) ja KitinVaparin kuntosali (Liikuntatie 2) ovat erillisiä kohteita. Myös torin rantapuiston ulkokuntosali on eri paikka; tämä tieto koskee vain maauimalaa."}},
    ]},


  {section:"fi-oriveden-uimahalli",name:"Oriveden uimahalli",code:"562",environment:"indoor",
    address:"Koulutie 3, 35300 Orivesi",website:"https://orivesi.fi/asukkaalle/liikunta/uimahalli/",
    entries:[
      // City's 17 Oct 2025 building technical census §§5.8.2 and 5.9.2
      // explicitly distinguishes existing separate Uimahalli and
      // Liikuntahalli. Current city service pages independently confirm
      // pool building Koulutie3 and separate gym Kääjäntie4; compatible
      // tickets except morning single entry, not guaranteed two entries.
      // https://orivesi.fi/asukkaalle/liikunta/uimahalli/
      // Checked 2027-01-01T13:04:08.397Z, 61cff9a0bfd412d1eb0a19133194bd867587b6713ac89c671a2ecade74208127.
      // https://orivesi.fi/asukkaalle/liikunta/liikuntahalli/
      // Checked 2027-01-01T13:04:08.822Z, 3420944d6bf98ad71fdeaddb06ee66004cac9e4d2cc9e208c0172c5d078ffcee.
      { url:"https://orivesid10.oncloudos.com/kokous/2026494-4-17734.PDF",sectionId:"fi-oriveden-uimahalli",
        checkedAt:"2027-01-01T13:04:08.985Z",digest:"d0143d15c8c7aef480cc1d2ee85cab01088a4a91fcc1af35ee3d5f27ef380d9d",pdf:true,
        negativeProofThrough:"2027-06-30",amenities:{gym:false},
        amenityNotes:{gym:"Kuntosali sijaitsee eri rakennuksessa Oriveden liikuntahallilla, Kääjäntie 4. Uimahallin rakennuksessa (Koulutie 3) ei kaupungin nykytilakuvauksen mukaan ole omaa kuntosalia. Kaupungin 1.1.2027 tarkistettujen sivujen mukaan uimahallin lipputuotteet käyvät myös liikuntahallilla, paitsi aamu-uinnin kertamaksu. Tarkista erillisen käynnin ehdot; tieto ei tarkoita kahta käyntiä yhdellä kertalipulla."} },
    ]},

  {section:"fi-kampin-liikuntakeskuksen-uima-allas",name:"Kampin liikuntakeskuksen uima-allas",
    code:"091",environment:"indoor",reservationOnly:true,address:"Malminkatu 3, 00100 Helsinki",
    website:"https://palvelukartta.hel.fi/fi/unit/45928",
    entries:[
      // City's 24 Feb 2026 adopted opinion describes the complete EXISTING
      // five-floor facility (two activity halls, pool and support spaces),
      // expressly no individual entry/independent exercise. The city's
      // current exact PTV profile repeats the restriction and two halls.
      // https://www.suomi.fi/palvelut/palvelupiste/kampin-liikuntakeskus-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/677e9f86-ef42-42d6-aaaf-033abd06224e
      // Reviewed 2027-01-01T13:02:02.180Z, 672a3dca7636737968a695d35f09a517345e57d3b89da264ae377c7ac42b10f1.
      { url:"https://paatokset.hel.fi/fi/asia/hel-2026-000565",sectionId:"fi-kampin-liikuntakeskuksen-uima-allas",
        checkedAt:"2027-01-01T13:02:01.497Z",digest:"703e2ac1e0de912b2fc186ccef2b1d424fe03b85e745e1213a7b6451f209adfd",
        negativeProofThrough:"2027-05-31",amenities:{gym:false},
        amenityNotes:{gym:"Helsingin kaupungin nykytilakuvauksen mukaan Kampin liikuntakeskuksessa on kaksi liikuntasalia ja allasosasto, ei erillistä yleisökuntosalia. Yksittäistä sisäänpääsyä tai vapaaharjoittelua ei ole; ryhmien ja seurojen varatut liikuntavuorot ovat erikseen. Tarkistettu 1.1.2027, ennen suunniteltua peruskorjausta."},
        plannedNotice:{from:"2027-01-01",ongoing:true,
          text:"Helsingin kulttuuri- ja vapaa-aikalautakunnan 24.2.2026 lausunnossa Kampin liikuntakeskuksen arvioitu rakennustöiden aikainen sulku on kesäkuu 2027 – elokuu 2028. Tarkkoja sulkemis- tai avaamispäiviä ei ole vahvistettu; tarkista aikataulu kaupungilta. Tämä ei ole nykyinen sulkuilmoitus."} },
    ]},

  {section:"fi-saariselan-sauna",name:"Saariselän Sauna",code:"148",environment:"mixed",
    address:"Koivupolku 1, 99830 Saariselkä",website:"https://www.saariselkavillas.fi/saariselansauna/",
    entries:[
      // Current exact owner's public fell-spa inventory identifies
      // the indoor lounge Drop whirlpool and separate outdoor cold
      // plunge; English owner and public product confirm same site.
      // No model, dimensions or numerical temperature published;
      // do not transfer the private villas' individual tubs.
      {url:"https://www.saariselkavillas.fi/saariselansauna/",sectionId:"fi-saariselan-sauna",
        checkedAt:"2027-01-01T12:47:28.952Z",digest:"7a49af7378bda23622b08f468e4e59c5c7fb5423c727a14cb7403b510b86c774",
        inventory:[],pools:[
          {name:"Drop-poreallas",kind:"leisure",add:true},
          {name:"Kylmäallas ulkona",kind:"leisure",add:true}
        ]},
      // Current exact owner complete named public standalone sauna rooms and water facilities; independent Oct30 2026 on-site operator manager interview native 200
      // exact article title and full visible text confirms same property/current same two pools and terraces
      // https://www.saariselansanomat.fi/artikkeli/saariselan-sauna-tarjoaa-tunturiloylyja-kaikille-kylmaaltaaseen-paasee-pulahtamaan-myos-talvipakka. No unsupported
      // native fingerprint for independent article; direct owner canonical digest only. Preserve current separate villas, both basins and all existing hours.
      {"url":"https://www.saariselkavillas.fi/saariselansauna/","sectionId":"fi-saariselan-sauna","checkedAt":"2027-01-01T18:05:00.000Z","digest":"7a49af7378bda23622b08f468e4e59c5c7fb5423c727a14cb7403b510b86c774","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Saariselän Saunan omassa nykyisessä yleisösaunassa ei ole erillistä omatoimista kuntosalia. Saunaa, pore- ja kylmäallasta sekä pukutiloja ja maisematerassia koskeva palvelu on erillinen Saariselkä Villas -majoituksesta ja muusta alueen liikunnasta."}},
      // Exact current native owner complete named public standalone sauna rooms and water facilities as already verified below, with independent 30 Oct2026 native on-site operator interview same property/current same two pools and terraces. Original receipt date preserved, not re-fetched or artificially restamped.
      {"url":"https://www.saariselkavillas.fi/saariselansauna/","sectionId":"fi-saariselan-sauna","checkedAt":"2027-01-01T12:47:28.952Z","digest":"7a49af7378bda23622b08f468e4e59c5c7fb5423c727a14cb7403b510b86c774","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Saariselän Saunan oman yleisösaunan kaksi allasta ovat sisällä oleva Drop-poreallas ja erillinen kylmäallas ulkona. Tässä saunakokonaisuudessa ei ole kiinteää uimahyppytornia. Saunan maisematerassit ja erilliset Saariselkä Villas -majoitukset eivät muuta tätä rajausta; altaiden mittoja tai lämpötiloja ei vahvisteta."}},
    ]},


  {section:"fi-arctic-forest-spa-rovaniemi",name:"Arctic Forest Spa",code:"698",environment:"mixed",reservationOnly:true,
    address:"Ketavaarantie 21, 96900 Rovaniemi",website:"https://invisibleforestlodge.com/fi/kylpyla",
    entries:[
      // Current exact owner's detailed English facility inventory
      // explicitly names four outdoor hot tubs and the separate warm
      // outdoor Blue Lagoon pool; all in every shared spa experience.
      // Native Finnish venue and https://invisibleforestlodge.com/blue-lagoon
      // independently confirm the same named public outdoor lagoon.
      // No numerical water temperature/dimensions were published.
      {url:"https://invisibleforestlodge.com/invisible-spa",sectionId:"fi-arctic-forest-spa-rovaniemi",
        checkedAt:"2027-01-01T12:43:48.574Z",digest:"b8e9be0411115be320d3ed5699de0a20fb9562023e2ca7cf0c2cc1a11814dc67",
        inventory:[],pools:[
          {name:"Blue Lagoon -lämmin ulkoallas",kind:"leisure",add:true},
          {name:"Ulkoporeammeet",kind:"leisure",quantity:4,add:true}
        ]},
    ]},


  {section:"fi-oltermannikeskuksen-uima-allas",name:"Oltermannikeskuksen uima-allas",
    code:"091",environment:"indoor",reservationOnly:true,address:"Oltermannintie 8, 00620 Helsinki",website:"https://oltermanni.fi/tilat/",
    entries:[
      // Current exact owner's rental premises inventory describes one
      // swimming pool, sauna, gym and exercise hall; active LIPAS506037
      // (2025-08-13) explicitly one pool, area83.75m²=16.75x5,
      // nominal29°C, depth0.8–1.6m. Independent current venue-specific
      // FitPit swim-school schedule and city-published aqua exercise
      // programme confirm instructional use, not unrestricted public.
      {url:"https://oltermanni.fi/tilat/",sectionId:"fi-oltermannikeskuksen-uima-allas",checkedAt:"2027-01-01T12:36:51.534Z",
        digest:"fcefd750089dea47057cb22cfa986c2c6b852b30a129a64e58d121b7fa342016",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Oltermannikeskuksen nykyisen tilavuokrauskuvauksen (tarkistettu 1.1.2027) sekä LIPASin 13.8.2025 allastietojen mukaan varattavissa allastiloissa on yksi 16,75 m:n uima-allas (nimellislämpötila 29 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Altaan käyttö edellyttää ensiapu- ja vesipelastuskoulutuksen saaneen henkilön läsnäoloa."}},
    ]},

  {section:"fi-viola-kodin-uima-allas",name:"Viola-kodin uima-allas",code:"837",environment:"indoor",
    reservationOnly:true,address:"Juhlatalonkatu 4, 33100 Tampere",website:"https://api.lipas.fi/v1/sports-places/525517",
    entries:[
      // Exact current organizer TaTU explicitly says ONE 12m basin,
      // depth1.1–1.5m, exact Juhlatalonkatu4. Active LIPAS525517
      // (2026-04-22) explicitly one 12x5m, area60m², nominal29°C,
      // same rental scope. No generic public access or jets claim.
      {url:"https://tatu.fi/uintipaikat/",sectionId:"fi-viola-kodin-uima-allas",checkedAt:"2027-01-01T12:38:05.449Z",
        digest:"da23eb22b2aae4aaf1ea20cefd0316e6d0fec1f63571acbeb577deeb42e2681a",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"TaTU Tampereen nykyisen uintipaikkakuvauksen (tarkistettu 1.1.2027) sekä LIPASin 22.4.2026 allastietojen mukaan Viola-kodin varattavissa allastiloissa on yksi 12 m:n uima-allas (nimellislämpötila 29 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Käyttö järjestetyillä tai varatuilla vuoroilla."}},
    ]},


  {section:"fi-ulvilan-uimahalli",name:"Ulvilan uimahalli",code:"886",environment:"indoor",
    address:"Pappilantie 2, 28450 VANHA-ULVILA",website:"https://www.ulvila.fi/palvelut-ja-asuminen/vapaa-aikapalvelut/liikuntapalvelut/kaskelotti/",
    entries:[
      // City-authored PTV explicitly counts all four physical basins,
      // updated 24.7.2026, the same day as LIPAS v2 506002 active
      // exact count4/area417.1m²=225+150+34+8.1. Current exact
      // municipal facility site names main and multipurpose basins:
      // https://ulvila.fi/vapaa-aika-ja-hyvinvointi/uimahalli-kaskelotti/
      // Registry complete typed inventory: 25m main, 25m multipurpose,
      // 7.5m teaching, 3.5m paddling all nominal28°C, no other warm basin.
      // Do not infer the ordinary multipurpose basin lacks massage jets.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/ulvilan-uimahalli-ulvilan-kaupunki/4e384366-ead5-44d9-8899-376af04ecb8f",
        sectionId:"fi-ulvilan-uimahalli",checkedAt:"2027-01-01T12:29:16.174Z",
        digest:"1293d40fc332bef0b5d4ff7e69d111ace60d199872642e22ff56fd62dec30286",
        completeCoolInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Ulvilan kaupungin 24.7.2026 päivittämän palvelukuvauksen sekä saman päivän LIPASin nykyisen allasluettelon (tarkistettu 1.1.2027) mukaan Kaskelotissa on neljä allasta: 25 m:n pääallas, 25 m:n monitoimiallas, opetusallas sekä pieni kahluuallas. Rekisterin mukaan altaiden lämpötila on 28 °C. Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
    ]},

  {section:"fi-jakomaen-uimahalli",name:"Jakomäen uimahalli",code:"091",environment:"indoor",
    address:"Somerikkopolku 6, 00770 Helsinki",website:"https://palvelukartta.hel.fi/fi/unit/40838",
    entries:[
      // City PTV explicitly counts two swimming pools. Current
      // operator profiles specify lap 25m/28°C and teaching
      // 14.5m/30°C; active LIPAS505827 (2026-12-02) independently
      // counts the same two typed pools, total249m²=190+59, nominal
      // teaching length15m (do not replace operator geometry).
      // The HTU programme raises teaching water to 32°C for the
      // coached baby-swimming sessions, not a separate warm whirlpool.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/jakomaen-uimahalli-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/0cdad3f9-6e81-4175-a631-3143ea2e28be",
        sectionId:"fi-jakomaen-uimahalli",checkedAt:"2027-01-01T12:33:35.257Z",
        digest:"5a6aebad7d4f204c2623522659fbe9a4f407b0b183ad8bed50094f7871043664",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Helsingin kaupungin palvelukuvauksen (tarkistettu 1.1.2027) sekä LIPASin 2.12.2026 allasluettelon mukaan Jakomäessä on kaksi allasta: 25 m:n uima-allas (28 °C) ja opetusallas (30 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Vauvauinnin aikana veden lämpötila nostetaan 32 asteeseen."}},
      // Exact current HTU Stadi coached baby-swim programme at Jakomäki:
      // January 16 to March 20, Saturday 09.00-09.30, no winter-break
      // session, water warmed to 32 C for the course. Native programme
      // contains a year typo 207; independent provider announcement
      // https://htu.fi/2026/12/16/vapaat-kurssipaikat/
      // reviewed 2027-01-01T12:19:52.089Z, digest
      // 8b5e350f24d10ed89639999a827442cd18ba4facaa6f1b253748ce022a880ffc
      // explicitly announced spring 2027 January courses on 16.12.2026.
      // No guarantee of available booking slots or ordinary basin temp.
      {url:"https://htu.fi/perhe-ja-vauvauinti/",sectionId:"fi-jakomaen-uimahalli",
        checkedAt:"2027-01-01T12:20:02.067Z",digest:"9ce7d1462ddde440b33b21b65468c14ee691045726849f819458b808aa065a9d",
        courseValidTo:"2027-03-20",amenities:{babysim:true},
        amenityNotes:{babysim:"HTU Stadin ohjattu vauvauinti Jakomäen uimahallissa on ilmoitettu keväälle 2027: lauantaisin 16.1.–20.3. klo 9.00–9.30 (ei hiihtolomalla). Kurssin aikana vesi on noin 32 °C, ikäraja vähintään 3 kk ja paino vähintään 5 kg. Tarkista ilmoittautuminen ja vapaat paikat suoraan järjestäjältä."}},
    ]},

  {section:"fi-kilon-uimahalli",name:"Kilon uimahalli",address:"Kutojantie 2, 02630 Espoo",code:"049",
    environment:"indoor",reservationOnly:true,website:"https://www.fitpit.fi/fi/kilon-uimahalli",
    entries:[
      // Current exact FitPit entire facility/equipment inventory describes
      // one four-lane lap basin slightly shorter than 25 m, 27-28 °C,
      // two changing rooms with saunas. Active national LIPAS v2 529056
      // (2022-11-15 record) confirms single basin count/250 m².
      // Independently corroborated current operator arrival instructions
      // for Kilon uimahalli, Kutojantie 2E:
      // https://fitpit.freshdesk.com/support/solutions/articles/205000068665-saapumisohjeet-toimipisteitt%C3%A4in
      // 2027-01-01T12:14:37.935Z digest 124ab6fb2c2b3b426d845a3c86081cc4440bc4caded076d1fa291caaaccedc8a.
      {url:"https://www.fitpit.fi/fi/kilon-uimahalli",sectionId:"fi-kilon-uimahalli",
        checkedAt:"2027-01-01T11:53:57.111Z",digest:"3c8d35aad595517081020b059e5b92db7653e80d1c4f3efb2d892bce9238ee7a",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"FitPitin nykyisen tilojen ja varusteiden kuvauksen sekä LIPASin 1.1.2027 tarkistetun allasmäärän mukaan Kilon uimahallissa on yksi neliratainen, vajaan 25 m:n uima-allas (27–28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee ennakkoon varattavaa Kilon allastilaa."}},
    ]},
  {section:"fi-imatran-uimahalli",name:"Imatran uimahalli",address:"Kotipolku 2, 55120 IMATRA",code:"153",
    environment:"indoor",website:"https://www.imatra.fi/kulttuuri-ja-liikunta/liikunta/sisaliikuntapaikat/uimahalli-ja-urheilutalo",
    entries:[
      // City-authored PTV updated November 27, 2026 lists four current
      // facility basins (lap, water-exercise, child and wading). Current
      // operating programme through April 25 confirmed by same owner.
      // Active LIPAS v2 505818 event 2026-05-08, total391 m² =262+77+45+7,
      // exactly four basin types at 28 °C, no separate warm whirlpool.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/imatran-uimahalli-urheilutalo-imatran-kaupunki/df5a321b-3ad8-4520-a52e-234149b2c05f",
        sectionId:"fi-imatran-uimahalli",checkedAt:"2027-01-01T12:14:37.468Z",
        digest:"3c837e5c9c0d72c0d352eeaa290f9c42a39e45d5a6d6807d8921c80974e696a4",
        negativeProofThrough:"2027-04-25",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Imatran kaupungin nykyisen palvelukuvauksen (päivitetty 27.11.2026) ja LIPASin 1.1.2027 tarkistettujen allastietojen perusteella uimahallissa on neljä tavallista allasta: 25 m:n uima-allas, vesijumppa-allas sekä kaksi lastenallasta (rekisterin mukaan 28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
    ]},
  {section:"fi-vihdin-uimahalli",name:"Vihdin uimahalli",address:"Hiidenvedentie 3, 03100 NUMMELA",code:"927",
    environment:"indoor",website:"https://api.lipas.fi/v1/sports-places/506021",
    entries:[
      // Owner page updated 31.12.2026, bounded exact main-text manual
      // proof (duplicate title intentionally not admitted by fingerprint):
      // 2027-01-01T12:14:37.552Z SHA256 58d76a63b7107087d59b9388e14062878e924911ca526ed4f9323b3918234759.
      // Active LIPAS v2 506021 event 2024-09-12 total300 m² =250+50,
      // exactly 25x10 lap + 10x5 teaching basin, regular nominal28 °C.
      // Current owner explicitly has warmer water in the two ordinary
      // basins Thursdays; not a new basin, no fixed temperature guarantee.
      {url:"https://www.vihti.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",sectionId:"fi-vihdin-uimahalli",
        checkedAt:"2027-01-01T12:14:37.552Z",negativeProofThrough:"2027-06-24",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Vihdin kunnan 31.12.2026 päivitetyn kuvauksen ja LIPASin 1.1.2027 tarkistettujen allastietojen mukaan hallissa on 25 m:n pääallas sekä 10 m:n lastenallas (rekisterin tavallinen lämpötila 28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Torstaisin kunta lämmittää tavallisten altaiden vettä muuta viikkoa enemmän."}},
    ]},

  {section:"fi-kuusamon-uimahalli",name:"Kuusamon uimahalli",code:"305",environment:"indoor",
    address:"Kitkantie 42, 93600 KUUSAMO",website:"https://api.lipas.fi/v1/sports-places/505872",
    entries:[
      // City-authored regional public service profile identifies two
      // ordinary basins: 25 m main 27.5 °C and children 28.5 °C.
      // Manual bounded visible expanded-text block, exactly one match;
      // 2027-01-01T12:06:09.587Z SHA256 a428e3a0381c8d86583e3fca51f41adee5c6947339707e15d6661bef60c1c075.
      // Generic page fingerprint reads the collapsed summary, so keep
      // the manual proof finite, not an automatically renewable digest.
      // Active LIPAS v2 505872 event 2024-09-11 total290 m² =250+40,
      // names main and teaching types, registry temperatures 28 and29.
      // 2027-01-01T12:01:39.951Z SHA256 ecd6645587ce57ef1485e662ac3074b506a0f5e2cbec77b9f95b8a51d53bb8b4.
      // Preserve current city-sourced independent temperatures27.5/28.5.
      {url:"https://pohde.fi/hyvinvoinnin-tueksi/uimahalli-2/",sectionId:"fi-kuusamon-uimahalli",
        checkedAt:"2027-01-01T12:06:09.587Z",negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Kuusamon kaupungin 1.1.2027 tarkistetussa Reittis-palvelukuvauksessa sekä LIPASin nykyisessä allasluettelossa on 25 m iso allas (kaupungin ilmoittama lämpötila 27,5 °C) ja lastenallas (28,5 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
    ]},
  {section:"fi-korson-uimahalli",name:"Korson uimahalli",code:"092",environment:"indoor",
    address:"Kisatie 29, 01450 VANTAA",website:"https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/korson-uimahalli",
    entries:[
      // Vantaa's current comparative indoor facility inventory explicitly
      // identifies one 25 m basin; the current exact hall page confirms it.
      // https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/korson-uimahalli
      // 2027-01-01T11:57:16.326Z 71a62f8aaff2fb4736120574e2c3acca1eabb9a4ec41abcd0cffb1cceb6b0d0a.
      // Active LIPAS v2 505857 event 2026-01-27 total/sole basin 200 m²,
      // 28 °C. 2027-01-01T11:57:17.527Z SHA256
      // 9839aeb2116be8ed5d73aa2297c716afffd3820a2055bd44c9dcee44dbce5c73.
      // Current Korson facility only; planned permanent closure 31 March,
      // no transfer to the future Elmon facility.
      {url:"https://www.vantaa.fi/fi/vapaa-aika-ja-harrastukset/liikunta-ja-ulkoilu/sisaliikuntatilat",
        checkedAt:"2027-01-01T11:57:15.871Z",digest:"051ee91c494dc03cc445708a742741475a7dbd20d6effb7cab7fda77e2dac89e",
        sectionId:"fi-korson-uimahalli",negativeProofThrough:"2027-03-31",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Vantaan kaupungin nykyisten hallien allasluettelon ja LIPASin 1.1.2027 tarkistettujen tietojen mukaan Korson nykyisessä uimahallissa on yksi 25 m allas (28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee vain tätä maaliskuun lopussa suljettavaa hallia, ei tulevaa Elmon uimahallia."}},
    ]},
  {section:"fi-pirkkolan-uimahalli",name:"Pirkkolan uimahalli",code:"091",environment:"indoor",
    address:"Pirkkolan metsätie 6, 00630 Helsinki",website:"https://palvelukartta.hel.fi/fi/unit/40774",
    entries:[
      // Official open city Service Map API exact unit/name/address explicitly
      // states three pools; current city TPR inventory identifies each.
      // https://tpr.hel.fi/TPRalusta/notification/info/3628/
      // 2027-01-01T11:57:16.715Z b981eed21117a5c817a0a4fc41689b9a6b19e318ffe061d6318ed8de73e8785c.
      // Active LIPAS v2 505943 event 2026-12-02, count3, total575 m²
      // main400 at27, teaching112 at27, children63 at28. Existing city
      // independent recorded temperatures 26/26/28 are not changed.
      // 2027-01-01T11:57:17.544Z SHA256 946b3cd8ae9d721fe5b0a8b4c53f7c3b78f6fcacfb0ad4f77c8e9e381ea0142a.
      // Direct bounded public Service Map JSON corroboration (unit 40774, exact
      // owner, address and complete three pools), 2027-01-01T11:58:39.428Z SHA256:
      // 97c334c1c4805724b6316721f86b45af105059177e519a0652a65dd5b6504191.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/pirkkolan-liikuntapuisto-uimahalli-helsingin-kaupunki-kulttuurin-ja-vapaa-ajan-toimiala/8e7d22cc-893a-49eb-b63b-3936741f162a",sectionId:"fi-pirkkolan-uimahalli",
        checkedAt:"2027-01-01T12:01:02.425Z",digest:"d67e0767d912f989a52336bd07d573e8bafa32387477853cc27a5086742916f6",negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Helsingin kaupungin ja LIPASin 1.1.2027 tarkistettujen nykyisten allasluetteloiden mukaan Pirkkolan uimahallissa on kolme uima-allasta: isoallas, opetusallas ja lastenallas (kaupungin ilmoittamat lämpötilat 26, 26 ja 28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee uimahallia, ei erillistä kesäuintipaikkaa Plottia."}},
    ]},
  {section:"fi-vetelin-uimahalli",name:"Vetelin uimahalli",code:"924",environment:"indoor",
    address:"Lehtisaarentie 9, 69700 Veteli",website:"https://api.lipas.fi/v1/sports-places/506006",
    entries:[
      // Owner's current exact complete swimming hall facility inventory:
      // changing rooms, showers, saunas, large 25 m pool and small 7 m pool.
      // Active LIPAS v2 506006 event 2024-09-12, total249 m² equals main200
      // and teaching49, both 28 °C. 2027-01-01T11:57:17.576Z SHA256
      // 205dfea9647bcdc86b1ee3054d4ed887247cc99e41315c09cb49648f6181ad1f.
      {url:"https://veteli.fi/vapaa-aika-ja-matkailu/liikuntakeskus/",
        checkedAt:"2027-01-01T11:58:21.606Z",digest:"81227e07b7289733111974b030f2330670e127186c6ecbc7c7ea5c232fdb3cf4",
        sectionId:"fi-vetelin-uimahalli",negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Vetelin kunnan ja LIPASin 1.1.2027 tarkistetussa nykyisen hallin allasluettelossa on 25 m iso allas ja 7 m pikkuallas, molemmat 28 °C. Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
    ]},
  {section:"fi-hervannan-uimahalli",name:"Hervannan uimahalli",code:"837",environment:"indoor",
    address:"Torisevanraitti 7, 33720 TAMPERE",website:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala",
    entries:[
      // Current exact renovated venue and municipal public facility profile
      // expressly describe one 25 m lap pool and children's pool.
      // https://www.tampere.fi/kulttuuri-ja-museot/tampereen-kulttuuriraitit/hervanta-raitti/05-maanalainen-maailma-uimahalli
      // 2027-01-01T11:55:37.258Z 9d4dfddc24e6fccb811cea7313a5f962a1907d38a5ffcee2500705ca0f696caf.
      // Active LIPAS v2 505804 event 2024-09-12, total 350 m² exactly
      // matched by main 300 m² 27 °C and children 50 m² 28 °C.
      // 2027-01-01T11:55:38.249Z SHA256 63f1fe26a2943cdf5a9ba1c55dc65b028a3d5beca011295ea33b429fed029538.
      {url:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hervannan-uimahalli",
        checkedAt:"2027-01-01T11:55:36.638Z",digest:"92dc67e44af0177373bfbda987122de29ed01093921390650799343be1202809",
        sectionId:"fi-hervannan-uimahalli",negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Tampereen kaupungin 1.1.2027 tarkistettujen kohdesivujen ja LIPASin mukaan tässä nykyisessä hallissa on yksi 25 m kuntoallas (27 °C) sekä 10 m lastenallas (28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
    ]},
  {section:"fi-petreliuksen-uimahalli",name:"Petreliuksen uimahalli",code:"853",environment:"indoor",
    address:"Ruiskatu 2, 20720 TURKU",website:"https://www.turku.fi/petreliuksen-uimahalli",
    entries:[
      // 127 current exact public service inventory explicitly names lobby
      // coffee/snack vending. Independent legacy technical physical registry
      // https://uimahalliportaali.fi/SwimmingHalls/Details/102 native
      // 2027-01-01T23:06:29.249Z SHA909f5d1415a5582e48069244dc7a557eb4a5d50b88d1d238df7d7b83c2548
      // names Petreliuksen uimahalli, 1974 building, Kahvila Ei; historical
      // other dimensions differ, do not transfer. Current city's complete
      // English service page below expressly verifies vending, not staff.
      // Finnish source timed out and regional dynamic body not verified;
      // neither is used. Historic current-building municipal inventory
      // p39 https://ah.turku.fi/kasopelk/2022/0215002x/Images/2078300.pdf
      // corroborates identity only, not dimensions or current operation.
      {url:"https://www.turku.fi/en/petrelius-swimming-hall/pools-facilities-and-services-petrelius-swimming-hall",
        checkedAt:"2027-01-01T23:05:51.063Z",digest:"b90a8735b95d4fa03e1f57d01ccab671794f495ea8cf8d978f86f721f9b6f9e5",
        sectionId:"fi-petreliuksen-uimahalli",scoped123Amenity:true,negativeProofThrough:"2027-06-30",amenities:{cafe:false},
        amenityNotes:{cafe:"Petreliuksen uimahallin omissa yleisöuintitiloissa ei ole varsinaista henkilökunnan hoitamaa kahvilaa. Turun kaupungin ajantasainen tilojen ja palvelujen kuvaus kertoo aulan kahvi- ja välipala-automaatista. Tieto koskee omaa uimahallia, ei lähialueen kahviloita."}},
      // Current exact municipal programme describes the swimming basin (25 m,
      // 27 °C). Municipality-authored PTV confirms the same current facility.
      // https://www.suomi.fi/palvelut/palvelupiste/petreliuksen-uimahalli-turun-kaupunki/172783d3-8388-4c7a-9f73-0733c4248a72
      // 2027-01-01T11:53:52.883Z 10a224f785ecaba8e5c6bd073189b4e053a6cd507a3fffd7f36c2b78ec5b62ec.
      // Active LIPAS v2 sports-site 505939 event 2026-06-02, count one, total and
      // single main pool area 250 m², temp27. 2027-01-01T11:55:38.337Z
      // SHA256 55b1744cc2f5a7552340308bc31f6a931a60572ae134a1c8b78b6f8596b0cdc8.
      {url:"https://www.turku.fi/petreliuksen-uimahalli/vesijumpat-petreliuksen-uimahallissa",
        checkedAt:"2027-01-01T11:54:56.994Z",digest:"58ef1b8ea003f71e928f98527a99651e3ab42afe293d4f5df583207545fc44a6",
        sectionId:"fi-petreliuksen-uimahalli",negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Turun kaupungin ja LIPASin 1.1.2027 tarkistettujen tietojen mukaan Petreliuksen uimahallissa on yksi 25 m uima-allas (27 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."},
        scopedNote:"Turun kaupungin 23.12.2026 päivittämän ohjelman mukaan osa ohjatuista vesijumpista alkaa Petreliuksessa jälleen 11.1.2027: vesijumpat ma, ke ja to klo 19.30–20.15, reipas vesijuoksutreeni su klo 9–9.45. Paikat avautuvat varattaviksi edellisen viikon pe klo 17. Muut ryhmät käynnistyvät vasta Impivaaran allasalueen valmistuttua; tarkista ohjelma, maksut ja ilmoittautuminen kaupungilta."},
    ]},

  {section:"fi-veteraanitalon-uima-allas",name:"Veteraanitalon uima-allas",code:"106",reservationOnly:true,
    environment:"indoor",address:"Asemakatu 42 A, 05900 Hyvinkää",website:"https://veteraanitalo.fi/tilat/",
    entries:[
      // The national organiser's exact two spring events name this
      // reserved pool and Asemakatu 42 A. The owner confirms warm pool
      // and sauna hire; this is a registered course, not drop-in swimming.
      // https://veteraanitalo.fi/ 2027-01-01T11:11:17.195Z 4d544bf4c5a812d45762660be7ad4b7ff2d836acf751698e168b354f6ee1917f
      // https://nivel.fi/tapahtumat/vesijumppa-hyvinkaa-11-2027-01-12/ 2027-01-01T11:11:15.571Z ed0b88edc06eb86e938e1d20d00491a0db058b3365c48affcbd465106938deb3
      // Thursday page has both course times but conflicting optional
      // pool-use hours. Do not copy those into the public timetable.
      {url:"https://nivel.fi/tapahtumat/vesijumppa-hyvinkaa-10-2027-01-14/",checkedAt:"2027-01-01T11:11:16.047Z",
        digest:"be1be9f78035fee78b5bd8829a3eff6b1cb97a32c6d2bd274fe503ca19eb586b",
        sectionId:"fi-veteraanitalon-uima-allas",courseValidTo:"2027-04-29",amenities:{classes:true},
        classGuidance:"Suomen Nivelyhdistyksen Hyvinkään nivelpiirin ilmoittautumista edellyttävät vesijumpparyhmät keväällä 2027: ti 12.1.–27.4. klo 17.15–17.45 (ei 30.3.) ja to 14.1.–29.4. klo 16.15–16.45 (ei 25.3.). Hinta päivittyy järjestäjän mukaan myöhemmin. Tarkista ilmoittautuminen, mahdolliset osallistumisehdot, vapaat paikat ja saapumisaika järjestäjältä. Ei yleisöuintivuoro."},
    ]},
  {section:"fi-laguuni-mustikkamaa-talviuintipaikka",name:"Laguuni Mustikkamaa – talviuintipaikka",code:"091",
    environment:"outdoor",address:"Mustikkamaantie 8, 00570 Helsinki",website:"https://laguuniin.fi/mustikkamaa/",
    entries:[
      // The owner's current winter storefront explicitly locates its own
      // saunas at Keilaniemi and advertises winter swimming at Mustikkamaa.
      // Exact independent operator facility pages corroborate this offer:
      // https://laguuniin.fi/mustikkamaa/ 2027-01-01T11:04:16.883Z 7c8d4ed4be58e545058e61a34772e7473ff644843ce99ea3c862eec2f2e0c58c
      // https://laguuniin.fi/talviuinti-avanto/ 2027-01-01T11:04:17.858Z b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d
      // https://laguuniin.fi/laguunin-infopaketti-ryhmille/ 2027-01-01T11:04:18.868Z ed8603794961715f2a6f3097d5237dfac0357a8a7885d639426b153e59cbdf45
      {url:"https://shop.laguuniin.fi/fi_FI",checkedAt:"2027-01-01T11:04:15.734Z",
        digest:"59abab42d9e837b8d552ed0ec8c5dd0e239bddb96dd854c82a701260c4c06195",
        sectionId:"fi-laguuni-mustikkamaa-talviuintipaikka",negativeProofThrough:"2027-04-11",amenities:{sauna:false},
        amenityNotes:{sauna:"Laguunin talvikaudella 11.10.2026–11.4.2027 Mustikkamaan toimipiste tarjoaa talviuinnin ja pukuhuoneet; Laguunin saunat sijaitsevat Espoon Keilaniemessä. Mustikkamaan talviuintipalveluun ei kuulu sauna. Tieto koskee vain Laguunin omaa tarjontaa tällä talvikaudella; tarkista seuraava kausi erikseen."}},
      // Current exact winter offer Mustikkamaa natural water + changing; current own whole site https://laguuniin.fi/mustikkamaa/ digest
      // 7c8d4ed4be58e545058e61a34772e7473ff644843ce99ea3c862eec2f2e0c58c; municipal adopted 2023 exact container/vaja/terraces/docks p41
      // https://www.hel.fi/static/rakvv/VIPA/LU2/2023/33-LU2PTK.pdf digest c7404a109384204d8552087371bf868fe34a72daeed06424e48e80ad9d873579 and same current lease
      // https://paatokset.hel.fi/fi/asia/hel-2025-013326/6dc6b62b-1945-4475-9e54-648a9a08aac4 digest 3b6da95e2119ec370ca0c01235df7c948b403b09ff308f505bb98cc5b7613e40.
      // Preserve known sauna false and no other site transfer.
      {"url":"https://laguuniin.fi/talviuinti-avanto/","sectionId":"fi-laguuni-mustikkamaa-talviuintipaikka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Laguunin Mustikkamaan nykyisen yleisen talviuintipaikan pukutiloissa ei ole itsenäistä sisäkuntosalia. Muut Laguunin toimipisteet ja vesiliikuntapalvelut ovat erillisiä.","hotTub":"Laguunin Mustikkamaan nykyisellä yleisellä talviuintipaikalla ei ole erillistä lämmintä poreallasta. Uinti tapahtuu meressä. Keilaniemen saunapalvelut ovat erillisiä."}},
    ]},
  { section:"fi-pikisaaren-sauna-masku",name:"Pikisaaren sauna",code:"481",environment:"indoor",address:"Pikisaarentie, Askainen",
    website:"https://masku.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-uimarannat/uimarannat",
    entries:[
      // The municipality's current beach page explicitly names the
      // temporary sauna, but its ownership text is superseded by the
      // September 2026 completed transfer below.
      {url:"https://masku.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-uimarannat/uimarannat",
        checkedAt:"2027-01-01T09:37:15.962Z",digest:"ec76dc3a468e9fa0ce1c52b15342ae3cbd8c4761812549c6fc80b5950542a53e",
        priorNote:"Yleinen saunavuoro. Tarkista vuorot, hinnat ja mahdollinen varaus ylläpitäjältä.",
        note:"Pikisaaren rannalla on kunnan tietojen mukaan väliaikainen sauna. Nykyisiä yleisiä vuoroja, hintoja, lämmitystä tai varausehtoja ei ole vahvistettu. Kunnan maksuttomiksi ilmoittamat yleiset kesäsaunat ovat Kuurnanpäällä ja Vähä-Joumossa, eivät Pikisaaressa. Tarkista tilanne ennen sauna- ja uintikäyntiä."},
      {url:"https://masku.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-uimarannat/uimarannat",
        checkedAt:"2027-01-01T09:37:15.962Z",digest:"ec76dc3a468e9fa0ce1c52b15342ae3cbd8c4761812549c6fc80b5950542a53e",
        priorNotes:["Pikisaaren ranta on Maskun ja Nousiaisten yhteisomistuksessa; aluetta hoitaa Nousiaisten kunta.",
          "Rannalla on väliaikainen sauna ja grillauspaikka, mutta yleisiä saunavuoroja, hintaa tai varausehtoja ei ole julkaistu — julkinen ohjelma on vahvistamatta.",
          "Maskun maksuttomat yleiset saunat ovat Kuurnanpään rannalla ja Vähä-Joumossa, eivät Pikisaaressa.",
          "Joulunajan 23.12.–6.1. ohjelmaa ei ole julkaistu."],
        note:"Pikisaaren rannalla on kunnan tietojen mukaan väliaikainen sauna. Nykyisiä yleisiä vuoroja, hintoja, lämmitystä tai varausehtoja ei ole vahvistettu. Kunnan maksuttomiksi ilmoittamat yleiset kesäsaunat ovat Kuurnanpäällä ja Vähä-Joumossa, eivät Pikisaaressa. Tarkista tilanne ennen sauna- ja uintikäyntiä."},
      {url:"https://masku.fi/pikisaari-siirtyi-kokonaan-maskun-kunnan-omistukseen-nousiaisten-kanssa-tehty-kauppa-edistaa-alueen-kehittamista",
        checkedAt:"2027-01-01T09:37:16.206Z",digest:"2ba3035ae9f8ad16087fa2f2ca0ccf01c03e2f7c92ea959a560e9b09e1168b4b",
        sectionId:"fi-pikisaaren-sauna-masku",retireFormerOperator:true,scopedNote:"Pikisaaren alue siirtyi yksin Maskun kunnan omistukseen 28.9.2026 (kunnan tiedote 29.9.2026). Kunta haluaa säilyttää uimaranta-alueen avoimessa virkistyskäytössä, mutta ei vahvistanut uuden saunan rakentamista tai nykyisiä saunavuoroja."},
      {url:"https://www.vakka.fi/uutiset/pikisaaren-saunaa-ei-korjata-6.221.165898.1b627ddc92",
        checkedAt:"2027-01-01T09:37:39.982Z",digest:"6588df820747c1b24465dbbd0b8e0e692f6728aa5c439fdacd0ff6da770634d3",
        sectionId:"fi-pikisaaren-sauna-masku",scopedNote:"Vanha saunarakennus vaurioitui tulipalossa 3.7.2025 ja poistettiin käytöstä. Vakka-Suomen Sanomat kertoi 9.9.2025 Nousiaisten kunnanhallituksen päätöksestä olla korjaamatta vanhaa saunaa. Tieto ei koske rannalla nyt ilmoitettua väliaikaista saunaa."},
    ]},
  { section:"fi-impivaaran-uimahalli",name:"Impivaaran uimahalli",code:"853",
    environment:"indoor", address:"Uimahallinpolku 4, 20320 TURKU",
    website:"https://www.turku.fi/impivaaran-uimahalli",
    entries:[
      // City updated this page 29 December 2026. Preserve the existing
      // dated renovation closure and independent classes proof. Children's
      // lessons resume under supervised arrangements, not ordinary swimming.
      { url:"https://www.turku.fi/impivaaran-uimahalli/uimakoulut-ja-vauvauinti-impivaarassa",
        checkedAt:"2027-01-01T10:03:36.181Z",
        digest:"40ea1ae4462c02719b6a01229a1c261a77841bfbd2aea761f9be0b1cda77e109",
        sectionId:"fi-impivaaran-uimahalli", negativeProofThrough:"2027-01-31",
        priorAmenities:{babysim:{available:false,source:{url:"https://www.turku.fi/impivaaran-uimahalli/uimakoulut-ja-vauvauinti-impivaarassa",checkedAt:"2026-12-12T22:30:00.000Z"},note:"Vauvauintia (3–12 kk) normaalisti; ei järjestetä remontin aikana (syksy 2026)."}},
        amenities:{babysim:false},
        amenityNotes:{babysim:"Vauvauinti ja aikuisten uimakoulut ovat tauolla remontin päättymiseen asti. Kaupungin 29.12.2026 arvion mukaan remontti jatkuu helmikuun alkuun 2027; tarkista ryhmien uusi aloitus kaupungilta."},
        plannedNotice:{from:"2027-01-01",to:"2027-01-31",
          text:"Lasten uimakoulut käynnistyvät tammikuussa remontista huolimatta. Ilmoittautuminen turkulaisille 3.1.2027 klo 12 ja muille 5.1. Erilliset perheuintikerrat varataan kaupungin ohjausviikkokalenterista; ohjatuissa kulkujärjestelyissä perheuinnin saunat ja esteetön pukutila eivät ole käytössä. Vauvauinti ja aikuisten uimakoulut ovat edelleen tauolla."}},
    ]},
  { section:"fi-lauritsalan-uimahalli",name:"Lauritsalan uimahalli",code:"405",
    environment:"indoor",address:"Luukkaankatu 51, 53300 Lappeenranta",
    website:"https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli",
    entries:[
      // Current exact owner ordinary facility services list main and children;
      // municipal new-resident comparative guide p19 lists the same two.
      // Active LIPAS v2 505885 event2024-09-11 total370=315+55 m²,
      // ordinary temperatures 26/27 °C. 2027-01-01T12:03:41.262Z SHA256
      // f4a0669e32649a035cc186a789c8534608850f7891834eeda63cc5ed1fa505e2.
      // No invariant water temperature asserted during separately arranged
      // infant-swimming sessions; no impact on guided baby swimming.
      {url:"https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli",checkedAt:"2027-01-01T12:03:40.714Z",
        digest:"7513bef2ddbabbde3473a3ca0057c086fc090da48c6ed3f65df0e974a26d42c9",sectionId:"fi-lauritsalan-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Lappeenrannan kaupungin ja LIPASin 1.1.2027 tarkistetuissa Lauritsalan uimahallin nykyisissä allasluetteloissa on 25 m iso allas ja lastenallas (LIPASin normaalitiedot 26 ja 27 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tämä ei koske vauvauinnin tai muiden erikseen järjestettyjen vuorojen mahdollisia lämpötilajärjestelyitä."}},
      // The exact 2026 visitor note still appears in the live collection
      // after its December events occurred. The current municipality page
      // instead announces separate January–April child swimming events.
      // Scope guidance only; the schedule collector already has exceptions.
      { url:"https://www.lappeenranta.fi/fi/palvelupaikat/lauritsalan-uimahalli",
        checkedAt:"2027-01-01T08:39:32.373Z",
        digest:"7513bef2ddbabbde3473a3ca0057c086fc090da48c6ed3f65df0e974a26d42c9",
        priorVisitDate:"2026-12-10T23:15:00.000Z",
        retireNotes:["12.12. lasten vesipeuhu klo 11–13 ennen yleisöuintia. Lastenallas on suljettu 15.12. kynttiläuinnin aikana. Naisten erillinen vuoro 13.12. klo 18–19.30, sisään klo 18–18.30."],
        plannedNotice:{from:"2027-01-09",to:"2027-04-03",
          text:"Lasten vesipeuhu lauantaisin 9.1., 6.2., 6.3. ja 3.4.2027 klo 11–13; yleisöuinti alkaa näinä päivinä klo 13.00."}},
    ]},
  { section:"fi-teuvan-uimahalli",name:"Teuvan uimahalli",code:"846",
    environment:"indoor",address:"Rivakantie 8, 64700 TEUVA",
    website:"https://api.lipas.fi/v1/sports-places/505981",
    entries:[
      // Municipal 22 August 2026 visitor programme identifies the exact
      // pool ticket desk/café, and the region's current tourism directory
      // separately lists its food-service facility (not merely a cashier).
      // https://visitsuupohja.fi/majoitus-ja-ruoka/
      // Reviewed 2027-01-01T08:15:41.412Z: e2af950a62f5c689684c034f9e5969a790e26b2524ad979312fa58f613c54d4b
      {url:"https://teuva.fi/ohjatut-vesijumpat-ja-juoksut-syksy-2026/",
        checkedAt:"2027-01-01T08:15:41.412Z",digestCheckedAt:"2027-01-01T08:15:41.117Z",
        digest:"404465e3dc5853dd966a9dbffd92c2e5a29fbfd7c56dcd016051b5437c284b75",
        amenities:{cafe:true},
        amenityNotes:{cafe:"Uimahallin yhteydessä toimii kahvio. Kunnan syksyn 2026 käyntiohje nimeää lipunmyynnin ja kahvion yhteisen palvelupisteen, ja alueen matkailutiedot listaavat kahvion. Tarkista kahvion aukiolo ennen käyntiä."}},
    ]},
  { section:"fi-kupittaan-uimala",name:"Kupittaan uimala",code:"853",
    environment:"outdoor",address:"Blomberginaukio 12, 20520 TURKU",
    website:"https://www.turku.fi/kupittaan-maauimala",
    entries:[
      // City of Turku's own 27 November 2024 release explicitly confirms
      // the lack of saunas at the present outdoor facility.
      // https://www.epressi.com/tiedotteet/kaupungit-ja-kunnat/kupittaan-maauimalan-korjaamiseen-tai-korvaamiseen-etsitaan-nyt-yhteistyokumppaneita.html
      // Reviewed 2027-01-01T08:11:26.680Z: 21c6c8e5854978e9348a308e6a643b945b07f8cf2a8c3c317a163251bf4a32a8
      // Current exact facility inventory confirms the same bathroom, pool
      // and kiosk scope; the city's project remains at the planning stage.
      // https://www.turku.fi/hanke/kupittaan-maauimala-peruskorjaus
      // Reviewed 2027-01-01T08:13:17.815Z: 79c34438e9874971b0392cf256f4c0bd3d5ea23ad2d2b574e2e051f93826781e
      {url:"https://www.turku.fi/kupittaan-maauimala/kupittaan-maauimalan-altaat-tilat-ja-palvelut",
        checkedAt:"2027-01-01T08:13:17.815Z",digestCheckedAt:"2027-01-01T08:12:41.894Z",
        digest:"6a9e3d43d33f619fe7b76b6e9848619ea2c3cd39208c3ba7940ddf7b83ba7340",
        amenities:{sauna:false},
        amenityNotes:{sauna:"Nykyisessä Kupittaan maauimalassa ei ole saunaa (kaupungin tiedote 27.11.2024). Kaupungin tilatiedot ja 1.1.2027 tarkistettu peruskorjaushankkeen suunnitteluvaihe koskevat nykyistä ulkouimalaa; tulevia suunnitelmia ei lasketa avoimiksi palveluiksi."}},
    ]},
  { section:"fi-sulvan-maauimala",name:"Sulvan maauimala",code:"499",
    environment:"outdoor",address:"Idrottsgränden 6, 65450 Solf",
    website:"https://korsholm.fi/valfard/fritidsverksamhet/simstrander-och-friluftsbad/solf-friluftsbad",
    entries:[
      // The local association directly states that it regularly organizes
      // summer swimming schools at this exact outdoor pool. Korsholm's
      // current municipal page independently names the annual programme
      // at its one outdoor pool; no 2027 dates or enrollment confirmed.
      // https://korsholm.fi/valfard/fritidsverksamhet/simstrander-och-friluftsbad
      // Reviewed 2027-01-01T07:46:11.354Z: 6eff7f2cc8db882a647c5c38279b2dea850921bcdc2cbacb934f7878932de1c6
      {url:"https://www.folkhalsan.fi/halsoframjande-arbete/foreningsverksamhet/lokalforeningar/folkhalsan-i-solf-sundom",
        checkedAt:"2027-01-01T07:46:09.741Z",digest:"2e7f7e316d56ffa9066e62c27314d062a6dedd57dfc4e00a05a5a910a6b2816f",
        amenities:{classes:true},
        classGuidance:"Folkhälsan i Solf-Sundom järjestää säännöllisesti lasten uimakouluja kesäisin Sulvan maauimalassa. Kesän 2027 päivämääriä tai ilmoittautumista ei ole vielä vahvistettu; tarkista kesäkauden kurssit järjestäjältä."},
    ]},
  { section:"fi-aurinkolahden-talviuintipaikka-helsinki",name:"Aurinkolahden talviuintipaikka",code:"091",
    environment:"outdoor",address:"Lohikallionranta 31, 00990 Helsinki",
    website:"https://aurinkolahti.fi/talviuinti",
    entries:[
      // Current exact provider sauna homepage says opening soon and grand opening
      // pending; same address and operator. Existing municipal project notice
      // confirms winter swim in use, sauna pending early 2027. Do not treat
      // published pre-sale membership as operational venue or promise date.
      // https://omastadi.hel.fi/results/178
      // 2027-01-01T15:30:13.683Z e5e2c36949c1df7fa4251227fdaee258c9733f871093eff7bb155cecefd7076e
      // https://aurinkolahti.fi/talviuinti
      // 2027-01-01T15:30:12.667Z 5796781459f1c254ff5d579eba3928b7bf2595cb170ca6a818fbb45cfad7c58a
      {url:"https://aurinkolahti.fi/",sectionId:"fi-aurinkolahden-talviuintipaikka-helsinki",
        checkedAt:"2027-01-01T15:32:45.994Z",digest:"fe146a38a783fdb5743f4885c227adfcde41c91eb50ae5f5c9b4d300c92169a5",
        scoped105Amenity:true,negativeProofThrough:"2027-01-07",amenities:{sauna:false},
        amenityNotes:{sauna:"Aurinkolahden uusi yleinen sauna ei ole vielä avautunut: toimijan saunasivu ilmoittaa avajaiset tuleviksi ja kaupungin hanketiedote kertoo alkuvuoden 2027 suunnitelmasta. Tarkkaa avauspäivää ei ole vahvistettu. Talviuinti jatkuu erillisenä palveluna; sen jäsenyys ei sisällä saunaa. Varmista saunan avaaminen toimijalta ennen sauna- ja uintikäyntiä."}},
      // The city reports that winter bathing reopened in October 2026,
      // but the separate sauna project is still at 90%; no exact opening
      // date is confirmed. The project links the actual operator's site,
      // which lists winter swim membership as not including sauna.
      // https://aurinkolahti.fi/talviuinti
      {url:"https://omastadi.hel.fi/results/178",checkedAt:"2027-01-01T07:28:51.743Z",
        digest:"e5e2c36949c1df7fa4251227fdaee258c9733f871093eff7bb155cecefd7076e",
        plannedNotice:{from:"2027-01-01",ongoing:true,
          text:"Helsingin kaupungin 1.1.2027 tarkistetussa hanketiedotteessa sauna on tarkoitus avata alkuvuodesta 2027; sähkötyöt on viimeistelty, mutta tarkkaa avauspäivää ei ole vahvistettu. Talviuinti alkoi jo 1.10.2026. Varmista saunan avaaminen ja erilliset käyttöehdot toimijalta ennen sauna- ja uintikäyntiä."}},
    ]},
  { section:"fi-vesannon-talviuintipaikka",name:"Kirkonkylän talviuintipaikka",code:"921",
    environment:"outdoor",address:"Rantatie, Vesanto",
    website:"https://vesanto.fi/hyvinvointi/liikunta-ja-ulkoilu/puistot-ja-uimarannat/talviuintipaikka/",
    entries:[
      // Current 2026–27 municipal visitor guidance lists the movable
      // operator sauna. The completed 1.10.2024–31.8.2026 funded project
      // independently confirms it was delivered and used by winter swimmers.
      // https://maaseutuverkosto.fi/projects/perakarrysauna-ja-talviuintipaikan-infran-parantaminen/
      // Reviewed 2027-01-01T07:25:49.818Z: f11793915be223f9d884e63687c7f56d0b29bc42af1120074dd04ea74aa07641
      {url:"https://vesanto.fi/hyvinvointi/liikunta-ja-ulkoilu/puistot-ja-uimarannat/talviuintipaikka/",checkedAt:"2027-01-01T07:25:48.614Z",
        digest:"95010411cb1efcf95c844b3b351babd37bff70c39859235558019ecca74275b9",
        amenities:{sauna:true},
        amenityNotes:{sauna:"Vesannon Ladun siirrettävä saunakärry on palvellut talviuimareita. Kauden 2026–2027 kunnallinen ohje ohjaa sopimaan käytännöistä Ladun saunakärryvastaavien kanssa; varmista, onko sauna paikan päällä ja lämmin ennen käyntiä. Kunnan uimakopin kausimaksu ja maksuton avanto ovat erillisiä."}},
      // Current exact winter service native municipality verified 2027-01-01T22:53:03.024Z SHA 95010411cb1efcf95c844b3b351babd37bff70c39859235558019ecca74275b9.
      // Actual winter season opening and two changing choices corroborated in Oct 2026 municipal bulletin:
      // https://vesanto.fi/vesannon-kuntatiedote-lokakuu-2026/ SHA 59005b50b3b018bc4038e73f3c4f13135501d7bf64d81ab0a5477724f82d0aea; gym elsewhere is a separate project.
      // Independent government final report project 299427 completed May 25 2026 confirms delivered trailer sauna, two pumps, existing municipal stairs.
      // Exact winter bathing service only; preserve mobile sauna, temporary events and other shoreline activities.
      {"url":"https://maaseutuverkosto.fi/projects/perakarrysauna-ja-talviuintipaikan-infran-parantaminen/","sectionId":"fi-vesannon-talviuintipaikka","checkedAt":"2027-01-01T22:53:07.354Z","digest":"f11793915be223f9d884e63687c7f56d0b29bc42af1120074dd04ea74aa07641","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Kirkonkylän talviuintipaikan tavallisessa talviuintipalvelussa on maksuton avanto ja erillisin käyttöehdoin kunnan uimakoppi tai Vesannon Ladun siirrettävä saunakärry. Näissä tiloissa ei ole omaa kuntosalia; kunnan kuntosalipalvelu on eri liikuntapaikassa. Ranta-alueen muu liikunta säilyy erillisenä.","hotTub":"Kirkonkylän talviuintipaikan kauden 2026–2027 tavalliseen talviuintipalveluun ei kuulu erillistä lämmintä poreallasta. Uinti tapahtuu pumpuilla avoinna pidettävässä luonnonveden avannossa; kunnan uimakoppi ja erikseen sovittava siirrettävä sauna ovat erillisiä käyttömahdollisuuksia.","cafe":"Kirkonkylän talviuintipaikan tavalliseen talvipalveluun (avanto, kunnan uimakoppi tai erikseen sovittava siirrettävä sauna) ei kuulu omaa varsinaista kahvilaa. Rannan alueen mahdolliset tilapäiset tapahtumatarjoilut ja erilliset palvelut eivät kuulu tähän rajaukseen."}},
    ]},
  { section:"fi-sahanlammen-talviuintipaikka",name:"Sahanlammen talviuintipaikka",code:"743",
    environment:"outdoor",address:"Vapaudentie 4, 60100 Seinäjoki",
    website:"https://www.seinajoki.fi/avantouintikausi-on-alkanut-sahanlammella/",
    entries:[
      // Visit Seinäjoki's 2024 accessible brochure, p.18, explicitly
      // says the Sahalampi winter bathing site has no sauna. The city's
      // live 2026/27 service register names the sauna sites as Tanelinlampi
      // and Veneskoski, and the same city winter bathing cabin as separate.
      // https://visitseinajoki.fi/wp-content/uploads/2023/01/Visit-seinajoki-matkailuesite-s36-5-2024-saavutettava.pdf
      // https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/uimarannat-ja-avannot/
      // Reviewed 2027-01-01T07:26:28.030Z: 0c6fa5eef67d90edc29a7d46ec186f37ae3317759b891bbfaabf60a311052186
      // Current general plan is still under development, not an opened sauna.
      // https://www.seinajoki.fi/asuminen-ja-ymparisto/kaupunkisuunnittelu-ja-kaavoitus/kaupunkisuunnittelu/sahanlammen-yleissuunnittelu/
      {url:"https://www.suomi.fi/palvelut/uimarannat-ja-avannot-seinajoen-kaupunki/5299ba45-4ceb-461e-a732-b4239af850ac",checkedAt:"2027-01-01T07:26:28.345Z",
        digest:"4f25e9dd62458fccb55c4fcdad73fcd34dc3f108c45c7c1c213e5f252f5b9bd0",
        amenities:{sauna:false},
        amenityNotes:{sauna:"Sahanlammen talviuintipaikka on saunaton. Kaupungin 1.1.2027 tarkistetuissa käyntitiedoissa paikkaan tuodaan talveksi pukukoppi; saunat ovat muissa kohteissa Tanelinlammella ja Veneskoskella. Sahanlammen tulevan yleissuunnitelman palveluita ei lasketa avoimiksi."}},
      // Current city PTV exact service scope and separate saunas; independent municipal initiative explicitly existing portable public changing cabin only, current city
      // planning future services only. https://www.kuntalaisaloite.fi/fi/aloite/44342 SHA f6cb05c24281db3315679e4c5e081508d020eb51ece442f18bc483e8b3b587ed;
      // https://www.seinajoki.fi/asuminen-ja-ymparisto/kaupunkisuunnittelu-ja-kaavoitus/kaupunkisuunnittelu/sahanlammen-yleissuunnittelu/ SHA
      // 5890082391921eb82f004bdaffbacd1e0d34cc14106434ffa1cac749c86eb16f
      {"url":"https://www.suomi.fi/palvelut/uimarannat-ja-avannot-seinajoen-kaupunki/5299ba45-4ceb-461e-a732-b4239af850ac","sectionId":"fi-sahanlammen-talviuintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"4f25e9dd62458fccb55c4fcdad73fcd34dc3f108c45c7c1c213e5f252f5b9bd0","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Sahanlammen nykyisessä yleisessä talviuintipukukopissa ei ole omaa omatoimikuntosalia. Alueen muut ulkoliikuntapalvelut ja suunnitteilla olevat tilat ovat erillisiä.","hotTub":"Sahanlammen nykyisen talviuintipaikan omatoimisessa pukutila- ja avantoalueessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä.","cafe":"Sahanlammen nykyisessä yleisessä talviuintipukukopissa ei ole omaa kahvilapalvelua. Kesäalueen muut palvelut ja tulevat rakentamissuunnitelmat ovat erillisiä."}},
      // Current exact city-authored service place explicitly two ordinary piers; independent regulated complete beach inventory page 2 section 3.6 https://www.seinajoki.fi/wp-content/uploads/2022/06/2020-Sahalampi-Uimavesiprofiili.pdf SHA256 4409d14e2246e240dfa8b31eb99b190d4c99b3447bd64a295f0ffd298c59c54a verified 2027-01-02T00:18:49Z confirms two piers and enumerated beach structures. Current 2026 winter cabin and future general plan above; no future or summer operation inference.
      {"url":"https://www.suomi.fi/palvelut/palvelupiste/sahanlammen-uimaranta-seinajoen-kaupunki/80e62d88-8d44-47bc-80d5-8b74dd42e2e7","sectionId":"fi-sahanlammen-talviuintipaikka","checkedAt":"2027-01-02T00:18:45.930Z","digest":"3961ec354172972d1ac69d37646efbbfe2f7c65affb36e7beebd908c64eba356","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Kaupungin Sahanlammen nykyisen talviuintipaikan laiturialueella ei ole kiinteää uimahyppytornia. Kaupungin kohdekuvaus ja uimarannan rakenteiden luettelo kuvaavat kaksi laituria. Tieto koskee tätä nykyistä yleistä talviuintipaikkaa, ei muita uimarantoja tai tulevia suunnitelmia, eikä anna hyppylupaa."}},
    ]},
  { section:"fi-siltamaen-uimahalli",name:"Siltamäen uimahalli",code:"091",
    environment:"indoor",address:"Jousimiehentie 3, 00740 Helsinki",
    website:"https://www.urheiluhallit.fi/hallit/siltamaki/",
    entries:[
      // Operator's complete pool list: lap 17m/30°C, child/wading
      // 30°C; lap 32°C only at baby sessions. Active LIPAS505965
      // (2026-12-03) same two typed pools, total154=136+18m²;
      // registry child nominal32 differs, current owner says30.
      // Scope excludes only a separate warm whirlpool.
      {url:"https://www.urheiluhallit.fi/hallit/siltamaki/",sectionId:"fi-siltamaen-uimahalli",
        checkedAt:"2027-01-01T12:34:06.726Z",
        digest:"2f008d756149bc729469c917cafedef3e7a9fc4f861af37f7cbd604d6b652a75",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Urheiluhallien nykyisen allasluettelon (tarkistettu 1.1.2027) sekä LIPASin 3.12.2026 allastietojen mukaan Siltamäessä on kaksi allasta: 17 m:n uima-allas ja lasten kahluuallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Toimijan mukaan molemmat altaat ovat 30 °C; ison altaan lämpötila vauvauinnissa 32 °C."}},
      // The exact operator's current visitor schedule explicitly says the
      // pool lift is out of service until further notice. This is a scoped
      // access warning, not a closure of the hall or all accessible features.
      {url:"https://www.urheiluhallit.fi/aukioloajat/siltamaki/",checkedAt:"2027-01-01T07:21:02.592Z",
        digest:"681edfad217b2a549cc2bd4b6c41d9bd9ab1c1972ddf86b8465f0f269463261f",
        plannedNotice:{from:"2027-01-01",ongoing:true,
          text:"Allashissi on toimijan 1.1.2027 tarkistetun tiedotteen mukaan toistaiseksi pois käytöstä. Jos tarvitset allashissiä, varmista sen toimintakunto ennen käyntiä. Uimahallin muun esteettömyyden tai julkisen uintivuoron sulusta ei ole kyse."}},
    ]},
  { section:"fi-mukkulan-kartanon-rantasaunat",name:"Mukkulan Kartanon rantasaunat",code:"398",
    environment:"mixed",address:"Niemenkatu 30, 15240 Lahti",website:"https://www.mukkulankartano.fi/fi/rantasauna",
    entries:[
      // The exact same property operator announces a separate café closure.
      // Keep public sauna hours, private group menu and amenities independent.
      {url:"https://www.mukkulankartano.fi/fi/etusivu",checkedAt:"2027-01-01T06:54:15.119Z",
        digest:"e6b16887ce6d45767f5b2e8c1b597135a5889953239757a8813241b1f3fbe451",
        plannedNotice:{from:"2027-01-01",ongoing:true,
          text:"Kartanon 1.1.2027 tarkistetulla tiedotesivulla Rantakahvila Bellevue ilmoitetaan suljetuksi toistaiseksi. Kahvilan uudelleenavautumisesta ei ole vahvistettua päivää; rantasaunan omat varaus- ja aukioloehdot ovat erilliset."}},
      // Exact current owner detailed two named shoreline sauna rooms, support lounges/meeting rooms and warm tub; independent completed architect restoration of
      // physically separate 1960s Rantasauna, current owner property separates hotel and restaurant. https://www.mukkulankartano.fi/fi/etusivu SHA
      // e6b16887ce6d45767f5b2e8c1b597135a5889953239757a8813241b1f3fbe451; https://latvavaara.fi/kohteet/mukkulan-kartano/ SHA
      // 33504f059b8c7964aa3b9da6a7ce2dacef50416926f80c2450bf5533aeb29d7d
      {"url":"https://www.mukkulankartano.fi/fi/rantasauna","sectionId":"fi-mukkulan-kartanon-rantasaunat","checkedAt":"2027-01-01T18:20:00.000Z","digest":"fe74acf16785f67c78087ceaa6b7908ccec1a3737148780c58b1cf5b160e6cf5","scoped113Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Mukkulan Kartanon Anna- ja William-rantasaunan omassa saunapalvelussa ei ole erillistä omatoimiseen harjoitteluun tarkoitettua kuntosalia. Saunatilojen oleskelu- ja kokoustilat sekä palju ovat muita palveluja. Tämä ei koske kartanohotellia tai ympäristön muita liikuntapaikkoja."}},
      // Same current owner complete detached Anna/William sauna rooms with independent completed architect restoration above. Private group menu is an order from separate estate restaurant, not café in sauna.
      // Current municipality park inventory https://www.lahti.fi/vapaa-aika/luonto-ja-aktiviteetit/puistot-ja-viheralueet/mukkulan-kartanonpuisto-ja-lahtienergia-tapahtumapuisto/ SHA e4f28bace0312b049a62dce72c1f8e63855f494cabe323f0d8d937a4394f0bb8 distinguishes detached 1965 sauna and separate nearby shore café.
      // Preserve separately listed Bellevue existing closure notice and café building, no whole estate assertion, no new opening or restaurant-access claims.
      {"url":"https://www.mukkulankartano.fi/fi/rantasauna","sectionId":"fi-mukkulan-kartanon-rantasaunat","checkedAt":"2027-01-01T21:51:08.109Z","digest":"fe74acf16785f67c78087ceaa6b7908ccec1a3737148780c58b1cf5b160e6cf5","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Mukkulan Kartanon Anna- ja William-rantasaunojen omissa saunatiloissa ei ole varsinaista kahvilaa. Kartanon ravintola, ryhmille erikseen tilattava saunamenu sekä uimarannan erillinen Rantakahvila Bellevue (ilmoitettu suljetuksi toistaiseksi 1.1.2027) ovat eri palveluja."}},
    ]},
  { section:"fi-avantosauna-lauteet-siilinjarvi",name:"Avantosauna Lauteet",code:"749",
    environment:"mixed",address:"Jokisuuntie 16, 71800 Siilinjärvi",
    website:"https://lauteetsauna.fi/",
    entries:[
      // Operator's building history describes a generously sized terrace
      // expressly for sauna cooling and seated rest after swimming.
      // https://lauteetsauna.fi/tarina/
      // Reviewed 2027-01-01T09:54:12.558Z:
      // 48a89ff49682eca6fe934255b45aae971325406dc9213eb11407c02244bc5aa1
      // Government-funded delivered case confirms the terrace was built
      // and is used for cooling off, not just future plans.
      // https://maaseutu.fi/tarina/avantomaakari-kutsuu-lauteille/
      // Reviewed 2027-01-01T09:54:13.120Z:
      // 751678e947ad8ba9dd6830ccd364b59307f82317310e52e72353fd8763072b04
      // Current public day and season wristband rules cover the terrace.
      {url:"https://lauteetsauna.fi/ohjeet-saunomaan-tulijalle/saunaetiketti/",
        checkedAt:"2027-01-01T09:54:12.025Z",digest:"e4d75576a47f2cdc456407f86d5a622d0fa61ec2f0d0bb3eb2f7023b4070bc52",
        amenities:{relaxArea:true},amenityNotes:{relaxArea:"Saunojien käytössä on tilava ulkoterassi, joka on suunniteltu vilvoitteluun ja istuskeluun uinnin jälkeen. Toimijan saunaetiketissä myös terassilla käytetään saunan kertaranneketta tai kausimerkkiä. Erillistä sisäoleskelutilaa ei ole vahvistettu."}},
      // Independent on-site Leader funder Feb2022 completed exact facility confirms one sauna room, changing, terrace and natural lake; current owner detailed architect
      // history https://lauteetsauna.fi/tarina/ digest 48a89ff49682eca6fe934255b45aae971325406dc9213eb11407c02244bc5aa1 and current ordinary public visitor rules digest
      // bf751463ef67749acc3570c29cc93bd8175c71319e05298c73be85f37e9d5622 confirm same building and separate nearby POPareena and outdoor beach. Municipal current named
      // sauna. Native current operator https://lauteetsauna.fi/ digest 255282b4b47a72de118a811d220b88b019e9eddee32c57d5a911974cfee5829f.
      {"url":"https://kalakukkory.fi/rahoitusesimerkkeja-yritykset-ja-maatilat/yrittajana-entisella-kylakoululla/","sectionId":"fi-avantosauna-lauteet-siilinjarvi","checkedAt":"2027-01-01T16:16:56.000Z","digest":"5536f62950ae476bb9db35f550bc0d0aa6c4c1d1e3246187b1fe63f579369aee","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tämän Siilinlahden yleisen saunarakennuksen tavalliseen saunapalveluun ei kuulu sisäkuntosalia; uimarannan ja POPareenan muut liikuntapalvelut ovat erillisiä.","hotTub":"Tämän Siilinlahden yleisen saunan tavallisessa saunapalvelussa ei ole erillistä lämmintä poreallasta; vilvoittelu tapahtuu terassilla ja uinti järvessä."}},
    ]},
  { section:"fi-tervakosken-uimahalli",name:"Tervakosken uimahalli",code:"165",
    environment:"indoor",address:"Tervajoentie 4, 12400 TERVAKOSKI",
    website:"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/tervakosken-uimahalli/",
    entries:[
      // Municipality's own current 2026–27 visitor programme names both
      // jumping structures. The November municipal maintenance official
      // explicitly identified the physical diving tower in an on-site
      // Yle interview, with surface cracks and repair plans.
      // https://yle.fi/a/74-20258174
      // Reviewed 2027-01-01T09:51:48.967Z:
      // 229f7530e45e094d7d814c371eec34f237131e49bc65a472d7e1123c5c71a43f
      // The municipality confirms the facility reopened on 21.11.2026
      // after safety repairs; neither source confirms a tower height or
      // specifically when its own separate repair was completed.
      // https://www.janakkala.fi/uutiset/uimahalli-avautuu-lauantaina/
      // Reviewed 2027-01-01T09:52:08.102Z:
      // 517109bde0a7d76d7a3708e89e6925e1bad0722522aa86a6e362313f0883c67e
      {url:"https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/tervakosken-uimahalli/",
        checkedAt:"2027-01-01T09:51:48.613Z",digest:"66bdf1c2f1d312c02320aab9f160c56c9dde6c9930dae63f0f8859b0bcf98579",
        amenities:{divingTower:true},amenityNotes:{divingTower:"Uimahallissa on hyppytorni. Kunnan kiinteistöpäällikkö kuvasi sen korjaustarvetta marraskuussa 2026, ja kauden 2026–2027 ohjelmassa on hyppytunteja ja hyppytelineitä. Tarkista hyppytornin käytettävyys ja sallitut hyppykorkeudet henkilökunnalta; tornin erillisen korjauksen valmistumista ei ole vahvistettu."}},
    ]},
  { section:"fi-vetokannaksen-talviuimapaikka",name:"Vetokannaksen talviuimapaikka",code:"092",
    environment:"outdoor",address:"Vantaanlaaksontie 3, 01610 Vantaa",
    website:"https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/vetokannaksen-talviuimapaikka",
    entries:[
      // Exact statutory 2026 beach facility inventory §3.6 and same current municipal winter swimming place; independent native June 8 2026 councillor initiative
      // https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 explicitly no capital-region public beach fixed tower (not adopted technical finding).
      // Earlier direct native exact 2026 profile p12 one dock and 2 pontoons, current winter operator and Dec29 2026 notice corroborate unchanged covered structure, dredging and restrictions separate. Retain all current safety guidance.
      {"url":"https://www.vantaa.fi/sites/default/files/document/Uimavesiprofiili_Vetokannas_2026.pdf","sectionId":"fi-vetokannaksen-talviuimapaikka","checkedAt":"2027-01-01T09:47:33.296Z","digest":"3faed37404f7910232a8c9e62f1c6b33e94b7454124e9f004f5ff1bcf1486513","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Vetokannaksen talviuimapaikan ja saman uimarannan rakenteissa ei ole kiinteää uimahyppytornia. Vuoden 2026 uimavesiprofiilissa on laituri ja kaksi ponttonilaituria; tarkista nykyiset käytettävissä olevat kulkuväylät ja kaupungin talviuintitiedotteet. Tieto ei anna hyppylupaa."}},
      // City decision VD/2244/00.01.02.02/2022 of 8.9.2022 compares both
      // city-managed winter swimming sites: both have heated changing
      // rooms and toilets; only Kuusijärvi additionally has a sauna.
      // https://www.kuntalaisaloite.fi/decision/attachment/2128/Vastaus_kuntalaisaloitteeseen_pdf
      // Reviewed 2027-01-01T09:43:16.170Z, PDF digest
      // 9f1dcbea3a357fc359970130c3625a053606b0df2015348e7b541cdac1dabbf0.
      // Current exact winter service description and December 2026 notice
      // corroborate the same heated changing-room/WC building. The 2026
      // statutory water profile p.12 explicitly inventories the entire
      // beach, including changing/showers/WC building, with no sauna.
      // https://www.vantaa.fi/sites/default/files/document/Uimavesiprofiili_Vetokannas_2026.pdf
      // Checked 2027-01-01T09:47:33.296Z SHA256
      // 3faed37404f7910232a8c9e62f1c6b33e94b7454124e9f004f5ff1bcf1486513.
      // The distinct Kuusijärvi city operating saunas remain confirmed:
      // https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-saunat
      // Checked 2027-01-01T09:47:36.731Z digest
      // b23a980672f88e1fd30ba1b085c2264fe0d8c10eb89ffe9dc01cb1fba073942a.
      // Do not extend the negative to any separate sauna.
      {url:"https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/vetokannaksen-talviuimapaikka",
        checkedAt:"2027-01-01T09:43:16.170Z",digest:"9d1b26a681d8836778863907f0bb4378bd911f7a85c30b731a3c2690c6032625",
        sectionId:"fi-vetokannaksen-talviuimapaikka",
        priorUnknownAmenities:{sauna:{available:null,note:"Mahdolliset erilliset saunapalvelut eivät ole tämän kaupungin talviuintipaikan palveluja."}},
        amenities:{sauna:false},amenityNotes:{sauna:"Vantaan kaupungin Vetokannaksen talviuintipaikalla on lämmin pukuhuone- ja wc-rakennus, ei kaupungin talviuintisaunaa. Kaupungin 8.9.2022 vastauksessa sauna kuuluu Kuusijärven talviuintipaikkaan; 1.1.2027 tarkistettu Vetokannaksen palvelukuvaus vahvistaa saman pukutilapalvelun. Mahdolliset erilliset saunapalvelut eivät kuulu tähän talviuintipaikkaan."}},
    ]},
  { section:"fi-kuusijarven-saunat-vantaa",name:"Kuusijärven saunat",code:"092",
    environment:"indoor",address:"Kuusijärventie 3, 01260 Vantaa",
    website:"https://www.cafekuusijarvi.fi/saunat",
    entries:[
      // Architect's commissioned, completed 2025 project explicitly identifies
      // cooling terraces for Havu and Pihka. Recent architecture journal
      // (Dec 2026) confirms the finished terraces provide cooling-off spaces:
      // https://www.ark.fi/en/2026/12/kuusijarvi-smoke-saunas-and-visitor-pavilion/
      // SHA 27e44955dc548fe39ab1697f4be54a9e34820f5b87e0e931b589794dbb5a36fa
      // checked 2027-01-01T10:24:45.295Z. Current public operator confirms
      // named Havu/Pihka at exact facility: 53da100c437cb4a77e8af618ed1b94b0fa9953d191bcc42d2763659a2bd796b3
      // checked 10:24:45.700Z; municipal same site at
      // https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-saunat .
      {url:"https://merarkkitehdit.fi/en/ajankohtainen/kuusijarvi-smoke-saunas/",checkedAt:"2027-01-01T10:24:44.992Z",
       digest:"5923a25b2c82a9947b982843163f4238d49de28424ce41fcc598873d6540fca2",
       amenities:{relaxArea:true},amenityNotes:{relaxArea:"Havu- ja Pihka-savusaunojen yhteydessä on maastoon sovitetut ulkovilvoitteluterassit. Tämä koskee savusaunojen asiakkaita, ei erillistä talviuintipaikkaa tai pelkkää sähkösaunalippua; ei erillistä sisätilojen relax-osastoa."}},
    ] },
  { section:"fi-kuusijarven-talviuimapaikka",name:"Kuusijärven talviuimapaikka",code:"092",
    environment:"outdoor",address:"Kuusijärventie 3, 01260 Vantaa",
    website:"https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka",
    entries:[
      // Exact statutory 2026 beach facility inventory §3.6 and same current municipal winter swimming place; independent native June 8 2026 councillor initiative
      // https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 explicitly no capital-region public beach fixed tower (not adopted technical finding).
      // Native exact city beach rules https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-uimaranta SHA ad87a47647c48f50a283b7ca7f75109daa1ee825b160c98e7e6b0344cb9aff01 explicitly jump only from marked pier ends.
      // Native 23 Oct 2026 work notice SHA edebc238a0d72036e23dcca50a78eebf5b20a65332c18169e7036c1204af1652 new accessible jetty east of existing, not a tower. Planned May end not guaranteed; no safety scope transfer.
      {"url":"https://www.vantaa.fi/sites/default/files/document/Uimavesiprofiili_Kuusij%C3%A4rvi_2026.pdf","sectionId":"fi-kuusijarven-talviuimapaikka","checkedAt":"2027-01-01T23:35:28.688Z","digest":"2babdc11ea2bbc93238755e4bc84d675b59c49ccd491d4ec0f84b4289cb961c9","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Kuusijärven kaupungin talviuimapaikan ja saman uimarannan rakenteissa ei ole kiinteää uimahyppytornia. Kesäuimarannan ohjeen sallitut hyppypaikat ovat laiturien päädyissä; talvikäyttöä ei ole vahvistettu. Vuoden 2026–2027 esteettömän uimapaikan rakennustyöt voivat rajoittaa talviuintia; seuraa kaupungin tiedotteita."}},
      // The exact city winter-swimming page explicitly links the named
      // café, and the city's food-services page confirms its public
      // year-round location in the recreation area's main building.
      // https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka
      {url:"https://www.vantaa.fi/fi/ruoka-ja-juoma-kuusijarvella",checkedAt:"2027-01-01T06:52:10.263Z",
        digest:"9b7164b8b47ca5455d6f706021f9a1f72a73f09fbd33fc88bff093023558c120",
        amenities:{cafe:true},amenityNotes:{cafe:"Kuusijärven virkistysalueen päärakennuksessa toimii erillinen Café Kuusijärvi -kahvilaravintola; kaupunki linkittää palvelun talviuimapaikan sivulta. Kahvilalla on omat maksunsa ja aukioloaikansa, ei osa avanto- tai pukutilamaksua."}},
      // Current exact owner full winter access: avanto/steps/cold cabins and Karhunpesä male/female changing, explicitly no showers/WC. Independent current separate sauna operator https://www.cafekuusijarvi.fi/saunat/ native SHA 99362d4d251597ffa857a421b575cfd780bc6641c191967185020171a6825048 at 2027-01-02T02:59:25.545Z explicit independent smart wristband ticket and named Kaarna/Kuusi bathing/changing facilities, not Karhunpesä. Official LIPAS exact winter ID516654 type3240/city92 projection SHA 660dc6140fe675d7ce8d25f7970f626469ce5a66e1ab9312bdf553853c311ffd at 02:59:03.146Z same address and point within metre. No inference from absent registry keys. Existing independently mapped Café Kuusijärven Saunat remains sauna true; wider café, construction notices, other outdoor services and water scope preserved.
      {"url":"https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/kuusijarven-talviuimapaikka","sectionId":"fi-kuusijarven-talviuimapaikka","checkedAt":"2027-01-02T02:59:25.002Z","digest":"0ebe117da77109886235b8cde74184ac03b9f2661607b5bafae053dc688754fc","scoped123Amenity":true,"negativeProofThrough":"2027-05-15","amenities":{"sauna":false,"hotTub":false},"priorUnknownAmenities":{"sauna":{"available":null,"note":"Mahdolliset erilliset saunapalvelut eivät ole tämän kaupungin talviuintipaikan palveluja."}},"amenityNotes":{"sauna":"Vantaan kaupungin Kuusijärven talviuimapaikka ja Karhunpesän kausimaksullinen pukutilapalvelu käsittävät avannon, portaat, pukukopit ja erilliset pukuhuoneet, eivät saunaosastoa. Café Kuusijärven erikseen liputettavat sähkö- ja savusaunat ovat oma palvelunsa ja tässä luettelossa erillinen kohde.","hotTub":"Vantaan kaupungin Kuusijärven talviuintipaikan avanto-, pukukoppi- ja Karhunpesän pukutilapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä; tieto ei koske erikseen liputettavia saunatiloja tai muita virkistysalueen palveluja."}},
    ]},
  { section:"fi-haukilahden-talviuintipaikka-espoo",name:"Haukilahden talviuintipaikka (Mellsten)",code:"049",
    environment:"outdoor",address:"Mellstenintie 6, 02170 Espoo",website:"https://www.espoo.fi/fi/toimipisteet/44522",
    entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Haukilahden_uimaranta_saavutettava_0.pdf","sectionId":"fi-haukilahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"1c6f61b9bc40ba63839bc85f2deefae59cd6c042c52b6a259ad6310ce05a1df7","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // The café operator is on this exact beach and publishes its own
      // beach/winter-swimming visitor guide and city reference. The
      // separately paid café is not a municipal changing-room amenity.
      // https://www.cafemellsten.com/haukilahden-uimaranta
      // https://www.cafemellsten.com/yhteystiedot
      {url:"https://www.cafemellsten.com/",checkedAt:"2027-01-01T06:52:11.545Z",
        digest:"27a8aa2e1f4b28d2c28b128d7015f974c92c13b31a1e0400a825bf97d25ed3e8",
        amenities:{cafe:true},amenityNotes:{cafe:"Mellstenin uimarannalla toimii ympärivuotisena erillinen Café Mellsten, joka opastaa myös talviuintipaikan vieraita omalla rantasivullaan. Kahvilan omat aukioloajat ja maksut; talviuintiranneke ei sisällä kahvilapalveluita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Complete regulated beach equipment/services §3.5 guard building, shared
      // summer café changing/wc, outdoor shower, dock. Current winter named heated changing only; no sauna or shower. Preserve café season and separately operated
      // facilities. Native current operator https://www.espoo.fi/fi/toimipisteet/44522 digest 6f567837eb74feb82796c03a10bf3dcbbc536157c2b9a67dbbac330e2125aec1.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Haukilahden_uimaranta_saavutettava_0.pdf","sectionId":"fi-haukilahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"1c6f61b9bc40ba63839bc85f2deefae59cd6c042c52b6a259ad6310ce05a1df7","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
    ]},
  { section:"fi-stansvikin-kartanon-rantasauna-helsinki",name:"Stansvikin kartanon rantasauna",code:"091",
    environment:"mixed",address:"Stansvikintie 1, 00590 Helsinki",website:"https://stansvikinkartano.fi/rantasauna/talvikausi",
    entries:[
      // The sauna's winter programme links discounted restaurant lunch
      // for winter swimmers, but the separate restaurant operator now
      // explicitly announces its winter closure, checked 1 January.
      // Do not infer the sauna or its nearby public restaurant is open.
      {url:"https://ravintolastansvik.fi/",checkedAt:"2027-01-01T06:52:22.597Z",
        digest:"78d3320196cfbf059662bf5edf531bc6cd1ef58aa488004c66e538bc204983ab",
        plannedNotice:{from:"2026-12-19",ongoing:true,
          text:"Ravintola Pisara Stansvik ilmoittaa olevansa talvikaudeksi suljettu 19.12.2026 alkaen (tiedote tarkistettu 1.1.2027). Talviuimareiden lounasetu on erillinen ravintolapalvelu; tarkista ravintolan avautuminen ennen vierailua. Tiedote ei koske rantasaunan uinti- tai saunavuoroja."}},
    ]},
  { section: "fi-rautalammin-uimahalli", name: "Rautalammin uimahalli", code: "686",
    environment: "indoor", address: "Koulutie 14, 77700 Rautalampi",
    website: "https://api.lipas.fi/v1/sports-places/508202",
    entries: [
      // 2 Dec committee's decision was conditional on the council not
      // modifying the pool budget. The 15 Dec adopted budget enumerates
      // its amendments; no amendment to the swimming hall is recorded:
      // https://rautalampi.cloudnc.fi/fi-FI/Toimielimet/Kunnanvaltuusto/Kokous_15122026/Talousarvio_vuodelle_2027_ja_taloussuunn(39366)
      // Keep this advance season guidance separate from explicit daily
      // public hours and exact exceptions, which require current timetables.
      { url: "https://rautalampi.cloudnc.fi/fi-FI/Toimielimet/Hyvinvointilautakunta/Kokous_2122026/Uimahallin_aukiolo_kevaalla_2027_seka_ka(39333)",
        checkedAt: "2027-01-01T06:33:29.693Z",
        digest: "69dd8ad47c44ba3205636e6b3b831b7b30dc8fc9cab0c471fb8a8edfb877f25e",
        plannedNotice: { from: "2027-05-15", to: "2027-08-31",
          text: "Kunnan julkaistujen päätösten mukaan kevätkausi päättyy 14.5.2027 ja seuraava kausi on 1.9.2027–12.5.2028. Tarkista yksittäiset uintivuorot ja poikkeukset uimahallilta." } },
    ] },
  {"facility":"fi-valkealatalon-uimahalli","section":"fi-valkealatalon-rantasauna","name":"Valkealatalon rantasauna","code":"286","environment":"mixed","address":"Toikkalantie 5, 45370 Valkeala","website":"https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/valkealatalon-uimahalli/","entries":[
      // Exact current municipal same named sole dock summer/winter profile updated 8 Sep 2026. Independent current operator https://likolammentalviuimarit.fi/rantasauna/ SHA154d91d4e8f82ab0eb8c1d8511505c9967e9721f3e7292846b218ac12e9326f7 at 2027-01-02T00:47:20.411Z and firsthand current installation https://www.hagerlund.net/fi/kouvolan-uimarannat/likolammen-uimaranta SHAed15f3fdc11d6c6324b8db1efb09f3df8bcecae621170f3b81d95db283496625 at 00:47:22.623Z. No clock change from conflicting advertised sauna opening.
      {"url":"https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/ulkoliikunta/uimarannat-ja-talviuintipaikat/","sectionId":"fi-valkealatalon-rantasauna","checkedAt":"2027-01-02T00:47:16.136Z","digest":"60d07a98a8c01977c1d41951204901feb2c5c6277a074d15b544ee4159fe6d3b","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Valkealatalon rantasaunan omassa Likolammen julkisessa talviuintipaikassa on uimalaituri; nykyisessä rannan dokumentoidussa kokonaisuudessa ei ole erillistä kiinteää uimahyppytornia. Tämä tieto ei koske uimahallia tai muita uimapaikkoja eikä anna hyppylupaa."}},
    ]},
  { section: "fi-saunaravintola-kaihu-mikkeli", name: "Saunaravintola Kaihu", code: "491",
    environment: "mixed", address: "Pursialankatu 5, 50100 Mikkeli",
    website: "https://mikkelipuisto.fi/saunaravintola-kaihu/",
    entries: [
      // Kaihu's own calendar lists exactly five 2027 sauna-yoga sessions;
      // its homepage independently names the same dates.
      { url: "https://mikkelipuisto.fi/tapahtuma/saunajooga-kaihulla/", checkedAt: "2027-01-01T06:27:06.982Z",
        digest: "91caf020787c650ff317c4abe4967c6e2b003e529302943a170c935486ff3c4c",
        sectionId: "fi-saunaravintola-kaihu-mikkeli", courseValidTo: "2027-05-29",
        amenities: { classes: true },
        classGuidance: "Saunajoogaa Kaihulla lauantaisin 30.1., 27.2., 27.3., 24.4. ja 29.5.2027 klo 11–11.45. Hinta 20 €/hlö, paikat varattava etukäteen soittamalla; tarkista saatavuus. Joogan jälkeen voi saunoa ja vilvoitella klo 13 asti. Ei tavallinen saunavuoro." },
      // Exact current full ordinary floating sauna owner and two independent completed 2024 suppliers full 270m2 sauna/restaurant/terrace physical structure, current
      // chain corroboration https://novenberg.fi/projekti/saunaravintola-kaihu-mikkeli/ SHA b1d2f94600c11ad4c131347db5e86fb7deaba8a5e7059df757756d0c0a27b0c2;
      // https://bluetfloatingsolutions.com/fi/uutiset/saunaravintola-kaihu SHA ac42b63cd3437b3eb99f37d38538af110ec26ab99d5a1154c49586bcfd191111;
      // https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu SHA f8432672d0bd8d21a3f8f5a0a64a6e7c4b3fe3281b9888a37b6560bf6bad27e0
      {"url":"https://mikkelipuisto.fi/saunaravintola-kaihu/","sectionId":"fi-saunaravintola-kaihu-mikkeli","checkedAt":"2027-01-01T18:05:00.000Z","digest":"5fc2210190a05b5646ad96719cb631e7688ad543d20b410d2e25a6954977c73b","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kaihussa ei ole erillistä omatoimiseen harjoitteluun tarkoitettua kuntosalia nykyisen kelluvan saunaravintolan yleisösaunapalvelussa. Kohteessa on kaksi saunaa, vilvoitteluallas ja lounge sekä kesäterassi. Tämä ei koske Mikkelipuiston muita erillisiä palveluja tai ulkoliikuntaa."}},
      // Exact current S Group operator water offer and independently completed whole 2024 floating infrastructure/sole pool/safety check https://bluetfloatingsolutions.com/fi/uutiset/saunaravintola-kaihu SHAc6931ca3fb1e4b49819dec18fa134fdc88302700628344066baf8bf516db3691 at 2027-01-02T00:48:30.051Z; actual completed aerial at that source shows full floating structure and lake access, no tower (not visualisation). https://novenberg.fi/projekti/saunaravintola-kaihu-mikkeli/ SHAe574db93a99fdbcf43acdafb6cea59b4d79430eb9682e93297b5f9aac2542f92 at 00:48:32.084Z. Current separate municipal beach with tower https://mikkeli.fi/tietoja-mikkelista/mita-tehda-mikkelissa/luonto/ SHA9b69ac0ddf76548af32232c6f26bdf4137877df450628eee4f58357fc45d0cc7 at 00:50:08.174Z. No lake/jet/jump permission inference.
      {"url":"https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu","sectionId":"fi-saunaravintola-kaihu-mikkeli","checkedAt":"2027-01-02T00:48:28.453Z","digest":"1e6a615c01001425c921a67fa2c130f70df1db0f3a9d2fe60d09446acac37315","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Kaihussa ei ole erillistä kiinteää uimahyppytornia omassa kelluvassa saunaravintolassa. Tavalliseen saunakäyntiin kuuluu lämmitetty ulkoallas sekä mahdollisuus järviuintiin. Kaupungin erillisen Kaihun uimarannan hyppytorni ei kuulu saunaravintolaan. Tieto ei anna hyppylupaa."}},
      // Exact current S Group operator nominal +28 C outdoor heated pool; completed independent floating pool installation and separately named lake/avanto corroborate single constructed basin. See current tower scope evidence above (Bluet c6931ca3..., Novenberg e574db93...). No inferred length/depth/jet/winter availability.
      {"url":"https://www.raflaamo.fi/fi/ravintola/mikkeli/saunaravintola-kaihu","sectionId":"fi-saunaravintola-kaihu-mikkeli","checkedAt":"2027-01-02T00:48:28.453Z","digest":"1e6a615c01001425c921a67fa2c130f70df1db0f3a9d2fe60d09446acac37315","kaihuPool131":true},
    ] },

  { section: "fi-usva-spa-helsinki", name: "USVA Spa by Terhen", code: "091",
    environment: "indoor", address: "Mannerheimintie 5, 00100 Helsinki",
    website: "https://usvaspa.fi/",
    entries: [
      // USVA membership expressly identifies the same-hotel café partner.
      // Independently verified hotel-operated café and shared-gift-card
      // physical crosswalk on 2027-01-01T06:04:27.050Z and .277Z:
      // https://hansacafehelsinki.com/hansa-cafe-bar/
      // d559384feb1fb2decd9671cab6ab10e969aad9dd2df7158a90c7e13bbe2b2868
      // https://hansacafehelsinki.com/lahjakortit/
      // bb6a2bb330b4da190a7f8f72720df8c4eb739cca3d5a89c53be43ef90b5a18f9
      // This is a separate café/bar/brasserie, not a snack-only spa cashier
      // or a promise that refreshments are included in a swimming ticket.
      { url: "https://usvaspa.fi/memberships/", checkedAt: "2027-01-01T06:04:26.766Z",
        digest: "c87136054ac23f3e9477924137f9f629bf7bc594135bd7b2e269df26d2c8ca49",
        amenities: { cafe: true },
        amenityNotes: { cafe: "Samassa Grand Hansa -hotellissa toimii erillinen Hansa Café Bar & Brasserie, johon USVA tarjoaa jäsenetuja. Kahvila-ravintolalla on omat maksunsa ja palveluehtonsa." } },
    ] },

  { section: "fi-lieksan-uimahalli", name: "Lieksan uimahalli", code: "422",
    environment: "indoor", address: "Kainuuntie 7, 81700 Lieksa",
    website: "https://api.lipas.fi/v1/sports-places/505890",
    entries: [
      // The municipality explicitly names a whirlpool in the therapy pool,
      // and the note preserves the physical scope rather than inventing a
      // separate hot tub or assigning other pools' temperatures.
      { url: "https://www.lieksa.fi/vapaa-aika-kulttuuri-ja-matkailu/liikunta-ja-vapaa-aika/liikuntapaikat/sisaliikunta/",
        checkedAt: "2027-01-01T05:49:24.049Z",
        digest: "4dd2d02f2b7c6255c8dabd7d89c98bcadfe1c449997eae2d94f00e94d1f8b7a1",
        lieksaIndoor: true, lieksaTemperatureCorrection: true, amenities: { hotTub: true },
        amenityNotes: { hotTub: "Kunnan kuvauksen mukaan terapia-altaassa on poreallas ja vesihierontapisteitä." } },
    ] },

  { section: "fi-vasatokan-avantosauna-inari", name: "Vasatokan avantosauna", code: "148",
    environment: "mixed", address: "Angelintie 696, 99870 Inari",
    website: "https://vasatokka.fi/ajankohtaista/vasatokan-avanto-ja-sauna/", reservationOnly: true,
    entries: [
      // The exact operator's sauna page describes both public winter bathing
      // and the fireplace lounge between its two shore-sauna departments.
      // Ramp to entrance and accessible WC do not prove access into steam room/water.
      { url: "https://vasatokka.fi/majoitus-ja-palvelut/sauna/", checkedAt: "2027-01-01T05:27:32.392Z",
        digest: "2d91a5d83b957f308977c393ed99faafe049f3feaa22f093a9b72dff77b93c2b",
        amenities: { relaxArea: true },
        amenityNotes: { relaxArea: "Rantasaunan kahden saunaosaston välissä on yhteinen takkatupa, jossa voi oleskella." } },
      // Current exact named shoreline sauna entrance ramp and accessible WC.
      // Same current winter public programme checked 2027-01-01T17:35:02.486Z:
      // https://vasatokka.fi/ajankohtaista/vasatokan-avanto-ja-sauna/
      // e2553420cc64a7a06186cb09a4f048d070ba5d52444478b690dff4074968f701.
      {url:"https://vasatokka.fi/esteettomat-palvelut/",checkedAt:"2027-01-01T17:35:02.232Z",
        digest:"e1ad1f69f65834fdcdff97cd4d83800cb21a0b19faf2b9050e716c79edcd02b1",
        sectionId:"fi-vasatokan-avantosauna-inari",positiveProofThrough:"2027-06-30",
        amenities:{accessible:true},
        amenityNotes:{accessible:"Rantasaunalla on sisäänkäyntiä helpottava luiska ja esteetön WC. Lauteille siirtymistä, avannon tai järven esteetöntä käyttöä eikä itsenäistä kulkua kaikkiin tiloihin ole vahvistettu; tarkista omat tarpeesi järjestäjältä."}},
    ] },

  { section: "fi-monninkylan-maauimala", name: "Monninkylän maauimala", code: "018",
    environment: "outdoor", address: "Helkamäentie 32, 07230 Monninkylä",
    website: "https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/",
    entries: [
      // The municipality's visitor page identifies the diving tower at this
      // exact outdoor pool. Summer service; not a winter-use claim.
      { url: "https://askola.fi/visitaskola/luontoon/uimaan/", checkedAt: "2027-01-01T05:23:06.383Z",
        sectionId:"fi-monninkylan-maauimala",outdoorInventory:true,
        digest: "1c4cb7699b596a4533def4b9a9588398dab6843595042df350b927e24046ad83",
        amenities: { divingTower: true },
        amenityNotes: { divingTower: "Maauimalassa on hyppytorni kesäkauden uintia varten. Varmista aukiolo ja valvojan ohjeet." } },
      // Current exact Askolan city visitor facilities: two outdoor pools, tower, dedicated summer snack kiosk, changing huts, WC and shower.
      // Native current regional site https://visitkoillisuusimaa.fi/nostoartikkelit/vesien-aarella-koillis-uudellamaalla/
      // SHA 407872c225c8074700381504a3ed3d2f95d987b17e0a4c5c59a85d301d0bef0b corroborates address and complete public scope.
      // The municipal recreation manager states the previously requested sauna was a rented event trailer, July 2025 interview:
      // https://www.itavayla.fi/uutiset/60-vuotta-tayttavassa-maauimalassa-riittaa-kavijoita--monninkylassa-ruuhkahuiput-kestavat-vain-hetken-6.2.79815.fafbe43d5e SHA 35ac84d98764da124ea2eb321a662ec897a41bcd15544bce022568dbe985077f.
      // Current exact municipal operating offer https://askola.fi/vapaa-aika-ja-kulttuuri/liikunta/maauimala/ SHA
      // fafbcabdab1ae15f95199491a7457b477f87921c0f4390b75c27585d03fcb3bb separately lists the 21 Aug 2026 candle-swim+sauna event.
      // No claim about temporary future event sauna, school's adjacent facilities, gym or 2027 opening dates.
      {"url":"https://askola.fi/visitaskola/luontoon/uimaan/","sectionId":"fi-monninkylan-maauimala","checkedAt":"2027-01-01T21:14:27.036Z","digest":"1c4cb7699b596a4533def4b9a9588398dab6843595042df350b927e24046ad83","amenities":{"sauna":false},"amenityNotes":{"sauna":"Maauimalan tavalliseen kesäuintiin ei kuulu omaa saunaa. Kunnan liikunnanohjaaja kuvasi heinäkuussa 2025 vuokratun peräkärrysaunan juhlatapahtuman erilliseksi lisäksi; elokuussa 2026 järjestettiin erillinen kynttiläuinti ja sauna -tapahtuma. Tarkista mahdolliset uudet tapahtumasaunat kunnalta; kesän 2027 ohjelmaa ei ole vahvistettu."},"scoped122Amenity":true,"negativeProofThrough":"2027-06-30"},
      {"url":"https://askola.fi/visitaskola/luontoon/uimaan/","sectionId":"fi-monninkylan-maauimala","checkedAt":"2027-01-01T21:14:27.036Z","digest":"1c4cb7699b596a4533def4b9a9588398dab6843595042df350b927e24046ad83","amenities":{"cafe":true},"amenityNotes":{"cafe":"Maauimalan kesäkioskista saa pikkupurtavaa, makeisia, jäätelöä ja virvokkeita. Palvelu on kesäkauden palvelu; tarkista kesän 2027 aukiolo kunnalta."},"scoped122MonninkylaPositive":true,"positiveProofThrough":"2027-06-30"},
    ] },

  { section: "fi-metsakylpyla-lahde-tahko", name: "Metsäkylpylä Lähde", code: "297",
    environment: "outdoor", address: "Tahkomäentie 335, 73310 Nilsiä",
    website: "https://www.panoramahotel.fi/metsakylpyla/", reservationOnly: true,
    entries: [
      // The exact Forest Spa English page explicitly says none of its five
      // pools stream or bubble. Its ~4°C figure describes the spring source,
      // not a guaranteed measured pool-water temperature; leave that unknown.
      { url: "https://www.panoramahotel.fi/en/spa/", checkedAt: "2027-01-01T04:56:02.395Z",
        digest: "a47914381568d3fc0819e8f36f09ce27d75831efc44608169d2aef05f70ca6c0",
        amenities: { hotTub: false },
        amenityNotes: { hotTub: "Metsäkylpylän viisi allasta ovat rauhallisia ulkoaltaita, joissa vesi ei poreile." } },
      // Current exact owner complete public spa inventory three saunas/five pools and distinct support spaces, corroborated regional tourism, completed supplier site
      // and opening architect; adjacent new winter2027 lodging extension distinct. https://www.tahko.com/yritys/metsakylpyla-lahde/ SHA
      // cfe5fc1e5736bf9362503c9b5b26e2b9e7cc1b48fc505a557f841c0aeb7a4a20; https://ikikivi.fi/referenssi/uusi-matkailukohde-tahkon-huipulla/ SHA
      // 594401a982f0ff0cc49f0adb78479ee4f2032641f261897624fda55c8de103db; https://www.tahko.com/2023/10/18/panorama-landscape-hotel-avataan-1-11/ SHA
      // 928ab7da6ccb2dae52c313b7896fb831251032d7c5f98273909d18ce4a28c2f4; https://www.panoramahotel.fi/majoittuminen-info/ SHA
      // 91eceafec82a7e538ba0600ced80869b5c461d4d0c0ecd455bd2e95642246903
      {"url":"https://www.panoramahotel.fi/metsakylpyla/","sectionId":"fi-metsakylpyla-lahde-tahko","checkedAt":"2027-01-01T18:35:00.000Z","digest":"1d69601806061196bf76e9090e7076b53770794694317937475c205176f1c630","scoped114Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Metsäkylpylä Lähteen omassa julkisessa kylpylätilassa on kolme ulkosaunaa, viisi allasta sekä puku-, pesu- ja oleskelutilat ja baari, ei erillistä omatoimikuntosalia. Hyvinvointi- ja joogaohjelmat sekä hotellin ja uuden majoitusosan muut tilat ovat erillisiä."}},
    ] },

  { section: "fi-lehtimaen-opiston-uimahalli", name: "Lehtimäen Opiston uimahalli", code: "005",
    environment: "indoor", address: "Opistotie 1, 63500 Lehtimäki",
    website: "https://www.lehtimaenopisto.fi/palvelut/", reservationOnly: true,
    entries: [
      // Same school's Kuntotalo therapy service specifies its campus pools,
      // their accessible entry and the >30°C therapy-pool lower bound.
      // No public swim sessions; the public timetable remains unchanged.
      { url: "https://www.lehtimaenopisto.fi/kelan-kurssit-ja-terapia/kuntotalon-avoterapiapalvelut/",
        checkedAt: "2027-01-01T03:31:50.268Z",
        digest: "07a1a987594e1cdc0f232ba716e87bd48b740cd201f9bbc96acfaa647e10d2de",
        sectionId: "fi-lehtimaen-opiston-uimahalli", inventory: [],
        amenities: { accessible: true },
        amenityNotes: { accessible: "Kuntotalon terapia-altaaseen pääsee suihkupyörätuolilla luiskaa pitkin ja kuntouintialtaaseen allasnosturilla. Vain sovittu opisto-/terapiakäyttö; yleisöuintia ei ole tarjolla." },
        pools: [
          { name: "Kuntouintiallas", kind: "lap", add: true },
          { name: "Opetusallas", kind: "teaching", add: true },
          { name: "Terapia-allas", kind: "therapy", add: true, temperatureMinimum: 30 },
        ] },
      // The local respiratory-health association advertises this exact
      // public paid class at the campus pool, expressly for nonmembers too.
      // It is a separately arranged group, not restored public swimming.
      { url: "https://www.hengitysyhdistys.fi/jarviseutu/", checkedAt: "2027-01-01T06:25:38.075Z",
        digest: "86d15a87d8d96ef100f606e775b15ba1bd75fdcaac52435fd680a4e0819a943f",
        sectionId: "fi-lehtimaen-opiston-uimahalli", courseValidTo: "2027-04-06",
        amenities: { classes: true },
        classGuidance: "Järviseudun Hengitysyhdistyksen ohjattu allasjumppa Lehtimäen Opiston uimahallissa tiistaisin klo 17–18 kevätkaudella 12.1.–6.4.2027. Myös ei-jäsenille 8 €/kerta (jäsenille 6 €); varmista osallistumisen ehdot ja tarkat päivät yhdistykseltä. Ei yleisöuintiaika." },
    ] },

  { section:"fi-sipoonjoen-perinnesauna-sipoo",name:"Sipoonjoen perinnesauna",code:"753",
    environment:"indoor",address:"Hindsbyntie 124, 04130 Sipoo",website:"https://saunotus.fi/",
    entries:[
      // Current exact public weekly programme and dated individual events.
      // https://saunotus.fi/saunavuorot/ 2027-01-01T18:04:34.515Z
      // cb9895dad8ed5e40902df9a526170f3bf698288531287f5f550f4ccb88dc7cc9.
      {url:"https://saunotus.fi/tapahtumat/",checkedAt:"2027-01-01T18:04:34.436Z",
        digest:"ad5b34d725953d5a225546a00e417721f77619d12fd8d361c57ac4cd7ea60391",
        sectionId:"fi-sipoonjoen-perinnesauna-sipoo",culturalProgrammeNote:true,retiredClassThrough:"2027-03-05",
        retiredClassGuidance:"Sipoonjoen perinnesaunassa järjestetään ohjattuja Turvetorstaita ja perinnesaunotuksia. Julkaistut vuoden 2027 perinnesaunotuspäivät ovat mm. 22.1., 19.2. ja 5.3. Varmista tapahtuman osallistumisehdot, ajat ja vapaat paikat järjestäjältä. Ohjattu tapahtuma ei ole sama kuin tavallinen saunavuoro.",
        scopedNote:"Julkaistu 1.1.2027: Sipoonjoen perinnesaunassa järjestetään ohjattuja Turvetorstaita ja perinnesaunotuksia. Julkaistut vuoden 2027 perinnesaunotuspäivät ovat mm. 22.1., 19.2. ja 5.3. Varmista tapahtuman osallistumisehdot, ajat ja vapaat paikat järjestäjältä. Ohjattu tapahtuma ei ole sama kuin tavallinen saunavuoro. Ohjelma on ohjattu saunarituaali; se ei vahvista ryhmäliikuntatuntia."},
    ] },
  { section: "fi-saunatemppeli-tampere", name: "Saunatemppeli", code: "837",
    environment: "indoor", address: null, website: "https://www.saunatemppeli.fi/",
    entries: [
      // Jurttasauna at Kaupinojan sauna is explicitly served by Kaupinoja's
      // cashier/changing rooms; the same cashier sells drinks and food.
      // https://talviuimarit.fi/jurttasauna/
      { url: "https://talviuimarit.fi/saunominen-2/",
        checkedAt: "2027-01-01T03:19:39.867Z",
        digest: "681992d296d68d75239dd639ed2ddc6a59ff8d160acc67c7ea689a5822e23c68",
        note: "Saunatemppelin jurttasaunan liput ostetaan Kaupinojan kassalta. Samalta saunan lämmittäjältä voi ostaa juomia ja grillattavaa makkaraa. Varmista kassapalvelu aamusaunavuorolla." },
      // Current operator exact public single wood-fired yurt Kaupinpuistonkatu 1A https://www.saunatemppeli.fi/ digest
      // b879788eec28d60d1c2a93d016e2559b4a5b8526f913f7aef5420b844d80a8ae; hosting association complete single round yurt with two heaters and shared changing/wash,
      // distinct yurt-only vs combined admissions. No transfer from independently offered host facilities; stored address null guard only.
      {"url":"https://talviuimarit.fi/jurttasauna/","sectionId":"fi-saunatemppeli-tampere","checkedAt":"2027-01-01T16:43:00.000Z","digest":"8396d6a61084141af1844d61a6344eca93dca6ae413dd1423a70c02860b32fc0","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Saunatemppelin oman yleisen jurttasaunavuoron saunayurtassa ja sen yhteisissä puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Erillistä Kaupinojan saunapalvelua ei arvioida tällä tiedolla.","hotTub":"Saunatemppelin oman jurttasaunavuoron yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä, puku- ja pesutilat ovat yhteiset Kaupinojan kanssa."}},
      // Operator currently identifies Kaupinojan location, Kaupinpuistonkatu 1A.
      // https://www.saunatemppeli.fi/ 2027-01-01T18:05:02.188Z
      // b879788eec28d60d1c2a93d016e2559b4a5b8526f913f7aef5420b844d80a8ae.
      // Independent Visit Tampere event listing, https://visittampere.fi/saunapaakaupunki/
      // 2027-01-01T18:05:20.745Z 5c858501e11ad0eb314d4fba20a44f1ee91430c3e7a80e97a18392714b181fd3.
      {url:"https://www.saunatemppeli.fi/sauna-rituals",checkedAt:"2027-01-01T18:05:02.263Z",
        digest:"17037e77771c162a3462ad5f3434ddd2bda8b3835767ab9c653e51f76e556c41",
        sectionId:"fi-saunatemppeli-tampere",culturalProgrammeNote:true,retiredClassThrough:"2027-03-20",
        retiredClassGuidance:"Saunatemppelin nykyisessä Kaupinojan jurttasaunassa (Kaupinpuistonkatu 1A, Tampere) järjestetään Saunakonkelin ohjattuja saunarituaaleja. Visit Tampere listaa rituaalikauden 9.1.–6.3.2027 sekä seremonioita 20.3.2027 asti. Tarkista ohjelma, tarkat ajankohdat ja vapaat paikat järjestäjältä; ei Rauhaniemen entisen sijainnin ohjelma.",
        scopedNote:"Julkaistu 1.1.2027: Saunatemppelin nykyisessä Kaupinojan jurttasaunassa (Kaupinpuistonkatu 1A, Tampere) järjestetään Saunakonkelin ohjattuja saunarituaaleja. Visit Tampere listaa rituaalikauden 9.1.–6.3.2027 sekä seremonioita 20.3.2027 asti. Tarkista ohjelma, tarkat ajankohdat ja vapaat paikat järjestäjältä; ei Rauhaniemen entisen sijainnin ohjelma. Ohjelma on ohjattu saunarituaali; se ei vahvista ryhmäliikuntatuntia."},

    ] },

  { section: "fi-rantakylan-talviuintipaikka-liminka", name: "Rantakylän talviuintipaikka", code: "425",
    environment: "outdoor", address: "Monttutie 4, 91900 Liminka",
    website: "https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/",
    entries: [
      // The municipality confirms a separate sauna entrepreneur at the
      // exact winter swimming site, distinct from municipal changing rooms.
      // https://www.liminka.fi/loylya-lissaa-rantakylassa-paasee-nyt-saunomaan/
      // Current sauna operator confirms its self-service access.
      { url: "https://rantakylansauna.fi/ukk",
        checkedAt: "2027-01-01T03:15:57.515Z",
        digest: "d161e23dd309d15751a05c6252a7d498c74c1895aeac6cba64dacf2c0c6d0cb5",
        amenities: { sauna: true },
        amenityNotes: { sauna: "Rantakylän rannassa toimii erillisen yrittäjän ympärivuorokautinen itsepalvelusauna. Saunaan oma maksu ja ovikoodi; kunnan avanto ja pukusuojan kausimaksu ovat eri palvelu." } },
      // Current exact municipal changing shelter/dock/lighting and outdoor sport; municipal separate winter shelter vs independent single sauna
      // https://www.liminka.fi/rantakylassa-paasee-jalleen-loylyihin/ digest e2566c5b711a7a22f5701b3e3876a74e5bc6b8dad22eb7123a37cc8a2701b86e and current independent
      // separate self-service sauna https://rantakylansauna.fi/ digest 88d3275bffab4de521a2784fe7532aadb540900ada66bf75d2f1fd83899b427f. No fee or access transfer.
      {"url":"https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/","sectionId":"fi-rantakylan-talviuintipaikka-liminka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"214b0ea613dea1922d5f877b39ba25aa65dd295a71947c6a3af7ddc151e2f4c4","scoped109Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Limingan Rantakylän nykyisen kunnan talviuintipaikan pukusuojassa ei ole itsenäistä sisäkuntosalia. Ulkoliikunta ja erillisen saunayrittäjän palvelut eivät kuulu tähän käyttöoikeuteen.","hotTub":"Limingan Rantakylän nykyisen kunnan talviuintipaikan pukusuoja- ja avantoalueella ei ole erillistä lämmintä poreallasta. Erillinen saunapalvelu on eri toimijan järjestämä."}},
      // Current exact municipal changing shelter/dock/lighting and outdoor sport; municipal separate winter shelter vs independent single sauna
      // https://www.liminka.fi/rantakylassa-paasee-jalleen-loylyihin/ digest e2566c5b711a7a22f5701b3e3876a74e5bc6b8dad22eb7123a37cc8a2701b86e and current independent
      // separate self-service sauna https://rantakylansauna.fi/ digest 88d3275bffab4de521a2784fe7532aadb540900ada66bf75d2f1fd83899b427f. No fee or access transfer. Same
      // exact continuing physical site and current ordinary public offer; separate businesses or seasonal events are not included. No pricing, hours or new access
      // proof.
      {"url":"https://www.liminka.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/ulkoliikuntapaikat/","sectionId":"fi-rantakylan-talviuintipaikka-liminka","checkedAt":"2027-01-01T19:09:00.000Z","digest":"214b0ea613dea1922d5f877b39ba25aa65dd295a71947c6a3af7ddc151e2f4c4","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän talviuintipaikan tavallisessa omatoimisessa uinti- ja pukutilapalvelussa ei ole omaa kahvilaa. Rannalla toimii erillinen yksityinen itsepalvelusauna, eikä se kuulu kaupungin pukusuojaan."}},
    ] },

  { section: "fi-levi-hotel-spa", name: "Levi Hotel Spa", code: "261",
    environment: "indoor", address: "Levintie 1590, 99130 Sirkka",
    website: "https://www.levihotelspa.fi",
    entries: [
      // Water World Levi's official 3 December 2026 visitor PDF names the
      // fitness pool's exact 20 m lane; independent current HTML confirms.
      // Keep other basins' already sourced temperature measurements.
      { url: "https://www.levihotelspa.fi/wp-content/uploads/2026/10/LeviHotelSpaResort_Water_World_info_A4_FI.pdf",
        checkedAt: "2027-01-01T03:04:39.566Z",
        digest: "1b869205a98e6a06065e4c991119750bc2307e6dc4580c251238027621506824",
        // The visitor PDF prohibits jumping into pools. This is a rule,
        // not proof that no physical diving platform exists.
        pdf: true, geometry: true, sectionId: "fi-levi-hotel-spa", leviFitnessLane: true },
      { url: "https://www.levi.fi/info/palvelut/esteeton-levi/",
        checkedAt: "2027-01-01T03:05:40.702Z",
        digest: "005eb750b61f4a187777400c6bcc1ef563f2ef0914e4085106993facfa553564",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Water World Levin etuovi on esteetön, sivu- ja takaovilla luiskat. Etualtaaseen pääsee kiinteällä allashissillä, kuntouintialtaaseen luiskalla suihkupyörätuolilla avustajan kanssa. Suihkupyörätuoli lainattavissa. EU-vammaiskortilla (A) avustaja maksutta; tarkista pukuhuonejärjestelyt etukäteen." } },
    ] },

  { section: "fi-kimmel-spa-joensuu", name: "Kimmel Spa", code: "167",
    environment: "indoor", address: "Itäranta 1, 80100 Joensuu",
    website: "https://www.sokoshotels.fi/hotellit/joensuu/original-sokos-hotel-kimmel/kylpyla",
    entries: [
      // Hotel's own Finnish event text is available at this localized URL.
      // Organizer's two Liveto listings independently identify this exact
      // address and spa. The programme is an advance-booked package, not an
      // ordinary weekly aquatic class.
      { url: "https://www.sokoshotels.fi/et/uudised/12298-kimmelin-hyvinvointipaivat",
        checkedAt: "2027-01-01T02:58:21.657Z",
        digest: "470c1f5c946b889149f6821b7c604021654a7019950c8de5c2d24a6ec2451e16",
        sectionId: "fi-kimmel-spa-joensuu", courseValidTo: "2027-03-07",
        amenities: { classes: true },
        amenityNotes: { classes: "Kimmelin erikseen varattavat hyvinvointipäivät 17.1. ja 7.3.2027: ohjattu aamujooga 10–11.15, yin-jooga ja äänimaljarentoutus 13–14.30, spa-käynti 14.30–16.30. Sisältää brunssin; ei säännöllinen allasjumppa eikä tavallinen kylpylälippu." } },
      // The pool equipment installer identifies the exact 2022 spa
      // delivery and the accessibility lift; no claim that all basins
      // or sauna rooms support the same transfer.
      { url: "https://pool4youpro.fi/referenssi/kimmel-spa/",
        checkedAt: "2027-01-01T03:00:58.947Z",
        digest: "7bf88b4252e08c1fc0309402c6b3b411c2cea4d174b285d331e763bdedae98a2",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Kylpylän tekniikan toimittaja vahvistaa, että Kimmel Spahan toimitettiin vuonna 2022 esteettömyyttä parantava allasnostin. Varmista hotellilta nostimen käyttö, mitkä altaat ovat saavutettavia ja mahdollinen avustajan tarve." } },
    ] },

  { section: "fi-sotkamon-talviuintipaikka", name: "Sotkamon talviuintipaikka", code: "765",
    environment: "outdoor", address: "Niemeläntie 1 A, 88600 Sotkamo",
    website: "https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/",
    entries: [
      // Municipality's 20 May 2025 demolition notice states the old sauna
      // building was replaced by changing rooms and WC. Its opening notice
      // confirms that replacement, and current access is to those rooms.
      // https://www.sotkamo.fi/uutiset/niemelantien-vanha-saunarakennus-puretaan-viikolla-21/
      // https://www.sotkamo.fi/uutiset/sotkamon-kunnan-uusi-talviuintipaikka-avautuu-1-10/
      { url: "https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/",
        checkedAt: "2027-01-01T02:57:15.576Z",
        digest: "425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70",
        amenities: { sauna: false },
        amenityNotes: { sauna: "Vanha saunarakennus purettiin toukokuussa 2025. Tilalle avattiin 1.10.2025 uusi talviuintipaikka, jonka rakennuksessa on miesten ja naisten pukuhuoneet sekä WC, ei saunaa." } },
      // Current exact Niemeläntie1a only men/women changing+WC/access key through May31; explicit old sauna demolition May2025 and replacement with only changing/WC
      // https://www.sotkamo.fi/uutiset/niemelantien-vanha-saunarakennus-puretaan-viikolla-21/ digest 939aa0e4ca0442a1a600150b3d5e15587f4cf575c86a6cfa5fc41da01f55e4c7;
      // completed same property Sep2025 opening https://www.sotkamo.fi/uutiset/sotkamon-kunnan-uusi-talviuintipaikka-avautuu-1-10/ digest
      // 46ef3bf12044017d84559d0613c2fe1c2f83975ddafb903c743c9c6e7940663d. Preserve existing sauna false/access/dock.
      {"url":"https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","sectionId":"fi-sotkamon-talviuintipaikka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70","scoped109Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Sotkamon Niemeläntien nykyisessä yleisessä talviuintipaikan pukuhuone- ja WC-rakennuksessa ei ole itsenäistä sisäkuntosalia.","hotTub":"Sotkamon Niemeläntien nykyisen yleisen talviuintipaikan pukuhuone- ja WC-palvelussa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu luonnonvedessä."}},
      // Current exact Niemeläntie1a only men/women changing+WC/access key through May31; explicit old sauna demolition May2025 and replacement with only changing/WC
      // https://www.sotkamo.fi/uutiset/niemelantien-vanha-saunarakennus-puretaan-viikolla-21/ digest 939aa0e4ca0442a1a600150b3d5e15587f4cf575c86a6cfa5fc41da01f55e4c7;
      // completed same property Sep2025 opening https://www.sotkamo.fi/uutiset/sotkamon-kunnan-uusi-talviuintipaikka-avautuu-1-10/ digest
      // 46ef3bf12044017d84559d0613c2fe1c2f83975ddafb903c743c9c6e7940663d. Preserve existing sauna false/access/dock. Same exact continuing physical site and current
      // ordinary public offer; separate businesses or seasonal events are not included. No pricing, hours or new access proof.
      {"url":"https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","sectionId":"fi-sotkamon-talviuintipaikka","checkedAt":"2027-01-01T19:09:00.000Z","digest":"425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän talviuintipaikan tavallisessa omatoimisessa uinti- ja pukutilapalvelussa ei ole omaa kahvilaa. Uusi vuonna 2025 avattu pukuhuone- ja WC-rakennus korvasi vanhan saunan."}},
      // Current exact Niemeläntie1a only men/women changing+WC/access key through May31; explicit old sauna demolition May2025 and replacement with only changing/WC
      // https://www.sotkamo.fi/uutiset/niemelantien-vanha-saunarakennus-puretaan-viikolla-21/ digest 939aa0e4ca0442a1a600150b3d5e15587f4cf575c86a6cfa5fc41da01f55e4c7;
      // completed same property Sep2025 opening https://www.sotkamo.fi/uutiset/sotkamon-kunnan-uusi-talviuintipaikka-avautuu-1-10/ digest
      // 46ef3bf12044017d84559d0613c2fe1c2f83975ddafb903c743c9c6e7940663d. Preserve existing sauna false/access/dock. Scope exact own dedicated lounge only, changing
      // benches/general rest and other providers preserved.
      {"url":"https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/talviuintipaikka/","sectionId":"fi-sotkamon-talviuintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"425b43e7b29458c0eeff3725c68ef5a74cffa3837b33b92a86d000c4e68f5e70","scoped117Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"relaxArea":false},"amenityNotes":{"relaxArea":"Tämän talviuintipaikan omassa nykyisessä tavallisessa pukutila- ja laituripalvelussa ei ole erillistä oleskelu- tai rentoutumistilaa. Pukutilojen penkkejä ja ympäristön yleisiä levähdyspaikkoja ei ole arvioitu erilliseksi sauna- tai rentoutumistilaksi. Uusi vuonna 2025 avattu pukuhuone- ja WC-rakennus korvasi vanhan saunan."}},
      // Exact 2026 installed winter pier stairs/ladder and safety rope. Current official municipal comparative bathing inventory https://www.sotkamo.fi/vapaa-aika-ja-liikunta/liikuntapalvelut/liikuntapaikat/uimapaikat/ SHA256 e5e10c1efe57268b66d7083e329e2c555724bd0c4cf477b3dd0e927f8406b562 verified 2027-01-02T00:15:32.958Z explicitly separately names Kuikkalampi fixed tower, distinct winter site. Completed current exact 2025 building/site proof and old demolished sauna above, no summer transfer.
      {"url":"https://www.sotkamo.fi/uutiset/talviuintikausi-alkaa-1-10-2026/","sectionId":"fi-sotkamon-talviuintipaikka","checkedAt":"2027-01-02T00:16:01.605Z","digest":"cd359e49d180117ef0548698bfd615d39e9901e03c3c14cc6fb09cb75304d14c","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Sotkamon Niemeläntien nykyisen talviuintipaikan syksyllä 2026 uusitussa laiturissa on uimaportaat ja -tikkaat sekä rajattu uintialue; tässä tavallisessa talviuintipaikassa ei ole kiinteää uimahyppytornia. Kuikkalammen hyppytorni on erillinen kohde. Tieto ei anna hyppylupaa."}},
    ] },

  { section: "fi-mynamaen-uimahalli", name: "Mynämäen uimahalli", code: "503",
    environment: "indoor", address: "Virastotie 1, 23100 Mynämäki",
    website: "https://api.lipas.fi/v1/sports-places/505823",
    entries: [
      // City-maintained public service record identifies the single
      // Irjantalo pool, unchanged location, and its exact dimensions.
      { url: "https://www.suomi.fi/palvelut/palvelupiste/uimahalli-mynamaen-kunta/7c09d632-4987-4dcc-afdc-93ef27b2bc82",
        checkedAt: "2027-01-01T02:39:45.351Z",
        digest: "a0547b82c48b1dbf73bfbd30ffca36188a82eee2db4905b4a0800690f7a3b12c",
        geometry: true, sectionId: "fi-mynamaen-uimahalli",
        geometryPriorSource: { url: "https://www.suomi.fi/palvelut/palvelupiste/uimahalli-mynamaen-kunta/7c09d632-4987-4dcc-afdc-93ef27b2bc82",
          checkedAt: "2026-12-12T08:48:00.000Z" },
        geometryPrior: [{ name: "Pääallas", length: 17 }],
        pools: [{ name: "Pääallas", measuredLength: 17, width: 8, depth: [0.8,1.8] }] },
    ] },

  { section: "fi-saaren-uimahalli", name: "Saaren uimahalli", code: "580",
    environment: "indoor", address: "Akapohjantie 19, 59510 Saari",
    website: "https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",
    entries: [
      // Current municipal site and exact public service point above describe one basin.
      // LIPAS v2 sports-site 505935 active 2026-11-23: one pool, area 75 m², 27 °C.
      // 2027-01-01T11:48:33.795Z SHA256 26eadc9fbbf79d8f419940cecb25493c6b7542a72229ce84c305b00d26b8ac53.
      {url:"https://parikkala.fi/vapaa-aika/liikunta-ja-hyvinvointipalvelut/liikuntapaikat/saaren-uimahalli-ja-kuntosali/",checkedAt:"2027-01-01T11:52:01.116Z",
        digest:"970a64cd1d00e226b044d147bda00d8da682fd750e29e311c00295468c9d9fc2",sectionId:"fi-saaren-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Saaren uimahallin nykyisessä allasosastossa on kunnan ja LIPASin 1.1.2027 tarkistettujen tietojen mukaan yksi 12,5 × 6 m uima-allas (27–28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      // The municipal public-service point describes the one 12.5 x 6 m
      // basin and its exact depth range. Keep its independent temperature
      // source as previously witnessed, not a side effect of geometry.
      { url: "https://www.suomi.fi/palvelut/palvelupiste/saaren-uimahalli-ja-kuntosali-parikkalan-kunta/3660b015-2de9-4a25-9879-ad12e09c5c13",
        checkedAt: "2027-01-01T02:38:44.071Z",
        digest: "9ba4c76407d5e33aee9c3ee054ffc5eb4089b356a2e10afa1a5377bdf8f6c795",
        geometry: true, sectionId: "fi-saaren-uimahalli",
        geometryPriorSource: { url: "https://www.suomi.fi/palvelut/palvelupiste/saaren-uimahalli-ja-kuntosali-parikkalan-kunta/3660b015-2de9-4a25-9879-ad12e09c5c13",
          checkedAt: "2026-12-12T08:48:00.000Z" },
        geometryPrior: [{ name: "Pääallas", length: 12.5 }],
        pools: [{ name: "Pääallas", measuredLength: 12.5, width: 6, depth: [0.95,1.55] }] },
    ] },

  { section: "fi-konneveden-terapia-allas", name: "Konneveden terapia-allas", code: "275",
    environment: "indoor", reservationOnly: true, address: "Maijankuja 2, 44300 Konnevesi",
    website: "https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/terapia-allas/",
    entries: [
      // Exact municipality pool-group use, separate school gym at Sirkantie 6,
      // and current public booking directory with distinct facility products.
      // https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/kuntosali/
      // 2027-01-01T14:36:30.364Z 13957a49e0d67ce96ca61b77d9b9d51586b3fdec9468982df606cdb60a2eeddb
      // https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/terapia-allas/
      // 2027-01-01T14:36:30.414Z 5cf577774ac24767d1c73b277198507c9f27ca728d2f1ae4f12ba8aea989b093
      // https://varaus.asio.fi/onlinekalenteri/konnevesi/guest.php
      // 2027-01-01T14:36:30.546Z 8218a3dfd34f9db7b67fa8542afcdcf198514fb70109a84bf120659538c3f51e
      {url:"https://konnevesi.fi/vapaa-aika-ja-kulttuuri/",sectionId:"fi-konneveden-terapia-allas",
        checkedAt:"2027-01-01T14:36:30.211Z",digest:"8ba84b8c14dce008c8956e2d75d7ae1b87491c2cb0eecef78947631146003268",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan liikuntapaikkaluettelossa ja varauskalenterissa terapia-allas ja Lapunmäen koulun kuntosali ovat erilliset palvelut. Omatoimikuntosali sijaitsee Sirkantie 6:ssa; ryhmän varattava terapia-allas ei sisällä omaa yleisön omatoimikuntosalia. Altaan ryhmävarauksen vastuuhenkilöltä edellytetään pelastustaitoa."}},
      // The municipality's public booking link identifies exactly one
      // therapy pool at the same address, confirming the 6 x 3.5 m size.
      // Depth adjusts to two settings; neither numeric depth is published.
      { url: "https://varaus.asio.fi/onlinekalenteri/konnevesi/guest.php?kt=tila&laji=Liikunta&sijainti=%2A&ctila=126",
        checkedAt: "2027-01-01T02:36:07.629Z",
        digest: "78a5ff88468f55ee3ec7846f86a4732e448952d4788ec8c30684f4624331693f",
        geometry: true, sectionId: "fi-konneveden-terapia-allas",
        geometryPrior: [{ name: "Pääallas", length: 6 }],
        pools: [{ name: "Pääallas", measuredLength: 6, width: 3.5 }] },
    ] },

  { section: "fi-kamp-spa", name: "Kämp Spa", code: "091", environment: "indoor", reservationOnly: true,
    address: "Pohjoisesplanadi 29, 00100 Helsinki", website: "https://kampspa.com/opening-hours",
    entries: [
      // The current FAQ explicitly gives a maximum, not a constant depth.
      // The Finnish spa etiquette independently corroborates the large pool
      // measurement. Do not assign this depth to the separate cold plunge.
      { url: "https://kampspa.com/faq", checkedAt: "2027-01-01T02:25:58.615Z",
        digest: "90f52824a5cb3755b7351ebe5b6fbb56171f528bf82463d46574eea67b5bf343",
        geometry: true, sectionId: "fi-kamp-spa",
        geometryPriorSource: { url: "https://kampspa.com/faq", checkedAt: "2026-12-12T09:54:00.000Z" },
        geometryPrior: [{ name: "Virkistysallas", kind: "leisure", length: 10 }],
        pools: [{ name: "Virkistysallas", kind: "leisure", measuredLength: 10, depthMaximum: 1.2 }] },
      // Current exact hotel spa/members-club pages and completed hotel
      // renovation report independently name separate vitality and cold
      // plunge pools. Restore only omitted cold basin, preserving main
      // FAQ dimensions and without assuming absent whirlpool or a temp.
      // https://kampspa.com/members-club checked2027-01-01T13:48:47.415Z,
      // f6edc8fb05bdddea96e471c66fa09bcae99c18ee5e569bf64158274e07cc4d23.
      // https://hotelkamp.com/article/the-rebirth-of-hotel-kamp checked2027-01-01T13:48:47.487Z,
      // f667c1c93fc6df8aa31b3557d1560244509e64a6613edadf6cc99cc0c7fb4852.
      {url:"https://kampspa.com/about",sectionId:"fi-kamp-spa",checkedAt:"2027-01-01T13:48:47.351Z",
        digest:"c3e7047b72a8eb52c006217d1839119f7cb71fbb116a9f4c42d54758a4e512cd",kampColdBasin:true},

    ] },

  { section: "fi-suolahden-uimahalli", name: "Suolahden uimahalli",
    code: "992", environment: "indoor", address: "Telakkakatu 15, 44200 SUOLAHTI",
    website: "https://api.lipas.fi/v1/sports-places/505968",
    entries: [
      { url: "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti",
        checkedAt: "2027-01-01T02:14:29.625Z",
        digest: "6ca14a5bb6f0fed51d25efbefe6de2f5fac11409c25e162173b2978f9c523829",
        priorAmenities: { classes: { available: true,
          source: { url: "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti", checkedAt: "2026-12-12" },
          note: "Ohjatut vesijumpat ti/to syksyllä 2026." } },
        amenityNotes: { classes: "Kevään 2027 vesijumpat alkavat Suolahdessa ti 12.1. Avoimet jumpat ti 13.15–13.45, to 18–18.30 sekä parittomilla viikoilla to 14.30–15 (Valtran Veteraanien ryhmä, avoin muillekin). Tarkista mahdolliset poikkeukset kaupungilta." },
        classGuidance: "Kevään 2027 vesijumpat alkavat Suolahdessa ti 12.1. Avoimet jumpat ti 13.15–13.45, to 18–18.30 sekä parittomilla viikoilla to 14.30–15 (Valtran Veteraanien ryhmä, avoin muillekin). Tarkista mahdolliset poikkeukset kaupungilta.",
        amenities: { classes: true } },
    ] },

  { section: "fi-saimaan-rauhan-kylpyla", name: "Saimaan Rauhan kylpylä",
    code: "405", environment: "indoor", address: "Rauhanrinne 1, 55320 Rauha",
    website: "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/saimaan-rauha/kylpyla-ja-hoidot/",
    entries: [
      // The English operator edition independently identifies the three
      // measured basins. It also names the jacuzzi and diving
      // pool, but the Finnish edition disagrees on diving depth (2.4/2.5 m).
      // Do not infer this measurement, an exact count or restricted rooftop
      // or additional-fee sauna-world pools for this indoor public layout.
      { url: "https://www.holidayclubresorts.com/en/hotels-resorts/saimaan-rauha/spa-and-treatments/",
        checkedAt: "2027-01-01T02:01:50.756Z",
        digest: "43c1edea8d89878067a61e85fda9d89245a093e8772f4dd0a3cf8b840a1096d6",
        geometry: true, inventory: [], sectionId: "fi-saimaan-rauhan-kylpyla",
        pools: [
          { name: "Vauva-allas", kind: "leisure", add: true, depth: [0.26, 0.26] },
          { name: "Lastenallas", kind: "leisure", add: true, depth: [0.7, 0.7] },
          { name: "Virtaava allas", kind: "leisure", add: true, depth: [1.3, 1.3] },
          { name: "Hyppyallas", kind: "diving", add: true },
          { name: "Poreallas", kind: "leisure", add: true },
        ] },
    ] },

  { section: "fi-aurajarvi-sastamala", name: "Aurajärvi",
    code: "790", environment: "indoor", address: null,
    website: "https://www.aetsankunto81.fi/aurajarven-rantasauna/",
    entries: [
      // City outdoor facilities table identifies the named lakeside sauna
      // at this street address, reinforced by the city's tourism directory.
      { url: "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/liikuntapaikat-ja-retkeily/ulkoliikuntapaikat/",
        checkedAt: "2027-01-01T01:46:09.342Z",
        missingAddress: true, correctedAddress: "Aurajärventie 757, 32740 Sastamala" },
      // Operator's completed investment report verifies two widened doors
      // on the men's side, not access into the building or the water.
      { url: "https://maaseutuverkosto.fi/projects/aurajarven-rantasaunan-toisen-saunan-ja-koko-rakennuksen-kayttovesijarjestelman-peruskorjaus/",
        checkedAt: "2027-01-01T01:46:09.441Z",
        digest: "d3eff2ba36a1db1b6e35ad996253b1d2312b3ea051b3be0c47d6aefdbe67dd26",
        priorNote: "Yleinen saunavuoro. Tarkista vuorot, hinnat ja mahdollinen varaus ylläpitäjältä.",
        note: "Yleinen saunavuoro. Tarkista vuorot, hinnat ja mahdollinen varaus ylläpitäjältä. Miesten saunaosaston puku- ja pesutilan sekä pesutilan ja saunan väliset ovet levennettiin vuonna 2025. Koko rakennuksen tai veteenmenon esteettömyyttä ei ole vahvistettu." }
    ] },

  { section: "fi-halkoniemen-sauna-nokia", name: "Halkoniemen sauna",
    code: "536", environment: "mixed", address: "Ojanteentie 16, Nokia",
    website: "https://nokiantalviuimarit.net/",
    entries: [
      // The funder's published operator project completion report documents
      // the ramp installation and completed accessible WC, not an accessible
      // route into the water. The expanded public sauna opened in March 2025.
      { url: "https://maaseutuverkosto.fi/projects/halkoniemen-avantouinti-ja-saunan-laajennus/",
        checkedAt: "2027-01-01T01:44:41.799Z",
        digest: "d1132dff066a03feba0f1db97a686282faff29bdc08523f5f3e1c09badd5d797",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Uuden yleisen löylyhuoneen laajennukseen suunniteltiin esteetön kulku ja leveät oviaukot. Invaluiska asennettiin 28.11.2025 ja WC on esteetön; hanke valmistui tammikuussa 2026. Lauteille siirtymistä tai esteetöntä veteenmenoa ei ole vahvistettu, joten tarkista yksityiskohdat saunalta." } },
      // Municipal tourism's 27.8.2026 post-renovation visitor listing
      // expressly describes the outdoor terrace and cooling benches.
      // The club's current drop-in visitor page confirms the same site
      // and use by day guests, and the funding report above confirms the
      // completed extension without any terrace change.
      // https://www.nokiantalviuimarit.net/
      // Reviewed 2027-01-01T09:55:33.285Z:
      // 2b6a7343c011a92cf5f7f408ca31bb7228b6bcbaa05e8534937fc300d5f48ec8.
      {url:"https://visitnokia.fi/kohteet/halkoniemen-sauna/",
        checkedAt:"2027-01-01T09:55:33.619Z",digest:"6fa03bf5f46d187de0f9bd10ffbd35d362a9594d98da8c20fb12b32564a24f52",
        amenities:{relaxArea:true},amenityNotes:{relaxArea:"Halkoniemen saunojille on ulkona terassi ja penkkejä vilvoitteluun (Nokian kaupungin matkailutieto, päivitetty 27.8.2026). Tämä on ulkona oleva vilvoittelutila; erillistä sisäloungea ei ole vahvistettu."}},
      // Official EU project completed exact 2025 public new sauna wash/changing/technical rooms; old sauna converted changing, WC cleaning closet; current municipal
      // tourism updated Aug27 2026 https://visitnokia.fi/kohteet/halkoniemen-sauna/ digest 6fa03bf5f46d187de0f9bd10ffbd35d362a9594d98da8c20fb12b32564a24f52 confirms
      // same ordinary public sauna, lake/terrace, current operator https://www.nokiantalviuimarit.net/laajennusprojekti/. Member smoke sauna separate.
      {"url":"https://maaseutuverkosto.fi/sv/projekt/halkoniemen-avantouinti-ja-saunan-laajennus-2/","sectionId":"fi-halkoniemen-sauna-nokia","checkedAt":"2027-01-01T16:43:00.000Z","digest":"71d08571f7701e49d98de0e633d666e9c1864786e2cccfe46a3beb12d2d875db","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Halkoniemen yleisen sähkösaunan nykyiseen sauna- ja pesutilakokonaisuuteen ei kuulu sisäkuntosalia. Jäsenille varattu savusauna ja ulkotilat ovat erillisiä.","hotTub":"Halkoniemen yleisen sähkösaunan nykyisessä laajennetussa sauna- ja pesutilakokonaisuudessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä."}},
      // Official EU project completed exact 2025 public new sauna wash/changing/technical rooms; old sauna converted changing, WC cleaning closet; current municipal
      // tourism updated Aug27 2026 https://visitnokia.fi/kohteet/halkoniemen-sauna/ digest 6fa03bf5f46d187de0f9bd10ffbd35d362a9594d98da8c20fb12b32564a24f52 confirms
      // same ordinary public sauna, lake/terrace, current operator https://www.nokiantalviuimarit.net/laajennusprojekti/. Member smoke sauna separate. Current direct
      // operator public scope confirms entrance drinking point, not dedicated cafe; city tourism same exact site.
      {"url":"https://maaseutuverkosto.fi/sv/projekt/halkoniemen-avantouinti-ja-saunan-laajennus-2/","sectionId":"fi-halkoniemen-sauna-nokia","checkedAt":"2027-01-01T19:25:00.000Z","digest":"71d08571f7701e49d98de0e633d666e9c1864786e2cccfe46a3beb12d2d875db","scoped117Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Halkoniemen tavallisessa yleisessä sähkösaunassa ei ole omaa kahvilapalvelua. Sisäänkäynnin yhteydessä on juomapiste; terassi, vilvoittelupenkit ja jäsenille varattu erillinen savusauna säilyvät erillisinä palveluina."}},
    ] },

  { section: "fi-ykslammin-talviuimapaikka-hausjarvi", name: "Ykslammin talviuimapaikka",
    code: "086", environment: "mixed", address: "Riihiviidantie 624, 12310 Ryttylä",
    website: "https://www.suomi.fi/palvelut/palvelupiste/ykslammin-talviuimapaikka-hausjarven-kunta/5da6a9b9-a7a2-4deb-a0aa-0bc9f9508faf",
    entries: [
      // The municipality identifies Ryttylän Kiri for the Ykslammi winter
      // site and Visit Häme confirms the saunas during winter swimming.
      // The club's own Kisala facility description is the durable proof;
      // public winter dates and tariffs are independently handled.
      { url: "https://www.ryttylankiri.fi/kisalan-vuokraus",
        checkedAt: "2027-01-01T01:39:41.881Z",
        digest: "1e6d62b506084f25792f4687fc7aa06798ef4715f605d18ffa913da41c6fae2b",
        amenities: { sauna: true },
        amenityNotes: { sauna: "Ryttylän Kirin Kisalassa on kaksi erillistä saunaa ja puku- sekä pesutilat. Tarkista järjestettyjen avantouintivuorojen saunan käyttö ja aukiolo Kiriltä." },
        priorNote: "Kunnan talviuintipaikka on avoinna talvisin torstaisin. Tarkista kellonajat, hinta ja mahdollisuus saunoa kunnalta.",
        note: "Ryttylän Kiri järjestää Ykslammin talviuintivuorot ja Kisalassa on kaksi saunaa. Tarkista saunojen käyttöehdot ja voimassa olevat vuorot yhdistykseltä." }
    ] },

  { section: "fi-heinaveden-allasosasto", name: "Heinäveden allasosasto",
    code: "090", environment: "indoor", address: "Sairaalantie 4, 79700 Heinävesi", reservationOnly: true,
    website: "https://www.heinavesi.fi/vapaa-aika-ja-kulttuuri/liikunta/allas-osaston-varaus/",
    entries: [
      // Municipality's 2026–27 complete booking scheme distinguishes
      // the yläkoulu/Monitoimitalo gym (Kenttätie 1) and the separate
      // bookable service-centre pool (Sairaalantie 4).
      // https://www.heinavesi.fi/vapaa-aika-ja-kulttuuri/liikunta/
      // https://www.heinavesi.fi/vapaa-aika-ja-kulttuuri/liikunta/kuntosali-ja-liikuntasali/
      // https://www.heinavesi.fi/varhaiskasvatus-ja-koulutus/perusopetus/ylakoulu/
      // Municipality's 2026 guide p20 corroborates both exact services:
      // https://www.heinavesi.fi/wp-content/uploads/2026/03/Esite-5.pdf#page=20
      // Current exact separate public booking pool route checked
      // 2027-01-01T14:33:52.131Z 9cef85e10531ebc86bd58e2ef5306d4a98d458ec4b7928cdd3ada00cbfc8e54d.
      // Scope the negative to public booking at this pool, not health
      // service facilities or all physical spaces in the wider building.
      {url:"https://erp.asio.fi/onlinekalenteri/heinavesi/guest.php?page=",sectionId:"fi-heinaveden-allasosasto",
        checkedAt:"2027-01-01T14:33:51.944Z",digest:"75df11a2c2eec68eb1ef1ac79222ecd0c670a1f4516361cd03b8e8ce268edc4c",negativeProofThrough:"2027-06-06",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan tilavarauspalvelun ja kauden 2026–2027 tilaluettelon (tarkistettu 1.1.2027) perusteella palvelukeskuksen varattavassa allasosastossa ei ole yleisön omatoimikuntosalia. Kunnan erillinen varattava yläkoulun kuntosali sijaitsee Kenttätie 1:ssä. Allasvaraus ei anna kuntosalin käyttöoikeutta. Tieto ei ota kantaa palvelukeskuksen terveydenhuollon tiloihin tai altaan vesiliikuntavälineisiin."}},
      // The municipality links directly to the public booking page; its
      // exact facility description confirms independent on-screen exercise.
      { url: "https://erp.asio.fi/onlinekalenteri/heinavesi/guest.php?ctila=9&kt=tila&laji=Palvelukeskuksen+uima-allas",
        checkedAt: "2027-01-01T01:32:31.322Z",
        digest: "1b7fe4161b0c27c732c4929f3dbb3f62bac9148e8bceb66126718a578aec7a3e",
        amenities: { classes: true },
        classGuidance: "Varatulla allasvuorolla käytettävissä kosketusnäytöllinen virtuaalivesijumppa ja vesiliikuntavälineitä. Ei ohjattua yleisövuoroa. Allas varataan vähintään kahdelle henkilölle; ei uimavalvontaa." }
    ] },

  { section: "fi-kurikan-uimahalli-molskis", name: "Kurikan uimahalli Molskis",
    code: "301", environment: "indoor", address: "Keskuspuistikko 24, 61300 KURIKKA",
    website: "https://api.lipas.fi/v1/sports-places/505871",
    entries: [
      // Former city-hall gym entrepreneur explicitly relinquished the
      // swimming-hall gym and consolidated all activity at the separate
      // site: https://kroppani.com/yritys/ reviewed 2027-01-01T14:04:20.681Z
      // f0050f3e8c7577ce0bd1b9a2f2120630bfcea75ed6f4898f674bd7ea4fd14bdc.
      // Municipal tourism's current exhaustive eight gyms (municipal and
      // private) do not include the old Molskis location. Independent
      // current city gym directory enumerates Monnari, Kiuaskallio, Jurva:
      // https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/kuntosalit/
      // reviewed 2027-01-01T14:04:21.506Z 2aea3968a4e752011f7c0773e470df2a19363a346971fa3e6d634e6afda64735.
      // Current exact municipality swimming profile also confirmed,
      // replaced prior migrated page (do not alter existing site identity).
      // No claim former room physically demolished / no gym in whole city.
      {url:"https://visitkurikka.fi/omatoimisen-liikunnan-mahdollisuuksia-matkailijalle-2/",sectionId:"fi-kurikan-uimahalli-molskis",
        checkedAt:"2027-01-01T14:04:21.226Z",digest:"3ef2693047db5884789512631728b9b3c3e0f3413c91568c9ae322567b183f99",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Molskiksen entinen kuntosaliyrittäjä Kroppani kertoo luopuneensa uimahallin kuntosalista ja keskittäneensä toimintansa muualle. Visit Kurikan nykyinen kaupungin kahdeksan kuntosalin luettelo ja kaupungin kuntosalipalvelut tarkistettu 1.1.2027: Molskiksessa ei ole yleisölle tarjolla kuntosalia. Monnarin kuntosali toimii erikseen osoitteessa Keskuspuistikko 33; tarkista salin omat käyttöehdot. Tieto ei ota kantaa entisen huonetilan fyysiseen olemassaoloon."}},

      { url: "https://visitkurikka.fi/esittelyssa-kurikan-uimahallit/",
        checkedAt: "2027-01-01T01:06:36.593Z",
        digest: "474a6001e9d9b99c8c10fedc17a94109b4582e7ed775cde9a373f07cae2d9c5f",
        amenities: { cafe: true },
        amenityNotes: { cafe: "Visit Kurikka kertoo, että Molskiksen kahvio palvelee uimahallin aukioloaikoina. Tarkista erikseen kesäkauden palvelu." } }
    ] },

  { section: "fi-kalettoman-talviuintipaikka-virrat", name: "Kalettoman talviuintipaikka",
    code: "936", environment: "mixed", address: null,
    website: "https://www.virrat.fi/english/activities/hiking-and-nature-trails/off-road-trails/?accordionid=81",
    entries: [
      // The municipal Laivaranta section explicitly names Kalettomanlahti's
      // winter swimming operator; the club specifies the exact street address.
      { url: "https://www.virtainvaeltajat.fi/talviuinti",
        checkedAt: "2027-01-01T01:03:45.754Z",
        digest: "575cc77290e482bfee238ad7a1928d61d8116740e78c6a13a09c010806090cdc",
        missingAddress: true, correctedAddress: "Pohjolantie 5, 34800 Virrat",
        priorListing: { url: "https://www.virrat.fi/english/activities/hiking-and-nature-trails/off-road-trails/?accordionid=81", checkedAt: "2026-12-12T05:31:00.000Z" },
        priorNotes: [
          "Kalettomanlahden rannalla sataman ja rantapuiston yhteydessä; talviuintipaikkaa ylläpitää Virtain Vaeltajat.",
          "Saunavuoroja/hintoja/katuosoitetta ei ole julkaistu kaupungin sivulla — tarkista ylläpitäjältä."
        ],
        note: "Virtain Vaeltajien avantosauna on Laivarannassa Rantaterassin takana. Yhdistyksen talviuintisivulla ilmoitetaan sauna ma ja ke klo 17–21, pe klo 16–21; muulloin avain R-kioskilta pelkkää uintia varten. Vuosikohtaiset kevään 2027 vuorot ja hinnat eivät ole vahvistuneet; tarkista yhdistykseltä.",
        amenityNotes: { sauna: "Yhdistyksellä on erilliset saunavuorot. Muulloin sivu neuvoo noutamaan avaimen R-kioskilta pelkkää uintia varten. Tarkista ajantasaiset kevätkauden vuorot yhdistykseltä." },
        amenities: { sauna: true } }
    ] },

  { section: "fi-aanekosken-uimahalli-vesivelho", name: "Äänekosken uimahalli VesiVelho",
    code: "992", environment: "indoor", address: "Koulumäenkatu 2, 44100 ÄÄNEKOSKI",
    website: "https://api.lipas.fi/v1/sports-places/506032",
    entries: [
      { url: "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski",
        checkedAt: "2026-12-30T04:23:56.899Z",
        digest: "8e7aa8718eab4741d09e773ab82c99f570c6a7916becb78c6ab38baaa9630bdd",
        amenities: { hotTub: true, classes: true },
        classGuidance: "Uimahallissa voi osallistua virtuaalivesijumppaan." },
    ] },
  { section: "fi-alavuden-uimahalli", name: "Alavuden uimahalli",
    code: "010", environment: "indoor", address: "Kautunkuja 5, 63300 Alavus",
    website: "https://www.alavus.fi/fi/vapaa-aika/liikunta/kunto-lutra/uimahalli.html",
    entries: [
      { url: "https://www.alavus.fi/fi/vapaa-aika/liikunta/kunto-lutra/uimahalli.html",
        checkedAt: "2026-12-30T04:23:28.020Z",
        correctedAddress: "Kirkkotie 12 B, 63300 Alavus" },
    ] },
  { section: "fi-allas-pool", name: "Allas Pool",
    code: "091", environment: "outdoor", address: "Katajanokanlaituri 2, 00160 Helsinki",
    website: "https://allaspool.fi/",
    entries: [
      { url: "https://www.allaspool.fi/",
        checkedAt: "2026-12-30T04:24:49.421Z",
        correctedAddress: "Katajanokanlaituri 2 A, 00160 Helsinki" },

      // The current operator's detailed page names exactly three fixed
      // physical basins (25m warm 27 C, 11m sea variable with season,
      // 17m seasonal children's 27 C). Original float construction
      // supplier confirms all three physical basins on one platform.
      // https://marinetek.net/fi/references/allas-sea-pool/
      // Checked 2027-01-01T13:24:02.281Z, 9bce7bdca94dc27c0ca7d67cf9b949c924ce3fbc23763d4748dd1299ea39e823.
      // Current exact public owner address 2A and independent city facility
      // catalogue confirms three. Do not mix with future Allas Pool II.
      // Add only actual missing sea-basin geometry; the current operator
      // independently confirms the two pre-existing lengths too.
      {url:"https://www.allaspool.fi/uima-altaat/",sectionId:"fi-allas-pool",
        checkedAt:"2027-01-01T13:23:59.651Z",digest:"c98e79cb9b3f3fc67b4dafa9b52e8c0acd5f80f4ece70927adad739ef64d0ae1",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Allas Poolin 1.1.2027 tarkistettu allasluettelo sisältää 25 m:n lämminvesialtaan (27 °C), 11 m:n merivesialtaan (lämpötila vaihtelee vuodenajan mukaan) ja 17 m:n lastenaltaan (27 °C, vain kesäkaudella). Nykyisessä merikylpylässä ei ole erillistä lämmintä poreallasta tai poreammetta."},
        allasSeaGeometry:true },

      { url: "https://www.allaspool.fi/info/",
        checkedAt: "2026-12-30T04:33:12.349Z",
        digest: "a3a8482a799268c997262db1338e3b4d30365095a42ecd6d5a8f6f8c8deb4f14",
        amenityNotes: { divingTower: "Allas Poolin järjestyssäännöt kieltävät altaaseen hyppäämisen." },
        amenities: { divingTower: false } },
    ] },
  { section: "fi-ametistikylpyla", name: "Ametistikylpylä",
    code: "758", environment: "indoor", address: "Luostontie 1, 99555 Luosto",
    website: "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla",
    entries: [
      { url: "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla",
        checkedAt: "2026-12-30T04:42:45.732Z",
        note: "Höyrysauna on yhteinen. Miehillä ja naisilla on omat perinteiset saunat.",
        inventory: [],
        sectionId: "fi-ametistikylpyla",
        pools: [
          { name: "Kylpylän altaat", kind: "leisure", add: true, temperature: [30, 30] },
        ] },
    ] },
  { section: "fi-apparan-rantasauna-hameenlinna", name: "Apparan rantasauna",
    reservationOnly: true,
    code: "109", environment: "mixed", address: "Olympiakatu 18-20, 13130 Hämeenlinna",
    website: "https://www.appara.fi/ahveniston-rantasauna",
    entries: [
      { url: "https://www.appara.fi/kahvila",
        checkedAt: "2026-12-30T05:00:56.791Z",
        amenities: { cafe: true } },
      // Current exact upper sauna/changing/wash and shared winter lower changing, municipal tourism https://www.hameenlinna.fi/matkailukohteet/apparan-rantasauna/
      // digest 52ee5a247b02cf99ac3c4c87052b19332cb464174bd96495da6801a1d3a90fb5; independent former operator exact one 2017 restored sauna and lower changing
      // https://www.ahvenisto.fi/fi/sauna digest 41d89db0a39b81e279760fe2e691d74369caf2705219162de45be08707cb1d15 and same completed dock project
      // https://www.ahvenisto.fi/fi/uutisarkisto/191-laituriremontti-on-valmis-uskallatko-tulla-koeuinnille digest
      // 76d1ce366ae62a173e644f520ef7586a996c5002858d0de070f99a6f52cb527a; historical schedule not used. Preserve separately operated outdoor pool/park and access rule.
      {"url":"https://www.appara.fi/ahveniston-rantasauna","sectionId":"fi-apparan-rantasauna-hameenlinna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"fe1daf061c54e6bd79b1121f964e3f33a5faa57edf40f1f7b71a1c0abc47571f","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Apparan nykyisen yleisen rantasaunavuoron saunarakennuksessa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Maauimala ja puiston ulkoliikuntapalvelut ovat erillisiä.","hotTub":"Apparan nykyisen yleisen rantasaunavuoron yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Ahvenistonjärvessä."}},
      // Former operator completed shared sauna-adjoining dock expansion with dedicated seating; current exact operator confirms the same shared dock. Outdoor only.
      {"url":"https://www.ahvenisto.fi/fi/uutisarkisto/191-laituriremontti-on-valmis-uskallatko-tulla-koeuinnille","sectionId":"fi-apparan-rantasauna-hameenlinna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"76d1ce366ae62a173e644f520ef7586a996c5002858d0de070f99a6f52cb527a","positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Apparan rantasaunan yhteisellä järvilaiturilla on remontissa laajennettu istuskelualue, jossa voi levähtää ulkona. Ei erillistä sisärentoutumistilaa; laiturin ja istumapaikkojen käyttö riippuu olosuhteista."}},
    ] },
  { section: "fi-bomba-spa", name: "Bomba Spa",
    code: "541", environment: "indoor", address: "Tuulentie 10, 75500 Nurmes",
    website: "https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/kylpyla",
    entries: [
      { url: "https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/kylpyla",
        checkedAt: "2026-12-30T04:24:51.001Z",
        digest: "1a3f1ccb600d45bc4dd6e2ae18acbdb058e249d8371362435fec2da0f469c1b9",
        note: "Saunamaailma on yhteinen naisille ja miehille. Pue uima-asu jo pukuhuoneessa.",
        classGuidance: "Aamu-uimarit ja kylpylävieraat voivat seurata vesijumppaa näytöltä omaan tahtiin. Näyttö ei ole käytössä perjantaisin eikä lauantaisin klo 20–22.",
        amenities: { classes: true } },
      // PKO's completed 30 August 2017 reopening explicitly measures the
      // main swimming pool. Its current spa page still names the same basin
      // (32 °C); the subsequent completed 2024 hotel expansion added hotel
      // rooms, restaurant and meeting spaces, not new pool dimensions.
      // Keep the original basin-level temperature proofs and do not claim a
      // complete inventory, width or depth from the historic article.
      { url: "https://pko.fi/artikkeli/break-sokos-hotel-bomban-kylpyla-aukesi-30-8",
        checkedAt: "2027-01-01T11:19:03.223Z",
        digest: "82cad320e992a6fb27d288d5c51937e6af7f8a0b3c49f1099df81617fa2aa8a6",
        geometry: true, sectionId: "fi-bomba-spa",
        geometryPriorSource: { url: "https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/kylpyla",
          checkedAt: "2026-12-12T09:45:00.000Z" },
        geometryPrior: [{ name: "Pääallas" }, { name: "Kylmä allas" }, { name: "Kuuma allas" }, { name: "Lasten allas" }],
        pools: [{ name: "Pääallas", measuredLength: 25 }, { name: "Kylmä allas" }, { name: "Kuuma allas" }, { name: "Lasten allas" }] },
    ] },
  { section: "fi-elonkierron-savusauna-jokioinen", name: "Elonkierron savusauna",
    code: "169", environment: "mixed", address: "Ojaistentie 40, 31600 Jokioinen",
    website: "https://www.elonkierto.fi/2026/11/26/savusaunailta-6/",
    entries: [
      { url: "https://www.elonkierto.fi/makasiinikahvila/",
        checkedAt: "2026-12-30T05:00:56.386Z",
        digest: "2568664143cdf866ad288bf5b0fa6ed788f112b50e9c1680f2def2a18a36f79d",
        amenities: { cafe: true } },
      // Current exact off-grid smoke sauna one room + tupa changing, dry WC, no electricity/running water; separate laavu and natural river. Regional booking directory same exact physical description https://forssanseudunjuhlatalot.fi/tila/saunatilat/elonkierto/ native SHA 27eaab14e8db76564d6f8b329703b2680afc461149757b0124bbb109836c55cb at 2027-01-02T02:49:32.427Z and current municipality park operator/property continuity https://www.jokioistenkunta.fi/kulttuuri-ja-matkailu/matkailu/tutustumiskohteita/elonkierto/ SHA fbc55e34b72537754c9dab4280d7ef80571f397d14ac1543f5b9269bccae04ed at 02:49:34.702Z. Preserve separate Makasiini café and park services; no invented 2027 event or rental dates.
      {"url":"https://www.elonkierto.fi/savusauna-2/","sectionId":"fi-elonkierron-savusauna-jokioinen","checkedAt":"2027-01-02T02:49:29.167Z","digest":"fb13a468df5c81d5c63b9f15d591002384c4e7c1a915fe0fe1a2fe020416e158","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Elonkierron Loimijoen varren erillisessä 10 hengen sähköttömässä savusaunassa, saunatuvassa ja sen välittömässä pihapiirissä ei ole omaa kuntosalia. Laavu, yleinen maatilapuisto, polut ja muut ulkoilupalvelut ovat eri asia.","hotTub":"Elonkierron erillisessä savusaunassa ja sen tuvassa ei ole sähköä tai juoksevaa vettä eikä omaa lämmintä poreallasta. Virkistäytyminen tapahtuu Loimijoessa, laavu ja maatilapuiston muut palvelut ovat erillisiä. Tieto ei vahvista uinnin olosuhteita tai uuden vuoden yleisiä saunavuoroja."}},
    ] },
  { section: "fi-espoonlahden-uimahalli", name: "Espoonlahden uimahalli",
    code: "049", environment: "indoor", address: "Espoonlahdenkuja 4, 02320 Espoo",
    website: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/espoonlahden-uimahalli",
    entries: [
      { url: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/espoonlahden-uimahalli",
        checkedAt: "2026-12-30T04:21:24.810Z",
        digest: "9186feeb64abbd036c3aa50fedb7be3b158ff804d439c3a6e8bc7c6c9ccced31",
        note: "Syvän veden Hydrohex-virtuaalivesijumppa sisältyy uimahallin pääsymaksuun.",
        classGuidance: "Syvän veden Hydrohex-virtuaalivesijumppa sisältyy uintimaksuun.",
        amenities: { classes: true } },
      // Adopted 5.2.2026 council service-network minutes explicitly say the
      // existing hall has no deep platform-bearing basin, listing its only
      // two basins. Current exact operator inventory (lap + children's)
      // matches: 2027-01-01T10:42:31.952Z
      // 9a09c53efbb3dde7b01d779ef33a882ecda495ccb93ac9c866a5105de3f41722.
      // Same main deck corroborated by municipal and Cetus photography.
      // https://www.cetus.fi/uutiset/cetus-huolissaan-olosuhteiden-puolesta/
      // Reviewed 2027-01-01T10:44:08.521Z: fd019bbddbfdee33266b197071d6735b318dacb8191a921c2e2e0927f0b06464
      {url:"https://espoo.oncloudos.com/cgi/DREQUEST.PHP?id=20261606-3&page=meetingitem",
        checkedAt:"2027-01-01T10:42:31.155Z",digest:"0f1bc2a890e9d0a9e963c06c703f17af8505aaee0e13ed9ecb86d52f97a35b6b",
        sectionId:"fi-espoonlahden-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{divingTower:false,hotTub:false,babysim:false},
        amenityNotes:{divingTower:"Espoon liikunta- ja hyvinvointilautakunnan 5.2.2026 pöytäkirjan mukaan nykyisessä Espoonlahden uimahallissa ei ole syvää hyppytasoallasta. Kaupungin 1.1.2027 tarkistettu allasluettelo sisältää ainoastaan 50 m kilpa-altaan sekä lastenaltaan. Kiinteää hyppytornia ei ole nykyisissä tiloissa; tieto ei koske tulevaa uudisrakennusta eikä lähtötelineiden tai altaan reunalta hyppäämisen sääntöjä.",
          hotTub:"Espoon liikunta- ja hyvinvointilautakunnan 5.2.2026 pöytäkirjan mukaan nykyisessä hallissa ei ole lämminvesialtaita. Kaupungin 1.1.2027 tarkistettu allasluettelo sisältää vain 27 °C kilpa-altaan ja 28 °C lastenaltaan. Erillistä poreallasta ei ole nykyisissä tiloissa; aiempien suunnitelmien porealtaita ei ole toteutettu tähän halliin.",
          babysim:"Espoon liikunta- ja hyvinvointilautakunnan 5.2.2026 pöytäkirjan mukaan ohjattua vauvauintia ei nykyisessä Espoonlahden uimahallissa pystytä järjestämään lainkaan. Hallin kahden altaan kokoonpano oli ennallaan 1.1.2027. Tieto ei koske tulevaa uudisrakennusta eikä tavallista lasten uintia huoltajan seurassa."}},
    ] },
  { section: "fi-euran-uimahalli", name: "Euran uimahalli",
    code: "050", environment: "indoor", address: "Eurantie 33, 27510 Eura",
    website: "https://www.euranurheilutalo.fi/uimahalli/aukiolo",
    entries: [
      // Exact current operator's full five-basin inventory, independently
      // corroborated by the regional tourism profile:
      // https://www.visitpyhajarviseutu.fi/avantouinti/
      // reviewed 2027-01-01T12:25:58.208Z digest
      // 6d88ea9db3358a1d6e685575224d86901bd4e23a6eea09621ff895e894e78ab4.
      // Active LIPAS v2 518807 event 2024-09-11 total676 m² incl
      // main375, multipurpose170, teaching70, children60, fifth cold
      // pool volume1 m³. Owner ordinary main26 (registry27) preserved
      // as independently scoped note; four massage stations in 29°C
      // multipurpose basin are not a separate warm whirlpool.
      {url:"https://www.euranurheilutalo.fi/uimahalli/esittely",sectionId:"fi-euran-uimahalli",
        checkedAt:"2027-01-01T12:25:56.419Z",digest:"5512d89050246a2da213d1b5b6eb20dbfcca2b6c6b00b3ff9e67f98ad81dca01",
        completeCoolInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Euran uimahallin ylläpitäjän ja LIPASin 1.1.2027 tarkistettujen allastietojen perusteella hallissa on viisi allasta: 25 m:n kuntoallas, opetus- ja lastenallas, 29 °C:n monitoimiallas sekä simpukanmuotoinen kylmäallas (6–8 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole; monitoimialtaassa on neljä vesihierontapistettä. Pääaltaan veden lämpötilaksi ylläpitäjä ilmoittaa 26 °C (rekisterissä 27 °C)."}},
      { url: "https://www.euranurheilutalo.fi/uimahalli/esittely",
        checkedAt: "2026-12-30T04:22:21.862Z",
        digest: "5512d89050246a2da213d1b5b6eb20dbfcca2b6c6b00b3ff9e67f98ad81dca01",
        note: "Peseydy ilman uima-asua ennen uintia. Sido pitkät hiukset ja suojaa hiukset uimalakilla, jos et kastele niitä." },
      { url: "https://www.eura.fi/wp-content/uploads/2026/10/syksy-euran-liikuntakalenteri-terveysliikunta-2026-1.pdf",
        checkedAt: "2027-01-01T00:33:29.834Z",
        digest: "2999ee78809f2d143993d9c8929c133ddb66f1926dc33964427f571e3a69e15a",
        pdf: true, amenities: { accessible: true },
        amenityNotes: { accessible: "Kunnan syksyn 2026 liikuntakalenterin sivulla 16: siirrettävä allashissi, esteettömät WC:t ja erilliset esteettömät pukuhuoneet. Tilaussauna soveltuu inva-käyttöön. Kysy uimahallista hissin käyttötavasta." } },
    ] },
  { section: "fi-flamingo-spa-vesipuisto", name: "Vesipuisto",
    facility: "fi-flamingo-spa",
    code: "092", environment: "indoor", address: "Tasetie 8, 01510 Vantaa",
    website: "https://www.flamingospa.fi/en/",
    entries: [
      { url: "https://www.flamingospa.fi/tutustu-kylpylaan/vesipuisto/",
        checkedAt: "2026-12-30T04:22:06.545Z",
        digest: "01bbc68d884f2663b43ff20bd86d2b8a0d34afe1fc651c46ace82e290e83358e",
        inventory: [],
        sectionId: "fi-flamingo-spa-vesipuisto",
        pools: [
          { name: "Sporttiallas", kind: "leisure", add: true, temperature: [32, 32] },
          { name: "Geysir ja Jaguzzi -porealtaat", kind: "leisure", add: true, temperature: [32, 34] },
          { name: "Attraktioallas", kind: "leisure", add: true, temperature: [32, 32] },
          { name: "Lastenallas", kind: "leisure", add: true, temperature: [34, 34] },
          { name: "Vastavirta-allas", kind: "leisure", add: true, temperature: [32, 32] },
          { name: "Hyppyallas", kind: "diving", add: true, temperature: [32, 32] },
        ] },
      // The public Sporttiallas card opens its paired inline details.
      // It identifies a 25 m swim lane (2.5 m wide), not the basin length.
      { url: "https://www.flamingospa.fi/tutustu-kylpylaan/vesipuisto/",
        checkedAt: "2027-01-01T02:47:34.045Z",
        digest: "b1ad759b1a095f1d63289f0a2a2653ee66a791b15de95557099e1dde59672d5a",
        flamingoSportLane: true, geometry: true },
      { url: "https://www.flamingospa.fi/en/sports/",
        checkedAt: "2026-12-30T04:33:03.091Z",
        digest: "2afc042ebe5e25e707cbca7e7395257569aa80681ae433b7e00527b50cb2552f",
        classGuidance: "Vesipuiston pääsylippuun sisältyy virtuaalivesijumppa.",
        amenities: { classes: true } },
      // Exact current distinct full public ticket/service inventory and current floor location same operator; current Jan4 2027 separate Wellness guided programme and
      // independent same mall named ELIXIA operator and mall registry separate business. https://www.flamingospa.fi/en/info/contact-information/ SHA
      // 883c74d455c2c2003b44e68e9dd05b1d9e258da90d7738431f6db9f59a4d710b; https://www.flamingospa.fi/uutinen/liikuntapalvelumme-uudistuvat-4-1-2027-alkaen/ SHA
      // 0b8573bb71cc8d994bc0b621f57cd4625c96ecf91c5de78859302e5b1eb66d3d; https://www.elixia.fi/kuntosali/vantaa/flamingo SHA
      // 43aad31eedf24e2668cb5798114ae66e6554b1634e042f944a9ff754070d5c12; https://jumbo.fi/en/stores/stores/elixia/ SHA
      // ba7f6643f144f25ce5280569cffb3919f5998342c84970cae94d3aa754bb0845
      {"url":"https://www.flamingospa.fi/","sectionId":"fi-flamingo-spa-vesipuisto","checkedAt":"2027-01-01T18:05:00.000Z","digest":"3c78f555ef46364020a4724ac0fec76c7773edd33e91bef549612baac353849b","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Flamingon vesipuistoon ei kuulu erillistä omatoimiseen kuivaharjoitteluun tarkoitettua kuntosalia. Ohjatut ja virtuaaliset vesiliikunta- ja joogatunnit sekä muu hyvinvointiohjelma ovat eri palveluja. Samassa kauppakeskuksessa on erillinen ELIXIA Flamingo -kuntokeskus; kuntokeskus ei ole tämän kylpyläalueen kuntosali eikä tässä väitetä sen sisältyvän kylpylälippuun."}},
    ] },
  { section: "fi-fontanella-kylpyla", name: "Fontanella kylpylä",
    code: "749", environment: "indoor", address: "Kuiluntie 2, 71800 Siilinjärvi",
    website: "https://fontanella.fi/",
    entries: [
      { url: "https://fontanella.fi/",
        checkedAt: "2026-12-30T04:23:32.515Z",
        digest: "d2fb219d06a315a395b769b7cbb2eeb2ba6935b868842be147d18d53cae71803",
        note: "Altaat suljetaan 20 minuuttia ennen kylpylän sulkemista.",
        classGuidance: "Tarjolla on sekä ohjattua vesijumppaa että virtuaalivesijumppaa.",
        amenities: { classes: true } },
      { url: "https://fontanella.fi/kylpyla/",
        checkedAt: "2026-12-30T04:23:34.504Z",
        digest: "c1256cb1d50486cb4fa7c2dd2d326f31012efb6046b4032fcc9d05ab23b52e67",
        amenities: { hotTub: true } },
    ] },
  { section: "fi-forever-toolo-uima-allas", name: "Forever Töölö / Uima-allas",
    code: "091", environment: "indoor", address: "Mannerheimintie 50, 00260 Helsinki",
    website: "https://www.foreverclub.fi/toimipisteet/helsinki/toolo/",
    entries: [
      // The hotel operator identifies Forever Töölö on its lower level
      // and the daily restaurant/bar in the same building. The restaurant
      // accepts outside visitors; the pool's separate membership remains.
      // https://finland.ihg.com/crowne-plaza-helsinki-hesperia/
      // Its dedicated restaurant page explicitly invites coffee-only visitors.
      { url: "https://finland.ihg.com/crowne-plaza-helsinki-hesperia/ravintola-baari/",
        checkedAt: "2027-01-01T03:11:36.361Z",
        digest: "839d78aedf3bd627731f393af2af9abb47c7128b335c173a3993d2598ccc35db",
        amenities: { cafe: true },
        amenityNotes: { cafe: "Samassa hotellirakennuksessa on katukerroksen Hesperia Restaurant & Bar, jossa voi käydä myös kahvilla ilman hotellimajoitusta. Ei allasalueen kahvila; tarkista ravintolan omat aukioloajat." } },
      { url: "https://www.foreverclub.fi/toimipisteet/helsinki/toolo/",
        checkedAt: "2026-12-30T04:25:54.414Z",
        digest: "849a3dc13a55ce02fe5fc246183b63b8a1c35e2ac4a09aabe9df813c6b13ba97",
        note: "Saunaosaston altaassa voi uida omatoimisesti. Vesijumppien ajat löytyvät keskuksen aikataulusta." },
    ] },
  { section: "fi-fressi-clubhouse-uima-allas", name: "Fressi Clubhouse / Uima-allas",
    code: "091", environment: "indoor", address: "Tyynylaavantie 20, 00980 Helsinki",
    website: "https://www.fressi.fi/toimipisteet/kuntosali-helsinki/clubhouse/",
    entries: [
      { url: "https://www.fressi.fi/palvelut/saunat-ja-uima-altaat/",
        checkedAt: "2026-12-30T04:33:55.639Z",
        digest: "7176c971e7beffd00199cc443c6ee7e94c1c0ac8821270b73e3d7d1dd44d71b4",
        note: "Fressin allasluettelossa mainitaan Leppävaara ja Espoonlahti. Varmista Clubhousen uintimahdollisuus suoraan keskuksesta ennen käyntiä." },
      { url: "https://www.fressi.fi/toimipisteet/kuntosali-helsinki/clubhouse/",
        checkedAt: "2026-12-30T04:25:53.152Z",
        digest: "0224b49a6537e44d405d35d83d870540eea0c0f3958ef8946c192fb69f550831",
        amenityNotes: { relaxArea: "Liikuntakeskuksen hierontatuolit ovat asiakkaiden käytössä." },
        amenities: { relaxArea: true } },
    ] },
  { section: "fi-haapaveden-uimahalli", name: "Haapaveden uimahalli",
    code: "071", environment: "indoor", address: "Urheilutie 56, 86600 Haapavesi",
    website: "https://haapavesi.fi/uimahalli",
    entries: [
      // Current city-maintained PTV explicitly names main, child,
      // therapy and cold basins, corroborated by municipal tourism:
      // https://visithaapavesi.fi/uinti/ and the active LIPAS505796
      // complete inventory (2024-09-11, total293.5=208+35+48+2.5m²).
      // Cold basin length/width1.8m, depth1.2m, nominal10°C.
      // LIPAS describes a bubble recess with the main basin; its
      // exact relationship is not verified. Do not set hotTub.
      { url:"https://www.suomi.fi/palvelut/palvelupiste/haapaveden-uimahalli-haapaveden-kaupunki/595050ae-0a06-474f-ad40-1207ec61b897",
        sectionId:"fi-haapaveden-uimahalli", checkedAt:"2027-01-01T12:32:09.738Z",
        digest:"50fcc097cec63685a03c1e90a0e1dffca8ce17d465e5df9f25ee6879f8c7899f",
        basinInventoryOnly:true },
      // The national public service directory is explicitly maintained by
      // the city and confirms the 25 m main pool has four lanes. Its
      // main depth 1.2–1.9 m is not applied as a section-wide measurement
      // source: the two other stored pool lengths are independently sourced.
      { url: "https://www.suomi.fi/palvelut/palvelupiste/haapaveden-uimahalli-haapaveden-kaupunki/595050ae-0a06-474f-ad40-1207ec61b897",
        checkedAt: "2027-01-01T02:34:16.813Z",
        digest: "2ad566ae1c76bf0167ae8e83953b840f74bbc968bb032759720b8237446dce9b",
        geometry: true, sectionId: "fi-haapaveden-uimahalli",
        pools: [{ name: "Pääallas", kind: "lap", length: 25, lanes: 4 }] },
      { url: "https://haapavesi.fi/uimahalli",
        checkedAt: "2026-12-30T04:25:53.424Z",
        digest: "00e1504ee95b4e899f94256429d4f51fc8569c9a10ce3c042e3c16c4192f0266",
        classGuidance: "Terapia-altaassa voit osallistua virtuaalivesijumppaan itsenäisesti.",
        amenities: { classes: true } },
      { url: "https://www.haapavesi.fi/liikuntahalli",
        checkedAt: "2027-01-01T00:02:40.448Z",
        digest: "c47d751ff8dd699585bd0ef2d63eb6bbc801e0e5cb7732472c39d53a88e95558",
        amenityNotes: { cafe: "Kaupungin mukaan uimahalli Lakkuunissa on kahvio. Tarkista kahvion palveluajat hallilta." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-haikon-kylpyla", name: "Haikon kylpylä",
    code: "638", environment: "indoor", address: "Haikkoontie 114, 06400 Porvoo",
    website: "https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla",
    entries: [
      { url: "https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla",
        checkedAt: "2026-12-30T04:42:45.732Z",
        note: "Kello 18 jälkeen kylpylään pääsevät vain yli 12-vuotiaat." },
    ] },
  { section: "fi-haikusauna-muurame", name: "Haikusauna",
    code: "500", environment: "mixed", address: "Kivitaskuntie 48, 40950 Muurame",
    website: "https://kivitasku.com/haikusauna/yleisosauna/",
    entries: [
      { url: "https://kivitasku.com/yleisosauna/",
        checkedAt: "2026-12-30T04:34:09.163Z",
        digest: "50d99abd4ee9053f9643bc14f6c898f8d71b125498676274f6e034c048e84643",
        amenities: { cafe: true } },
    ] },
  { section: "fi-hakunilan-uimahalli", name: "Hakunilan uimahalli",
    code: "092", environment: "indoor", address: "Sotungintie 17, 01200 VANTAA",
    website: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/hakunilan-uimahalli",
    entries: [
      { url: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/hakunilan-uimahalli",
        checkedAt: "2026-12-30T04:22:51.048Z",
        digest: "121e951f106c1956669586be2c1f75922203d232d1399179411dbd03a1c1c7da",
        classGuidance: "Terapia-altaassa voit seurata virtuaalivesijumppaa isolta näytöltä.",
        amenities: { classes: true } },
    ] },
  { section: "fi-harjavallan-uimahalli", name: "Harjavallan uimahalli",
    code: "079", environment: "indoor", address: "Yhdyskatu 2, 29200 Harjavalta",
    website: "https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/",
    entries: [
      { url: "https://www.harjavalta.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-uimahalli/aukioloajat/",
        checkedAt: "2026-12-30T04:24:54.675Z",
        digest: "33fb3952a6f78b5663d18b6be2dbab5f30040e2a237bf69c84f76b6efe452a68",
        note: "Käyntiin on aikaa kaksi tuntia. Uintiaika päättyy puoli tuntia ennen hallin sulkemista." },
      { url: "https://www.harjavalta.fi/wp-content/uploads/2026/12/KERTALIPUT.pdf",
        checkedAt: "2026-12-30T07:01:53.501Z",
        digest: "008e1d8aefc21685ff50666b62464ddcc56ac9a69c98dc8f2dbb3b220af702ad",
        pdf: true,
        admission: {
          title: "Uimahalli ja kuntosali, 2 h",
          prices: ["Aikuinen 6 €", "Alennettu lippu 4,50 €", "7–16-vuotias 3,50 €", "0–6-vuotiaat ja sotaveteraanit maksutta", "Perhe (2 aikuista ja 2 lasta) 15 €"],
          terms: ["Alle 10-vuotias pääsee uimahalliin vain aikuisen seurassa. Kuntosalille pääsee 10–15-vuotiaana aikuisen kanssa ja yli 15-vuotiaana itsenäisesti.", "Alennus koskee eläkeläisiä, vammaisia henkilöitä, opiskelijoita, varusmiehiä, työttömiä ja omaishoitajia. Varaudu näyttämään todistus."],
        } },
    ] },
  { section: "fi-harman-kylpyla", name: "Härmän kylpylä",
    code: "233", environment: "indoor", address: "Vaasantie 22, 62375 Ylihärmä",
    website: "https://harmankylpyla.fi/kylpyla/",
    entries: [
      { url: "https://harmankylpyla.fi/kylpyla/",
        checkedAt: "2026-12-30T04:22:58.673Z",
        digest: "9b8a9c81641b16964db67695370996714b4143f69b19111aaab176d3abb86ec3",
        note: "Vaippaikäisillä on käytettävä uimavaippaa. Niitä saa hotellin vastaanotosta.",
        // Both existing owner page digests were independently rechecked
        // 2027-01-01T09:40:01Z. Retain the original visitor/temperature
        // source dates; these two maintenance notices affect only the
        // named basins in the main pool section, not Paanu.
        plannedNotice: { from: "2027-01-04", to: "2027-01-10",
          text: "Keidasallas ja sen lastenallas ovat vuosihuollossa 4.–10.1.2027. Muut altaat ovat käytössä." } },
      { url: "https://harmankylpyla.fi/altaat-ja-saunat/",
        checkedAt: "2026-12-30T04:23:00.204Z",
        digest: "9a22a9306833be15605e03efcd7d50acabcfa6b1e63afb06cb1f8c029cce44e4",
        sectionId: "fi-harman-kylpyla",
        plannedNotice: { from: "2027-01-18", to: "2027-01-24",
          text: "16 metrin allas on vuosihuollossa 18.–24.1.2027. Muut altaat ovat käytössä." },
        pools: [
          { name: "Pääallas", kind: "lap", length: 25, temperature: [27, 27] },
        ] },
    ] },
  { section: "fi-heinolan-uimahalli", name: "Heinolan uimahalli",
    code: "111", environment: "indoor", address: "Urheilukatu 3, 18100 HEINOLA",
    website: "https://www.heinola.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli/",
    entries: [
      { url: "https://www.heinola.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli/",
        checkedAt: "2026-12-30T04:24:54.061Z",
        digest: "32f3727b449117b238787082fa1d1b2e23130824db6a261005890952cd2161dd",
        note: "Alle kouluikäinen tai uimataidoton tarvitsee mukaansa täysi-ikäisen henkilön.",
        classGuidance: "Valitse näytöltä virtuaalinen vesijumppaohjelma ja harjoittele itsenäisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-hellnas-marina-sauna-voyri", name: "Hellnäs Marina sauna",
    code: "946", environment: "mixed", address: "Hellnäs Marina, Vöyri",
    website: "https://www.vora.fi/",
    entries: [
      { url: "https://www.campcation.com/fi/campsite/hellnas-marina-bastu/",
        checkedAt: "2026-12-30T07:09:54.010Z",
        correctedAddress: "Hamnvägen 15, 66710 Kaitsor" },
    ] },
  { section: "fi-helsingin-suomalaisen-yhteiskoulun-uimahalli", name: "Helsingin Suomalaisen Yhteiskoulun uimahalli",
    code: "091", environment: "indoor", address: "Isonnevantie 8, 00320 Helsinki",
    website: "https://syk.fi/palvelut/uimahalli/",
    entries: [
      // The same adopted decision and school owner explicitly name both basins.
      // https://syk.fi/palvelut/uimahalli/ 2027-01-01T11:52:17.760Z a485732dcf64ccf92b7cfb8c1eb7b299ff633707d0e9292928d8f41a590ba948.
      // LIPAS v2 505802 active, count two, total 242 m² (200+42), both 27 °C.
      // Checked 2027-01-01T11:52:18.256Z SHA256 8e668ea9240d5ed56616635d37c77f7de4c03afb58db21d433603cc8cfe0b8df.
      {url:"https://paatokset.hel.fi/fi/asia/hel-2026-009691/e9517f0b-0bd6-c966-8eec-a2509e100007",checkedAt:"2027-01-01T11:52:17.046Z",
        digest:"00257192a7ab06f7dc1a828587eacc71d12213355c919b3bf670e740c65fa534",sectionId:"fi-helsingin-suomalaisen-yhteiskoulun-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Helsingin kaupungin joulukuun 2026 päätöksen ja koulun 1.1.2027 tarkistetun kohdesivun mukaan SYK:n uimahallissa on 25 m uima-allas ja harjoitteluallas (10,5 m). LIPASin nykyisissä tiedoissa molemmat ovat 27 °C. Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://syk.fi/palvelut/uimahalli/",
        checkedAt: "2026-12-30T04:25:53.568Z",
        digest: "a485732dcf64ccf92b7cfb8c1eb7b299ff633707d0e9292928d8f41a590ba948",
        note: "Viimeinen sisäänpääsy on tuntia ennen sulkemista. Altaasta on noustava viimeistään puoli tuntia ennen sulkemista." },
    ] },
  { section: "fi-holiday-club-salla", name: "Holiday Club Salla",
    code: "732", environment: "indoor", address: "Revontulentie 2, 98900 Salla",
    website: "https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/",
    entries: [
      { url: "https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/",
        checkedAt: "2026-12-30T04:21:35.642Z",
        newPool: { name: "Kuntoallas", kind: "lap", length: 16 } },
      // Current official municipal tourism guide distinguishes the exact
      // spa's main-building grocery kiosk from the resort's restaurants.
      // It explicitly states there is no Holiday Club restaurant currently;
      // do not infer a separate café negative or alter the café filter.
      { url:"https://www.visitsalla.fi/apuja-selviytymiseen-keskella-ei-mitaan/",
        checkedAt:"2027-01-01T08:43:07.376Z",
        digest:"7636bd307c6f14996e5d840154dc953fcf0d420b4a0e8fa0e0bde03eb3170860",
        sectionId:"fi-holiday-club-salla",
        scopedNote:"Visit Sallan 1.1.2027 tarkistettujen tietojen mukaan Holiday Clubilla ei tällä hetkellä ole omaa ravintolaa. Kylpylän päärakennuksessa on elintarvikekioski, ja ravintolapalvelut ovat muissa Sallatunturin kohteissa. Tarkista ajantasaiset ruokailumahdollisuudet ennen käyntiä." },
      // Exact current owner and city contracted named ordinary bathing/sauna facility, city separately located municipal gym and aquafit at Holiday Club; original
      // operator site map shows distinct gym/centre vs spa. https://www.salla.fi/palvelut/liikunta-ja-nuorisopalvelut/kylpyla/ SHA
      // 7090f23de9e2461dcd395e56803a1d8941e58e5454585fd74bb6775cfc77e78a; https://www.salla.fi/palvelut/liikunta-ja-nuorisopalvelut/liikuntakeskus/ SHA
      // f3b1fbd47aeb5a5f302ef1d789350a30cec2ea851c599b6df55da49eb2729d3e;
      // https://production.holidayclubresorts.com/contentassets/c9f38c5870194d8e812fcf9ceb1c26ad/aluekartta_salla_0321.pdf SHA
      // 8853d0bd48990171997a4ef8adac2743e02a806f0ef7de782bc88a9dc868e3a2
      {"url":"https://www.holidayclubresorts.com/fi/loma-asunnot/salla/kylpyla/","sectionId":"fi-holiday-club-salla","checkedAt":"2027-01-01T18:05:00.000Z","digest":"c9cc2e0034fb95da1c6b9734650c9dcd1adf1d085afa23007aa0e2cb169eaa72","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Holiday Club Sallan Revontulentien kylpyläosastossa ei ole erillistä omatoimista kuivakuntosalia. Sallan kunnallinen liikuntakeskuksen varusteltu kuntosali ja voimailusali ovat erillinen liikuntapaikka osoitteessa Eraustie 5. Kylpylässä järjestetään allasjumppaa; tästä ei seuraa kuntosalin sisältymistä kylpylälippuun."}},
    ] },
  { section: "fi-hollolan-uimahalli", name: "Hollolan uimahalli",
    code: "098", environment: "indoor", address: "Terveystie 8, 15870 HOLLOLA",
    website: "https://hollola.fi/vapaa-aika/liikunta/uimahalli/",
    entries: [
      { url: "https://hollola.fi/vapaa-aika/liikunta/uimahalli/",
        checkedAt: "2026-12-30T04:24:54.111Z",
        digest: "d1e284022d39fd63c73f56857acab9d2b69b98faf6f8cf87babc64f620905418",
        note: "Lipunmyynti päättyy tuntia ja uintiaika puoli tuntia ennen hallin sulkemista.",
        classGuidance: "Kaarialtaassa voit seurata virtuaalivesijumppaa näytöltä itsenäisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-hotelli-lahteen-kylpyla", name: "Hotelli Lähteen kylpylä",
    code: "405", environment: "indoor", address: "Ainonkatu 17, 53100 LAPPEENRANTA",
    website: "https://hotellilahde.fi/kylpyla/",
    entries: [
      { url: "https://hotellilahde.fi/kylpyla/",
        checkedAt: "2026-12-30T04:25:53.631Z",
        digest: "d421785a63be25a8d93f1e9cc8be21ee434f8fc61490bf0f108a5d189e7f60ef",
        note: "Kello 18 jälkeen kylpylään pääsevät vain 18 vuotta täyttäneet." },
    ] },
  { section: "fi-huittisten-uimahalli", name: "Huittisten uimahalli",
    code: "102", environment: "indoor", address: "Särkimyskoskenkatu 1, 32700 Huittinen",
    website: "https://www.huittinen.fi/vapaa-aika/liikuntapalvelut/uimahalli/",
    entries: [
      { url: "https://www.suomi.fi/palvelut/palvelupiste/huittisten-uimahalli-huittisten-kaupunki/9d3ece9e-af68-4c6a-84ec-4433e8c7e279",
        checkedAt: "2026-12-30T04:21:26.504Z",
        note: "Sisäänkäynnille on alle 10 metriä neljältä esteettömältä autopaikalta." },
      { url: "https://www.huittinen.fi/vapaa-aika/liikuntapalvelut/uimahalli/",
        checkedAt: "2026-12-30T04:25:53.944Z",
        digest: "093401736edb1f1d1ab66f778b3b54c8a2a4577e204c3fe0ad4e7b91679b60dc",
        classGuidance: "Valitse altaan reunalla olevasta Hydrohex-laitteesta sopiva virtuaalitreeni ja jumppaa vedessä omaan tahtiisi.",
        amenities: { classes: true } },
    ] },
  { section: "fi-hype-sky-pool", name: "Hype Sky Pool",
    code: "049", environment: "outdoor", address: "Vanha Jorvaksentie 3, 02320 Espoo",
    website: "https://hypeareena.fi/fi/hype-sun-deck/hype-sky-pool",
    entries: [
      { url: "https://hypeareena.fi/fi/saapuminen",
        checkedAt: "2026-12-30T06:51:25.786Z",
        digest: "96b4aaab1a3d62e58bf28be98aca60ca548332e8b5ba68d3b1a99dc8f9065723",
        amenityNotes: { accessible: "HYPEn esteetön sisäänkäynti on 1. kerroksessa pääoven luona, ja kaikkiin kerroksiin pääsee hissillä." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-hyvinkaan-sveitsin-uimala", name: "Hyvinkään Sveitsin uimala",
    code: "106", environment: "indoor", address: "Teerimäenkatu 6, 05900 Hyvinkää",
    website: "https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/",
    entries: [
      { url: "https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/",
        checkedAt: "2026-12-30T04:23:34.274Z",
        digest: "bfc9b85124b09f34f74149ad951d430b4e9a39bba3c39e38c05707606f371e44",
        note: "Kassa suljetaan tuntia ja uintiaika päättyy puoli tuntia ennen uimalan sulkemista." },
    ] },
  { section: "fi-hyvinkaan-sveitsin-ulkouimala", name: "Hyvinkään Sveitsin ulkouimala",
    facility: "fi-hyvinkaan-sveitsin-uimala",
    code: "106", environment: "outdoor", address: "Teerimäenkatu 6, 05900 Hyvinkää",
    website: "https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/",
    entries: [
      { url: "https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/harjoitusvuorot/",
        checkedAt: "2026-12-30T06:51:46.950Z",
        digest: "89c8f503c06fdc8a7c9609df1f21d2af734f4501a54e871a0a9127cc0a852f8f",
        amenityNotes: { cafe: "Kahvila on Sveitsin uimalan yhteydessä." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-hyvinvointikeskus-onnin-uima-allas", name: "Hyvinvointikeskus Onnin uima-allas",
    code: "616", environment: "indoor", address: "Onnintie 3, 07560 Pukkila",
    website: "https://www.pukkila.fi/hyvinvointi-ja-kulttuuri/liikuntapalvelut/vesiliikunta/",
    entries: [
      // Current exact municipal owner explicitly one basic basin with water massage points.
      // LIPAS v2 sports-site 621847 active 2026-12-01: count one, area 68.75 m², 28 °C.
      // 2027-01-01T11:55:38.353Z SHA256 43f60ab9d2241b02fdf0be6bb4ddb46ff926a925ae19c8c8fa9c9aff1c3b0d6b.
      {url:"https://www.pukkila.fi/asuminen-ja-ymparisto/kunnan-vuokratilat/onnin-sauna-ja-allasosasto/",checkedAt:"2027-01-01T11:52:18.060Z",
        digest:"6fa0b06947adafe165d4800d2d2f9a9cf3881f693fdc17a8911fd55a2b0c3b2f",sectionId:"fi-hyvinvointikeskus-onnin-uima-allas",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Onnin allasosastolla on 1.1.2027 tarkistettujen kunnan ja LIPASin tietojen mukaan yksi 12,5 × 5,5 m perusallas (28 °C), jonka yhteydessä on vesihierontapisteitä. Erillistä lämmintä poreallasta tai poreammetta ei ole; perusaltaan vesihierontapisteet ovat eri asia."}},
      { url: "https://www.pukkila.fi/hyvinvointi-ja-kulttuuri/liikuntapalvelut/vesiliikunta/",
        checkedAt: "2026-12-30T04:25:54.180Z",
        digest: "d36230de34785f620b726c5bfa760a3ef06a6ae8e90694790b4e861bba81d0d8",
        note: "Altaalle kuljetaan apteekin ovesta. Paina ovipuhelimen ylemmästä näppäimistöstä B3, niin allasvalvoja avaa oven.",
        classGuidance: "Virtuaalivesijumpassa noudatat ohjelman ohjeita itsenäisesti altaassa.",
        amenities: { classes: true } },
    ] },
  { section: "fi-ikaalisten-kylpyla", name: "Ikaalisten kylpylä",
    code: "143", environment: "mixed", address: "Huvilatie 2, 39500 Ikaalinen",
    website: "https://ikaalinenspa.fi/",
    entries: [
      { url: "https://ikaalinenspa.fi/aktiviteetit-elamykset/vesijumpat",
        checkedAt: "2026-12-30T04:22:03.087Z",
        digest: "564e582f602731df11b152cffcb44f3bcc87e2bbb88aaed643ba2c7faba326f8",
        classGuidance: "Vesitropiikin pääsylippuun sisältyy sekä ohjattua vesijumppaa että virtuaalivesijumppaa.",
        amenities: { classes: true } },
    ] },
  { section: "fi-imatran-kylpyla", name: "Imatran Kylpylä",
    code: "153", environment: "indoor", address: "Purjekuja 2, 55420 IMATRA",
    website: "https://www.imatrankylpyla.fi/kylpyla-taikametsa",
    entries: [
      { url: "https://www.imatrankylpyla.fi/kylpyla-taikametsa",
        checkedAt: "2026-12-30T04:24:55.307Z",
        digest: "aab513d82d1bfb9ce856733f023c4b06ecdc47194ac3ad7fb5ac0545b4c14768",
        note: "Viimeinen sisäänpääsy on tuntia ennen kylpylän sulkemista." },
      { url: "https://en.imatrankylpyla.fi/faq",
        checkedAt: "2026-12-30T04:33:13.156Z",
        digest: "155effd30236d30ce5ae9985302c7a7209c5801cc8934dee4b27dce3e76017f5",
        classGuidance: "Spaassa voit tehdä Hydrohex-virtuaalivesijumpan omatoimisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-inra-majan-sauna-hausjarvi", name: "INRA-majan sauna",
    code: "086", environment: "mixed", address: "Uimalantie 27, 12310 Ryttylä",
    website: "https://www.rinva.fi/inra-maja/",
    entries: [
      { url: "https://www.rinva.fi/inra-maja/",
        checkedAt: "2026-12-30T04:26:00.359Z",
        digest: "3871e5eba7b32b7a424b6ff0d06483bf9eecf4820665d15a897a191e605a519c",
        amenityNotes: {
          accessible: "Päärakennus ja laituri ovat esteettömiä. Alueella on esteetön WC.",
          cafe: "Majalta voi ostaa kahvia, pientä syötävää ja virvokkeita.",
        },
        amenities: { accessible: true, cafe: true } },
      // Current exact full owner property main kitchen/fireplace/sauna/changing/meeting and outdoor grill+boccia+river/cottages. Owner standing gym located separately at Riihimäki urheilutalo https://www.rinva.fi/saannollinen-toiminta/ native SHA cff7454ab2d84a26ed717baa8742e4c84bb17b20f5c375d3efba5ec83db9e47f at 2027-01-02T02:47:32.010Z; independent Hausjärvi-authored current exact PTV INRA site https://www.suomi.fi/palvelut/palvelupiste/inra-maja-hausjarven-kunta/82142162-c18b-4e00-a66d-d04e127f27c9 SHA 27c58ed14736f5502a1ad7394deb31bb672ff2395c537e365af3d912ed4432c9 at 02:48:02.204Z and independent actual separate Riihimäki gym programme PTV https://www.suomi.fi/palvelut/kuntosali-omaishoitajille-riihimaen-seudun-omaishoitajat-ja-laheiset-ry/53f2b0d8-0bd7-482d-aa22-4baabb1dedc6 SHA 90da62adf98efa98c24c5108ba78bffe593aee452028d5a5a187b597790fbd69 at 02:48:39.846Z. No external gym access/fee promise, no hotTub inference.
      {"url":"https://www.rinva.fi/inra-maja/","sectionId":"fi-inra-majan-sauna-hausjarvi","checkedAt":"2027-01-02T02:47:30.380Z","digest":"c6b88069b8f977393cef40ce01e089bc93ec6a3c92923d04ffd4fd37bd94bece","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"INRA-majan omassa saunaosastossa, puku-, kokous- ja takkatiloissa sekä pihapiirissä ei ole omaa kuntosalia. Riihimäen Seudun Invalidien jäsenilleen järjestämät kuntosalivuorot ovat Riihimäen urheilutalolla, vesijumppa uimahallilla. Majan oma boccia-kenttä, sauna ja majoitus ovat erillisiä palveluja."}},
    ] },
  { section: "fi-isonkyron-uimahalli", name: "Uimahalli Pärske",
    code: "152", environment: "indoor", address: "Knaapilantie 8, 61500 ISOKYRÖ",
    website: "https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/",
    entries: [
      { url: "https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/jarjestyssaannot/",
        checkedAt: "2026-12-30T06:51:24.329Z",
        digest: "6253928c046513c4826f8eec907f612b9620cffc1d49485b50ee7faed142a261",
        amenityNotes: { sauna: "Saunassa ei käytetä uima-asua. Ota mukaan laudeliina." },
        amenities: { sauna: true } },
      { url: "https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/",
        checkedAt: "2026-12-30T04:23:59.585Z",
        digest: "27d71f970ea0ba4cac7ccbc2706603dffadb6f45c0945a46c6f7caa024f48e60",
        classGuidance: "Uimahallissa voi osallistua virtuaalivesijumppaan.",
        amenities: { classes: true } },
      // Municipality's complete indoor-facilities directory lists all
      // four area gyms separately. Municipal service-voucher business
      // register and current operators identify separate physical addresses.
      // https://isokyro.fi/hyvinvointi-ja-vapaa-aika/ikaihmiset/palveluseteli/palveluseteliyritykset/
      // 2027-01-01T14:29:26.180Z acc55ebc380aa828071e46b31fb0ab10733e292773ce757a3ea4443acf3166f9
      // Current exact Pärske owner page 2027-01-01T14:29:26.454Z 27d71f970ea0ba4cac7ccbc2706603dffadb6f45c0945a46c6f7caa024f48e60
      // https://www.kyronmaanpowerclub.fi/ Marttilantie 12 A5
      // https://painovoimala.fi/Yhteystiedot/ Kivikatu 10
      // https://fysiokipina.fi/yhteystiedot/ Pohjankyröntie 146 C
      // https://fysiox.fi/yhteystiedot/ Asematie 5, Tervajoki
      {url:"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/liikuntapalvelut/sisaliikuntapaikat/",sectionId:"fi-isonkyron-uimahalli",
        checkedAt:"2027-01-01T14:29:26.091Z",digest:"2fc63b6e1a4b0baf791259a46d4ee06e118f235c5ab486511c79702d23453008",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan sisäliikuntapaikkaluettelon (tarkistettu 1.1.2027) mukaan uimahalli Pärskeessä ei ole omaa yleisön omatoimikuntosalia. Alueen kuntosalit ovat erillisiä kohteita, kuten Power Club Marttilantie 12, Painovoimala Kivikatu 10 ja FysioX Tervajoella Asematie 5. Tarkista niiden käyttöehdot erikseen. Tieto ei ota kantaa uimahallin liikuntavälineisiin."}},
    ] },
  { section: "fi-ivalon-uimahalli", name: "Ivalon uimahalli",
    code: "148", environment: "indoor", address: "Leiritie 37, 99800 Ivalo",
    website: "https://www.inari.fi/fi/palvelut/sivistyspalvelut/liikuntapalvelut-ja-nuorisotyo/liikuntapalvelut/uimahalli",
    entries: [
      { url: "https://www.inari.fi/fi/palvelut/sivistyspalvelut/liikuntapalvelut-ja-nuorisotyo/liikuntapalvelut/uimahalli",
        checkedAt: "2026-12-30T04:25:54.467Z",
        correctedAddress: "Saarineitamontie 60, 99800 Ivalo" },
    ] },
  { section: "fi-jalasjarven-uimahalli", name: "Jalasjärven uimahalli",
    code: "301", environment: "indoor", address: "Torikuja, 61600 Jalasjärvi",
    website: "https://api.lipas.fi/v1/sports-places/505828",
    entries: [
      { url: "https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/uimahallit/jalasjarven-uimahalli-polskis/",
        checkedAt: "2026-12-30T04:23:02.406Z",
        correctedAddress: "Torikuja 9, 61600 Jalasjärvi",
        digest: "b444268c3e714f94015db71147b524f6b47b9080a7cd015ffb9865dfff9f1a19",
        classGuidance: "Uimahallissa voi osallistua virtuaalivesijumppaan.",
        amenities: { classes: true } },

      // Current comprehensive municipal tourism eight-gym listing and
      // municipal gym directory explicitly identify Kiuaskallio at
      // Kulmantie9; Polskis sells the gym card but is not the gym's site.
      // The city's Nov2026 form p1 specifically separates Molskis and
      // Polskis swimming halls from the three named municipal gyms:
      // https://kurikka.fi/wp-content/uploads/2026/11/Erityiskuntosalikorttihakemus-muokattu-2026.pdf
      // Native municipal PTV confirmed exact Torikuja9 pool identity:
      // https://www.suomi.fi/palvelut/palvelupiste/jalasjarven-uimahalli-polskis-kurikan-kaupunki/f5fadd8a-495a-4fc6-aa17-dffb9706d015
      // reviewed 2027-01-01T14:06:46.306Z 2e4c6689609b6f31a1c976372ecce104496840aedee0774f67f2fd5af8e701e8.
      // No claim about a physical former room or local private gym use.
      {url:"https://visitkurikka.fi/omatoimisen-liikunnan-mahdollisuuksia-matkailijalle-2/",sectionId:"fi-jalasjarven-uimahalli",
        checkedAt:"2027-01-01T14:04:21.226Z",digest:"3ef2693047db5884789512631728b9b3c3e0f3413c91568c9ae322567b183f99",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kurikan kaupungin nykyiset kuntosalipalvelut ja marraskuussa 2026 julkaistu uinti- ja kuntosalikorttihakemus erottavat Polskiksen uimahallin ja Kiuaskallion kuntosalin. Polskiksessa (Torikuja 9) ei ole yleisölle tarjolla kuntosalia. Kassalta voi hankkia erillisen Kiuaskallion kuntosalin käyttöoikeuden; sali sijaitsee Kulmantie 9:ssä. Tarkista erillisen salin käyttöehdot kaupungilta."}},

    ] },
  { section: "fi-jamsan-uimahalli-koskikara", name: "Jämsän uimahalli Koskikara",
    code: "182", environment: "indoor", address: "Koskikarantie 1, 42300 JÄMSÄNKOSKI",
    website: "https://jamsa.fi/ajankohtaista/tiedotteet/uimahalli-avoinna-myos-paasiaisena/",
    entries: [
      { url: "https://jamsa.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahalli-koskikara/",
        checkedAt: "2026-12-30T04:24:02.029Z",
        digest: "e25936503b999c9d881e485b2d62720a55509cf5e75d8df7541cc26afb5ed833",
        note: "Lipunmyynnin päätyttyä saa uida vielä tunnin. Hallista on poistuttava puolentoista tunnin kuluessa lipunmyynnin päättymisestä." },
    ] },
  { section: "fi-jarvenpaan-uimahalli", name: "Järvenpään uimahalli",
    code: "186", environment: "indoor", address: "Seutulantie 17, 04410 Järvenpää",
    website: "https://www.jarvenpaa.fi/vapaa-aika-ja-harrastaminen/liikunta-ja-ulkoilu/liikunta-ja-ulkoilupaikat/uimahalli",
    entries: [
      { url: "https://www.jarvenpaa.fi/vapaa-aika-ja-harrastaminen/liikunta-ja-ulkoilu/liikunta-ja-ulkoilupaikat/uimahalli",
        checkedAt: "2026-12-30T04:25:54.476Z",
        digest: "5b4afedea6aeddfb9131865ec708f8a23fcbf78c02ae7b40049ba713525c7922",
        classGuidance: "Monitoimialtaan HydroHex-vesijumppaa voi seurata näytöltä yleisövuoroilla ja silloin, kun allasta ei ole varattu.",
        amenities: { classes: true } },
    ] },
  { section: "fi-jarvisydamen-jarvikylpyla", name: "Järvisydämen Järvikylpylä",
    code: "681", environment: "mixed", address: "Porosalmentie 313, 58900 Rantasalmi",
    website: "https://www.jarvisydan.com/jarvikylpyla-day-spa/",
    entries: [
      { url: "https://www.jarvisydan.com/jarvikylpyla-day-spa/",
        checkedAt: "2026-12-30T04:24:01.815Z",
        digest: "772b71b72996490c1236d83b52bea6684e4b8a8dc570580df629a232878ddd88",
        note: "Kello 18 jälkeen kylpylä on varattu yli 18-vuotiaille. Romanttinen iltakylpylä on varattava edellisenä päivänä kello 16 mennessä." },
    ] },
  { section: "fi-jatkankampan-savusauna", name: "Jätkänkämpän savusauna",
    code: "297", environment: "indoor", address: "Rauhalahti, Kuopio",
    website: "https://www.hellokuopio.fi/tapahtuma/perinne-ja-savusaunailta/2026-02-03/",
    entries: [
      { url: "https://www.hellokuopio.fi/tapahtuma/perinne-ja-savusaunailta/2026-11-10/",
        checkedAt: "2026-12-30T04:33:50.005Z",
        correctedAddress: "Katiskaniementie 8, 70700 Kuopio" },
      { url: "https://www.rauhalahti.fi/info/esteettomyys/",
        checkedAt: "2027-01-01T00:35:36.007Z",
        digest: "25af653a48b8eb73219132008e16b6d88eb9dc70d028640924c2f4bc6c32ca59",
        amenities: { accessible: false },
        amenityNotes: { accessible: "Rauhalahden oma esteettömyyskuvaus vahvistaa, että Jätkänkämpän savusauna ei ole esteetön." } },
      // Current exact ordinary smoke sauna 600m away hotel and Jan19 schedule; municipal tourism precise separate sauna building/event cabin
      // https://www.hellokuopio.fi/yritykset/jatkankamppa/ digest d1d1f7738afd416cb88941b9938ada370a84faf41533e5156bc28933f2761cb7; independent firsthand same 2015
      // restored sauna, 2020 heater, changing https://www.satamatkaa.fi/tukkilaishistorian-lyhyt-oppimaara-savolaisen-pitopoydan-kera/ digest
      // c9f8f1f5ce7edabc2e55577a678f0526f4fa7f48b284a729d655683b08578f2f. Preserve hotel spa, private guided rituals/events and no availability.
      {"url":"https://www.rauhalahti.fi/jatkankamppa/perinne-ja-savusaunaillat/","sectionId":"fi-jatkankampan-savusauna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"e15bc8a45cb35e84d01f70a847d2bfa1b413fa537fb72f3f9a09a42d37016b2a","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Jätkänkämpän nykyisessä yleisessä savusaunarakennuksessa ei ole itsenäistä sisäkuntosalia. Kylpylähotellin muut liikunta- ja kylpyläpalvelut ovat erillisiä.","hotTub":"Jätkänkämpän nykyisessä yleisessä savusaunassa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu Kallavedessä. Hotellin kylpylä on erillinen palvelu."}},
    ] },
  { section: "fi-joensuun-jaakarhut-joensuu", name: "Joensuun Jääkarhut",
    code: "167", environment: "mixed", address: "Mäntyniementie 1, 80220 Joensuu",
    website: "https://www.joensuunjaakarhut.fi/in-english/",
    entries: [
      { url: "https://www.joensuunjaakarhut.fi/avantouinti/ohjeet-avantouimaan-tulijalle/",
        checkedAt: "2026-12-30T05:47:25.866Z",
        digest: "fc71d2d174c2f0f5abf9755feabf2f764214036520faa1187fd3f477040d6651",
        amenityNotes: { relaxArea: "Takkahuoneessa on itsepalveluautomaatti, josta voi ostaa kertakäyntirannekkeen." },
        amenities: { relaxArea: true } },
      // Current explicit two Rento/Ryhti and lower changing; current whole building/upper Karhu hall https://www.joensuunjaakarhut.fi/tilojen-vuokraus/ digest
      // 93f6a5dafbff55685333a3b7593f273b25e3aea2ded2beac1eca35a91e6b4226; city existing current same physical old property
      // https://www.joensuu.fi/app/uploads/2025/10/1797_selostusehdotus.pdf digest ad80c232a77a4306c370dc331900d59815a1bf85bc35eef06b271ecd554122e2 with November2026
      // adopted lease amendment enabling future third sauna https://www.viranhaltija.fi/paatos/57124/; no future building claim, finite early review. Preserve meeting
      // rooms/outdoor and existing access.
      {"url":"https://www.joensuunjaakarhut.fi/avantouinti/ohjeet-avantouimaan-tulijalle/","sectionId":"fi-joensuun-jaakarhut-joensuu","checkedAt":"2027-01-01T17:14:00.000Z","digest":"fc71d2d174c2f0f5abf9755feabf2f764214036520faa1187fd3f477040d6651","scoped109Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Joensuun Jääkarhujen nykyisessä kahden saunan yleisessä saunapalvelussa ei ole itsenäistä sisäkuntosalia. Erillinen Karhu-sali on kokous- ja juhlatila.","hotTub":"Joensuun Jääkarhujen nykyisessä Rento- ja Ryhti-saunapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Pyhäselän luonnonvedessä."}},
    ] },
  { section: "fi-juurikkasaari-jyvaskyla", name: "Juurikkasaari",
    code: "179", environment: "indoor", address: "Juurikantie 5, 40900 Jyväskylä",
    website: "https://www.juurikkasaari.fi/saunat-ja-aktiviteetit/saunamaailma-talvi/",
    entries: [
      { url: "https://www.juurikkasaari.fi/juhlat/tilat/",
        checkedAt: "2026-12-30T04:59:21.823Z",
        digest: "2bb47f9c75befa963449c5a97ee0a5a4ef19441d226f698ba015d9e23cd09d86",
        amenityNotes: { hotTub: "Rantaan saa lämmitettävän paljun erillisestä tilauksesta." },
        amenities: { hotTub: true } },
    ] },
  { section: "fi-kaarinan-uimahalli", name: "Kaarinan uimahalli",
    code: "202", environment: "indoor", address: "Uimahallintie 4, 20780 KAARINA",
    website: "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta",
    entries: [
      { url: "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/uimahallin-hinnasto",
        checkedAt: "2026-12-30T04:22:14.983Z",
        digest: "90e1f4fd8fdb73eb01706b89ae16197d0f7283c660a3ae7e9ae8521acfa845d9",
        note: "Maksutapoja ovat käteinen, yleisimmät maksukortit, Edenred-kortti ja ePassi puhelinnumerolla. Lasten lippuja ei voi maksaa työsuhde-eduilla." },
    ] },
  { section: "fi-kaenkosken-sauna", name: "Käenkosken sauna",
    code: "581", environment: "indoor", address: "Hiihtokeskuksentie 35, 39700 Parkano",
    website: "https://www.parkanonurheilijat.fi/",
    entries: [
      { url: "https://www.parkanonurheilijat.fi/kaenkoski/saunatilojen-vuokraus/",
        checkedAt: "2026-12-30T06:51:24.705Z",
        digest: "982c4c85c16c1d337bf933aa65e9404f4f3fd61876cbb0b44e2e67bad37022a4",
        amenityNotes: { relaxArea: "Saunan yhteydessä voi vuokrata takkahuoneen keittiöineen vähintään kahdeksi tunniksi." },
        amenities: { relaxArea: true } },
      // Current operator full building two saunas35+15, puku/suihku/lounge/loft and lake, distinct dance/outdoor; current winter programme
      // https://www.parkanonurheilijat.fi/kunto/ digest e1fd3fe2f5d57369f88c917d6613375bb48f66acc68afd3b9424951a868913e2; official city 2025 tourism p10 exact same
      // 160m² building https://parkano.fi/wp-content/uploads/2025/05/Parkano-Kihnio_Matkailijan_opas_2025.WEB_.pdf digest
      // d492da414c3c658b4afbb5006666cbd1d8394f3be2e6d78af26e9f084d0db96a. No transfer from other buildings.
      {"url":"https://www.parkanonurheilijat.fi/kaenkoski/","sectionId":"fi-kaenkosken-sauna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"15a6b23efbefb85b40d7d48216b389f12bbba25c65199e8d7320b9f3a322a6d2","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Käenkosken 160 m² saunarakennuksen nykyisessä yleisessä talvisaunapalvelussa ei ole itsenäistä sisäkuntosalia. Tanssi- ja ulkoliikuntapaikat ovat erillisiä.","hotTub":"Käenkosken nykyisessä yleisessä talvisaunapalvelussa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu järvessä."}},
      // Current operator full building two saunas35+15, puku/suihku/lounge/loft and lake, distinct dance/outdoor; current winter programme
      // https://www.parkanonurheilijat.fi/kunto/ digest e1fd3fe2f5d57369f88c917d6613375bb48f66acc68afd3b9424951a868913e2; official city 2025 tourism p10 exact same
      // 160m² building https://parkano.fi/wp-content/uploads/2025/05/Parkano-Kihnio_Matkailijan_opas_2025.WEB_.pdf digest
      // d492da414c3c658b4afbb5006666cbd1d8394f3be2e6d78af26e9f084d0db96a. No transfer from other buildings. Current exact sauna 160m² ordinary whole facility and
      // distinct event dance hall owner current native. https://www.kaenkoskikeskus.fi/ SHA f5e49034f5355cb4aea887ed4d8267c8b0facaee85449d49b3f3acc7f36b4b5e
      {"url":"https://www.parkanonurheilijat.fi/kaenkoski/","sectionId":"fi-kaenkosken-sauna","checkedAt":"2027-01-01T19:09:00.000Z","digest":"15a6b23efbefb85b40d7d48216b389f12bbba25c65199e8d7320b9f3a322a6d2","scoped116Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Käenkosken 160 neliömetrin rantasaunan tavallisessa talviuintipalvelussa ei ole omaa kahvilaa. Erillisen tanssi- ja tapahtumakeskuksen tarjoilut ja mahdollisten yksittäisten tapahtumien kahvitukset eivät kuulu arvioon."}},
    ] },
  { section: "fi-kangasalan-uimahalli-kuohu", name: "Kangasalan uimahalli Kuohu",
    code: "211", environment: "indoor", address: "Kirkkojärventie 4, 36200 Kangasala",
    website: "https://kangasalanuimahalli.fi/",
    entries: [
      { url: "https://kangasalanuimahalli.fi/uimahalli/hinnat-ja-aukioloajat/",
        checkedAt: "2026-12-30T04:23:18.814Z",
        digest: "3dd60da0e6195f500b2644e5e293d98af371e711bdf6b277951c29a176e2d7b6",
        note: "Alle 9-vuotiaat ja uimataidottomat tarvitsevat allasosastolle mukaan aikuisen huoltajan." },
      { url: "https://kangasalanuimahalli.fi/",
        checkedAt: "2026-12-30T04:23:07.638Z",
        digest: "208876d47b1367f3b6d835a52022e4f45287c1fb2e89a6ec28e7d75369f07e1f",
        classGuidance: "Voit valita myös omatoimisen Hydrohex-vesitreenin.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kankaan-sauna-jyvaskyla", name: "Kankaan sauna",
    code: "179", environment: "indoor", address: "Kympinkatu 3, 40320 Jyväskylä",
    website: "https://kankaansauna.fi/info/",
    entries: [
      { url: "https://kankaansauna.fi/saunatilat/",
        checkedAt: "2026-12-30T05:00:58.113Z",
        digest: "705e43492d261ce7bcc997154b29d0a3237244bd6c57b713fe479f4bddd4e032",
        inventory: [],
        sectionId: "fi-kankaan-sauna-jyvaskyla",
        pools: [
          { name: "Avantoallas", kind: "leisure", add: true, temperature: [4, 4] },
        ] },
      // Current complete converted protected standalone sauna rooms; independent completed 2021 Sauna Society firsthand rebuild corroborates all interior, independent
      // regional area map separates former fitness centre and sauna; current separate CrossFit private gym actual separate Sorastajantie1.
      // https://kankaansauna.fi/saunatilat/ SHA 705e43492d261ce7bcc997154b29d0a3237244bd6c57b713fe479f4bddd4e032; https://sauna.fi/enemman-yhteisia-lauteita/ SHA
      // 87f8e9ba635a94be3562eb9c6c8d70a04d132e835240ee464098843fe9137d9e; https://www.gradia.fi/sites/default/files/media/files/20230214-kankaan-alueen-opaskartta.pdf
      // SHA 88fec0aeca25269caf72b154897f2516bd23207d52196476e15395120da6608a; https://www.crossfit.com/gym/8270/crossfit-40100 SHA
      // d40c8c7199d59b45be98e8c1dd25adee85ca5ffe0bb63c2f394dbb5a619ef090 Preserve group sauna yoga and cold water.
      {"url":"https://kankaansauna.fi/info/","sectionId":"fi-kankaan-sauna-jyvaskyla","checkedAt":"2027-01-01T18:05:00.000Z","digest":"8b68990b2d34510b3f6a6dbdfc5eded1a39d7c956796089dc5c3fd376f67ce25","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kankaan saunan omassa entisessä porttirakennuksessa ei ole erillistä yleisölle tarkoitettua omatoimista kuivakuntosalia. Saunat, kylmäallas, kahvila, oleskelutilat ja saunajooga kuuluvat omaan tarjontaan; kyseessä eivät ole alueen erilliset kuntokeskukset."}},
    ] },
  { section: "fi-karhulan-uimahalli", name: "Karhulan uimahalli",
    code: "285", environment: "indoor", address: "Karhulantie 46, 48600 KARHULA",
    website: "https://api.lipas.fi/v1/sports-places/505837",
    entries: [
      // Current municipal PTV Allasosasto lists exactly main, children's and cold pool.
      // Current city owner corroboration previously checked 2027-01-01T10:14:14.654Z.
      // Active LIPAS v2 505837 event 2026-12-16 count3, total397 m² =313+75+9.
      // 2027-01-01T11:57:17.608Z SHA256 2dc63f10bbfae199a8be429fb1a3e682a9ae8cbc627113e4637db50012f4806f.
      // Preserve current independent municipal temperatures 26.5/27/5 °C.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f",checkedAt:"2027-01-01T11:58:20.475Z",
        digest:"490582e3028f05f5bf9c470ae0069d6b9cc59866907600d656838ab8bc077017",sectionId:"fi-karhulan-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Kotkan kaupungin ja LIPASin 1.1.2027 tarkistettujen nykyisten allasluetteloiden mukaan Karhulan uimahallissa on 25 m uima-allas, lastenallas ja kylmäallas (kaupungin ilmoittamat lämpötilat 26,5, 27 ja 5 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      // Kotka's 2024 existing-facility inventory p.19 explicitly lists a
      // 3 m tower and 1 m springboard; this is pre-renovation evidence.
      // https://www.kotka.fi/wp-content/uploads/2024/12/Liikuntapaikkojen-palveluverkkoselvitys-ja-toimenpide_ehdotuksia-vuosille-2025_2030.pdf
      // Checked 2027-01-01T10:15:20.291Z, PDF SHA-256:
      // c13c5bdbba327b78d574ddb975fbe23376dc81adfd45d9376b5530f2ea26a05b
      // The city-credited photo of the completed main pool, published by Yle
      // 5 May 2025, visibly retains a fixed elevated platform with stairs
      // and guardrails. The May 19 reopening report independently shows
      // the same platform. https://yle.fi/a/74-20162292
      // The current operator's own page (checked 10:14:14.654Z; same old
      // independent 82d2f... digest below) confirms the 25 m, 3.8 m basin.
      // No claim that jumps are permitted, or that its old 3 m height
      // remains the publicly available jumping height. No image copied.
      { url:"https://yle.fi/a/74-20159800",checkedAt:"2027-01-01T10:14:15.269Z",
        digest:"724ec81362518c723d8334d93b3ceb493bbe1e4abc61f2c7acbe999cc58f487b",
        amenities:{divingTower:true},
        amenityNotes:{divingTower:"Kotkan kaupungin vuonna 2024 julkaistussa selvityksessä hallin hyppytorni oli 3 m. Kaupungin 5.5.2025 julkaistussa kuva-aineistossa hyppytorni näkyy peruskorjauksen jälkeen. Tarkista henkilökunnalta tornin nykyinen käyttömahdollisuus ja sallittu hyppykorkeus."}},
      { url: "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/",
        checkedAt: "2026-12-30T04:51:22.551Z",
        digest: "82d2f04fe6de833e2d3415b3e22a9d48d5b2d95dfdc48cc88e93166b2b3ce3ab",
        priorAdmission: {
          url: "https://www.suomi.fi/palvelut/uimahallit-kotkan-kaupunki/c3634704-cb85-49d0-8d45-ead813cbf29e",
          checkedAt: "2026-12-12T06:40:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Uimahallin käytöstä peritään sisäänpääsymaksu; kertalipun hintaa ei ole vielä vahvistettu kaupungin 1.9.2026 alkaen voimassa olevasta maksutaulukosta.", "Alle 8-vuotiaat lapset aikuisen kanssa ja sotaveteraanit maksutta.", "Uintiaika pukeutumisaikoineen 1,5 tuntia; kesäaikana ei aikarajoitusta."],
        },
        retainTerms: ["Alle 8-vuotiaat lapset aikuisen kanssa ja sotaveteraanit maksutta.", "Uintiaika pukeutumisaikoineen 1,5 tuntia; kesäaikana ei aikarajoitusta."],
        admission: {
          title: "Karhulan uimahallin kertamaksut",
          prices: ["Aikuinen 5,50 €", "Eläkeläinen, koululainen, opiskelija, varusmies, työtön tai rauhanturvaajaveteraani 2,80 €"],
          terms: ["Kertamaksu sisältää kuntosalin."],
        } },
    ] },
  { section: "fi-katariinan-maauimala", name: "Katariinan maauimala",
    facility: "fi-kotkan-uimala-katariina",
    code: "285", environment: "outdoor", address: "Puistotie 9-11, 48100 KOTKA",
    website: "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/",
    entries: [
      // The signed 2025 TED procurement explicitly includes both indoor
      // and outdoor pools' cash/café services at the same property
      // (indefinite contract from 1.1.2026), and Kotka's adopted award
      // identifies PP Kahvilat Oy. Verified together on 2027-01-01:
      // https://ted.europa.eu/fi/notice/640289-2025/pdfs
      // 2e63afcabd27de75cedb530dda2cb3a8d960f3d144b2de3a562dce8835c23af6
      // https://tarjouspalvelu.fi/Julkiset/AvaaViesTied/02de154c-c0b5-4d53-bb0e-3b0a5539e011?naytaSelaimessa=False
      // c3f5bdf91660d3ed30b4c44558b3497d38600519749a535e99d87a4a6c923662
      // The operator's current directory verifies the named shared café,
      // not a separate outdoor kiosk or a promise of future summer hours.
      { url: "https://paalupartners.fi/toimipaikat", checkedAt: "2027-01-01T06:07:13.308Z",
        digest: "44c6a699fca25671704d47e4c0fd6f0ba9408ba48eff1522bd482b8c915e3da0",
        paaluCafe: { name: "Uimala Katariinan kahvila", city: "Kotka", address: "Puistotie 9–11" },
        amenities: { cafe: true },
        amenityNotes: { cafe: "Uimahallia ja maauimalaa palvelee sama Uimala Katariinan kahvila (Puistotie 9–11). Tarkista kahvilan omat aukioloajat kesäkäynnille." } },
      { url: "https://www.kotka.fi/wp-content/uploads/2026/09/Liikuntapalveluiden-harjoitusvuoromaksut-tilavuokrat-ja-palvelumaksut-1.9.2026.pdf",
        checkedAt: "2026-12-30T04:50:54.529Z",
        digest: "f2c55f54a70843a26e253030f88e73dd2b85d02388a6909be4be256a77aeb464",
        pdf: true,
        priorAdmission: {
          url: "https://www.suomi.fi/palvelut/uimahallit-kotkan-kaupunki/c3634704-cb85-49d0-8d45-ead813cbf29e",
          checkedAt: "2026-12-12T06:40:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Uimahallin käytöstä peritään sisäänpääsymaksu; kertalipun hintaa ei ole vielä vahvistettu kaupungin 1.9.2026 alkaen voimassa olevasta maksutaulukosta.", "Alle 8-vuotiaat lapset aikuisen kanssa ja sotaveteraanit maksutta.", "Uintiaika pukeutumisaikoineen 1,5 tuntia; kesäaikana ei aikarajoitusta."],
        },
        retainTerms: ["Alle 8-vuotiaat lapset aikuisen kanssa ja sotaveteraanit maksutta.", "Uintiaika pukeutumisaikoineen 1,5 tuntia; kesäaikana ei aikarajoitusta."],
        admission: {
          title: "Maauimalan kesäkortti",
          prices: ["Kesäkortti 60 €", "Kesäkortti 8–18-vuotiaalle 35 €"],
          terms: ["Kesäkortti käy kummassakin uimahallissa maauimalan aukioloaikoina."],
        } },
    ] },
  { section: "fi-kankaanpaan-uimahalli", name: "Kankaanpään uimahalli",
    code: "214", environment: "indoor", address: "Jämintie 10, 38700 Kankaanpää",
    website: "https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimahalli/",
    entries: [
      { url: "https://www.visitkankaanpaa.fi/palvelut/syo-ja-juo/kahvilat/",
        checkedAt: "2026-12-31T23:49:33.307Z",
        digest: "403fc9f3bf1d3d68639b1d5830a98019e5613ccbe4047ca2cedb8adf96445954",
        amenityNotes: { cafe: "Liikuntakeskuksen Kahvio Pisara toimii samassa osoitteessa Jämintie 10. Kahviolla on omat aukioloajat." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-karkolan-uimahalli", name: "Kärkölän uimahalli",
    code: "316", environment: "indoor", address: "Opintie 2, 16600 Järvelä",
    website: "https://api.lipas.fi/v1/sports-places/505876",
    entries: [
      // Current exact municipality hall and separate PTV description
      // updated 19.8.2026 identify three existing basin types (lap,
      // teaching, cold). PTV corroboration:
      // https://www.suomi.fi/palvelut/palvelupiste/uimahalli-karkolan-kunta/d9802a9a-0b3f-4546-8d2e-7577194ab815
      // 2027-01-01T12:25:59.088Z digest
      // f80b5fd6ac9ee1f376d73e71a24d3df4a62975514db48e6dea5e39f4830b4797.
      // Active LIPAS v2 505876 event 2024-09-11 total243 m²=200+40+3,
      // exact main25/teaching10/cold, 28/28/8. Preserve existing
      // independent recorded main28 while municipality says approx27;
      // both ordinary basins warmer Saturdays after baby sessions.
      {url:"https://karkola.fi/vapaa-aika/liikunta/uimahalli/",sectionId:"fi-karkolan-uimahalli",
        checkedAt:"2027-01-01T12:25:58.804Z",digest:"1ad8165160e91a5d76ec4d9a03bdee3cb8d1d71bebf4f44f7f160c6eacaeee7e",
        completeCoolInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Kärkölän kunnan nykyisen palvelukuvauksen sekä LIPASin 1.1.2027 tarkistetun allasluettelon mukaan hallissa on kolme allasta: 25 m:n kuntoallas, 10 m:n opetusallas sekä kylmäallas (8 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Kunnan mukaan ison altaan lämpötila on noin 27 °C (rekisterissä 28 °C), pienen noin 28 °C; tavallisten altaiden vesi on lauantaisin normaalia lämpimämpää."}},
      { url: "https://vammaiskortti.fi/Vammaiskorttikohteet/karkolan-uimahalli/",
        checkedAt: "2026-12-31T23:40:09.953Z",
        digest: "ec717dd1d94f8617d95d9a4f31d677fa606d313045e87b86a5d3988fdf222116",
        amenityNotes: { accessible: "Kohteen Vammaiskortti-ilmoituksen mukaan esteetön pysäköinti, sisäänpääsy, kulku tilasta toiseen ja WC; henkilökunta auttaa tarvittaessa. Altaaseen siirtymisen järjestelyjä ei ole vahvistettu." },
        amenities: { accessible: true } },
      // Explicit own cafeteria No in exact post-2015 technical facility census https://www.uimahalliportaali.fi/SwimmingHalls/Details/64 SHA 9bb88e03cd715b95626f642e9e4edd1fb15f274e30f502a0b1cf4455d4d45a32; includes completed 2015 renovation and matches current 243m² ordinary three-basin footprint.
      // Independent complete historic hall card p94 https://ukty.fi/wp-content/uploads/2021/02/hallikortit.pdf SHA e31fe50d7f413688c3cdb712c3a7191174ab9d770e97d134c547946760fdb46e confirms same 400m² pool hall and former attached school.
      // Adopted current technical board 25.8.2026 §46 https://karkola.oncloudos.com/cgi/DREQUEST.PHP?id=2026671-4&page=meetingitem SHA 63bc003b0f94bc2e0f79c23303379ed0356231ad6d24a7ec1df9b78078171ac5 confirms completed sauna-only scope.
      // Distinct school rental kitchens/dining https://karkola.fi/opintien-koulu/ SHA d5f59ad1221bef1564a668f32fb466e92a6c51434f90f749cc242b7ea53618eb and distinct municipal park café current directory https://karkola.fi/yhteystiedot/henkilosto/ SHA 03ed2d5d6d4674b435c92faea56ea7c46dccfc204cf61b00869128f4454f32aa. No assertion about vending, adjacent facilities or future repairs.
      {"url":"https://karkola.fi/vapaa-aika/liikunta/uimahalli/","sectionId":"fi-karkolan-uimahalli","checkedAt":"2027-01-01T21:44:30.203Z","digest":"1ad8165160e91a5d76ec4d9a03bdee3cb8d1d71bebf4f44f7f160c6eacaeee7e","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Kärkölän uimahallin omissa yleisölle tarkoitetuissa uinti- ja kuntoilutiloissa ei ole varsinaista kahvilaa. Entisen Opintien koulun erikseen vuokrattava keittiö ja ruokailutilat, kouluravintola sekä Huovilan puiston kesäkahvila ovat erillisiä palveluja."}},
    ] },
  { section: "fi-katinkullan-kylpyla", name: "Katinkullan kylpylä",
    code: "765", environment: "indoor", address: "Katinkullantie 15, 88610 VUOKATTI",
    website: "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/katinkulta/",
    entries: [
      { url: "https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/katinkulta/kylpyla-ja-hoidot/",
        checkedAt: "2026-12-30T04:21:32.780Z",
        priorVisitDate: "2026-12-10T21:32:29.526Z",
        retireNotes: ["Jouluaaton 2026 aukioloajat poikkeavat toisistaan kylpylän sivulla ja jouluohjelmassa. Tarkista sisäänpääsy ennen lähtöä.", "Ulkoallas, lastenallas, paljut, lampi ja savusaunat on ilmoitettu suljetuiksi toistaiseksi. Sisäaltaat ovat käytössä."] },
    ] },
  { section: "fi-kauniaisten-uimahalli", name: "Kauniaisten uimahalli",
    code: "235", environment: "indoor", address: "Asematie 26, 02700 KAUNIAINEN",
    website: "https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    entries: [
      { url: "https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/usein-kysytyt-kysymykset/",
        checkedAt: "2026-12-30T04:33:56.405Z",
        digest: "d6609746645cb44149eb43b87e23d2d6af6f559ab7fe049de48caf2036a34bb6",
        sectionId: "fi-kauniaisten-uimahalli",
        pools: [
          { name: "25 m allas", kind: "lap", length: 25, temperature: [26, 26] },
          { name: "Lastenallas", kind: "leisure", length: 8, temperature: [28, 28] },
          { name: "Kesäisin avoinna oleva ulkokahluuallas", kind: "leisure", temperature: [28, 28] },
        ] },
      // Current municipal facility and FAQ explicitly identify the two indoor
      // pools and seasonal round outdoor wading pool, temperatures 26/28/28
      // (outdoor temperature stated while indoor hall is open).
      // https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/
      // 2027-01-01T12:01:02.165Z 01ae4255f0e58f9caa2dd7769c874804f7c55b6f7d91cf517557293feb358c7b.
      // Active LIPAS v2 505838 event2024-09-11 total476 m² equals main300,
      // child56, seasonal outdoor child120. 2027-01-01T12:01:02.529Z SHA256
      // e0d030098fbcf0c69a68487cd012fb2b70105dec5daf554bdb0edda27e659e45.
      // Current FAQ overrides older registry temperatures; do not rewrite them.
      {url:"https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/usein-kysytyt-kysymykset/",checkedAt:"2027-01-01T12:01:02.229Z",
        digest:"d6609746645cb44149eb43b87e23d2d6af6f559ab7fe049de48caf2036a34bb6",sectionId:"fi-kauniaisten-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Kauniaisten kaupungin 1.1.2027 tarkistetuissa nykyisissä allastiedoissa on 25 m iso allas (26 °C), lastenallas (28 °C) sekä kesäisin käytettävä ulkokahluuallas (28 °C hallin ollessa auki). LIPASin nykyinen allasluettelo vahvistaa nämä kolme allasta. Erillistä lämmintä poreallasta tai poreammetta ei ole. Ulkoallas on kausiluonteinen kahluuallas."}},
      { url: "https://www.kauniainen.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
        checkedAt: "2026-12-30T04:25:54.600Z",
        digest: "01ae4255f0e58f9caa2dd7769c874804f7c55b6f7d91cf517557293feb358c7b",
        classGuidance: "Voit jumpata itsenäisesti vesijumppavideoiden mukana. Käytössä on kaksi näyttöä.",
        amenities: { classes: true } },
    ] },
  { section: "fi-keinonkankaan-maauimala", name: "Keinonkankaan maauimala",
    code: "791", environment: "outdoor", address: "Keinonkangas, Rantsila",
    website: "https://www.suomi.fi/palvelut/palvelupiste/keinonkankaan-maauimala-rantsila-siikalatvan-kunta/900211d4-8a02-4c46-981d-3e813e17483f",
    entries: [
      { url: "https://www.suomi.fi/palvelut/palvelupiste/keinonkankaan-maauimala-rantsila-siikalatvan-kunta/900211d4-8a02-4c46-981d-3e813e17483f",
        checkedAt: "2026-12-30T04:21:45.019Z",
        correctedAddress: "Teollisuustie 6, 92500 Rantsila" },
    ] },
  { section: "fi-keitelen-avantouintipaikka", name: "Keiteleen avantouintipaikka",
    code: "239", environment: "outdoor", address: "Laituritie 2, 72600 Keitele",
    website: "https://keitele.fi/hyvinvointi-ja-vapaa-aika/liikunta/liiku-ulkona/avantouinti/",
    entries: [
      { url: "https://keitele.fi/hyvinvointi-ja-vapaa-aika/liikunta/liiku-ulkona/avantouinti/",
        checkedAt: "2026-12-30T04:26:03.080Z",
        correctedAddress: "Laituritie 4, 72600 Keitele" },
      { url: "https://keitele.fi/asuminen-ja-ymparisto/asuminen/vuokrattavat-tilat-ja-saunat/",
        checkedAt: "2026-12-30T06:51:47.882Z",
        digest: "93ab581b487936666958704a8d491d068076d044674a5d84f0de573b35ce52cd",
        amenityNotes: { sauna: "Keitelerannan kuuden hengen rantasauna vuokrataan erikseen. Varaa sauna Johku-palvelussa vuorokautta ennen käyttöä." },
        amenities: { sauna: true } },
      { url: "https://keiteleenkunta.johku.com/fi_FI/vuokrattavat-saunat/keitelerannan-rantasauna",
        checkedAt: "2026-12-30T07:46:59.380Z",
        digest: "3b7a20ba0359f1ce1573ace1caddcd566ff129a82480b8f6072e724d912d2fdc",
        amenityNotes: { relaxArea: "Vuokrasaunan takkatila on osoitteessa Laituritie 2." },
        amenities: { relaxArea: true } },
    ] },
  { section: "fi-kemijarven-uimahalli-poukama", name: "Kemijärven uimahalli Poukama",
    code: "320", environment: "indoor", address: "Värjärintie 6, 98100 KEMIJÄRVI",
    website: "https://api.lipas.fi/v1/sports-places/505874",
    entries: [
      // The current English operator article names five lanes in the fitness pool.
      // Preserve all LIPAS basin temperature/geometry proofs independently; no
      // unlabelled basin can be matched to a new pool name from this article.
      { url: "https://kemijarvi.fi/en/leisure-and-tourism/kemijarvi-sports-services/spa-swimming-pool-poukama/",
        checkedAt: "2026-12-31T09:49:48.000Z",
        digest: "363054581d67e3875aed8af791a23b9b8cc4345a6ba842439ace0bb9cc7d016c",
        pools: [{ name: "Pääallas", kind: "lap", length: 25, lanes: 5 }] },
      // Municipal visitor information identifies the swimming and therapy
      // pools, changing, washing and sauna areas for reduced mobility.
      { url: "https://visitkemijarvi.fi/nae-ja-koe/esteettomyys/",
        checkedAt: "2027-01-01T03:45:29.280Z",
        digest: "5f0b5fd33aaaab5e09e052f78130fe80468239b6f298fb15512fb9fc043adf40",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Kemijärven matkailusivuston esteettömyystiedoissa Poukaman terapia- ja uima-altaat sekä puku-, suihku- ja saunatilat soveltuvat liikuntarajoitteisille. Kysy uimahallista altaaseen siirtymisen yksityiskohdista." } },
      { url: "https://kemijarvi.fi/wp-content/uploads/2026/12/Liikuntapalvelut_hinnasto_2027.pdf",
        checkedAt: "2026-12-30T04:47:39.962Z",
        digest: "17d82f2e59adbca6ccb2ecfd10c23bcf682af4452ec1adc355294be6d54f341b",
        pdf: true,
        priorAdmission: {
          url: "https://kemijarvi.fi/vapaa-aika-ja-matkailu/kemijarven-liikuntapalvelut/kylpyla-uimahalli-poukama/",
          checkedAt: "2026-12-12T06:40:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Uimahalli avautuu remontin jälkeen lähiaikoina; uusi hinnasto otetaan käyttöön avautumisen yhteydessä, kertalipun hintaa ei ole vielä julkaistu.", "Uintiliput eivät enää sisällä kuntosalien käyttöoikeutta; uusi Sporttipassi sisältää uima- ja liikuntahallin, kuntosalit ja ohjatut ryhmäliikunnat."],
        },
        retainTerms: ["Uintiliput eivät enää sisällä kuntosalien käyttöoikeutta; uusi Sporttipassi sisältää uima- ja liikuntahallin, kuntosalit ja ohjatut ryhmäliikunnat."],
        admission: {
          title: "Poukaman hinnasto vuodelle 2027",
          prices: ["Uinti 10 €, alennusryhmät 6 €", "Uinti ja kuntosali samalla käynnillä 13 €, alennusryhmät 8 €"],
          terms: ["Vuoden 2027 hinnasto. Alennuslippuja saa vain uimahallin kassalta."],
        } },
    ] },
  { section: "fi-kemin-uimahalli", name: "Kemin uimahalli",
    code: "240", environment: "indoor", address: "Meripuistokatu 28, 94100 KEMI",
    website: "https://www.kemi.fi/vapaa-aika-ja-kulttuuri/liikunta-ja-luonto/uimahalli/",
    entries: [
      { url: "https://www.kemi.fi/vapaa-aika-ja-kulttuuri/liikunta-ja-luonto/uimahalli/",
        checkedAt: "2026-12-30T04:23:35.769Z",
        digest: "0af99bb03d78d017111fd34dde067d74b51df4e0c3adbbfc9fc1690e6eeadcf3",
        note: "Uimashortseissa saa uida. Urheilushortsit eivät sovi uintiin." },
      // City 3.3.2026 comparative article explicitly calls the existing
      // recreation basin colloquially a whirlpool. The existing operating
      // hall's 1.1.2027 profile confirms 30 °C and a bubble bench, not a
      // standalone spa tub. Current owner profile digest verified at
      // 2027-01-01T11:42:38.609Z: 0af99bb03d78d017111fd34dde067d74b51df4e0c3adbbfc9fc1690e6eeadcf3.
      // Adopted 2.9.2026 decision places the old hall closure 1.5.2027:
      // https://kemi.oncloudos.com/cgi/DREQUEST.PHP?id=2026813-13&page=meetingitem
      {url:"https://www.kemi.fi/tiedotteet/kemin-uuden-uimahallin-hankesuunnittelu-valmistui/",
        checkedAt:"2027-01-01T11:42:38.609Z",digest:"7f04a900e79036631c731ec2cff1d9ff79419efa74f29cfe3553ac1d736ef36a",
        sectionId:"fi-kemin-uimahalli",positiveProofThrough:"2027-04-30",amenities:{hotTub:true},
        amenityNotes:{hotTub:"Nykyisen Kemin uimahallin 30 °C virkistysaltaassa on neljä vesihierontapistettä sekä porepenkki. Kaupungin 3.3.2026 hanketiedotteessa nykyistä virkistysallasta kutsutaan myös porealtaaksi. Kyseessä on lämmin virkistysallas porepenkkeineen, ei erillinen poreamme. Nykyisen hallin käyttökatko on päätöksen mukaan tarkoitus aloittaa 1.5.2027; tieto koskee vain nykyistä allasta, ei tulevaa hallia."}},
    ] },
  { section: "fi-keravan-maauimala", name: "Keravan maauimala",
    facility: "fi-keravan-uimahalli",
    code: "245", environment: "outdoor", address: "Tuusulantie 45, 04200 Kerava",
    website: "https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/maauimala/",
    entries: [
      { url: "https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/maauimala/",
        checkedAt: "2026-12-30T04:22:40.166Z",
        digest: "8dab0e3ffb18dd4ae854418cf9da0ef111a9b74fbff6fd2d979ac1a7f176ac19",
        note: "Uimataidoton ei saa käyttää isoa allasta eikä hyppyallasta edes vanhemman seurassa." },
    ] },
  { section: "fi-keravan-uimahalli", name: "Keravan uimahalli",
    code: "245", environment: "indoor", address: "Tuusulantie 45, 04200 Kerava",
    website: "https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    entries: [
      // The city's technical page identifies all six indoor basins.
      // Five fixed depths are explicit; the multipurpose pool's variable
      // water level is adjustable, not a confirmed geometric slope.
      // Existing per-basin temperature and lane sources are independent.
      { url: "https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-altaat/",
        checkedAt: "2027-01-01T02:37:00.425Z",
        digest: "810f8e41f750102c57b2d661d42703004bc30bc46a0d5b4b0aa6292fdd55373e",
        geometry: true, sectionId: "fi-keravan-uimahalli",
        geometryPrior: [
          { name: "25 metrin allas", kind: "lap", length: 25 },
          { name: "Monitoimiallas", kind: "leisure" },
          { name: "Hieronta-allas", kind: "leisure" },
          { name: "Opetusallas", kind: "teaching" },
          { name: "Tenava-allas", kind: "leisure" },
          { name: "Kylmäallas", kind: "leisure" },
        ],
        pools: [
          { name: "25 metrin allas", kind: "lap", measuredLength: 25, depth: [2,2] },
          { name: "Monitoimiallas", kind: "leisure" },
          { name: "Hieronta-allas", kind: "leisure", depth: [1.2,1.2] },
          { name: "Opetusallas", kind: "teaching", depth: [0.9,0.9] },
          { name: "Tenava-allas", kind: "leisure", depth: [0.3,0.3] },
          { name: "Kylmäallas", kind: "leisure", depth: [1.1,1.1] },
        ] },
      { url: "https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
        checkedAt: "2026-12-30T04:22:24.504Z",
        digest: "ff57c00f1c1e568d2ea4c182ad2371ae86729cefae841c264e7ecc1d26ae78c0",
        note: "Lipunmyynti ja sisäänpääsy päättyvät tuntia ennen sulkemista. Altaista on poistuttava puoli tuntia ennen sulkemista.",
        // Same exact content rechecked 1.1.2027 at 09:49:00.286 UTC;
        // keep the original ticket/exit guidance evidence unchanged.
        plannedNotice: { from: "2026-12-22", ongoing: true,
          text: "Keravan uimahallin 1.1.2027 tarkistetut tiedotteet: miesten höyrysauna on väliaikaisesti pois käytöstä 22.12.2026 alkaen. Keijo-kuntosali on väliaikaisesti pois käytöstä 29.12.2026 alkaen vesivuotojen vuoksi. Tarkkoja uudelleenavauspäiviä ei ole vahvistettu; tiedotteet eivät koske uimahallin kaikkia saunoja, kuntosaleja tai altaita." } },
      { url: "https://paalupartners.fi/toimipaikat",
        checkedAt: "2027-01-01T00:01:25.587Z",
        digest: "97ce164c4f586b387c71ed2d6c3118a9035af09d3d06f3e09f1263a744ae58df",
        paaluCafe: { name: "Keravan uimahallin kahvila", city: "Kerava", address: "Tuusulantie 45" },
        amenityNotes: { cafe: "PP Kahvilat Oy:n kahvila toimii sisäuimahallissa; tarkista kahvilan omat aukioloajat." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-keski-espoon-uimahalli", name: "Keski-Espoon uimahalli",
    code: "049", environment: "indoor", address: "Kaivomestarinniitty 2, 02770 Espoo",
    website: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/keski-espoon-uimahalli",
    entries: [
      { url: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/keski-espoon-uimahalli",
        checkedAt: "2026-12-30T04:21:26.576Z",
        digest: "f422755302a34c5c1d2311ffe279eea19062758eebc36dfca8ab7f5e00187b54",
        note: "Terapia-altaan yleisövuorolla voi valita virtuaalivesijumpan itse. Kaukosäätimen saa uinninvalvojilta.",
        classGuidance: "Valitse Hydrohex-virtuaalivesijumppa omaan tahtiisi. Saat kaukosäätimen uinninvalvojalta terapia-altaan yleisövuorolla.",
        amenities: { classes: true } },
    ] },
  { section: "fi-keurusselan-kylpyla", name: "Keurusselän kylpylä",
    code: "249", environment: "indoor", address: "Keurusseläntie 134, 42700 Keuruu",
    website: "https://www.keurusselkaresort.fi/kylpyla/",
    entries: [
      { url: "https://www.keurusselkaresort.fi/kylpyla/",
        checkedAt: "2026-12-30T04:25:54.746Z",
        digest: "61f3081249af914a2b3b82db63838b99016af16b17a6c8a45bdce5806a3f07a5",
        note: "Vastaanotosta saa kylpyläpassin, jolla joka kuudes käynti on maksuton.",
        classGuidance: "Valitse mieleisesi virtuaalivesijumppa näytöltä ja harjoittele itsenäisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kihnion-terapia-allas", name: "Kihniön terapia-allas",
    code: "250", environment: "indoor", address: "Kivinevantie 11-13, 39820 Kihniö",
    website: "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",
    entries: [
      // Current exact municipality all indoor facilities and distinct safety files.
      // https://www.kihnio.fi/media/vapaa-aika-ja-hyvinvointi/liikunta/kihnion-kuntosalin-turvallisuusasiakirja.pdf
      // 2027-01-01T14:43:22.580Z 86905b5de425d71f0f327b4d5038ed052127af1fe4f3fdd3275fc704aad2f463
      // https://www.kihnio.fi/media/vapaa-aika-ja-hyvinvointi/liikunta/kihnion-terveyskeskuksen-uima-allastilojen-turvallisuusasiaskirja.pdf
      // 2027-01-01T14:43:22.631Z e0529047e6d826657d128e03e54a4af69fbe84b29490f7ec902fdd75670a74a7
      // https://www.kihnio.fi/fi/ajankohtaista/kuntosalikayntien-hankkiminen-omatoimisesti
      // 2027-01-01T14:36:43.136Z 6c75219164db82609216290433506689be07deb1149c61006590894b7ca73756
      {url:"https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",sectionId:"fi-kihnion-terapia-allas",
        checkedAt:"2027-01-01T14:36:31.720Z",digest:"991f171938d67a675350ca2d629523f6232a6554b2c570f00126783d08d1f284",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan sisäliikuntapaikkaluettelossa ja turvallisuusasiakirjoissa terapia-altaan yleisöuinti ja GYM51-kuntosali ovat erilliset palvelut. GYM51 toimii Kihniöntie 51:ssä. Allasvuoroon ei kuulu omaa yleisön omatoimikuntosalia; tämä ei koske terveyskeskuksen muita palveluja."}},
      // The exact health-centre pool is 10 m long and 1–1.5 m deep.
      // Width is described as approximately 5 m, not an exact measurement.
      { url: "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",
        checkedAt: "2027-01-01T02:37:55.579Z",
        digest: "991f171938d67a675350ca2d629523f6232a6554b2c570f00126783d08d1f284",
        geometry: true, sectionId: "fi-kihnion-terapia-allas",
        geometryPrior: [{ name: "Uima-allas", length: 10 }],
        pools: [{ name: "Uima-allas", measuredLength: 10, depth: [1,1.5] }] },
      { url: "https://www.kihnio.fi/fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat",
        checkedAt: "2026-12-30T04:25:54.992Z",
        digest: "991f171938d67a675350ca2d629523f6232a6554b2c570f00126783d08d1f284",
        amenityNotes: { relaxArea: "Terveyskeskuksen terapia-allas kunnan uintivuoroilla." },
        amenities: { relaxArea: true, classes: true },
        classGuidance: "Allasvuoron aikana voit seurata virtuaalivesijumppaa näytöltä itsenäisesti." },
      { url: "https://www.kihnio.fi/media/vapaa-aika-ja-hyvinvointi/liikunta/kihnion-terveyskeskuksen-uima-allastilojen-turvallisuusasiaskirja.pdf",
        checkedAt: "2026-12-30T07:29:54.082Z",
        digest: "e0529047e6d826657d128e03e54a4af69fbe84b29490f7ec902fdd75670a74a7",
        pdf: true,
        amenities: { sauna: true } },
    ] },
  { section: "fi-kiilopaan-savusauna-inari", name: "Kiilopään savusauna",
    code: "148", environment: "indoor", address: null,
    website: "https://www.kiilopaa.fi/kuurakaltio-savusauna-ja-uintipaikka",
    entries: [
      { url: "https://www.kiilopaa.fi/esteettomyys",
        checkedAt: "2026-12-30T05:00:48.391Z",
        digest: "06e8fc233bb564cd2b107e567486d1a0e58c31da10c0be50b1dd5b418ed27e8d",
        amenityNotes: {
          accessible: "Esteettömät pukuhuoneet ja WC. Savusaunassa on korkea kynnys ja erillinen penkki lattiatasossa. Lauteille ei ole esteetöntä pääsyä.",
        },
        amenities: { accessible: true } },
    ] },
  { section: "fi-kirkkonummen-uimahalli", name: "Kirkkonummen uimahalli",
    code: "257", environment: "indoor", address: "Gesterbyntie 41, 02400 Kirkkonummi",
    website: "https://kirkkonummi.fi/uimahalli/",
    entries: [
      { url: "https://kirkkonummi.fi/uimahalli/",
        checkedAt: "2026-12-30T04:22:28.902Z",
        digest: "b45598ea67d254f13ee9d5b3611e013420b1d737dd32e2decfaea31d2212b46b",
        note: "Käynti kestää enintään 1,5 tuntia peseytyminen ja pukeutuminen mukaan lukien." },
      { url: "https://kirkkonummi.fi/uimahalli/tilat-ja-kayttovuorot/",
        checkedAt: "2026-12-30T04:22:30.971Z",
        digest: "57b580a977e51c39cb3a32e08be0fbdb73029a1bd7827a9653b85af83de194a3",
        classGuidance: "Virtuaalivesijumppa on käytössä, kun rataa 1 ei ole varattu.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kitinvaparin-uimahalli", name: "KitinVaparin uimahalli",
    code: "217", environment: "indoor", address: "Liikuntatie 2, 69100 KANNUS",
    website: "https://kannus.fi/vapaa-aika/liikunta/kitinvapari/",
    entries: [
      { url: "https://kannus.fi/vapaa-aika/liikunta/kitinvapari/",
        checkedAt: "2026-12-30T04:22:53.479Z",
        digest: "75d89415eb1915ce4b006e11192b9c9e02c8c6ddc43d8cfa245324e6659898f8",
        note: "Lipunmyynti päättyy tuntia ja uintiaika puoli tuntia ennen uimahallin sulkemista." },
    ] },
  { section: "fi-kiuruveden-uimahalli", name: "Kiuruveden uimahalli",
    code: "263", environment: "indoor", address: "Kuorevirrankatu 10, 74700 KIURUVESI",
    website: "https://api.lipas.fi/v1/sports-places/505850",
    entries: [
      { url: "https://kiuruvesi.fi/palvelut/liikunta-ja-ulkoilu/liikuntapaikat-ja-luontopolut/uimahalli-ja-kuntosali/",
        checkedAt: "2026-12-30T04:25:00.654Z",
        digest: "c360e229fa3b40a422918c0f7f21408559593bda6ff16de24f296195b790b612",
        classGuidance: "Valitse itsellesi sopiva vesijumppa ison altaan reunalla olevalta näytöltä ja seuraa ohjelmaa itsenäisesti.",
        amenities: { classes: true } },
      { url: "https://vammaiskortti.fi/Vammaiskorttikohteet/kiuruveden-uimahalli/",
        checkedAt: "2026-12-31T23:41:50.436Z",
        digest: "9d376d525ef0934a0ee20648a625581dacd8d29109f60aa5f8a2f00f953436d4",
        amenityNotes: { accessible: "Kohteen Vammaiskortti-ilmoituksen (2024) mukaan esteetön pysäköinti, sisäänpääsy, kulku tilasta toiseen ja WC. Altaaseen siirtymisen järjestelyjä ei ole vahvistettu; tarkista nykyjärjestelyt uimahallilta." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-koivurannan-saunalautta-oulu", name: "Koivurannan saunalautta",
    reservationOnly: true,
    code: "564", environment: "indoor", address: null,
    website: "https://koivurannansaunalautta.fi/",
    entries: [
      { url: "https://koivurannansaunalautta.fi/en/services/cruise/",
        checkedAt: "2026-12-30T04:33:56.803Z",
        digest: "dec09bc2606ce0ab1475d1c5366f01ce5ae597fde1c56198598b0cccdc51d316",
        amenityNotes: { relaxArea: "Lautan terassilla voi vilvoitella saunomisen lomassa." },
        amenities: { relaxArea: true } },
    ] },
  { section: "fi-kokemaen-uimahalli", name: "Kokemäen uimahalli",
    code: "271", environment: "indoor", address: "Haapionkatu 13, 32800 KOKEMÄKI",
    website: "https://kokemaki.fi/vapaa-aika/uimahalli/",
    entries: [
      { url: "https://kokemaki.fi/vapaa-aika/uimahalli/",
        checkedAt: "2026-12-30T04:25:55.106Z",
        digest: "eddf5c40c67c657b751ea72f520f6ea01faa4be7084ca00678a6c0d85f264528",
        note: "Alle 7-vuotias tai uimataidoton lapsi tarvitsee mukaansa 18 vuotta täyttäneen aikuisen. Uimataidon rajana on 25 metriä.",
        correctedAddress: "Koulupolku 5, 32800 Kokemäki",
        classGuidance: "Uimahallissa voit seurata virtuaalivesijumppaa näytöltä.",
        amenities: { classes: true } },
      // Historic exact post-2005 technical owner record explicitly Kahvila Ei https://www.uimahalliportaali.fi/SwimmingHalls/Details/47 SHA 7843f6b91cb05d099ecdc8ae5439a4853a3dabd8bab961223cf4f2cc50fa73bf.
      // Current exact municipal full public service roster and current city commissioned actual 2023 on-site building inventory p23-24 https://kokemaki.fi/wp-content/uploads/2025/07/Rakennettu-kulttuuriymparisto-1.pdf SHA ae59ad324b5c2e9640902eb2018b951188ebcb021776b8f3561912124300e308.
      // Current independent explicit own hall no cafe https://retkikohteet.fi/kohde/kokemaen-liikuntapaikat/ SHA b46745c9cd0a1f099a46e01d89f03bf9b0f54d7225b956bbf8731952b10bca0d; independent named manager actual 2005 completed extension
      // https://alueviesti.fi/2021/05/11/kokemaellakin-on-se-mika-sastamalasta-puuttuu-uimahalli-se-on-tarkea-hyvinvointipalvelu/ SHA 2d53ff380b6910e27a32c8ab1fc19b36426762fe97be1a872550fc7b9a14a996. No gym or nearby/vending inference.
      {"url":"https://kokemaki.fi/vapaa-aika/uimahalli/","sectionId":"fi-kokemaen-uimahalli","checkedAt":"2027-01-01T21:35:57.170Z","digest":"eddf5c40c67c657b751ea72f520f6ea01faa4be7084ca00678a6c0d85f264528","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Kokemäen nykyisessä uimahallissa (Koulupolku 5) ei ole omaa varsinaista kahvilaa. Keskustan kahvilat ja muut palvelut ovat erillisiä kohteita; mahdollisista myyntiautomaateista ei ole vahvistettua tietoa."}},
      // Exact current three-basin city inventory; active LIPAS https://api.lipas.fi/v2/sports-sites/505853 SHA 9b3e81c2dbe605c6aa762c3d58940d93f208f56bc6df68c24bf964df5e90c474 (active update 2024-09-11) corroborates complete 250 m² and scope; current city 13°C supersedes registry nominal 7°C.
      {"url":"https://kokemaki.fi/vapaa-aika/uimahalli/","sectionId":"fi-kokemaen-uimahalli","checkedAt":"2027-01-01T21:35:57.170Z","digest":"eddf5c40c67c657b751ea72f520f6ea01faa4be7084ca00678a6c0d85f264528","namedPhysicalInventory":true,"scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false},"amenityNotes":{"hotTub":"Kokemäen nykyisessä uimahallissa on kolme allasta: iso allas, lastenallas ja 13 °C kylmävesiallas. Neljä vesihierontasuihkua ovat käytettävissä; erillistä lämmintä poreallasta ei ole. Kylmävesialtaan mitat perustuvat LIPASin nykyiseen allasinventaarioon (505853), lämpötila kaupungin ilmoitukseen."}},
    ] },
  { section: "fi-koli-relax-spa", name: "Koli Relax Spa",
    code: "422", environment: "indoor", address: "Ylä-Kolintie 39, 83960 Lieksa",
    website: "https://kolirelaxspa.fi/aukiolo-ja-hinnat",
    entries: [
      { url: "https://kolirelaxspa.fi/aukiolo-ja-hinnat",
        checkedAt: "2026-12-30T04:25:55.292Z",
        digest: "0f2590252d137c13d470564f09f01a77fd7c2ff16aa67c8a79be0124d2cbd4f3",
        note: "Kylpyläkäynti kestää kaksi tuntia. Alle 15-vuotiaat tarvitsevat aikuisen seurakseen. Kello 18 alkaen ikäraja on 18 vuotta." },
      // Hotel operator's exact Koli Relax Spa inventory, not nearby Koli
      // Kylä hotel. Foot baths and showers aren't swimming pool rows.
      { url: "https://www.sokoshotels.fi/fi/hotellit/lieksa/break-sokos-hotel-koli/kylpyla",
        checkedAt: "2027-01-01T03:38:36.265Z",
        digest: "d8c5fd4d2cc1b236d17b2977510b0b697bb53eb4ba0707b1962abade567da691",
        sectionId: "fi-koli-relax-spa", inventory: [],
        pools: [
          { name: "Valo-ääniallas", kind: "leisure", add: true, temperature: [34, 34] },
          { name: "Poreallas", kind: "leisure", add: true, temperature: [34, 34] },
          { name: "Kylmäallas", kind: "leisure", add: true, temperature: [7, 7] },
          { name: "Ulkopaljut", kind: "leisure", add: true, temperature: [34, 34] },
        ] },
      // Exact current eight pool/three sauna visitor spa rooms; independent completed actual sauna/relax-room material supplier and current tourism exact first floor,
      // same owner chain distinguishes actual separate Koli Kylä lodging gym and distance.
      // https://news.cision.com/fi/tulikivi-oyj/r/tulikivi-rakensi-koli-relax-spa--hemmottelu--ja-maisemakylpylaan-suomen-ensimmaiset-vuolukivilauteet%2Cc9398021 SHA
      // dfafe2d4bcfe4536c67de1bc550551c2808b5e293f1a45ce51de82ec3a16afe1;
      // https://pko.fi/artikkeli/kolille-uusi-hotelli-jonka-suunnittelun-lahtokohtana-on-kestava-matkailu SHA
      // 75a740a26269e81b35e182070bcc040708fcdbab25409bad549b4b04ba6c2dae; https://www.koli.fi/palvelu/koli-relax-spa/ SHA
      // c93b3521dce13147ef585c0298b9545062096397e9cb3740e1f9bfe1e83f1187; https://www.sokoshotels.fi/hotellit/lieksa/break-sokos-hotel-koli-kyla/kuntohuone SHA
      // 035c1fe5d1da29399ac4d41def8dcc55a7a755a5274237f3fa58a0d09286d38f; https://www.sokoshotels.fi/hotellit/lieksa/break-sokos-hotel-koli-kyla/koli-relax-spa SHA
      // 518d3c77524e6602958d3fe5b06455318c0f64055cf07b2508103665b27158f4
      {"url":"https://kolirelaxspa.fi/palvelut","sectionId":"fi-koli-relax-spa","checkedAt":"2027-01-01T18:05:00.000Z","digest":"55dae868cf4eca4c16102adced5b948203e3a2da3345d8a62cb5fb78e0f7d222","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Koli Relax Span omassa Ukko-Kolin kylpyläosastossa ei ole erillistä itsenäiseen harjoitteluun tarkoitettua kuntosalia. Ketjun varusteltu kuntohuone sijaitsee erillisessä Break Sokos Hotel Koli Kylässä noin kolmen kilometrin päässä ja on molempien hotellien majoittujien käytössä. Kuntohuone ei ole kylpyläosaston kuntosali; ei väitettä muusta käyttöoikeudesta tai hinnasta."}},
    ] },
  { section: "fi-kolpan-talviuintipaikka", name: "Kolpan talviuintipaikka",
    code: "171", environment: "outdoor", address: "Tuohilahdentie 132, 79600 Joroinen",
    website: "https://www.joroinen.fi/en/leisure-and-culture/sports-facilities/outdoor-sports-facilities/",
    entries: [
      { url: "https://www.joroinen.fi/en/leisure-and-culture/sports-facilities/outdoor-sports-facilities/",
        checkedAt: "2026-12-30T04:26:03.536Z",
        digest: "5f5391196ea4663e5b1fd256ac61fff2bbe6cf3c35981174efbe1ac23e40b59e",
        amenities: { cafe: true } },
    ] },
  { section: "fi-kontiolahden-avantouimarit", name: "Kontiolahden Avantouimarit",
    code: "276", environment: "indoor", address: "Järvenlaskuntie 3, 80780 Kontioniemi",
    website: "https://visitkontiolahti.fi/kontiolahden-avantouimarit/",
    entries: [
      { url: "https://kontiolahdenavantouimarit.blogspot.com/p/yhteystiedot.html",
        checkedAt: "2026-12-30T04:33:56.894Z",
        digest: "ee2f01b6278cee0b94987b5141b7155695fec8439e46dceda28c2e92ce0c9875",
        amenityNotes: { relaxArea: "Sauna-alueella on takkatupa. Tarkista käyttöehdot yhdistykseltä." },
        amenities: { relaxArea: true } },
    ] },
  { section: "fi-kontulan-uimahalli", name: "Kontulan uimahalli",
    code: "091", environment: "indoor", address: "Ostostie 4, 00940 Helsinki",
    website: "https://www.urheiluhallit.fi/hallit/kontula/",
    entries: [
      { url: "https://www.urheiluhallit.fi/hallit/kontula/",
        checkedAt: "2026-12-30T04:21:24.635Z",
        digest: "f151ecd2b5b52519e5ca95fc39c3d35484a981a633778bec014b28f5629fdc47",
        classGuidance: "Omatoiminen virtuaalivesivoimistelu on tauolla koululaisuintien aikana.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kotkan-uimala-katariina", name: "Kotkan uimala Katariina",
    code: "285", environment: "indoor", address: "Puistotie 9-11, 48100 KOTKA",
    website: "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/",
    entries: [
      { url: "https://www.suomi.fi/palvelut/uimahallit-kotkan-kaupunki/c3634704-cb85-49d0-8d45-ead813cbf29e",
        checkedAt: "2026-12-30T04:21:41.646Z",
        digest: "62d46ca523aa53118f30d728ae2cbc4207e7d72fed8571130b5dd0d22c28dd7d",
        note: "Alle 8-vuotias tai uimataidoton lapsi tarvitsee mukaansa täysi-ikäisen valvojan." },
      { url: "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/",
        checkedAt: "2026-12-30T04:51:24.081Z",
        digest: "23c18a7b1f4fd09ecf27b93637870e04de9167d983a86630036ad3569ab6710b",
        priorAdmission: {
          url: "https://www.suomi.fi/palvelut/uimahallit-kotkan-kaupunki/c3634704-cb85-49d0-8d45-ead813cbf29e",
          checkedAt: "2026-12-12T06:40:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Uimahallin käytöstä peritään sisäänpääsymaksu; kertalipun hintaa ei ole vielä vahvistettu kaupungin 1.9.2026 alkaen voimassa olevasta maksutaulukosta.", "Alle 8-vuotiaat lapset aikuisen kanssa ja sotaveteraanit maksutta.", "Uintiaika pukeutumisaikoineen 1,5 tuntia; kesäaikana ei aikarajoitusta."],
        },
        retainTerms: ["Alle 8-vuotiaat lapset aikuisen kanssa ja sotaveteraanit maksutta.", "Uintiaika pukeutumisaikoineen 1,5 tuntia; kesäaikana ei aikarajoitusta."],
        admission: {
          title: "Uimala Katariinan kertamaksut",
          prices: ["Aikuinen 5,50 €", "Eläkeläinen, koululainen, opiskelija, varusmies, työtön tai rauhanturvaajaveteraani 2,80 €"],
          terms: ["Kertamaksu sisältää kuntosalin."],
        },
        // The same exact city article was rechecked 2027-01-01T08:12:42.418Z.
        // Restore the advance notice that can be lost when rebuilding from
        // live collection. No exact closure day or outdoor closure is stated.
        plannedNotice: { from: "2027-01-01", ongoing: true,
          text: "Katariinan sisäuimahalli on suunniteltu suljettavaksi syyskuussa 2027 purkutöiden alkaessa. Tarkempi aikataulu vahvistuu lähempänä ajankohtaa. Huomioi suunnitelma vuosikorttia hankkiessasi." },
        classGuidance: "Terapia-altaassa voi tehdä virtuaalivesijumppaa, kun allasta ei ole varattu.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kristiinankaupungin-uimahalli", name: "Kristiinankaupungin uimahalli",
    code: "287", environment: "indoor", address: "Köydenpunojankatu 16, 64100 Kristiinankaupunki",
    website: "https://api.lipas.fi/v1/sports-places/505860",
    entries: [
      // Gym operator explicitly identifies its premises as adjoining the
      // pool, at the same address confirmed on the municipality's pool page.
      { url: "https://www.positivegym.fi/fi/ota-yhteytta",
        checkedAt: "2027-01-01T03:36:32.372Z",
        digest: "e80a8bb179573641ca4b396b82944113025ebfd48585c02a25d2e56b09b597dd",
        amenities: { gym: true },
        amenityNotes: { gym: "Uimahallin yhteydessä toimii erillisen yrittäjän Positive Gym -kuntosali, osoite Köydenpunojankatu 16. Kuntosalilla omat maksut ja aukioloajat." } },
      { url: "https://www.kristinestad.fi/fritid/idrott-och-motion/simhallen/",
        checkedAt: "2026-12-30T04:25:07.390Z",
        digest: "a3e9300e451183d4b8b75d84ce4d2cf0c3d52c3345992d123f0ca1d1f6de60f3",
        classGuidance: "Tarjolla on ohjattua vesijumppaa sekä Hydrohex-virtuaalivesijumppaa.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kruunupuiston-kylpyla", name: "Kruunupuiston kylpylä",
    code: "740", environment: "indoor", address: "Vaahersalontie 44, 58450 PUNKAHARJU",
    website: "https://www.kruunupuisto.fi/kruunupuisto-spa/",
    entries: [
      // Completed 2023 reconstruction, on-site interview with owner CEO and
      // hotel director: main basin measured 10.5 x 10.7 m. The current
      // owner names the same multipurpose/aqua-exercise basin at 30 C.
      // Owner page checked 2027-01-01T12:52:08.487Z, digest
      // 1d21f088b5c4e978cff610f99f03079e1f3a433b1799529911137085e73735a3.
      // Use the longer physical side as length, not a lane/swim length.
      // This is a partial geometry review, not a complete pool census.
      { url:"https://savonmaa.fi/articles/article/kruunupuiston-suururakka-on-valmis",
        sectionId:"fi-kruunupuiston-kylpyla",checkedAt:"2027-01-01T12:52:08.270Z",
        digest:"33a89df197ee8d8c2c65d597efce689a045e94f5e3c32920df5cc6ec2b34e3ca",
        geometryPriorSource:{url:"https://www.kruunupuisto.fi/kruunupuisto-spa/",checkedAt:"2026-12-12T09:45:00.000Z"},
        geometryPrior:[{name:"Monitoimiallas"},{name:"Kylmäallas"},{name:"Lasten kahluuallas"}],
        pools:[{name:"Monitoimiallas",measuredLength:10.7,width:10.5},{name:"Kylmäallas"},{name:"Lasten kahluuallas"}] },
      // Current owner explicitly describes a distinct 30 C Poreallas in
      // addition to the three recorded basins (no geometry published).
      { url:"https://www.kruunupuisto.fi/kruunupuisto-spa/",sectionId:"fi-kruunupuiston-kylpyla",
        checkedAt:"2027-01-01T12:52:08.487Z",digest:"1d21f088b5c4e978cff610f99f03079e1f3a433b1799529911137085e73735a3",
        inventory:["Monitoimiallas","Kylmäallas","Lasten kahluuallas"],
        pools:[{name:"Poreallas",kind:"leisure",add:true,temperature:[30,30]}] },
      { url: "https://www.kruunupuisto.fi/kruunupuisto-spa/",
        checkedAt: "2026-12-30T07:49:07.924Z",
        panel: { button: "Esteettömyys" },
        digest: "1498fb382395827b7c09e38086e80a1e077fe904006a0226a970623da6ea4932",
        note: "Lapsille on oma kahluuallas, jonka veden lämpötila on 30 °C.",
        priorAdmission: {
          url: "https://www.kruunupuisto.fi/kruunupuisto-spa/",
          checkedAt: "2026-12-12T09:40:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Kylpylän päiväkävijähintaa ei ole julkaistu operaattorin kylpyläsivulla — tiedustele myyntipalvelusta (044 763 9130)."],
        },
        admission: {
          title: "Kylpylän pääsyliput",
          prices: ["Aikuinen 19 €", "Eläkeläinen tai opiskelija 15 €", "Lapsi 4–12 v. 10 €", "Perhe (2 aikuista ja kaksi 4–12-vuotiasta) 50 €"],
          terms: ["Alle 4-vuotias pääsee maksutta aikuisen seurassa."],
        },
        amenityNotes: { accessible: "Puku- ja suihkutilat sekä niiden yhteydessä olevat saunat ovat esteettömiä. Altaaseen pääsyssä voidaan avustaa henkilönostimella." },
        amenities: { accessible: true, classes: true },
        classGuidance: "Voit käynnistää virtuaalivesijumpan itse ja seurata ohjelmaa omaan tahtiisi." },
    ] },
  { section: "fi-kuhmon-uimahalli", name: "Kuhmon uimahalli",
    code: "290", environment: "indoor", address: "Kuntokatu 1, 88900 KUHMO",
    website: "https://api.lipas.fi/v1/sports-places/505862",
    entries: [
      // Current exact owner explicitly counts two pools: 25m swimming and 10x5m teaching.
      // LIPAS505862 (2024-09-11) still lists exactly two and 300m² = 250+50.
      // No separate warm whirlpool; this does not assert absence of integral massage jets.
      {url:"https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/",
        sectionId:"fi-kuhmon-uimahalli", checkedAt:"2027-01-01T15:33:31.107Z",
        digest:"a30863c61df04d7b1a1eb9c51ab6d07c7f1d2acd32bc19999bb0f8c36c7f53e0",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Kuhmon kaupungin nykyisen allasluettelon (tarkistettu 1.1.2027) sekä LIPASin 11.9.2024 allastietojen perusteella uimahallissa on kaksi allasta: 25 m:n uima-allas ja 10 × 5 m:n pieni allas. Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/",
        checkedAt: "2026-12-30T04:25:04.362Z",
        digest: "ebd03fa556e317528266aebf33734d8bd9e548808359cf8e22e7768b3a791a21",
        classGuidance: "Isossa altaassa voit harjoitella omatoimisesti näytöltä seurattavien vesijumppaohjelmien avulla.",
        amenities: { classes: true } },
      // The city locates this separate public gym in the red building beside
      // the tennis courts; it is not the pool's admission or a confirmed
      // gym inside the swimming hall. City's separate gym products:
      // https://kuhmo.cpu.fi/tuote-osasto/liikuntapalvelut/kuntosalit/
      { url: "https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/urheilukeskus/",
        checkedAt: "2027-01-01T09:12:18.578Z",
        digest: "28ddcc55e3c7597d581afa110bb437b11b4118a39fe448d245f07d4739cdf3e5",
        sectionId: "fi-kuhmon-uimahalli",
        scopedNote: "Urheilukeskuksen erillinen kuntosali sijaitsee Martinpolku 4:ssä, punaisessa rakennuksessa tenniskenttien vieressä. Kuntosali on maksuton; tarkista kulku ja tarvittava avain erikseen kaupungin ohjeesta. Uimahallin osoite on Kuntokatu 1." },
    ] },
  { section: "fi-kumpeli-spa", name: "Kumpeli Spa",
    code: "111", environment: "indoor", address: "Muonamiehenkatu 3, 18100 Heinola",
    website: "https://hulluporospa.fi/en-1/spa-1/",
    entries: [
      { url: "https://hulluporospa.fi/fi/spa/kuntosali",
        checkedAt: "2026-12-30T04:23:43.613Z",
        digest: "ccf72de40d22d0067799cad1081fd65509f25e179e8630483e7c54308e5b7b40",
        note: "Kylpylän yhteydessä olevaa kuntosalia saa käyttää kylpyläkäynnillä ilman lisämaksua." },
    ] },
  { section: "fi-kunnonlahde-uimahalli", name: "Kunnonlähde uimahalli",
    code: "214", environment: "indoor", address: "Kelankaari 4, 38700 Kankaanpää",
    website: "https://www.kunnonlahde.fi/liikunta-ja-hyvinvointi/",
    entries: [
      { url: "https://www.kunnonlahde.fi/liikunta-ja-hyvinvointi/",
        checkedAt: "2026-12-30T04:25:04.892Z",
        digest: "f80d55eeb7203420bcdd96a7a6c45dcf2a48fa875bb3e83bb38ad03e05081a05",
        note: "Terapia-altaan voi vuokrata enintään 15 hengen ryhmälle.",
        classGuidance: "Ison altaan reunalla olevalta näytöltä voit valita mieleisesi virtuaalivesijumpan.",
        amenities: { classes: true } },
      { url: "https://www.kunnonlahde.fi/esteettomyys/",
        checkedAt: "2026-12-31T23:38:35.307Z",
        digest: "83701986dc557868a4269467bb211ad88cd07cbc748ea621e0239af704bdd64c",
        amenityNotes: { accessible: "Sauna- ja allasosastolle on esteetön kulku apuvälineillä. Puku- ja pesutiloissa on suihku- ja pyörätuoleja; saunassa on tilaa suihkutuolille ja lauteilla käsijohteet. Uima-altaaseen pääsee portaiden, luiskan tai tarvittaessa hissin avulla. Vammaiskortin A-merkinnällä avustaja pääsee maksutta mukaan." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-kuntolaakson-uimahalli", name: "Kuntolaakson uimahalli",
    code: "297", environment: "indoor", address: "Hannes Kolehmaisen katu 4, 70110 Kuopio",
    website: "https://www.kuopio.fi/kohteet/kuntolaakson-uimahalli/",
    entries: [
      { url: "https://www.kuopio.fi/kohteet/kuntolaakson-uimahalli/",
        checkedAt: "2026-12-30T04:25:05.602Z",
        digest: "e0be7a985eafcf2066a1f8788d9b1222e23a4021d7eecd9c0af59f715145fbef",
        note: "Alle 10-vuotias tarvitsee halliin mukaansa yli 15-vuotiaan vastuuhenkilön." },
    ] },
  { section: "fi-kakola-spa", name: "Kakola Spa",
    code: "853", environment: "indoor", address: "Graniittilinnankatu 2 F, 20100 Turku",
    website: "https://kakolaspa.fi/info/",
    entries: [
      // 30 Dec operator's service notice concerns the named traditional
      // sauna alone, not the entire spa or its other sauna facilities.
      { url: "https://kakolaspa.fi/perinteinen-sauna-poissa-kaytosta-7-1/",
        checkedAt: "2027-01-01T09:36:55.149Z",
        digest: "e23e55412226144bddf37325da925d12f8565809e0ecdae5f1c2d35f084ecaaa",
        plannedNotice: { from: "2027-01-07", to: "2027-01-07",
          text: "Kakolan perinteinen sauna on huollon vuoksi poissa käytöstä koko torstain 7.1.2027. Operaattorin mukaan se on jälleen normaalisti käytettävissä perjantaina 8.1. Tämä tiedote koskee vain kyseistä saunaa." } },
      // Exact current operator four named ordinary basins (native review receipt in fi-spa-physical121.mjs); completed water-system project https://talotekniikka-lehti.fi/kakolan-kylpyla-on-lahes-energiaomavarainen/ SHA256 9ca71763b5072703c7c0e2235685a9727e01e278dcaff3ca5d57428591ef7918 verified 2027-01-01T20:35:18.941Z. Current owner group CEO article https://kakola.fi/kakola-spa/ SHA256 6e40ef232d9f36ca8d6a0bedf9a7bd7078cc28e65d01680a5388bc3d3994c3c1 checked 2027-01-02T00:42:20Z confirms four. Firsthand Dec21 2024 exact four and explicitly missing separate whirlpool https://sielunruokaa.com/2024/12/21/hotel-spa-kakola-ja-ravintola-kakolanruusu/ SHA256 c98c3f51463deec561e5feb52e5b3de7f8479e57ee708e634911221e18630208 checked 2027-01-02T00:42:22Z. No inference about jets or temperature.
      {"url":"https://kakolaspa.fi/spa/","sectionId":"fi-kakola-spa","checkedAt":"2027-01-01T20:35:17.404Z","digest":"051e28ed5d26e77acc8d171dff34bf58479cdadce5a4913b5f8df9dc55eb8bdf","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false},"amenityNotes":{"hotTub":"Kakola Span dokumentoitu allasalue sisältää pääaltaan, suola-altaan, kylmävesialtaan ja lämminvesialtaan. Erillistä lämmintä poreallasta ei ole. Tieto ei ota kantaa yksittäisiin mahdollisiin hieronta- tai suihkutoimintoihin eikä altaiden lämpötiloihin."}},
    ] },
  { section: "fi-aisti-sauna-spa", name: "AISTI Sauna & Spa",
    code: "016", environment: "mixed", address: "Lehmonkärjentie 180, 17320 Asikkala",
    reservationOnly: true,
    website: "https://lehmonkarkiresort.fi/aisti-sauna-spa/",
    entries: [
      // Current owner explicitly identifies its one heated infinity pool
      // separately from the outdoor hot tubs (not a complete pool count).
      // The completed manufacturer project independently measures it. The
      // supplier gives basin height, not current water depth; leave depth unset.
      // Operator checked 2027-01-01T09:26:39.767Z, ff833786e9f07ae0d9151a3833420c66e211db9f152dcd15ea678fb7941cc0b0.
      { url: "https://hmpools.fi/referenssi/lehmonkarki-resort/",
        checkedAt: "2027-01-01T09:26:39.767Z",
        digest: "6a6ec21b0d5a6be55dcd2ad6d9f511116697e3c5efe693d8879cc81fc0dcce4d",
        sectionId: "fi-aisti-sauna-spa", geometry: true,
        geometryPrior: [{ name: "Lämmitetty ulkoallas", kind: "leisure" }],
        geometryPriorSource: { url: "https://lehmonkarkiresort.fi/aisti-sauna-spa/", checkedAt: "2026-12-12T09:35:00.000Z" },
        pools: [{ name: "Lämmitetty ulkoallas", kind: "leisure", measuredLength: 8, width: 4 }] },
    ] },
  { section: "fi-kuopion-saana", name: "Kuopion Saana",
    code: "297", environment: "mixed", address: "Siikaranta 12, 70620 Kuopio",
    website: "https://www.kuopionsaana.fi/sauna-kylpyla/",
    entries: [
      { url: "https://www.kuopionsaana.fi/sauna-kylpyla/",
        checkedAt: "2026-12-30T04:25:57.021Z",
        digest: "a0eaa8275a2b29d8aeeb5f8e752a03697ae8035315616bc043da62224c8922e7",
        inventory: [],
        sectionId: "fi-kuopion-saana",
        pools: [
          { name: "Kylmävesiallas", kind: "leisure", add: true, temperature: [4, 8] },
        ] },
      // Completed manufacturer project plus the current owner names this
      // warm pool distinctly from its cold and infinity basins. The latter
      // has conflicting published lengths, so leave it unmeasured. This is
      // a partial inventory, never a count of all pools.
      { url: "https://hmpools.fi/referenssi/kuopion-saana/",
        checkedAt: "2027-01-01T09:24:37.509Z",
        digest: "ecea3ae79c3ecccdaf0853848b58b63f401af07488a57cfebef8cc27ad2a5331",
        geometry: true, inventory: [], sectionId: "fi-kuopion-saana",
        preservedTemperature: {
          basin: { name: "Kylmävesiallas", kind: "leisure", temperature: [4, 8] },
          source: { url: "https://www.kuopionsaana.fi/sauna-kylpyla/", checkedAt: "2026-12-30T04:25:57.021Z" },
          checkedAt: "2026-12-30T04:25:57.021Z",
        },
        pools: [{ name: "Lämminvesiallas", kind: "leisure", add: true, measuredLength: 4, width: 2.5 }] },
      // Completed manufacturer exact 1000m2 spa plus restaurant and outdoor terraces, current owner same exact spa physical offering plus new cold plunge. Current
      // Bellanranta district separately provides gym Huippu Center https://www.bellanranta.com/info-ja-saapuminen digest
      // 11a41b04e9b0e333ed9ac036a7d1e2093aa88f7f4a04f48340af7e7a28db7acb. No wider resort or membership/access inference. Existing hotTub positive and actual physical
      // pools preserved. Native current operator https://www.kuopionsaana.fi/sauna-kylpyla/ digest a0eaa8275a2b29d8aeeb5f8e752a03697ae8035315616bc043da62224c8922e7.
      {"url":"https://honka.com/en/b2b-architects/gallery-b2b-projects/saana-of-kuopio/","sectionId":"fi-kuopion-saana","checkedAt":"2027-01-01T16:12:16.000Z","digest":"c2c11ff91f7d5a71ab423d695eb62b21d775154c57aa172912d430977e7181c2","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Saanan tässä sauna- ja allaspalvelussa ei ole tavalliseen kylpyläkäyntiin kuuluvaa sisäkuntosalia; Bellanrannan Huippu Centerin kuntosali on erillinen liikuntapalvelu."}},
    ] },
  { section: "fi-kulttuurisauna-helsinki", name: "Kulttuurisauna",
    code: "091", environment: "indoor", address: "Hakaniemenranta 17, 00530 Helsinki",
    website: "https://kulttuurisauna.fi/",
    entries: [
      { url: "https://www.myhelsinki.fi/visit/eat-and-drink/quirky-cafes-in-helsinki-that-the-locals-love/",
        checkedAt: "2027-01-01T00:02:10.532Z",
        digest: "a7cef5ad37ca607088e7f58d5995d04299e81547aee87d4dfb5d666e3037c09c",
        amenityNotes: { cafe: "Kulttuurisaunan rakennuksessa toimii Maja Coffee Roasteryn erillinen kahvikioski. Tarkista kahvikioskin omat aukioloajat." },
        amenities: { cafe: true } },
      { url: "https://www.sweatandtears.fi/en/sweat-and-tears-november-2026/",
        checkedAt: "2027-01-01T00:38:57.507Z",
        digest: "4ed10eea2fa67f2bb387f1536313f9f6f893f72a9ab4dd1a86410ada02672bc1",
        amenities: { accessible: false },
        amenityNotes: { accessible: "Tapahtumajärjestäjien marraskuun 2026 tilakuvauksen mukaan aulaan pääsee pyörätuolilla, mutta lauteille on kuusi porrasta ja uimapaikalle portaita. Ei virallista esteettömyyskartoitusta; tarkista avustetun käynnin mahdollisuudet saunalta." } },
      // Current owner same 2013 property and courtyard/sea/salon https://kulttuurisauna.fi/ 2027-01-01T15:54:38.217Z
      // f1c9d71a5db983b4e0e8c66e1db18a2cb924ba17da87472ec07072d12b8e8ed0, municipal current exact design sauna https://tpr.hel.fi/TPRalusta/notification/info/2312/
      // 2027-01-01T15:55:29.229Z a54854230206372700c4c95619a3a1fd961ef8df94b3f50b8df0a93f7faca249. 2023 municipal permit concerns existing foundations only
      // https://www.hel.fi/static/rakvv/VIPA/RAP/2023/14-RAPPTK.pdf#page=2; no future room inference. Public 2025 firsthand room survey corroborates sole visitor
      // arrangement; native PDF403, not used as recurring source.
      {"url":"https://openhousehelsinki.fi/portfolio/kulttuurisauna/","sectionId":"fi-kulttuurisauna-helsinki","checkedAt":"2027-01-01T15:55:26.802Z","digest":"372db9a843a1d5d8b4e352b0c32a59cf83cb66564f77d8a52769f187f4a8a1d6","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kulttuurisaunan valmistuneen yksikerroksisen rakennuksen tilakuvauksen ja nykyisen ylläpitäjän mukaan siellä on kaksi löylyhuonetta, saunojien pesu- ja pukutilat, salonki sekä vilvoittelupiha merelle. Yleisellä saunalla ei ole itsenäistä sisäkuntosalia. Muut lähellä olevat liikuntapaikat ovat erillisiä.","hotTub":"Kulttuurisaunan valmistuneen rakennuksen ja nykyisen saunapalvelun kuvauksissa on kaksi löylyhuonetta ja vilvoittelupiha, josta pääsee uimaan mereen. Yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta."}},
    ] },
  { section: "fi-kuortaneen-uintikeskus-oy", name: "Kuortaneen Uintikeskus Oy",
    code: "300", environment: "indoor", address: "Opistotie 37, 63100 Kuortane",
    website: "https://www.kuortane.com/uintikeskus.html",
    entries: [
      // Exact current operator confirms the main pool is uniformly 2m
      // deep and names five other distinct basins. The completed supplier
      // installation (Aug 2026) describes five filtration groups, with
      // teaching and wading sharing one. Active LIPAS620322 independently
      // confirms six physical basins at Opistotie37, total1379.2m².
      // https://pool4youpro.fi/kuortaneen-uintikeskus/
      // 2027-01-01T14:52:20.169Z c08fbcdb971eae2ec094dd77512af89c521ef5cee1c532ff5f461648ec76b45a
      // https://api.lipas.fi/v2/sports-sites/620322 2027-01-01T14:52:19.984Z
      {url:"https://www.kuortane.com/uintikeskus.html",sectionId:"fi-kuortaneen-uintikeskus-oy",
        checkedAt:"2027-01-01T14:52:20.140Z",digest:"7ff24c7a6fb66923dc713d313ce072095ca43dad30d7ffce54c864a1718c7239",namedPhysicalInventory:true},
      { url: "https://www.kuortane.com/uintikeskus.html",
        checkedAt: "2026-12-30T04:25:55.677Z",
        digest: "7ff24c7a6fb66923dc713d313ce072095ca43dad30d7ffce54c864a1718c7239",
        note: "Altaasta on poistuttava 15 minuuttia ennen yleisövuoron tai ryhmävarauksen päättymistä.",
        classGuidance: "Monitoimialtaan Hydrohex-virtuaalivesijumppaan voit osallistua ohjatusti tai harjoitella itsenäisesti.",
        amenities: { classes: true } },
      { url: "https://pool4youpro.fi/kuortaneen-uintikeskus/",
        checkedAt: "2027-01-01T00:35:36.407Z",
        digest: "c08fbcdb971eae2ec094dd77512af89c521ef5cee1c532ff5f461648ec76b45a",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Uuden uintikeskuksen allasvarusteiden toimittaja vahvistaa toimitukseen sisältyneen Splash-allasnostimen (7.8.2026). Tarkista nostimen sijainti, käyttö yleisövuorolla ja pukutilojen esteettömyys uintikeskuksesta." } },
      // Municipality's exact NokiPosti issue 1/2026, 18 February, pp.8–9,
      // explicitly restricts the swim centre gym to the training centre
      // (competitive swimmers). The current operator lists the public
      // gym in separate Kuortanehalli, not the public aquatic offering.
      // https://kuortane.fi/wp-content/uploads/2026/08/Nokiposti_1_2026.pdf#page=8
      // Reviewed 2027-01-01T08:19:24.649Z: a05298f37e37605391899926ad457a87611daef60f3868da4b8e8cd262affcf0
      // Exact pool public visitor page 2027-01-01T08:18:08.153Z:
      // 7ff24c7a6fb66923dc713d313ce072095ca43dad30d7ffce54c864a1718c7239
      {url:"https://www.kuortane.com/liikuntatilat.html",
        checkedAt:"2027-01-01T08:19:24.649Z",digestCheckedAt:"2027-01-01T08:18:08.052Z",
        digest:"0490dbb5b38858ebe0ebe879699e916bb536d9319c724a125f275635e64047f9",
        amenities:{gym:false},
        amenityNotes:{gym:"Uintikeskuksen kuntosali on olemassa, mutta Kuortaneen kunnan 18.2.2026 tiedotteen mukaan se on rajattu valmennuskeskuksen käyttöön eikä yleisöuinnin asiakkaiden käytössä. Urheiluopiston 1.1.2027 tarkistetuissa käyntitiedoissa yleinen kuntosali on erillisessä Kuortanehallissa."}},
    ] },
  { section: "fi-kylpyla-sanifani", name: "Kylpylä SaniFani",
    code: "208", environment: "indoor", address: "Jukupolku 3, 85100 Kalajoki",
    website: "https://sanifani.fi/aukioloajat-ja-hinnasto/",
    entries: [
      { url: "https://sanifani.fi/",
        checkedAt: "2026-12-30T04:23:46.444Z",
        digest: "0305cd781d3f0cb37921aa266fd0289d7479c4848ab0d88765a943806062ca4a",
        note: "Allashissillä pääsee sekä kylpylän että uimahallin altaaseen. Suihkupyörätuolin tai suihkutuolin saa lainaksi." },
    ] },
  { section: "fi-kylpyla-scandic-laajavuori", name: "Kylpylä Scandic Laajavuori",
    code: "179", environment: "indoor", address: "Laajavuorentie 30, 40740 Jyväskylä",
    website: "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
    entries: [
      // Independent English and German operator editions corroborate the
      // Finnish pool depths. Keep the existing five named basins and their
      // temperature evidence; no length or exact total count is stated.
      { url: "https://www.scandichotels.com/en/hotels/scandic-laajavuori/spa",
        checkedAt: "2027-01-01T02:23:30.239Z",
        digest: "ba11ff1bc0bbb73945caa1243ccc47d52ec92d26704a64a214067d1de36b7df1",
        geometry: true, sectionId: "fi-kylpyla-scandic-laajavuori",
        geometryPriorSource: { url: "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla", checkedAt: "2026-12-12T09:45:00.000Z" },
        geometryPrior: [{ name: "Panorama-allas" }, { name: "Lasten allas" }, { name: "Lämmin vesilaguuni" }, { name: "Kylmäallas" }, { name: "Kuntouintiallas", kind: "lap" }],
        pools: [
          { name: "Panorama-allas", depth: [1.4,1.4] },
          { name: "Lasten allas", depth: [0.32,0.32] },
          { name: "Lämmin vesilaguuni", depth: [0.8,1.3] },
          { name: "Kylmäallas", depth: [1.3,1.3] },
          { name: "Kuntouintiallas", kind: "lap", depth: [1.5,1.5] },
        ] },

      // Current exact Finnish and English operator editions explicitly
      // include the separately named 34°C whirlpool omitted from the
      // five recorded depth entries. Active LIPAS508116 event2022-12-02
      // independently lists six typed basins with identical nominal
      // temperatures, including whirlpool-bath34. Retain the five prior
      // depths/temperatures and leave the whirlpool dimensions unknown.
      {url:"https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",sectionId:"fi-kylpyla-scandic-laajavuori",
        checkedAt:"2027-01-01T13:40:33.677Z",digest:"a7d6ef3c03c67b9b40b931bd8c8472edbc8a8f383d79325c2720a5f4a19df57c",basinInventoryOnly:true},

      { url: "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
        checkedAt: "2026-12-30T07:03:42.714Z",
        digest: "a7d6ef3c03c67b9b40b931bd8c8472edbc8a8f383d79325c2720a5f4a19df57c",
        note: "Seitsemän vuotta täyttäneet lapset käyttävät oman sukupuolensa mukaisia pukeutumis-, peseytymis- ja saunatiloja.",
        priorAdmission: {
          url: "https://www.scandichotels.com/fi/hotellit/scandic-laajavuori/kylpyla",
          checkedAt: "2026-12-12T09:40:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Kylpylän vapaa käyttö sisältyy hotellivieraiden majoitushintaan.", "Päiväkävijän kylpylälipun hintaa ei ole julkaistu operaattorin sivulla (saunajooga 8 €/hlö + kylpylälippu hinnaston mukaan).", "Alle 10-vuotiaat allasosastolle vain aikuisen seurassa."],
        },
        admission: {
          title: "Kylpylän päiväliput",
          prices: ["Ma–pe klo 14 asti aikuinen 19,50 €, 3–12-vuotias 9,90 €", "Ma–to klo 14 jälkeen aikuinen 21,80 €, 3–12-vuotias 13 €", "Pe klo 14 jälkeen, la–su, arkipyhinä ja sesonkiaikoina aikuinen 28 €, 3–12-vuotias 16 €", "Alle 3-vuotiaat maksutta"],
          terms: ["Sesonkihinnat ovat voimassa viikoilla 8–9 ja 42–43, pääsiäisenä torstaista maanantaihin sekä 25.12.–6.1.", "Alle 10-vuotias pääsee allasosastolle vain aikuisen kanssa. Yksi avustaja pääsee maksutta avustajakortilla.", "Lippuun sisältyvät myös kuntosali ja vesijumpat. Hotellivieraille kylpylä sisältyy majoitukseen."],
        },
        classGuidance: "Kylpylässä on ohjattuja vesijumppia ja mahdollisuus virtuaalivesijumppaan.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kylpyla-vesileppis", name: "Kylpylä Vesileppis",
    code: "420", environment: "indoor", address: "Vokkolantie 1, 79100 Leppävirta",
    website: "https://www.vesileppis.fi/palvelut/kylpyla/",
    entries: [
      { url: "https://www.vesileppis.fi/palvelut/kylpyla/",
        checkedAt: "2026-12-30T04:25:55.432Z",
        digest: "1bf1763b7a944b0a2ace49e7b149286b80706298de433c423643d66210c829cf",
        note: "Saunassa voi istua omalla laudeliinalla tai pyyhkeellä. Laudeliinan voi myös ostaa vastaanotosta." },
      { url: "https://www.vesileppis.fi/saavutettavuus/",
        checkedAt: "2027-01-01T00:35:35.534Z",
        digest: "a8412d0418a03e8294657b2d8dd9ea6f4415070fb0ea1195db8af7b650086e08",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Kylpylän sauna-, puku- ja allastiloihin pääsee hissillä. Esteettömät pukuhuoneet ja suihkupyörätuolit; lämpimään kylpyläaltaaseen pääsee allashissillä. Muiden altaiden esteetön pääsy ei ole vahvistettu." } },
    ] },
  { section: "fi-kylpylahotelli-kunnonpaikka", name: "Kylpylähotelli Kunnonpaikka",
    code: "749", environment: "indoor", address: "Jokiharjuntie 3, 70910 VUORELA",
    website: "https://kunnonpaikka.com/",
    entries: [
      { url: "https://kunnonpaikka.com/majoitu-ja-rentoudu/kylpyla/",
        checkedAt: "2026-12-30T04:24:07.955Z",
        digest: "6b42870864f213e8b0c7208c4e80016977b694a2de5f494306f9ecf430e6b02f",
        note: "Ota oma uima-asu mukaan, sillä kylpylä ei vuokraa uima-asuja.",
        classGuidance: "Voit seurata Hydrohex-virtuaalitreeniä hoito- ja viihdealtaan näytöiltä. Hoitoaltaassa harjoittelu onnistuu ohjattujen ryhmien ulkopuolella.",
        amenities: { classes: true } },
    ] },
  { section: "fi-kylpylahotelli-rauhalahti", name: "Kylpylähotelli Rauhalahti",
    code: "297", environment: "indoor", address: "Katiskaniementie 8, 70700 Kuopio",
    website: "https://www.rauhalahti.fi/kylpyla/aukioloajat-hinnat-ja-allasinfo/",
    entries: [
      { url: "https://www.rauhalahti.fi/kylpyla/aukioloajat-hinnat-ja-allasinfo/",
        checkedAt: "2026-12-30T04:25:06.776Z",
        digest: "c5693a65b0ff68598d3112f59489fa8f70de054a60863361b1eb01a75b9a21d7",
        note: "Myös uimashortsit sopivat kylpylään. Uima-asun on oltava uintiin tarkoitetusta materiaalista." },
      { url: "https://www.rauhalahti.fi/info/esteettomyys/",
        checkedAt: "2027-01-01T00:35:36.007Z",
        digest: "25af653a48b8eb73219132008e16b6d88eb9dc70d028640924c2f4bc6c32ca59",
        amenities: { accessible: false },
        amenityNotes: { accessible: "Kylpylän altaat eivät ole esteettömiä; uiminen onnistuu oman henkilökohtaisen avustajan kanssa. Allasosastolla on lainattava suihkupyörätuoli." } },
    ] },
  { section: "fi-kylpylanrannan-sauna-heinola", name: "Kylpylänrannan sauna",
    code: "111", environment: "mixed", address: "Maaherrankatu 1, 18100 Heinola",
    website: "https://www.rantakylpyla.fi/",
    entries: [
      { url: "https://www.rantakylpyla.fi/sauna",
        checkedAt: "2026-12-30T04:25:45.203Z",
        correctedAddress: "Maaherrankatu 1, 18140 Heinola",
        digest: "4169c0088ae9e3cb2b51186265342bf7ca8300128968685b56b66eb40ec0713b",
        priorAdmission: {
          url: "https://www.rantakylpyla.fi/",
          checkedAt: "2026-12-12T06:51:00Z",
          title: "Yleinen sauna",
          prices: [],
          terms: ["Yleinen sauna lämpiää ympäri vuoden; liput myydään verkossa. Saunavuorojen aikoja ja kertalipun hintaa ei ole julkaistu operaattorin etusivulla."],
        },
        admission: {
          title: "Yleinen sauna",
          prices: ["Aikuinen 12 €", "Eläkeläinen, opiskelija tai lapsi 10 €"],
          terms: ["Sauna on avoinna ympäri vuoden. Lippuja saa myös saunat.fi-palvelusta."],
        } },
      // Current operator explicitly two physical sauna units, existing electric and wood added Sep2026, shared municipal washing; city exact former building p6 full
      // kiosk/changing/showers/terrace physical site https://kokoukset.heinola.fi/dynasty2025/kokous/20251282-3-72661.PDF digest
      // f2f7d07f4639e9cec0ae1176d6102a5c989180964df50015048a015cda65665a. Preserve adjacent Padel/marina/summer public beach and no future terrace or undated classes
      // claim.
      {"url":"https://www.rantakylpyla.fi/sauna","sectionId":"fi-kylpylanrannan-sauna-heinola","checkedAt":"2027-01-01T17:14:00.000Z","digest":"4169c0088ae9e3cb2b51186265342bf7ca8300128968685b56b66eb40ec0713b","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kylpylänrannan nykyisessä yleisessä kahden saunan palvelussa ja yhteisissä pesu- ja pukutiloissa ei ole itsenäistä sisäkuntosalia. Viereiset padel- ja muut liikuntapalvelut ovat erillisiä.","hotTub":"Kylpylänrannan nykyisessä yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä."}},
    ] },
  { section: "fi-kyron-maauimala", name: "Kyrön maauimala",
    code: "636", environment: "outdoor", address: "Ollilantie 12, 21800 KYRÖ",
    website: "https://kyronseudunkylayhdistys.yhdistysavain.fi/maauimala/",
    entries: [
      { url: "https://kyronseudunkylayhdistys.yhdistysavain.fi/maauimala/",
        checkedAt: "2026-12-30T04:25:55.495Z",
        digest: "ce959e57721f113799517247854cce0b6a1e7c96639eed3a6b4c868f6af91c01",
        amenityNotes: { relaxArea: "Vuokrattavan saunarakennuksen tuvassa on noin 10–12 istumapaikkaa." },
        amenities: { relaxArea: true } },
      { url: "https://www.poytya.fi/koe-ja-nae/matkailu/matkaparkki-poytyalla/",
        checkedAt: "2027-01-01T00:31:57.991Z",
        digest: "4c2b3bea36a72b7743d98d9548121085dc9e42f9843e113f949ccef97ab4382a",
        amenities: { cafe: true },
        amenityNotes: { cafe: "Kunta mainitsee maauimalan kioskin uimalan aukioloaikojen palveluna. Talvikauden kioskin aukioloa ei ole erikseen vahvistettu." } },
      { url: "https://www.poytya.fi/ajankohtaista/kunnanhallituksen-paatoksia-5102026-kyron-maauimalan-saneeraukselle-haetaan-leader-rahoitusta/",
        checkedAt: "2027-01-01T00:31:56.316Z",
        digest: "4df5fcebf04ca820577c2b7c960e75c4d327f369bc6c2d1f21ac03b018f43476",
        plannedNotice: { from: "2027-04-01", to: "2027-05-31",
          text: "Kunnan suunnitelman mukaan maauimalan altaan pinnoitus uusitaan huhti–toukokuussa 2027 ennen kesäuimakautta. Tarkkoja työn aikaisia aukioloja tai kesän avauspäivää ei ole vahvistettu; tarkista ne toiminnan järjestäjältä." } },
    ] },
  { section: "fi-laguuni-keilaniemi", name: "Laguuni Keilaniemi",
    code: "049", environment: "mixed", address: "Keilalahdentie 8, 02150 Espoo",
    website: "https://laguuniin.fi/m-s-laguuni-on-taalla-uusi-sauna-keilaniemen-laiturilla/",
    entries: [
      // Current individual public product has selectable January 2027 dates.
      // Current winter storefront independently lists the same recurring
      // guided programme; no actual seat availability or price inferred.
      // https://shop.laguuniin.fi/en_US/yleiset-sauna-amp-avantovuorot
      // 2027-01-01T17:13:48.721Z c46b444bd823ea05c85da2abe92cd4ada36f07db5c6f7ed3f955506ee47908ba.
      {url:"https://shop.laguuniin.fi/fi_FI/aktiviteetit/sauna/mindfulness-sauna",
        checkedAt:"2027-01-01T17:13:48.362Z",digest:"397d0842d378ed763ace56e6471a31a6206bad7aca536fb58e1589ae2d906703",
        sectionId:"fi-laguuni-keilaniemi",culturalProgrammeNote:true,retiredClassThrough:"2027-01-30",
        retiredClassGuidance:"Keilaniemen Laguunin ohjattu mindfulness-sauna ja uinti: 30 min päivän teemaan ja 60 min puusaunassa ja uiden. Yksittäisille osallistujille julkaistut tammikuun 2027 päivät ovat 2., 4., 16., 18. ja 30.1.; myös ensikertalaiset ovat tervetulleita. Varmista ilmoittautuminen, mahdolliset vapaat paikat ja ajankohdat järjestäjältä. Ei tavallinen saunavuoro tai Mustikkamaan ohjelma.",
        scopedNote:"Julkaistu 1.1.2027: Keilaniemen Laguunin ohjattu mindfulness-sauna ja uinti: 30 min päivän teemaan ja 60 min puusaunassa ja uiden. Yksittäisille osallistujille julkaistut tammikuun 2027 päivät ovat 2., 4., 16., 18. ja 30.1.; myös ensikertalaiset ovat tervetulleita. Varmista ilmoittautuminen, mahdolliset vapaat paikat ja ajankohdat järjestäjältä. Ei tavallinen saunavuoro tai Mustikkamaan ohjelma. Ohjelma on ohjattu mindfulness-meditaatio saunomisen ja viilentävän uinnin yhteydessä; se ei vahvista ryhmäliikuntatuntia."},

      { url: "https://laguuniin.fi/info-usein-kysytyt/",
        checkedAt: "2026-12-30T04:59:14.049Z",
        digest: "49eac5bbc7a07998de7827ef4484fb69d1489945b36b12825529b0b0fac482f4",
        amenityNotes: {
          babysim: "Laguunin vesiaktiviteetteihin osallistuvan täytyy olla yli 6-vuotias ja uimataitoinen. Alle 12-vuotiaan mukana on oltava täysi-ikäinen huoltaja.",
        },
        amenities: { babysim: false } },
      // Current whole 3 saunas and separate hot tubs/other full water services https://laguuniin.fi/talviuinti-avanto/ digest
      // b620e9de1dbf55c9a3355bab4a508f228ef9c996ffe9227438ec0dd4445f148d and 2026 completed M/S exact physical
      // https://laguuniin.fi/m-s-laguuni-on-taalla-uusi-sauna-keilaniemen-laiturilla/ digest adda71d44a17f8dda51241f85dc95b23151436a572bef48cf61141badb52b951; city
      // current provisional physical facility and future separate planned expansion https://www.espoo.fi/fi/hankkeet/vesiurheilukeskus-keilaniemeen digest
      // 5b22de7ff00bf9a3246cd09707f0d09f86aae40aef3f3d8970f6c2ab17d07743; municipal facility current public description https://palvelukartta.espoo.fi/fi/unit/54361
      // public indexed text, native title not digestible. Preserve known warm tub and guided aquatic activities, no projected future development.
      {"url":"https://laguuniin.fi/talvikausi-2026-2027-laguunilla-on-alkanut/","sectionId":"fi-laguuni-keilaniemi","checkedAt":"2027-01-01T17:14:00.000Z","digest":"5823e9aee90f80b506de131aadfe8528e242fa2ff8b5d6d7c40a32bf853364f6","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Laguunin Keilaniemen nykyisessä yleisessä sauna- ja talviuintipalvelussa ei ole itsenäistä sisäkuntosalia. Vesiliikuntalajit, paljut ja muut palvelut ovat omia tarjontojaan."}},
    ] },
  { section: "fi-laihian-uimahalli", name: "Laihian uimahalli",
    code: "399", environment: "indoor", address: "Reiniuksentie 8, 66400 LAIHIA",
    website: "https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/vesiliikunta-uimahalli/",
    entries: [
      // Current municipal complete indoor-facility directory and access
      // card forms name two gyms in separately named sports buildings.
      // Municipal pool Reiniuksentie8, Monitoimitalo Länsitie62,
      // Trysköö Areena Länsitie60. No ordinary public gym within pool.
      // https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntakortit/
      // 2027-01-01T14:19:31.214Z bb38a461bc7e7d76bab46f33f55d867509f5731cac4b06b8bedda263ce3dbf5b
      // https://laihia.fi/kunta-ja-hallinto/asioi-ja-vaikuta/lomakkeet/erityisryhmien-uinti-ja-kuntosalikorttihakemus/
      // 2027-01-01T14:20:46.065Z 85767a5932c165f36b165e11dde1d83d3fbd3f8f27faf17bb19baa52f6b9e756 (public instructions only)
      // https://www.suomi.fi/palvelut/palvelupiste/laihian-monitoimitalo-laihian-kunta/22b9c387-eeda-44b5-9f63-039fdb61c53c
      // 2027-01-01T14:20:45.481Z 77961853696b6d2edd554af86fc0c581327fca37b3758b2f9c555048812f5a6b
      // https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/uusi-liikuntahalli/
      // 2027-01-01T14:19:30.729Z 741c9af049b22064e7ffd7ba2186f8f43bc9de08fcd288da6b5b56d0938973eb
      // Exact pool current 2027-01-01T14:20:45.104Z c9ebfe0325e9f5889dbb5d98fac29b1637b2c70ea5288a588f7433b61af0bd9d
      { url:"https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/",sectionId:"fi-laihian-uimahalli",
        checkedAt:"2027-01-01T14:19:30.261Z",digest:"def6b6c23437ac59d5b91ef1d2cacb593a0cf16165f0db2bdacb31caf0bb4de2",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan sisäliikuntapaikkaluettelo ja erillisiä uinti- ja kuntosalikortteja koskevat tiedot tarkistettu 1.1.2027. Laihian uimahallissa (Reiniuksentie 8) ei ole omaa yleisön kuntosalia. Kuntosalit ovat erillisissä liikuntarakennuksissa: Monitoimitalo (Länsitie 62) ja Trysköö Areena (Länsitie 60). Tarkista niiden käyttöehdot erikseen. Tieto ei koske mahdollisia muita huonetiloja."}},
      // Municipal property-company manager and custodian on-site in Sept
      // 2026 document the completed HVAC replacement, and the 2018–19
      // finished renovation that expanded the public saunas/changing rooms.
      // Municipal reopening 1 October 2026, checked 2027-01-01T13:02:02.817Z,
      // digest c9ebfe0325e9f5889dbb5d98fac29b1637b2c70ea5288a588f7433b61af0bd9d.
      // Current exact community directory corroborates use of same hall's
      // saunas (not a new tariff/hours source): https://saunahaaste.fi/saunat/laihian-uimahalli
      // Reviewed 2027-01-01T13:02:03.374Z, c445f8b03bee28bf5ca71ac8fd14665edb7c8622f5ccdd8d69569d5b877230eb.
      // Owner interview manually reviewed; article requires JS, no guessed
      // fingerprint or automatic timestamp renewal.
      { url:"https://www.kyronmaa-lehti.fi/uutiset/kun-ilmanvaihto-petti-piti-turvautua-erikoisratkaisuun-nain-laihian-uimahallia-pidettiin-toimintakunnossa-6.152.628224.56c1956d8f",
        sectionId:"fi-laihian-uimahalli",checkedAt:"2027-01-01T13:02:02.817Z",
        amenities:{sauna:true},amenityNotes:{sauna:"Hallin saunat ja pukutilat laajennettiin 2018–2019. Kiinteistöpäällikön ja kiinteistönhoitajan syyskuun 2026 haastattelun mukaan uusin remontti koski ilmanvaihtokoneita; kunta avasi saman uimahallin 1.10.2026. Julkisten saunojen nykyinen käyttö varmistettiin 1.1.2027 myös kohdekohtaisesta saunahakemistosta; tarkista ajankohtainen käyttö hallilta."} },
      { url: "https://laihia.fi/hyvinvointi-ja-vapaa-aika/liikunta/liikuntatilat-ja-alueet/sisaliikuntapaikat/uimahalli/uimahallin-hinnasto/",
        checkedAt: "2026-12-30T04:24:09.504Z",
        digest: "22acde3c2b8c5e695c7b116f4e6b4cf1e0bd4e89561dafcf29923aca131fb9f6",
        note: "Ystävänkortilla tukihenkilö pääsee maksutta. Kortinhaltija maksaa oman lippunsa." },
      // The named municipal wellbeing committee chair explicitly described
      // baby-swimming as an unimplemented plan in a 4 Dec 2026 interview.
      // It still requires warmer water, testing and a trained instructor.
      // The current municipal swim-programme page was also checked 1 Jan
      // 2027, without a newer announced baby-swimming offer. One-time
      // browser-reviewed evidence (the article requires JS), not a standing
      // annual negative. Requeue at the end of January; no opening date.
      { url: "https://www.kyronmaa-lehti.fi/uutiset/laihia-pohtii-uimahallin-aukioloaikojen-karsimista--paatoksia-ei-viela-ole-tehty-6.152.630876.96b69d1516",
        checkedAt: "2027-01-01T11:25:57.319Z",
        sectionId: "fi-laihian-uimahalli", negativeProofThrough: "2027-01-31",
        amenityNotes: { babysim: "Kunnan ohjattua vauvauintia vasta suunniteltiin 4.12.2026 hyvinvointilautakunnan puheenjohtajan mukaan. Aloitusaikaa ei ole luvattu. Tarkista ajankohtainen tilanne uimahallilta; tämä ei ole arvio altaiden soveltuvuudesta tai muiden toimijoiden palveluista." },
        amenities: { babysim: false } },
    ] },
  { section: "fi-lainesauna", name: "Lainesauna",
    reservationOnly: false,
    code: "564", environment: "indoor", address: "Nissilänsilta 21, Oulu",
    website: "https://www.lainesauna.fi/",
    entries: [
      { url: "https://www.lainesauna.fi/yleinen-sauna/",
        checkedAt: "2026-12-30T04:24:10.590Z",
        correctedAddress: "Nissiläntie 21, 90650 Oulu" },
      // Current exact operator-owned public catalogue actively advertises named 2h instructor-led exercise. Independent current instructor native page
      // https://www.yogafeenix.fi/1_10_joogakurssit-ja-saunajooga.html SHA256 f88584023ba982b7b91ac50ea93b0a3145343db76f86d0cf163c8c58cf9a6d81 checked 2027-01-01T23:30:02.949Z
      // explicitly names Lainesauna at Nissiläntie 21, advance booking, 20-minute seated exercise. No announced 2027 time or available slot claimed.
      {"url":"https://lainesauna.johku.com/","sectionId":"fi-lainesauna","checkedAt":"2027-01-01T23:31:39.821Z","digest":"ef8ec33d7a54f81a88686cd60ef398e6a5f83d96b502836c3fbc71e819904453","scoped125Positive":true,"positiveProofThrough":"2027-04-30","amenities":{"classes":true},"amenityNotes":{"classes":"Lainesaunan omassa tuoteluettelossa on ennakkoon varattava ohjattu saunajooga Yoga Feenixin ohjaajan kanssa. Kahden tunnin palveluun sisältyy noin 20 minuutin jooga saunassa kahdessa ryhmässä (enintään 14 osallistujaa yhteensä). Tarkista erillisen ryhmätunnin toteutuminen ja vapaat ajat etukäteen; vuoden 2027 ajankohtia ei ole vahvistettu eikä tavallisen saunalipun mahdolliseen sisältöön ole vahvistettu ohjausta."}},
    ] },
  { section: "fi-lahden-uimahalli", name: "Lahden uimahalli",
    code: "398", environment: "indoor", address: "Svinhufvudinkatu 8, 15110 LAHTI",
    website: "https://www.lahti.fi/vapaa-aika/liikunta-ja-ulkoilu/uimahallit/",
    entries: [
      { url: "https://www.kuntoutusasema.fi/",
        checkedAt: "2026-12-31T23:44:26.552Z",
        digest: "12339cbf0f9ff008a6e2c661933caba3db575da790f91db0cfbe48677e6b8534",
        amenityNotes: { accessible: "Allasterapian järjestäjä Kuntoutusasema ilmoittaa Lahden uimahallissa olevan allasnosturi käytettävissä. Tarkista nostimen käyttö muilla uintivuoroilla uimahallilta." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-laitilan-uimahalli", name: "Laitilan uimahalli",
    code: "400", environment: "indoor", address: "Urheilutie 11, 23800 LAITILA",
    website: "https://api.lipas.fi/v1/sports-places/505878",
    entries: [
      // Official 17.2.2022 municipal description of ALL city-owned
      // indoor sport sites locates its weight room in Urheilutalo.
      // Current exact indoor directory and service-location profiles
      // still separate the weight room at Urheilutie9 and pool at11.
      // The separate commercial gym programme identifies its sellers
      // and the pool as payment point, not the equipment location.
      // https://laitila.cloudnc.fi/fi-FI/Toimielimet/Kaupunginvaltuusto/Kokous_2132022/Kristillisdemokraattien_ja_Keskustan_val(8830)
      // Current checked 2027-01-01T14:15:46.895Z f2a1b80655838d7b8855d38fe1880b4ca4a9d3823f9a8addd2e21723fd866627
      // https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntatilat/urheilutalo/
      // Current checked 2027-01-01T14:15:45.904Z 48afdbd001d9c3049d2309d909c884e57f68f3184a41eae41629dad8089f50b4
      // https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntatilat/uimahalli/
      // Current checked 2027-01-01T14:15:46.261Z e0eb3b5cd91e79e17c9e30f21c2f9f2e5877684a94a108d1fc3fd7866b086890
      // https://www.laitila.fi/kulttuuri-ja-vapaa-aika/hyvinvoinnin-edistaminen/kulttuuria-ja-vapaa-aikaa-laitilassa-kortti/
      // Current checked 2027-01-01T14:15:46.528Z 71b3da971e7c143aea0fdbba0a3f43e14f6b60ec44934999948445c26685e499
      // No post-renovation opening date or expired subsidy-rate claim.
      { url:"https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntatilat/",sectionId:"fi-laitilan-uimahalli",
        checkedAt:"2027-01-01T14:15:45.437Z",digest:"794245728716db779740ba9f420acbbe6d17d8e0dfb79f00538cb2aefa67911c",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Laitilan kaupungin sisäliikuntapaikkojen luettelo ja kohdesivut, tarkistettu 1.1.2027, erottavat uimahallin (Urheilutie 11) ja Urheilutalon (Urheilutie 9). Uimahallissa ei ole omaa yleisön kuntosalia. Urheilutalon punttisali on erillinen kohde; varmista remontin jälkeinen avaaminen kaupungilta. Kaupungin erillisessä kuntosaliohjelmassa on myös yksityisiä saleja; tarkista niiden ajantasaiset ehdot. Tieto ei ota kantaa mahdollisiin muihin huonetiloihin."}},
      { url: "https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntatilat/uimahalli/",
        checkedAt: "2026-12-30T04:25:07.830Z",
        digest: "0a8230866786ca06ea16b7dd6bd8e21c46ca030b500d576226417000dfa60a72",
        classGuidance: "Voit käyttää Hydrohex-virtuaalivesijumppaa omatoimiseen harjoitteluun.",
        amenities: { classes: true } },
    ] },
  { section: "fi-lammin-uimahalli", name: "Lammin uimahalli",
    code: "109", environment: "indoor", address: "Lamminraitti 37, 16900 Lammi",
    website: "https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/liikunta/hameenlinnan-liikuntahallit-oy/liikuntapaikat/uimahallit/lammin-uimahalli/",
    entries: [
      { url: "https://www.tgcafe.fi/kahvilat",
        checkedAt: "2027-01-01T00:03:48.663Z",
        digest: "b684f30d8f27c7a9b09419011ff02929164e33e7882e264230d3b33592b6481c",
        tgCafePanel: "lammi",
        amenityNotes: { cafe: "Lammin uimahallissa toimii TG Café Lammi. Tarkista kahvilan omat aukioloajat." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-lapland-hotels-saagan-kylpyla", name: "Lapland Hotels Saagan kylpylä",
    code: "273", environment: "indoor", address: "Iso-Ylläksentie 42, 95980 Ylläsjärvi",
    website: "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
    entries: [
      { url: "https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
        checkedAt: "2026-12-30T04:42:45.732Z",
        note: "Kylpylän tilaussaunaan mahtuu enintään 15 henkeä. Varaukseen kuuluu oma oleskelutila." },
    ] },
  { section: "fi-lappeenrannan-uimahalli", name: "Lappeenrannan uimahalli",
    code: "405", environment: "indoor", address: "Pohjolankatu 29, 53100 Lappeenranta",
    website: "https://lappeenranta.fi/fi/palvelupaikat/lappeenrannan-uimahalli",
    entries: [
      // Current municipal exact ordinary facility services enumerate main,
      // diving and children's basins. The city's new-resident comparative
      // guide p19 also identifies these three (not the future new hall).
      // Active LIPAS v2 505882 event 2024-09-11 total509.5 m² =388+112+9.5,
      // all 27 °C. 2027-01-01T12:03:41.243Z SHA256
      // 9f54df44827ac3a34f88b7260471d9e9767c8e6ce34bbcdb1892e183e3f5c523.
      {url:"https://www.lappeenranta.fi/fi/palvelupaikat/lappeenrannan-uimahalli",checkedAt:"2027-01-01T12:03:41.011Z",
        digest:"7a29be7998e41f462d5f2d1f07a67a03417a00bd8420232ec2ae567aeee2c7c3",sectionId:"fi-lappeenrannan-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Lappeenrannan kaupungin ja LIPASin 1.1.2027 tarkistetuissa nykyisen keskustan uimahallin allasluetteloissa on 25 m iso allas, hyppyallas ja lastenallas (LIPASin ilmoittamat lämpötilat 27 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee nykyistä keskustan uimahallia, ei suunniteltua uutta hallia."}},
      // Exact current spring restrictions are weekly reservations, not
      // closure of the main pool, or loss of the three amenity filters.
      // The unusual Monday diving-pool end time 17.17 is as published.
      {url:"https://www.lappeenranta.fi/fi/palvelupaikat/lappeenrannan-uimahalli",
        checkedAt:"2027-01-01T08:27:46.093Z",
        digest:"7a29be7998e41f462d5f2d1f07a67a03417a00bd8420232ec2ae567aeee2c7c3",
        plannedNotice:{from:"2027-01-11",to:"2027-05-02",
          text:"11.1.–2.5.2027: vesijumppanäyttö ei ole käytössä ma 10.30–11.10, ke 9–10.40, to 10.30–11.10 ja 14.30–15.10. Hyppyallas ei ole käytössä ma 16.45–17.17 (kaupungin ilmoittama aika), ke 6.15–6.45 ja 16.45–17.15, to 16.30–17.15. Kuntosali on varattu ryhmille ma 9–10 ja 12–14, ke 10–11, to 14.30–15.30. Tarkista mahdolliset muutokset kaupungin sivulta."}},
      { url: "https://www.lappeenranta.fi/fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/saunat/lappeenrannan-uimahallin-tilaussaunat",
        checkedAt: "2026-12-30T04:33:36.504Z",
        digest: "99c09975db3edebd29c00f0ead2fc6ce8315a014bf544e9d70c72507471f9118",
        amenityNotes: { relaxArea: "Takkahuone kuuluu erikseen varattavaan tilaussaunaan 1." },
        amenities: { relaxArea: true } },
    ] },
  { section: "fi-lauteet-hameenlinna", name: "Lauteet Hämeenlinna",
    code: "109", environment: "indoor", address: "Tervaniemen uimaranta, Hämeenlinna",
    website: "https://lauteethameenlinna.fi/en/",
    entries: [
      { url: "https://lauteethameenlinna.fi/",
        checkedAt: "2026-12-30T04:25:11.146Z",
        correctedAddress: "Loimalahdentie 80, 13500 Hämeenlinna" },
    ] },
  { section: "fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu", name: "Lauttasaaren uimahalli (Lauttasaaren yhteiskoulu)",
    code: "091", environment: "indoor", address: "Isokaari 19, 00200 Helsinki",
    website: "https://lauttasaarenyhteiskoulu.fi/uimahalli/",
    entries: [
      // Helsinki 7 Dec 2026 adopted decision expressly one 25 m basin.
      // Current school owner 2027-01-01T11:52:17.646Z d50f7e2347aba7ff7abf1f2955b92beb920cc6fe7c252169aab0086f0d4336b3.
      // LIPAS v2 sports-site 505887 active 2026-02-20: one basin, 250 m², 28 °C.
      // 2027-01-01T11:55:38.320Z SHA256 18fc879f944abc106f5ec13662c1e73579d7d7ce2ffb1b96906dd9d51bedeafe.
      {url:"https://paatokset.hel.fi/fi/asia/hel-2026-009691/e9517f0b-0bd6-c966-8eec-a2509e100007",checkedAt:"2027-01-01T11:52:17.046Z",
        digest:"00257192a7ab06f7dc1a828587eacc71d12213355c919b3bf670e740c65fa534",sectionId:"fi-lauttasaaren-uimahalli-lauttasaaren-yhteiskoulu",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Helsingin kaupungin joulukuun 2026 päätöksen mukaan Lauttasaaren yhteiskoulun uimahallissa on yksi 25 m uima-allas. Nykyisen hallin LIPAS-tiedoissa allas on 28 °C. Erillistä lämmintä poreallasta tai poreammetta ei ole (tarkistettu 1.1.2027)."}},
      { url: "https://api.lipas.fi/v1/sports-places/505887",
        checkedAt: "2026-12-30T04:22:43.653Z",
        note: "Halli on arkipäivisin päiväsaikaan koulun käytössä. Tarkista erilliset yleisövuorot ennen käyntiä." },
    ] },
  { section: "fi-leivonmaen-uimahalli", name: "Leivonmäen uimahalli",
    code: "172", environment: "indoor", address: "Leivonmäentie 6, 41770 Leivonmäki",
    website: "https://www.joutsa.fi/vapaa-aika/liikuntapaikat/",
    entries: [
      { url: "https://www.joutsa.fi/vapaa-aika/liikuntapaikat/",
        checkedAt: "2026-12-30T04:25:10.638Z",
        digest: "647593f5d57c2210924a99acf654ec584a591b7aef918262f0a65c17fa242bd2",
        note: "Uimahalli on kylän keskustassa Kurkiauran koulun yhteydessä." },
      // Actual current municipality exact single ordinary pool plus men's/women's sauna and dressing rooms, not school-wide.
      // Postrepair municipal booking inventory updated 27.3.2025 https://varaus.asio.fi/onlinekalenteri/joutsa/guest.php?ctila=11&kt=tila&laji=Sis%EF%BF%BDliikunta&sijainti=KURKI SHA 6c3895376c99f7b67c54de5afcdfb06bfe7156642ffd58b9812abdaddf150001.
      // Adopted municipality exact distinct shared sports/changing/sauna scope https://asiakirjat.joutsa.fi/d10web/kokous/2025331.PDF p8 SHA 7163a7cb6a3c19da7e1d847b8d110caee8cd6425d6396652e2d2d14cd0325fb8. School meal service distinct https://peda.net/joutsa/kurkiaura SHA d937ded36b1240f0b851fe88aeeba07e43dc765bafd2879b59ff459360c3c10b.
      // Independent Jan2025 completed actual repair public excerpt https://www.joutsanseutu.fi/et/leivonmaen-uimahalli-avautui--viime-kevaana-kuukausittain-750850-kavijaa-6.5.4065.ef96b3fe59 SHA 180f49a12cdc37fc05d0a0d6419b7069f85d5268052fad2a3209aaf16dbefb49 confirms pool/surrounding tile and waterproofing plus wall painting, not construction of new facilities.
      // Historic explicit No café https://www.uimahalliportaali.fi/SwimmingHalls/Details/72 SHA 9f2e1dc984191894f4454cb44d54060b95f5c8939b873e948d74515e5d179f8d supporting only, not primary due incomplete old ancillary fields.
      {"url":"https://www.joutsa.fi/vapaa-aika/liikuntapaikat/","sectionId":"fi-leivonmaen-uimahalli","checkedAt":"2027-01-01T21:47:21.771Z","digest":"647593f5d57c2210924a99acf654ec584a591b7aef918262f0a65c17fa242bd2","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Leivonmäen uimahallin omassa yleisessä uintitilassa ei ole varsinaista kahvilaa. Hallin ainoa uima-allas sekä naisten ja miesten sauna- ja pukuhuonetilat kuuluvat Kurkiauran koulun liikuntasiiven uimahalliin; koulun ruokailu ja muut liikuntatilat ovat erillisiä palveluja."}},
    ] },
  // Lempoisten: native current municipal exact exhaustive sauna building + yard, current winter programme
  // https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/ SHA 2b08a28fb2177e438de3ea89f97677ce230a5871fb0547c73576c01c8df3355b.
  // Independent regulated authority native 30.1.2025 complete exact site PDF p4, rebuilt two piers 2024–25:
  // https://pirteva.pirkkala.fi/wp-content/uploads/sites/6/2025/03/Lempoisten-uimalan-uimavesiprofiili-paivitys-30-1-2025.pdf SHA dab60d5a0205f8718e1ce607a368aed55ae916b4e76fefd19bed2bd769de5e87.
  // Current municipal distinct outdoor gyms SHA 6e637b265d3c4b66c32b2add6906036f56a38dfc4bb5d6997d38c65fcd39ab42; indoor gyms SHA fa971463b93ce132a31e5279e2803042a15f4e7ba79581a41a1794d22e0f48b8.
  // Preserve all hours/admission, operation season, nearby sports, rental meeting and seasonal café; no 2027 summer timetable.
  // Current municipal exact full beach and accessible sauna/WC/changing, corroborated by Visit Lempäälä exact site https://www.visitlempaala.fi/content/fi/1/20771/Uimarannat.html SHA256 f20787b81eb4bc87997373cfd00c72633952430d93211c431a9e717537ee004b checked 2027-01-02T00:08:06Z. Independent public-health statutory profile 30 Jan 2025 https://pirteva.pirkkala.fi/wp-content/uploads/sites/6/2025/03/Lempoisten-uimalan-uimavesiprofiili-paivitys-30-1-2025.pdf SHA256 dab60d5a0205f8718e1ce607a368aed55ae916b4e76fefd19bed2bd769de5e87 page 4 complete shoreline and two rebuilt docks 2024–25. Current 3 Jun 2026 completed interior refurbishment https://www.lempaala.fi/uutiset/lempoisten-uimalan-saunarakennus-on-remontoitu/ SHA256 02028621e6636ebc096153272721714d834bd4fd0163da5ecb6a60ff819e26f3 verified 2027-01-02T00:08:04Z. No water access claim.
  {"section":"fi-lempoisten-uimala-ja-avanto-lempaala","name":"Lempoisten uimala ja avanto","code":"418","website":"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/lempoisten-uimala-ja-avanto/","address":"Nokkatie 5 A, 37500 Lempäälä","environment":"mixed","reservationOnly":true,"entries":[{"url":"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/tilat-ja-alueet/vuokrattavat-tilat/saunat/lempoisten-uimala/","sectionId":"fi-lempoisten-uimala-ja-avanto-lempaala","checkedAt":"2027-01-01T22:35:41.689Z","digest":"6022c0173512a75083ee2c5525d7cb7e56a7e17fdb997ae8b11efe303ea49784","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"cafe":true},"amenityNotes":{"cafe":"Lempoisten uimalarakennuksessa toimii kunnan mukaan kesäkauden varsinainen kesäkahvila/kioski (säävaraus). Kesän 2027 toimintapäiviä, yrittäjää tai talvikautena avoinna olevaa kahvilapalvelua ei ole vahvistettu. Muina aikoina keittiötila on erillisen tilavarauksen käytössä."}},{"url":"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/tilat-ja-alueet/vuokrattavat-tilat/saunat/lempoisten-uimala/","sectionId":"fi-lempoisten-uimala-ja-avanto-lempaala","checkedAt":"2027-01-01T22:35:41.689Z","digest":"6022c0173512a75083ee2c5525d7cb7e56a7e17fdb997ae8b11efe303ea49784","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lempoisten uimalan omassa sauna- ja rantakohteessa ei ole erillistä kuntosalia. Kunnan sisä- ja ulkokuntosalit sijaitsevat erillisissä liikuntapaikoissa; uimalan lentopallo- ja nurmikenttä, leikkipaikka, ulkoterassi ja vuokrattava kokoustila säilyvät erillisinä toimintoina.","hotTub":"Lempoisten uimalan omassa sauna- ja rantakohteessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä laiturien ja avannon kautta; rannan muut liikunta- ja vuokrauspalvelut ovat erillisiä."}},{"url":"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/uimarannat/","sectionId":"fi-lempoisten-uimala-ja-avanto-lempaala","checkedAt":"2027-01-02T00:08:03.009Z","digest":"189473a7ebfa4ec079b0c086cfbff8a2b4623f5472138ab9b835270614fa6213","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"accessible":true},"amenityNotes":{"accessible":"Lempoisten EU-uimarannan saunarakennukseen on kunnan mukaan esteetön pääsy; WC ja pukutilat ovat esteettömiä. Tämä ei vahvista esteetöntä pääsyä veteen tai kaikkien tilojen täydellistä esteettömyyttä."}},{"url":"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/uimarannat/","sectionId":"fi-lempoisten-uimala-ja-avanto-lempaala","checkedAt":"2027-01-02T00:08:03.009Z","digest":"189473a7ebfa4ec079b0c086cfbff8a2b4623f5472138ab9b835270614fa6213","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Lempoisten uimalan nykyisessä julkisessa ranta-alueessa on kaksi uimalaituria; erillistä kiinteää hyppytornia ei ole dokumentoidussa kokonaisuudessa. Rannan hyppäämisen turvallisuutta tai laiturien käyttötilannetta tämä ei vahvista."}}]},
  // Jollasranta: current exact standalone public Jan1 product SHA 432d3e94993ff04596f58c489933bc51b2399655ef9329c8d78c3b05c015dc22 plus same native owner complete named shore unit.
  // Independent current municipal RAVA building point feature 23256 (22m², updated 2026-12-31) matches exact Matosaarenkuja5 shore, not Jollaksentie89 hotel.
  // Current native hotel owned dedicated gym https://www.jollasranta.fi/kuntosali SHA 5c782ebb0e7958ffdb43dc244a6157121704a5eb1ed220165a71bde85c8b622d; separate owner lobby bar https://www.jollasranta.fi/ SHA a61e45c0a6fd871cdf6981561814c3801f842a612a2054b34d89d2dc968bdf08.
  // Scope only exact public shore product through current programme review, not private hotel services or pricing.
  {"section":"fi-jollasrannan-sauna-ja-avanto-helsinki","name":"Hotel Jollasrannan sauna ja avanto","code":"091","website":"https://www.jollasranta.fi/avantojasauna","address":"Matosaarenkuja 5, 00850 Helsinki (rantasauna; vastaanotto Jollaksentie 89)","environment":"mixed","reservationOnly":true,"entries":[{"url":"https://www.jollasranta.fi/saunat","sectionId":"fi-jollasrannan-sauna-ja-avanto-helsinki","checkedAt":"2027-01-01T22:36:23.335Z","digest":"e2fb8015e7f95c4b7a6296c07ea4960a27dad17b6dd2b26114622551e941a47e","scoped123Amenity":true,"negativeProofThrough":"2027-01-31","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Hotel Jollasrannan ennakkovarattava yleinen rantasauna ja avanto on erillinen rantasaunarakennus. Sen omaan saunavuoroon ei kuulu erillistä kuntosalia; hotellin kuntosali on oma erikseen tarjottu palvelu hotellirakennuksessa vastaanoton yhteydessä.","hotTub":"Hotel Jollasrannan yleinen rantasauna ja avanto on erillinen pieni rantasaunarakennus, jossa on sauna, pukuhuone ja terassi. Rantasaunavuoroon ei kuulu erillistä lämmintä poreallasta; avanto on luonnonvedessä. Hotellin muut saunatilat ovat erillisiä.","cafe":"Jollasrannan yleisen rantasaunan omassa rakennuksessa ei ole varsinaista kahvilaa. Hotellin aulabaari, ravintola ja erikseen tilattavat tarjoilut kuuluvat erillisiin palveluihin; niiden aukioloa tai sisältymistä saunalippuun ei tässä vahvisteta."}},{"url":"https://www.jollasranta.fi/yhteystiedot","sectionId":"fi-jollasrannan-sauna-ja-avanto-helsinki","checkedAt":"2027-01-02T00:10:00.007Z","digest":"b96b43c22dd2cea33ce017420953f184cbb9175d73e48efb429efc0f210c4b0c","scopedNote":"Julkisen sauna- ja avantovuoron maksu hoidetaan hotellin vastaanotossa (Jollaksentie 89), ja hotelli ilmoittaa, etteivät hotellin tilat ole esteettömät (tarkistettu 2.1.2027). Toimijan rantasaunalle yksilöidyssä ulkokuvassa näkyy portaita rakennuksen terassille. Mahdollista vaihtoehtoista esteetöntä kulkureittiä, saunan sisätilojen tai lauteiden käyttöä ja esteetöntä pääsyä veteen ei ole vahvistettu; kysy ennen varausta."}]},
  { section:"fi-ukkohallan-saunamaailma-hyrynsalmi",name:"Ukkohallan Saunamaailma & Spa",code:"105",
    environment:"mixed",address:"Ukkohallantie 20, 89400 Hyrynsalmi",website:"https://ukkohalla.fi/saunamaailma/",
    entries:[
      // Current exact announced two public bookable packages with guided sauna yoga in the named Maisema Sauna on Apr3 and Aug28.
      // https://ukkohalla.fi/tapahtumat/hyvan-olon-joogaviikonloppu-3/ checked 2027-01-01T22:21:23.835Z SHA 8355e5a8379044ead33baab30707e153ac9f57e2d4fbe36fa251b7bbf2a45729.
      // Instructor independent direct 2027 agenda https://www.yogafeenix.fi/1_15_kotimaan-joogamatkat.html checked 2027-01-01T22:21:27.432Z SHA 34effc6d41966a52be17e48ef81e4251fe9d8d45495b832cfcbc44be91b3ef6e.
      // Standing separately offered private event add-on https://ukkohalla.fi/ryhmat/elamyskokoukset/saunamaailma-yksityistilaisuus/ checked 2027-01-01T22:21:25.823Z SHA c4d70021a997372d759a08407bc9bcf788503d419be22542b252b21ec7b6981c.
      // Scope advance-booked guided exercise only, not ordinary included workout or guaranteed inventory; review after first event, no prices.
      {"url":"https://ukkohalla.fi/tapahtumat/joogaviikonloppu-tahtitaivaan-alla-ukkohallassa/","sectionId":"fi-ukkohallan-saunamaailma-hyrynsalmi","checkedAt":"2027-01-01T22:21:21.898Z","digest":"62c0d6532597410e6b7e3c1599bd70153f6e6e86116b5ac04975b542ec0ea99d","scoped125Positive":true,"positiveProofThrough":"2027-04-04","amenities":{"classes":true},"amenityNotes":{"classes":"Ennakkoon varattavaa ohjattua saunajoogaa Maisema Saunassa 3.4.2027 klo 18–19 (joogaviikonloppu 2.–4.4.) ja 28.8.2027 klo 18–19 (viikonloppu 27.–29.8.), Yoga Feenixin ohjaamana. Osallistua voi ilman majoitusta erikseen varattavana pakettina. Ryhmille voi myös tiedustella saunajoogaa yksityistilaisuuden lisäpalveluna. Ei tavallisen kylpylälipun avoin tai siihen sisältyvä tunti. Varmista varaus ja paikkatilanne."},"classGuidance":"Ennakkoon varattavaa ohjattua saunajoogaa Maisema Saunassa 3.4.2027 klo 18–19 (joogaviikonloppu 2.–4.4.) ja 28.8.2027 klo 18–19 (viikonloppu 27.–29.8.), Yoga Feenixin ohjaamana. Osallistua voi ilman majoitusta erikseen varattavana pakettina. Ryhmille voi myös tiedustella saunajoogaa yksityistilaisuuden lisäpalveluna. Ei tavallisen kylpylälipun avoin tai siihen sisältyvä tunti. Varmista varaus ja paikkatilanne."},
    ]},
  { section:"fi-verkkorannan-rantasauna-eurajoki",name:"Verkkorannan rantasauna",code:"051",
    environment:"indoor",address:"Verkkorannantie 95, 29100 Luvia",website:"https://luviantalviuimarit.fi/",
    entries:[
      // Current exact public operator https://luviantalviuimarit.fi/ SHA 5a5a30e1d4bbbbb652d225228cc63b6d92a90eb61334fd8285db5471972360af checked 2027-01-01T22:16:16.622Z.
      // Firsthand completed community facility/owner interview https://www.karhuseutu.fi/luviantalviuimarit/ SHA c88556b619a0e13935389c0287bd2667d7d9d1df8a2a66b9addd0ea0e6b2968f
      // confirmed actual acquired own yard kota open to all during sauna evenings. Municipal current published 2025 guide p5 explicitly after-sauna coffee in the pavilion.
      // Current state completed site development https://maaseutuverkosto.fi/projects/verkkorannan-saunan-vesialueen-ruoppaus/ SHA 4ea037fb0643757691e4fbe8a22d7557049e64dadaef834b0ce61e79f6c296c3
      // documents Nov2025 dredging only. Scoped sheltered outdoor social/rest shelter, no dedicated cafe or indoor spa, no general guaranteed access.
      {"url":"https://visiteurajoki.fi/wp-content/uploads/2025/01/Eurajoki-esite-2025.pdf","sectionId":"fi-verkkorannan-rantasauna-eurajoki","checkedAt":"2027-01-01T22:16:22.421Z","digest":"5f242ca88dba6e1d02000ecb963d5bd6a0a60507c0b077487a01dcee0c17daf3","scoped125Positive":true,"positiveProofThrough":"2027-04-28","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Verkkorannan rantasaunan pihassa on saunailtoina kaikille avoimeksi kuvattu oma kota/huvimaja, jossa voi viettää saunan jälkeistä lepotaukoa; kunnan vuoden 2025 esitteessä kerrotaan huvimajassa keitetyistä saunakahveista. Yhdistyksen nykyinen talvikausi on 28.4. asti. Kyseessä on suojaisa piharakennus, ei sisäinen spa-lounge eikä vahvistettu kahvilapalvelu. Käytettävyys kannattaa varmistaa."}},
    ]},
  { section:"fi-leppavaaran-maauimala",facility:"fi-leppavaaran-uimahalli",name:"Leppävaaran maauimala",code:"049",
    environment:"outdoor",address:"Veräjäpellonkatu 15, 02650 Espoo",website:"https://www.espoo.fi/fi/liikunta-ja-luonto",
    entries:[
      // Current exact named dedicated operator Cafe Vaara and native independent current Fundis partner https://fundis.fi/kumppanit/ explicitly indoor and outdoor venue:
      // SHA c4d6108b79e8ba303608de775d9324d99867990657eceb62401429cb8c657702 checked 2027-01-01T22:13:38.322Z.
      // Original architect https://afry.com/fi-fi/projektit/leppavaaran-uimahalli SHA d5a87a216f349d99cfca4db5c080a6e70de8e652c45126877537250ca319daf8;
      // completed 2017 professional Betoni p7 https://betoni.com/lehti/wp-content/uploads/sites/4/2017/12/BET1704_66-73.pdf SHA e9e3400cf4cdc14cb43783698024660e0c768e122302178ea90050dd157ad446 explicitly both outdoor terraces.
      // Current city https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/leppavaaran-maauimala SHA 9f524d9daa87ac4d9c5a73b861c50c2d5b94f1a2ead3afe54543e5fa39b1f2f9
      // and current scope of 2026 ongoing works https://www.espoo.fi/fi/uutiset/2026/03/leppavaaran-maauimala-ja-uimahalli-sulkeutuvat-elokuun-alussa SHA 6e58d4b185785ab1749b0ba6c91f9bf6a4b3f2d201d3a562614c07204f5a2428.
      // Same outdoor pool facility, no current opening or postrepair seat/terrace operating guarantee; no indoor transfer.
      {"url":"https://windyday.fi/kahvilat/vaara/","sectionId":"fi-leppavaaran-maauimala","checkedAt":"2027-01-01T22:13:05.129Z","digest":"1ef9af32bc10b917f5a8700052be06436deca965da4146b09ddcbe47927a4c20","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"cafe":true},"amenityNotes":{"cafe":"Leppävaaran uimahallin ja maauimalan yhteydessä toimii Café Vaara. Maauimalan puolella on kahvilan oma ulkoterassi. Maauimala on huollon vuoksi suljettuna kevätkauteen 2027; kahvilaterassin tarkkoja kesän 2027 aukioloaikoja ei ole vahvistettu."}},
      {"url":"https://www.rakennuslehti.fi/2016/05/espoo-sai-uuden-maauimalan-kavijoita-odotetaan-paljon/","sectionId":"fi-leppavaaran-maauimala","checkedAt":"2027-01-01T22:13:41.491Z","digest":"e2fea3403516629ae5be23d49d57d9605eeb18ac00d2d997cf1a108bb3c3f5a9","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Maauimalan ulkoalueelle rakennettiin oma aurinkoterassi oleskelua varten; valmistuneen kohteen kuvauksessa mainitaan aurinkotuolit. Nykyisen huollon jälkeistä kauden 2027 tarkkaa avausta tai tuolien saatavuutta ei ole vahvistettu. Kyseessä on ulkoalue, ei uimahallin sisäinen rentoutumistila."}},
    ]},
  { section: "fi-leppavaaran-uimahalli", name: "Leppävaaran uimahalli",
    code: "049", environment: "indoor", address: "Veräjäpellonkatu 15, 02650 Espoo",
    website: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/leppavaaran-uimahalli",
    entries: [
      { url: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/leppavaaran-uimahalli",
        checkedAt: "2026-12-30T04:21:28.332Z",
        digest: "92077eae5552415c85f6672abb2d1355308d31bb31229dc75c70ed4374053fa8",
        note: "Terapia-altaan Hydrohex-virtuaalivesijumppaan voi osallistua tavallisella pääsylipulla.",
        classGuidance: "Terapia-altaan Hydrohex-virtuaalivesijumppa sisältyy uintimaksuun.",
        amenities: { classes: true } },
    ] },
  { section: "fi-linnanmaan-uimahalli", name: "Linnanmaan uimahalli",
    code: "564", environment: "indoor", address: "Virkakuja 1, 90570",
    website: "https://www.ouka.fi/uimahallit/linnanmaan-uimahalli",
    entries: [

      // The public lead of 27.9.2024 Kaleva identifies Linnanmaa
      // as having no diving areas when opened; the city confirmed
      // completed exact four physical basins 14.1.2025 and current
      // venue inventory matches. Diving club all groups at Raatti.
      // https://www.ouka.fi/uutiset/linnanmaan-uimahalli-ja-peruskorjattu-linnanmaan-liikuntahalli-aukeavat-322025
      // Checked 2027-01-01T13:12:20.960Z, c961ea62808aa0140d2f715f00f14ca6b254661d9bf175bdc78c1a13bd4f0473.
      {url:"https://www.ouka.fi/uimahallit/linnanmaan-uimahalli",sectionId:"fi-linnanmaan-uimahalli",
        checkedAt:"2027-01-01T13:12:20.832Z",digest:"bba37c3779e49cb94ec04f125dbc3ab6314859e20d0dfd421eb364258ac47664",
        negativeProofThrough:"2027-06-30",amenities:{divingTower:false},
        amenityNotes:{divingTower:"Linnanmaan uimahallissa ei ole kiinteää hyppytornia. Kalevan 27.9.2024 julkisen uutiskuvauksen mukaan uuden uimahallin altaiden syvyydet eivät riitä hyppypaikkojen avaamiseen. Kaupungin 14.1.2025 valmistumistiedotteen neljän altaan luettelo vastaa 1.1.2027 tarkistettua nykyistä hallia. Oulun Uinnin uimahyppyryhmät harjoittelevat Raatin uimahallissa. Tieto ei koske altaan reunalta hyppäämisen sääntöjä."}},

      { url: "https://www.ouka.fi/uimahallit/linnanmaan-uimahalli",
        checkedAt: "2026-12-30T04:23:01.664Z",
        digest: "6c14c985cd372bd6fcf461431a0b8298f1c575826c7ba8f8f5fd36a604ff3af8",
        note: "Uima-asun voi kuivata sekä naisten että miesten pukutiloissa.",
        sectionId: "fi-linnanmaan-uimahalli",
        pools: [
          { name: "Pääallas", kind: "lap", length: 25, temperature: [26.7, 26.7] },
          { name: "Monitoimiallas", kind: "leisure", temperature: [30, 30] },
          { name: "Opetusallas", kind: "teaching", temperature: [28, 28] },
          { name: "Lastenallas", kind: "leisure", temperature: [28, 28] },
        ] },
    ] },
  { section: "fi-linnoituksen-uimahalli", name: "Linnoituksen uimahalli",
    code: "075", environment: "indoor", address: "Puistokatu 1, 49400 Hamina",
    website: "https://www.hamina.fi/hyvinvointi-vapaa-aika/liikkuva-hamina/liikuntapaikat-ja-tilat/linnoituksen-uimahalli/",
    entries: [
      { url: "https://www.hamina.fi/hyvinvointi-vapaa-aika/liikkuva-hamina/liikuntapaikat-ja-tilat/linnoituksen-uimahalli/",
        checkedAt: "2026-12-30T04:25:13.475Z",
        digest: "652ae8fe53cc5f5365d8fb10dda167b5db5a78cd28af20d766c1dd032401267f",
        classGuidance: "Voit tehdä virtuaalivesijumppaa omatoimisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-liperin-uimahalli-liprakka", name: "Liperin uimahalli Liprakka",
    code: "426", environment: "indoor", address: "Silmutie 11, 83430 Käsämä",
    website: "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/",
    entries: [
      { url: "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/",
        checkedAt: "2026-12-30T04:25:56.141Z",
        note: "Kertalipun mukana saat PIN-koodin pukuhuoneeseen, uimaan ja kuntosalille. Koodi toimii kaksi tuntia ensimmäisestä käyttökerrasta." },
      // Current exact owner article explicitly lists two basins, BOTH 27 °C,
      // main 25 m with two massage points and toddler basin with slide.
      // The public page has two HTML titles, so keep this manual bounded
      // review rather than weakening the generic fingerprint's identity check.
      // Exact h1 + two relevant visible paragraphs fingerprint at
      // 2027-01-01T11:47:05.303Z: 8f89f08b9f1cb5be07317ae279300ae0fffb73a03ca999b5f2914d53a5d39eee.
      // Municipal PTV corroborates both pools, 27 °C and massage points:
      // https://www.suomi.fi/palvelut/uimahalli-liprakka-liperin-kunta/f06fefa9-ef84-4217-b8c7-3e3e3645721a
      // Checked 2027-01-01T11:46:52.420Z: 891745da4ec27e74adbfb5234be04e2822ea8173271c07f632a01c7054c1258f.
      {url:"https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/",
        checkedAt:"2027-01-01T11:47:05.303Z",sectionId:"fi-liperin-uimahalli-liprakka",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Liperin kunnan 1.1.2027 tarkistetussa allasluettelossa on kaksi 27 °C allasta: 25 m kuntoallas ja tenava-allas. Kuntoaltaassa on kaksi vesihierontapistettä, mutta nykyisessä hallissa ei ole erillistä lämmintä poreallasta tai poreammetta. Tieto ei sulje pois kuntoaltaan vesihierontaa."}},
    ] },
  { section: "fi-lippumaen-uimahalli", name: "Lippumäen uimahalli",
    code: "297", environment: "indoor", address: "Petosentie 8, 70820 KUOPIO",
    website: "https://www.kuopio.fi/kohteet/lippumaen-uimahalli/",
    entries: [
      { url: "https://www.kuopio.fi/kohteet/lippumaen-uimahalli/",
        checkedAt: "2026-12-30T04:25:08.913Z",
        digest: "a30f3f9fb87cbcc9f967e618489f19454dfc8843460966dc8cc55b4fae57e425",
        classGuidance: "Isossa altaassa voi osallistua virtuaalivesijumppaan.",
        amenities: { classes: true } },
    ] },
  { section: "fi-lohja-spa", name: "Lohja Spa",
    code: "444", environment: "indoor", address: "Ylhäntie 1, 09120 Karjalohja",
    website: "https://www.lohjaspa.fi/",
    entries: [
      { url: "https://www.lohjaspa.fi/kylpyla/aukioloajat-hinnat/",
        checkedAt: "2026-12-30T04:22:37.198Z",
        digest: "8bdc34afacb209661d2cd2608dd9eb37f3d8b7e2ad0d20df6d3daffba2b3331b",
        note: "Alle 12-vuotias pääsee kylpylään vain huoltajan seurassa.",
        admission: {
          title: "Kylpylä, 2 h",
          prices: ["Aikuinen 25 €", "Lapsi 4–12 v. 14,50 €", "Perhe (2 aikuista ja 1–2 alle 12-vuotiasta) 58 €", "Eläkeläinen tai opiskelija arkisin ma–pe klo 14–17, 15 €"],
          terms: ["Alle 12-vuotias pääsee kylpylään vain huoltajan kanssa."],
        } },
      { url: "https://www.lohjaspa.fi/kylpyla/altaat-ja-saunat/",
        checkedAt: "2026-12-30T04:22:31.038Z",
        digest: "2a97fd9381cb4d79b850c123ad46b8f248b5109623772cf89aa77d7f8abafe82",
        classGuidance: "Valitse Hydrohex-virtuaalitreeni ja seuraa allasjumppaa altaan vieressä olevalta näytöltä.",
        amenities: { classes: true } },
    ] },
  { section: "fi-loimaan-virkistysuimala-vesihovi", name: "Loimaan virkistysuimala Vesihovi",
    code: "430", environment: "indoor", address: "Kuusitie 1, 32210 Loimaa",
    website: "https://www.vesihovi.fi/",
    entries: [
      { url: "https://www.vesihovi.fi/aukiolojajat-ja-hinnat/",
        checkedAt: "2026-12-30T04:25:14.598Z",
        digest: "964c49127a2bd20bc5bc2e6c5183f85dc990f55d650e7227ce1c8dcb617fad23",
        note: "Lipunmyynti ja sisäänpääsy päättyvät tuntia ennen hallin sulkemista." },
      { url: "https://www.vesihovi.fi/palvelut/",
        checkedAt: "2026-12-30T04:33:36.403Z",
        digest: "4ad565f37e59bb166c57e641e8aa1866234f8d08fe6615b66d362480707c010c",
        classGuidance: "Voit jumpata itsenäisesti isolta näytöltä seurattavien Hydrohex-ohjelmien mukana.",
        amenities: { classes: true } },
    ] },
  { section: "fi-loiske-ahtari", name: "Loiske Ähtäri",
    code: "989", environment: "indoor", address: "Karhunkierros 147, 63920 Inha",
    website: "https://api.lipas.fi/v1/sports-places/613252",
    entries: [
      { url: "https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske",
        checkedAt: "2026-12-30T04:25:56.835Z",
        digest: "9126b3ec422a07c0d756874c4e770e2b1edc059e4a03c79006e663fdff6ac071",
        classGuidance: "Virtuaalivesijumppaa voi tehdä kuntoaltaan matalassa päässä.",
        amenities: { classes: true } },
      // City + bankruptcy estate explicitly warn against misleading
      // websites selling accommodation at the separate, closed hotel.
      // The municipality confirms Loiske remains a separate open pool.
      {url:"https://www.ahtari.fi/index.php/ajankohtaista/1381-aehtaerin-kaupungin-ja-hotelli-mesikaemmenen-konkurssipesaen-tiedote",
        checkedAt:"2027-01-01T08:22:20.040Z",
        digest:"23a9b1e918f51a41f687526b91950d5145768215a22385c0c970d25147cbd005",
        plannedNotice:{from:"2027-01-01",ongoing:true,
          text:"Ähtärin kaupungin ja konkurssipesän tiedotteen 12.6.2026 mukaan viereinen Hotelli Mesikämmen on suljettu eikä tarjoa majoitus- tai ravintolapalveluita. Kaupunki varoittaa harhaanjohtavista varausverkkosivuista. Loiske on erillinen kaupungin uimahalli, jota hotellin sulku ei koske; tarkista uimahallin omat aukioloajat."}},
      // Current city full five named pools and explicit sole designated jumping area deep end starting blocks. Independent actual completed 2024 designer and exact hall
      // https://studiopuisto.fi/work/loiske/ digest 20240eed171f525ee2d2b32fc45f7412bfbbf99ea181740e1275b1279693e084; official 2025 tourism brochure p7 full deep-end
      // view three starting blocks 1/2/3 https://visitahtari.fi/wp-content/uploads/2025/03/Ahtarin-matkailulehti-kesa-talvi.pdf; active LIPAS613252
      // https://api.lipas.fi/v2/sports-sites/613252 May31 2024 same five precise types and reported three 1m apparatus match documented start blocks, not elevated
      // towers. No inference solely from pool depth or blanks.
      // Finished hall launch municipal property manager explicitly visitor pool/changing floor and exclusively technical basement,
      // https://yle.fi/a/74-20089773 digest 1e5098164721627af41bca0f08e93c537111ea6b9a63990f7005d2a075853636; current exact full owner visitor rooms.
      // Separate current public city gym room Lukiontie 4a https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/liikuntahalli
      // digest 223f848b9eb1fc9143ee2e90dbd06393769a04318d307588896bc6f0874b8512; independent Bodyplace Yrittajantie7 https://www.bodyplace.fi/
      // digest e8426ae55fa94a23851dbb1f94a4a7fb7590ec8ac4048d9bb4d85bbe3eeb6701. Exact no ordinary gym within current hall building only.
      {"url":"https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske","sectionId":"fi-loiske-ahtari","checkedAt":"2027-01-01T17:50:00.000Z","digest":"9126b3ec422a07c0d756874c4e770e2b1edc059e4a03c79006e663fdff6ac071","scoped111Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false,"gym":false},"amenityNotes":{"divingTower":"Loiskeen nykyisessä uimahallissa ei ole erillistä kiinteää hyppytornia. Kaupungin allaskuvauksen mukaan kuntoaltaan syvässä päädyssä on lähtötelineet, joista saa hypätä radalla 1. Turvallisuusohjeet rajoittavat hyppäämisen kuntoaltaan syvään päähän; noudata uimavalvojan ohjeita. Ei käyttöaikatakuuta.","gym":"Loiskeen nykyisessä uimahallirakennuksessa ei ole erillistä yleisölle tarkoitettua omatoimista kuivakuntosalia. Uimahallin kävijätilat ovat allas-, sauna-, pukeutumis- ja pesutiloja; kellari on tekninen tila. Kaupungin erillinen liikuntahalli on Lukiontiellä ja Bodyplace-kuntosali Yrittäjäntiellä. Vesijumppa ja kuntouinti kuuluvat Loiskeen omaan tarjontaan; kyseessä ei ole viereisen hotellin tai muiden palvelujen arvio."}},
      // Exact current municipal Loiske public building and independent completed Studio Puisto whole 2024 actual visitor-room floorplan, same distinct construction
      // footprint. New current municipality explicitly same adjacent separate bowling café Karhunkierros149 operational Jan2027, direct city+hotel bankruptcy
      // administrator confirms hotel no public restaurant, separate still operational bowling and Loiske. Preserve all prior pool/gym/classes and separate venue facts,
      // no price or access claim. https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/keilahalli SHA
      // 1f4af5d045476cbab8f36bf3aebfac4cd13fee7beb9a2245cbc5ca28492a4dfd;
      // https://www.ahtari.fi/index.php/ajankohtaista/1381-aehtaerin-kaupungin-ja-hotelli-mesikaemmenen-konkurssipesaen-tiedote SHA
      // 23a9b1e918f51a41f687526b91950d5145768215a22385c0c970d25147cbd005 Current city full five named pools and explicit sole designated jumping area deep end starting
      // blocks. Independent actual completed 2024 designer and exact hall https://studiopuisto.fi/work/loiske/ digest
      // 20240eed171f525ee2d2b32fc45f7412bfbbf99ea181740e1275b1279693e084; official 2025 tourism brochure p7 full deep-end view three starting blocks 1/2/3
      // https://visitahtari.fi/wp-content/uploads/2025/03/Ahtarin-matkailulehti-kesa-talvi.pdf; active LIPAS613252 https://api.lipas.fi/v2/sports-sites/613252 May31
      // 2024 same five precise types and reported three 1m apparatus match documented start blocks, not elevated towers. No inference solely from pool depth or blanks.
      {"url":"https://www.ahtari.fi/index.php/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli-loiske","sectionId":"fi-loiske-ahtari","checkedAt":"2027-01-01T19:37:00.000Z","digest":"9126b3ec422a07c0d756874c4e770e2b1edc059e4a03c79006e663fdff6ac071","scoped118Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Ähtärin Loiskeen omassa uimahallirakennuksessa (Karhunkierros 147) ei ole omaa kahvilapalvelua. Viereisen kaupungin keilahallin kahvio (Karhunkierros 149), hotellin erikseen päättynyt ravintolatoiminta ja matkailualueen muut palvelut ovat erillisiä."}},
    ] },
  { section: "fi-loyly-helsinki", name: "Löyly",
    code: "091", environment: "indoor", address: "Hernesaarenranta 4, Helsinki",
    website: "https://www.loylyhelsinki.fi/yleinensauna",
    entries: [
      { url: "https://www.loylyhelsinki.fi/info",
        checkedAt: "2026-12-30T04:24:14.077Z",
        correctedAddress: "Hernesaarenranta 4, 00150 Helsinki" },
      { url: "https://www.myhelsinki.fi/fi/vieraile/helsinki-opas/esteettomia-ravintoloita-helsingissa/",
        checkedAt: "2027-01-01T04:27:01.037Z",
        digest: "e3d781d54a555d332d0343ed3b51fb85527b687223e87a6d395361e3c4df1b14",
        amenityNotes: { accessible: "Löylyn saunoja ei ole suunniteltu esteettömiksi. Ravintola ja terassi ovat esteettömiä, wc esteetön. Kysy saunan ja meriuinnin kulkureiteistä suoraan Löylystä." },
        amenities: { accessible: false } },
    ] },
  { section: "fi-luoto-kuopio", name: "Luoto Kuopio",
    code: "297", environment: "indoor", address: "Kuopio",
    website: "https://www.luotokuopio.fi/fi/tilat-ja-palvelut",
    entries: [
      { url: "https://www.luotokuopio.fi/fi/saunan-aukioloajat-ja-hinnasto",
        checkedAt: "2026-12-30T04:25:16.183Z",
        correctedAddress: "Makasiininkatu 5, 70100 Kuopio" },
    ] },
  { section: "fi-luumaen-palvelukeskuksen-allasosasto", name: "Luumäen palvelukeskuksen allasosasto",
    code: "441", environment: "indoor", address: "Patteritie 7, 54500 Taavetti",
    website: "https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto",
    entries: [
      // Exact complete Mäntykoti service centre offering and pool separate visitor scope.
      // https://www.luumaki.fi/fi/palvelut/palvelukeskus
      // 2027-01-01T14:38:45.309Z b4bd5fd503c7593ef6004fdeacef1bea27c3308691a29a919ac77acbdac3fb8f
      // https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto
      // 2027-01-01T14:38:45.358Z 9b063b936594531ab3cba0d33ec10ab4640f75331e4969c256aa1ca299e008e7
      // https://www.luumaki.fi/fi/palvelut-ja-asiointi/palvelupaikat/taavettihalli
      // 2027-01-01T14:38:45.384Z cefc0c7b6bb9b716b83fd25f93f4a8bebf3eade34003debd4fe457134bd12392
      {url:"https://www.luumaki.fi/fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/kuntosalit",sectionId:"fi-luumaen-palvelukeskuksen-allasosasto",
        checkedAt:"2027-01-01T14:38:45.259Z",digest:"a612ab5b11c22fe33ab49515883ba6821067e81df3a9f31e1eeb75b47a497056",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan palvelukeskuksen ja liikuntapaikkojen kuvauksissa Mäntykodin allasosaston yleisöuintiin ei kuulu omaa yleisön omatoimikuntosalia. Kunnan kuntosalit sijaitsevat Taavettihallissa (Urheilukuja 1) ja Kangasvarren koululla (Suoanttilantie 166). Tämä ei rajoita allasosaston omatoimivesijumppaa."}},
      { url: "https://www.luumaki.fi/fi/palvelut/palvelukeskus/allasosasto",
        checkedAt: "2026-12-30T04:25:15.517Z",
        digest: "9b063b936594531ab3cba0d33ec10ab4640f75331e4969c256aa1ca299e008e7",
        classGuidance: "Valitse näytöltä vesijumppaohjelma ja harjoittele itsenäisesti. Ohjattuja vesijumpparyhmiä ei tällä hetkellä järjestetä.",
        amenities: { classes: true } },
    ] },
  { section: "fi-malmin-uimahalli", name: "Malmin uimahalli",
    code: "091", environment: "indoor", address: "Pekanraitti 14, 00700 Helsinki",
    website: "https://www.urheiluhallit.fi/hallit/malmi/",
    entries: [
      { url: "https://www.urheiluhallit.fi/hallit/malmi/",
        checkedAt: "2026-12-30T04:21:32.242Z",
        digest: "ca6ff7223fad857d79a1a5ed7a133d34dfd5233c5a7648b68d9da77ee389013f",
        classGuidance: "Virtuaalivesivoimistelussa harjoittelet omatoimisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-mantan-uimahalli", name: "Mäntän uimahalli",
    code: "508", environment: "indoor", address: "Miinanpellonpolku 4, 35800 Mänttä",
    website: "https://api.lipas.fi/v1/sports-places/505912",
    entries: [
      // Current comprehensive municipal gym directory explicitly lists two
      // city gyms and separately named commercial operators. City facility
      // pages identify Parkkivuori Hopunmäentie15, Kolho Postitie2A,
      // pool Miinanpellonkatu4. Separate gym provider/visitor addresses.
      // Parkkivuori 2027-01-01T14:18:52.381Z 57cb8925e4244378fccba92a938ab87fe9d3e6fe25fb0875220e8e28e1d5e9f7
      // https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/liikuntapaikat/parkkivuoren-ulkoilupuisto/
      // Kolho 2027-01-01T14:19:29.554Z bd46520656a3b88fa3be684fca66ac6ba28e5b5692e45764439cdcaac58519dc
      // https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/liikuntapaikat/kolho-liikuntapaikat/
      // Owner pool 2027-01-01T14:18:53.151Z 15c7d3d3b94d2cf33ea1aad95cb97032eeb8894a794fc7bbc62a7737a5993500
      // https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/
      // https://www.lhk-liike.fi/kuntosali Koneenhoitajankatu6
      // https://visittaidekaupunki.fi/nae_ja_koe/vapaa-aikakeskus-topina-center/ Paavonkuja1
      // Checked 2027-01-01T14:20:44.891Z 019468c60067efc3754ed2ab64f6764d5a22ac6dee8b83bd6fb2b0331ed9c5dd
      // Private physiotherapy practice Tehtaankatu6 independently named.
      // No claim about its current visitor hours or other independent gyms.
      { url:"https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/liikuntapaikat/kuntosalit/",sectionId:"fi-mantan-uimahalli",
        checkedAt:"2027-01-01T14:18:52.343Z",digest:"9359993e8566177b2cd42e3ed8e237f351c8495cd9d1f2cda1212e4d25cdb88c",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin kuntosalipalvelun luettelossa 1.1.2027 kaupungin salit ovat Parkkivuoren urheilutalolla (Hopunmäentie 15, Vilppula) ja Kolhossa (Postitie 2A). Mäntän uimahallilla, Miinanpellonkatu 4, ei ole omaa yleisön kuntosalia. Luettelossa mainitut yksityiset kuntosalitoimijat ovat erillisiä kohteita. Tarkista kuntosalin omat käyttöehdot. Tieto ei ota kantaa mahdollisiin muihin huonetiloihin."}},
      // Current exact municipality Finnish/English full facility
      // inventory lists lap, wellness/therapy with massage showers and
      // children's pool (slide and fixed platform separate structures).
      // Active LIPAS505912 event 2024-09-11 total344 m²=250+54+40,
      // same three exact basin types, ordinary 27/29/27 °C. Not a
      // claim there are no hydro-massage showers.
      {url:"https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",
        sectionId:"fi-mantan-uimahalli",checkedAt:"2027-01-01T12:27:37.218Z",
        digest:"15c7d3d3b94d2cf33ea1aad95cb97032eeb8894a794fc7bbc62a7737a5993500",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Mänttä-Vilppulan kaupungin nykyisen halliesittelyn ja LIPASin 1.1.2027 tarkistettujen allastietojen perusteella hallissa on kolme allasta: 25 m:n kuntouintiallas (rekisterissä 27 °C), hyvinvointi-/terapia-allas hierovine suihkuineen (29 °C) sekä lastenallas (27 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole; hyvinvointialtaassa on hierovat suihkut."}},
      { url: "https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",
        checkedAt: "2026-12-30T04:24:14.084Z",
        correctedAddress: "Miinanpellonkatu 4, 35800 Mänttä" },
    ] },
  { section: "fi-martinlaakson-uimahalli", name: "Martinlaakson uimahalli",
    code: "092", environment: "indoor", address: "Martinlaaksonkuja 2, 01620 VANTAA",
    website: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/martinlaakson-uimahalli",
    entries: [
      // City-wide complete comparative five-hall basin description and
      // exact current Martinlaakso hall page agree on two ordinary basins.
      // Exact hall page checked 2027-01-01T12:13:30.615Z,
      // digest 4ef6a2b09354a9bf922c984541cb26246b5e9663a62e196bf4202b61da900a49.
      // Active LIPAS v2 505902 event 2026-01-27 total322 m² =250+72,
      // current 25 m lap/12 m teaching basins at 28/29 °C.
      {url:"https://www.vantaa.fi/fi/vapaa-aika-ja-harrastukset/liikunta-ja-ulkoilu/sisaliikuntatilat",
        sectionId:"fi-martinlaakson-uimahalli",checkedAt:"2027-01-01T12:13:31.051Z",
        digest:"051ee91c494dc03cc445708a742741475a7dbd20d6effb7cab7fda77e2dac89e",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Vantaan kaupungin nykyisten hallien allasluettelon ja LIPASin 1.1.2027 tarkistetun allasluettelon mukaan Martinlaakson uimahallissa on kaksi allasta: 25 m:n isoallas (28 °C) ja opetusallas (29 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/martinlaakson-uimahalli",
        checkedAt: "2026-12-30T04:22:54.082Z",
        digest: "4ef6a2b09354a9bf922c984541cb26246b5e9663a62e196bf4202b61da900a49",
        note: "Isoon altaaseen johtavat loivat portaat, joissa on käsijohteet kummallakin puolella." },
    ] },
  { section: "fi-matinkylan-uimahalli", name: "Matinkylän uimahalli",
    code: "049", environment: "indoor", address: "Tynnyritie 6, 02230 Espoo",
    website: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/matinkylan-uimahalli",
    entries: [
      { url: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/matinkylan-uimahalli",
        checkedAt: "2026-12-30T04:21:31.854Z",
        digest: "52f56e01a544af347a5c77d45dce4fbf88d985c714d734ee71d23cb986556ae8",
        note: "Sovi yksityisen pukuhuoneen käytöstä etukäteen uimahallin henkilökunnan kanssa.",
        sectionId: "fi-matinkylan-uimahalli",
        pools: [
          { name: "Pääallas", kind: "lap", length: 50, lanes: 8, temperature: [27, 27] },
        ],
        classGuidance: "Terapia-altaan Hydrohex-virtuaalivesijumppa sisältyy uintimaksuun.",
        amenities: { classes: true } },
      // Same adopted council minutes explicitly say Matinkylä was built
      // without the deep platform-bearing basin. Completed contractor
      // confirms exactly five installed basins; current city inventory
      // lists the same five, all physically corroborated by completed
      // main-deck photography (LPV and Lujatalo).
      // https://saipu.fi/referenssit/matinkyl-n-uimahalli-espoo/
      // Reviewed 2027-01-01T10:44:07.008Z: e8d2ca7440cb153ac9df7ad3b8ac2fe57888e82b97cea35b0e700bd14b7986c4
      // Current exact operator inventory, 2027-01-01T10:44:09.046Z:
      // 439a701d688854ab6641f18acbc5dd74129cc42d00b4d68364a2ff991213d779
      {url:"https://espoo.oncloudos.com/cgi/DREQUEST.PHP?id=20261606-3&page=meetingitem",
        checkedAt:"2027-01-01T10:42:31.155Z",digest:"0f1bc2a890e9d0a9e963c06c703f17af8505aaee0e13ed9ecb86d52f97a35b6b",
        sectionId:"fi-matinkylan-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{divingTower:false},
        amenityNotes:{divingTower:"Espoon liikunta- ja hyvinvointilautakunnan 5.2.2026 pöytäkirja vahvistaa, että Matinkylän uimahalli rakennettiin ilman syvää hyppytasoallasta. Urakoitsijan ja kaupungin 1.1.2027 tarkistetut viiden altaan luettelot vastaavat toisiaan. Kiinteää hyppytornia ei ole nykyisissä tiloissa; tieto ei koske lähtötelineiden tai altaan reunalta hyppäämisen sääntöjä."}},
    ] },
  { section: "fi-meri-porin-uimahalli", name: "Meri-Porin uimahalli",
    code: "609", environment: "indoor", address: "Mustalammentie 14, 28800 Pori",
    website: "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/meri-porin-uimahalli/",
    entries: [
      { url: "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/meri-porin-uimahalli/",
        checkedAt: "2026-12-30T04:23:10.585Z",
        digest: "12d3820637ec3fc155bedf5eda919b58026c371b1a4d31ad0b2964a3c93a944e",
        note: "Vaikka uintilippujen myynti päättyy tuntia ennen sulkemista, kassalta voi ostaa sarjakortteja hallin sulkemiseen asti." },
    ] },
  { section: "fi-merimaskun-rantamakasiini-naantali", name: "Merimaskun Rantamakasiini",
    code: "529", environment: "indoor", address: null,
    website: "https://www.rantamakasiini.fi/",
    entries: [
      { url: "https://www.rantamakasiini.fi/",
        checkedAt: "2026-12-30T04:25:56.438Z",
        digest: "a7f99a7f26badf4283062893955c405324c53de3868d8b3cc873a5aa8b0bca6a",
        amenities: { cafe: true, relaxArea: true },
        amenityNotes: { relaxArea: "Saunan yhteydessä on terassi." } },
    ] },
  { section: "fi-monitoimikeskus-virtaalan-uima-allas", name: "Monitoimikeskus Virtaalan uima-allas",
    reservationOnly: true,
    code: "697", environment: "indoor", address: "Koulutie 4, 88400 Ristijärvi",
    website: "https://www.ristijarvi.fi/matkailu-ja-vapaa-aika/retkeily-hiihto-ja-maastopyoraily/monitoimikeskus-virtaala",
    entries: [
      { url: "https://www.suomi.fi/palvelut/terapia-ja-vesiliikunta-allas-ristijarven-kunta/a4a244e0-964b-40ae-b3d5-7817a58e026d",
        checkedAt: "2026-12-30T04:22:01.910Z",
        digest: "f564ae522c1e6c101ad567c14a51b03bf861252ef3655cb0d7071a30776222d7",
        inventory: [],
        sectionId: "fi-monitoimikeskus-virtaalan-uima-allas",
        pools: [
          { name: "Terapia- ja vesiliikunta-allas", kind: "leisure", add: true, temperature: [29, 29] },
        ] },
    ] },
  { section: "fi-muhoksen-uimahalli", name: "Muhoksen uimahalli",
    code: "494", environment: "indoor", address: "Veturitie 7, 91500 Muhos",
    website: "https://api.lipas.fi/v1/sports-places/505909",
    entries: [
      // Town indoor facility directory and annual senior-access products
      // explicitly distinguish the pool and Tähtiareena gym at Muhostie5.
      // Current municipal pool address Veturitie9; active LIPAS505909
      // retains earlier Veturitie7 for the same named municipal hall.
      // Owner pool reviewed 2027-01-01T14:18:53.809Z 4dc5b68652f977a26dabc74ea47cf439d2a950fe8c53dd5dac8cb4aa84e13108
      // https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/
      // Exact indoor facilities 2027-01-01T14:18:53.763Z d57b5c11777a24e06459ef0b7018c41c0b2f9c8700df6ebcc364db418614a653
      // https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sisaliikuntatilat/
      // Dec2026 holiday service distinction 2027-01-01T14:18:53.848Z b63b4291caa46870b1a84b04be6b9ff8a85ec180f0a717ea158884a6d0b2b00d
      // https://muhos.fi/ajankohtaista/kunnan-palvelut-vuodenvaihteessa-2/
      // Separate private operator LaiffiGym at Valtatie21, current
      // https://laiffigym.fi/ 2027-01-01T14:18:54.636Z 20171a5c2a4e1c141a0c44b7310ee00b7724f544173f7c867747dd02135bcf46
      { url:"https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/",sectionId:"fi-muhoksen-uimahalli",
        checkedAt:"2027-01-01T14:18:53.475Z",digest:"85f416f566bce92a6dd919fef69e7bb553a77cd44875307ada7c49b02eaf06b1",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan liikuntapaikkaluettelon, sisäliikuntatilojen ja erillisten kuntosalikäyttöoikeuksien perusteella 1.1.2027 Muhoksen uimahallissa ei ole omaa yleisön kuntosalia. Kunnan kuntosali sijaitsee Tähtiareenalla (Muhostie 5); uimahallin osoite kunnan mukaan on Veturitie 9. Tarkista salin omat käyttöehdot. Tieto ei koske muita rakennuksia tai mahdollisia muita huonetiloja."}},
      { url: "https://muhos.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/",
        checkedAt: "2026-12-30T04:25:56.506Z",
        digest: "4dc5b68652f977a26dabc74ea47cf439d2a950fe8c53dd5dac8cb4aa84e13108",
        classGuidance: "Voit harjoitella itsenäisesti virtuaalivesijumpan ohjeiden mukaan.",
        amenities: { classes: true } },
    ] },
  { section: "fi-mustan-sauna-raahe", name: "Mustan Sauna",
    code: "678", environment: "mixed", address: "Pikkulahti, Raahe",
    website: "https://mustansauna.fi/",
    entries: [
      // City decision identifies the exact Pikkulahti ice hole maintained
      // by the municipality and new changing rooms managed by Mustan Sauna.
      // https://raahe10.oncloudos.com/cgi/DREQUEST.PHP?id=2025640-13&page=meetingitem
      // Reviewed 2027-01-01T12:58:22.070Z, 1b9d03ddf4624220c88d37ded8edad59589a80dfb170a0d7037ce4cfed294ccd.
      // City tourism corroborates exact same winter swimming location.
      // This current city warning concerns swimming, not sauna/changing-room access.
      { url:"https://www.liikkuvaraahe.fi/ajankohtaista/avantouinti-kielletty-oisin-klo-2300-500",
        sectionId:"fi-mustan-sauna-raahe",checkedAt:"2027-01-01T12:58:21.842Z",
        digest:"5a9953b6553e0a09226d4bc3cf0472b76e1eb2d872a40bbcc476a80fa19c7efc",
        plannedNotice:{from:"2026-11-27",ongoing:true,
          text:"TURVALLISUUS: Raahen kaupungin 27.11.2026 tiedotteen (päivitetty 17.12., tarkistettu 1.1.2027) mukaan Pikkulahden avannossa käynti on ehdottomasti kielletty joka yö klo 23–05 tehokkaiden pumppujen ollessa käynnissä. Päivällä avantoa ylläpitäviä pulputtimia ei tarvitse sammuttaa. Kausirannekkeen pukutilojen käyttö 24/7 ei tarkoita uintilupaa öisin. Tarkista kaupungin ajantasainen ohje."} },
      { url: "https://visitraahe.fi/mustan-sauna-ja-avantouinti",
        checkedAt: "2026-12-31T23:48:08.478Z",
        digest: "0477841be12292aae425f5ad4416874cc3303af0e49da8b8b6f3d86178aa8488",
        amenityNotes: { accessible: "Raahen kaupungin matkailusivu merkitsee kohteen esteettömäksi. Lauteille ja uintipaikkaan siirtymisen yksityiskohtaisia järjestelyjä ei ole vahvistettu; tarkista ne saunalta." },
        amenities: { accessible: true } },
      // Current owner complete current rooms and sea swimming; exact completed supplier https://cihaus.fi/mustan-sauna/ digest
      // 9400deb967181a8bc07444088fbf178044c59071385bf687d1099f180823e92c; adopted municipal decision distinguishes old changing building reserved for separate private
      // events https://raahe10.oncloudos.com/cgi/DREQUEST.PHP?id=2025640-13&page=meetingitem digest 1b9d03ddf4624220c88d37ded8edad59589a80dfb170a0d7037ce4cfed294ccd;
      // current exact municipality tourism https://visitraahe.fi/mustan-sauna-ja-avantouinti 0477841be12292aae425f5ad4416874cc3303af0e49da8b8b6f3d86178aa8488. Existing
      // safety notice untouched.
      {"url":"https://mustansauna.fi/","sectionId":"fi-mustan-sauna-raahe","checkedAt":"2027-01-01T17:29:00.000Z","digest":"dca201cbf0c3a2a0059a860f45062aec2a50287dbbabe4c75aef4513a596e5fa","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Mustan uuden yleisen saunarakennuksen tiloihin kuuluu yhteissauna, kaksi pukutilaa suihkuineen ja WC. Tässä yleisessä saunassa ei ole itsenäistä sisäkuntosalia; erillinen vanha tila on kaupungin päätöksen mukaan tarkoitettu yksityistilaisuuksiin ja kokouksiin.","hotTub":"Mustan uuden yleisen saunarakennuksen ja Pikkulahden nykyisessä yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonmeressä; noudata voimassa olevia uintirajoituksia. Erillinen vanha yksityistilaisuustila ei kuulu tähän tietoon."}},
      // Current exact owner whole rooms previously native 1.1 at 17:29 above; current same building supplier https://cihaus.fi/mustan-sauna/ SHA 9400deb967181a8bc07444088fbf178044c59071385bf687d1099f180823e92c.
      // New specific city 30.10.2026 direct independent complete separate pavilion tender explicitly locates cafe/kiosk/terrace outside Mustan ordinary sauna building which it names separately. No current pavilion opening or broader beach scope.
      {"url":"https://www.raahe.fi/ajankohtaista/haluatko-rakentaa-raaheen-uuden-vesiurheilun-ja-matkailun-vetonaulan","sectionId":"fi-mustan-sauna-raahe","checkedAt":"2027-01-01T21:31:11.334Z","digest":"7361d9f29b30d429ad8c23bd450e7c16b477d9ec89b6af60ecb0260667932d50","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Mustan yleisen saunarakennuksen omissa tiloissa (sauna, kaksi pukutilaa suihkuineen ja WC) ei ole varsinaista kahvilaa tai kioskia. Pikkulahden erillisen rantapaviljongin kioski-/kahvilatila kuuluu kaupungin erilliseen toimintahakuun; sen aukioloa tai palveluntarjoajaa ei ole vahvistettu tässä saunatiedossa."}},
    ] },
  { section: "fi-mustajarven-rantasauna", name: "Mustajärven rantasauna",
    code: "400", environment: "outdoor", address: "Padontie 822, 23800 Laitila",
    website: "https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/uimarannat/",
    entries: [
      { url: "https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/uimarannat/",
        checkedAt: "2026-12-30T04:25:09.582Z",
        digest: "3dc03644b2ad678d67189c424dd5049aac6832a1b7213619e7bb299867579296",
        amenities: { cafe: true } },
      // Municipal adopted exact plan2 May16 2023 whole one sauna, 2 changing, accessible WC, wash point, small terrace; decision selected plan2 not alternative plan3
      // https://laitila.cloudnc.fi/fi-FI/Toimielimet/Tekninen_valiokunta/Kokous_2792023/Mustajarven_rantasaunan_muutos_esteettom(15884). Current city exact Padontie822
      // confirms completed late2024 and current Sept26–May27, jetty/lake/kiosk/grill https://www.laitila.fi/kulttuuri-ja-vapaa-aika/liikunta/uimarannat/ digest
      // 3dc03644b2ad678d67189c424dd5049aac6832a1b7213619e7bb299867579296. No access/other equipment inference.
      {"url":"https://laitila.cloudnc.fi/download/noname/%7B8df6b9e9-09cd-4dd4-bf19-fd32decf9e7e%7D/292166","sectionId":"fi-mustajarven-rantasauna","checkedAt":"2027-01-01T16:43:00.000Z","digest":"d9c5f46c04d3ebbf0dd8318541ed163a1e9948fbe2810f483eeaa62b34e8b5c1","scoped108Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Mustajärven yleisessä rantasaunarakennuksessa ei ole sisäkuntosalia. Rannalla on muuta ulkovarustusta ja grilli.","hotTub":"Mustajärven yleisessä rantasaunassa ei ole erillistä lämmintä poreallasta. Saunan jälkeen uinti tapahtuu järvessä."}},
    ] },
  { section: "fi-mustasaaren-uimahalli", name: "Mustasaaren uimahalli",
    code: "499", environment: "indoor", address: "Torgvägen 2, 65610 Korsholm",
    website: "https://korsholm.fi/valfard/simhall",
    entries: [
      { url: "https://mustasaari.fi/hyvinvointi/uimahalli/poikkeavat-aukioloajat",
        checkedAt: "2026-12-30T04:25:17.959Z",
        digest: "27168c02cc69dadeb2ca60436c86982edce82ce8ac3083715c64d702f53daf93",
        note: "Lipunmyynti päättyy tuntia ennen hallin sulkemista ja altaat suljetaan puoli tuntia ennen sulkemista." },
      { url: "https://mustasaari.fi/hyvinvointi/uimahalli",
        checkedAt: "2026-12-30T04:33:59.130Z",
        digest: "2cf56f938d0c3aed97e444311abea5da555ab320ec089dfd4b3d54313da2be70",
        classGuidance: "Voit seurata virtuaalivesijumppaa 25 metrin altaan näytöltä vesijumpparyhmien vuorojen ulkopuolella.",
        amenities: { classes: true } },
    ] },
  { section: "fi-muuramen-uimahalli", name: "Muuramen uimahalli",
    code: "500", environment: "indoor", address: "Mäkeläntie 10, 40950 Muurame",
    website: "https://www.muurame.fi/palvelut/uimahalli-kuntosali-aallotar/",
    entries: [
      { url: "https://www.muurame.fi/palvelut/uimahalli-kuntosali-aallotar/",
        checkedAt: "2026-12-30T04:24:16.126Z",
        correctedAddress: "Nisulantie 5, 40950 Muurame" },
    ] },
  { section: "fi-myllysaaren-sauna-lappeenranta", name: "Myllysaaren sauna",
    code: "405", environment: "mixed", address: "Myllysaarenpolku 45, 53100 Lappeenranta",
    website: "https://livelife.fi/sauna-avanto/",
    entries: [
      { url: "https://livelife.fi/sauna-avanto/yleisovuorojen-aukioloajat/",
        checkedAt: "2026-12-30T04:24:44.082Z",
        retireNotes: ["26.12. klo 9–11 sekavuoro, 11–13 naiset, 15–17 miehet, 17–21 sekavuoro.", "13.12. turvesauna klo 16–21 vain ennakkovarauksella (info@livelife.fi); yleinen vuoro klo 9–12."] },
      // Current operator full sauna/puku/shower/terrace/grill; municipality exact 2024 handover https://www.lappeenranta.fi/fi/palvelupaikat/myllysaaren-sauna digest
      // af4bb5926f10f81c3cd00f929c837a6d3832ffe15b7d2033dd977ba2a66b1036; independent municipal sport director explicitly only one sauna and wash/changing
      // https://www.esaimaalehtiartikkelit.fi/2016/12/myllysaaren-sauna-kaipaa-jasper-paakkosta/ digest
      // a18109deb3d8a520deb48e88c1191918064b2f69489eea7a826f5d76cb0f8b53; current same building after handover Yle https://yle.fi/a/74-20092747 digest
      // 15e0269aff696b9972f7a69bd39f236b0e523bd11e9b87369ffba075cd5bf479. Preserve other guided owner treatments, terrace, city park sports.
      {"url":"https://livelife.fi/sauna-avanto/","sectionId":"fi-myllysaaren-sauna-lappeenranta","checkedAt":"2027-01-01T17:14:00.000Z","digest":"6607d909895d538192a90279fdfd8f154516fdecb16f68a3081b8a80f1735b4e","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Myllysaaren yleisen rantasaunan omassa saunarakennuksessa ei ole itsenäistä sisäkuntosalia. Myllysaaren ulkokuntoilu- ja muut liikuntapaikat ovat erillisiä.","hotTub":"Myllysaaren yleisen rantasaunan yhteydessä ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu Saimaassa, eivätkä uimalan erilliset palvelut sisälly tähän tietoon."}},
      // Current exact sauna owner describes sausage and soft-drink sales for
      // terrace grilling and own snacks; city tourism distinguishes the beach
      // cafe from the sauna: https://www.visitlappeenranta.fi/fi/Nae-ja-koe/Seikkailuja-isoille-ja-pienille/Myllysaari
      // SHA 2c6435cfcc0f314c2546196b6722a25127df845a353a3ec94fac0729fd321e78;
      // regional exact sauna scope https://gosaimaa.com/myllysaaren-sauna/
      // SHA 266eca2828d7a67bfef1d24331a4f7bd2febbef80dcf20626cefd8f2d9845b80.
      { url:"https://livelife.fi/sauna-avanto/",sectionId:"fi-myllysaaren-sauna-lappeenranta",checkedAt:"2027-01-01T20:37:42.628Z",digest:"6607d909895d538192a90279fdfd8f154516fdecb16f68a3081b8a80f1735b4e",withdrawLegacyFoodSaleCafe:true },
    ] },
  { section: "fi-myyrmaen-uimahalli", name: "Myyrmäen uimahalli",
    code: "092", environment: "indoor", address: "Myyrmäenraitti 4, 01600 VANTAA",
    website: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/myyrmaen-uimahalli",
    entries: [
      { url: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/myyrmaen-uimahalli",
        checkedAt: "2026-12-30T04:22:55.594Z",
        digest: "bf508805a7f88b5d435c26e7b3220426ad933c7957a6466fbc7a85b7c2353e93",
        note: "Opetusaltaaseen johtaa loiva luiska, jonka molemmilla puolilla on käsijohteet. Porealtaaseen pääsee allashissillä tai loivia portaita pitkin.",
        classGuidance: "Terapia-altaassa voit jumpata itsenäisesti näytöltä seurattavan virtuaalivesijumpan mukana.",
        amenities: { classes: true } },
    ] },
  { section: "fi-naantalin-kylpyla", name: "Naantalin kylpylä",
    code: "529", environment: "mixed", address: "Matkailijantie 2, 21100 Naantali",
    website: "https://www.naantalispa.fi/kylpylan-altaat/",
    entries: [
      { url: "https://www.naantalispa.fi/kylpylan-altaat/",
        checkedAt: "2026-12-30T04:25:17.919Z",
        digest: "fcb1e9d0f1af5b7967919c250be048b097afe666acb2eba47ee24f02251636c1",
        note: "Sekä liikunta- että terapia-altaassa voi harjoitella omatoimisesti Hydrohex-virtuaaliohjauksessa.",
        classGuidance: "Hydrohex-virtuaalivesijumppaa voi tehdä omaan tahtiin kahdessa altaassa, joista toinen on terapia-allas.",
        amenities: { classes: true } },
    ] },
  { section: "fi-nakkilan-verstaan-avantosauna", name: "Nakkilan Verstaan avantosauna",
    code: "531", environment: "mixed", address: "Pyssykankaantie 170, Nakkila",
    website: "https://nakkila.fi/tapahtuma/avanto-ja-savusauna-3/",
    entries: [
      { url: "https://www.nakkilanverstas.fi/savusauna",
        checkedAt: "2026-12-30T07:17:47.529Z",
        digest: "ed9bdbb71f8e89c23ceae63846bdf52ec422e4dcf62f5b0c62d21d658d59a300",
        amenityNotes: { hotTub: "Yksityisvaraukseen voi lisätä yhden tai kaksi paljua. Yhteen mahtuu noin 6–8 henkilöä." },
        amenities: { hotTub: true },
        priorListing: { url: "https://nakkila.fi/tapahtuma/avanto-ja-savusauna-3/", checkedAt: "2026-12-12T05:24:00.000Z" },
        priorAdmission: {
          url: "https://nakkila.fi/tapahtuma/avanto-ja-savusauna-3/",
          checkedAt: "2026-12-12T05:24:00.000Z",
          title: "Avantosaunavuoro",
          prices: ["10 €/hlö (sekavuoro, max 10 hlö/vuoro)"],
          terms: ["Maksu Verstaan Ravintolan tiskillä ennen vuoroa."],
        },
        admission: {
          title: "Avantosaunavuoro joulukuusta maaliskuuhun",
          prices: ["Sekavuoro 10 €/hlö, enintään 10 henkilöä"],
          terms: ["Varaa vuoro tapahtumasivulta. Maksa Verstaan ravintolan tiskillä ennen vuoron alkua. Ilmoita peruutuksesta viimeistään 24 tuntia ennen vuoroa."],
        },
        retireNotes: ["Vuoropäiviä/kellonaikoja ei ole vahvistettu kunnan sivulla (lähteissä ristiriita) — tarkista ylläpitäjältä."] },
    ] },
  { section: "fi-narpion-uimahalli", name: "Närpiön uimahalli",
    code: "545", environment: "indoor", address: "Simhallsvägen 3, 64230 Närpiö as",
    website: "https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/uimahalli/",
    entries: [
      { url: "https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/uimahalli/",
        checkedAt: "2026-12-30T04:25:18.430Z",
        digest: "4267e0333cbe879d7dfe47c36e8bc50f76b5259a6f5f562d1eee9ef80730349d",
        classGuidance: "Virtuaalivesijumppaan voi osallistua omatoimisesti itselle sopivaan aikaan.",
        amenities: { classes: true } },
    ] },
  { section: "fi-niemenkylan-maauimala", name: "Niemenkylän maauimala",
    code: "301", environment: "outdoor", address: "Uimalantie 18, 66320 Niemenkylä",
    website: "https://api.lipas.fi/v1/sports-places/98178",
    entries: [
      { url: "https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/",
        checkedAt: "2026-12-30T04:23:07.314Z",
        correctedAddress: "Uimalantie 14, 66300 Jurva" },
      niemenkylaSummerSchool,
    ] },
  {section:"fi-narvijoen-maauimala",name:"Närvijoen maauimala",code:"301",
    environment:"outdoor",address:"Mäntylänkuja 36, 66370 Närvijoki",
    website:"https://api.lipas.fi/v1/sports-places/98169",
    entries:[
      narvijokiSchoolHistory,
      // Current exact association full compound inventory and independently complete same Leader property; new public project is specifically additional showers and
      // kitchen upgrades, not completed gym. Current city lists separate all municipal indoor and outdoor gyms. https://www.narvijoki.com/vapaa-ajanalue/ SHA
      // 99542dd511b0de1c2a9f0e8d309050765c7006255e5b0681a2f55457565bc6b9; https://leadersuupohja.fi/kylille/juhlatalot/kurikka/narvijoen-kylatalo/ SHA
      // 5d18dc4710d867a53f56f3a1a96d0f06d8661921785db16f996878efc334b96e;
      // https://maaseutuverkosto.fi/projects/aurinkoenergiaa-ja-kestavaa-kehitysta-narvijoen-vapaa-ajan-alueelle/ SHA
      // 0c9a716cf463f4a5d43d94b361a1c266e66b70dca553905ec56b6c8db7f725f4;
      // https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/kuntosalit/ SHA
      // 2aea3968a4e752011f7c0773e470df2a19363a346971fa3e6d634e6afda64735
      {"url":"https://www.narvijoki.com/","sectionId":"fi-narvijoen-maauimala","checkedAt":"2027-01-01T18:20:00.000Z","digest":"9a58f34a8dc67f1b606b66f95a50a67692eb1f4be0111be28c60e93eb4fc522d","scoped113Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Närvijoen maauimalan nykyisessä vapaa-ajan alueen allas- ja saunapalvelussa ei ole erillistä omatoimikuntosalia. Alueen tanssilava, leikkikenttä ja lentopallokenttä säilyvät erillisinä. Jurvan kaupungin kuntosali on liikuntahallilla Peurantie 5:ssä."}},
    ]},
  // The newer public seed uses these exact current operator URLs. Older
  // physical catalogues retain the precise LIPAS IDs above; neither matches
  // an arbitrary website or address.
  {section:"fi-niemenkylan-maauimala",name:"Niemenkylän maauimala",code:"301",
    environment:"outdoor",address:"Uimalantie 14, 66300 Jurva",
    website:"https://kurikka.fi/vapaa-aika-ja-hyvinvointi/liikunta-ja-ulkoilu/liikuntapaikat-kaikenikaisille/uimapaikat/maauimalat/niemenkylan-maauimala/",
    entries:[niemenkylaSummerSchool]},
  {section:"fi-narvijoen-maauimala",name:"Närvijoen maauimala",code:"301",
    environment:"outdoor",address:"Mäntylänkuja 36, 66370 Närvijoki",
    website:"https://www.narvijoki.com/vapaa-ajanalue/",
    entries:[narvijokiSchoolHistory]},
  { section: "fi-niihaman-sauna-tampere", name: "Niihaman sauna",
    code: "837", environment: "indoor", address: null,
    website: "https://www.niihamanulkoilumaja.fi/sauna/",
    entries: [
      { url: "https://www.niihamanulkoilumaja.fi/ukk/",
        checkedAt: "2026-12-30T06:51:49.441Z",
        digest: "ebcb81d5d6f4c6950bdade8b11f056d864940f0a28bfbf820a5787a842c81822",
        amenityNotes: { accessible: "Ulkoilumajan aukioloaikoina alueen yleisö-WC:hen pääsee esteettömästi. Se on punaisessa ulkorakennuksessa." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-nivalan-uimahalli-uikko", name: "Nivalan uimahalli Uikko",
    code: "535", environment: "indoor", address: "Kalliotie 59, 85500 Nivala",
    website: "https://liikunta.nivala.fi/liikuntakeskus-uikko/uimala/",
    entries: [
      { url: "https://liikunta.nivala.fi/liikuntakeskus-uikko/uimala/",
        checkedAt: "2026-12-30T04:24:19.346Z",
        digest: "a19520c655f0029282ae21b9517bb6a46168610b8f2b5ce569442a93b0cfde1f",
        note: "Uima-asun ja pyyhkeen voi vuokrata uimahallista. Saatavilla on myös uimavaippoja.",
        correctedAddress: "Kalliontie 59, 85500 Nivala" },
    ] },
  { section: "fi-nokian-kylpylahotelli-eden", name: "Nokian kylpylähotelli Eden",
    code: "536", environment: "mixed", address: "Paratiisikatu 2, 37120 Nokia",
    website: "https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",
    entries: [
      { url: "https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",
        checkedAt: "2026-12-30T07:03:39.386Z",
        digest: "6b47e499d5ebba4ea5c2785679af2f188dbec677dafec69c2de7df7d6276f733",
        note: "Ulkoaltaan pakkasraja on −10 °C ja rengasliukumäen −20 °C.",
        priorAdmission: {
          url: "https://www.scandichotels.com/fi/hotellit/scandic-eden-nokia/kylpyla",
          checkedAt: "2026-12-12T22:57:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Kylpylän käyttö sisältyy hotellivieraiden majoitushintaan.", "Päiväkävijän kylpylälipun hintaa ei ole julkaistu operaattorin kylpyläsivulla — tiedustele hotellista. Alle 10-vuotiaat allasosastolle vain aikuisen seurassa.", "Päiväkävijöille erilliset joulun aukioloajat 23.12.–6.1. (23.12. 8–21, 24.12. 8–18, 25.12. 12–21, 26.12.–6.1. 8–21.30); päivälipun hintaa ei ole julkaistu."],
        },
        admission: {
          title: "Kylpylän päiväliput",
          prices: ["Ma–pe klo 14 asti aikuinen 19,50 €, 3–12-vuotias 16 €", "Ma–to klo 14 jälkeen aikuinen 22 €, 3–12-vuotias 17,50 €", "Pe klo 14 jälkeen, la–su ja arkipyhinä aikuinen 28 €, 3–12-vuotias 20,50 €", "Sesonkiaikoina aikuinen 31,50 €, 3–12-vuotias 23 €", "Alle 3-vuotiaat maksutta"],
          terms: ["Sesonkihinnat korvaavat muut päivähinnat viikoilla 8–9 ja 42–43, pääsiäisenä torstaista maanantaihin, heinäkuussa sekä 25.12.–6.1.", "Alle 10-vuotias pääsee allasosastolle vain aikuisen kanssa. Yksi avustaja pääsee maksutta avustajakortilla.", "Lippuun sisältyvät altaat, saunat ja vesijumpat. Hotellivieraille kylpylä sisältyy majoitukseen."],
        },
        amenities: { babysim: true } },
    ] },
  { section: "fi-norrvallan-uimahalli", name: "Norrvallan uimahalli",
    code: "946", environment: "indoor", address: "Vöyrintie 305-307, 66600 Vöyri",
    website: "https://www.folkhalsan.fi/fi/toimipaikkamme/norrvalla",
    entries: [
      // Municipality-authored PTV explicitly describes adult and child
      // swimming basins plus separate cold; active LIPAS505918 event
      // 2026-11-24 complete count3 names those exact physical basins after
      // January2025 reopening. Restore seed records lost on regeneration,
      // not the separate Folkhälsan therapy pool or unknown temperatures.
      {url:"https://www.suomi.fi/service/servicestalle/norrvalla-simhall-vora-kommun/eb2a63ee-e42b-4a45-b7fc-78652fd5e162",
        sectionId:"fi-norrvallan-uimahalli",checkedAt:"2027-01-01T13:56:14.392Z",digest:"742f20de5babf460aafe23b37b1abea64a4c788b7ed6a99afccf808e0d5db6bd",namedPhysicalInventory:true},

      { url: "https://www.vora.fi/fi/palvelut/liikunta-ja-urheilu/norrvallan-uimahalli/",
        checkedAt: "2026-12-30T04:25:19.588Z",
        digest: "08b59176452297a2748ceca4c66b59cb2027e64f490bec80fb2e18f1c781c932",
        note: "Allas suljetaan puoli tuntia ennen hallin sulkemista." },
      { url: "https://www.folkhalsan.fi/fi/toimipaikkamme/norrvalla",
        checkedAt: "2026-12-30T04:22:49.516Z",
        digest: "1811396dde4663a92c0ec975a509d8ee65f623934ee6c5a7529663a6fac51a93",
        amenities: { cafe: true } },
      { url: "https://www.folkhalsan.fi/service/terapier-habilitering-och-rehabilitering/folkhalsans-mottagning-i-jakobstad",
        checkedAt: "2027-01-01T00:33:54.856Z",
        digest: "4297addf67c22987df5a4e5aaa10abd85b740e89d074629b4fb37ec2565102b9",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Folkhälsanin allasterapiakuvauksessa allas ja pukuhuone ovat liikuntarajoitteisille soveltuvia. Tarkista altaan apuvälineet ja pääsy omalla uintivuorolla uimahallista." } },
    ] },
  { section: "fi-nummilammen-sauna-rusko", name: "Nummilammen sauna",
    reservationOnly: true,
    code: "704", environment: "mixed", address: "Nummilammentie, 21290 Rusko",
    website: "https://rusko.fi/nummilammen-sauna-on-kaytettavissa-talviuinnin-jarjestamista-selvitetaan",
    entries: [
      { url: "https://rusko.fi/osallistu-ja-vaikuta/tilavaraukset-verkkokauppa",
        checkedAt: "2026-12-30T04:25:49.397Z",
        correctedAddress: "Nummilammentie 31, 21290 Rusko" },
      // Current municipal December2026 interim private rent and no ordinary public winter service
      // https://rusko.fi/nummilammen-sauna-on-kaytettavissa-talviuinnin-jarjestamista-selvitetaan digest
      // 9703203481ed49cc75d90a040c3d1a78cc8a2febcd581b88b59e5af61a25fd1c; current booking full electric sauna, cold water, heated pot, two changing and tupa;
      // independent state inventory planned major project2027 https://maaseutuverkosto.fi/projects/nummilampi-saunaan-uimaan-ja-virkistymaan/ digest
      // 804abd8cdfe8d53a708c83839b97363014129209e712a1ad173aa262c703f010. Preserve booking-only and no predicted dates.
      {"url":"https://rusko.fi/osallistu-ja-vaikuta/tilavaraukset-verkkokauppa","sectionId":"fi-nummilammen-sauna-rusko","checkedAt":"2027-01-01T17:14:00.000Z","digest":"0c89294571c416c667445ac62209af0111b5c0ed60a30ae25c96da0495e3fc89","scoped109Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nummilammen nykyisessä yksityisesti varattavassa saunassa ja tuvassa ei ole itsenäistä sisäkuntosalia. Yleisiä talviuintisaunavuoroja ei tällä varauksella vahvisteta.","hotTub":"Nummilammen nykyisessä yksityisesti varattavassa rantasaunassa ei ole erillistä lämmintä poreallasta. Pesuvesi lämmitetään padassa ja uiminen tapahtuu lammessa."}},
      // Exact current complete municipal rented sauna/tupa self-service room/equipment inventory and current repaired building still privately reservable; state planned
      // rehabilitation explicitly existing configuration. https://rusko.fi/nummilammen-sauna-on-kaytettavissa-talviuinnin-jarjestamista-selvitetaan SHA
      // 9703203481ed49cc75d90a040c3d1a78cc8a2febcd581b88b59e5af61a25fd1c; https://maaseutuverkosto.fi/projects/nummilampi-saunaan-uimaan-ja-virkistymaan/ SHA
      // 804abd8cdfe8d53a708c83839b97363014129209e712a1ad173aa262c703f010
      {"url":"https://rusko.fi/osallistu-ja-vaikuta/tilavaraukset-verkkokauppa","sectionId":"fi-nummilammen-sauna-rusko","checkedAt":"2027-01-01T18:50:00.000Z","digest":"0c89294571c416c667445ac62209af0111b5c0ed60a30ae25c96da0495e3fc89","scoped115Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Nummilammen nykyisessä yksityisesti varattavassa omatoimisessa saunassa ja tuvassa ei ole kahvilapalvelua. Kävijät huolehtivat itse saunomisesta ja omista tarjoiluistaan. Tällä ei vahvisteta yleisiä talviuintivuoroja eikä suunnitellun vuoden 2027 peruskorjauksen aikataulua."}},
    ] },
  { section: "fi-oittaan-talviuintipaikka-espoo", name: "Oittaan talviuintipaikka",
    code: "049", environment: "outdoor", address: "Kunnarlantie 33-39, 02740 Espoo",
    website: "https://www.espoo.fi/fi/toimipisteet/44524",
    entries: [
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Oittaan_uimaranta_saavutettava.pdf","sectionId":"fi-oittaan-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"7ec0d5eb4fd3f0dce4194ab9a90728b8f8382fe146fdb54a859e27f5458baa60","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      { url: "https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/talviuintipaikat/oittaan-talviuintipaikka",
        checkedAt: "2027-01-01T00:10:03.322Z",
        digest: "27b2a31eff9f09d49460035fd91cd3cd1ba956f989bfe0183351ae1aac3eaf1d",
        amenityNotes: { cafe: "Talviuintipaikan yhteydessä olevan Oittaan ulkoilukeskuksen kivinavetassa on kahvila-ravintola; siellä myydään myös saunatilojen pääsyliput. Tarkista omat aukioloajat." },
        amenities: { cafe: true } },
      // Oittaa regulated beach exact equipment §3.5 separate changing/wc, outdoor gym and separate activity centre. Current exact city
      // https://www.espoo.fi/fi/hankkeet/oittaan-virkistysalue digest 121f0f56e7082c99c56341ec814b1a8963e1b8e8b444027f3b4d2d2ba3ad8b4d confirms complete recreation
      // scope and outdoor gym. Separate club https://oittaanupponallet.fi/saunat-auki/ digest a046e4f42627cf621154b618cf3802f3fad6b70f114385cf518e407e49c7e052 says
      // sauna may not be used by swim-cabin users, separate paid service, current sauna owner separately named. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/44524 digest 36495335010d345b3242613425454780727ce5485996b113768495f84d467134.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Oittaan_uimaranta_saavutettava.pdf","sectionId":"fi-oittaan-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"7ec0d5eb4fd3f0dce4194ab9a90728b8f8382fe146fdb54a859e27f5458baa60","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false},"amenityNotes":{"gym":"Tämän julkisen talviuintipaikan uimakoppipalvelussa ei ole sisäkuntosalia. Alueella on erillinen ulkokuntosali sekä erilliset ulkoilukeskuksen saunapalvelut."}},
    ] },
  { section: "fi-olarin-uimahalli", name: "Olarin uimahalli",
    code: "049", environment: "indoor", address: "Yläportti 4 A-B, 02210 Espoo",
    website: "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit",
    entries: [
      { url: "https://api.lipas.fi/v1/sports-places/505921",
        checkedAt: "2026-12-30T04:23:10.470Z",
        newPool: { name: "Uima-allas", length: 15 },
        sectionId: "fi-olarin-uimahalli",
        pools: [
          { name: "Uima-allas", length: 15, temperature: [28, 28] },
        ] },
    ] },
  { section: "fi-olosauna", name: "Olosauna",
    reservationOnly: true,
    code: "564", environment: "indoor", address: "Vaakanakyläntie 9, Oulu",
    website: "https://www.olosauna.fi/",
    entries: [
      { url: "https://www.olosauna.fi/",
        checkedAt: "2026-12-30T04:23:11.315Z",
        correctedAddress: "Vaakunakyläntie 9, 90510 Oulu" },
      // Current operator exact whole floating building capacity60, one shared sauna/two changing and lounge/cafe yoga/meeting; ordinary visitor
      // https://www.olosauna.fi/palvelut/sauna/ digest e204f3bd9feffb3c40c7ff2d32fc2469804af824ecaf496bcb9d6ed35f15b24e; independent completed sponsor firsthand 2026
      // same sauna25+cafe/lounge/meeting https://www.poppankki.fi/blogi/kelluva-kylasauna-rakentui-yhteistyolla digest
      // bb17863db76ba2a06b95aca45408bd5248ad2324c4a96d23648b9a8a99fa7d15. Preserve yoga/lounge/cafe and outdoor cold dip.
      {"url":"https://www.olosauna.fi/palvelut/tilavuokra/","sectionId":"fi-olosauna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"db6fddc972e4899b07cc1d5923d29e016b0395215acbb22708f611665637c9d7","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Olosaunan nykyisessä kelluvassa yleisessä saunarakennuksessa ei ole itsenäistä sisäkuntosalia. Oleskelu-, jooga-, kokous- ja kahvilatilojen käyttö määräytyy erikseen.","hotTub":"Olosaunan nykyisessä kelluvassa yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta. Vilvoitteluun on laiturin vesiyhteys."}},
    ] },
  { section: "fi-orimattilan-uimahalli", name: "Orimattilan uimahalli",
    code: "560", environment: "indoor", address: "Opintie 7b, 16300 Orimattila",
    website: "https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/liikuntapaikat/sisaliikuntapaikat/uimahalli/",
    entries: [
      { url: "https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/liikuntapaikat/sisaliikuntapaikat/uimahalli/",
        checkedAt: "2026-12-30T04:25:21.461Z",
        digest: "4e2e73173ba2cb17ab082bf787b17bd66f942bddea2ffb5bc4cc6fbed9cc76fe",
        classGuidance: "Valitse näytöltä oma vesijumppaohjelmasi. Tila on varattu ryhmille ohjattujen vesijumppien aikana.",
        amenities: { classes: true } },
    ] },
  { section: "fi-oulun-saunalautta-hehku", name: "Oulun Saunalautta Hehku",
    code: "564", environment: "indoor", address: "Torinranta, Oulu",
    website: "https://visitoulu.fi/saunat-ja-saunalautat-oulussa/",
    entries: [
      { url: "https://bastusauna.fi/",
        checkedAt: "2026-12-30T04:33:21.005Z",
        correctedAddress: "Torinranta, 90100 Oulu" },
    ] },
  { section: "fi-ouluntullin-avantosaunat", name: "Ouluntullin Avantosaunat",
    code: "244", environment: "outdoor", address: "Kokkokankaantie 414, Kempele",
    website: "https://www.montunsaunacafe.fi/",
    entries: [
      { url: "https://www.montunsaunacafe.fi/",
        checkedAt: "2026-12-30T04:25:37.902Z",
        correctedAddress: "Kokkokankaantie 414, 90450 Kempele" },
    ] },
  { section: "fi-outokummun-uimahalli", name: "Outokummun uimahalli",
    code: "309", environment: "indoor", address: "Outolamminkatu 1, 83500 Outokumpu",
    website: "https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",
    entries: [
      { url: "https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/",
        checkedAt: "2026-12-30T04:25:56.960Z",
        note: "Hallista voi lainata uima-asun ja pyyhkeen maksua vastaan. Pukukaappeihin on saatavana panttipoletti." },
    ] },
  { section: "fi-paasauna-ahtari", name: "Pääsauna",
    code: "989", environment: "indoor", address: null,
    website: "https://www.ravintolakiulu.fi/saunat/",
    entries: [
      { url: "https://www.ravintolakiulu.fi/saunat/",
        checkedAt: "2026-12-30T04:25:21.589Z",
        digest: "3402eec98fd5c8ff66a035fdaf39fb034e6d26456d048e5d0fff434c9d7ca40d",
        admission: {
          title: "Kiulun saunat",
          prices: ["Aikuinen 12 €", "Alle 16-vuotias aikuisen seurassa 6 €"],
          terms: ["Kesäkauden 1.6.–16.8. ulkopuolella sauna lämpenee tilauksesta ravintolan aukioloaikoina. Tarkista ravintolan aukiolo ennen varausta."],
        } },
      // Current named main and separate smaller unit, natural lake; independent completed designer https://studiopuisto.fi/work/saunaravintola-kiulu/ digest
      // 46b03e8eb65e325c2729e8c605f47da4f9b2a17b64387c082e780cd6f26a7b0d and national architecture exact whole property
      // https://www.finnisharchitecture.fi/projects/sauna-restaurant-kiulu digest 7bc17e2d5a14dcf393493d080545e342ef41e14c3db7894985e055e41c89ec33; recent owner
      // interview https://y-lehti.fi/joni-hakoniemi-halusi-ettei-hankaveden-rannan-saunaravintola-jaa-tyhjilleen-8e3fec71/ same two/off-season call to heat. Distinct
      // from Vihti Kiulu, no smaller sauna transfer or off-season availability.
      {"url":"https://www.ravintolakiulu.fi/saunat/","sectionId":"fi-paasauna-ahtari","checkedAt":"2027-01-01T17:14:00.000Z","digest":"3402eec98fd5c8ff66a035fdaf39fb034e6d26456d048e5d0fff434c9d7ca40d","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Ähtärin Kiulun nykyisen Pääsaunan omassa saunaosastossa ei ole itsenäistä sisäkuntosalia. Erillinen Maisemasauna, ravintola ja majoitustilat ovat muita palveluja.","hotTub":"Ähtärin Kiulun nykyisen Pääsaunan yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Hankavedessä."}},
    ] },
  { section: "fi-padasjoen-uimahalli-jokihelmi", name: "Padasjoen uimahalli Jokihelmi",
    code: "576", environment: "indoor", address: "Tammitie 7, 17500 Padasjoki",
    website: "https://api.lipas.fi/v1/sports-places/505931",
    entries: [
      // Current exact owner explicitly counts three: lap pool, therapy pool with
      // massage points, and child pool. LIPAS505931 (2024-09-11) independently lists three.
      // Preserve current geometry and the differently described toddler basin bounding size.
      {url:"https://www.padasjoki.fi/hyvinvointi-ja-kulttuuri/vapaa-aika-ja-liikunta/uimahalli-jokihelmi",
        sectionId:"fi-padasjoen-uimahalli-jokihelmi", checkedAt:"2027-01-01T15:33:31.226Z",
        digest:"65986ba470ecd17c9f3d17f7971f0e9389b15315e0b57d3a08d9309af6f46735",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Padasjoen kunnan nykyisen allasluettelon (tarkistettu 1.1.2027) sekä LIPASin 11.9.2024 allastietojen perusteella Jokihelmessä on kolme allasta: pääallas, hierontapisteillä varustettu terapia-allas ja lastenallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Terapia-altaassa on vesihierontapisteet."}},
      { url: "https://www.padasjoki.fi/hyvinvointi-ja-kulttuuri/vapaa-aika-ja-liikunta/uimahalli-jokihelmi",
        checkedAt: "2026-12-30T04:25:56.985Z",
        panel: { button: "Ohjaus ja tilausuinnit", id: "ohjaus-ja-tilausuinnit" },
        digest: "fbceed854e172076b3cfd3d190365728fe45a47c93cd3053ca6d9da26118e40b",
        amenityNotes: { sauna: "Perjantain tilausuintiin kuuluu saunatilojen käyttö 15 minuuttia ennen vuoroa ja 30 minuuttia sen jälkeen." },
        amenities: { sauna: true } },
    ] },
  { section: "fi-pajulahden-uimahalli", name: "Pajulahden uimahalli",
    code: "398", environment: "indoor", address: "Pajulahdentie 167, 15560 Nastola",
    website: "https://www.kolmekampusta.fi/en/leisure/activities/pajulahti-swimming-hall",
    entries: [
      { url: "https://www.kolmekampusta.fi/en/leisure/activities/pajulahti-swimming-hall",
        checkedAt: "2026-12-30T04:24:21.831Z",
        digest: "e64ebad2351bb2da58029e459b6d8fb071dcfd5db1217bbca4968bb93342169b",
        note: "Hallissa on allashissi ja suihkupyörätuoleja. Pienille lapsille on kahluuallas." },
    ] },
  { section: "fi-paljakka-saunapiha", name: "Paljakka Saunapiha",
    code: "620", environment: "outdoor", address: "Hoikanvaarantie, 89140 Kotila",
    website: "https://paljakka.fi/en/company/sauna-garden/",
    entries: [
      { url: "https://paljakka.fi/tuote/saunapihan-yleinen-vuoro-talvi/",
        checkedAt: "2026-12-30T06:54:52.244Z",
        digest: "79d97f2a21522cd4cb19f73611ba4da84e4e27ab9206a9608c92566c16691774",
        priorAdmission: {
          url: "https://paljakka.fi/en/company/sauna-garden/",
          checkedAt: "2026-12-12T23:12:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Yleisvuoron hintaa ei ole julkaistu operaattorin sivuilla."],
        },
        priorNote: "Panorama-sauna yleisölle päivittäin 7–16; illat yksityisvarauksia. Sekasauna, uima-asu pakollinen. Avantouinti laiturilta. Yleisvuoron hintaa ei ole julkaistu — tarkista operaattorilta.",
        note: "Talvella näköalasaunan yleinen vuoro on päivittäin klo 7–16. Käytä yhteisessä löylyhuoneessa uima-asua. Laiturilta voi käydä avannossa.",
        admission: {
          title: "Näköalasaunan yleinen vuoro talvella",
          prices: ["Kertakäynti 2 h 12,50 €", "Päivä 20 €", "Viikko 80 €", "Kausi 150 €"],
          terms: ["Hinnat ovat henkilökohtaisia. Yhteisessä saunassa käytetään uima-asua."],
        } },
      // Exact current operator-authored local official tourism public site complete shore sauna physical layout and direct same winter public bookable product with
      // precise support and distinct restaurant 300m elsewhere; independent regional tourism and municipal separate gym. https://paljakka.fi/yritys/saunapiha/ SHA
      // 72d391be4520528249c8f43c3170f4211581ecdac9523a6b0418870e6ada3174; https://arcticlakeland.com/tuote/saunapiha/ SHA
      // 9cc7e0cc178e1af0a9dc7f8648d733d41d0214230148b1b8f448cb38a1aa2fd3; https://paljakka.fi/tuote/saunapihan-yleinen-vuoro-talvi/ SHA
      // 79d97f2a21522cd4cb19f73611ba4da84e4e27ab9206a9608c92566c16691774; https://puolanka.fi/liikunta-ja-vapaa-aika/liikunta/kuntosali/ SHA
      // ee4bff39e2fc50b4b60fdacfa1a7165467828f9617887af1d4becad6b37b225c
      {"url":"https://paljakka.fi/en/company/sauna-garden/","sectionId":"fi-paljakka-saunapiha","checkedAt":"2027-01-01T18:20:00.000Z","digest":"df2dcc8c46990afe0274411bcd9cd50dd22ed80f52b94ace239a183a0572bf5c","scoped113Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Saunapihan kolmessa rantasaunassa ja omassa saunapihapalvelussa ei ole erillistä omatoimikuntosalia. Alueella on erillinen lämmin palju sekä terassi ja tilauksesta kota. Puolangan kunnallinen kuntosali sijaitsee liikuntahallilla Koulukatu 2:ssa. Muut matkailualueen ulkoilupalvelut ovat erillisiä."}},
      // Native current exact operator full ordinary public shore sauna plus private group-only Kota contract catering and own picnic provisions, separate ordinary restaurant.
      // https://paljakka.fi/yritys/saunapiha/ verified 2027-01-01T22:11:02.615Z SHA 72d391be4520528249c8f43c3170f4211581ecdac9523a6b0418870e6ada3174;
      // independent https://arcticlakeland.com/tuote/saunapiha/ 2027-01-01T22:11:04.822Z SHA 9cc7e0cc178e1af0a9dc7f8648d733d41d0214230148b1b8f448cb38a1aa2fd3;
      // current exact separate services https://paljakka.fi/aukioloajat/ 2027-01-01T22:11:06.791Z SHA 5a8441e58e62fcd7469f7eddbb5017dca1c74d9ac9b8cd9b9519e2661c568f17.
      // No resort-wide absence; preserve actual group food/catering, private booking, all pools and admissions.
      {"url":"https://paljakka.fi/yritys/saunapihan-kota-tilausravintola/","sectionId":"fi-paljakka-saunapiha","checkedAt":"2027-01-01T22:10:47.442Z","digest":"3788211dd82979333b14befe41e5e35a5175ebe4ec1c1eb8ec05553bc7a323a8","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Saunapihan tavallisella yleisellä saunavuorolla ei ole omaa kahvilapalvelua. Terassin piknik- ja grillialueella voi nauttia omia eväitä. Saunapihan kota on erikseen ryhmille tilattava ravintola tarjoiluineen; Safari Kööki & Baari on erillinen ravintola muualla matkailukeskuksessa."}},
      // Current exact public owner full same three-sauna/terrace compound and pier-end natural water entry. Independent municipal post-completion booklet https://puolanka.fi/wp-content/uploads/Paljakan-matkailukeskus.pdf page17 SHA35e19b6c286d8f9889bceede6b4abd2d3f6bb84391f3732c5771620ea02dc8ad 2027-01-02T00:51:08.372Z confirms full named current facility and actual whole shore photograph, no fixed tower. Prior completed phase 2 and regional exact property source above preserve private scope.
      {"url":"https://www.lakeresortpaljakka.fi/saunapiha/","sectionId":"fi-paljakka-saunapiha","checkedAt":"2027-01-02T00:51:02.805Z","digest":"54a1e781fdd9a56d47b47d67be1020d50e08a24f4320235193e0948e94239054","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Paljakan Saunapihan omassa tavallisessa sauna- ja rantakohteessa on lämmin palju sekä laituri ja laituriin liittyvä avanto. Kohteessa ei ole erillistä kiinteää uimahyppytornia. Tämä ei koske muita Paljakan uimapaikkoja eikä anna hyppylupaa."}},
    ] },
  { section: "fi-pappilanniemen-avantouintipaikka-hattula", name: "Pappilanniemen avantouintipaikka",
    code: "082", environment: "mixed", address: "Pappilanniementie 7, 13880 Hattula",
    website: "https://hattula.fi/palvelut/vapaa-aika/liikunta/talviliikunta/talviuinti/",
    entries: [
      { url: "https://hattula.fi/palvelut/vapaa-aika/liikunta/talviliikunta/talviuinti/",
        checkedAt: "2026-12-30T04:26:01.117Z",
        digest: "6d9b08f2fea21a4246e4972d500b3f2fed9c99747e87b1ce3f0114e92e9df348",
        priorAdmission: {
          url: "https://www.suomi.fi/palvelut/palvelupiste/pappilanniemen-avantouintipaikka-hattulan-kunta/da4a60b6-6351-4de7-853b-a19af3a3eea8",
          checkedAt: "2026-12-12T06:51:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Tilojen käyttö edellyttää henkilökohtaisen kausimaksun maksamista; jokaiselle uimakerralle on lisäksi rajallinen määrä kertakäyntejä. Kausimaksun ja kertakäynnin hintaa ei ole julkaistu kunnan suomi.fi-sivulla (päivitetty 7.2.2025)."],
        },
        admission: {
          title: "Pappilanniemen talviuinti",
          prices: ["Saunan kertalippu 5 €", "Henkilökohtainen kausimaksu 80 €"],
          terms: ["Sauna ja pukutilat ovat käytössä vain saunavuoroilla. Ilman sisätiloja voit uida milloin tahansa."],
        } },
    ] },
  { section: "fi-peurungan-kylpyla", name: "Peurungan kylpylä",
    code: "410", environment: "indoor", address: "Peurungantie 85, 41350 Laukaa as",
    website: "https://peurunka.fi/kylpyla/",
    entries: [
      { url: "https://peurunka.fi/kylpyla/",
        checkedAt: "2026-12-30T04:25:57.117Z",
        digest: "2724f94791fd328660fee0686e7ce32538883ef50023f40ff7c1fc378974d4d0",
        note: "Saunassa voi istua omalla pyyhkeellä tai laudeliinalla. Kylpylästä voi ostaa puuvillaisen laudeliinan.",
        classGuidance: "Hydrohex-virtuaalivesijumppa esitetään isolta näytöltä päivittäin tiettyinä aikoina. Videolta näet liikkeet myös veden alla.",
        amenities: { classes: true } },
    ] },
  { section: "fi-pieksamaen-uimahalli", name: "Pieksämäen uimahalli",
    code: "593", environment: "indoor", address: "Opintie 3, 76100 PIEKSÄMÄKI",
    website: "https://www.sportpieksamaki.fi/liikuntapaikat/uimahalli/",
    entries: [
      // Current exact owner allasosasto names separate cold1.3m/~8°C.
      // City-authored PTV updated21.12.2026 explicitly total five:
      // https://www.suomi.fi/palvelut/palvelupiste/pieksamaen-uimahalli-pieksamaen-kaupunki/68878f99-20bb-4e9a-8675-4e3e35900f7e
      // reviewed 2027-01-01T13:51:43.069Z, bf94d1f2a97598c55c90a41b2f573cf82fa98e504877a6d3cd50842e8356fd15.
      // Active LIPAS505989 event2026-12-21 five exact typed, cold1.35×1.35
      // depth1.3 nominal8. Owner's massage basin type not expressly a
      // whirlpool; preserve all independent prior values, no filter or
      // current cold-basin operating-availability promise.
      {url:"https://sport.pieksamaki.fi/liikuntapaikat/uimahalli/tilat/allasosasto/",sectionId:"fi-pieksamaen-uimahalli",
        checkedAt:"2027-01-01T13:51:42.832Z",digest:"7d3175be3fbbec1ef249b5268ba31f52fc176061a3f12619d944dff0c82612a9",basinInventoryOnly:true},

      { url: "https://sport.pieksamaki.fi/liikuntapaikat/uimahalli/ohjeet/jarjestyssaannot/",
        checkedAt: "2026-12-30T04:23:24.326Z",
        digest: "1fcbf002c6c00096cca4a09500ae8bb25e05b0162b64aafe1c51825a40785895",
        note: "Valokuvaamiseen tarvitaan henkilökunnan lupa." },
    ] },
  { section: "fi-pielaveden-rantasauna-pielavesi", name: "Pielaveden rantasauna",
    reservationOnly: true,
    code: "595", environment: "mixed", address: null,
    website: "https://www.suomi.fi/palvelut/verkkoasiointi/sahkoinen-tilavarausjarjestelma-pielaveden-kunta/2ff5fd4b-4885-4a6f-b9f9-3d3bb6a642bd",
    entries: [
      { url: "https://pielavesi.fi/vapaa-aika-ja-matkailu/rantasauna/",
        checkedAt: "2026-12-30T04:34:04.122Z",
        digest: "c20ae4c8f66209ab60b273015e9f405ebecc0c86a0d42f62b2d241b697e81854",
        admission: {
          title: "Pappilansaunan vuokraus kesäkaudella",
          prices: ["15 € tunnilta, vähintään 2 tuntia"],
          terms: ["Täysi-ikäinen varaaja vastaa saunan lämmityksestä ja siivouksesta."],
        } },
      // Exact existing review admission and public filter Pappilansauna cross-match same municipality generic booking section, reservationOnly true. Current exact full
      // municipal physical completed building, official Oct1 notice renovation completed reopened July2026, winter pause and explicit spring calendar reopening without
      // date; authorized public Julius exact same named rentable building independently confirms no running water and own water/equipment. No current winter active
      // promise, no address or timing changes. https://pielavesi.fi/pappilansauna-on-siirtynyt-talvitauolle/ SHA
      // 79e73c29de253abbcfabf6282b7923fdeeb6b76e205a56d34bb593e54233f6cc; https://juliusvaraus.fi/julius/faces/public/calendar.jspx?targetId=5657 SHA
      // fd103a8233c585e3ec5bb1327a0986fac6cdc60387cac5fcb5c34dc76ad66aff
      {"url":"https://pielavesi.fi/vapaa-aika-ja-matkailu/rantasauna/","sectionId":"fi-pielaveden-rantasauna-pielavesi","checkedAt":"2027-01-01T18:50:00.000Z","digest":"c20ae4c8f66209ab60b273015e9f405ebecc0c86a0d42f62b2d241b697e81854","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Pielaveden Pappilansaunan kesäkaudella erikseen varattavassa omatoimisessa saunarakennuksessa ja tuvassa ei ole omatoimikuntosalia. Talvitauko on voimassa, eikä vuoden 2027 varauskalenterin tarkkaa avaamispäivää ole vahvistettu.","hotTub":"Pappilansaunan erikseen varattavassa puulämmitteisessä saunarakennuksessa ja sen omalla terassilla ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä; saunalla ei ole juoksevaa vettä ja rakennus on talvitauolla.","cafe":"Pappilansaunan omatoimisessa kesäkaudella varattavassa saunarakennuksessa ei ole kahvilapalvelua. Varaaja lämmittää saunan ja tuo omat tarvikkeensa ja juomaveden. Sauna on talvitauolla, eikä varauskalenterin tarkkaa avaamispäivää vahvisteta."}},
      // 133 exact municipal rental product explicitly states the sauna
      // and other yard buildings are not accessible. Direct municipality
      // exact owner page native 2027-01-02T01:46:24.640Z
      // c20ae4c8f66209ab60b273015e9f405ebecc0c86a0d42f62b2d241b697e81854;
      // current completed renovation/seasonal closure notice
      // https://pielavesi.fi/pappilansauna-on-siirtynyt-talvitauolle/
      // 01:46:24.835Z 79e73c29de253abbcfabf6282b7923fdeeb6b76e205a56d34bb593e54233f6cc.
      // No shoreline, water or other municipal sauna inference.
      {url:"https://juliusvaraus.fi/julius/faces/public/calendar.jspx?targetId=5657",sectionId:"fi-pielaveden-rantasauna-pielavesi",
        checkedAt:"2027-01-02T01:46:25.179Z",digest:"fd103a8233c585e3ec5bb1327a0986fac6cdc60387cac5fcb5c34dc76ad66aff",
        scoped115Amenity:true,negativeProofThrough:"2027-06-30",amenities:{accessible:false},
        amenityNotes:{accessible:"Pielaveden kunnan Pappilansaunan varausehdoissa sanotaan, että sauna ja muut pihapiirin rakennukset eivät ole esteettömiä. Tieto koskee näitä rakennuksia, ei rannan tai veden saavutettavuutta. Sauna on talvitauolla; kevään 2027 tarkkaa avaamispäivää ei ole vahvistettu."}},
    ] },
  { section: "fi-pietarsaaren-uimahalli", name: "Pietarsaaren Uimahalli",
    code: "598", environment: "indoor", address: "Pietarinpuistikko 8, 68620 Pietarsaari",
    website: "https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/uimahalli",
    entries: [
      // Complete city Urheilutalo inventory plus city visitor gym directory;
      // all gym addresses distinct from this building. Current sports club
      // names the separate gymnastics rooms, not independent gym access.
      // https://pietarsaari.fi/nae-ja-koe/liikunta-ja-vapaa-aika
      // 2027-01-01T14:44:44.361Z b301b17917285c80b7a77cc993f6697278b476e6026fdbacfaa73562c45a6f86
      // https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/uimahalli
      // 2027-01-01T14:44:45.084Z a9dc41bb69085f2ca8a68b2fa3a5609873c87986e956bf93bce103f787b653b6
      // https://jkg.fi/en/home/
      // 2027-01-01T14:44:45.957Z 990b54af8033776b1c0028c4aaa97af5eefef519222eac0f5b54ee5ab9299adf
      {url:"https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/liikuntapaikat/sisaliikuntapaikat",sectionId:"fi-pietarsaaren-uimahalli",
        checkedAt:"2027-01-01T14:44:43.578Z",digest:"bad02b3e4104720615a97459b9788789e0fecdd78231a6ce0ddac97db32d98c2",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin Urheilutalon tila- ja kuntosaliluetteloissa uimahallissa ei ole omaa yleisön omatoimikuntosalia. Samassa Urheilutalossa on useita muitakin liikunta- ja ryhmäliikuntatiloja, mutta kuntosalit on lueteltu erillisinä kohteina. Muiden liikuntatilojen käyttöehdot tarkistettava erikseen."}},
      { url: "https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/uimahalli/uimahallin-hinnasto",
        checkedAt: "2026-12-30T05:00:51.420Z",
        digest: "67e988529f7cb0ba354bd0db42d80e693cae55e3213c1d6adb0265b4ce476db7",
        priorAdmission: {
          url: "https://pietarsaari.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-urheilu/uimahalli",
          checkedAt: "2026-12-12T10:34:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Aamu-uinnille ma, ke ja pe osallistuvalla on oltava voimassa oleva tai etukäteen ostettu uimahallikortti; kassa avautuu klo 8.00.", "Lipunmyynti lopetetaan 1 h 15 min ennen sulkemista; uintiaika päättyy puoli tuntia ennen sulkemista.", "Hinnastoa ei ole julkaistu kaupungin uimahallisivulla.", "Joulu: normaalit aukioloajat arkipaivina; ke 23.12 6.30-14, 31.12 8-14, ti 5.1.27 8-18; suljettu 24.-26.12, 1.1.27, 6.1.27 (pietarsaari.fi)."],
        },
        retainTerms: ["Aamu-uinnille ma, ke ja pe osallistuvalla on oltava voimassa oleva tai etukäteen ostettu uimahallikortti; kassa avautuu klo 8.00.", "Lipunmyynti lopetetaan 1 h 15 min ennen sulkemista; uintiaika päättyy puoli tuntia ennen sulkemista.", "Joulu: normaalit aukioloajat arkipaivina; ke 23.12 6.30-14, 31.12 8-14, ti 5.1.27 8-18; suljettu 24.-26.12, 1.1.27, 6.1.27 (pietarsaari.fi)."],
        admission: {
          title: "Uimahallin kertaliput",
          prices: ["Aikuinen 7,50 €", "Eläkeläinen, opiskelija, työtön tai varusmies 5,50 €", "4–16-vuotias 3,50 €", "Alle 4-vuotias maksutta"],
          terms: ["Yli 75-vuotiaat pietarsaarelaiset pääsevät maksutta uimaan, kun he saapuvat hallille arkisin klo 11–14."],
        } },
      { url: "https://www.folkhalsan.fi/service/terapier-habilitering-och-rehabilitering/folkhalsans-mottagning-i-jakobstad",
        checkedAt: "2027-01-01T00:33:54.856Z",
        digest: "4297addf67c22987df5a4e5aaa10abd85b740e89d074629b4fb37ec2565102b9",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Allasterapian järjestäjän mukaan terapia-altaaseen pääsee luiskalla, ja pukuhuone soveltuu liikuntarajoitteisille. Muiden altaiden esteettömyys ja luiskan käyttö yleisövuorolla varmistettava uimahallista." } },
    ] },
  { section: "fi-piispalan-uimahalli", name: "Piispalan uimahalli",
    code: "216", environment: "indoor", address: "Kurssitie 40, 43300 Kannonkoski",
    website: "https://api.lipas.fi/v1/sports-places/505942",
    entries: [
      // Current exact operator complete inventory and active LIPAS v2
      // 505942 dated 11.9.2024, four named physical basin types; the
      // multifunction basin contains integrated massage features.
      {url:"https://piispala.fi/liikuntatilat/",sectionId:"fi-piispalan-uimahalli",
        checkedAt:"2027-01-01T15:38:06.041Z",digest:"b71935c6a09c6fcdcffee1583f7a317a73df2c31e51a5485b518aad819bd743e",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Piispalan nykyisen allasluettelon (tarkistettu 1.1.2027) sekä LIPASin 11.9.2024 allastietojen perusteella uimahallissa on neljä allasta: kuntouintiallas, hyppyallas, monitoimiallas ja opetusallas. Monitoimialtaassa on porepenkki ja kaksi vesihierontasuihkua, mutta erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://piispala.fi/piispala-info/hinnasto/",
        checkedAt: "2026-12-30T05:00:54.161Z",
        digest: "23f022f9e4e2d5cad37af2399e4aa80eee011691cda18862ef01c17a4d99aa20",
        priorAdmission: {
          url: "https://www.snk.fi/en/nuorisokeskukset/piispala-2/",
          checkedAt: "2026-12-12T10:34:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Nuorisokeskus Piispala: itsenäinen vierailu mahdollinen; uimahalli on osa keskuksen liikuntapalveluja.", "Yleisöuinnin hintaa tai vuoroja ei ole julkaistu operaattorin/kunnan sivuilla — tiedustele keskuksesta.", "Paivavierailu mahdollinen: PiiSpa-rakennuksessa uimahalli, jaahalli, keilahalli, kahvila, kuntosali; vesijumppaa yleisolle useita kertoja viikossa (piispala.fi)."],
        },
        retainTerms: ["Nuorisokeskus Piispala: itsenäinen vierailu mahdollinen; uimahalli on osa keskuksen liikuntapalveluja.", "Paivavierailu mahdollinen: PiiSpa-rakennuksessa uimahalli, jaahalli, keilahalli, kahvila, kuntosali; vesijumppaa yleisolle useita kertoja viikossa (piispala.fi)."],
        admission: {
          title: "Uimahallin kertaliput, 2 h",
          prices: ["Aikuinen 7 €", "Eläkeläinen 5 €", "4–18-vuotias 4 €", "Perhe (enintään 4 henkilöä) 20 €", "Uimahalli ja kuntosali aikuiselle 12 €"],
          terms: ["Uimahalli sisältyy majoitukseen vain erikseen sovittaessa."],
        } },
    ] },
  { section: "fi-pohjanrannan-kylpyla", name: "Pohjanrannan kylpylä",
    code: "241", environment: "indoor", address: "Pohjantie 23, 94400 Keminmaa",
    website: "https://pohjanranta.fi/palvelut/kylpyla/",
    entries: [
      { url: "https://pohjanranta.fi/palvelut/kylpyla/allasosasto/",
        checkedAt: "2026-12-31T11:49:50.501Z",
        digest: "ab714fb426f4d44408660f5949399b552601724cb8619fbc010cca9b8f9ab455",
        classGuidance: "Virtuaalivesijumppaa voi seurata omatoimisesti altaiden aukioloaikoina.",
        amenities: { classes: true },
        // Operator's Monitoimiallas is the unique existing 13 m Uima-allas.
        // Other basin temperatures have independent LIPAS evidence.
        pools: [{ name: "Uima-allas", kind: "leisure", length: 13, temperature: [27, 27] }] },
    ] },
  { section: "fi-porin-keskustan-uimahalli", name: "Porin keskustan uimahalli",
    code: "609", environment: "indoor", address: "Presidentinpuistokatu 6, 28130 Pori",
    website: "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/keskustan-uimahalli/",
    entries: [
      { url: "https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/keskustan-uimahalli/",
        checkedAt: "2026-12-30T04:23:12.098Z",
        digest: "7badd73fcf81f146caecb10c29bc560767ab7ff8f5aa0597bc2dfce974ed2d2b",
        note: "Ota oma saippua mukaan suihkuun. Halli ei tarjoa saippuaa.",
        classGuidance: "Voit lainata valvonnasta ranneketta vastaan Hydrohex-tabletin omatoimiseen virtuaalivesijumppaan.",
        amenities: { classes: true } },
    ] },
  { section: "fi-pyhajarven-uimahalli", name: "Pyhäjärven uimahalli",
    code: "626", environment: "indoor", address: "Tunturitie 2, 86800 Pyhäsalmi",
    website: "https://api.lipas.fi/v1/sports-places/505946",
    entries: [
      // Native live January 2027 water exercise programme explicitly retains the
      // separate baby/family section as paused; last published course 7.2.–18.4.2026.
      // Exact same current municipal hall confirmed here:
      // https://www.pyhajarvi.fi/fi/uimahalli-ja-kuntosali
      // 2027-01-01T15:19:18.026Z 0a20ddc96b424fe9418648959895aa8215567d8c8a26f86ffc6651138eb0c767
      {url:"https://www.pyhajarvi.fi/fi/ohjattu-liikunta",sectionId:"fi-pyhajarven-uimahalli",
        checkedAt:"2027-01-01T15:16:54.573Z",digest:"9a6f579a63adb1f1d7bc409c5422cb938df2263a31828a3efeb7d32fc82212cc",
        scoped105Amenity:true,negativeProofThrough:"2027-01-31",amenities:{"babysim":false},
        amenityNotes:{"babysim":"Kaupungin ajantasaisessa tammikuun 2027 ohjatun liikunnan ohjelmassa kaupungin omat vauva- ja perheuintiryhmät on merkitty olevan tauolla. Tämä tieto koskee kaupungin ohjattua ryhmää; uusista ryhmistä tai muiden toimijoiden tarjonnasta ei ole vahvistusta. Tarkista tilanne uimahallista."}},
      // Current exact post-renovation municipality full pool-area
      // description: normal 25 m lap with two floor bubblers and one
      // neck-massage shower, children's ordinary basin. Active LIPAS
      // v2 505946 event 2026-08-05 total232 m²=200+32, two exact types
      // at 27 and 29 °C. City says child approx28; preserve independent
      // existing nominal registry values. No claim that bubbles absent.
      {url:"https://www.pyhajarvi.fi/fi/uimahalli-ja-kuntosali",sectionId:"fi-pyhajarven-uimahalli",
        checkedAt:"2027-01-01T12:27:37.387Z",digest:"0a20ddc96b424fe9418648959895aa8215567d8c8a26f86ffc6651138eb0c767",
        negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Pyhäjärven kaupungin nykyisen halliesittelyn ja LIPASin 1.1.2027 tarkistettujen allastietojen perusteella hallissa on 25 m:n normaali kuntouintiallas (rekisterissä 27 °C) ja lastenallas (kaupungin mukaan noin 28 °C, rekisterissä 29 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole; isossa kuntouintialtaassa on kaksi pohjaporetta ja niskahierontasuihku."}},
      { url: "https://www.pyhajarvi.fi/fi/uimahalli-ja-kuntosali",
        checkedAt: "2026-12-30T04:24:28.085Z",
        digest: "0a20ddc96b424fe9418648959895aa8215567d8c8a26f86ffc6651138eb0c767",
        classGuidance: "Uimahallissa voi osallistua virtuaalivesijumppaan.",
        amenities: { classes: true } },
    ] },
  { section: "fi-pyynikin-uimahalli", name: "Pyynikin uimahalli",
    code: "837", environment: "indoor", address: "Kortelahdenkatu 26, 33230 TAMPERE",
    website: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala",
    entries: [
      { url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/pyynikin-uimahalli",
        checkedAt: "2026-12-30T04:21:31.168Z",
        digest: "e4beee584078cd8af9e0e3218f46f40534f3f09f86ebc55532665daac540a3dd",
        note: "Ohjausten aikana uimataidottomat lapset voivat käyttää ainoastaan kahluuallasta." },
    ] },
  { section: "fi-rajamaen-uimahalli", name: "Rajamäen uimahalli",
    code: "543", environment: "indoor", address: "Kuntolanpolku 1, 05200 Rajamäki",
    website: "https://www.rajamaen-uh.fi/",
    entries: [
      { url: "https://www.rajamaen-uh.fi/altaat/",
        checkedAt: "2026-12-30T04:23:46.079Z",
        digest: "47516c3302892bca32b5a178c806c0fd220cfeeaeea17b2e5d79d9e0153e5e87",
        note: "Monitoimiallasta voi käyttää vesijumppien ja uimakoulujen välissä myös varauskyltin ollessa esillä. Poistu altaasta ohjauksen alkaessa.",
        classGuidance: "Hydrohex-jumppanäyttö on asiakkaiden käytössä koko päivän.",
        amenities: { classes: true } },
      // Current homepage still lists the 9 Dec notice, not its separate
      // 2024 incident. Recheck the homepage (the archived dated article
      // alone would not demonstrate that the announcement is still shown).
      // https://www.rajamaen-uh.fi/naisten-hoyrysauna-toistaiseksi-pois-kaytosta-2/
      { url:"https://www.rajamaen-uh.fi/", checkedAt:"2027-01-01T06:40:07.110Z",
        digest:"1e212f078eb3ffac25d6009a2bb5f67162b2e379ec73f45329f5bee83fe70ee0",
        plannedNotice:{from:"2026-12-09", ongoing:true,
          text:"Uimahallin 9.12.2026 julkaistu ja 1.1.2027 edelleen etusivulla näkyvä tiedote: naisten höyrysauna on teknisen vian vuoksi toistaiseksi pois käytöstä. Tarkista korjauksen tilanne uimahallilta. Tiedote koskee vain naisten höyrysaunaa."} },
    ] },
  { section: "fi-rantakylan-uimahalli", name: "Rantakylän uimahalli",
    code: "167", environment: "indoor", address: "Pataluodonkatu 2, 80160 JOENSUU",
    website: "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/rantakylan-uimahalli/",
    entries: [
      // Current city exact pool service profile names main and children's pools,
      // gym and separate physiotherapy business. PTV confirms exact current site:
      // https://www.suomi.fi/palvelut/palvelupiste/rantakylan-uimahalli-joensuun-kaupunki/b984f8ef-2d9b-4398-bb8f-2ed91509b869
      // 2027-01-01T11:58:21.298Z 0d40917c3a1a7277774270315914c1361a9868461e21e88eb3a8c830fc976201.
      // Active LIPAS v2 505954 event2024-09-11 total380 m² = main317+child63,
      // both 27 °C; city reports 26 °C. 2027-01-01T11:57:17.592Z SHA256
      // c4f50defc7fcee8751ac6c7380abe71adc448aba85c0efa14beb2952e6507619.
      {url:"https://www.joensuu.fi/en/leisure/sports-and-outdoor-facilities/rantakyla-swimming-hall/",checkedAt:"2027-01-01T11:57:17.424Z",
        digest:"96d2f16848ecd2db7f4515197a94d4960e2e097a2d569e31bb085400638b6c81",sectionId:"fi-rantakylan-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Joensuun kaupungin ja LIPASin 1.1.2027 tarkistetuissa nykyisen uimahallin tiedoissa on iso 25 m uima-allas ja lastenallas (kaupungin ilmoittama lämpötila 26 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee kaupungin uimahallin allasosastoa eikä erillisen fysioterapiayrityksen palveluita."}},
      { url: "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/rantakylan-uimahalli/",
        checkedAt: "2026-12-30T04:25:22.368Z",
        digest: "8789d7a33ecf9f8982b2e51164cbaaa6c14520dc9189cc9c5b6a57c00ddbeb74",
        classGuidance: "Voit käyttää Virtuaalivesijumppa-sovellusta uintialtaassa, kun allasta ei ole varattu muuhun käyttöön.",
        amenities: { classes: true } },
    ] },
  { section: "fi-rantalan-sauna-lempaala", name: "Rantalan Sauna",
    code: "418", environment: "mixed", address: "Ruodasjärventie 50, 37560 Lempäälä",
    website: "https://rantalansaunalle.fi/",
    entries: [
      { url: "https://rantalansaunalle.fi/english/",
        checkedAt: "2026-12-30T04:25:44.524Z",
        digest: "6085ef67e02eb5bc4c64e2fb5a7139042746ded0e17a65efb32ebca339a7fe6e",
        amenityNotes: { accessible: "Esteettömät WC-tilat. Uimalaiturilla on kahdet portaat käsijohteineen." },
        amenities: { accessible: true } },
      // Exact distinct Rantalan saunan uimaranta municipal current inventory (same existing native receipt as Lempoisten, separately named) expressly only dock, twin stairs. Current new operator firsthand https://www.visitlempaala.fi/content/fi/1/22551/Yleissaunat.html SHA0cd46cafd7368e0f63346da1214f0c9edea5d2a4def60cbf33ca0151e83f4dad at 2027-01-02T00:52:12.343Z exact Ruodasjarventie50, dock. Independent visit after reopening 9 Sep 2026 https://harrimannisto.com/sauna-arviot/ SHAa393f756d4ef43001dbfa31fee54692c264de62e1866ebb3c6ae96db5f14c8cf at 00:52:14.701Z twin steps. Finite review before continued development.
      {"url":"https://www.lempaala.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/ulkoliikunta-ja-ulkoilu/uimarannat-saunat-ja-talviuinti/uimarannat/","sectionId":"fi-rantalan-sauna-lempaala","checkedAt":"2027-01-02T00:08:03.009Z","digest":"189473a7ebfa4ec079b0c086cfbff8a2b4623f5472138ab9b835270614fa6213","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Rantalan saunan omassa julkisessa ranta-alueessa on laituri ja kahdet portaat veteen; nykyisessä dokumentoidussa kokonaisuudessa ei ole kiinteää uimahyppytornia. Tieto ei koske erillistä Ruotasjärven uimarantaa eikä anna hyppylupaa."}},
    ] },
  { section: "fi-rantasauna-iitti", name: "Rantasauna",
    code: "142", environment: "indoor", address: null,
    website: "https://radallaresort.fi/saunat/rantasauna/",
    entries: [
      { url: "https://radallaresort.fi/saunat/rantasauna/",
        checkedAt: "2026-12-30T04:24:25.387Z",
        digest: "c3ef20eb82095ed4410920fde8ca69cf47f53487a920daca0019bcc9ad40e469",
        amenityNotes: { accessible: "Saunan vieressä on esteetön WC." },
        amenities: { accessible: true } },
      // Current exact direct owner shore sauna room and combined ordinary named floating/shore visitor scope, all support rooms in shore. Complete independent current
      // regional 2026 product manual p19, municipal destination and actual 2026 group visit after separate Balladi meal. Independent city dedicated separate gym. Do not
      // extrapolate old 2026 dates, special New Year event tubs, or other resort services. https://radallaresort.fi/saunat/yleiset-saunavuorot/ SHA
      // 92e5ba2957bf34b63df171979b70903b655ecf16a851bae7c13f0c7dc38f895a; https://visitlahti.fi/wp-content/uploads/2025/08/visit-lahti-product-manual-2026-final.pdf SHA
      // 03b071f5194db58e4c4f4c9ac75255843aa5132aba2d82a15502cf9b4fcc1ff8; https://visitlahti.fi/matkailukohteet/lauttasauna-iitti/ SHA
      // 03b2c6f3b5fb951ac431dd111fc2dfe5ba57106aa7ed93541f1e6de819b274b1; https://www.kymenlaaksonekonomit.fi/uutiset/yritysvierailu-radalla-resort/ SHA
      // fb8265979e2ca1bed29a66ccef227c722f6a4cbc434b6a24ea63707997ddc90a; https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ravilinnan-vapaa-aikakeskus/kuntosali/ SHA
      // ec3dfd76a03d9dfb94754282a061a557f96b9c0203954912952b3c913bb9d3d5
      {"url":"https://radallaresort.fi/saunat/rantasauna/","sectionId":"fi-rantasauna-iitti","checkedAt":"2027-01-01T20:01:00.000Z","digest":"c3ef20eb82095ed4410920fde8ca69cf47f53487a920daca0019bcc9ad40e469","scoped119Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Radalla Resortin tavalliseen yleiseen ranta- ja lauttasaunapalveluun kuuluvat kaksi saunaa ja rantasaunan puku- ja pesutilat; saunakäyntiin ei kuulu omaa omatoimikuntosalia. Muut lomakeskuksen ja Iitin liikuntapalvelut ovat erillisiä.","hotTub":"Radalla Resortin tavallisen yleisen ranta- ja lauttasaunavuoron saunat ja tukitilat eivät sisällä erillistä lämmintä poreallasta; uinti on Urajärvessä. Erikseen ilmoitetut erikoistapahtumat ja muut lomakeskuksen palvelut eivät kuulu arvioon."}},
    ] },
  { section: "fi-rauman-maauimala-makis", name: "Rauman maauimala Makis",
    code: "684", environment: "outdoor", address: "Suvitie 1, Rauma",
    website: "https://raumanmakis.fi/",
    entries: [
      { url: "https://raumanmakis.fi/",
        checkedAt: "2026-12-30T04:25:57.293Z",
        correctedAddress: "Suvitie 2, Rauma" },
    ] },
  { section: "fi-rauman-uimahalli", name: "Rauman uimahalli",
    code: "684", environment: "indoor", address: "Aittakarinkatu 10, 26100 Rauma",
    website: "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/",
    entries: [
      { url: "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/",
        checkedAt: "2026-12-30T04:25:13.873Z",
        digest: "9664c61025216fc741c1c2c777f41332c823fd590e92efc3aaa149245c8c0de5",
        note: "Liikuntaesteisille on erilliset pukeutumis- ja peseytymistilat.",
        classGuidance: "Voit osallistua omatoimisesti Hydrohex-virtuaalivesijumppaan, kun tilaa ei ole varattu muuhun käyttöön.",
        amenities: { classes: true } },
    ] },
  { section: "fi-regatta-spa", name: "Regatta Spa",
    code: "078", environment: "indoor", address: "Merikatu 2, 10900 Hanko",
    website: "https://regattaspahotel.fi/spa-kylpyla/",
    entries: [
      // Current exact spa owner describes drinks on its terrace, while
      // the hotel Brasserie and its Sun Terrace are at Torikatu 2 (not
      // the spa at Merikatu 2). Current independent contact page:
      // https://regattaspahotel.fi/info/yhteystiedot/
      // 2027-01-01T20:13:54.427Z digestb52e9cb011c0cf95cf194bbcd85649b789a06a6f27a67e3b5d334f9ed7f00937.
      { url:"https://regattaspahotel.fi/spa-kylpyla/kylpylaosasto/",sectionId:"fi-regatta-spa",
        checkedAt:"2027-01-01T20:14:16.521Z",digest:"1f11f117c340f08b485e0b42d156c9fe23c1459a439b7165db111514303a7dce",
        withdrawRegattaTerraceCafe:true },
      { url: "https://regattaspahotel.fi/spa-kylpyla/regatta-span-aukioloajat/",
        checkedAt: "2026-12-30T04:24:32.278Z",
        digest: "a344164c022afffd3b188dbec203c3ee635b67ead6665effbbc1dc6bafe8e9b2",
        note: "Pyyhkeen tai kylpytakin ja tohvelit voi vuokrata kylpylästä." },
    ] },
  { section: "fi-ruissalon-kylpyla", name: "Ruissalon kylpylä",
    code: "853", environment: "indoor", address: "Ruissalon puistotie 640, 20100 TURKU",
    website: "https://ruissalospa.fi/en/spa-pools-and-saunas/",
    entries: [
      { url: "https://ruissalospa.fi/en/spa-pools-and-saunas/",
        checkedAt: "2026-12-30T04:24:28.012Z",
        digest: "6908a690c54c05e0b8485c3030f5987a252bd4a612f9223947b1f9407cfb2713",
        note: "Kylpylään voi tulla itsenäisesti 14-vuotiaana. Nuoremmat tarvitsevat mukaansa aikuisen." },
      { url: "https://ruissalospa.fi/vastuullisuus-ruissalon-kylpylassa/",
        checkedAt: "2026-12-30T05:46:31.760Z",
        digest: "c9c431ce4056de96abc376c12719a00e2b21dad08353b6c9a3b2702811038529",
        amenityNotes: { accessible: "Kylpylän yleisissä tiloissa voi liikkua pyörätuolilla. Hissi vie kaikkiin kerroksiin." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-rukatonttu-kuusamo", name: "Rukatonttu",
    code: "305", environment: "indoor", address: null,
    website: "https://rukatonttu.fi/sauna/",
    entries: [
      { url: "https://rukatonttu.fi/sauna/",
        checkedAt: "2026-12-30T04:25:26.307Z",
        digest: "3bdbcaadfc7f8528c877176ff4a82acdeba24447c525643028ad11da3f92d6f9",
        priorAdmission: {
          url: "https://rukatonttu.fi/sauna/",
          checkedAt: "2026-12-12T07:38:00.000Z",
          title: "Sauna",
          prices: [],
          terms: ["Operaattorin sivulla ei ole julkaistu yleisen saunavuoron hintaa tai aikaa; sivu tarjoaa tilaussaunaa ryhmille."],
        },
        admission: { title: "Yleinen saunavuoro", prices: ["18 € henkilöltä"], terms: ["Ota mukaan oma pyyhe."] } },
    ] },
  { section: "fi-runnin-kylpyla", name: "Runnin kylpylä",
    code: "140", environment: "indoor", address: "Runnintie 407, 74595 Runni",
    website: "https://spahotelrunni.fi/",
    entries: [
      { url: "https://spahotelrunni.fi/etusivu/aukioloajat/",
        checkedAt: "2026-12-30T04:25:27.345Z",
        digest: "781023de8f284ff3cfdefdbe053950e691e4ee446c7f9c88c78c13d8b4df19b3",
        note: "Infrapunasaunan tai yksityissaunan voi varata omaan käyttöön lisämaksusta." },
    ] },
  { section: "fi-rokuan-kylpyla", name: "Rokuan kylpylä",
    code: "889", environment: "indoor", address: "Kuntoraitti 2, 91670 Rokua",
    website: "https://www.rokua.com/hotelli/kylpyla/",
    entries: [
      { url: "https://www.rokua.com/juhlat-kokous/kokous/",
        checkedAt: "2027-01-01T00:38:15.312Z",
        digest: "bcbdf17076ccf2e60207d3ce9a2514b1014d13373a46245fc37e5d31b31027d9",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Kylpylähotellin mukaan kylpylän tilat ovat esteettömät. Altaaseen pääsyn apuvälineiden ja pukutilojen yksityiskohtia ei ole vahvistettu; kysy kylpylästä." } },
    ] },
  { section: "fi-rovaniemi-sauna-world", name: "Rovaniemi Sauna World",
    code: "698", environment: "mixed", address: "Olleronvaarantie 160, 96100 Rovaniemi",
    website: "https://laplandwinterpark.com/experiences/rovaniemi-sauna-world/",
    entries: [
      { url: "https://laplandwinterpark.com/experiences/rovaniemi-sauna-world-lunch-buffet-bundle/",
        checkedAt: "2027-01-01T00:05:26.973Z",
        digest: "c99e8f0dc5cf77bbb205fef14bee84014136f7e4e2858991426e314754c2c394",
        amenityNotes: { cafe: "Lapland Winter Parkin Hawu-ravintolassa voi ruokailla saunavierailun yhteydessä; saatavilla on myös sauna- ja buffetlounaspaketti." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-saariselan-sauna", name: "Saariselän Sauna",
    code: "148", environment: "mixed", address: "Koivupolku 1, 99830 Saariselkä",
    website: "https://www.saariselkavillas.fi/saariselansauna/",
    entries: [
      { url: "https://www.saariselkavillas.fi/saariselansauna/",
        checkedAt: "2026-12-30T04:26:03.433Z",
        digest: "7a49af7378bda23622b08f468e4e59c5c7fb5423c727a14cb7403b510b86c774",
        admission: { title: "Saunapassi", prices: ["8 saunakertaa 160 €"], terms: ["Passi käy yleisille saunavuoroille 12 kuukauden ajan."] } },
    ] },
  { section: "fi-saaristokylpyla-kasnas", name: "Saaristokylpylä Kasnäs",
    code: "322", environment: "indoor", address: "Kasnäsvägen 1294, 25930 Kasnäs",
    website: "https://www.kasnas.com/fi/spa/kylpylae",
    entries: [
      // Current exact owner lists five indoor basins and four outdoor,
      // corroborated by all nine typed active LIPAS508126 (2025-08-21).
      // The existing 10.8m record is the outdoor large basin, not a
      // second indoor main; preserve its independent name/length.
      {url:"https://www.kasnas.com/en/spa/spa",sectionId:"fi-saaristokylpyla-kasnas",
        checkedAt:"2027-01-01T13:56:14.692Z",digest:"0b042f9d65a913f8d32a97b3aa0c377108d7c5038a2083d946ef48863b995194",namedPhysicalInventory:true},

      { url: "https://www.kasnas.com/fi/spa/kylpylae",
        checkedAt: "2026-12-30T04:24:30.644Z",
        digest: "09deb20a647beaf9e998a8c5c77bcb4b7872808983c9ae6d3b03f2c9e3d23e0e",
        note: "Peseydy ja sauno ilman uima-asua. Altaassa pitää käyttää uima-asua." },
    ] },
  { section: "fi-salon-uimahalli", name: "Salon uimahalli",
    code: "734", environment: "indoor", address: "Urheilupuisto 1, 24100 SALO",
    website: "https://kohteet.visitsalo.fi/salon-uimahalli/",
    entries: [
      { url: "https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/",
        checkedAt: "2026-12-30T04:23:12.261Z",
        digest: "0946fd70a6401ea5e40e928c5f20f4728f467ce3e2b79f32c9b25555ec1b998c",
        note: "Harjoitteluaikaa on 2,5 tuntia. Treeni altaissa ja kuntosalilla päättyy puoli tuntia ennen hallin sulkemista." },
      { url: "https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/allasosasto/",
        checkedAt: "2026-12-30T04:23:13.784Z",
        digest: "9a1441e15ee8c9e9ea4cde47a19fec4c904c79b0fcf3ddef3a3b368c2738373d",
        classGuidance: "Valitse itsellesi sopiva virtuaalivesijumppa hyppyaltaan matalassa päässä olevalta näytöltä.",
        amenities: { classes: true } },
      // City's current pool page explicitly still links the 2 December
      // environmental-health announcement (checked 1 January 2027). The
      // advice concerns risk groups and washing facilities, not a closure.
      // No new test result or lifting of the advisory is published yet.
      // Recheck the existing pool-page fingerprint and this exact notice;
      // any changed edition requires human review, never a guessed end date.
      { url:"https://tiedotteet.salo.fi/salon-uimahallin-peseytymistilojen-suihkuvesista-on-loytynyt-legionellabakteereja/",
        checkedAt:"2027-01-01T08:35:25.265Z",digestCheckedAt:"2027-01-01T08:35:25.108Z",
        digest:"e546a6a44d34f955b247d10fba3f08b2b41715dde9f3ce5954fad1bb01bd1f04",
        plannedNotice:{from:"2026-12-02",ongoing:true,
          text:"Salon ympäristöterveydenhuollon 2.12.2026 tiedote: suihkuvesinäytteissä on todettu legionellabakteereja. Riskiryhmiin kuuluvia kehotetaan välttämään uimahallin pesutilojen käyttöä, kunnes torjuntatoimien onnistuminen on varmistettu näytteenotolla. Uusintanäytteet otetaan vuoden 2027 alussa. Kaupungin uimahallisivu viittasi edelleen tähän tiedotteeseen 1.1.2027. Tarkista viranomaisen ajantasainen ohje ennen käyntiä."} },
    ] },
  { section: "fi-santasportin-kylpyla", name: "Santasportin kylpylä",
    code: "698", environment: "indoor", address: "Hiihtomajantie 2, 96400 Rovaniemi",
    website: "https://santasport.fi/vapaa-aika/kylpyla/",
    entries: [
      { url: "https://santasport.fi/vapaa-aika/kylpyla/",
        checkedAt: "2026-12-30T04:24:29.995Z",
        digest: "3a357d4bfff2eb6f46ae455a59f2c26ce0685d4309af51d04019e0c1b294ecfe",
        note: "Uimashortsit, uimapuku ja bikinit käyvät uintiin. Uima-asun voi vuokrata vastaanotosta." },
    ] },
  { section: "fi-satamakonttorin-sauna-kemi", name: "Satamakonttorin sauna",
    code: "240", environment: "mixed", address: "Rantabulevardi 1, 94100 Kemi",
    website: "https://satamakonttori.com/in-english/",
    entries: [
      { url: "https://satamakonttori.com/sauna-ja-uinti/",
        checkedAt: "2026-12-30T05:47:44.222Z",
        digest: "bda063822306599e846498f375fb2001f818c2fe4b2397fa3bc74761baca45f6",
        amenityNotes: { relaxArea: "Saunalla on oleskelutila ja lasiterassi, jolla voi istua ja katsella merimaisemaa." },
        amenities: { relaxArea: true } },
      // Current operator whole sauna and lounge/glazed terrace warm tub plus separate bar old building, independently documented property conversion planned same
      // sauna/lounge/glazed terrace https://yle.fi/a/3-12419308 digest 302d7a32903f1667498961756ed18fd5e81aab229aba90bf6918cebfc2decf4d; current completed city tourism
      // https://visitkemi.fi/kohde/satamakonttori/ digest 6c8e5afea6f24507c2d600bd48b187fb0b4474f1c0a0323ddfdddb22fe4de92f. Preserve known warm tub/lounge/bar and no
      // transfer to other Kemi property.
      {"url":"https://satamakonttori.com/sauna-ja-uinti/","sectionId":"fi-satamakonttorin-sauna-kemi","checkedAt":"2027-01-01T17:14:00.000Z","digest":"bda063822306599e846498f375fb2001f818c2fe4b2397fa3bc74761baca45f6","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Satamakonttorin yleisen saunavuoron oma sauna-, pesu- ja oleskelutilakokonaisuus ei sisällä itsenäistä sisäkuntosalia. Baarin, kokous- ja muiden tilojen palvelut ovat erillisiä."}},
    ] },
  { section: "fi-sataman-viilu-sauna-jyvaskyla", name: "Sataman Viilu - Sauna",
    code: "179", environment: "indoor", address: null,
    website: "https://satamanviilu.fi/saunaan/",
    entries: [
      { url: "https://satamanviilu.fi/saunainfo/",
        checkedAt: "2026-12-30T06:51:13.056Z",
        digest: "54fd201f70afcfedb7107079e0b76b12fb89cc4d9a941040f75cf139162dd314",
        amenityNotes: {
          accessible: "Saunan terassille pääsee esteettömästi. Talvella järvivesialtaaseen ei ole esteetöntä kulkua, sillä pyörätuolihissi on pois käytöstä.",
        },
        amenities: { accessible: true } },
    ] },
  { section: "fi-satamosaaren-sauna-lappeenranta", name: "Satamosaaren sauna",
    code: "405", environment: "indoor", address: null,
    website: "https://ekvas.fi/saunat/",
    entries: [
      { url: "https://ekvas.fi/saunat/",
        checkedAt: "2026-12-30T04:25:58.052Z",
        digest: "63fd6563ab672806b145f567fa8afdbeb890933f6aa0248f3def8398da8531ef",
        admission: { title: "Satamosaaren saunat", prices: ["Yhteisvuoro 5 €", "Oma saunavuoro 15 € tunnilta"], terms: ["Merkitse oma vuorosi saunan varauslistaan."] } },
    ] },
  { section: "fi-saukko-iisalmen-uimahalli", name: "Saukko Iisalmen uimahalli",
    code: "140", environment: "indoor", address: "Joukolankatu 15, 74120 Iisalmi",
    website: "https://iisalmi.fi/vapaa-aika/liikunta/saukkouimahalli/",
    entries: [
      { url: "https://iisalmi.fi/vapaa-aika/liikunta/saukkouimahalli/",
        checkedAt: "2026-12-30T04:25:58.035Z",
        digest: "60eaa0dc0365762a276a1349e09b639dd9f59a176a5433bf8ac64a24df4fb0d3",
        note: "Jos ostat ikään sidotun lipun, varaudu todistamaan henkilöllisyytesi.",
        classGuidance: "Voit harjoitella omatoimisesti virtuaalivesijumppanäytön ohjeilla.",
        amenities: { classes: true } },
    ] },
  { section: "fi-savitaipaleen-uimahalli", name: "Savitaipaleen uimahalli",
    code: "739", environment: "indoor", address: "Peltoinlahdentie 15, 54800 Savitaipale",
    website: "https://www.savitaipale.fi/media/ajankohtaista/kuntatiedote-2-26.pdf?v=KIHXmRbjYp0WF5v_6t6RjGl5gnvwP60jIqgMZf6R2pg#page=4",
    entries: [
      // Current exact city service inventory: 20m main pool, distinct
      // adjacent children's pool and therapy pool. Municipal 2023
      // reopening brochure independently describes the same three.
      // https://www.savitaipale.fi/media/liikunta/savitaipaleen-liikuntapuisto23.pdf#page=1
      // Active LIPAS612085 exact site has no current basin count/measurements;
      // therefore only those owner-named physical basins, no invented numbers.
      {url:"https://savitaipale.fi/uimahalli",sectionId:"fi-savitaipaleen-uimahalli",
        checkedAt:"2027-01-01T14:53:54.694Z",digest:"9d808226564447fe4be73cb7460a73806e56025c7b80e7cd8969c3385f394a36",namedPhysicalInventory:true},
      // Current full municipality indoor sport inventory places the
      // municipal gym in Liikuntatalo at Jonni Myyräntie 1, the private
      // Savikunto at Peltoinlahdentie 11, and the pool at number 15.
      // Current pool page independently lists separate swim/gym products
      // and the pool visitor services. No guided activity restriction.
      // https://savitaipale.fi/uimahalli 2027-01-01T14:29:26.382Z
      // 9d808226564447fe4be73cb7460a73806e56025c7b80e7cd8969c3385f394a36
      {url:"https://savitaipale.fi/sisaliikunta",sectionId:"fi-savitaipaleen-uimahalli",
        checkedAt:"2027-01-01T14:29:26.303Z",digest:"f518573c69fd87846e4e7d8fff3fc34515eb3c775f31ca842209852b5e1d1f9b",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan sisäliikuntapaikkaluettelon ja uimahallin palvelukuvauksen (tarkistettu 1.1.2027) perusteella uimahallissa ei ole omaa yleisön omatoimikuntosalia. Erillinen Liikuntatalon kuntosali on Jonni Myyräntie 1:ssä ja yksityinen Savikunnon kuntosali Peltoinlahdentie 11:ssä. Uimahalli sijaitsee numerossa 15. Tarkista erillisten kuntosalien käyttöehdot. Tämä ei rajoita uimahallin vesiliikuntaa."}},
      { url: "https://savitaipale.fi/uimahalli",
        checkedAt: "2026-12-30T04:25:57.898Z",
        digest: "2eab069ed71bd9041114878f9f805b79db9fa4145e8e4317a479402437159338",
        note: "Sisäänkäynti uimahalliin on Paimensaarentien puolella." },
    ] },
  { section: "fi-savusauna-alavieska", name: "Savusauna",
    code: "009", environment: "indoor", address: null,
    website: "https://linnakallio.fi/saunat/",
    entries: [
      { url: "https://linnakallio.fi/saunat/",
        checkedAt: "2026-12-30T04:25:57.927Z",
        digest: "a965ee76b703b16e029f284deb7c7ab867fabab962bd6e233282f068acb1f394",
        amenityNotes: { hotTub: "Savusaunalle voi tilata erikseen kymmenen hengen paljun." },
        amenities: { hotTub: true } },
    ] },
  { section: "fi-scandic-aulangon-kylpyla", name: "Scandic Aulangon kylpylä",
    code: "109", environment: "mixed", address: "Aulangontie 93, 13220 Hämeenlinna",
    website: "https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",
    entries: [
      { url: "https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",
        checkedAt: "2026-12-30T07:03:36.118Z",
        digest: "2268dd86b11b39bcba5eea28d88e15c64f8e16599fd694f62e5eb9f058072900",
        note: "Ulkoallas suljetaan, kun ulkolämpötila laskee alle −15 °C:n.",
        priorAdmission: {
          url: "https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla",
          checkedAt: "2026-12-12T06:49:00Z",
          title: "Päiväkävijät",
          prices: [],
          terms: ["Päiväkävijöiden aukioloajat julkaistu; kertalipun hintaa ei ole julkaistu sivulla. Alle 10-vuotiaat vain aikuisen seurassa."],
        },
        admission: {
          title: "Kylpylän päiväliput",
          prices: ["Ma–pe klo 14 asti aikuinen 19,50 €, 3–12-vuotias 12 €", "Ma–to klo 14 jälkeen aikuinen 22 €, 3–12-vuotias 15 €", "Pe klo 14 jälkeen, la–su, arkipyhinä ja sesonkiaikoina aikuinen 28 €, 3–12-vuotias 18 €", "Alle 3-vuotiaat maksutta"],
          terms: ["Sesonkihinnat ovat voimassa viikoilla 8–9 ja 42–43, pääsiäisenä torstaista maanantaihin, heinäkuussa sekä 25.12.–6.1.", "Alle 10-vuotias pääsee allasosastolle vain aikuisen kanssa. Yksi avustaja pääsee maksutta avustajakortilla.", "Lippuun sisältyvät myös kuntohuone ja virtuaaliset vesijumpat. Hotellivieraille kylpylä sisältyy majoitukseen."],
        },
        amenities: { babysim: true, classes: true },
        classGuidance: "Vesijumpan voit tehdä itsenäisesti videon mukana. Marixir järjestää lisäksi uimakouluja sekä vauva- ja perheuintia." },
      // 2020 firsthand accessible travel assessment. Current exact spa
      // still lists these same two pools, but its accessibility page is
      // about the hotel generally; current lift operation is unconfirmed.
      // https://www.scandichotels.com/fi/hotellit/scandic-aulanko/kylpyla
      // Current exact spa checked 2027-01-01T09:37:20.138Z.
      {url:"https://www.palmuasema.fi/esteeton-kylpylaloma-scandic-aulangossa/",
        checkedAt:"2027-01-01T09:37:20.138Z",digestCheckedAt:"2027-01-01T09:37:19.872Z",
        digest:"f5a49febf95f7e28d2396a0e22e12628a83c407a5db2aa51d3131916e43b4a28",
        sectionId:"fi-scandic-aulangon-kylpyla",scopedNote:"Palmuaseman 13.12.2020 julkaistussa omakohtaisessa esteettömyysarviossa Aulangon monitoimialtaassa ja kuntouintialtaassa oli levyallasnostimet suihkupyörätuolia varten. Naisten pukutiloissa oli esteetön wc, ja suihkupyörätuoleja oli lainattavana. Molemmat altaat löytyvät myös nykyisestä kylpyläkuvauksesta. Nostinten ja apuvälineiden nykyistä saatavuutta tai toimintaa ei ole vahvistettu; kysy kylpylästä ennen käyntiä."},
      // Current Finnish and English operator editions agree on April 3.
      // An older Norwegian search edition reported April 16; do not extend
      // a closure from that conflicting cache. Scope a future notice and
      // advise visitors to verify reopening without altering normal hours.
      { url:"https://www.scandichotels.com/en/hotels/scandic-aulanko",
        checkedAt:"2027-01-01T08:57:39.754Z",
        digest:"3b0c3fb6cd926b6740e2ae6ec8403f3ca3e6c2dd8047629e275e2df2e912a29e",
        plannedNotice:{from:"2027-03-30",to:"2027-04-03",
          text:"Scandicin 1.1.2027 tarkistettujen tietojen mukaan kylpyläosasto, kuntosali, keilahalli ja kahvila ovat vuosihuollon vuoksi suljettuina 30.3. klo 11 alkaen; uudelleenavaus on ilmoitettu 3.4.2027 klo 14. Hotelli palvelee normaalisti. Varmista uudelleenavaus ennen käyntiä."} },
    ] },
  { section: "fi-seinajoen-uimahalli", name: "Seinäjoen uimahalli",
    code: "743", environment: "indoor", address: "Kirkkokatu 15, 60100 Seinäjoki",
    website: "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/",
    entries: [
      { url: "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/hinnasto/",
        checkedAt: "2026-12-30T04:22:16.058Z",
        digest: "8e9945a6961915679823d44c1be590012840d76e092208ecf94141470872f706",
        note: "Uima-asun ja pyyhkeen voi vuokrata erikseen." },
      { url: "https://www.cafeshopvapari.fi/yhteystiedot.html",
        checkedAt: "2026-12-31T23:49:33.902Z",
        digest: "98fa74971c4bca161da8f82af47c0072723d6cb7b189b7a9aa9a8939943e8cf4",
        amenityNotes: { cafe: "Cafe & Shop Vapari toimii uimahalli-urheilutalossa. Tarkista kahvion omat aukioloajat." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-sinetan-saunahuone-rovaniemi", name: "Sinetän Saunahuone",
    code: "698", environment: "indoor", address: null,
    website: "https://saunahuone.fi/aloitussivu/sauna-1",
    entries: [
      { url: "https://saunahuone.fi/aloitussivu/sauna-1",
        checkedAt: "2026-12-30T04:25:57.997Z",
        digest: "d3b01420b4f4032ce0936104b723cdc029cfd21f48ad732f001a07318ec8f580",
        inventory: [],
        sectionId: "fi-sinetan-saunahuone-rovaniemi",
        pools: [
          { name: "Kylmäallas (lämpötila vaihtelee sään mukaan)", kind: "leisure", depth: [1.5, 1.5], add: true, temperature: [4, 10] },
        ] },
      // Exact current operator KIOSKI is a self-serve fridge of bottled
      // water and making tea or coffee, not a dedicated ordinary cafe.
      // Independent current operator booking confirms the fridge scope:
      // https://www.sumupbookings.com/sinetaen-saunahuone SHA cf92cc818b8c75bedc1366fd025697ffa1015795a1f72bfd8d9624277d7c8ccf
      // The exact current home page lists sauna, lounge, salt room and cold pool:
      // https://saunahuone.fi/ SHA 5eee3a7f033124408ca47168c8f16b998428968853b0724f03bc8956b28f0db7
      { url:"https://saunahuone.fi/aloitussivu/sauna-1",sectionId:"fi-sinetan-saunahuone-rovaniemi",checkedAt:"2027-01-01T18:24:00.000Z",digest:"d3b01420b4f4032ce0936104b723cdc029cfd21f48ad732f001a07318ec8f580",withdrawSinetaKioskCafe:true },
    ] },
  { section: "fi-siuntion-uimahalli", name: "Siuntion uimahalli",
    code: "755", environment: "indoor", address: "Lepopirtintie 80, 02570 Siuntio kk",
    website: "https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/",
    entries: [
      // Current exact public municipal pool profile expressly says two
      // pools, names ordinary exercise and lap pools, 28 and 27 °C.
      // LIPAS v2 505865 active event 2026-04-07, count2, total428 m²
      // equals 240+188, exact two 25 m basins. 2027-01-01T12:01:39.933Z
      // SHA256 48982590ac9253f37063b4b7cc2b294a8c688cb0e9752343ee6f634a501adf17.
      {url:"https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/",
        checkedAt:"2027-01-01T12:01:39.533Z",digest:"b0d72ab5e723a2235f3fb5591db63e4eeae4b36173d54a4dbad5fb01f55a9791",
        sectionId:"fi-siuntion-uimahalli",negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Siuntion kunnan ja LIPASin 1.1.2027 tarkistettujen nykyisten allasluetteloiden mukaan kunnan uimahallissa on kaksi allasta: vesiliikunta-allas (28 °C) ja kuntouintiallas (27 °C), molemmissa 25 m pitkä osuus. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto koskee kunnan uimahallia, ei hotellin muita palveluita."}},

      { url: "https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/",
        checkedAt: "2026-12-30T04:25:27.993Z",
        digest: "428f0b07b32524691877cb0c7e34431bd9ca82fece8ba5de148c7daa76dfd347",
        note: "Kassa suljetaan tuntia ja uintiaika päättyy puoli tuntia ennen hallin sulkemista.",
        classGuidance: "Vesiliikunta-altaalla voit valita Hydrohexin vesijumppa- tai uintitekniikkavideon ja harjoitella itsenäisesti.",
        amenities: { classes: true } },
    ] },
  { section: "fi-solbackan-uima-allas", name: "Solbackan uima-allas",
    reservationOnly: true,
    code: "753", environment: "indoor", address: "Massbyntie 101, 01150 Söderkulla",
    website: "https://www.solbacka.fi/",
    entries: [
      { url: "https://www.solbacka.fi/uima-allas",
        checkedAt: "2026-12-30T04:25:30.121Z",
        digest: "730f145628f1f5b873c3c7e66f1537a87d4f5542ab10919b1d57011daa224798",
        sectionId: "fi-solbackan-uima-allas",
        pools: [
          { name: "Uima-allas", length: 20, temperature: [28, 28] },
        ] },
    ] },
  { section: "fi-someron-uimahalli-loiske", name: "Someron uimahalli Loiske",
    code: "761", environment: "indoor", address: "Kiiruuntie 6, 31400 Somero",
    website: "https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/",
    entries: [
      // The city's public-service point identifies Kiiruuntie 6 and
      // explicitly confirms six lanes for this 25 m main pool.
      { url: "https://www.suomi.fi/palvelut/palvelupiste/someron-uimahalli-loiske-someron-kaupunki/ea197243-5c87-438f-9da3-9fa093072280",
        checkedAt: "2027-01-01T02:40:26.580Z",
        digest: "bdc05e54ab0c340aac58559027da76804a5c4e984abac0aa18f0255b1e4cc1bd",
        geometry: true, sectionId: "fi-someron-uimahalli-loiske",
        pools: [{ name: "Pääallas", kind: "lap", length: 25, lanes: 6 }] },
      { url: "https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/allastilat-ja-virtuaalivesijumppa/",
        checkedAt: "2026-12-30T04:24:34.920Z",
        digest: "09f98592b1a746ce5833c3f73ad6cc445ec8f5a79a5a80969b89166b0dfe7c07",
        note: "Altaan vieressä olevasta kaapista saa lainata vesijuoksuvyön maksutta.",
        classGuidance: "Voit seurata vesijumppaa näytöltä sekä terapia-altaassa että isossa altaassa.",
        amenities: { classes: true } },
    ] },
  { section: "fi-st-george-care", name: "St. George Care",
    reservationOnly: true,
    code: "091", environment: "indoor", address: "Lönnrotinkatu 4, 00120 Helsinki",
    website: "https://www.stgeorgehelsinki.com/care/spa-and-gym",
    entries: [
      // Exact current operator accessibility FAQ: direct street entrance
      // has two steps; alternative via hotel main entrance lift. Scope
      // limited to the route and internal spa level, not water transfer.
      {url:"https://www.stgeorgehelsinki.com/hotel/accessibility",sectionId:"fi-st-george-care",
        checkedAt:"2027-01-01T16:13:09.347Z",digest:"2f5cfbd887dcce1a3842d37d34c29c3850a42e3b43f8fc77be39903aea69839d",
        positiveProofThrough:"2027-06-30",amenities:{accessible:true},
        amenityNotes:{accessible:"Kylpylän kadunpuoleisessa sisäänkäynnissä (Lönnrotinkatu 4) on kaksi porrasta. Pyörätuolilla pääsee St. George Care -kylpylään hotellin pääovien (Yrjönkatu 13) kautta hissillä. Kylpylän sisätilassa ei ole portaita. Tieto ei takaa pyörätuolista siirtymistä altaaseen tai saunan lauteille. Tarvittaessa varmista sopiva reitti hotellilta ennen käyntiä. Tiedot tarkistettu 1.1.2027."}},
      // The operator identifies the same spa's 8 m pool and distinct
      // cold plunge. These physical details do not confer public access.
      { url: "https://www.stgeorgehelsinki.com/private-parties-at-st-george-sare-spa",
        checkedAt: "2027-01-01T02:44:23.340Z",
        digest: "e1a11e6fdaa76e6751d72843dd0d52ff6da49e2f0c5a699ae8819e9b5829e681",
        geometry: true, sectionId: "fi-st-george-care", inventory: [],
        pools: [
          { name: "Uima-allas", kind: "leisure", add: true, measuredLength: 8 },
          { name: "Kylmäallas", kind: "leisure", add: true },
        ] },
      // The hotel's own dated maintenance notice does not overlap any of
      // the four listed public Moonlight Swim sessions. It changes no
      // general access condition or gym opening.
      { url: "https://www.stgeorgehelsinki.com/",
        checkedAt: "2027-01-01T02:44:23.608Z",
        digest: "a2eece7e84c620078e1fc8f13c3d9da5ed0d4d24f30af105c1eba4b1f708259f",
        plannedNotice: { from: "2027-02-22", to: "2027-02-26",
          text: "St. George Care -kylpylä on suljettu vuosihuollon vuoksi 22.–26.2.2027. Kuntosalin käyttöä ei ole ilmoitettu suljettavaksi. Tarkista tiedot hotellilta." } },
      { url: "https://www.stgeorgehelsinki.com/care/spa-etiquette-and-cancellations",
        checkedAt: "2026-12-30T06:51:38.232Z",
        digest: "00526d53bdbd1cbbf82cddfa76c6d41741e4800dc8bedc0d4793529978d54263",
        amenityNotes: { divingTower: "Allasalueella hyppääminen ja sukeltaminen on kielletty." },
        amenities: { divingTower: false } },
      { url: "https://www.stgeorgehelsinki.com/journal/moonlight-swim",
        checkedAt: "2026-12-30T08:02:30.758Z",
        // The visible header date changes daily; use the shared exact event
        // proof, including the live registration target. Keep original provenance.
        digestCheckedAt: "2026-12-31T15:58:50.000Z",
        digest: stGeorgeEventProof,
        priorAdmission: {
          url: "https://www.stgeorgehelsinki.com/care/spa-and-gym",
          checkedAt: "2026-12-12T22:57:00.000Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Kylpylä on hoitovieraiden ja jäsenten käytössä; sisältyy huonehintaan Cozy-huoneluokkaa lukuun ottamatta. Ikäraja 16 vuotta.", "Erillistä päivälipun hintaa ei ole julkaistu; hoitojen hinnat sisältävät kylpylän käytön.", "Kylpylä vain hoitoasiakkaille, jäsenille ja hotellivieraille (ei Cozy-huoneet); ikäraja 16 v. Jäsenyyden/day passin hintaa ei julkaista."],
        },
        retainTerms: ["Kylpylä on hoitovieraiden ja jäsenten käytössä; sisältyy huonehintaan Cozy-huoneluokkaa lukuun ottamatta. Ikäraja 16 vuotta.", "Erillistä päivälipun hintaa ei ole julkaistu; hoitojen hinnat sisältävät kylpylän käytön."],
        lastAdmission: "2027-04-16T21:15:00+03:00",
        admission: {
          title: "Moonlight Swim – iltauinti keväällä 2027",
          scope: "Vain erikseen varattavat iltauinnit 15.1., 19.2., 19.3. ja 16.4.2027 klo 21.15–22.45. Ikäraja 18 vuotta.",
          prices: ["Iltauinti 45 €/hlö", "Iltauinti ja lasi samppanjaa 66 €/hlö"],
          terms: ["Hinta sisältää sauna- ja allasosaston käytön 90 minuutiksi sekä teetä ja pientä syötävää.", "Ilmoittautuminen on sitova, kun lippu on ostettu."],
        } },
    ] },
  { section: "fi-suonenjoen-uimahalli", name: "Suonenjoen uimahalli",
    code: "778", environment: "indoor", address: "Kaatronkatu 1, 77600 SUONENJOKI",
    website: "https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",
    entries: [
      { url: "https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/",
        checkedAt: "2026-12-30T04:25:30.711Z",
        digest: "df94e6059209f7e65bbebd93c5540b15b66bce3d3cc33bd0fcf0414198137075",
        note: "Esteettömät pukuhuoneet ja ryhmäpukuhuoneet on varattava valvomosta etukäteen." },
    ] },
  { section: "fi-sysman-leirintaalueen-talviuintipaikka", name: "Sysmän leirintäalueen talviuintipaikka",
    code: "781", environment: "outdoor", address: "Huitilantie 3, 19700 Sysmä",
    website: "https://sysma.fi/avantouinti/",
    entries: [
      { url: "https://campingsysma.fi/aktiviteetit/",
        checkedAt: "2026-12-30T07:46:22.681Z",
        digest: "42d485d05c00e45602c5a813f3fa13bceed9b5890bea59787115298fb4df730e",
        amenityNotes: {
          sauna: "Talvella rantasauna toimii avantouimareiden pukuhuoneena. Huoltorakennuksen VIP-saunan voi vuokrata erikseen ympäri vuoden myös ilman majoitusta.",
          relaxArea: "Erikseen vuokrattavaan VIP-saunaan kuuluu pieni terassi sekä pukutila, jossa on sohvia ja pöytäryhmä.",
        },
        amenities: { sauna: true, relaxArea: true } },
      { url: "https://campingsysma.fi/ruokailu/",
        checkedAt: "2026-12-30T07:46:21.112Z",
        digest: "046d0093eecd73c4da950cab65e5576f3b172d45261144365c6a6dcb9def0348",
        amenityNotes: { cafe: "Camping Sysmän kahviossa on tarjolla aamiaista sekä suolaista ja makeaa kahvin kanssa." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-sysman-uimahalli", name: "Sysmän uimahalli",
    code: "781", environment: "indoor", address: "Toivolantie 8, 19700 SYSMÄ",
    website: "https://sysma.fi/",
    entries: [
      // Nov24 2026 municipal completed-renovation announcement confirms
      // the separate therapy pool was replaced in the 2022 completed work;
      // current operator reopened after the 2026 pipe work.
      // https://sysma.fi/2026/09/11/sysman-uimahalli-avataan-torstaina-17-9-2026/
      // Active exact LIPAS505970 as of 2027-01-01T14:54:30.013Z confirms
      // three basins, 144.25m². No numeric therapy dimensions or temp.
      {url:"https://sysma.fi/2026/11/24/sysman-kunnalle-50-000-euron-valtionavustus-uimahallin-peruskorjauksesta/",sectionId:"fi-sysman-uimahalli",
        checkedAt:"2027-01-01T14:54:30.745Z",digest:"376e0dedbc0bd52fea0ccf93364ae4162c4cd756d49f00224cf6384c3eddbae6",namedPhysicalInventory:true},
      { url: "https://sysma.fi/uimahalli/",
        checkedAt: "2026-12-30T04:23:49.378Z",
        digest: "44f5b396dd0509c4b1fd5285ab21357e740b78334107a7bb3e7d6459f24d30b6",
        note: "Maksaa voi käteisellä tai pankkikortilla. Myös ePassi, Smartum, Edenred ja Eazybreak käyvät." },
    ] },
  { section: "fi-syvajarven-talviuintipaikka-kirkkonummi", name: "Syväjärven talviuintipaikka",
    code: "257", environment: "mixed", address: "Upinniementie 238, 02400 Kirkkonummi",
    website: "https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091",
    entries: [
      // Completed June11 2026 renovation explicitly describes space only for
      // a possible future mobile sauna, and current 2026–27 winter conditions
      // still provide only the heated changing container.
      // https://kirkkonummi.fi/syvajarven-uimarannan-peruskorjaus-on-valmistunut-ranta-on-avattu-kayttoon/
      // https://kirkkonummi.fi/wp-content/uploads/2026/05/Syvajarven-uimaranta_Uimavesiprofiili_2025.pdf
      // Regulated exact Syväjärvi 2025 site safety/equipment profile directly
      // downloaded and text verified 2027-01-01T15:29:14.277Z SHA256
      // cc16f22ee4eb5b0ad0ae981c3a4f9dfd088ceadb6395b50c5e73cfc1f6b9cd00.
      // Current official guide locates the municipal indoor gym at Gesterbyntie 41.
      // https://kirkkonummi.fi/wp-content/uploads/2026/02/Kotona-Kirkkonummella-FI.pdf#page=12
      // 2027-01-01T15:29:14.419Z SHA256 3e80a2e9f80b4de414306abee76155c7a0d85e327a53f8e9e6fcb9f5a736d230
      // https://kirkkonummi.fi/uimahalli/
      // Reviewed 2027-01-01T15:29:40.019Z b45598ea67d254f13ee9d5b3611e013420b1d737dd32e2decfaea31d2212b46b
      // Complete completed June11 2026 site renovation adds only outdoor gym.
      {url:"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/",sectionId:"fi-syvajarven-talviuintipaikka-kirkkonummi",
        checkedAt:"2027-01-01T15:21:51.117Z",digest:"0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402",
        scoped105Amenity:true,negativeProofThrough:"2027-04-30",amenities:{"sauna":false,"gym":false},
        amenityNotes:{"sauna":"Kunnan nykyisellä talviuintikaudella Syväjärvellä on lämmitettävä pukukontti, mutta ei omaa yleistä saunapalvelua. Kesäkuussa 2026 valmistuneessa kunnostuksessa varattiin tila mahdolliselle tulevalle siirrettävälle saunakontille. Tämä ei ole vahvistus tulevasta rakentamisesta tai muiden toimijoiden saunoista.","gym":"Kunnan Syväjärven yleisessä talviuintipaikassa ei ole omaa yleisön omatoimikuntosalia sisätiloissa. Kesäkuun 2026 kunnostuksessa rakennettu ulkokuntosali on erillinen ulkoliikuntapalvelu. Kunnan uimahallin kuntosali sijaitsee osoitteessa Gesterbyntie 41; sen käyttöehdot tarkistettava erikseen."}},
      { url: "https://www.suomi.fi/palvelut/palvelupiste/syvajarven-uimaranta-ja-talviuintipaikka-kirkkonummen-kunta/d29f28cc-6a38-407a-a0c1-bec729a87091",
        checkedAt: "2026-12-30T04:22:38.814Z",
        digest: "57dfdb3958ca4695fe1499965a1333d434c2c09feddff80fe8a6ee9aad9dd73c",
        amenityNotes: { relaxArea: "Uimarannalla on 2 000 m²:n nurmialue auringonottoon kesäisin." },
        amenities: { relaxArea: true } },
      { url: "https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/",
        checkedAt: "2027-01-01T01:05:21.112Z",
        digest: "0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402",
        priorNote: "Kunnan talviuintikausi kestää lokakuun lopusta huhtikuun loppuun. Lämmitetyn pukukontin avaimen saa kunnan palvelupisteestä. Paikalla ei ole saunaa.",
        note: "Kunnan talviuintikausi kestää lokakuun lopusta huhtikuun loppuun. Lämmitetyn pukukontin avaimen saa kunnan palvelupisteestä. Kunta ilmoittaa talviuintipaikan kulkuosoitteeksi Upinniementie 230, 02480 Kirkkonummi; uimarannan yleinen palvelupaikka on Suomi.fi-sivulla Upinniementie 238. Kaupungin talviuintisivulla ei mainita saunaa. Pidä avain mukanasi myös uinnin aikana." },
      // Current exact winter changing container; completed June11 2026 renovation with future possible mobile sauna space, not current commercial scope. Current
      // regulated exact Syväjärvi public beach and independent municipal construction project.
      {"url":"https://kirkkonummi.fi/liikunta/ulkoilu-ja-virkistys/avantouintipaikat/","sectionId":"fi-syvajarven-talviuintipaikka-kirkkonummi","checkedAt":"2027-01-01T19:25:00.000Z","digest":"0076dd3504e10b50d0e669f619966fb76809ffda9622316aec7fa53a7f6b6402","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai kunnan talviuintipaikan tavallisessa omatoimisessa pukutilapalvelussa ei ole omaa kahvilapalvelua. Kesärannan muut palvelut, ulkokuntoiluvälineet ja mahdolliset tulevat palvelut ovat erillisiä."}},
    ] },
  { section: "fi-tahko-spa", name: "Tahko Spa",
    code: "297", environment: "indoor", address: "Keitaankatu 1, 73310 Tahkovuori",
    website: "https://tahkospa.fi/allasosasto/",
    entries: [
      { url: "https://tahkospa.fi/allasosasto/",
        checkedAt: "2026-12-30T04:24:33.142Z",
        digest: "a634bcdf184e8bc77562773e7f69ea360a8d04dbaec0392581b0ec04b2c7e914",
        note: "Oman saunavuoron voi varata myyntipalvelusta. Hintaan sisältyvät oleskelutila, pyyhkeet, pesuaineet ja pääsy allasosastolle." },
    ] },
  { section: "fi-taivalkosken-uimahalli", name: "Taivalkosken uimahalli",
    code: "832", environment: "indoor", address: "Taivalvaarantie 2, 93400 Taivalkoski",
    website: "https://tieraresort.fi/uimahalli/",
    entries: [
      { url: "https://tieraresort.fi/uimahalli/",
        checkedAt: "2026-12-30T04:25:58.141Z",
        digest: "efdb27e09c3686329e97949bb687b827f1ed46d555c83de357d3f3f5b5dcd4ba",
        newPool: { name: "Uima-allas", kind: "lap", length: 17 } },
    ] },
  { section: "fi-tammisaaren-uimahalli", name: "Tammisaaren uimahalli",
    code: "710", environment: "indoor", address: "Flemingsgatan 19, 10600 Tammisaari",
    website: "https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/",
    entries: [
      { url: "https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/",
        checkedAt: "2026-12-30T04:25:58.206Z",
        digest: "6c375c766ed4775f987d7adbe4e2134d194613c1e0965a0f2cc34dafe640a3a5",
        note: "Ota oma pyyhe ja uima-asu mukaan. Halli ei tällä hetkellä vuokraa niitä." },
      // Current Swedish city exact hoppsvikt 1m and klattervagg 3m, Finnish current complete four pools https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/altaat/
      // digest 29e4ddfbba9786e781efc8a4dd4d60d6a7eb3356e10bb2e822248403f2488b49; current reopen Nov2 https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/ digest
      // 8f0dfb8180be45fdfeb26424772ead6d536e4d21b231865c4f620014f09e2cd5; active exact LIPAS505787 https://api.lipas.fi/v2/sports-sites/505787 Sep11 2024 complete four
      // and sole reported 1m apparatus; UKTY historic technical card p181 https://ukty.fi/wp-content/uploads/2021/02/hallikortit.pdf one reported 1m corroboration, no
      // inference from blank fields alone. Preserve existing independent geometry and jumping rules.
      {"url":"https://www.raseborg.fi/idrott-halsomotion-och-friluftsliv/simhallen/bassanger/","sectionId":"fi-tammisaaren-uimahalli","checkedAt":"2027-01-01T17:50:00.000Z","digest":"3b0f42d1190bdaee9fa6ab50577d3570909c757db388b633e72a11a344ff40c3","scoped111Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tammisaaren uimahallin nykyisessä allasosastossa ei ole erillistä kiinteää hyppytornia. Ison altaan kaupungin ilmoittamat välineet ovat metrin joustava hyppylauta ja erillinen kolmen metrin kiipeilyseinä. Hyppy- ja kiipeilypaikkojen käyttö määräytyy henkilökunnan ohjeiden mukaan; niiden aukioloa ei taata."}},
    ] },
  { section: "fi-tampereen-uintikeskus", name: "Tampereen uintikeskus",
    code: "837", environment: "indoor", address: "Joukahaisenkatu 7A, 33540 TAMPERE",
    website: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala",
    entries: [
      // City names the entire six-basin indoor main/extension
      // inventory, incl wading (30 cm) and small cold basin. Active
      // LIPAS v2 505972 event 2024-09-12 total1897 m²
      // =1100+400+196+120+80+1, the four existing and two omitted
      // separate types, ordinary 27 °C, wading28 and cold7.
      // Scope excludes the adjacent outdoor facility.
      {url:"https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-uintikeskus",
        sectionId:"fi-tampereen-uintikeskus",checkedAt:"2027-01-01T12:23:34.005Z",
        digest:"c6e330d5e93811a29eb1ab5c3675a1846e5f72c0bbcafe90e208eba51ecef053",
        completeCoolInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Tampereen kaupungin ja LIPASin 1.1.2027 tarkistettujen allastietojen perusteella Uintikeskuksen sisätiloissa on kuusi allasta: 50 m:n uintiallas, 25 m:n harjoitusallas, opetusallas, hyppyallas, 30 cm:n kahluuallas ja pieni kylmäallas. Erillistä lämmintä poreallasta tai poreammetta ei ole. Tieto ei koske viereistä maauimalaa."}},
      { url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-uintikeskus",
        checkedAt: "2026-12-30T04:21:39.089Z",
        digest: "c6e330d5e93811a29eb1ab5c3675a1846e5f72c0bbcafe90e208eba51ecef053",
        note: "Kuntosalilla on omat pukuhuoneet ja sinne voi tulla myös ilman uintikäyntiä. Kuntosalin ikäraja on 15 vuotta." },
    ] },
  { section: "fi-tanhuvaara-sport-spa", name: "Tanhuvaara Sport Spa",
    code: "740", environment: "indoor", address: "Moinsalmentie 1042, 57230 SAVONLINNA",
    website: "https://tanhuvaara.fi/sport-spa/",
    entries: [
      { url: "https://tanhuvaara.fi/sport-spa/",
        checkedAt: "2026-12-30T04:25:59.189Z",
        digest: "4b2da08ace24f52083d770586dd30917904c0b75619ba74a20695cf2124ebe55",
        note: "Virtuaalivesijumpassa voit valita harjoituksen itse ja edetä omaan tahtiin.",
        classGuidance: "Valitse virtuaalivesijumpasta itsellesi sopiva ohjelma ja harjoittele omaan tahtiisi.",
        amenities: { classes: true } },
    ] },
  { section: "fi-teivaan-hehku-lahti", name: "Teivaan Hehku",
    code: "398", environment: "indoor", address: null,
    website: "https://teivaanhehku.fi/",
    entries: [
      { url: "https://teivaanhehku.fi/",
        checkedAt: "2026-12-30T04:25:58.780Z",
        digest: "106decec3e7c8f3325027792d03bf1b1b602df06b39e6f48eafe7beae97014df",
        inventory: [],
        sectionId: "fi-teivaan-hehku-lahti",
        pools: [
          { name: "Lämminvesiallas", kind: "leisure", add: true, temperature: [34, 34] },
        ] },
      // Current exact two sauna ordinary sections and private distinction, independent 2025 completed owner interview p4
      // https://lomaposti.fi/wp-content/uploads/2025/06/LOMAPOSTI_Kesa-2025_web.pdf digest 508ce69732cdabd224c66db2a416efbb49c0ac475c81d97f56c02040c8981ad0 and official
      // current whole property municipal tourism https://visitlahti.fi/etusivu/ammattilaiset/kokous/kokoustilat/lokki/ digest
      // d6642d89109c06436bdc65c7cc6abc947b896185ca0994cf9928dad464540fdd. Supplier route403 held; preserve known public warm pool and private poreallas.
      {"url":"https://teivaanhehku.fi/saunatilat-lahdessa/","sectionId":"fi-teivaan-hehku-lahti","checkedAt":"2027-01-01T17:14:00.000Z","digest":"e6027cb91750d10dee882421a4d8e212f09bc14d4c2f0792d24c23463ee1ec29","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Teivaan Hehkun yleisen saunavuoron saunatiloissa ja niiden puku-, pesu- ja oleskelutiloissa ei ole itsenäistä sisäkuntosalia. Ravintola, yksityistilaisuudet ja muut liikuntapalvelut ovat erillisiä."}},
    ] },
  { section: "fi-tervanokan-sauna", name: "Tervanokan sauna",
    reservationOnly: true,
    code: "186", environment: "mixed", address: "Tervanokantie 10, 04400 Järvenpää",
    website: "https://www.tervanokansatama.com/",
    entries: [
      { url: "https://www.tervanokansatama.com/",
        checkedAt: "2026-12-30T04:25:59.400Z",
        digest: "6a710b1b9bf0a25111a29ee793b187337c411b2773ddde450eca8e3223e79502",
        note: "Yhteissaunassa käytetään uima-asua tai pyyhettä. Ota mukaan oma pyyhe ja laudeliina." },
      // Current owner exact public 20-person sauna and heated changing/shower facilities, ordinary current winter avanto. Independent municipal Business Järvenpää firsthand 2025 entrepreneur interview https://businessjarvenpaa.fi/yritystarina/yrittaja-jari-siren-saa-asioita-tapahtumaan/ native SHA cd5b97db8c7badf1ae733dfeb74620adbc6f2a4d05db6bf3fe491164f9e07997 at 01:53:03.272Z confirms actual electric sauna container opened Oct2024 and year-round permission. Current Dec2026 city future permanent sauna still planning only https://www.jarvenpaa.fi/asuminen-ja-ymparisto/hankkeet/keskustan-ja-rantapuiston-kehittaminen/rantapuiston-ja-tervanokan-kehittaminen-usein-kysytyt-kysymykset native SHA 1d6345dd9ff30b4d92ac214d6c158467da0f50cb3c5cc11d445da3a2d54623fb at 01:53:04.798Z. No future claim or separate tub scope.
      {"url":"https://www.tervanokansatama.com/sauna","sectionId":"fi-tervanokan-sauna","checkedAt":"2027-01-02T01:53:00.271Z","digest":"b47fcc5506a911e917e0fbd231d5e8cc9bb6e1da5af8eaf8652774ca51e156a4","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Tervanokan nykyisessä yleisösaunan vuonna 2024 avatussa sähkösaunakontissa ja siihen liittyvissä puku- ja suihkutiloissa ei ole omaa kuntosalia. Terassi, tulipaikka, avanto ja alueen muu liikunta ovat erillisiä palveluja. Pysyvän saunan kaavoitus ei ole valmistunut rakennus."}},
    ] },
  { section: "fi-tervon-avantouintipaikka", name: "Tervon avantouintipaikka",
    code: "844", environment: "outdoor", address: "Lekunniementie 2, 72210 Tervo",
    website: "https://www.suomi.fi/palvelut/palvelupiste/avantouinti-tervon-kunta/ea4d7116-0a21-4f3b-b5e1-531809c40efc",
    entries: [
      // The current municipal winter service supersedes the old unproven
      // visitor note, which incorrectly claimed no season or fee was known.
      // Preserve the independently verified seasonal ticket and sauna fact.
      { url: "https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/",
        checkedAt: "2027-01-01T02:10:32.010Z",
        digest: "de1a7ee77b3681bbf54320720e644ecf79008513d670a90efcce116805ac4bcb",
        priorNote: "Avantouintipaikka Tervonsalmen venesatamassa Lekunniementien päässä (Tervon kunta, Suomi.fi päivitetty 6.6.2025). Satama käytettävissä vapaasti; sataman palveluihin kuuluvat sauna, suihku, wc ja grillikatos (Pohjois-Savon liitto 25.8.2026). Päivittäisiä aikoja, kautta tai maksua ei ole julkaistu.",
        note: "Avantouintipaikka Tervonsalmen venesatamassa Lekunniementien päässä. Syksystä kevääseen käytössä on maksullinen talviuinti; kausimaksuun sisältyvät uintioikeus ja pukutilojen avain. Tarkkoja kausipäiviä tai päivittäisiä aukioloaikoja ei ole julkaistu." },
      { url: "https://www.pohjois-savo.fi/viestinta/uutiset/2026/08/lekunniemen-vierasvenesatama-uudistuu-tervossa.html",
        checkedAt: "2026-12-30T04:34:05.405Z",
        digest: "022018ab433eaa1e8d33bb4d988bd4b5f3b2cbe5767d086424ccdeb8cbfbe337",
        amenityNotes: { sauna: "Lekunniemen vierasvenesatamassa on sauna. Tarkista talviajan käyttömahdollisuus etukäteen." },
        amenities: { sauna: true } },
      // The exact port operator describes summer sauna availability only.
      // Do not infer winter sauna access from the separate ice-swim ticket.
      { url: "https://www.tervo.fi/liikenne-ja-yleiset-alueet/satamat-ja-venepaikat/",
        checkedAt: "2027-01-01T02:10:32.388Z",
        digest: "45524ae79b1b9cbbf381a20f39cf293282b829425ecd7c569f3592776a4ad89c",
        priorAmenities: { sauna: { available: true,
          source: { url: "https://www.pohjois-savo.fi/viestinta/uutiset/2026/08/lekunniemen-vierasvenesatama-uudistuu-tervossa.html", checkedAt: "2026-12-30T04:34:05.405Z" },
          note: "Lekunniemen vierasvenesatamassa on sauna. Tarkista talviajan käyttömahdollisuus etukäteen.",
          guidance: "Lekunniemen vierasvenesatamassa on sauna. Tarkista talviajan käyttömahdollisuus etukäteen." } },
        amenityNotes: { sauna: "Sataman puulämmitteinen sauna on kunnan mukaan käytettävissä kesäkaudella avausmaksulla; asiakas huolehtii lämmityksestä. Avantouintikauden käyttöä ei ole vahvistettu." },
        amenities: { sauna: true } },
      // Exact current public winter changing key only; current municipal comprehensive existing sauna/shower/WC/grill harbor and summer planned renovation
      // https://www.tervo.fi/kunta-ja-paatoksenteko/hankkeet/tervon-vierasvenesataman-matkailukayton-kehittaminen/ digest
      // efda459a91f0e9dcf77455347b5e24116e18c8ce5a03193e1a351316b3da5c04; independent JTF grant authority same existing physical
      // https://www.pohjois-savo.fi/viestinta/uutiset/2026/08/lekunniemen-vierasvenesatama-uudistuu-tervossa.html digest
      // 022018ab433eaa1e8d33bb4d988bd4b5f3b2cbe5767d086424ccdeb8cbfbe337. Preserve sauna access unknown and no construction/availability projection.
      {"url":"https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/","sectionId":"fi-tervon-avantouintipaikka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"de1a7ee77b3681bbf54320720e644ecf79008513d670a90efcce116805ac4bcb","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tervonsalmen venesataman nykyisen kunnan talviuintipaikan pukutilassa ei ole itsenäistä sisäkuntosalia. Muut sataman ja kunnan palvelut ovat erillisiä.","hotTub":"Tervonsalmen venesataman nykyisen kunnan talviuintipaikan pukutila- ja avantoalueella ei ole erillistä lämmintä poreallasta. Sataman muiden saunapalvelujen käyttöä ei vahvisteta tällä tiedolla."}},
      // Current exact public winter key changing only and municipal complete existing harbor structures sauna/shower/WC/grill, independently exact 2026 JTF authority
      // documented scope previous109; planned 2027 works not completed.
      // https://www.tervo.fi/kunta-ja-paatoksenteko/hankkeet/tervon-vierasvenesataman-matkailukayton-kehittaminen/ SHA
      // efda459a91f0e9dcf77455347b5e24116e18c8ce5a03193e1a351316b3da5c04
      {"url":"https://www.tervo.fi/vapaa-aika-ja-hyvinvointi/liikunta/uimarannat-ja-avantouinti/","sectionId":"fi-tervon-avantouintipaikka","checkedAt":"2027-01-01T18:50:00.000Z","digest":"de1a7ee77b3681bbf54320720e644ecf79008513d670a90efcce116805ac4bcb","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tervonsalmen venesataman nykyisen kunnan talviuintipaikan omassa pukutila- ja avantoalueessa ei ole kahvilapalvelua. Muut sataman saunapalvelut, Tervon keskustan yritykset ja suunniteltu sataman kunnostus ovat erillisiä."}},
    ] },
  { section: "fi-tesoman-uimahalli", name: "Tesoman uimahalli",
    code: "837", environment: "indoor", address: "Tuomarinkatu 7, 33310 TAMPERE",
    website: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala",
    entries: [
      { url: "https://www.tampere.fi/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tesoman-uimahalli",
        checkedAt: "2026-12-30T04:21:42.221Z",
        digest: "b4fe2ead6eb763ec3fd6420826413a97cbdb4f6fb2eae764ae17aba4449280c4",
        classGuidance: "Voit valita näytöltä virtuaalivesijumpan ja harjoitella omaan tahtiisi, kun altaassa ei järjestetä muuta ohjelmaa.",
        amenities: { classes: true } },
    ] },
  { section: "fi-tikkurilan-uimahalli", name: "Tikkurilan uimahalli",
    code: "092", environment: "indoor", address: "Läntinen Valkoisenlähteentie 50, 01300 VANTAA",
    website: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/tikkurilan-uimahalli",
    entries: [
      // Current municipal PTV and Vantaa's comparative indoor facility inventory
      // explicitly identify main 50 m, teaching and diving pools.
      // https://www.vantaa.fi/fi/vapaa-aika-ja-harrastukset/liikunta-ja-ulkoilu/sisaliikuntatilat
      // 2027-01-01T11:57:15.871Z 051ee91c494dc03cc445708a742741475a7dbd20d6effb7cab7fda77e2dac89e.
      // Active LIPAS v2 505983 event 2026-01-27 total800 m² =660+60+80,
      // all 28 °C. 2027-01-01T12:01:02.511Z SHA256
      // 5f6f6f949d2832fd202ee1d64a7bec8ed87f72985dd356a589690b1b7b2e6272.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/tikkurilan-uimahalli-vantaan-kaupunki/dbb3ab94-82c7-494a-833b-dde561ad9eb7",checkedAt:"2027-01-01T12:01:02.002Z",
        digest:"1c41d2b12d5a340ea6ee4d5089f26dac802dcd85b713bf01b2ab5998e903e3c0",sectionId:"fi-tikkurilan-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Vantaan kaupungin ja LIPASin 1.1.2027 tarkistettujen nykyisten allasluetteloiden mukaan Tikkurilan uimahallissa on 50 m iso allas, opetusallas ja hyppyallas (28 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole. Hyppyallas on erillinen uimahyppyihin tarkoitettu allas."}},
      { url: "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/tikkurilan-uimahalli",
        checkedAt: "2026-12-30T04:22:57.112Z",
        digest: "194ea41d3eb8e6a32b51fce5196b61374a361671d723c1910ffa9290352af241",
        note: "Isoon altaaseen pääsee allashissillä tai loivia portaita pitkin. Portaiden kummallakin puolella on käsijohde." },
    ] },
  { section: "fi-tohlopin-tynnyrisauna-tampere", name: "Tohlopin tynnyrisauna",
    code: "837", environment: "indoor", address: "Pyydyspohjankatu 1, 33310 Tampere",
    website: "https://sites.google.com/view/tohlopinuimaseura/tohlopin-tynnyrisauna",
    entries: [
      { url: "https://sites.google.com/view/tohlopinuimaseura/tohlopin-tynnyrisauna",
        checkedAt: "2026-12-30T04:25:59.654Z",
        digest: "d2185af590d704b7693933443422586acefc78dac666f25dc398c70a3843eb3c",
        amenityNotes: {
          accessible: "Saunaan ja pukutiloihin kuljetaan portaita pitkin. Laiturille ei ole esteetöntä ramppia, eikä saunassa tai pukutiloissa ole erillisiä tukikaiteita.",
        },
        amenities: { accessible: false },
        retireNotes: ["Yleiset saunavuorot ti–to, la ja su; ma ja pe ei vuoroa."] },
      // 2026 Yle firsthand old temporary barrel+small changing building; existing operator current exact native evidence d2185af590d704b7693933443422586acefc78dac666f25dc398c70a3843eb3c.
      // Native city adopted new building decision 23:21:22.159Z digest 02e722c9fce888bb7ea1e9ae2d457daa058f196ca60d9d3c398301ac723d9f63 distinguishes future café possibility.
      // Separate beach summer service-building kiosk at Epilänkatu 64, firsthand native 23:21:24.531Z digest 53f53e90b8cd239ea5ecbe56ad910429a1e3514c3ed7ecbfea003895821d07a8.
      {"url":"https://yle.fi/a/74-20214339","sectionId":"fi-tohlopin-tynnyrisauna-tampere","checkedAt":"2027-01-01T23:21:26.171Z","digest":"1c09495a3595b4dad03ec0e3abdc9af8baa3dfc4450436441aef819d9309cc3c","scoped123Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tohlopin nykyinen yleinen tynnyrisauna ja lämmitetty uimakoppi eivät sisällä omaa kahvilaa tai kioskikahvilapalvelua. Rannan erillinen kesähuoltorakennuksen kioski ei kuulu sauna- ja talviuintipalveluun. Suunnitteilla oleva uusi Laulujoutsen-saunarakennus on eri hanke; tästä ei päätellä sen avautumisaikaa."}},
      // Current exact association single barrel sauna, heated swim cabin and lake, seasonal public WC; transfer July1 2026 to Laulujoutsen operator explicitly
      // unchanged. Current city exact winter site and adopted lease separate new building
      // https://tampere.cloudnc.fi/fi-FI/Viranhaltijat/Kiinteistoumljohtaja/Tohlopin_uimarannan_yleisen_saunan_raken%28490218%29 digest
      // 02e722c9fce888bb7ea1e9ae2d457daa058f196ca60d9d3c398301ac723d9f63. Finite proof, no projected future opening.
      {"url":"https://sites.google.com/view/tohlopinuimaseura/tohlopin-tynnyrisauna","sectionId":"fi-tohlopin-tynnyrisauna-tampere","checkedAt":"2027-01-01T16:43:00.000Z","digest":"d2185af590d704b7693933443422586acefc78dac666f25dc398c70a3843eb3c","scoped108Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tohlopin nykyisen yleisen tynnyrisaunan ja lämmitetyn uimakopin palvelussa ei ole sisäkuntosalia. Uusi erillinen saunarakennushanke ei kuulu tähän arvioon.","hotTub":"Tohlopin nykyisen yleisen tynnyrisaunan palvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Tohloppijärvessä."}},
    ] },
  {section:"fi-urheiluhallit-kallio",name:"Urheiluhallit Kallio",code:"091",
    environment:"indoor",address:"Helsinginkatu 25, 00510 Helsinki",website:"https://www.urheiluhallit.fi/hallit/kallio/",
    entries:[
      // Current exact operator names four pools, current LIPAS505803
      // (2026-12-03) independently complete four, area392=300+78+12+2:
      // lap, children/teaching, water-massage, cold. Current owner
      // water-massage30°C depth1m and cold6–8°C depth1m differ from
      // registry nominal temperatures; preserve operator facts only.
      // Neither source specifies a whirlpool; no classification.
      {url:"https://www.urheiluhallit.fi/hallit/kallio/",sectionId:"fi-urheiluhallit-kallio",
        checkedAt:"2027-01-01T12:34:07.043Z",digest:"f7d2f66bcb492a517d2f209da9e7a6ebbbef51b87a13157ae6ef6ce2f1e1bebb",
        basinInventoryOnly:true},
    ]},
  { section: "fi-toolon-uimahalli", name: "Töölön uimahalli",
    code: "091", environment: "indoor", address: "Topeliuksenkatu 41a, 00250 Helsinki",
    website: "https://www.urheiluhallit.fi/hallit/toolo/",
    entries: [
      // Exact current operator comprehensive six basins; independently
      // active LIPAS505987 (2026-12-17) six, total380.5=250+46+3.5+7+48+26.
      // Omitted paddling3x2m and cold2x2m; current owner depths .2m
      // and .7–1.4m/temperatures30°C and6–8°C. No claim separate
      // hotTub: the dedicated massage/relaxation basin is not
      // necessarily a whirlpool. Preserve four existing records.
      {url:"https://www.urheiluhallit.fi/hallit/toolo/",sectionId:"fi-toolon-uimahalli",
        checkedAt:"2027-01-01T12:34:06.963Z",digest:"43c56ff5e4f9c03ec5f0991f2835abf19b299bf862301ea7169d81a6ef074349",
        basinInventoryOnly:true},
      { url: "https://www.urheiluhallit.fi/hallit/toolo/",
        checkedAt: "2026-12-30T04:21:39.894Z",
        digest: "43c56ff5e4f9c03ec5f0991f2835abf19b299bf862301ea7169d81a6ef074349",
        classGuidance: "Uimahallissa järjestetään Virtuaalivesi-ryhmäliikuntatunteja.",
        amenities: { classes: true } },
    ] },
  { section: "fi-tornion-uimahalli-kylpyla", name: "Tornion uimahalli-kylpylä",
    code: "851", environment: "indoor", address: "Viidankatu 22 a, 95420 Tornio",
    website: "https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    entries: [
      { url: "https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
        checkedAt: "2026-12-30T04:25:58.303Z",
        digest: "48eefcd3b5b807f059e46a603659df0bed3bbcf7e3003e1abb44d405b8a7a3d3",
        note: "Kuntouintialtaassa on allasnostin. Kysy etukäteen nostimen siirtämisestä terapia-altaalle." },
      // Complete adopted municipal indoor sports room allocation section 3.1 explicitly different Putaan gym versus own pool mirror hall, pools and fireplace
      // https://www.tornio.fi/wp-content/uploads/2025/03/liikuntapaikkavuorojen-jakoperusteet-25.pdf SHA
      // 1d345546974ed60448d4922acaf3ba71d87513dc99ced8a2fe845673cc5d029c; current owner Putaan distinct gym and current address Viidankatu 20
      // https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/sisaliikuntapaikat/putaan-liikuntahalli/ SHA
      // 4479e526bb7a524e7cd966d2fd437aacb2c77c28fd07626bb7d4ff2352ee23af; independent completed full renovation same exact water hall
      // https://www.systemair.com/fi-fi/asiantuntemus/referenssit/tornion-uimahalli SHA a39ac1d0a965302b298be2dc156e3e91b090fd25073c9619f2e6c42632aeb3fb. No broader
      // campus claim; preserve mirror hall and classes.
      {"url":"https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/","sectionId":"fi-tornion-uimahalli-kylpyla","checkedAt":"2027-01-01T20:53:40.654Z","digest":"48eefcd3b5b807f059e46a603659df0bed3bbcf7e3003e1abb44d405b8a7a3d3","scoped121Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Tornion uimahallin omissa yleisöuintitiloissa ei ole erillistä kuntosalia. Putaan liikuntahallin kuntosali on erillinen liikuntatila Viidankatu 20:ssä. Uimahallissa on erikseen varattava peilisali, allastilat ja takkahuone; ohjattu vesiliikunta säilyy omana palvelunaan."}},
    ] },
  { section: "fi-tropiclandia", name: "Tropiclandia",
    code: "905", environment: "indoor", address: "Kesäpolku 1, 65170 Vaasa",
    website: "https://www.tropiclandia.fi/",
    entries: [
      { url: "https://www.tropiclandia.fi/attraction/allasosasto/porealtaat-ja-saunat/",
        checkedAt: "2026-12-30T04:23:20.341Z",
        digest: "58bf20d651aa91bd703302b5c9246d48f6dee742c064befbab6919a19bcecc4b",
        note: "Riisu uima-asu ennen saunaan menoa." },
    ] },
  { section: "fi-tupaswillan-savusauna-laukaa", name: "Tupaswillan savusauna",
    reservationOnly: true,
    code: "410", environment: "mixed", address: "Ränssintie 5, 41370 Laukaa",
    website: "https://www.tupaswilla.fi/en",
    entries: [
      { url: "https://tupaswilla.fi/sauna/",
        checkedAt: "2026-12-30T04:33:53.273Z",
        correctedAddress: "Ränssintie 5, 41370 Kuusa" },
      // Current native owner exact canonical https://tupaswilla.fi/sauna/ names two distinct smoke sauna offerings and support, small sauna changes/washes in main basement separate fireplace/wood sauna. Current native whole separate banquet rooms https://tupaswilla.fi/tilat/ SHA 614061ddc036efe414b3bc523112aa9dd8ed5ee84e77891eeb69a0c6c7f7d83a. Independent 2025 firsthand actual peat sauna wash/changing/lower sauna entry room scope https://finlandnaturally.com/sauna/tupaswilla-peat-sauna/ SHA 4ddbbd502de56a48d946a5f228c0fb3aa2d18e1c4e2b48abcd5c354cab89b3c7 at 2027-01-02T01:55:51.181Z. Preserve current Kuusa address proof and reservation conditions, no café or tower claims.
      {"url":"https://tupaswilla.fi/sauna/","sectionId":"fi-tupaswillan-savusauna-laukaa","checkedAt":"2027-01-02T01:55:47.535Z","digest":"df8fbe0d799dfacbc1f48effdcff05e00a62f81c023b8e630f178b64cbc70d9f","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Tupaswillan Mahtisavusaunan ja pienen savusaunan varattaviin sauna-, pesu- ja pukutiloihin sekä takkatupaan ei kuulu omaa kuntosalia. Kylpytynnyrit, saunojen kuistit, lampi ja perinnekeskuksen muut ohjelma- ja juhlapalvelut ovat eri asia."}},
    ] },
  { section: "fi-tuusulan-uimahalli", name: "Tuusulan uimahalli",
    code: "858", environment: "indoor", address: "Rykmentintie 1, 04300 Tuusula",
    website: "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    entries: [
      { url: "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/esteettomyys-uimahallissa/",
        checkedAt: "2026-12-30T04:22:35.060Z",
        digest: "fe38e7394155b79e136732ee2445ab121b80dfd10d0fee3fe14b626c066a508e",
        note: "Esteettömässä suihkussa on istuin, käsinoja ja tukikaide." },
      { url: "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-yhteystiedot-ja-aukioloajat/",
        checkedAt: "2026-12-30T04:22:36.590Z",
        correctedAddress: "Rykmentin puistotie 1, 04300 Tuusula" },
    ] },
  { section: "fi-uimahalli-heikinhalli", name: "Uimahalli Heikinhalli",
    code: "256", environment: "indoor", address: "Jääjoentie 2, 43900 KINNULA",
    website: "https://www.kinnula.fi/hyvinvointi-liikunta-ja-sote-palvelut/liikuntapalvelut/uimahalli.html",
    entries: [
      // Exact pool complete public basement spa, current school gym and public municipal
      // booking directory. https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/kuntosali.html
      // 2027-01-01T14:36:42.597Z e4d35540c4564e92ee3bd12ba103defceef2e8594b9c5279329e3ebdf8fdc1b4
      // https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/liikuntasali.html
      // 2027-01-01T14:36:42.773Z 60d1f88a55b4676333a94371edeebb713106817235b601f2937f39fe98d85ff0
      // https://juliusvaraus.fi/julius/faces/public/unitsAndTargets.jspx?companyId=180
      // 2027-01-01T14:47:13.006Z 01225c6d48698e557e5d013dddc72e953958384337a460f8fec7765efbf25eb2
      // https://www.kinnulanseurakunta.fi/kirkko-ja-tilat/seurakuntakoti names parish-room services.
      // https://www.kinnula.fi/tapahtumat/kuntopiiri-2.html documents separate school address.
      {url:"https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli.html",sectionId:"fi-uimahalli-heikinhalli",
        checkedAt:"2027-01-01T14:36:29.814Z",digest:"059128374c99c38ba946039516ff9a796b3cb7956b3546c6314f2878a7a71bd0",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kunnan uimahallin tilakuvauksessa sekä erillisessä liikuntatilojen varauskalenterissa Heikinhallissa ei ole omaa yleisön omatoimikuntosalia. Kunnan kuntosali ja liikuntasali sijaitsevat koululla (Keskustie 27). Uimahallin ja seurakuntakodin muut tilat ovat eri palveluja."}},
      { url: "https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/hinnasto.html",
        checkedAt: "2026-12-30T04:47:28.618Z",
        digest: "676ecbbe4ad11c2f3ef2fbfb056921caedcc9781553fa9fbc194777b038d0fbd",
        priorAdmission: {
          url: "https://www.kinnula.fi/hyvinvointi-liikunta-ja-sote-palvelut/liikuntapalvelut/uimahalli.html",
          checkedAt: "2026-12-12T06:41:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Uimahallilla on yleisöaukioloajat, mutta sisäänpääsymaksua ei ole julkaistu kunnan sivuilla — maksuttomuutta ei ole vahvistettu."],
        },
        admission: {
          title: "Uimahallin pääsyliput",
          prices: ["Aikuinen 5 €", "Lapsi 6–17 v. 3 €", "10 käyntiä aikuiselle 45 €, 6–17-vuotiaalle 27 €"],
          terms: ["Alle 6-vuotiaat uivat maksutta."],
        } },
      { url: "https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html",
        checkedAt: "2026-12-30T04:24:38.002Z",
        digest: "1782c9201c6e85c11f76f7fec185922d941036317b8357d6aa7ccfcfc5c416ef",
        priorNote: "Uimahalli on kunnan mukaan suljettu toistaiseksi.",
        note: "Lauantain yleisövuorot vaihtelevat viikoittain. Tarkista vuoro kunnan aikataulusta." },
    ] },
  { section: "fi-uimahalli-lahde", name: "Uimahalli Lähde",
    code: "563", environment: "indoor", address: "Uimarinkatu 2, 86300 Oulainen",
    website: "https://www.oulainen.fi/uimahalli-lahde",
    entries: [
      { url: "https://www.oulainen.fi/uimahalli-lahde",
        checkedAt: "2026-12-30T04:25:58.469Z",
        digest: "91f7baa490c57c516647f449b29c2e4e09a3697c36c823c979d176bdc1c7d2ae",
        note: "Kysy löytötavaroita lipunmyynnistä. Halli säilyttää tavaroita kolme kuukautta." },
      // Current city complete public and private gym directory is
      // corroborated by the 2021–2025 wellbeing report and 2026–2029 plan,
      // p6, explicitly two municipal and three private gyms.
      // https://www.oulainen.fi/sites/oulainen.fi/files/Hyvinvointikertomus%202021-2025%20ja%20hyvinvointisuunnitelma%202026-2029.pdf#page=6
      // https://www.oulainen.fi/jaahalli-oula-areena Kotimarjalankatu 1
      // 2027-01-01T14:30:37.723Z 948b703d16851afffde98736d5c9bce75d7ffdec39695d8bb7599db698661512
      // https://oulainen.fi/ylakoulu Oulaistenkatu 58
      // 2027-01-01T14:30:37.791Z b8eebbab4e56d29630c942dad0b0eeef19fac2663d51e229af3a736919c8472c
      // https://vahvaote.fi/yhteystiedot/ Keskuskatu 6
      // https://www.liikuntakeskusbuusti.fi/oulainen Hakapolku 6
      // https://www.coronaria.fi/toimipaikat/coronaria-kuntoutus-ja-terapiapalvelut-oulainen/ Reservikomppaniankatu 11 (separate operator, not Lähde)
      // Current pool exhaustive visitor facilities 2027-01-01T14:30:37.568Z bc9d02bea9b23faa013d5017483ab4ec503177bb4e4a82c97db1dc355f63a6e6
      {url:"https://oulainen.fi/sisaliikuntapaikat",sectionId:"fi-uimahalli-lahde",
        checkedAt:"2027-01-01T14:30:37.460Z",digest:"9aa0829487176ecd5c46f81dbc82a71e0ee618ad9d05c6bdafac2d9a4cea18fa",negativeProofThrough:"2027-06-30",
        amenities:{gym:false},amenityNotes:{gym:"Kaupungin sisäliikuntapaikkaluettelon ja uimahallin palvelukuvauksen (tarkistettu 1.1.2027) perusteella Lähteessä ei ole omaa yleisön omatoimikuntosalia. Kaupungin kuntosalit sijaitsevat erikseen Oula Areenassa (Kotimarjalankatu 1) ja yläkoulussa (Oulaistenkatu 58). Yksityiset Vahva Ote, Buusti ja Taukokangas ovat erillisiä kohteita. Tämä ei rajoita uimahallin vesiliikuntaa."}},
      // Current municipal booking exhaustive five ordinary named basins plus sole 1m springboard; current owner Jan11–May23 2027 programme
      // https://oulainen.fi/uimahalli-lahde digest bc9d02bea9b23faa013d5017483ab4ec503177bb4e4a82c97db1dc355f63a6e6 and active exact LIPAS529636
      // https://api.lipas.fi/v2/sports-sites/529636 Dec22 2025 complete five/sole reported 1m apparatus. State Sports Council commissioned 2013 study p32 explicitly
      // fixed tower removed from new hall planning https://www.liikuntaneuvosto.fi/wp-content/uploads/2019/09/Kuntalaisten-kokemustieto-liikuntapaikka_www_2013.pdf SHA
      // 3394f24a5033c74fb080aef1455961d533e525ec1a5f2427c188b4051695a040; 2026 existing structure/energy repairs scope and current owner same physical facility no
      // contrary tower, no future condition claim.
      {"url":"https://oulainen.asio.fi/onlinekalenteri/oulainen/guest.php?av=&kt=tila%2C1501","sectionId":"fi-uimahalli-lahde","checkedAt":"2027-01-01T17:50:00.000Z","digest":"fddfd245a8c2f30ce79f1e5479e2332912443ceb7198ec43e9ccf62da90ab6be","scoped111Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Uimahalli Lähteessä ei ole nykyisen allasosaston erillistä kiinteää hyppytornia. Kuntoaltaassa on metrin korkeudella ponnahduslauta (ilmoitettu enimmäispaino 113 kg). Noudata aina uimavalvojan ohjeita; ponnahduslaudan käyttöaikaa ei taata."}},
    ] },
  { section: "fi-uimahalli-pikkusaimaa", name: "Uimahalli PikkuSaimaa",
    code: "740", environment: "indoor", address: "Uimahallinkatu 2, 57100 SAVONLINNA",
    website: "https://www.savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/",
    entries: [
      { url: "https://www.savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/",
        checkedAt: "2026-12-30T04:25:58.385Z",
        digest: "b1fe01111c3cdbbe7b8abd0267aea64ff960bf1dea43d01a3e4b6095d1c7b414",
        classGuidance: "Virtuaalivesijumppaa voi seurata ison altaan matalan päädyn näytöltä ohjattujen jumppien ulkopuolella.",
        amenities: { classes: true } },
    ] },
  { section: "fi-uimahalli-vesihiisi", name: "Uimahalli Vesihiisi",
    code: "698", environment: "indoor", address: "Nuortenkatu 11, 96100 ROVANIEMI",
    website: "https://www.rovaniemi.fi/Vapaa-aika/Liikuntapalvelut/Uimahalli",
    entries: [
      { url: "https://www.rovaniemi.fi/Vapaa-aika/Liikuntapalvelut/Uimahalli",
        checkedAt: "2026-12-31T23:52:31.278Z",
        digest: "6aef94a5a76c7884250cfbe6d5bc58121c82549855c242d199632aace23ad51e",
        amenityNotes: { cafe: "Uimahallin sisääntuloaulassa on pieni kahvio." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-uintikeskus-vesiveijari", name: "Uintikeskus VesiVeijari",
    code: "272", environment: "indoor", address: "Kaarlelankatu 55, 67100 KOKKOLA",
    website: "https://www.kokkola.fi/vapaa-aika/liikunta/uintikeskus-vesiveijari/",
    entries: [
      // The municipality identifies Mehiläinen as a VesiVeijari premises
      // partner and separately confirms the same Kaarlelankatu gym's current
      // participation in the local special-exercise programme. Its ordinary
      // gym access is separate from public swimming.
      // Independent premises crosswalk (reviewed 2027-01-01T05:45:22.781Z):
      // https://www.kokkola.fi/en/leisure/sports/swimming-centre-vesiveijari/private-sauna-and-conference-rooms/
      // Article SHA-256 85b4fd764cb96c3b24addce951b8fdea21d9f4ac6e146882efaeda3b294c121e.
      // Keep the existing admission conditions and visit note unchanged.
      { url: "https://www.kokkola.fi/vapaa-aika/liikunta/ohjattu-liikunta/soveltava-liikunta/",
        checkedAt: "2027-01-01T05:45:26.182Z",
        digest: "7c611255e57db68da1a88c36f0950d645baf2a8be1800ab9f13a7d74267d8ea0",
        amenities: { gym: true },
        amenityNotes: { gym: "Samassa VesiVeijarin kiinteistössä toimii erillisen palveluntarjoajan Mehiläinen Kaarlelankadun kuntosali. Kuntosalilla on omat maksunsa ja kulkuehtonsa." } },
      { url: "https://www.kokkola.fi/vapaa-aika/liikunta/uintikeskus-vesiveijari/hinnasto/",
        checkedAt: "2026-12-30T04:22:57.128Z",
        digest: "045c9edbdd74f754dabe97a24fed73e0e98c80fda51aeb4d5a3389340a35dcd0",
        note: "Yksi pääsymaksun maksanut, vähintään 18-vuotias aikuinen voi tuoda mukanaan enintään kolme alle 5-vuotiasta lasta." },
      { url: "https://www.kokkola.fi/vapaa-aika/liikunta/uintikeskus-vesiveijari/ohjattu-vesiliikunta/vesiliikunta/",
        checkedAt: "2026-12-30T04:22:47.865Z",
        digest: "2213026979625f56bd8aa16bc74515474eb54584827713f7287ce05a5b00f9eb",
        classGuidance: "Voit tehdä virtuaalivesijumppaa vesijumppa-altaassa ja ison altaan matalassa päässä radoilla 7 ja 8. Palvelu on tauolla ohjattujen vesiliikuntaryhmien aikana.",
        amenities: { classes: true } },
    ] },
  { section: "fi-utsjoen-uimahalli", name: "Utsjoen uimahalli",
    code: "890", environment: "indoor", address: "Utsjoentie 48, 99980 Utsjoki",
    website: "https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/",
    entries: [
      // Current owner explicitly describes one 16.7 m basin.
      // LIPAS v2 sports-site 506007 active 2026-05-25: total and sole basin area 134 m², 23 °C.
      // 2027-01-01T11:48:33.850Z SHA256 cfc7f631e3e6d37d467967d82acbc7631fda9e63a3ca00a9d807f584f9f0fe7e.
      {url:"https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/",checkedAt:"2027-01-01T11:52:01.465Z",
        digest:"a42fa63065c0ba6e2955c8077277259a915d7fe47e1eb11251157bbd5de3ae04",sectionId:"fi-utsjoen-uimahalli",negativeProofThrough:"2027-06-30",
        amenities:{hotTub:false},amenityNotes:{hotTub:"Utsjoen uimahallin 1.1.2027 tarkistettu kunnan kohdesivu kertoo yhdestä 16,7 m uima-altaasta. LIPASin nykyinen ainoa allas on 23 °C, eli erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/",
        checkedAt: "2026-12-30T04:25:58.784Z",
        digest: "a42fa63065c0ba6e2955c8077277259a915d7fe47e1eb11251157bbd5de3ae04",
        note: "Kassa suljetaan puoli tuntia ennen hallin sulkemista.",
        classGuidance: "Altaalla voit valita mieleisesi harjoituksen virtuaalivesijumppa-TV:n ohjelmista.",
        amenities: { classes: true } },
      { url: "https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/kuntosalit/",
        checkedAt: "2027-01-01T04:28:44.596Z",
        digest: "3b16ee5a68c2df088ff5d78bfa9b9605ec03dee90738b480df52161c8745adfd",
        amenityNotes: { gym: "Uimahallin kanssa samassa Utsjoen vapaa-aikakeskuksessa on kunnan kuntosali, käynti pohjoispäädystä. Kuntosalilla omat maksut ja avainkäytäntö." },
        amenities: { gym: true } },
    ] },
  { section: "fi-uunisauna-karkkila", name: "Uunisauna",
    code: "224", environment: "indoor", address: "Valurinkatu 2C, 03600 Karkkila",
    website: "https://uunisauna.fi/",
    entries: [
      { url: "https://uunisauna.fi/pages/ohjeita-saapujalle",
        checkedAt: "2026-12-31T23:59:20.255Z",
        digest: "b1f563bec0e2e20f29fa07ab13bc885e3caaf88cac64ad175915a53b6b75f4b5",
        amenityNotes: { cafe: "Uunisaunan kahvila ja baari palvelevat saunomisen ajan." },
        amenities: { cafe: true } },
      // Current operator exact public sauna instructions and whole physical rental room inventory https://uunisauna.fi/pages/vuokraa-saunatilat digest
      // 29781a4dc65e39f5d8aef26ee03d8f8405ff0f692f886e03cebc26a48ce50e73 two changing/showers, WC, single original furnace sauna & tupa, distinct café/bar/cabinet.
      // Original supplier completed same sauna June2022 https://ikikiuas.fi/portfolio/uunisauna/ digest 81d64042ce44761d3532b4f42f7a9fbd8bd2861abd2f2d14cc2938ab6e2e9061
      // and current municipality Visit Karkkila corroborate. Preserve adjacent private workshop and river safety notice.
      {"url":"https://uunisauna.fi/pages/ohjeita-saapujalle","sectionId":"fi-uunisauna-karkkila","checkedAt":"2027-01-01T16:43:00.000Z","digest":"b1f563bec0e2e20f29fa07ab13bc885e3caaf88cac64ad175915a53b6b75f4b5","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Uunisaunan nykyisen yleisen emalointiuunisaunan ja sen puku-, pesu- ja WC-tilojen palvelussa ei ole sisäkuntosalia. Erilliset kokous- ja työpajatilat eivät kuulu tähän arvioon.","hotTub":"Uunisaunan nykyisessä yleisessä emalointiuunisaunassa ei ole erillistä lämmintä poreallasta. Mahdollinen joessa uiminen on omalla vastuulla, ei rakennettu allas."}},
    ] },
  { section: "fi-vaajakosken-uimahalli-wellamo", name: "Vaajakosken uimahalli Wellamo",
    code: "179", environment: "indoor", address: "Savonmäentie 7, 40800 Vaajakoski",
    website: "https://www.jyvaskyla.fi/liikunta",
    entries: [
      { url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/wellamo/wellamon-altaat-ja-muut-tilat",
        checkedAt: "2026-12-30T04:23:19.763Z",
        digest: "74212b9ee87af128654bc7b9b53336bd09d1c3fb311d4fd0c95ff8318a3bc375",
        classGuidance: "Voit seurata virtuaalivesijumppaa näytöltä ohjattujen ryhmien vuorojen ulkopuolella.",
        amenities: { classes: true } },
    ] },
  { section: "fi-vaasan-uimahalli", name: "Vaasan uimahalli",
    code: "905", environment: "indoor", address: "Hietalahdenkatu 8, 65100 Vaasa",
    website: "https://www.vaasa.fi/liikunta/",
    entries: [
      // Owner explicitly lists four physical basins, and separately
      // identifies baby wading basin (area13 m², depth0.1-0.25 m,
      // approximately 30-32 °C). Active LIPAS v2 506009 event
      // 2024-09-12 total1351 m² =1050+250+38+13, same four exact
      // basin types. Existing independent pool dimensions/temps remain.
      // https://www.vaasa.fi/liikunta/uimahalli/
      // reviewed 2027-01-01T12:23:33.668Z
      // digest c19b2fcccf3b83d9ee9d5ed18fd5dd6b6e98feecdb0116d0b776507061a6d07e.
      {url:"https://www.vaasa.fi/liikunta/uimahalli/altaat-tilat-ja-palvelut/",sectionId:"fi-vaasan-uimahalli",
        checkedAt:"2027-01-01T12:23:33.589Z",digest:"575ef071b93bef1308bbb9511e8d7cee5d80b20c7000be6a6e9993bd524fdcba",
        completeCoolInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Vaasan kaupungin ja LIPASin 1.1.2027 tarkistettujen allasluetteloiden mukaan hallissa on neljä allasta: 50 m:n allas (noin 27 °C), 25 m:n allas ja opetusallas (noin 29 °C) sekä vauvojen kahluuallas (13 m², syvyys 0,1–0,25 m, noin 30–32 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://www.vaasa.fi/liikunta/uimahalli/uimahallin-hinnasto/",
        checkedAt: "2026-12-30T04:23:52.715Z",
        digest: "b7fab345c17eee9cfbbd0bdb34cde6536cc33a18beeca04f9efb3e3b446681a7",
        note: "Uimahallin kassalta voi vuokrata pyyhkeen, uimahousut tai uimapuvun." },
    ] },
  { section: "fi-valkjarven-talviuinti-hausjarvi", name: "Valkjärven talviuinti",
    code: "086", environment: "mixed", address: "Tulikalliontie 80, Hausjärvi",
    website: "https://www.suomi.fi/palvelut/palvelupiste/valkjarven-talviuinti-hausjarven-kunta/6268aed0-8112-4c02-a66f-842369c0aaaf",
    entries: [
      { url: "https://www.suomi.fi/palvelut/palvelupiste/valkjarven-talviuinti-hausjarven-kunta/6268aed0-8112-4c02-a66f-842369c0aaaf",
        checkedAt: "2026-12-30T04:22:40.467Z",
        correctedAddress: "Tulikalliontie 80, 12100 Oitti" },
    ] },
  { section: "fi-vallisaari-seaside-sauna-helsinki", name: "Vallisaari Seaside Sauna",
    code: "091", environment: "outdoor", address: "Torpedolahti, Vallisaari, Helsinki",
    website: "https://vallisaari.fi/fi_FI/vierassatama/paja-avoimet-vuorot",
    entries: [
      { url: "https://vallisaari.fi/fi_FI/vierassatama/paja-avoimet-vuorot",
        checkedAt: "2026-12-30T04:26:03.799Z",
        digest: "fbc153fa5faac880301e51631826a86b374e223a9ffa0a4df2abd85b4ed1afe4",
        amenityNotes: { relaxArea: "Yleisellä saunavuorolla voi vilvoitella terassilla ja laiturilla." },
        amenities: { relaxArea: true } },
    ] },
  { section: "fi-vammalan-rantasauna-sastamala", name: "Vammalan rantasauna",
    code: "790", environment: "mixed", address: "Iisankatu 6, 38200 Sastamala",
    website: "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/",
    entries: [
      {url:"https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/vammalan-ja-kiikoisten-rantasaunat/",checkedAt:"2027-01-01T10:28:41.830Z",
       digest:"f75bee997f8c66d5e139bbad45755f46cb0dfc99498a1b41ff098725cd8ece1e",
       sectionId:"fi-vammalan-rantasauna-sastamala",
       scopedNote:"Vammalan rantasaunan uimaranta on yleisön käytössä vain yleisövuorojen aikana; muulloin se ei ole julkinen uimaranta. Tämä ei koske Kiikoisten rantasaunan erillistä julkista uimarantaa."},
      { url: "https://www.vammalanretkeilijat.net/avantouinti",
        checkedAt: "2026-12-30T07:09:53.991Z",
        digest: "e4cc593a9b2dd1e7d71b2a796554f50d057239f29d86a23d21852c30b7c3988b",
        priorAdmission: {
          url: "https://sastamala.fi/arki-ja-vapaa-aika/liikunta/rantasaunat/yleisovuorot/",
          checkedAt: "2026-12-12T09:40:00.000Z",
          title: "Rantasaunojen yleisövuorot",
          prices: [],
          terms: ["Maksulliset yleisövuorot kesäisin ja talvella; talvikaudella 2026–2027 Vammalan Retkeilijät ry ti 16–20 ja Vammalan avantouimarit ma ja to 15–21 (Iisankatu 6).", "Hinnastot ja maksutavat yhdistysten omilta tiedotuskanavilta — hintaa ei ole julkaistu kaupungin sivulla."],
        },
        retainTerms: ["Maksulliset yleisövuorot kesäisin ja talvella; talvikaudella 2026–2027 Vammalan Retkeilijät ry ti 16–20 ja Vammalan avantouimarit ma ja to 15–21 (Iisankatu 6)."],
        admission: {
          title: "Vammalan Retkeilijöiden tiistaivuoro talvella 2026–2027",
          prices: ["Kertamaksu 4,00 / hlö", "Alle 15-vuotiaat maksutta"],
          terms: ["Hinnat koskevat vain tiistain klo 16–20 avantouintivuoroa. Alle 18-vuotiaat vanhempien seurassa."],
        } },
    ] },
  { section: "fi-vapaa-aikakeskus-rysan-uimahalli", name: "Vapaa-aikakeskus Rysän uimahalli",
    code: "484", environment: "indoor", address: "Onnentie 1, 29900 Merikarvia",
    website: "https://merikarvia.fi/",
    entries: [
      // Municipality's explicit operating sauna notice predates the 2025
      // renovation; its 2025 annual accounts (p85,88), published 2026,
      // confirm actual investment in the same Rysä sauna/pool facilities.
      // https://merikarvia.fi/2022/11/uimahallin-saunojen-saastotoimet/
      { url: "https://merikarvia.fi/wp-content/uploads/2026/06/TILINPAATOS-2025.pdf",
        checkedAt: "2027-01-01T03:17:10.624Z",
        digest: "c01db30febccdd2f4928f9da62cfac46d0b4173b92f803c43b2d398dae4f8927",
        pdf: true, amenities: { sauna: true },
        amenityNotes: { sauna: "Rysän uimahallissa on saunat; vuoden 2025 tilinpäätös vahvistaa sauna- ja pesutiloihin ja allastekniikkaan toteutettuja investointeja. Tarkista saunojen lämmitysajat suoraan uimahallilta." } },
      { url: "https://merikarvia.fi/vapaa-aika-ja-hyvinvointi/liikuntatilat/uimahalli/",
        checkedAt: "2026-12-30T04:24:39.236Z",
        digest: "1735cccc4725d5cc3ac75b0421cd38a2bd202493e170b1dd08b71fde67afc494",
        note: "Uintilippuun sisältyy myös kuntosalin käyttö." },
    ] },
  { section: "fi-varkauden-uimahalli-ilopisara", name: "Varkauden uimahalli Ilopisara",
    code: "915", environment: "indoor", address: "Ahlströminkatu 11, 78250 VARKAUS",
    website: "https://varkaus.fi/fi/sivu/ulkoilu-ja-liikuntapaikat",
    entries: [
      { url: "https://varkaus.fi/fi/sivu/ulkoilu-ja-liikuntapaikat",
        checkedAt: "2026-12-30T04:25:58.877Z",
        digest: "7c18c55f06f487b642d8e8dddc04e168c2a619269136f8b27c4d78111f56de45",
        note: "Kuntosalin alaikäraja on 13 vuotta. Alle 15-vuotias tarvitsee mukaansa vanhemman, huoltajan tai valmentajan, joka vastaa harjoittelusta." },
    ] },
  { section: "fi-vesiliikuntakeskus-aaltoalvari", name: "Vesiliikuntakeskus AaltoAlvari",
    code: "179", environment: "indoor", address: "Pitkäkatu 2, 40700 Jyväskylä",
    website: "https://www.jyvaskyla.fi/liikunta",
    entries: [
      { url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari",
        checkedAt: "2026-12-30T04:23:24.364Z",
        digest: "16e8805c8a8b73c0f041521a2db57c0a690d0dea525ea94f0cac02ab752e69e1",
        classGuidance: "Virtuaalivesijumppa on tauolla ohjattujen vesijumppien aikana. Saat käyttöohjeita uinninvalvojalta.",
        amenities: { classes: true } },
      { url: "https://www.jyvaskyla.fi/liikunta/liikuntapaikat/uimahallit/aaltoalvari/aaltoalvarin-altaat",
        checkedAt: "2026-12-31T23:41:39.582Z",
        digest: "a403b573ef11396f1c504ff5d278b0730e23640c0ac60aeabf0f326b1228ead9",
        amenityNotes: { accessible: "Kolme ennakkoon varattavaa esteetöntä tilaussaunaa; leveämmät penkit, esteetön WC, suihkukaiteet ja korkeussäädettävät lauteet. Vastasauna ei ole esteetön. Altaaseen siirtymisen järjestelyjä ei ole vahvistettu." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-vesiliikuntakeskus-sampola", name: "Vesiliikuntakeskus Sampola",
    code: "178", environment: "indoor", address: "Hiihtäjäntie 3, 51900 JUVA",
    website: "https://vesiliikuntakeskussampola.fi/",
    entries: [
      { url: "https://vesiliikuntakeskussampola.fi/",
        checkedAt: "2026-12-30T04:25:32.080Z",
        digest: "00ffb39368d0ee916114ca92aca6b0f82825e73b7a4cbc1030a634064d9749bc",
        note: "Uimashortseja ei sallita. Ota mukaan laudeliina ja euron kolikko pukukaapin pantiksi." },
      { url: "https://vammaiskortti.fi/Vammaiskorttikohteet/vesiliikuntakeskus-sampola/",
        checkedAt: "2026-12-31T23:41:50.590Z",
        digest: "6f1e04cc2420b1488270e687b7d25bb66f9c3d31bf49ca11756b64e16db5d874",
        amenityNotes: { accessible: "Kohteen Vammaiskortti-ilmoituksen (2023) mukaan esteetön pysäköinti, sisäänpääsy, kulku tilasta toiseen ja WC. Altaaseen siirtymisen järjestelyjä ei ole vahvistettu; tarkista nykyjärjestelyt uimahallilta." },
        amenities: { accessible: true } },
    ] },
  { section: "fi-vesimaailma-louhi", name: "Vesimaailma Louhi",
    code: "418", environment: "indoor", address: "Ideaparkinkatu 4, 37570 Lempäälä",
    website: "https://vesimaailmalouhi.fi/",
    entries: [
      // Direct operator pool specifications confirm these five unchanged
      // basin identities. Pääallas is the exact 25m six-lane Kuntouintiallas.
      // Keep ambiguous old Lastenallas/Opetusallas/Hieronta-allas identity
      // unresolved and do not transfer the existing geometry timestamp.
      { url: "https://vesimaailmalouhi.fi/tilat/",
        checkedAt: "2027-01-01T03:21:55.019Z",
        digest: "8a00169c9ee8894d41c1969b0f0899d88f8c653a8229048aa30a84c143d341c7",
        sectionId: "fi-vesimaailma-louhi",
        pools: [
          { name: "Pääallas", kind: "lap", length: 25, temperature: [27,27] },
          { name: "Monitoimiallas", kind: "leisure", temperature: [32,32] },
          { name: "Vesijuoksuallas", temperature: [30,30] },
          { name: "Kylmäallas", kind: "leisure", temperature: [8,8] },
          { name: "Poreallas", kind: "leisure", temperature: [34,35] },
        ] },
      { url: "https://vesimaailmalouhi.fi/tilat/",
        checkedAt: "2026-12-30T04:24:42.583Z",
        digest: "8a00169c9ee8894d41c1969b0f0899d88f8c653a8229048aa30a84c143d341c7",
        note: "Toisen kerroksen yhteiseen panoraamasaunaan mennään uima-asussa. Käynti on kuntouintialtaan kulmalta." },
      // Current native operator full named water/sauna/changing/cafe/meeting premises. Independent actual completed project consultant explicitly full facilities
      // https://www.nsconsulting.fi/ajankohtaista.html SHA 0ef251162c44c90d96cb1cc4aca4be8db2b375b48d29c6eddb68b49d4707d972; current municipality completed same
      // underground site https://www.lempaala.fi/lempaala-tietoa/kehittamistoiminta/valmistuneet-hankkeet/uimahalli-kylpyla/ SHA
      // 88af38588606ad37fba78765ce3cf0d89cf5b27726be12ad162faaaa793b4377; distinct EasyFit operator https://www.easyfit.fi/ideapark-lempaala/ SHA
      // bd996bbedd398b829294a3bbb6108f354aeb19dfabf7862a6ddef98dee2b21c2. Scope ordinary underground Louhi pool/spa only, not nearby mall or private classes.
      {"url":"https://vesimaailmalouhi.fi/tilat/","sectionId":"fi-vesimaailma-louhi","checkedAt":"2027-01-01T20:49:11.889Z","digest":"8a00169c9ee8894d41c1969b0f0899d88f8c653a8229048aa30a84c143d341c7","scoped121Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Vesimaailma Louhen omissa maanalaisissa uimahalli- ja kylpylätiloissa ei ole erillistä kuntosalia. Ideaparkin EasyFit on erillisen toimijan kuntosali, eikä se kuulu tähän uimahallin tilatietoon. Louhen omat vesiliikuntaryhmät säilyvät erillisenä palveluna."}},
    ] },
  { section: "fi-vesipuisto-serena", name: "Vesipuisto Serena",
    code: "049", environment: "mixed", address: "Tornimäentie 10, 02970 Espoo",
    website: "https://www.serena.fi/",
    entries: [
      { url: "https://serena.fi/info/usein-kysytyt-kysymykset/",
        checkedAt: "2026-12-30T04:23:49.972Z",
        digest: "5a88b5e661ba0c31c54e01d994a8c4364db4f8b3d4f57b904fef90c2c94c067f",
        note: "Alle 10-vuotiaat ja kaikki uimataidottomat lapset tarvitsevat mukaansa täysi-ikäisen huoltajan." },
      { url: "https://serena.fi/Vesipuisto/vesipuiston-saannot/",
        checkedAt: "2026-12-30T05:46:52.719Z",
        digest: "ad525105c1c7b19d1f18ea3839b7b3a95bdf3ff9dbed758db2357cdcdc89e2e6",
        amenityNotes: { divingTower: "Vesipuiston sääntöjen mukaan altaisiin ei saa hypätä." },
        amenities: { divingTower: false } },
    ] },
  { section: "fi-veteraanimajan-sauna-iitti", name: "Veteraanimajan sauna",
    code: "142", environment: "mixed", address: "Sitikkalantie 107, 47400 Kausala",
    website: "https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/",
    entries: [
      { url: "https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/",
        checkedAt: "2026-12-30T04:26:01.796Z",
        digest: "c798aee5876bed82f9792bd6145745f928bd07bd9a06d106c111e03fb02330b3",
        priorAdmission: {
          url: "https://www.suomi.fi/palvelut/palvelupiste/veteraanimaja-iitin-kunta/43440522-f9e4-4a9d-b8c7-dc0c6350d2b3",
          checkedAt: "2026-12-12T06:51:00Z",
          title: "Sisäänpääsy",
          prices: [],
          terms: ["Saunomiseen yleisinä aukioloaikoina tarvitaan kertalippu tai avainkortti (myynti ja lataus Iitti-pisteessä, kunnankirjasto). Aukioloaikoja ja hintoja ei ole julkaistu kunnan suomi.fi-sivulla (päivitetty 18.10.2024)."],
        },
        admission: {
          title: "Veteraanimajan yleinen saunavuoro",
          prices: ["Aikuinen 9,08 €", "Opiskelija, eläkeläinen tai työtön 6,81 €"],
          terms: ["Kertalippuja ja avainkortteja saa Iitti-pisteestä."],
        } },
      { url: "https://www.iitti.fi/wp-content/uploads/2025/05/ohjeita-veteraanimajan-kayttajille.pdf",
        checkedAt: "2026-12-30T07:30:09.926Z",
        digest: "5529c47e295541ea080ac76605c574da87b66b01dc11c8929283e9f2a7bbad03",
        pdf: true,
        amenityNotes: { accessible: "Saunarakennuksessa on esteetön WC." },
        amenities: { accessible: true } },
      // Current municipal exact whole two sauna building, each changing/shared WC, separate main house large hall/kitchen/two rooms; delegated 2026 operator
      // https://www.iitinrantamakasiini.fi/sauna---kokoustilat.html digest 6719d984ece3f4a4604240bdf215e150bfa0d2a09b190059e3c59706450c0235 and exact PTV
      // https://www.suomi.fi/palvelut/palvelupiste/veteraanimaja-iitin-kunta/43440522-f9e4-4a9d-b8c7-dc0c6350d2b3. No adjacent cafe/other building transfer or safety
      // claim.
      {"url":"https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/","sectionId":"fi-veteraanimajan-sauna-iitti","checkedAt":"2027-01-01T17:14:00.000Z","digest":"c798aee5876bed82f9792bd6145745f928bd07bd9a06d106c111e03fb02330b3","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Veteraanimajan yleisen saunavuoron kahdessa saunassa ja niiden puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Erillinen kokousrakennus ja ulkoalueet ovat eri tiloja.","hotTub":"Veteraanimajan nykyisen yleisen saunavuoron yhteydessä ei ole erillistä lämmintä poreallasta. Vesi tulee järvestä, josta ei ole juomavettä."}},
      // Current municipal exact whole two sauna building, each changing/shared WC, separate main house large hall/kitchen/two rooms; delegated 2026 operator
      // https://www.iitinrantamakasiini.fi/sauna---kokoustilat.html digest 6719d984ece3f4a4604240bdf215e150bfa0d2a09b190059e3c59706450c0235 and exact PTV
      // https://www.suomi.fi/palvelut/palvelupiste/veteraanimaja-iitin-kunta/43440522-f9e4-4a9d-b8c7-dc0c6350d2b3. No adjacent cafe/other building transfer or safety
      // claim. Current municipal explicitly separate Iitin Rantamakasiini summer café and separate owner delegated summer sauna/event service.
      // https://www.iitti.fi/visit/luonto/vesille/ SHA 79e45e6cb6e8a84119e6dc183d9bf619aac643e463682eddfcbe7bf38897b63c;
      // https://www.iitinrantamakasiini.fi/sauna---kokoustilat.html SHA 6719d984ece3f4a4604240bdf215e150bfa0d2a09b190059e3c59706450c0235
      {"url":"https://www.iitti.fi/vapaa-aika-ja-hyvinvointi/ulkoilu-ja-luonto/avantouinti-ja-yleiset-saunat/","sectionId":"fi-veteraanimajan-sauna-iitti","checkedAt":"2027-01-01T19:09:00.000Z","digest":"c798aee5876bed82f9792bd6145745f928bd07bd9a06d106c111e03fb02330b3","scoped116Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Veteraanimajan tavallisissa talviuintisaunavuoroissa ei ole oman saunarakennuksen kahvilaa. Saunaveden lisäksi kävijät tuovat itse juomavettä. Erillinen kesäkahvila Iitin Rantamakasiini ja muut varattavat kokous- ja majoitustilat eivät kuulu arvioon."}},
    ] },
  { section: "fi-vieresniemen-sauna-vimpeli", name: "Vieresniemen sauna",
    code: "934", environment: "mixed", address: "Joensuuntie 41, Vimpeli",
    website: "https://www.suomi.fi/palvelut/vieresniemen-alueen-tilojen-varaaminen-vimpelin-kunta/99cf5388-3cc8-47c9-ba4b-e152be21ede2",
    entries: [
      { url: "https://www.suomi.fi/palvelut/vieresniemen-alueen-tilojen-varaaminen-vimpelin-kunta/99cf5388-3cc8-47c9-ba4b-e152be21ede2",
        checkedAt: "2026-12-30T04:22:48.884Z",
        digest: "3a0007de75639d8a29b9cc3d9dd8592459b94f2d38e0672538217a4644faeac9",
        amenityNotes: { relaxArea: "Vieresniemen alueella on takkatupa." },
        amenities: { relaxArea: true } },
      // Current city explicitly two sauna units, ordinary wood+shower and newly built carry water; independent EU completed new unit full stove/washing/changing
      // https://maaseutuverkosto.fi/projects/vieresniemen-kehityshanke-iii/ digest 8a58bd9270c054456b269060cd3408924f83d0aef5a90ed274e9414dc1bf130b; municipal complete
      // beach facility https://vimpeli.fi/matkailu/uimarannat digest 78f51142fefb64a3e9ded7cd9081e2c468cd774ef30ce04de88db3b181ae771c. Preserve campsite/outdoor; no
      // 2027 timetable.
      {"url":"https://www.vimpeli.fi/matkailu/vieresniemi","sectionId":"fi-vieresniemen-sauna-vimpeli","checkedAt":"2027-01-01T17:14:00.000Z","digest":"6ce72cc16b7c82b4aa4a4b607f64f6455c7313f05ff7463a7802f75b114ddb83","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Vieresniemen nykyisissä kahdessa rantasaunassa ja niiden puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Leirintä- ja ulkoliikuntapalvelut ovat erillisiä.","hotTub":"Vieresniemen nykyisessä kahden saunan rantasaunapalvelussa ei ole erillistä lämmintä poreallasta. Toisessa saunassa pesuvesi kannetaan ja lämmitetään perinteisesti; uiminen tapahtuu järvessä."}},
      // Exact current municipal public sauna scope, independent onsite chair interview self-heating and installed small sauna completed government exact site 2024.
      // Preserve separate caravan/other rooms, no 2027 timetable. https://leirintaopas.fi/etela-pohjanmaa/viehattava-vieresniemi SHA
      // 974a6abff99058cbdb29e61123c25b3cf494af40ae59e34e12e8e5d8a3ad29dd; https://maaseutuverkosto.fi/projects/vieresniemen-kehityshanke-iii/ SHA
      // 8a58bd9270c054456b269060cd3408924f83d0aef5a90ed274e9414dc1bf130b
      {"url":"https://www.vimpeli.fi/matkailu/vieresniemi","sectionId":"fi-vieresniemen-sauna-vimpeli","checkedAt":"2027-01-01T19:09:00.000Z","digest":"6ce72cc16b7c82b4aa4a4b607f64f6455c7313f05ff7463a7802f75b114ddb83","scoped116Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Vieresniemen omatoimisessa yleisessä rantasaunassa ei ole omaa kahvilapalvelua. Saunojat huolehtivat itse lämmityksestä ja veden kantamisesta; erillinen takkatupa, leirintäalue ja muut palvelut eivät kuulu arvioon."}},
    ] },
  { section: "fi-tykkimaen-sauna-kouvola", name: "Tykkimäen Sauna",
    code: "286", environment: "mixed", address: "Kuumakuja 10, 45200 Kouvola",
    website: "https://tykkimaensauna.fi/",
    entries: [
      // The exact operator swimming article identifies a marked 25m
      // natural-water course, distinct from the separate terrace plunge
      // pool. No year-round fixed temperature or built pool is inferred.
      { url: "https://tykkimaensauna.fi/saunanpalvelut/saunaan-uimaan/",
        checkedAt: "2027-01-01T04:05:59.537Z",
        digest: "87e99a6b69dcc5c41808befafb6c7890c94c9b893a4e18984e6062b93168b41d",
        newPool: { name: "Käyrälammen luonnonveden 25 m uintirata (ympärivuotinen; uintiolosuhteet varmistettava)", kind: "lap", swimLength: 25, restricted: true } },
      // One physical terrace plunge basin: operator switches its target
      // between summer cold water and winter hot water, without publishing
      // exact switch dates. Keep seasonal temperatures as visitor guidance,
      // not a continuous range, duplicate basin, or hot-tub claim.
      {url:"https://tykkimaensauna.fi/saunanpalvelut/saunaan-uimaan/",
        checkedAt:"2027-01-01T10:38:16.493Z",digest:"87e99a6b69dcc5c41808befafb6c7890c94c9b893a4e18984e6062b93168b41d",
        sectionId:"fi-tykkimaen-sauna-kouvola",
        scopedNote:"Saunan terassin sama pulahdusallas toimii kesällä +5 °C kylmävesialtaana ja talvella +39 °C kuumavesialtaana. Tarkkoja vaihtopäiviä ei ole julkaistu; varmista altaan senhetkinen käyttötapa toimijalta. Nämä eivät ole Käyrälammen luonnonveden lämpötiloja."},
    ] },
  { facility: "fi-harman-kylpyla", section: "fi-paanu-relax-spa", name: "Paanu Relax Spa",
    code: "233", environment: "indoor", address: "Vaasantie 22, 62375 Ylihärmä",
    website: "https://harmankylpyla.fi/paanu/",
    entries: [
      // Exact owner separately enclosed Paanu room and facility/ticket scope.
      // Current accessibility record locates separate gym 100 m from main building.
      // https://harmankylpyla.fi/yhteystiedot/esteettomyys/
      // 2027-01-01T15:19:18.342Z 989012423186eab41ff71688499e8dfc82ed25d03b0932ca6b67e52d6081ec52
      // https://harmankylpyla.fi/paanu/
      // 2027-01-01T15:21:50.637Z e4a26270a5ec6c9656edc5280ff9dd0b425e86d0cb4e87ec70da88c72b2c5a1e
      // https://harmankylpyla.fi/anssin-jussin-areena/kuntosali/
      // https://harmankylpyla.fi/saapuminen-paanuun/
      {url:"https://harmankylpyla.fi/ukk-paanu-relax-spa/",sectionId:"fi-paanu-relax-spa",
        checkedAt:"2027-01-01T15:16:54.806Z",digest:"c06c03f95fa4a2f6350b994c1711f4f81a21d057e8e4be9178f417289e334a80",
        scoped105Amenity:true,negativeProofThrough:"2027-06-30",amenities:{"gym":false},
        amenityNotes:{"gym":"Erillisessä Paanu Relax Spa -osastossa ei ole omaa yleisön omatoimikuntosalia. Härmän Kylpylän kuntosali sijaitsee Anssin Jussin Areenan ensimmäisessä kerroksessa noin 100 metrin päässä päärakennuksesta; sen käyttöehdot tarkistettava erikseen."}},
      // Paanu has its own separate access and bathing area. This linked
      // operator article documents three full-body water temperatures;
      // the alternating-temperature foot-walking bath is not a swim pool.
      { url: "https://harmankylpyla.fi/paanun-kylvyt/",
        checkedAt: "2027-01-01T04:11:30.309Z",
        digest: "a1561947858be720ef8a2cdee5414904e106953778e8f756d519b3763278d1f3",
        sectionId: "fi-paanu-relax-spa", inventory: [],
        pools: [
          { name: "Paanun poreet", kind: "leisure", add: true, temperature: [34, 34] },
          { name: "Kuumavesiallas", kind: "leisure", add: true, temperature: [38, 38] },
          { name: "Kylmävesirooppi", kind: "leisure", add: true, temperature: [6, 8] },
        ] },
      // Current operator has a designated sauna for gentle yoga moves.
      // The municipality's introduction describes selectable screen guidance;
      // this is self-directed, not a scheduled live-instructor class.
      // https://visitkauhava.fi/uusi-paanu-spa-on-hyvinvoinnin-keidas/
      // Reviewed 2027-01-01T07:22:19.704Z: ec5cd75cfb97df0e04dec28da10b3100dbe2ecbead7712d77521a6853acb307a
      {url:"https://harmankylpyla.fi/paanun-saunat/",checkedAt:"2027-01-01T07:22:38.292Z",
        digest:"88bf02177c09358d984c8f63212a382c77d8784c4436850f0a1a0e199b164887",
        sectionId:"fi-paanu-relax-spa",
        scopedNote:"Paanun omassa joogasaunassa voi tehdä lempeitä saunajoogaliikkeitä omatoimisesti. Ajantasainen näyttöohjeiden saatavuus ja ohjaajan vetämät tunnit eivät ole vahvistettuja. Paanu on erillinen kylpyläosasto ja vaatii oman lipun."},
      // NEW direct operator instructions describe choosing a yoga video
      // on the TV screen and following its movements inside the salt-wall
      // yoga sauna. The earlier exact note retained above correctly does
      // not guarantee that the screen is working at the time of a visit.
      // Corroborated with the current dedicated Paanu sauna page and its
      // explicitly described yoga exercise; no live instructor claim.
      {url:"https://harmankylpyla.fi/lasten-paanu/",checkedAt:"2027-01-01T18:22:25.045Z",
        digest:"3473513128dd356848e07489d69edfbf217db6f185488c182173808131cbeee6",
        sectionId:"fi-paanu-relax-spa",courseValidTo:"2027-06-30",amenities:{classes:true},
        classGuidance:"Paanun oman joogasaunan omatoimiset video-ohjeet: kylpylän julkaisemassa lasten saunaseikkailuoppaassa neuvotaan valitsemaan haluttu joogavideo televisioruudulta ja tekemään liikkeet sen mukana. Tämä on itseohjautuva video-ohjelma, ei ohjaajan vetämä tunti. Varmista näytön senhetkinen toiminta ja Paanun käyttöehdot toimijalta; ei takuita yksittäisistä ajoista tai vapaista paikoista."},
    ] },
  { section: "fi-jarvela-lieto", name: "Järvelä",
    code: "423", environment: "mixed", address: null,
    website: "https://www.jarvela.fi/j%C3%A4rvel%C3%A4-in-english",
    entries: [
      // The operator identifies the water temperature separately from the
      // subzero room air. No exact degrees, warm-bath temperature or length.
      { url: "https://www.jarvela.fi/pakkasparatiisi",
        checkedAt: "2027-01-01T04:49:17.893Z",
        digest: "1375757e4c09fea49f2841d8f9e27b89a1852d6f88780d0eb681df5891f82a59",
        sectionId: "fi-jarvela-lieto", inventory: [],
        pools: [{ name: "Pakkasparatiisin avantoallas", kind: "leisure", add: true, temperatureApproximate: 0 }] },
    ] },
  { section: "fi-hotel-kalevala", name: "Hotel Kalevala",
    code: "290", environment: "mixed", address: "Väinämöinen 9, 88900 Kuhmo",
    website: "https://hotellikalevala.fi/en/saunas/",
    entries: [
      // Current exact hotel operator explicitly confirms wheelchair access
      // to the sauna section. Its own sauna tariff separately confirms day
      // visitors may purchase evening admission. No transfer or wet-room
      // adaptation is inferred from access to the department.
      { url: "https://hotellikalevala.fi/en/info/",
        checkedAt: "2027-01-01T09:23:27.819Z",digestCheckedAt:"2027-01-01T09:23:27.100Z",
        digest: "1b40cb9d2e24e25f39d5db41edd33f41d2bd4148826b4a7f255eb58c60946918",
        amenities: { accessible: true },
        amenityNotes: { accessible: "Hotelli Kalevalan omien esteettömyystietojen mukaan saunaosastolle pääsee pyörätuolilla. Yksittäisten saunojen, suihkujen ja porealtaiden esteettömyyttä tai siirtymisen apuvälineitä ei ole vahvistettu; kysy tarvittavista järjestelyistä hotellilta." } },
      { url: "https://hotellikalevala.fi/wellness/",
        checkedAt: "2027-01-01T04:33:17.949Z",
        digest: "1a1543003553ea250bcf884c9657aae25361f091d61421a29b488aef4fc6e79d",
        amenityNotes: { relaxArea: "Sauna- ja wellness-osastolla on vilvoitteluterassi. Kesällä osastolta pääsee suoraan hiekkarannalle." },
        amenities: { relaxArea: true } },
      // Exact current owner named wellness and public sauna scope vs explicitly separate city gym building and hotel key purchase, independent fresh 2027 city venue
      // package distinguishes hotel sauna from separate Sampo fitness. https://hotellikalevala.fi/saunat/ SHA
      // f00281f290d19a8d075131379855dea393ffc46c562eb600cf6adfe30c753d9b; https://visitkuhmo.fi/yritys/kalevalan-liikuntakeskuksen-kuntosali/ SHA
      // e2f98c8344baf6a92be8e6284a3e0f9e41ae3b314390273dbd7aab0c0f3cea43; https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/kalevalan-liikuntakeskus/
      // SHA afc1654180ce500fc4b4097fab193cfa272424606f711a4915f220e5d3417476; https://kuhmotalo.fi/hotellipaketit/ SHA
      // 7c54973383d302f5d77b8f43fcf511adebd3dc9e06d27fd9b08fcb5fa2b96689
      {"url":"https://hotellikalevala.fi/wellness/","sectionId":"fi-hotel-kalevala","checkedAt":"2027-01-01T18:05:00.000Z","digest":"1a1543003553ea250bcf884c9657aae25361f091d61421a29b488aef4fc6e79d","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Hotelli Kalevalan nykyisellä yleisellä sauna- ja wellness-osastolla ei ole erillistä omatoimista kuntosalia. Kalevalan liikuntakeskuksen kuntosali on erillisessä kaupungin hiihtokeskuksen huoltorakennuksessa; avaimen voi hankkia myös hotellin vastaanotosta. Tämä ei tarkoita kuntosalin sisältymistä saunalippuun eikä koske hotellin muita tiloja tai ulkoliikuntaa."}},
    ] },
  { section: "fi-hayrylan-avantouintipaikka", name: "Häyrylän avantouintipaikka",
    code: "275", environment: "outdoor", address: "Satamatie 60, 44300 Konnevesi",
    website: "https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/ulkoliikuntapaikat/",
    entries: [
      // LIPAS owner register dated 9 Nov 2026: 25m one-way swimming
      // distance, not a lane count or a built basin. Municipal source and
      // LIPAS point agree; Satamatie 59/60 numbering is not migrated.
      { url: "https://api.lipas.fi/v2/sports-sites/618026",
        checkedAt: "2027-01-01T04:04:33.506Z",
        digest: "c030bc09cb4c4490ca13fcbac27eb781fd95eecf466697de67693b04de3ddb58",
        hayrylaCourse: true,
        newPool: { name: "Luonnonveden yhdensuuntainen 25 m uintimatka (avantotilanne varmistettava)", swimLength: 25, restricted: true } },
      // Official independently maintained LIPAS exact ID618026 type3240/city275 updated 9 Nov2026, documented projection SHA a6a5ac8d682af3a81d48614f9e8e37e1f981fef602089f8f9e88c0326fad911c at 2027-01-02T03:04:37.495Z explicitly paid changing cabin use, pier/WC/shower/changing, same website and rounded point62.624874/26.344268. Satamatie59 registry vs 60 municipal; preserve address/point and restricted 25m natural swim-length. Current native independent separate harbour operator https://hayrylanranta.fi/palvelut/ SHA 09ca4ad035e18faf64a4d2291cf37cab208f3f6db3ce3930d0c8ae79afb06cd8 at 03:05:00.562Z separately priced rentable sauna, named satamaravintola; municipal page also explicitly locates outdoor gym Kauppatie25. Own municipal winter changing/lake service only; preserve separate existing sauna positive and no other property claims.
      {"url":"https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/ulkoliikuntapaikat/","sectionId":"fi-hayrylan-avantouintipaikka","checkedAt":"2027-01-02T03:05:00.428Z","digest":"ffb5cf28e309ad7a0de91ddaef04cdb0c90965f8c0c4bf2d3142c9d857acb24f","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Konneveden kunnan Häyrylänrannan talviuintipaikan käyttöoikeus koskee pukukoppia ja luonnonvesiuintia; siinä ei ole omaa kuntosalia. Kunnantalon puiston ulkokuntosali ja sataman muut liikunta- ja yrityspalvelut ovat eri asia.","hotTub":"Häyrylänrannan kunnan talviuintipaikan omassa pukukoppipalvelussa ja luonnonvedessä ei ole erillistä lämmintä poreallasta. Sataman erikseen varattava sauna ja kaupalliset palvelut eivät kuulu avantouintipaikan käyttöoikeuteen.","cafe":"Häyrylänrannan kunnan avantouintipaikan omassa ovikoodilla käytettävässä pukukopissa ja talviuintipalvelussa ei ole kahvilaa. Sataman erillinen ravintola, leirintäalue ja muut yrityspalvelut eivät kuulu tähän käyttöoikeuteen."}},
    ] },
  { section: "fi-vihkosaaren-talviuintipaikka", name: "Vihkosaaren talviuintipaikka",
    code: "139", environment: "outdoor", address: "Illinsaarentie 18, 91100 Ii",
    website: "https://ii.fi/liikunta-leikkipaikat-ja-luontokohteet",
    entries: [
      // The municipal destination page describes the four rope-separated
      // 25m natural-water swimming lanes and a year-round dock. It does not
      // establish all lanes are cleared in winter. Keep this length in the
      // details only, not public lane-length filters or card badges.
      { url: "https://visitii.fi/vihkosaaren-uimaranta-ja-uimala",
        checkedAt: "2027-01-01T04:00:00.000Z",
        digest: "bf12d8747ac95fe21931b74967badbc3205e6f53b3115b36e21d6bf7d8033dd9",
        newPool: { name: "Luonnonveden uintirata (4 köysillä erotettua rataa; talven käytössä olevat radat varmistettava)", kind: "lap", swimLength: 25, restricted: true } },
      // Current exact adopted city 23.9.2025 §108 standing access-only fee scope (same normal current decision route verified, no fee change). Current municipal full park inventory https://ii.fi/liikunta-leikkipaikat-ja-luontokohteet native SHA 342c62c1df3ab3c7173b1346931ca0b9590223128346bef42e8f2890394999b7 at 2027-01-02T02:57:13.350Z, and independent current VisitIi destination https://visitii.fi/vihkosaaren-uimaranta-ja-uimala native SHA be2c0d95debf4f3f3bb0435ff536f3f63565c6c3cd50f88eee6b81a0d624ea9e at 02:57:35.644Z confirms current broader shore separate sauna, dock, changing and seasonal fee. Official LIPAS type3240 exact city139 current record525279 documented projection SHA 9b5cc26f0c941060d5fb1ce7727cc447c893414206f26ab40f81d27b0c5469c2 at 02:56:43.126Z, same municipal URL and rounded point65.330449/25.381184, changingRooms true; no inference from omitted registry fields. Only ordinary municipal paid changing cabin scope, NOT separate sauna presence or other park/summer facilities. Preserve restricted natural swim-length record.
      {"url":"https://ii.oncloudos.com/cgi/DREQUEST.PHP?id=2025635-7&page=meetingitem","sectionId":"fi-vihkosaaren-talviuintipaikka","checkedAt":"2027-01-02T02:57:13.512Z","digest":"a65201091b5f7cd6e7f201ad77d11078568a4848f90a3b25478c8545e1cc35f1","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Iin kunnan Vihkosaaren talviuimalan kausimaksullinen palvelu on henkilökohtaisella kulkutunnisteella käytettävä pukukoppi ja luonnonvedessä uinti, ei omaa kuntosalia. Rannan ulkoliikunta, erillinen vuokrasauna ja Iisi-areenan muut palvelut ovat eri asia.","hotTub":"Vihkosaaren kunnan talviuintipaikan kausimaksullisessa pukukoppi- ja luonnonvesiuintipalvelussa ei ole omaa lämmintä poreallasta. Rannan erillinen vuokrasauna ja kesärannan muut palvelut eivät kuulu tähän talviuintimaksuun.","cafe":"Vihkosaaren kunnan kausimaksullisessa talviuimalan pukukopissa ja uintipalvelussa ei ole omaa kahvilaa. Rannan mahdolliset kesäpalvelut, erillinen vuokrasauna ja muut palvelut eivät kuulu tähän talviuintipalveluun."}},
    ] },
  { section: "fi-vierumaen-uimahalli", name: "Vierumäen uimahalli",
    code: "111", environment: "indoor", address: "Urheiluopistontie 400, 19120 VIERUMÄKI",
    website: "https://vierumaki.fi/sports-services-main-page/swimming",
    entries: [
      { url: "https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli",
        checkedAt: "2026-12-30T04:25:36.814Z",
        digest: "01f21cdff5711fbb2771de2233704515926ee096e0854bc177bed1d79a10dab3",
        note: "Uima-asuja voi vuokrata, mutta asuja ja kokoja on rajallisesti.",
        classGuidance: "Voit valita vesijumppaharjoituksen toiminta-altaan reunalla olevalta näytöltä ja harjoitella itsenäisesti.",
        amenities: { classes: true } },
      // Operator's exact published Hyvä tietää / ESTEETTÖMYYS component,
      // not the separate Holiday Club Vierumäki spa. Pool entry via stairs only.
      { url: "https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli",
        checkedAt: "2027-01-01T03:50:53.555Z",
        digest: "b560e8a878febfd2cf089e9cd232fb302959a4b015a6f88eab51c6be92beb79e",
        vierumakiAccessibility: true,
        amenities: { accessible: false },
        amenityNotes: { accessible: "Allasalueelle pääsee esteettömästi, mutta kaikkiin altaisiin kuljetaan portaita pitkin eikä esteetöntä saunomismahdollisuutta ole. Allasalueella voi käyttää suihkupyörätuolia ja rollaattoria." } },
    ] },
  { section: "fi-viihdeuimala-rantakeidas", name: "Viihdeuimala Rantakeidas",
    code: "491", environment: "indoor", address: "Kunnanmäki 3, 50600 Mikkeli",
    website: "https://rantakeidas.fi/",
    entries: [
      { url: "https://mikkeli.fi/kulttuuri-ja-vapaa-aika/liikunta-2/sisaliikunta/viihdeuimala-rantakeidas/",
        checkedAt: "2026-12-30T04:24:19.245Z",
        digest: "532bbe3c3369f2a57d9159664cf932a201329509f3ee56b6b9188b24314c3563",
        note: "Halli suosittelee alle vuoden ikäisille vauva- ja perheuintiryhmiä.",
        classGuidance: "Terapia-altaassa voit jumpata omaan tahtiisi virtuaaliohjauksessa. Laite on tauolla lämpimän veden jumppien aikana.",
        amenities: { classes: true } },
    ] },
  { section: "fi-villa-vihta-ikaalinen", name: "Villa Vihta",
    code: "143", environment: "indoor", address: null,
    website: "https://www.saunafestivaalit.fi/villa-vihta/yleiset-vuorot",
    entries: [
      { url: "https://www.saunafestivaalit.fi/villa-vihta/tilavuokrahinnasto",
        checkedAt: "2026-12-30T06:51:45.816Z",
        digest: "0633188f804823c09d4087f4ba23c3faf80059d8f28cb2efa56f2f90d6103c25",
        amenityNotes: { hotTub: "Kylpytynnyrin voi vuokrata vain saunavarauksen yhteydessä." },
        amenities: { hotTub: true } },
      // Exact current owner equipment covered terrace seating; independent current municipal tourism exact ordinary public 140m² villa and terrace
      // https://visitikaalinen.fi/artikkelit/saunominen-on-aitoa-ikaalislaisuutta/ digest d35a995b801ee69efbe8b0b2698e440c2df45f269b74ffdd42b794b300681e79; current
      // owner exact independent campsite operator separation and continuing public rooms https://www.saunafestivaalit.fi/historiaa digest
      // 948a935cbda25a43e33e1448822d8f64ad40fcc3aa13ce8212511f94d048fed8. No private booking or other facilities transfer.
      {"url":"https://www.saunafestivaalit.fi/villa-vihta/villa-vihta-varustelu","sectionId":"fi-villa-vihta-ikaalinen","checkedAt":"2027-01-01T17:29:00.000Z","digest":"adc5e4bdbecd6a796289a1a1f9022a44fc26fd5cee1f6623449c4b34a00410ea","scoped110Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Villa Vihdan ulkoterassilla on katettu istuskelualue, jossa varustekuvauksen mukaan on kolme pöytää ja yhteensä 12 istumapaikkaa. Terassi kuvataan yleisen saunan vierailukohteena. Ei erillistä sisärentoutumistilaa tai takuuta vapaista istumapaikoista."}},
    ] },
  { section: "fi-villa-wuorion-rantasauna-helsinki", name: "Villa Wuorion rantasauna",
    reservationOnly: true,
    code: "091", environment: "indoor", address: "Vuorilahdentie 5, 00870 Helsinki",
    website: "https://saunat.fi/public-sauna-shifts",
    entries: [
      { url: "https://saarenoma.fi/villawuorio/kesakahvila/",
        checkedAt: "2026-12-30T05:00:56.747Z",
        digest: "8195af841f4a5307639cd0268bef25fffb6114dd2056186ae1b84f71826c5f03",
        amenities: { cafe: true } },
      { url: "https://saarenoma.fi/villawuorio/sauna/",
        checkedAt: "2026-12-30T04:25:59.877Z",
        digest: "98fc29002a50d3920e54aaa3b5edd8c49c64c7abc1f9c32f501d3144e9609252",
        amenityNotes: { hotTub: "Paljun voi tilata erikseen yksityisvuorolle." },
        amenities: { hotTub: true } },
      // Current exact public sauna one sauna/wash/changing/terrace, surrounding property separate villas/restaurant https://saarenoma.fi/villawuorio/. Independent City
      // historic exact separate sauna building https://www.hel.fi/hel2/kaumuseo/rakennusinventoinnit/laajasalo/jakelu/rakennukset/09143000010137012.htm; city historical
      // body corroborated public indexed text, native title not digestible. Preserve separate paid warm tub and do not infer other facility access.
      {"url":"https://saarenoma.fi/villawuorio/sauna/","sectionId":"fi-villa-wuorion-rantasauna-helsinki","checkedAt":"2027-01-01T17:14:00.000Z","digest":"98fc29002a50d3920e54aaa3b5edd8c49c64c7abc1f9c32f501d3144e9609252","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Villa Wuorion yleinen rantasaunavuoro sisältää oman saunan, pesu- ja pukutilan sekä terassin, ei itsenäistä sisäkuntosalia. Huvilan ja muiden rakennusten palvelut ovat erillisiä."}},
    ] },
  { section: "fi-veeranrannan-avantouintisauna", name: "Veeranrannan avantouintisauna",
    code: "623", environment: "outdoor", address: "Niementie 1 C, 52200 Puumala",
    website: "https://puumala.fi/avantouintisaunat/",
    entries: [
      { url: "https://luontoretkeilijat.sporttisaitti.com/tapahtumat/sappulan-saunaillat-ja-avantouintis/",
        checkedAt: "2027-01-01T00:40:27.204Z",
        digest: "ecf40d76f256d9dd8c68fbfe03370923308df896f6b2c4f604452ac4476a35be",
        priorNote: "Kaikille avoin ja maksuton avantouintisauna Veeranrannassa joka toinen torstai klo 17–20. Julkaistut päivämäärät 1.10., 15.10., 29.10., 12.11., 26.11. ja 10.12.2026 sekä uudenvuodenaaton sauna 31.12.2026 klo 20–22. Vuoden 2027 päivämääriä ei ole julkaistu — tarkista kunnan sivulta. Yhteissauna, käytä uima-asua.",
        note: "Luontoretkeilijät järjestää kaikille avoimet Veeranrannan avantouintisaunat kevätkaudella 2027 klo 17–20: 14.1., 28.1., 11.2., 25.2., 11.3., 25.3., 8.4., 22.4. sekä kauden päätös 30.4. Yhteissauna, käytä uima-asua. Kevään vuorojen hintaa ei ole vahvistettu." },
      // Current exact harbour huoltorakennus WC, shower, sauna, washer/dryer; crosswalk explicit Veeran sauna and showers inside guest harbour services https://visitpuumala.fi/liiku_ja_leiki/uimapaikat-ja-hiekkarannat/ SHA 97b86c15fdae7c583954469ff41fe8e46379f24deb5dc7d76617737306a22d0b and public winter PTV https://www.suomi.fi/palvelut/palvelupiste/veeran-ranta-puumalan-kunta/0b70b79f-142b-49c1-9e48-98ec4951b1c6 SHA 63ea15a563ad6f988fd1c8e95371129b742181902cadbc3a782870c11fc2dfc3.
      // Independent municipal commissioned exact existing site survey https://puumala.fi/wp-content/uploads/Puumala_suunnitelmaselostus.pdf p22 SHA ccf5e6db09ea9b206193b098e01c03760997920ec8955c43c373104d9079c3cd confirms recently renovated existing sauna and separate fitness/play area; current public separate Norppapuisto gym https://www.suomi.fi/palvelut/palvelupiste/norppapuisto-puumalan-kunta/d0b34878-e76e-48ae-82ea-5140f6c7e522 SHA 87f5aae13c2e69c721dae4b0ebcaae9be304b76bf7d1aeb0010a49309732e798 and distinct restaurant café https://ravintolasatama.com/ravintola SHA 9ce7880493c3d2afae642e413fcb4b507c48f961174f2e39354868e941705d0b.
      // Preserve separately operated beach, outdoor gym, harbour laundry and other summer services, no property-wide claim or tariff/date change.
      {"url":"https://puumala.fi/matkailu-ja-satama/satama/","sectionId":"fi-veeranrannan-avantouintisauna","checkedAt":"2027-01-01T21:55:18.623Z","digest":"b3e4cf216f94be2c5e34f7e3377bc2844f2836f75e549de720a8300234932673","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Veeranrannan talvikauden tavalliseen vierassataman sauna-, puku- ja pesutilapalveluun ei kuulu itsenäistä kuntosalia. Viereisen Norppapuiston ulkokuntoiluvälineet ovat erillinen julkinen palvelu.","hotTub":"Veeranrannan tavallisessa talviuintisaunan ja sataman huoltorakennuksen pesu- ja pukutilapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Saimaassa.","cafe":"Veeranrannan talviuintisaunan omassa sataman huoltorakennuksessa ei ole varsinaista kahvilaa. Satama-alueen kahvila-, ravintola- ja rantabaaripalvelut ovat erillisiä; tarkista niiden saatavuus erikseen."}},
    ] },
  { section: "fi-virkistyskylpyla-kiannon-kuohut", name: "Virkistyskylpylä Kiannon Kuohut",
    code: "777", environment: "indoor", address: "Jalonkatu 1A, 89600 SUOMUSSALMI",
    website: "https://suomussalmi.fi:443/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut",
    entries: [
      { url: "https://suomussalmi.fi/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut",
        checkedAt: "2026-12-30T04:23:19.018Z",
        digest: "16545b1de303afb090d7d5123106fc6e94dee5616041e4a635b51f2a5e881753",
        note: "Peseydy ilman uima-asua ja huuhtele uima-asu ennen uintia." },
    ] },
  { section: "fi-virkistysuimala-neidonkeidas", name: "Virkistysuimala Neidonkeidas",
    code: "444", environment: "indoor", address: "Runokatu 1, 08100 Lohja",
    website: "https://www.neidonkeidas.fi/",
    entries: [
      { url: "https://www.neidonkeidas.fi/neidonkeidas-2/kuntosali/",
        checkedAt: "2026-12-30T04:22:16.056Z",
        digest: "e5ad16b84c8938d33009cf39fbdf976334023fd9845521a285a7e72f2a4a3b6a",
        note: "Alle 13-vuotias saa käyttää kuntosalia vain vanhemman seurassa." },
      { url: "https://www.tgcafe.fi/kahvilat",
        checkedAt: "2027-01-01T00:03:48.740Z",
        digest: "93a8fff7c16d22b7251e9b4e72b20f876678e75e98ce113946f75d57020f5d99",
        tgCafePanel: "neidonkeidas",
        amenityNotes: { cafe: "TG Café Neidonkeidas toimii uimahallissa ja tarjoaa arkisin myös lounasta. Tarkista kahvion omat aukioloajat." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-virkistysuimala-puikkari", name: "Virkistysuimala Puikkari",
    code: "615", environment: "indoor", address: "Tuulimyllyntie 4, 93100 Pudasjärvi",
    website: "https://www.pudasjarvi.fi/liikuntapalvelut/",
    entries: [
      { url: "https://syote.fi/tuotteet/virkistysuimala-puikkari/",
        checkedAt: "2027-01-01T00:43:09.102Z",
        digest: "df160e4c03c811fe7d08c053d0049c94dc03a96821426606e9cbb91861c3cde2",
        syotePuikkari: true,
        amenities: { accessible: true },
        amenityNotes: { accessible: "Uimahalli on ilmoitettu paikallisella matkailusivulla esteettömäksi. Tarkista altaiden ja saunojen yksityiskohtaiset esteettömyystiedot uimahallista." } },
    ] },
  { section: "fi-virkistysuimala-vesikko", name: "Virkistysuimala Vesikko",
    code: "167", environment: "indoor", address: "Uimarintie 1, 80100 JOENSUU",
    website: "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/vesikko/",
    entries: [
      { url: "https://www.joensuu.fi/vapaa-aika/liikunta-ja-ulkoilupaikat/vesikko/",
        checkedAt: "2026-12-30T04:25:23.910Z",
        digest: "e8c0ecf807d660d273e9f9ce9d79226f86d2cf6e3893666daf8175ad3fdd693a",
        classGuidance: "Voit käyttää Virtuaalivesijumppa-sovellusta uintialtaassa, kun allasta ei ole varattu muuhun käyttöön.",
        amenities: { classes: true } },
    ] },
  { section: "fi-virkistysuimala-virkku", name: "Virkistysuimala Virkku",
    code: "232", environment: "indoor", address: "Urheilutie 3, 61800 KAUHAJOKI",
    website: "https://api.lipas.fi/v1/sports-places/505782",
    entries: [
      { url: "https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/",
        checkedAt: "2026-12-30T04:23:51.824Z",
        digest: "834a93ab720c19341ddcc57cedce1d0b39ef67a5d33c06dfbd8b4a269fb5cb30",
        classGuidance: "Voit harjoitella omatoimisesti Hydrohex-virtuaalivesijumpan mukana terapia-altaassa tai ison altaan reunalla.",
        amenities: { classes: true } },
      // Current complete city six named basin visitor inventory specifies springboard deep end. Official active exact LIPAS505782
      // https://api.lipas.fi/v2/sports-sites/505782 SHA 0e940016a224f3a78b058023c859fc53597ea108ca3a0db6445c6ca4aba25085 event2024-09-11 exact Kauhajoki232, count1 at
      // 1m and explicit zeros at 3/5/7.5/10m. Fixed tower only, not jumping restriction.
      {"url":"https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/","sectionId":"fi-virkistysuimala-virkku","checkedAt":"2027-01-01T19:25:00.000Z","digest":"834a93ab720c19341ddcc57cedce1d0b39ef67a5d33c06dfbd8b4a269fb5cb30","scoped117Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Virkussa ei ole kiinteää hyppytornia. Ison altaan syvässä päässä on ponnahduslauta; sen käytöstä päättää uimala omien sääntöjensä mukaisesti."}},
      // Exact current city six named physical basins; independent active LIPAS full census https://api.lipas.fi/v2/sports-sites/505782 SHA 0e940016a224f3a78b058023c859fc53597ea108ca3a0db6445c6ca4aba25085.
      {"url":"https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/","sectionId":"fi-virkistysuimala-virkku","checkedAt":"2027-01-01T19:17:00.000Z","digest":"834a93ab720c19341ddcc57cedce1d0b39ef67a5d33c06dfbd8b4a269fb5cb30","namedPhysicalInventory":true},
    ] },
  { section: "fi-visulahden-vesipuisto", name: "Visulahden vesipuisto",
    code: "491", environment: "outdoor", address: "Visulahdentie 1, 50180 Mikkeli",
    website: "https://www.visulahti.fi/",
    entries: [
      { url: "https://www.visulahti.fi/en/attraction/water/steam-sauna/",
        checkedAt: "2026-12-30T05:46:51.658Z",
        digest: "0e1d62b552f1296602ff1ccd9ee24e33be3692d2a8d3339f0e37bca7ad42327a",
        amenityNotes: { sauna: "Höyrysauna on altaiden vieressä ja avoin sekä naisille että miehille." },
        amenities: { sauna: true } },
      { url: "https://www.visulahti.fi/en/info/frequently-asked-questions/",
        checkedAt: "2026-12-30T04:33:47.095Z",
        digest: "a5f92f98040791799b5649a5440026d5c7021a064db1691081f00f8cea0cd4d6",
        inventory: [],
        sectionId: "fi-visulahden-vesipuisto",
        pools: [
          { name: "Vesipuiston altaat (säästä riippuen)", kind: "leisure", add: true, temperature: [20, 27] },
        ] },
      // Current exact owner water park category lists Water Play, Iso allas, separate Vauhti catch and small child basin, Niagara slide and communal steam sauna. Native current FAQ https://www.visulahti.fi/info/usein-kysytyt-kysymykset/ SHA256 f584fe0fd4d7203412fa9b975d7e6f5e4e6235cb74d1cb4bb560c4fff91f3b57 (2027-01-01T23:50:37.299Z) explicitly all water park waters heated weather-dependent approx 20–27 C; camp shore sauna separate.
      // Independent complete named physical aquatic attractions at https://huvipuisto.net/visulahti.html SHA256 d342df6667aa6de11ac789a4259ee5836ff2e022426a5eca586867930a8145ee checked 2027-01-01T23:51:38.424Z; firsthand archive photos dated 2000/2011 with subsequent updated catalogue, used only to corroborate enduring distinct structures and scope, not current schedule or numeric measurements.
      {"url":"https://www.visulahti.fi/attraction/uima-altaat/","sectionId":"fi-visulahden-vesipuisto","checkedAt":"2027-01-01T23:51:38.127Z","digest":"dff79f6949fb5cb221fc633c6b48ca773d5a6b15110997faca4765373e2bdd26","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false},"amenityNotes":{"hotTub":"Dinosaurian julkiseen vesipuistoon ei kuulu erillistä lämmintä poreallasta. Ylläpitäjä luettelee ison altaan, lastenaltaat ja liukumäkialtaat sekä höyrysaunan; allasvedet ovat ulkolämpötilasta riippuen noin 20–27 °C. Tämä ei sulje pois vesisuihkuja. Leirintäalueen erikseen vuokrattava rantasauna ei kuulu tähän rajaukseen."}},
      // Native regional exact destination May 20 2025 standing description expressly identifies sunbathing space around the big pool. Current direct owner FAQ https://www.visulahti.fi/info/usein-kysytyt-kysymykset/ SHA256 f584fe0fd4d7203412fa9b975d7e6f5e4e6235cb74d1cb4bb560c4fff91f3b57 checked 2027-01-01T23:50:37.299Z lists free beach chairs; same owner current actual aquatic inventory separately retained. Do not rely on third-party blocked page or image.
      {"url":"https://www.visitmikkeli.fi/teema/uimarannat-uimahallit-ja-vesipuisto","sectionId":"fi-visulahden-vesipuisto","checkedAt":"2027-01-01T23:55:56.040Z","digest":"d793d67eaf423f78971018d278f6c487061220c7d5ba152ef0776426db265a5b","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Visulahden Dinosaurian vesipuistossa on ulkona ison altaan ympärillä auringonotto- ja lepoaluetta. Ylläpitäjän mukaan rantatuolit ovat käytössä maksutta, mutta vapaita tuoleja ei taata. Tämä on vesipuiston kesäpalvelu, ei sisälounge tai leirintäalueen erillinen palvelu."}},
    ] },
  { section: "fi-vuokatin-uimahalli", name: "Vuokatin uimahalli",
    code: "765", environment: "indoor", address: "Opistontie 1, 88610 Vuokatti",
    website: "https://api.lipas.fi/v1/sports-places/505966",
    entries: [
      { url: "https://vuokattiareena.fi/uimahalli/",
        checkedAt: "2026-12-30T04:24:39.960Z",
        digest: "c3e784fcef7b7bce1640243e0bf978f5317bce915be774c8bf55d805619b3313",
        classGuidance: "Valitse jumppanäytöltä mieleisesi ohjausvideo ja seuraa harjoitusta itsenäisesti.",
        amenities: { classes: true } },
      { url: "https://vuokattiareena.fi/ruokailu/",
        checkedAt: "2026-12-31T23:59:21.040Z",
        digest: "03ece215450ea44e03dab49f1e1e07d36a9cc90fe42372e216d936f7e5aed730",
        amenityNotes: { cafe: "Uimahallin kanssa samassa Vuokatti Areenan liikuntakeskuksessa on kahvio ja grilli. Tarkista niiden omat aukioloajat." },
        amenities: { cafe: true } },
    ] },
  { section: "fi-vuosaaren-uimahalli", name: "Vuosaaren uimahalli",
    code: "091", environment: "indoor", address: "Vuosaarentie 5, 00980 Helsinki",
    website: "https://www.urheiluhallit.fi/hallit/vuosaari/",
    entries: [
      // Current exact operator notice supersedes the older general
      // weekend baby-swim timing, preserving independent availability
      // and the separate reopening date of the currently affected basin.
      {url:"https://www.urheiluhallit.fi/aukioloajat/vuosaari/",sectionId:"fi-vuosaaren-uimahalli",
        checkedAt:"2027-01-01T12:14:38.058Z",digest:"608bf4875243148d831f705b96861397a7252e9ce35371d91c49668e7ef998f9",
        amenities:{babysim:true},priorAmenities:{babysim:{available:true,
          source:{url:"https://www.urheiluhallit.fi/en/locations/vuosaari/",checkedAt:"2026-12-12"},
          note:"Vauvauinti la-su klo 8-10 monitoimialtaassa (32-33 °C)."}},
        amenityNotes:{babysim:"Urheiluhallien 1.1.2027 tarkistamien aukiolotietojen mukaan monitoimiallas (allasalue 1) avautuu 25.1.2027 ja Folkhälsanin vauvauinnit alkavat 20.2.2027. Lauantaisin ja sunnuntaisin monitoimiallas on varattu vauvauinneille klo 8.00–10.30. Tarkista ilmoittautuminen järjestäjältä."}},
      { url: "https://www.urheiluhallit.fi/hallit/vuosaari/",
        checkedAt: "2026-12-30T04:21:45.976Z",
        digest: "71ca31e8c5482d35a33d2e96f0ab23afaae1a54b6c544e2e4798a05d209b09db",
        classGuidance: "Virtuaalivesi on omatoiminen harjoitus, joka on käytettävissä hallin aukioloaikoina.",
        amenities: { classes: true } },
    ] },
  { section: "fi-ylivieskan-liikuntakeskuksen-uimahalli", name: "Ylivieskan Liikuntakeskuksen uimahalli",
    code: "977", environment: "indoor", address: "Närhitie 2, 84100 YLIVIESKA",
    website: "https://www.ylivieska.fi/vapaa-ajan-palvelut/liikuntapalvelut/uimahalli/",
    entries: [
      { url: "https://www.ylivieska.fi/vapaa-ajan-palvelut/liikuntapalvelut/uimahalli/",
        checkedAt: "2026-12-30T04:26:01.684Z",
        digest: "4275ed286aee0a6fa8c637f40602f5554d3a4386d713b3495fa5a08a6a9fd785",
        note: "Alle kouluikäinen tai uimataidoton lapsi tarvitsee mukaansa aikuisen. Älä jätä uimataidotonta yksin hallin tiloihin." },
    ] },
  { section: "fi-ylojarven-urheilutalon-uimahalli", name: "Ylöjärven urheilutalon uimahalli",
    code: "980", environment: "indoor", address: "Koulutie 6, 33470 YLÖJÄRVI",
    website: "https://api.lipas.fi/v1/sports-places/506005",
    entries: [
      // Exact city-authored PTV updated 7.8.2026 names five physical
      // pools, city tourism profile updated December corroborates:
      // https://www.visitylojarvi.fi/ylojarven-urheilutalo-uimahalli/
      // reviewed 2027-01-01T12:29:15.972Z digest
      // 39b2364329188af0816f6a5ad82c9a1e94f8a54f288791325709f0e08736aa21.
      // Active LIPAS v2 506005 event2026-08-28, total643m² =310+250+38+45,
      // plus separate cold basin volume2 m³, nominal10, same five types.
      {url:"https://www.suomi.fi/palvelut/palvelupiste/ylojarven-urheilutalo-uimahalli-ylojarven-kaupunki/01515197-033d-4e32-a394-0216a260c5df",
        sectionId:"fi-ylojarven-urheilutalon-uimahalli",checkedAt:"2027-01-01T12:29:15.844Z",
        digest:"50056d5024285642e2756d7cc9d5f247d97be15ee6bebbd0edfb1a00cbb9c490",
        completeCoolInventory:true,negativeProofThrough:"2027-06-30",amenities:{hotTub:false},
        amenityNotes:{hotTub:"Ylöjärven kaupungin palvelukuvauksen (päivitetty 7.8.2026) ja LIPASin 1.1.2027 tarkistettujen allastietojen mukaan hallissa on viisi allasta: kaksi 25 m:n allasta (27 °C), lasten opetus- ja kahluuallas (29 °C) sekä kylmäallas (10 °C). Erillistä lämmintä poreallasta tai poreammetta ei ole."}},
      { url: "https://www.ylojarvi.fi/urheilutalo-uimahalli/",
        checkedAt: "2026-12-30T04:25:34.749Z",
        panel: { button: "Esteettömyys", id: "content-6" },
        digest: "12e7d9f7d5cafebea5c3dc5b5123f96b91185cda38dca3a01ee96d0ee476109d",
        amenityNotes: { accessible: "Ulko-ovella on ramppi, pesutiloissa suihkutuoleja ja monitoimialtaassa allashissi." },
        amenities: { accessible: true } },
      // Current Aug2026 city full rules native PDF SHA; current complete five-pool city published inventory https://www.ylojarvi.fi/urheilutalo-uimahalli/ digest
      // c324e3c0a2f832e7fb25a2d0ed03a7d49d1e128fee6622afbd0286dc5c39cbb0 public web text exact multipurpose springboard; adopted Mar13 2024 municipal technical board
      // explicitly only springboard current existing site https://ylojarvi10.oncloudos.com/cgi/DREQUEST.PHP?id=2024490-17&page=meetingitem digest
      // 582ce5dac18f25057ae5ac27072982e67026fe917e66ec4284ec0d6b3cf9e235. Exact current scope fixed rigid tower not all jumping or future construction.
      {"url":"https://www.ylojarvi.fi/wp-content/uploads/2026/09/Ylojarven-uimahallin-toimintaohjeet_8-2026-alkaen.pdf","sectionId":"fi-ylojarven-urheilutalon-uimahalli","checkedAt":"2027-01-01T17:50:00.000Z","digest":"f56ab4aeba0989c02a64a76ec9fde63ad502e36d1d67b016ae3820b1cf7cbb26","scoped111Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Ylöjärven urheilutalon uimahallissa ei ole nykyisen allasosaston kiinteää hyppytornia; monitoimialtaan ponnahduslauta on erillinen väline. Kaupungin elokuusta 2026 voimassa olevat ohjeet sallivat hyppäämisen merkityiltä paikoilta altaiden päädyistä ja ohjaavat ponnahduslaudan käyttöä. Noudata henkilökunnan ohjeita; ei käyttöaikatakuuta."}},
    ] },
  { section: "fi-yrjonkatu", name: "Yrjönkadun uimahalli",
    code: "091", environment: "indoor", address: "Yrjönkatu 21 b, 00100 Helsinki",
    website: "https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall",
    entries: [
      { url: "https://www.hel.fi/en/culture-and-leisure/sports/yrjonkatu-swimming-hall/price-list",
        checkedAt: "2026-12-30T04:21:50.310Z",
        digest: "26d2f035cc03161fb0d6c4aa99347bb4d46089d49021b272dd1afd4feeeb5e02",
        amenityNotes: { hotTub: "Poreallas on varattavissa 4. kerroksen tilaussaunan yhteydessä." },
        amenities: { hotTub: true } },
    ] },
  {"section":"fi-kotiharjun-sauna-helsinki","name":"Kotiharjun sauna","code":"091","address":"Harjutorinkatu 1, 00500 Helsinki","website":"https://www.kotiharjunsauna.fi/","environment":"indoor",entries:[
      // Adopted city council minutes 16.1.2023 §29 cite Finnish Heritage Agency's exact surveyed original room inventory and equipment; current operator confirms same
      // two public floors and separate private sauna/kabinets https://www.kotiharjunsauna.fi/ 2027-01-01T15:54:35.860Z
      // d3149f530e866eddd91c0dcc6636866a4aad2bb1aa4e7d748a392d7aea3df6b2. 2025 firsthand layout thesis pages33 (public official search text only, native download403;
      // not reused as source).
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2022-013628/b6ad661b-c570-4112-a141-7584aa87a9bf","sectionId":"fi-kotiharjun-sauna-helsinki","checkedAt":"2027-01-01T15:56:14.788Z","digest":"3e7c21a10af2a6dfaeb1362c31450acb1a8d4e694dc5a2ae586a42db2fa58c32","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Museoviraston tilaselvityksen, Helsingin kaupunginhallituksen 16.1.2023 lausunnon ja saunan nykyisen tilakuvauksen mukaan Kotiharjun yleisen saunan tilat ovat kahdessa kerroksessa: puku-, pesu- ja löylyhuoneet sekä vilvoittelutilat. Itsenäistä yleistä sisäkuntosalia ei ole tämän saunan palvelussa; tieto ei koske muita talon tiloja.","hotTub":"Kotiharjun suojeluselvitys kuvaa yleisen saunan alkuperäiset puku-, pesu- ja löylyhuoneet sekä kiinteät pesupöydät ja penkit. Nykyisessä yleisessä saunassa ei ole erillistä lämmintä poreallasta. Yläkerran erillinen tilaussauna ei muuta yleisen saunan palvelua."}},
      // Independent Amigos del Tango November 26–29, 2026 Helsinki Milonga Weekend published venue comparison explicitly no swimming possibility at Kotiharju; no event schedule or tariff reused. Current same exact operator and adopted Helsinki heritage survey already independently verified below; no other urban swimming site scope.
      {"url":"https://www.tango.fi/en/event-details/hmw-goes-queer","sectionId":"fi-kotiharjun-sauna-helsinki","checkedAt":"2027-01-02T01:34:02.238Z","digest":"16fac1791bc0180f58e38bd31acc189ef471c3c81f06ea8df7be50efd34ad4b1","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Kotiharjun yleisellä korttelisaunalla ei ole omaa uimapaikkaa eikä kiinteää uimahyppytornia. Saunan kaupunkimiljöön vilvoittelu tapahtuu kadun varrella ja pesutiloissa; tieto ei koske muita Helsingin uimapaikkoja tai rakennuksen erillistä tilaussaunaa."}},
    ]},
  {"section":"fi-rajaportin-sauna-tampere","name":"Rajaportin sauna","code":"837","address":"Pispalan valtatie 9, 33250 Tampere","website":"https://www.rajaportinsauna.fi/sauna.html","environment":"indoor",entries:[
      // Exact current owner room descriptions and original layout unchanged after gender division in 1930s https://rajaportinsauna.fi/sauna.html
      // 2027-01-01T15:54:35.997Z cacc34c6714b486607c29030079ff75155561e6192b19cf75035abcebf9292ed; English continuity https://rajaportinsauna.fi/sauna.en.html
      // 2027-01-01T15:55:30.821Z 18541ae2b33e07f9095c1b77743f4f7568ac09b19d159055189690b0f762a4ef. Separate existing cafe https://rajaportinsauna.fi/kahvila.html
      // 2027-01-01T15:55:28.869Z c2f38703db243188144e7285530cdb336f4d72889ea8375b3da6a5a04d3db5b7.
      {"url":"https://www.sttinfo.fi/tiedote/70069161/pirkanmaan-ely-keskus-maaraa-rajaportin-saunan-rakennukset-suojeltavaksi?lang=fi&publisherId=69817881","sectionId":"fi-rajaportin-sauna-tampere","checkedAt":"2027-01-01T15:55:26.765Z","digest":"de93c6a2c51b01d3a22304f4ad30dcb2d4bdc1e75f364ef97436509f5d7014fe","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Pirkanmaan ELY-keskuksen suojelupäätös kohdistuu Rajaportin alkuperäisiin saunatiloihin, ja saunayhdistyksen nykyinen kohdekuvaus vahvistaa lähes ennallaan säilyneet puku-, pesu- ja löylyhuoneet sekä yhteisen vilvoittelupihan. Yleisessä saunassa ei ole itsenäistä sisäkuntosalia. Erilliset kahvila ja hoitola ovat omia palveluja.","hotTub":"Rajaportin suojellun saunarakennuksen nykyiset puku-, pesu- ja löylytilat ovat säilyneet lähes alkuperäisinä saunayhdistyksen mukaan. Yleisessä saunassa ei ole erillistä lämmintä poreallasta; perinteinen pesuveden allas ei ole kylpy- tai poreallas."}},
      // Independent firsthand visit 6 March 2022 explicitly confirms good outdoor cooling spaces but no swimming possibility. Current direct owner unchanged original layout after gender division in 1930s and exact protected ELY built inventory and shared cooling courtyard already verified below, no other ordinary public sauna change or transfer. No inference from mere lack of a photo.
      {"url":"https://hmk-henri.blogspot.com/2023/03/saunaharrastus.html","sectionId":"fi-rajaportin-sauna-tampere","checkedAt":"2027-01-02T01:35:46.307Z","digest":"a16e5bdcd0046ab60ead28bfbcd3de10483c72c9882ff5a9c90912732537f923","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Rajaportin nykyisellä suojellulla yleisellä saunalla ei ole omaa uimapaikkaa eikä kiinteää uimahyppytornia. Saunan yhteinen vilvoittelupiha, erillinen kahvila ja muut palvelut ovat eri asia kuin uimapaikka; tieto ei koske muita Pispalan uimapaikkoja."}},
    ]},
  {"section":"fi-loyly-helsinki","name":"Löyly","code":"091","address":"Hernesaarenranta 4, 00150 Helsinki","website":"https://www.loylyhelsinki.fi/yleinensauna","environment":"indoor",entries:[
      // Completed architect project 1071m² https://avan.to/works/loyly/ 2027-01-01T15:54:40.687Z e2d553d40b1322eccfa83286fd26af9bf07e8dd51380d063595a3b35cb5f728c.
      // Current owner exact two public saunas and shared lounge, changing/showers, sea https://www.loylyhelsinki.fi/yleinensauna 2027-01-01T15:54:39.966Z
      // cbd97ab2652ff234e911cf18fe8bf7555fb20196871fa16e6a50cda12cab839b. City entire building three saunas, restaurant, terrace; public scope only. Hold hotTub because
      // separate historical design documentation ambiguous.
      {"url":"https://tpr.hel.fi/TPRalusta/notification/info/2541/","sectionId":"fi-loyly-helsinki","checkedAt":"2027-01-01T15:55:29.289Z","digest":"600600bd87301abb4773f46c6ceb1f1dd53db71c5b13c7d188573fe838270e78","scoped106Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Helsingin kaupungin palvelukuvauksen, arkkitehdin toteutuneen rakennuksen kuvauksen ja nykyisen ylläpitäjän mukaan Löylyn yleisessä saunassa on kaksi yleistä puulämmitteistä saunaa, puku- ja pesutilat, oleskelutilat sekä vilvoitteluterassi. Itsenäistä yleistä sisäkuntosalia ei ole tämän saunakäynnin palvelussa. Ravintola ja muut palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-lonnan-sauna","name":"Lonnan sauna","code":"091","address":"Lonnan saari, Helsinki","website":"https://www.lonna.fi/saaren-palvelut/sauna/","environment":"indoor",entries:[
      // Exact completed architect/commissioned 2017 sauna building plus current operator exact two loft saunas, lower washing, separate changing and terrace, sea path
      // https://www.lonna.fi/saaren-palvelut/sauna/ 2027-01-01T15:54:38.409Z 9956a8613ed3edc6094894acb4cb33feeca7a58f2f231ae8e15b093b91047376. Current operator says
      // prebooking recommended, admission walk-in subject to space; physical104 encoded reservationOnly=true while exact105 static false. Two disjoint exact review
      // matches for same independently proven building; no booking claim or alteration. Current seasonal reopening May2027 https://www.lonna.fi/info/
      // 2027-01-01T15:54:43.106Z 7e2605963e575383188d9f16778de19abded12a812b5981e5528a64c1b52c585.
      {"url":"https://oopeaa.com/portfolio/lonna-sauna/","sectionId":"fi-lonnan-sauna","checkedAt":"2027-01-01T15:54:40.114Z","digest":"649cdc5e3e0a941c1a6a54c70fa1eca100c2c58b87329da5a8607845e9d72ee6","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lonnan 2017 valmistuneen 190 m²:n saunarakennuksen arkkitehtikuvaus ja ylläpitäjän nykyinen tilakuvaus vahvistavat kaksi parvisaunaa, peseytymis- ja pukutilat sekä yhteisen vilvoitteluterassin. Tässä yleisessä saunarakennuksessa ei ole itsenäistä sisäkuntosalia. Saaren muut rakennukset ja palvelut ovat erillisiä.","hotTub":"Lonnan 190 m²:n yleisessä saunarakennuksessa on kaksi parvisaunaa, pesu- ja pukutilat sekä yhteinen vilvoitteluterassi. Uiminen tapahtuu meressä, eikä yleisessä saunassa ole erillistä lämmintä poreallasta. Tieto koskee dokumentoitua saunarakennusta; saari avautuu toimijan mukaan uudelleen toukokuussa 2027."}},
    ]},
  {"section":"fi-lonnan-sauna","name":"Lonnan sauna","code":"091","address":"Lonnan saari, Helsinki","website":"https://www.lonna.fi/saaren-palvelut/sauna/","environment":"indoor","reservationOnly":true,entries:[
      // Exact completed architect/commissioned 2017 sauna building plus current operator exact two loft saunas, lower washing, separate changing and terrace, sea path
      // https://www.lonna.fi/saaren-palvelut/sauna/ 2027-01-01T15:54:38.409Z 9956a8613ed3edc6094894acb4cb33feeca7a58f2f231ae8e15b093b91047376. Current operator says
      // prebooking recommended, admission walk-in subject to space; physical104 encoded reservationOnly=true while exact105 static false. Two disjoint exact review
      // matches for same independently proven building; no booking claim or alteration. Current seasonal reopening May2027 https://www.lonna.fi/info/
      // 2027-01-01T15:54:43.106Z 7e2605963e575383188d9f16778de19abded12a812b5981e5528a64c1b52c585.
      {"url":"https://oopeaa.com/portfolio/lonna-sauna/","sectionId":"fi-lonnan-sauna","checkedAt":"2027-01-01T15:54:40.114Z","digest":"649cdc5e3e0a941c1a6a54c70fa1eca100c2c58b87329da5a8607845e9d72ee6","scoped106Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lonnan 2017 valmistuneen 190 m²:n saunarakennuksen arkkitehtikuvaus ja ylläpitäjän nykyinen tilakuvaus vahvistavat kaksi parvisaunaa, peseytymis- ja pukutilat sekä yhteisen vilvoitteluterassin. Tässä yleisessä saunarakennuksessa ei ole itsenäistä sisäkuntosalia. Saaren muut rakennukset ja palvelut ovat erillisiä.","hotTub":"Lonnan 190 m²:n yleisessä saunarakennuksessa on kaksi parvisaunaa, pesu- ja pukutilat sekä yhteinen vilvoitteluterassi. Uiminen tapahtuu meressä, eikä yleisessä saunassa ole erillistä lämmintä poreallasta. Tieto koskee dokumentoitua saunarakennusta; saari avautuu toimijan mukaan uudelleen toukokuussa 2027."}},
    ]},

  {"section":"fi-kaukajarven-sauna-tampere","name":"Kaukajärven sauna","code":"837","address":"Kangasalantie 80, 33730 Tampere","website":"https://www.kaukajarvensauna.fi/","environment":"indoor",entries:[
      // Current exact operator site with 31.12.2026 and 1.1.2027 notices explicitly identifies continuing open-water swimming tuition.
      // Same club named exact annual summer course site https://www.uita.fi/kesan-tapahtumat/ native 200 23:17:02.038Z
      // digest a2ed172cc202266c36a42853c6e941301d16839e08ce47719e183f2720b3aeed; exact 2026 course listing hosted by club
      // https://uita.myclub.fi/flow/events/10333363 native 200 23:17:03.672Z digest 64b6d703998873b70d5e6539802fe1bcfaeb11e15363f3ce33680cdeab074fd6. No 2027 course dates.
      {"url":"https://www.kaukajarvensauna.fi/","sectionId":"fi-kaukajarven-sauna-tampere","checkedAt":"2027-01-01T23:17:00.349Z","digest":"83049acfb57cd877856540a1c8ac52b8a9d0e299bf7ad32599cd1e5b816f9419","scoped125Positive":true,"positiveProofThrough":"2027-05-31","amenities":{"classes":true},"amenityNotes":{"classes":"Saunaa ylläpitävän Uinti Tampere ry:n jatkuvaan toimintaan kuuluu avovesiuinnin opetus. Yhdistyksen kesäohjelmassa juuri Kaukajärven saunan rannassa järjestetään lasten rantauimakouluja ja aikuisten avovesiuintikursseja eri taitotasoille; vuoden 2026 kurssit on dokumentoitu. Vuoden 2027 kesäkurssien päivät, ilmoittautuminen ja maksut eivät ole vielä vahvistettuja. Kyse on erillisestä kausittaisesta opetuksesta luonnonvedessä, ei tavallisen saunalipun sisältyvästä ryhmäliikunnasta."}},
      // Finnish Sauna Society firsthand 2025 p62 explicit entire existing old building all rooms 2 saunas, showers, changing; Sept2024 added completed new building
      // single sauna, 3 showers, men/women changing, total 3. Current exact operator both buildings and ordinary sauna offer, separate rowing/canoe stadium and summer
      // kiosk, current city named facility. No transfer from adjacent sports activities. Native current operator https://www.kaukajarvensauna.fi/ digest
      // 83049acfb57cd877856540a1c8ac52b8a9d0e299bf7ad32599cd1e5b816f9419.
      {"url":"https://sauna.fi/wp-content/uploads/2025/03/Sauna-lehti_1-2025_VERKKOON.pdf","sectionId":"fi-kaukajarven-sauna-tampere","checkedAt":"2027-01-01T16:09:42.000Z","digest":"c5d72f223cdd41210490c3686f153a35876a12d6dc3b9e906858119fcc94eb56","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kaukajärven tämän yleisen saunan vanhassa ja uudessa saunarakennuksessa ei ole tavalliseen saunapalveluun kuuluvaa sisäkuntosalia. Soutu- ja melontastadion on erillinen.","hotTub":"Kaukajärven tämän yleisen saunan kolmessa löylyhuoneessa ja puku- ja pesutiloissa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä."}},
    ]},
  {"section":"fi-suomensaaren-sauna-tampere","name":"Suomensaaren sauna","code":"837","address":"Suomensaarenkatu 7, 33410 Tampere","website":"https://lielahdenkipina.fi/suomensaarensauna/","environment":"indoor",entries:[
      // Municipal full site heritage inventory §3.3.1 exact 1980s single log sauna building, utility/changing and sauna accommodation, separate beach changing. Current
      // operator exact same public communal sauna, separate changing/wash, supply lake water only, plus current 2026 rules. No other physical structures in current
      // regular sauna offer, no claim surrounding sports/other activities. Native current operator https://lielahdenkipina.fi/suomensaarensauna/ digest
      // f57c840af5b5b7022f1765270e865a4892247abed4e4d3d96a62b7f589b20a1e.
      {"url":"https://www.tampere.fi/sites/default/files/2024-02/8987_Suomensaaren_ja_Alasenjarven_maisema-_ja_kulttuuriymparistos_2020021.pdf","sectionId":"fi-suomensaaren-sauna-tampere","checkedAt":"2027-01-01T16:09:42.000Z","digest":"f41cec9c8458f1f9e275e968cfd22f1902336b008e40cdcd2bbc567c60662e61","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tämän yleisen saunarakennuksen tavalliseen saunapalveluun ei kuulu sisäkuntosalia; ulkoilualueen liikuntamahdollisuudet ovat erillisiä.","hotTub":"Tämän yleisen saunarakennuksen tavalliseen saunapalveluun ei kuulu erillistä lämmintä poreallasta; saunan yhteydessä uidaan järvessä."}},
    ]},
  {"section":"fi-rastilan-talviuintipaikka-helsinki","name":"Rastilan talviuintipaikka","code":"091","address":"Vuoraitti 2, 00980 Helsinki","website":"https://helsinginlatu.fi/talviuinti-rastilassa/","environment":"outdoor",entries:[
      // Exact currently linked statutory public beach facility inventory §4.1 and same current municipal winter swimming place; independent native June 8 2026 councillor initiative
      // https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 explicitly no capital-region public beach fixed tower (not adopted technical finding).
      // Native exact §4.1 statutory PDF p6 full regulated public beach equipment includes pier and demarcated natural-water area; current city public beach Vuoraitti 2 same full scope, SHA af0bc2d493a9ca32378fcc7ee646fbf4948023b9ad1a0cb967aefc2abcbb1339 verified 2027-01-01T23:36:57.653Z. Exact winter operator and lease identity already verified separately.
      {"url":"https://www.hel.fi/static/ymk/uimavedet/uimavesiprofiili-rastila.pdf","sectionId":"fi-rastilan-talviuintipaikka-helsinki","checkedAt":"2027-01-01T23:36:57.520Z","digest":"6a1ce88cab63c194da3d01f6ff0e9144ad9c8f069a3f26b94a2d8960bbb9537d","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Rastilan talviuintiseuran uimapaikalla ja samassa kaupungin uimarannassa ei ole kiinteää uimahyppytornia. Uimavesiprofiilissa kuvataan laituri ja poijuin rajattu luonnonveden uintialue; ei arviota hyppäämisen turvallisuudesta tai ajankohtaisesta käyttöluvasta. Leirintäalueen muut palvelut ovat erillisiä."}},
      // Current association https://helsinginlatu.fi/talviuinti-rastilassa/ exact current winter offer container and saunas1/2, city owns buildings. Current owner full
      // sauna2 room/amenity inventory: rest/terrace, löyly, showers, changing. Owner full sauna1 inventory https://rastilacamping.hel.fi/saunat/sauna-1-ryhmasauna/
      // digest 1bfda2a4c57df936651460026f135cff06c42df08a1ab359e26574fa17ad1aae same plus kitchen/meeting. Separate campsite rental may not swim winter, association
      // operates exact winter offer. Preserve access and members. Native current operator https://helsinginlatu.fi/talviuinti-rastilassa/ digest
      // e076d7d9aae698de45effc3f8bb87a125fcaf9d5c1291d6035a2d2c713f06591.
      {"url":"https://rastilacamping.hel.fi/saunat/sauna-2-ryhmasauna/","sectionId":"fi-rastilan-talviuintipaikka-helsinki","checkedAt":"2027-01-01T16:09:42.000Z","digest":"caa7b4bd0a0444a266dfad8110b9b073be87d14d1fe9d1dacce4958dedac5441","scoped107Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Talviuintiseuran tavalliseen kontti- ja saunapalveluun (saunat 1 ja 2) ei kuulu sisäkuntosalia. Leirintäalueen muut palvelut ovat erillisiä.","hotTub":"Talviuintiseuran kontti- ja saunapalvelussa (saunat 1 ja 2) ei ole erillistä lämmintä poreallasta; uinti on luonnonvedessä. Muut leirintäalueen palvelut ovat erillisiä."}},
      // Same exact current owner actual sauna2 room scope and independently separate completed sauna1 full room inventory (current direct same digest as above), association actual current same winter container/sauna1/2 article exact above.
      // Current adopted city lease https://paatokset.hel.fi/fi/asia/hel-2025-013632/2608bda4-b192-451b-80fc-f6575fc8fe33 SHA 60f3232a247c0a014b3adc36ce0522b5ee59d6e74622e017c6ab66cd0ff1efdc names exact separate winter site and changing container through Apr30.
      // Current independent operator https://cafemonami.fi/ SHA 667ccfd86427fbd259ab5a0adb310721737b63dffbdedb4b5183ca81cf278f77 explicitly actual cafe in historic 1800s manor, distinct from saunas/containers; preserve meeting/lounge, private catering, campground and member/guest conditions.
      {"url":"https://rastilacamping.hel.fi/saunat/sauna-2-ryhmasauna/","sectionId":"fi-rastilan-talviuintipaikka-helsinki","checkedAt":"2027-01-01T22:01:00.188Z","digest":"caa7b4bd0a0444a266dfad8110b9b073be87d14d1fe9d1dacce4958dedac5441","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Rastilan talviuintiseuran tavalliseen saunojen 1 ja 2 sekä vaihtokontin palveluun ei kuulu omaa varsinaista kahvilaa. Leirintäalueen Rastilan kartanon Cafe Monami on erillinen kahvila-ravintola; muut leirintäalueen palvelut ja mahdolliset erikseen tilattavat tarjoilut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-hanikan-talviuintipaikka-espoo","name":"Hanikan talviuintipaikka","code":"049","address":"Suvisaarentie 9, 02380 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/73337","environment":"outdoor",entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Hanikan_uimaranta_saavutettava_0.pdf","sectionId":"fi-hanikan-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"19ca8785b3517edda29248027a2193bbded53bec41f73a12489231852a5f9cb7","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Complete regulated beach inventory §3.5 summer guard container, screens,
      // portable toilets, one dock, no shower. Current winter named separate heated changing areas only. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/73337 digest cce438635a00e500b84cc635154d083941bb354f7d9d84b56e45528150a77727.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Hanikan_uimaranta_saavutettava_0.pdf","sectionId":"fi-hanikan-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"19ca8785b3517edda29248027a2193bbded53bec41f73a12489231852a5f9cb7","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Complete regulated beach inventory §3.5 summer guard container, screens,
      // portable toilets, one dock, no shower. Current winter named separate heated changing areas only. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/73337 digest cce438635a00e500b84cc635154d083941bb354f7d9d84b56e45528150a77727. Narrow exact current winter changing-only
      // service, not beach, park, private booked sauna or independent business.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Hanikan_uimaranta_saavutettava_0.pdf","sectionId":"fi-hanikan-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"19ca8785b3517edda29248027a2193bbded53bec41f73a12489231852a5f9cb7","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-kallvikin-talviuintipaikka-espoo","name":"Kallvikin talviuintipaikka","code":"049","address":"Makasiinitie 25, 02780 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/44510","environment":"outdoor",entries:[
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Current separate municipal small beach inventory same site
      // https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/pienet-uimarannat/kallvikin-uimaranta confirms changing, no sauna/shower; named current
      // winter heated men/women and natural sea dock; no claim former association remains. Native current operator https://www.espoo.fi/fi/toimipisteet/44510 digest
      // 1e92f05e043ec0f7e86d3c3f994c9068a46bfc674bd45e11c912f1b8592c5833.
      {"url":"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","sectionId":"fi-kallvikin-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Current separate municipal small beach inventory same site
      // https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/pienet-uimarannat/kallvikin-uimaranta confirms changing, no sauna/shower; named current
      // winter heated men/women and natural sea dock; no claim former association remains. Native current operator https://www.espoo.fi/fi/toimipisteet/44510 digest
      // 1e92f05e043ec0f7e86d3c3f994c9068a46bfc674bd45e11c912f1b8592c5833. Narrow exact current winter changing-only service, not beach, park, private booked sauna or
      // independent business.
      {"url":"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","sectionId":"fi-kallvikin-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-klobbenin-talviuintipaikka-espoo","name":"Klobbenin talviuintipaikka (Soukka)","code":"049","address":"Soukanlahdentie 15, 02360 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/44521","environment":"outdoor",entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Klobbenin_uimaranta_saavutettava.pdf","sectionId":"fi-klobbenin-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"d4d1687892f0e3abeb266996cb721ae9437dec76a4ccc822eba6010f385776fd","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Exact regulated beach inventory §3.5 lifeguard hut, changing screens,
      // lifeguard tower and dock. Current winter site heated changing+natural sea dock, no sauna/shower. No current outdoor gym date claim. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/44521 digest e8854bff8040cef3316733506ba2110fa9735d6b332418e1448fe53bd0c59a6c.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Klobbenin_uimaranta_saavutettava.pdf","sectionId":"fi-klobbenin-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"d4d1687892f0e3abeb266996cb721ae9437dec76a4ccc822eba6010f385776fd","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Exact regulated beach inventory §3.5 lifeguard hut, changing screens,
      // lifeguard tower and dock. Current winter site heated changing+natural sea dock, no sauna/shower. No current outdoor gym date claim. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/44521 digest e8854bff8040cef3316733506ba2110fa9735d6b332418e1448fe53bd0c59a6c.
      // https://www.espoo.fi/en/sports-and-nature/outdoor-exercise-facilities/uimapaikat/beaches/klobben-beach-soukka SHA
      // 8e49ce7c1eb5b7ad7d2854d001e643403abf9709784af61255678fed6f733cf7 Narrow exact current winter changing-only service, not beach, park, private booked sauna or
      // independent business.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Klobbenin_uimaranta_saavutettava.pdf","sectionId":"fi-klobbenin-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"d4d1687892f0e3abeb266996cb721ae9437dec76a4ccc822eba6010f385776fd","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä. Uimarannan erillisiä kioski- ja terassipalveluja ei arvioida talviuintipaikan palveluna."}},
    ]},
  {"section":"fi-tyrskyvuoren-talviuintipaikka-espoo","name":"Tyrskyvuoren talviuintipaikka (Laurinlahti)","code":"049","address":"Espoonlahdenranta 17, 02320 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/69116","environment":"outdoor",entries:[
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Current exact adjacent municipal beach inventory
      // https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/pienet-uimarannat/tyrskyvuoren-uimaranta-laurinlahti and separate municipal outdoor
      // exercise unit https://www.espoo.fi/fi/toimipisteet/laurinlahden-uimaranta-tyrskyn-ulkokuntoiluvalineet digest
      // 629473aed5e1f3e4bd106aefa0bc717d8b25b2776b204f23de1749be59384fde. Preserve outdoor sports. Current named changing only, no sauna/shower. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/69116 digest cb249444f3cb2d6eb347929682d70f9f223d79969a182b8acb4521fa5ff4bd65.
      {"url":"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","sectionId":"fi-tyrskyvuoren-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Current exact adjacent municipal beach inventory
      // https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/pienet-uimarannat/tyrskyvuoren-uimaranta-laurinlahti and separate municipal outdoor
      // exercise unit https://www.espoo.fi/fi/toimipisteet/laurinlahden-uimaranta-tyrskyn-ulkokuntoiluvalineet digest
      // 629473aed5e1f3e4bd106aefa0bc717d8b25b2776b204f23de1749be59384fde. Preserve outdoor sports. Current named changing only, no sauna/shower. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/69116 digest cb249444f3cb2d6eb347929682d70f9f223d79969a182b8acb4521fa5ff4bd65. Narrow exact current winter changing-only
      // service, not beach, park, private booked sauna or independent business.
      {"url":"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","sectionId":"fi-tyrskyvuoren-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-westendin-talviuintipaikka-espoo","name":"Westendin talviuintipaikka","code":"049","address":"Westendintie 4, 02160 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/67840","environment":"outdoor",entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Westendin_uimaranta_saavutettava.pdf","sectionId":"fi-westendin-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"ec2cbce8c71affaac902a08d8ff3f61606854bb992a8215aa7e1b314c80cdac7","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Exact regulated beach inventory §3.5 guard building, changing cabins,
      // portable toilet, summer shower, outdoor exercise. Current winter changing only and natural sea dock, no sauna/shower/toilet. Preserve outdoor activity. Native
      // current operator https://www.espoo.fi/fi/toimipisteet/67840 digest 2b6072088a09f56e9a0c1e3e09540dfa2f8928ad922ec10374a3d0fa6e47c92d.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Westendin_uimaranta_saavutettava.pdf","sectionId":"fi-westendin-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"ec2cbce8c71affaac902a08d8ff3f61606854bb992a8215aa7e1b314c80cdac7","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Exact regulated beach inventory §3.5 guard building, changing cabins,
      // portable toilet, summer shower, outdoor exercise. Current winter changing only and natural sea dock, no sauna/shower/toilet. Preserve outdoor activity. Native
      // current operator https://www.espoo.fi/fi/toimipisteet/67840 digest 2b6072088a09f56e9a0c1e3e09540dfa2f8928ad922ec10374a3d0fa6e47c92d. Narrow exact current winter
      // changing-only service, not beach, park, private booked sauna or independent business.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Westendin_uimaranta_saavutettava.pdf","sectionId":"fi-westendin-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"ec2cbce8c71affaac902a08d8ff3f61606854bb992a8215aa7e1b314c80cdac7","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-laajalahden-talviuintipaikka-espoo","name":"Laajalahden talviuintipaikka","code":"049","address":"Ruukinrannantie 29, 02600 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/39627","environment":"outdoor",entries:[
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Current exact small one heated changing cabin and natural sea dock, no
      // sauna/shower; same separate marina profile Ruukinrannantie29 https://www.espoo.fi/fi/toimipisteet/laajalahden-venesatama digest
      // 4179daa9efa868ad6a66768fe69271ee964961e9df1817dd4752fe2b389188ac, no nearby/private scope; explicit current winter through April30. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/39627 digest 7bc9ef2e0e905aa971dcd22a8c6035020fad5810ed3dbdc61e275605c20d7e73.
      {"url":"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","sectionId":"fi-laajalahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","scoped107Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Current exact small one heated changing cabin and natural sea dock, no
      // sauna/shower; same separate marina profile Ruukinrannantie29 https://www.espoo.fi/fi/toimipisteet/laajalahden-venesatama digest
      // 4179daa9efa868ad6a66768fe69271ee964961e9df1817dd4752fe2b389188ac, no nearby/private scope; explicit current winter through April30. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/39627 digest 7bc9ef2e0e905aa971dcd22a8c6035020fad5810ed3dbdc61e275605c20d7e73. Narrow exact current winter changing-only
      // service, not beach, park, private booked sauna or independent business.
      {"url":"https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf","sectionId":"fi-laajalahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6","scoped116Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä. Venesataman muut palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-laaksolahden-talviuintipaikka-espoo","name":"Laaksolahden talviuintipaikka","code":"049","address":"Lähdepurontie 1, 02720 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/44509","environment":"outdoor",entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Laaksolahden_uimaranta_saavutettava.pdf","sectionId":"fi-laaksolahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"dd351f985e25c06ec4a3bc19186eee21176db94deea5cbf43cd3e64fc869d340","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Exact regulated beach inventory §3.5 explicitly two winter swimmer changing
      // containers and separate sports-centre service building. Current association-operated named changing access only, not nearby sports centre or separately rented
      // sauna. Native current operator https://www.espoo.fi/fi/toimipisteet/44509 digest a6915fe171e5877ccb6b8c3a2cd8ace53c3e60268bcd304ca75afe8fbc27f281.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Laaksolahden_uimaranta_saavutettava.pdf","sectionId":"fi-laaksolahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"dd351f985e25c06ec4a3bc19186eee21176db94deea5cbf43cd3e64fc869d340","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Nimenomaan tämän talviuintipaikan kaupungin tai seuran tavallinen talviuintipalvelu: lämmitetty pukeutumistila ja luonnonvesi; ei yleisessä palvelussa sisäkuntosalia. Läheiset erilliset liikuntapalvelut tai ulkokuntoilu eivät sisälly arvioon.","hotTub":"Tämän saman talviuintipaikan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; avanto on luonnonvettä. Ei arvioitu muita toimijoita tai lähikohteita."}},
      // Independent Helsinki city 2023 winter swimming survey p14, current native PDF SHA256 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6 at
      // https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf explicitly total eleven municipal sites, one sauna otherwise heated
      // changing cabins/containers, no water in containers, all docks; distinct separately operated saunas. Current Espoo December 2026 article at
      // https://www.espoo.fi/fi/uutiset/2026/12/talviuintikaudella-lampimia-pukukoppeja-paasee-kayttamaan-talviuintirannekkeella digest
      // 68f079cec94df4add8ceb4fdc1e1b3d6ce642ef3c696c98be29869818c21fada explicitly eight municipal changing-only slots and three club changing spaces, separate city
      // gym directory https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/kuntosalit digest 974cdac79e351b38d7ca07d0060b4639262192a3817f03fe84b4c4e2afdf9a99.
      // Each current named winter unit confirms scope, no old tariff/clock/season transfer. Exact regulated beach inventory §3.5 explicitly two winter swimmer changing
      // containers and separate sports-centre service building. Current association-operated named changing access only, not nearby sports centre or separately rented
      // sauna. Native current operator https://www.espoo.fi/fi/toimipisteet/44509 digest a6915fe171e5877ccb6b8c3a2cd8ace53c3e60268bcd304ca75afe8fbc27f281.
      // https://www.espoo.fi/fi/toimipisteet/laaksolahden-urheilupuiston-tekojaa-ja-rullakiekkokaukalo SHA
      // ddd80cc9d7fb210a1787e3e05fcad63567d6e70d95df2683eb8d8db9062b8742;
      // https://www.espoo.fi/fi/liikunta-ja-luonto/ulkoliikuntapaikat/uimapaikat/talviuintipaikat/laaksolahden-talviuintipaikka SHA
      // f4bc29011019d2923e0e9b696e8fc4f5f134712a1902628ea91287191a3a7f2f Narrow exact current winter changing-only service, not beach, park, private booked sauna or
      // independent business.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Laaksolahden_uimaranta_saavutettava.pdf","sectionId":"fi-laaksolahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"dd351f985e25c06ec4a3bc19186eee21176db94deea5cbf43cd3e64fc869d340","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä. Urheilupuiston jalkapallohallin kahvila ja erillinen Löylykontti eivät kuulu talviuintipaikan pukukoppiin."}},
    ]},
  {"section":"fi-munkkiniemen-talviuintipaikka-helsinki","name":"Munkkiniemen talviuintipaikka","code":"091","address":"Munkkiniemenranta 44, 00330 Helsinki","website":"https://www.munkkiniemenavantouimarit.com/hae-j%C3%A4seneksi","environment":"outdoor",entries:[
      // Exact currently linked statutory public beach facility inventory §4.1 and same current municipal winter swimming place; independent native June 8 2026 councillor initiative
      // https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 explicitly no capital-region public beach fixed tower (not adopted technical finding).
      // Previously native current exact complete §4.1 statutory public beach, new current native city same exact Munkkiniemenranta 44 and public site inventory SHA776443f3358f4056e2a7f2401e7cffe26d79351e118ce14d376ece2b0c3268f2, checked 2027-01-01T23:36:57.758Z. Current club and same beach identity independently verified.
      {"url":"https://www.hel.fi/static/ymk/uimavedet/uimavesiprofiili-munkkiniemi.pdf","sectionId":"fi-munkkiniemen-talviuintipaikka-helsinki","checkedAt":"2027-01-01T16:09:42.000Z","digest":"7932f76e46896f89bdf85b71149b71c3185cc169b08d478d06088908bcc8ba0a","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Munkkiniemen Avantouimareiden talviuintipaikan ja saman kaupungin uimarannan rakenteissa ei ole kiinteää uimahyppytornia. Kyse on tämän paikan tavallisesta luonnonveden uintipalvelusta; tietoon ei sisälly hyppylupaa tai turvallisuusarviota."}},
      // Complete current city regulated beach inventory §4.1 explicitly changing/wc/showers in service building, outside exercise area, screens, showers, kiosk and
      // beach dock. Current exact winter service map unit41264 and current association stable https://www.munkkiniemenavantouimarit.com/meist%C3%A4 digest
      // c01760cb71d27293561c66b2becc9034b6dda6ecc1b421028db75cbeb6b440b8 names warm men/women separately, no sauna. No access/season/tariff extrapolation. Native
      // current operator https://www.munkkiniemenavantouimarit.com/meist%C3%A4 digest c01760cb71d27293561c66b2becc9034b6dda6ecc1b421028db75cbeb6b440b8.
      {"url":"https://www.hel.fi/static/ymk/uimavedet/uimavesiprofiili-munkkiniemi.pdf","sectionId":"fi-munkkiniemen-talviuintipaikka-helsinki","checkedAt":"2027-01-01T16:09:42.000Z","digest":"7932f76e46896f89bdf85b71149b71c3185cc169b08d478d06088908bcc8ba0a","scoped107Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Seuran talviuintipalveluun ei kuulu sisäkuntosalia; pukuhuoneet ja rannan erikseen kuvattu ulkokuntoilu eivät ole sisäkuntosali.","hotTub":"Seuran talviuintipalvelun puku- ja pesutiloissa ei ole erillistä lämmintä poreallasta; uinti tapahtuu meressä."}},
      // Same exact club current warm changing men/women and no sauna; previous full regulated physical inventory above. Independent firsthand actual visitor 5.2.2025 https://www.sll.fi/helsinki/tapahtuma/helsynkellujien-talviuintiretki-munkkiniemen-rantaan/ SHA f26ca262cff3e813e4ab954d2146d6b468fd7e478e32e397326edcb723134576 confirms warm changing/showers-only and separate café meeting before walking to the winter site.
      // Current Café Torpanranta at Munkkiniemenranta2 https://www.torpanranta.fi/contact SHA 914125355e14380a31d85300b834b62aef1c2b85f32dd321f20b5b965804319a vs winter site44; current municipal beach seasonal separate ice-cream kiosk https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/uimarannat/helsingin-uimarannat/munkkiniemen-uimaranta SHA 776443f3358f4056e2a7f2401e7cffe26d79351e118ce14d376ece2b0c3268f2. Preserve summer public kiosk and adjacent recreation.
      {"url":"https://www.munkkiniemenavantouimarit.com/meist%C3%A4","sectionId":"fi-munkkiniemen-talviuintipaikka-helsinki","checkedAt":"2027-01-01T22:00:49.907Z","digest":"c01760cb71d27293561c66b2becc9034b6dda6ecc1b421028db75cbeb6b440b8","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Munkkiniemen Avantouimareiden tavallisessa talviuintipaikan lämpimässä puku- ja pesutilapalvelussa ei ole omaa varsinaista kahvilaa. Uimarannan kesäkauden jäätelökioski ja erillinen Café Torpanranta (Munkkiniemenranta 2) sekä muut rantapalvelut ovat eri palveluja."}},
    ]},
  {"section":"fi-oittaan-saunat","name":"Oittaan saunat","code":"049","address":"Kunnarlantie 33–39, 02740 Espoo","website":"https://www.oittaanetti.fi/","environment":"indoor",entries:[
      // Complete current City Oittaa recreation site and distinct outdoor gym, separate existing sauna/cafe and current Nov2026 planning
      // https://www.espoo.fi/fi/uutiset/2026/11/oittaan-kehittaminen-etenee-tavoitteena-entista-houkuttelevampi-virkistyksen-ulkoliikunnan-ja digest
      // c28edec74007dde4c73fd7e04811ba038aa1c8b0f803832b0e884d4b10fa8ecf. Current named owner ordinary public offer explicit men/women separate sauna, lockers, 50m
      // natural lake, no private/groups. Preserve cafe/other outdoor activities; no hot tub inference. Native current operator https://www.oittaanetti.fi/ digest
      // 9fc0e60ec06c19cee86143a753d88fc8f7d53c13541c9099a98dcf13f0a7d53c.
      {"url":"https://www.espoo.fi/fi/hankkeet/oittaan-virkistysalue","sectionId":"fi-oittaan-saunat","checkedAt":"2027-01-01T16:09:42.000Z","digest":"121f0f56e7082c99c56341ec814b1a8963e1b8e8b444027f3b4d2d2ba3ad8b4d","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Tämän ulkoilukeskuksen tavalliseen saunapalveluun ei kuulu sisäkuntosalia; Oittaan erillinen ulkokuntosali ja ulkoilupalvelut ovat eri palveluita."}},
    ]},
  {"section":"fi-kivenlahden-talviuintipaikka-espoo","name":"Kivenlahden talviuintipaikka","code":"049","address":"Merivalkama 11, 02320 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/44545","environment":"outdoor",entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Kivenlahden_uimaranta_saavutettava.pdf","sectionId":"fi-kivenlahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"2697f188effc95441aefa22bd572ece21be2c84f6be613522b3ac8c46b25b39f","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // Exact regulated beach inventory §3.5 lifeguard building, changing/wc/showers, dedicated winter changing container, outdoors exercise. Current municipal winter
      // unit warm changing / natural sea dock; separately reserved private Löylykontti sauna exact other section fi-loylykontti-espoo already independently verified no
      // indoor gym, not municipal pass. Preserve outside exercise and separate facilities. Native current operator https://www.espoo.fi/fi/toimipisteet/44545 digest
      // 499cd8f3a9cfd5da3257829ca9d301f30b01e9ebb05316f9f56e2d138940bd66.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Kivenlahden_uimaranta_saavutettava.pdf","sectionId":"fi-kivenlahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"2697f188effc95441aefa22bd572ece21be2c84f6be613522b3ac8c46b25b39f","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false},"amenityNotes":{"gym":"Tämän kaupungin talviuintipaikan tavallisessa pukeutumis- ja uintipalvelussa ei ole sisäkuntosalia. Ulkokuntoilu ja rannalla olevan erillisen Löylykontin varaus eivät ole sisäkuntosalipalvelua."}},
      // Exact regulated beach inventory §3.5 lifeguard building, changing/wc/showers, dedicated winter changing container, outdoors exercise. Current municipal winter
      // unit warm changing / natural sea dock; separately reserved private Löylykontti sauna exact other section fi-loylykontti-espoo already independently verified no
      // indoor gym, not municipal pass. Preserve outside exercise and separate facilities. Native current operator https://www.espoo.fi/fi/toimipisteet/44545 digest
      // 499cd8f3a9cfd5da3257829ca9d301f30b01e9ebb05316f9f56e2d138940bd66. Narrow exact current winter changing-only service, not beach, park, private booked sauna or
      // independent business.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-08/Uimavesiprofiili_Kivenlahden_uimaranta_saavutettava.pdf","sectionId":"fi-kivenlahden-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"2697f188effc95441aefa22bd572ece21be2c84f6be613522b3ac8c46b25b39f","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä. Rannalla oleva erillinen Löylykontti ja muut toimijat eivät kuulu kaupungin pukutilapalveluun."}},
    ]},
  {"section":"fi-matinkylan-talviuintipaikka-espoo","name":"Matinkylän talviuintipaikka","code":"049","address":"Koukkuniementie 1, 02230 Espoo","website":"https://www.espoo.fi/fi/toimipisteet/44523","environment":"outdoor",entries:[
      // Exact previously native municipal 2025 regulated complete individual beach infrastructure §3.5 (same digest above) and current named winter unit.
      // Independent new native 8 June 2026 councillor initiative at https://www.espoo.fi/fi/kaupunki-ja-paatoksenteko/paatoksenteko/valtuusto/valtuustoaloite-uimaranta-nuuksion-pitkajarvelle
      // SHA256 17c31064ec847b1fb27f86347282a74b5c76cb0c10566a2b4ba00b139196e1d1 observed 2027-01-01T23:30:02.423Z explicitly no fixed diving tower at any capital-region public beach; not technical adopted finding.
      // Current city outdoor sports manager corroborates safety oversight of exact city beach network, SHA256 942e602d926c224f04fa162128b7434518459a36a5103755d4b23157932c3e9f. No jumping rule, seasonal availability or nearby/private scope extrapolation.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Matinkyl%C3%A4n_uimaranta_saavutettava.pdf","sectionId":"fi-matinkylan-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"9072828a27512e8f85934bbb67b1a0db3bdd86804ead062df47e7ab578d8c4fd","scoped123Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Tämän nimenomaisen kaupungin tai seuran talviuintipaikan uimapaikalla ei ole kiinteää uimahyppytornia; käytössä on luonnonveden uimalaituri. Rannan hyppäämissäännöt ja mahdollisten muiden välineiden käyttö tarkistetaan paikan päällä."}},
      // Exact regulated beach inventory §3.5 guard cabin partly winter swimmers, wc, changing showers, lifeguard towers. Current municipal winter unit warm changing /
      // natural sea dock; separately reserved private Löylykontti sauna exact other section fi-loylykontti-matinkyla-espoo already independently verified no indoor gym,
      // not municipal pass. Preserve separate providers. City winter current recreation pass distinctions in 2026 Dec article. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/44523 digest 2123c90334bf9598333f1826c5b089cd7942dadb4f663cc71e73dee3b56e9072.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Matinkyl%C3%A4n_uimaranta_saavutettava.pdf","sectionId":"fi-matinkylan-talviuintipaikka-espoo","checkedAt":"2027-01-01T16:09:42.000Z","digest":"9072828a27512e8f85934bbb67b1a0db3bdd86804ead062df47e7ab578d8c4fd","scoped107Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"gym":false},"amenityNotes":{"gym":"Tämän kaupungin talviuintipaikan tavallisessa pukeutumis- ja uintipalvelussa ei ole sisäkuntosalia. Rannalla oleva erillinen Löylykontti varataan omalta toimijalta."}},
      // Exact regulated beach inventory §3.5 guard cabin partly winter swimmers, wc, changing showers, lifeguard towers. Current municipal winter unit warm changing /
      // natural sea dock; separately reserved private Löylykontti sauna exact other section fi-loylykontti-matinkyla-espoo already independently verified no indoor gym,
      // not municipal pass. Preserve separate providers. City winter current recreation pass distinctions in 2026 Dec article. Native current operator
      // https://www.espoo.fi/fi/toimipisteet/44523 digest 2123c90334bf9598333f1826c5b089cd7942dadb4f663cc71e73dee3b56e9072. https://cafemerenneito.fi/ SHA
      // 524a4a77276173f05cef413f8dbd7b5f6721583f641d34f299ea5f2db954de42 Narrow exact current winter changing-only service, not beach, park, private booked sauna or
      // independent business.
      {"url":"https://admin.espoo.fi/sites/default/files/2025-09/Uimavesiprofiili_Matinkyl%C3%A4n_uimaranta_saavutettava.pdf","sectionId":"fi-matinkylan-talviuintipaikka-espoo","checkedAt":"2027-01-01T19:09:00.000Z","digest":"9072828a27512e8f85934bbb67b1a0db3bdd86804ead062df47e7ab578d8c4fd","scoped116Amenity":true,"negativeProofThrough":"2027-05-31","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän nimenomaisen kaupungin tai seuran tavallisen talviuintipaikan lämmitetyissä pukutiloissa ja laituripalvelussa ei ole omaa kahvilapalvelua. Muut rannalla tai lähialueella toimivat yritykset sekä kesäuimarannan palvelut ovat erillisiä. Vieressä sijaitseva erillinen Café Merenneito ja yksityinen Löylykontti eivät kuulu kaupungin pukutilapalveluun."}},
    ]},
  {"section":"fi-kiulu-rantasauna-vihti","name":"Kiulu-rantasauna","code":"927","address":"Rantatie 14, Otalampi","website":"https://www.otalampi.fi/kiulu-rantasauna/","environment":"indoor",entries:[
      // Completed supplier exact 2021 public hand-built log sauna, current operator access rules cover all named sauna, changing, terrace, store, shed and WC; wash
      // water mixed in basin, no separate showers. Independent exact municipal tourism https://www.visitvihti.fi/vinkit/aktiviteetit/kiulurantasauna/ digest
      // 245b08996abc22e834f51ac5b8cd0ba8161a6e1669b697def38b8617b86124d4 same building public shared and separately private booking. No other beach facility transfer.
      // Native current operator https://www.otalampi.fi/kiulu-rantasauna/ digest d130d5defe44496d40e0530788e1281561d4fdfc2b857159644aa2ecead62d3c.
      {"url":"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/","sectionId":"fi-kiulu-rantasauna-vihti","checkedAt":"2027-01-01T16:12:16.000Z","digest":"2405ee66d967d3f5859eaa782a59d0116573998a8b78d145fa221f56b4e8d2cf","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kiulun saman tavallisen rantasaunapalvelun rakennuksessa ei ole sisäkuntosalia; muut Otalammen liikuntapaikat eivät kuulu tähän arvioon.","hotTub":"Kiulun tavallisessa puulämmitteisessä rantasaunassa ei ole erillistä lämmintä poreallasta. Perinteisessä peseytymisessä käytetään pesuvatia, uinti on luonnonvedessä."}},
      // Completed supplier exact 2021 public hand-built log sauna, current operator access rules cover all named sauna, changing, terrace, store, shed and WC; wash
      // water mixed in basin, no separate showers. Independent exact municipal tourism https://www.visitvihti.fi/vinkit/aktiviteetit/kiulurantasauna/ digest
      // 245b08996abc22e834f51ac5b8cd0ba8161a6e1669b697def38b8617b86124d4 same building public shared and separately private booking. No other beach facility transfer.
      // Native current operator https://www.otalampi.fi/kiulu-rantasauna/ digest d130d5defe44496d40e0530788e1281561d4fdfc2b857159644aa2ecead62d3c. Current direct
      // booking rules confirm same self-service existing rooms. Owner-attributed booking listing complete booked sauna, multipurpose cabin and WC/terrace/self-catering
      // kitchen with BYO food and drinks; independent local Leader project firsthand exact structure and completed supplier corroboration. Do not transfer other beach
      // service or capacity. https://www.otalampi.fi/kiulu-rantasauna/ SHA d130d5defe44496d40e0530788e1281561d4fdfc2b857159644aa2ecead62d3c;
      // https://saunatila.fi/tila/99527 SHA 1c492b1b7ef3feb1ab6e41b634bdec4d99f938f3aa7647086cd326d97b1dd1c6;
      // https://ykkosakseli.fi/kesasomettajien-blogi-postauksia-2021 SHA f502cc263af6154fb72a51092a8880b1cc404d784ad117113408a3b2f862ecc2
      {"url":"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/","sectionId":"fi-kiulu-rantasauna-vihti","checkedAt":"2027-01-01T20:01:00.000Z","digest":"2405ee66d967d3f5859eaa782a59d0116573998a8b78d145fa221f56b4e8d2cf","scoped119Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Kiulu-rantasaunan tämän saman varattavan saunarakennuksen tavalliseen saunakäyntiin ei kuulu omaa kahvilapalvelua. Tuvan omatoimiset keittiövälineet sekä omat eväät ovat eri asia kuin kahvila; muut rannan palvelut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-kiulu-rantasauna-vihti","name":"Kiulu-rantasauna","code":"927","address":"Rantatie 14, Otalampi","website":"https://www.otalampi.fi/kiulu-rantasauna/","environment":"indoor","reservationOnly":true,entries:[
      // Completed supplier exact 2021 public hand-built log sauna, current operator access rules cover all named sauna, changing, terrace, store, shed and WC; wash
      // water mixed in basin, no separate showers. Independent exact municipal tourism https://www.visitvihti.fi/vinkit/aktiviteetit/kiulurantasauna/ digest
      // 245b08996abc22e834f51ac5b8cd0ba8161a6e1669b697def38b8617b86124d4 same building public shared and separately private booking. No other beach facility transfer.
      // Native current operator https://www.otalampi.fi/kiulu-rantasauna/ digest d130d5defe44496d40e0530788e1281561d4fdfc2b857159644aa2ecead62d3c.
      {"url":"https://ikikiuas.fi/portfolio/kiulu-otalammen-rantasauna/","sectionId":"fi-kiulu-rantasauna-vihti","checkedAt":"2027-01-01T16:12:16.000Z","digest":"2405ee66d967d3f5859eaa782a59d0116573998a8b78d145fa221f56b4e8d2cf","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kiulun saman tavallisen rantasaunapalvelun rakennuksessa ei ole sisäkuntosalia; muut Otalammen liikuntapaikat eivät kuulu tähän arvioon.","hotTub":"Kiulun tavallisessa puulämmitteisessä rantasaunassa ei ole erillistä lämmintä poreallasta. Perinteisessä peseytymisessä käytetään pesuvatia, uinti on luonnonvedessä."}},
    ]},
  {"section":"fi-luoto-kuopio","name":"Luoto Kuopio","code":"297","address":"Makasiininkatu 5, 70100 Kuopio","website":"https://www.luotokuopio.fi/fi/tilat-ja-palvelut","environment":"indoor",entries:[
      // Completed exact architect 2023 full separate Luoto805m2 building and Lumo271m2. Sauna central counter/changing/lounge/fireplace, 2 saunas, cooling terrace and
      // natural lake; restaurant has separately named yoga room and multipurpose room. Current operator exact two saunas + natural Kallavesi infinity area. Preserve
      // yoga/group and separate Lumo; no public ordinary gym inference beyond exact sauna scope. Native current operator https://www.luotokuopio.fi/fi/tilat-ja-palvelut
      // digest e36e0d6e7a99ee68d4133d260ddc950ecf3a1496c634bb7aa8d79e77ad7c41a8.
      {"url":"https://studiopuisto.fi/work/sauna-restaurant-luoto-2/","sectionId":"fi-luoto-kuopio","checkedAt":"2027-01-01T16:12:16.000Z","digest":"73c0646eb1109fbebb00b7f8956fc7678b437bd819e06f59ed904afcede6d7a3","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Luodon tavalliseen saunapalveluun ei kuulu itsenäistä sisäkuntosalia; ravintolan jooga- ja monitoimitilat sekä erillinen Lumo-aktiviteettikeskus eivät tarkoita saunalippuun kuuluvaa kuntosalia.","hotTub":"Luodon tässä saunapalvelussa ei ole erillistä lämmintä poreallasta; niin kutsuttu infinity-allas on luonnollinen Kallavesi."}},
    ]},
  {"section":"fi-sataman-viilu-sauna-jyvaskyla","name":"Sataman Viilu - Sauna","code":"179","address":"Satamakatu 10, 40100 Jyväskylä","website":"https://satamanviilu.fi/saunaan/","environment":"indoor",entries:[
      // Completed 2022 contractor exact whole restaurant, conference/banquet and three saunas; architect https://www.koan.fi/sauna-restaurant digest
      // a422730035751385469cbf0ccde111d4938df403f8ef6d5963a065c21382d384 confirms complete room program, current same named owner exact sauna offering. Existing jacuzzi
      // positive preserved. Native current operator https://satamanviilu.fi/saunaan/ digest a935c7a8906091f8c480183ce8a754af05954b9682897926d3d10cbc630d35e3.
      {"url":"https://www.alonenoy.fi/referenssit/sataman-viilu","sectionId":"fi-sataman-viilu-sauna-jyvaskyla","checkedAt":"2027-01-01T16:12:16.000Z","digest":"3e907f578867b3d7746634ac0eb4e3edc6f9caa305d2168fa038d531d7bb262e","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Sataman Viilun tavalliseen saunapalveluun ei kuulu sisäkuntosalia; kolme saunaa ja porealtaat, ravintola sekä kokous- ja juhlatilat ovat omaa palvelualuettaan."}},
      // The exact current owner names two distinct warm porealtaat plus
      // the separate lake-water pool. https://satamanviilu.fi/uiminen/
      // digest a60e1a91ce968fb1c928e9eb99494680f010f0c584412b12a2b9e84bdf0be612
      // confirms warm tubs have a frost limit, not a measured temperature,
      // and the lake-water basin's winter lift is out of use. No dimensions
      // or year-round operation promise. Independent owner-group article
      // https://yhteishyva.fi/elama/mietitko-kivaa-kesakohdetta-kokeile-jyvaskylaa/6m06Tu9KqMyae1Xgt0sIjb/a
      // digest 8542198c31f92124cb8b86ed6b7b34c8db4751ef633bcfff9a6eae137a85d1e1 names both tubs.
      {url:"https://satamanviilu.fi/saunaan/",sectionId:"fi-sataman-viilu-sauna-jyvaskyla",
        checkedAt:"2027-01-01T16:14:00.000Z",digest:"a935c7a8906091f8c480183ce8a754af05954b9682897926d3d10cbc630d35e3",
        viiluPoolInventory:true,inventory:[],pools:[
          {name:"Järvivesiallas (Jyväsjärven vesi)",kind:"leisure",add:true},
          {name:"Porealtaat",kind:"leisure",quantity:2,add:true}
        ]},
    ]},
  {"section":"fi-saunaravintola-kuuma-tampere","name":"Saunaravintola Kuuma","code":"837","address":"Laukontori 21, 33100 Tampere","website":"https://www.saunaravintolakuuma.fi/saunat/","environment":"indoor",entries:[
      // Completed 2018 designer/manufacturer exact public sauna+restaurant building purpose, 517.5m2 and 2-floor terraces, two named sauna rooms. Current operator full
      // public sauna area natural Pyhäjärvi dip and two saunas, same room uses. No broader marina or event scope. Native current operator
      // https://www.saunaravintolakuuma.fi/saunat/ digest 53d2c6f2dcbb3ca607744aaf294934c88d74b03055ce89cb4c13d897849b428a.
      {"url":"https://www.honkatalot.fi/referenssit/projektirakentaminen/saunaravintola-kuuma/","sectionId":"fi-saunaravintola-kuuma-tampere","checkedAt":"2027-01-01T16:12:16.000Z","digest":"c9c9b8136f10bf7ce219d3e14487396da43c418f5307fb8c853d91fd15919b9e","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tämän saunaravintolan tavalliseen saunapalveluun ei kuulu sisäkuntosalia; ravintola ja terassit ovat erillisiä tiloja.","hotTub":"Tämän saunaravintolan tavallisessa saunapalvelussa ei ole erillistä lämmintä poreallasta; pulahdusalueella uidaan Pyhäjärven luonnonvedessä."}},
    ]},
  {"section":"fi-lauteet-hameenlinna","name":"Lauteet Hämeenlinna","code":"109","address":"Loimalahdentie 80, 13500 Hämeenlinna","website":"https://lauteethameenlinna.fi/en/","environment":"indoor","reservationOnly":true,entries:[
      // Exact official City selection decision complete physical proposal high log löyly room, lower changing/utility, sheltered cooling and glazed terrace. Current
      // City complete recreation site
      // https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/luonto-ja-ulkoilu/liikuttavat-luontokohteet/tervaniemen-ja-soininsaaren-ulkoilualue/ digest
      // 9ff64d7c2c365878bcb8b355af16bb20705f766b62a4680cb46673ea20c57eac confirms completed public sauna and separate outdoor area. Current owner confirms completed
      // same high-log orsisauna and visitor rules https://lauteethameenlinna.fi/ohjeet-saunomaan-tulijalle/ digest
      // 217f9f55340806849b4be4c446b2e5c78db53079277d03fe5d9b476332e9dd38. No access booking inference. Native current operator https://lauteethameenlinna.fi/en/ digest
      // 73e0cef9b775688f7a1369348e1ece84e3985f6c76b0f3ddb478b912397987b8.
      {"url":"https://www.epressi.com/tiedotteet/kaupungit-ja-kunnat/tervaniemen-saunan-toimijaksi-on-valittu-lauteet-hameenlinna-oy.html","sectionId":"fi-lauteet-hameenlinna","checkedAt":"2027-01-01T16:16:56.000Z","digest":"65b75cb247b78f611687cb955ec7b418989e01ec479886ec033a64f8cf855de6","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tämän Tervaniemen yleisen saunarakennuksen tavalliseen saunapalveluun ei kuulu sisäkuntosalia. Tervaniemen muut ulkoilupalvelut ovat erillisiä.","hotTub":"Tämän Tervaniemen yleisen saunan tavallisessa palvelussa ei ole erillistä lämmintä poreallasta; vilvoittelu tapahtuu terassilla ja uinti järvessä."}},
    ]},
  {"section":"fi-lempee-sauna-lempaala","name":"Lempee Sauna","code":"418","address":"Vanha Rantatie 107, 37500 Lempäälä","website":"https://lempeesauna.fi/sauna/","environment":"mixed",entries:[
      // Exact municipality permit §155 attachment Studio Puisto floor plan explicitly 2 named sauna rooms, kitchen/reception, café, covered terrace, puku/wash, WC,
      // utility, warm and cold basins, dock. Current municipal tourism completed exact site
      // https://www.visitlempaala.fi/content/fi/1/26228/Lempee%20Sauna%20%26%20Stay.html digest 34ed1839a3a9a643ddf21dd8181b752028ade999661cfc8dbe65b9ded14ba7d8 and
      // actual operator opened Aug2026 and same current exact functions. Preserve known warm/cold baths, cabins and nearby outdoor scope. Native current operator
      // https://lempeesauna.fi/sauna/ digest 87f31a3b280a76de353257bfb9ebb7b6f227d381f9ffa671fc6feeb463e970e0.
      {"url":"https://lempaala10.oncloudos.com/kokous/2025489-13-66198.PDF","sectionId":"fi-lempee-sauna-lempaala","checkedAt":"2027-01-01T16:16:56.000Z","digest":"e402c331d19e09832e48b7ab23d71724dee892659529007f5f1f6e4c9bb0f206","scoped107Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Tämän yleisen Lempee-saunan rakennuksessa ei ole tavalliseen saunakäyntiin kuuluvaa sisäkuntosalia. Alueen luontomajoitus, ulkoilu ja muut palvelut ovat erillisiä."}},
    ]},

  {"section":"fi-jyvaskylan-saunakyla","name":"Jämsän Saunakylä","code":"182","address":"Saunakylä, Jämsä","website":"https://saunakyla.fi/fi/talvisaunat-2026-2027/","environment":"indoor","reservationOnly":true,entries:[
      // Current operator whole site services: separate change/wash, warm-water wash, lake, fires/grills and cafe; no additional constructed bathing or gym scope.
      // Current winter offer 3–5 traditional smoke saunas depending on attendance, last announced Mar27 https://saunakyla.fi/fi/talvisaunat-2026-2027/ digest
      // 6fe75bad19fe31b50fe3f3aed74ec4a947b2a224d1744b1fa7a76dbfce9ef0a2; current official regional confirmation https://visitjyvaskyla.fi/kohteet/saunakyla/. Preserve
      // conditional programme, no walking/swimming availability guarantee.
      {"url":"https://saunakyla.fi/fi/kaytannon-tietoa/","sectionId":"fi-jyvaskylan-saunakyla","checkedAt":"2027-01-01T16:43:00.000Z","digest":"fdee15825e22b7f8cdd28b6cd0fed4da3ffdc304b22727ffd643b3fb181e2e4e","scoped108Amenity":true,"negativeProofThrough":"2027-03-27","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Saunakylän nykyiseen yleiseen talvisavusaunavuoroon ei kuulu sisäkuntosalia. Alue on ulkoilmamuseo, jossa saunotaan ja liikutaan ulkona.","hotTub":"Saunakylän yleiseen talvisavusaunavuoroon ei kuulu erillistä lämmintä poreallasta. Peseytymiseen on lämmin pesuvesi ja uimiseen Päijänne."}},
    ]},
  {"section":"fi-sannan-sauna-helsinki","name":"Sannan sauna","code":"091","address":"Harbonkatu 12, Helsinki","website":"https://kaupunginosat.fi/vuosaari/sannan-sauna/","environment":"indoor",entries:[
      // Association exact 2026–27 winter cabin only, no showers/sauna due winter water scope. Same city-owned small historic building documented winter conversion in
      // Helsinki 2023 survey p36 https://www.hel.fi/static/liv/2023/Helsingin%20talviuintiselvitys_KUVA_2023_taitto.pdf SHA256
      // 2f8c394393685811395b218bde20b6519b95854c48b5eeb3992fc821e42c11b6; current summer separate https://kaupunginosat.fi/vuosaari/sannan-sauna/. Preserve summer sauna
      // and other providers.
      {"url":"https://kaupunginosat.fi/vuosaari/talviuinti/","sectionId":"fi-sannan-sauna-helsinki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"97df2e97d89495a737a661aebd055eb15e32c6c1e9fc1ac6222a10e77a36978d","scoped108Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Sannan saunan nykyisen talviuintikauden lämmitetyssä pukutilassa ei ole sisäkuntosalia. Kesäsaunan ja muiden alueen toimijoiden palvelut ovat erillisiä.","hotTub":"Sannan saunan nykyisessä talviuintipalvelussa on lämmitetty pukutila ja meriuinti, ei erillistä lämmintä poreallasta. Kesäsaunan toiminta on erillinen."}},
      // Exact current municipal leased 46m² sauna/change unit, WC, woodshed, area and dock; city current winter sauna unavailable, owner winter-only exact same day
      // native; independent current direct winter report and 2025 nature association firsthand own snacks/thermos.
      // https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/ulkoilualueet/kallahden-ulkoilualue SHA
      // 742120aa0f177ba37746923c7b8adbca0f3b7e208183dc08a5b494a50bf66056; https://kaupunginosat.fi/vuosaari/talviuinti/ SHA
      // 97df2e97d89495a737a661aebd055eb15e32c6c1e9fc1ac6222a10e77a36978d; https://vuosaarilehti.fi/2026/02/04/talviuintia-vuosaaressa/ SHA
      // dacf7d5e664d689f327c5aa98e447aceae23157b34ccfd60836f511056da1509;
      // https://www.sll.fi/helsinki/tapahtuma/helsyn-kellujien-avantouinti-sannan-saunalla-vuosaaressa/ SHA
      // 53f64fc6ba48ec246c2cb20a60c61b29cf6b14b64a17eeedb6d397c97e55f7d4
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2025-014548","sectionId":"fi-sannan-sauna-helsinki","checkedAt":"2027-01-01T18:50:00.000Z","digest":"10f3ce882ef22572a340456821e16d82df54523c329bb337010619c119253612","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Sannan saunan nykyisen talviuintipaikan lämmitetyissä pukutiloissa ei ole kahvilapalvelua. Talviuimarit voivat tuoda omat eväät ja juomat. Kesäsauna, yleinen uimaranta ja muiden toimijoiden palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-neva-lylyn-sauna-karvia","name":"Neva-Lylyn sauna","code":"230","address":"Alkkiantie 1454, 39990 Karvia","website":"https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf","environment":"mixed",entries:[
      // Municipal completed Sep2023–Dec2024 project added sauna, hut, WC and fires. Exact 2025 municipal booklet p8 explicitly entire built site sauna, well, two huts,
      // fires, dry WC https://karvia.fi/wp-content/uploads/2025/06/Matkailukansio.pdf; current site tourism https://willikarvia.fi/kohde/neva-lyly/ digest
      // 29413b86a1ad380aa6363200e81962bbb0ed3a7b8fab4eee78e009a184e7a0c1. Independent Leader completed site 2024. No opening or safety guarantee.
      {"url":"https://karvia.fi/wp-content/uploads/2024/09/Neva-Lylyn-hankeselvitys.pdf","sectionId":"fi-neva-lylyn-sauna-karvia","checkedAt":"2027-01-01T16:43:00.000Z","digest":"821fa8b0c18b4f4a27d212a78f0471de1673910b74bc7156ffeb197285ff5ee1","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Neva-Lylyn yleisen eräsaunan yhteydessä ei ole sisäkuntosalia. Alueen kodat ja ulkoilureitti ovat käytettävissä omien ehtojensa mukaan.","hotTub":"Neva-Lylyn yleisen eräsaunan ja luonnonjärven alueella ei ole erillistä lämmintä poreallasta. Porakaivo ja kodat ovat muuta alueen varustusta."}},
      // Exact completed municipal project whole new sauna/hut/WC/fires; current direct tourism same site. Official municipal 2025 booklet p8 entire facility and free
      // self-service (oversized native PDF not retained); previous same-day exact 108 reviewed construction. https://willikarvia.fi/kohde/neva-lyly/ SHA
      // 29413b86a1ad380aa6363200e81962bbb0ed3a7b8fab4eee78e009a184e7a0c1
      {"url":"https://karvia.fi/wp-content/uploads/2024/09/Neva-Lylyn-hankeselvitys.pdf","sectionId":"fi-neva-lylyn-sauna-karvia","checkedAt":"2027-01-01T18:50:00.000Z","digest":"821fa8b0c18b4f4a27d212a78f0471de1673910b74bc7156ffeb197285ff5ee1","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Neva-Lylyn vapaasti käytettävän omatoimisen eräsaunan ja sen omien retkeilyrakenteiden yhteydessä ei ole kahvilaa. Alueella on porakaivo, kodat, nuotiopaikka ja kuivakäymälä; muut retkeilykohteet ovat erillisiä."}},
    ]},
  {"section":"fi-lapinlahden-sauna-helsinki","name":"Lapinlahden Sauna","code":"091","address":"Lapinlahdenpolku 8, 00180 Helsinki","website":"https://lapinlahdenlahde.fi/en/the-lahde-sauna/","environment":"indoor",entries:[
      // City engineering condition report pp42–43 confirms separate original sauna/maintenance structure, named wash/löyly and shower annex. Current exact operator
      // https://lapinlahdenlahde.fi/en/the-lahde-sauna/ digest 7853089c448fe6024b601d059f6fedc745e546c25f62dd32814d631adfad1e5d 10-person sauna changing wash and nearby
      // beach, city TPR https://tpr.hel.fi/TPRalusta/notification/info/3348/ same site. No hospital/café provider transfer or current hours claim.
      {"url":"https://www.hel.fi/static/liitteet/kaupunkiymparisto/kerrokantasi/lapinlahti/lapinlahti-tilannekatsaus.pdf","sectionId":"fi-lapinlahden-sauna-helsinki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"05a3a4d02407edca209fc397578cefda5ff30d9d18076e9fc4d5a10ddab2a2cf","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lapinlahden Lähteen yleisen historiallisessa saunarakennuksessa ei ole tavalliseen saunavierailuun kuuluvaa sisäkuntosalia. Sairaalan alueen muut toimijat eivät kuulu tähän arvioon.","hotTub":"Lapinlahden Lähteen yleisessä saunarakennuksessa on löylyhuone, puku- ja pesutilat; ei erillistä lämmintä poreallasta. Uimaranta on erillinen."}},
      // Exact current host public organised recurring physical activity programme, starts and finishes at named standalone sauna; route outside.
      // Independent exact next date https://lapinlahdenlahde.fi/tapahtumat/run-to-sauna-2027-02-03/ SHA d6e82afed716aec3ba8ea3cc2be01390fff18713ed2c1f437d8ae82a4ba3ea37.
      // Current official May programme https://lapinlahdenlahde.fi/tapahtumat/page/2/ SHA fbda0dfd811cba3657d93cc9c54b9f6ac0cba898627ea93612dd054da4c21f45, finite review May12 (not all availability).
      // MIITTI is an actual host programme https://lapinlahdenlahde.fi/projekti/miitti/ SHA c83734c51e510b3f4edc645414a30c35e13e078f13a346394c817829275443cf; independent formal association https://mieliyhdistykset.fi/lapinlahti/tietoa-meista/ SHA2451d951b490e69cefecef3d3c5a112314e4ec70eeb4d93fc43e9c9d4f594ae0. No ordinary public admission hours or swimming lesson inferred.
      {"url":"https://lapinlahdenlahde.fi/tapahtumat/run-to-sauna-2027-01-20/","sectionId":"fi-lapinlahden-sauna-helsinki","checkedAt":"2027-01-01T23:03:24.279Z","digest":"180695f98d9904934c83c7c689f5454580af953b66ac083889f079261dec9fb5","scoped125Positive":true,"positiveProofThrough":"2027-05-12","amenities":{"classes":true},"amenityNotes":{"classes":"Lapinlahden Lähteen MIITTI-toiminnan säännöllinen Run to Sauna -liikuntaryhmä kokoontuu saunalla, juoksee tai kävelee saunan ulkopuolella 6–6,5 km ja palaa saunalle uimaan ja saunomaan. Kevään 2027 julkaistut vuorot mm. 20.1. ja 3.2. klo 18–20; kalenterissa myös myöhempiä vuoroja toukokuulle. Pelkkään lenkkiin voi tulla ilman ilmoittautumista, sauna on lukossa lenkin ajan ja rajallinen saunapaikka varataan Meetupissa. Ei vesijumppaa, ei tavallisen saunalipun sisältyvää ryhmäliikuntaa."}},
    ]},
  {"section":"fi-hannukuru-sauna-enontekio","name":"Hannukuru Sauna","code":"047","address":"Hannukuru, Pallas-Yllästunturin kansallispuisto, Enontekiö","website":"https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","environment":"indoor",entries:[
      // Current state exact shared off-grid sauna Varustus no electricity/running water, wood heat/wash pot and basins, separate huts about 150m. Independent firsthand
      // exact timber sauna layout changing/stove/löyly at https://www.patikka.net/Tupaluettelot/hetta_pallas/tuvat/Hannukuru-014D.htm and official current trail
      // inventory. No swimming/availability assurance.
      {"url":"https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","sectionId":"fi-hannukuru-sauna-enontekio","checkedAt":"2027-01-01T16:43:00.000Z","digest":"07a82d7eef829913d05376f902a7d2f17dd658df223b24b9100048bb59b8fc6f","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Hannukurun yhteisessä eräsaunassa ei ole sisäkuntosalia. Autio- ja varaustuvat ovat erillisiä rakennuksia.","hotTub":"Hannukurun sähköttömässä eräsaunassa ei ole erillistä lämmintä poreallasta. Pesua varten vettä lämmitetään padassa ja käytetään pesuvateja."}},
      // Exact current Metsähallitus complete isolated off-grid sauna physical scope and independent firsthand layout previously reviewed today:
      // https://www.patikka.net/Tupaluettelot/hetta_pallas/tuvat/Hannukuru-014D.htm. No staffed service or assurance of availability; separate huts.
      {"url":"https://www.eraluvat.fi/kohteet/hannukurun-saunamaksu-1219/tuotteet/sauna-61","sectionId":"fi-hannukuru-sauna-enontekio","checkedAt":"2027-01-01T18:35:00.000Z","digest":"07a82d7eef829913d05376f902a7d2f17dd658df223b24b9100048bb59b8fc6f","scoped114Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Hannukurun yhteisessä omatoimisessa eräsaunassa ei ole kahvilapalvelua. Saunassa ei ole sähköä eikä juoksevaa vettä ja saunojat lämmittävät veden itse. Erilliset retkeilytuvat eivät kuulu tähän arvioon."}},
    ]},
  {"section":"fi-valvatin-sauna-perho","name":"Valvatin sauna","code":"584","address":"Valvatti, Hirvaan kierros (Peuranpolku), Perho","website":"https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","environment":"mixed",entries:[
      // Current state exact off-grid sauna Varustus explicitly no electricity/running water, well, wash basins; independent Finnish Heritage Agency field inventory
      // exact same pihapiiri one sauna/woodshed separate hut and well https://www.kyppi.fi/palveluikkuna/mjreki/read/asp/r_kohde_det.aspx?KOHDE_ID=1000040192; current
      // exact operator confirms the facility after repairs. No swimming or access availability promise.
      {"url":"https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","sectionId":"fi-valvatin-sauna-perho","checkedAt":"2027-01-01T16:43:00.000Z","digest":"24c44bfa48718a4b25518160ded812ed20a23ed679325ba8cdf7d646ef3d61ba","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Valvatin yhteisessä eräsaunassa ei ole sisäkuntosalia. Tupa ja muut pihapiirin rakennukset ovat erillisiä.","hotTub":"Valvatin sähköttömässä eräsaunassa ei ole erillistä lämmintä poreallasta. Pesuvettä otetaan kaivosta ja lämmitetään saunassa."}},
      // Exact current owner complete self-service off-grid sauna scope and independent Finnish Heritage Agency property layout reviewed today
      // https://www.kyppi.fi/palveluikkuna/mjreki/read/asp/r_kohde_det.aspx?KOHDE_ID=1000040192. Separate hut, woodshed and well no transfer.
      {"url":"https://www.eraluvat.fi/kohteet/valvatin-saunamaksu-1284/tuotteet/sauna-61","sectionId":"fi-valvatin-sauna-perho","checkedAt":"2027-01-01T18:35:00.000Z","digest":"24c44bfa48718a4b25518160ded812ed20a23ed679325ba8cdf7d646ef3d61ba","scoped114Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Valvatin omatoimisessa sähköttömässä eräsaunassa ei ole kahvilapalvelua. Saunojat ottavat pesuveden kaivosta ja lämmittävät sen itse; erillinen tupa ei kuulu tähän arvioon."}},
    ]},
  {"section":"fi-palaisten-sauna-marttila","name":"Palaisten sauna","code":"480","address":"Palaistentie 436, 21490 Marttila","website":"https://marttila.fi/kulttuuri-ja-vapaa-aika/palaisten-uimapaikka/","environment":"mixed",entries:[
      // Municipal complete new building rooms: shared sauna, men/women changing wash WC; separate old building meeting/WC/kitchen conversion. Current municipality exact
      // https://marttila.fi/palaisten-uimapaikka/ digest 92c5e9c20984140ccee5b1527c3215aa43a1474f032187bc462895208202a909 confirms same operating building and old
      // kitchen not yet bookable. 2025 audit report released 2026 https://marttila.fi/wp-content/uploads/2026/05/Liite-3.-Arviointikertomus-2025-Marttila.pdf confirms
      // furnishings, outdoor work and old building refurbishment. Preserve kiosk and access.
      {"url":"https://marttila.fi/investointihanke-kaynnissa-palaisten-sauna-esteettomaksi/","sectionId":"fi-palaisten-sauna-marttila","checkedAt":"2027-01-01T16:43:00.000Z","digest":"4833fc0f00ea0d74c9bca49144d6352bf1648321922d9b79e203a49b858ab590","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Palaisten uuden yleisen saunarakennuksen sauna-, puku-, pesu- ja WC-tiloihin ei kuulu sisäkuntosalia. Vanhan osan erilliset tilat eivät kuulu tähän arvioon.","hotTub":"Palaisten uuden yleisen saunan yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnon uimapaikassa."}},
    ]},
  {"section":"fi-apian-sauna-valkeakoski","name":"Apian sauna","code":"908","address":"Saunapolku 7 / Urheilukatu 20, Valkeakoski","website":"https://apianavantouimarit.fi/","environment":"indoor",entries:[
      // Seasonally operating kiosk/café of the same sauna building: native Dec3 2026 firsthand visit and exact address.
      // Native official regulated profile p7 already verified in cohort108 d5bd57e925e7b39ce7a46cc6abdcafaf527ede83068403f656c2a317176a61aa.
      // Current city Dec1 updated public beach profile explicitly summer kiosk and building inventory; native city route earlier unavailable, not retried.
      {"url":"https://www.hagerlund.net/fi/valkeakosken-uimarannat/apian-uimaranta","sectionId":"fi-apian-sauna-valkeakoski","checkedAt":"2027-01-01T23:20:43.427Z","digest":"be4e89eb766ce22525a5cd773597cc942ab6909f0055946a924ca03ee27be92c","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"cafe":true},"amenityNotes":{"cafe":"Apian samassa rantasaunarakennuksessa on kesäkaudella toimiva kioski-kahvila. Kaupungin uimavesiprofiili vahvistaa rakennuksen kioskitilan; joulukuussa 2026 julkaistu kohdekäyntikuvaus vahvistaa kesäkioskin. Talvikauden yhdistyksen sauna- ja avantokäynnillä kioskin aukioloa ei ole vahvistettu eikä kesän 2027 tarkkoja aikoja ole vielä ilmoitettu."}},
      // Official regulated exact beach profile p7 complete building office, sauna, showers, changing, WC, kiosk, info; lake docks with separate outdoor sports and
      // adjacent summer lagoon. Current city Dec1 2026 https://www.valkeakoski.fi/kulttuuri-ja-liikunta/ulkoilu-ja-veneily/uimarannat/ same comprehensive building,
      // current operator https://apianavantouimarit.fi/ digest 46056d75c41b7a08ba0cbf357911d2a180fa8e700283ace6230b186be2bb4c32 Sept27 season same lake access. No
      // summer tower or lagoon transfer.
      {"url":"https://www.tampere.fi/sites/default/files/2023-05/apia_uimavesiprofiili2021.pdf","sectionId":"fi-apian-sauna-valkeakoski","checkedAt":"2027-01-01T16:43:00.000Z","digest":"d5bd57e925e7b39ce7a46cc6abdcafaf527ede83068403f656c2a317176a61aa","scoped108Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Apian yleisen talviuintisaunan saunarakennuksessa ei ole sisäkuntosalia. Rannan ulkoliikunta- ja seikkailupuistopalvelut ovat erillisiä.","hotTub":"Apian yleisen talviuintisaunan saunarakennuksessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä."}},
    ]},
  {"section":"fi-reipin-sauna-pirkkala","name":"Reipin sauna","code":"604","address":"Reipintie 43, 33980 Pirkkala","website":"https://www.pirkkala.fi/toimipisteet/reipin-sauna/","environment":"indoor",entries:[
      // Current municipality whole existing sauna building and lakeside site https://www.pirkkala.fi/kulttuuri/reipinmuseo/reipin-alue/reipin-sauna-ja-uimaranta/ digest
      // 12149dbc7249d956698872922739183f8e8b7659ab41556f78b36bd2719ef80e, PTV exact same; independent Oct15 2026
      // https://pirkkalainen.fi/2026/10/15/reipin-uutta-saunaa-ei-aleta-rakentaa-viela-tana-vuonna/ confirms new project not yet started. Finite review, no new project
      // schedule or closure implication.
      {"url":"https://www.pirkkala.fi/toimipisteet/reipin-sauna/","sectionId":"fi-reipin-sauna-pirkkala","checkedAt":"2027-01-01T16:43:00.000Z","digest":"c421cf427221c033c81b45113bad51f9b92ab2cc1084bc5bc07420adf216643c","scoped108Amenity":true,"negativeProofThrough":"2027-03-31","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Reipin nykyisen yleisen saunarakennuksen kahdessa sauna- ja pukuhuonekokonaisuudessa ja yhteisessä takkahuoneessa ei ole sisäkuntosalia. Ulkoalueiden palvelut ovat erillisiä.","hotTub":"Reipin nykyisen yleisen saunarakennuksen kahdessa saunassa, pukutiloissa ja takkahuoneessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä."}},
    ]},
  {"section":"fi-pereensaaren-sauna-pirkkala","name":"Pereensaaren sauna","code":"604","address":"Pereensaarentie 43, 33950 Pirkkala","website":"https://pereensaarensauna.fi/","environment":"mixed",entries:[
      // Current public operator one big sauna/lake dock/seasonal cold Avantopool. Current municipality regional visitor profile
      // https://visitpirkkala.fi/kohde/pereensaaren-sauna/ digest d2cb912ed53a4ff3af833e41445332cb10932fa46f7f77a895f2c2298a3ef0b0 same
      // changing/showers/lounge/café/terrace, city completed June26 2023, independent builder site June10 2023 and firsthand July10 2023
      // https://pirkkalainen.fi/2023/07/10/pirkkalainen-testasi-pereensaaren-saunan-loylyt-on-tama-mahtavaa/ corroborate same public structure. Preserve cold seasonal
      // dip and separate private villa, sports.
      {"url":"https://pereensaarensauna.fi/sauna/","sectionId":"fi-pereensaaren-sauna-pirkkala","checkedAt":"2027-01-01T16:43:00.000Z","digest":"bfd01a9fef2e695baa9add6026213b0238608dac42be5cfc93ea0d7fdcaa40d3","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Pereensaaren yleisen saunan nykyisessä sauna-, puku-, pesu-, lounge- ja kahvilakokonaisuudessa ei ole sisäkuntosalia. Läheiset urheilualueet ja yksityissaunat ovat erillisiä.","hotTub":"Pereensaaren yleisessä saunassa ei ole erillistä lämmintä poreallasta. Terassin kesäkauden Avantopool on kylmäallas, järviuinti ja yksityissaunat ovat erillistä käyttöä."}},
      // Current exact operator own visitor dock https://pereensaarensauna.fi/sauna/ native SHA 6e4d058fbe056cc43f3cdfa8ce3976a408fd939df8bc08df9c3dc6c751175059 at 2027-01-02T02:44:31.241Z. On-page own winter dock complete image 2026/01 IMG_0071-1-1024x683.jpg visually observed, stairs/low railings and sole dock end no fixed tower; current operator exact FAQ forbids dock jumping. Independent current city 2023 completed adjacent public swimming-only dock (not private sauna transfer), no jumping rule and separate owner winter scope https://www.pirkkala.fi/liikunta/ulkoliikunta/uinti/ native SHA c5b8599b0c001150bcc57e9234f9a2c693e38b4f5efb9610022a0e08d4868865 at 02:44:35.532Z; city separately linked completed public dock photo visually observed, no tower. Preserve own dock vs separate public/other site distinction.
      {"url":"https://pereensaarensauna.fi/info/","sectionId":"fi-pereensaaren-sauna-pirkkala","checkedAt":"2027-01-02T02:44:32.768Z","digest":"579e7ebdaabe4db3346d763c43d5fb41ae015027e0d8e5ae616971e4cff0eaed","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Pereensaaren yleisen saunan omalla uimiseen tarkoitetulla laiturilla on portaat veteen, ei kiinteää uimahyppytornia. Saunan nykyiset käyntiohjeet kieltävät laiturilta hyppimisen; tieto ei koske muita Pirkkalan rantoja tai yksityissaunoja eikä vahvista uinnin olosuhteita."}},
    ]},
  {"section":"fi-aurlahden-sauna-lohja","name":"Aurlahden sauna","code":"444","address":"Liessaarenkatu 1, 08100 Lohja","website":"https://aurlahdensauna.fi/","environment":"mixed","reservationOnly":true,entries:[
      // LLK adopted May20 2026 exact complete three containers, two sauna and changing building, separate WC; city June17 decision not moving as interim. Current exact
      // owner FAQ same physical sauna and site as former Saunaranta Lohja, only name changed, old tickets accepted https://aurlahdensauna.fi/ digest
      // 7be484ab1b58b25d2b7f719ea309bba7a1a2738b0715bec8359573e8b8ce06fe current Liessaarenkatu1, two changing/showers and one WC. No adjacent facility or pricing
      // change.
      {"url":"https://www.lohjanliikuntakeskus.fi/wp-content/uploads/sites/4/2026/05/lohjan-liikuntakeskus-oyn-hallitus-20.5.2026-poytakirja-netti.pdf","sectionId":"fi-aurlahden-sauna-lohja","checkedAt":"2027-01-01T16:43:00.000Z","digest":"7487ff5dff28c2ad7407fb3d189e8560db03df70d00a700e70f2da6d27c0ad62","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Aurlahden nykyiseen yleiseen Saunaranta Lohjan nimenvaihdoksen jälkeiseen konttisaunapalveluun ei kuulu sisäkuntosalia. Läheiset urheilualueet eivät kuulu saunapalveluun.","hotTub":"Aurlahden nykyisen yleisen konttisaunan sauna-, puku- ja pesutiloissa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä."}},
      // Same exact current owner two saunas/changing and shower rooms/WC only, previous completed independent physical full LLK adopted May20 2026 PDF SHA above.
      // Distinct municipal harbor café/restaurant and seasonal vending directory https://www.lohja.fi/asuminen-ja-ymparisto/kadut-ja-liikenne/aurlahden-satama-ja-tori/aurlahden-satama/ SHA e2da0e7ce187c177ea5094b2cf47c41a81f2733707214725a786a96e3875062a.
      // Separate single harbour container past café/pop-up lease https://www.sttinfo.fi/tiedote/72058610/aurlahden-kontin-kilpailutus-on-kaynnissa?lang=fi&publisherId=69821039 SHA 4ac86beaf52b5eea8d00f98c58870d156ae27b5463fd6f73ec50c4af07077d8c. No assertion current separate operator/opening or whole beach.
      {"url":"https://aurlahdensauna.fi/","sectionId":"fi-aurlahden-sauna-lohja","checkedAt":"2027-01-01T21:50:00.376Z","digest":"7be484ab1b58b25d2b7f719ea309bba7a1a2738b0715bec8359573e8b8ce06fe","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Aurlahden nykyiseen kahden konttisaunan yleiseen saunapalveluun ei kuulu omaa varsinaista kahvilaa. Ranta- ja satama-alueen kahvila, rantabaari sekä muut myyntipaikat ovat erillisiä palveluja; tarkista niiden saatavuus erikseen."}},
    ]},
  {"section":"fi-uusi-sauna-helsinki","name":"Uusi Sauna","code":"091","address":"Välimerenkatu 10, Helsinki","website":"https://uusisauna.fi/","environment":"indoor",entries:[
      // Original completed 2016–18 independent designer whole public sauna/restaurant design, current exact operator https://uusisauna.fi/ digest
      // 01251161aacbb1c5873d68ee39ad4829f37fbd94f212b2263975a810ca98cafb one restaurant/kitchen/2 terraces, named public and mixed saunas changing; city current TPR
      // https://tpr.hel.fi/TPRalusta/notification/info/3531/ corroborates. Historical cold plunge in Saunachannel not current operation; preserve private Terhen events.
      {"url":"https://harni-takahashi.com/uusi-sauna/","sectionId":"fi-uusi-sauna-helsinki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"977e73e7267af2763b1e6cef1d0f81f82c84711ec0dbc89e0b12efba6c78a11f","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Uuden Saunan nykyisen yleisen korttelisaunan ja ravintolan tiloissa ei ole tavalliseen saunavierailuun kuuluvaa sisäkuntosalia. Erikseen järjestettävät ryhmäpalvelut ovat erillisiä.","hotTub":"Uuden Saunan nykyiseen yleiseen sauna- ja ravintolakokonaisuuteen ei kuulu erillistä lämmintä poreallasta. Kylmäaltistus on esiintynyt aiemmassa vierailukuvauksessa, mutta sen nykyistä käyttöä ei ole vahvistettu."}},
      // Independent published 2025 firsthand visit exact Uusi Sauna compact cold plunge at shared washroom and complete sauna side/restaurant/cooling structure. Existing verified current exact owner and city TPR same built public footprint plus independently completed architect layout below; no scope transfer or claim current plunge operation.
      {"url":"https://finlandnaturally.com/sauna/uusi-sauna-a-modern-neighborhood-sauna-in-helsinkis-jatkasaari/","sectionId":"fi-uusi-sauna-helsinki","checkedAt":"2027-01-02T01:38:20.974Z","digest":"444a0469399f820aa6763c4c278f15272300e1ba99b8a394624b33963ef0c346","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Uuden Saunan Jätkäsaaren yleisessä kaupunkisaunassa ei ole kiinteää uimahyppytornia. Vuoden 2025 omakohtaisessa käyntikuvauksessa mainitaan yhteisen pesuhuoneen pieni kylmäallas; sen käyttökunnosta, mitoista tai lämpötilasta ei tehdä päätelmiä. Tieto ei koske muita kaupungin uimapaikkoja."}},
    ]},
  {"section":"fi-saunalaituri-hoyry-uusikaupunki","name":"Saunalaituri Höyry","code":"895","address":"Pilssitie 23, 23500 Uusikaupunki","website":"https://saunalaiturihoyry.fi/hinnasto/","environment":"mixed","reservationOnly":true,entries:[
      // Current complete owner sauna, warm changing, WC, rinse shower, seasonal one-person cold-water pool. Current municipal operator interview
      // https://visituusikaupunki.fi/fi/harrastukset-ja-liikunta/saunalaituri-hoyry digest e9238f3cf291eb9887ebb740a9d58f49cc5d03060e6761f1f03922fac9c498c2 confirms
      // building, separate Hellin and motorhome area; owner-built story corroborates. No bath temp or access claim.
      {"url":"https://saunalaiturihoyry.fi/","sectionId":"fi-saunalaituri-hoyry-uusikaupunki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"8bcde04de53e4dd0f03536902a10b06076f0342359370ea1c20c0d4eab7a6efd","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Saunalaituri Höyryn yleisen saunan, lämmitettyjen pukutilojen ja WC:n palveluun ei kuulu sisäkuntosalia. Erikseen varattava Hellin ja matkaparkki ovat erillisiä.","hotTub":"Saunalaituri Höyryn yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta. Kesäkauden yhden hengen kylmävesiallas on viilentymistä varten."}},
      // Same exact current full self-service venue, independent municipal operator interview above.
      // https://saunalaiturihoyry.fi/hinnasto/ current SHA d95d15f2a3b167fb9f408e4782692c5b183004f9dbb74ae1bfd2698fb6d832e0 expressly Helli separate private sauna add-on BYO with self-catering kitchenette.
      // Native actual explicitly event-only 28.2.2026 Helli transforms to popup café https://saunalaiturihoyry.fi/sauna-snow-talvipaiva-hoyrylla-la-28-2-2026/ SHA f107496676abb0fd7e74652e35d6fb8e5e244ddb428a9ab605c598faee27c976. Preserve this history, no 2027 event or lounge inclusion, not a physical café closure claim.
      {"url":"https://saunalaiturihoyry.fi/","sectionId":"fi-saunalaituri-hoyry-uusikaupunki","checkedAt":"2027-01-01T21:52:52.692Z","digest":"8bcde04de53e4dd0f03536902a10b06076f0342359370ea1c20c0d4eab7a6efd","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Saunalaituri Höyryn tavallisessa omatoimisessa yleisessä saunapalvelussa ei ole varsinaista kahvilaa. Höyryn Hellin on erikseen varattava omien eväiden oleskelutila yksityisvuoron yhteydessä. Hellin muutettiin tapahtuman ajaksi pop-up-kahvilaksi 28.2.2026; tämä ei ole jatkuva kahvilapalvelu."}},
    ]},
  {"section":"fi-koivurannan-saunalautta-oulu","name":"Koivurannan saunalautta","code":"564","address":"Kasarmintie 31, 90230 Oulu","website":"https://koivurannansaunalautta.fi/","environment":"indoor",entries:[
      // Independent firsthand 2022 physical floating boat complete sauna+restaurant structures and terrace; current owner exact public
      // https://koivurannansaunalautta.fi/palvelut/yleinen-sauna/ digest d75cb56a08b2b1a880776a21307ab849db5f7f54b15e450f4c1993436805b34f sauna, lounge/restaurant,
      // river, current Visit Oulu named same. Preserve known warm tub, no private cruise scope.
      {"url":"https://www.rantapallo.fi/suomen-matkailu/koe-kesan-parhaat-loylyt-keskella-jokea-oulun-tunnelmallinen-saunalautta-on-todellinen-suomi-kesan-elamys/","sectionId":"fi-koivurannan-saunalautta-oulu","checkedAt":"2027-01-01T16:43:00.000Z","digest":"4a4818ee8d7f355145ea2707443243f63fee6306f6be22df5075f7881c7cd857","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Koivurannan saunalautan yleisen sauna- ja kahvilarakennuksen, oleskelutilan ja terassin kokonaisuudessa ei ole sisäkuntosalia. Oulujoen uinti ja SUP-lautailu ovat muuta toimintaa."}},
    ]},
  {"section":"fi-suolijarven-sauna-tampere","name":"Suolijärven sauna","code":"837","address":"Suolijärvenkatu 5, Tampere","website":"https://juttusauna.fi/suolijarven-sauna/","environment":"indoor",entries:[
      // Municipal exact adopted third mobile sauna permit and original two mobile permits; current direct owner dated Nov27 2026
      // https://juttusauna.fi/suolijarven-sauna/ digest 17edcda6006d86c22b9c00d15fdef1b304188a5b6a13f3b8d0d5057e07254764 confirms three, separate common ulkoilumaja
      // changing/shower/WC about100m and optional club cabin; regulated profile https://www.tampere.fi/sites/default/files/2022-06/suolijarvi_uimavesiprofiili_2018.pdf
      // confirms distinct outdoor fitness. No adjacent service transfer.
      {"url":"https://tampere.cloudnc.fi/fi-FI/Viranhaltijat/Kiinteistoumljohtaja/Liikuteltavan_saunan_sijoittaminen_Suoli%28409696%29","sectionId":"fi-suolijarven-sauna-tampere","checkedAt":"2027-01-01T16:43:00.000Z","digest":"6016d5ed400c437cac2ce1c00fc7da1730164ff0a4458586bc22094679911fae","scoped108Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Suolijärven yleisten kolmen liikuteltavan saunan palveluun ei kuulu sisäkuntosalia. Erillinen ulkoilumaja tarjoaa puku- ja pesutilat; rannan ulkokuntoilu on erillistä.","hotTub":"Suolijärven yleisten liikuteltavien saunojen palvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu järvessä, pesu ulkoilumajassa."}},
    ]},
  {"section":"fi-pihlajasaaren-aalto-sauna-helsinki","name":"Aalto-sauna (Pihlajasaari)","code":"091","address":"Itäinen Pihlajasaari, Helsinki","website":"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari","environment":"indoor","reservationOnly":true,entries:[
      // Aalto University architecture programme actual completed June2012 single structure with inner sauna capsule, outer timber skin and sea view entry stair; current
      // Helsinki whole island named exact six-person electric Aalto separate from Rantasauna, standing annual summer booking (2027 dates not published)
      // https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari digest
      // 756b37fd125a360f27bebf7613f14ba23c3487cffc61f281a51035c38f346c9e; independent current island infrastructure UUVI https://uuvi.fi/fi/kohde/pihlajasaari/ digest
      // a34cbc5a67fff8c72c404aa77b09bbef81e6b30256ca896c404bab5958cb9fb9. No current availability or swimming from sauna claim.
      {"url":"https://woodprogram.fi/portfolios/koe-sauna-2/","sectionId":"fi-pihlajasaaren-aalto-sauna-helsinki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"72357d7d6088d131b70e6cd5f79d6bdf7f473ad60ee8ad27419139a10a7c97e2","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Pihlajasaaren nykyinen kesäkaudella varattava Aalto-sauna on yksittäinen pieni saunarakennus, eikä siihen kuulu sisäkuntosalia. Saaren muut ulkoilupalvelut ovat erillisiä.","hotTub":"Pihlajasaaren Aalto-saunan nykyisessä pienessä saunarakennuksessa ei ole erillistä lämmintä poreallasta. Saari tarjoaa erilliset uimarannat."}},
      // Designer explicitly intended the sloped entry stair for resting and viewing the sea, not an indoor spa lounge.
      {"url":"https://woodprogram.fi/portfolios/koe-sauna-2/","sectionId":"fi-pihlajasaaren-aalto-sauna-helsinki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"72357d7d6088d131b70e6cd5f79d6bdf7f473ad60ee8ad27419139a10a7c97e2","positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Aalto-saunan arkkitehtien tarkoituksella lepoon ja merinäköalan katseluun suunnittelema ulkoporras tarjoaa ulkona lyhyen levähdyspaikan. Ei erillistä sisärentoutumistilaa; kesäkauden varaukset ja saatavuus varmistettava."}},
      // Exact built original academic design complete stand-alone sauna; current city six-seat exact East island electric sauna and separate seasonal restaurant/kiosks,
      // independent ferry operator current distinct building. No annual calendar guarantee.
      // https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari SHA
      // 756b37fd125a360f27bebf7613f14ba23c3487cffc61f281a51035c38f346c9e; https://www.jt-line.fi/pihlajasaari/ SHA
      // 7d138b4077ca8b4875f7f0511df67df85d8ea29dc8e7279856d4a3cc07d51b53
      {"url":"https://woodprogram.fi/portfolios/koe-sauna-2/","sectionId":"fi-pihlajasaaren-aalto-sauna-helsinki","checkedAt":"2027-01-01T18:50:00.000Z","digest":"72357d7d6088d131b70e6cd5f79d6bdf7f473ad60ee8ad27419139a10a7c97e2","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Itäisen Pihlajasaaren pienessä erikseen varattavassa Aalto-saunassa ei ole kahvilapalvelua. Saaren ravintola, kioski ja muut palvelut ovat erillisiä; niiden kausittaista aukioloa ei tällä tiedolla vahvisteta."}},
    ]},
  {"section":"fi-kauhtuan-sauna-hameenkyro","name":"Kauhtuan sauna","code":"108","address":"Kauhtuantie 6, 39200 Kyröskoski","website":"https://hameenkyrontalviuimarit.fi/","environment":"indoor",entries:[
      // Finnish Sauna Society firsthand 2024 exact two fixed saunas post2023 major wood sauna remodel. Owner history/current https://hameenkyrontalviuimarit.fi/ digest
      // d99c2e659f30deb70287cfb4a6ebf9f52cf12a6c2f060cb0fac58d1f2ba80c39 exact leased sauna compound one wood+one smoke, wash, renovated log building
      // changing/fireplace; current holiday/normal https://www.hameenkyrontalviuimarit.fi/varaukset digest
      // 006886a2e78955b6482113f0fd719a8dd15af67914d29a65c73d579594009297 same public offer, grill hut. No separate site or opening claim.
      {"url":"https://sauna.fi/sauna-suomen-kartalla-kauhtuan-sauna-sauna-lehti/","sectionId":"fi-kauhtuan-sauna-hameenkyro","checkedAt":"2027-01-01T16:43:00.000Z","digest":"6ce296cb0919ded11dd2f887e274b5f2f2e5311c730d7e909d8bacb0ed62b278","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kauhtuan nykyisen yleisen puu- ja savusaunan, puku- ja pesutilojen sekä takkatuvan kokonaisuudessa ei ole sisäkuntosalia. Alueen grillikota on erillinen ulkotila.","hotTub":"Kauhtuan nykyiseen yleiseen sauna- ja pesutilakokonaisuuteen ei kuulu erillistä lämmintä poreallasta. Uinti tapahtuu Kyrösjärvessä."}},
    ]},
  {"section":"fi-metsalehdon-sauna-uusikaupunki","name":"Metsälehdon sauna","code":"895","address":"Haimiontie 365, 23500 Uusikaupunki","website":"https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/","environment":"outdoor",entries:[
      // Current owner complete existing inventory pictures/descriptions: one sauna, fireplace, separate changing, wood shed/dryWC, lake pier, terrace, outside
      // grill/kota. Exact current Oct17 2026 public winter https://vakkasuomenlatu.suomenlatu.org/2026/10/17/talviuintia-sunnuntaisin/ digest
      // e09fcd9d973237adea75705e82e4724413b24e500cbd416f307307e4a8c66f09 same named site, independent EU project firsthand 2025
      // https://maaseutu.fi/tarina/metsalehdon-sauna-kalannissa-tarjoaa-upeat-puitteet-talviuinnille/ digest
      // 4383a9d37a110e638cb51b54752c4b21b85ae95fed05ec0948416754dbd0f5e3. No ordinary opening/availability guarantee.
      {"url":"https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/metsalehdon-sauna-kuvina/","sectionId":"fi-metsalehdon-sauna-uusikaupunki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"bd95c282c3536be7258a070ae0561d4b5e16e701d235546fbd7927fa05d6eb6e","scoped108Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Metsälehdon yleisen talviuintisaunan sauna-, takka- ja pukuhuonetiloissa ei ole sisäkuntosalia. Kota, grilli ja ulkoilu ovat alueen erillistä toimintaa.","hotTub":"Metsälehdon yleisen talviuintisaunan yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Velhoveteen kuuluvassa Pahalahdessa."}},
      // Exact current actual full built 2016 sauna/change/fireplace and detailed operator current room inventory, same latest current Suomen Latu April2027 ordinary
      // winter swim specifies only sauna service. Operator explicitly separated dated September2026 event buffet and occasional festive servings; no regular cafe. Prior
      // independent completed site verified108. https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/metsalehdon-sauna-kuvina/ SHA
      // bd95c282c3536be7258a070ae0561d4b5e16e701d235546fbd7927fa05d6eb6e; https://vakkasuomenlatu.suomenlatu.org/2026/08/30/avoimet-lauteet-saunapaiva-19-9-2026/ SHA
      // 1d283d2057984c9d3cd408c1d0016d740509fa101e4c872271a198d74c8c00fe; https://www.suomenlatu.fi/tapahtumat/talviuinti-metsalehdon-saunalla-3/ SHA
      // c3dcd063059ee657c7da7ee6eaf7ca475cebf9a85b934ba75238210b0e5f0184
      {"url":"https://vakkasuomenlatu.suomenlatu.org/metsalehdon-sauna/","sectionId":"fi-metsalehdon-sauna-uusikaupunki","checkedAt":"2027-01-01T18:50:00.000Z","digest":"0b64a536e2cf23f916ecee2d7052ae61366da57db6a54e8e5243f83a1039c777","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Metsälehdon tavallisessa yleisessä talviuintisaunapalvelussa ei ole erillistä kahvilaa. Rakennuksessa on takkatupa, sauna ja pukutilat. Yhdistyksen erillisissä tapahtumissa voidaan järjestää puffetti tai muuta tarjoilua; niitä ei luvata tavalliselle saunavuorolle."}},
    ]},
  {"section":"fi-sauna-hermanni-helsinki","name":"Sauna Hermanni","code":"091","address":"Hämeentie 63, 00550 Helsinki","website":"https://www.saunahermanni.fi/","environment":"indoor",entries:[
      // Current Helsinki TPR exact two separate sauna sides and changing/kiosk. Current direct owner https://www.saunahermanni.fi/ digest
      // 40ed853b944912c2ce4d37bf584038553a6725cd2a992f9ea6500de7d521ea16 and official MyHelsinki 2026 same basement. Independent historical exact site
      // https://www.hermannikuvia.fi/hameentie-63/ digest 306bd068114fd0f0c0d6784d63ffdd211937b11f38962ba014186d8122be40b5 and Finnish Sauna Society onsite 2012 p18
      // SHA256 6199c079b8ac1e725364ee13cf14b792672764f36da8eba079283d535d816f2a verify 1950s same structure, courtyard/pergola. No adjacent apartment building scope.
      {"url":"https://tpr.hel.fi/TPRalusta/en/notification/info/920/","sectionId":"fi-sauna-hermanni-helsinki","checkedAt":"2027-01-01T16:43:00.000Z","digest":"ae24f8257ee55b3830a91856893a120d544cea2fd8aa915d08112ebc30bcc7ba","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Sauna Hermannin nykyisessä yleisessä kellarisaunassa, kahdella erillisellä saunaosastolla ja pukutiloissa ei ole sisäkuntosalia. Asuintalon muut tilat ovat erillisiä.","hotTub":"Sauna Hermannin nykyisen yleisen kellarisaunan kahdella saunaosastolla ja pesutiloissa ei ole erillistä lämmintä poreallasta. Kioski ja ulkovilvoittelu ovat muuta varustusta."}},
      // Independent firsthand visitor report exact basement Sauna Hermanni notes no sea dipping and outdoor cooling only; historical direct named venue booking inventory explicitly no swimming https://www.tilaussaunat.com/uusimmat-saunat/sauna-hermanni SHA 2bf8bc7ecac4c2eaf2e40b01825c71d0c98678b8b541e0fa05ee8db86becdbd3 at 2027-01-02T01:34:05.032Z. Current exact city TPR complete two sauna sides and owner below confirm same unchanged basement, no pool or general nearby denial.
      {"url":"https://kellysamantha.com/travel/the-great-helsinki-sauna-crawl","sectionId":"fi-sauna-hermanni-helsinki","checkedAt":"2027-01-02T01:33:38.902Z","digest":"7833ca93e78bfb7f398d35d60a23917537422f67a6362feda5d3b2aa08e4ec0e","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Sauna Hermannin yleinen kaupungin kellarisauna ei sisällä omaa uimapaikkaa eikä kiinteää uimahyppytornia. Ulkovilvoittelualue ja kaksi erillistä saunaosastoa ovat saunan muuta varustusta; tieto ei koske muita kaupungin uimapaikkoja tai asuintalon erillisiä tiloja."}},
    ]},
  {"section":"fi-sompasauna","name":"Sompasauna","code":"091","address":"Kansanpuistonpolku 5, 00570 Helsinki","website":"https://sompasauna.fi/home.html","environment":"indoor",entries:[
      // Current adopted city lease effective Jan1 2027, exact Mustikkamaa Kansanpuistonpolku5 whole 2147m2 site 58m2 permitted sauna and utility buildings. Current
      // operator https://sompasauna.fi/ digest 7f54d2d1ef3a50e74538ab2465ca5fab3966208afcaadc35276ab3a3826ddc6b self-service no staff/running water, bring drinking
      // water, own lock. Current city service map exact same site; independent completed move Yle https://yle.fi/a/74-20169238 initially two, current Dec2026
      // independent https://www.timeout.com/fi/helsinki/tekemista/helsinki-sauna confirms three. No adjacent facilities, winter dock construction or safety/availability
      // guarantees.
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2026-019877","sectionId":"fi-sompasauna","checkedAt":"2027-01-01T16:43:00.000Z","digest":"f9d243b05347d0ee51e2c52e80655713b39fed16931cc72bfc51f1f20cc35dde","scoped108Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Sompasaunan Mustikkamaan nykyisessä yhteisöllisessä omatoimisauna-alueessa ei ole itsenäistä yleistä sisäkuntosalia. Läheiset kaupungin ulkoliikuntapaikat ovat erillisiä.","hotTub":"Sompasaunan Mustikkamaan nykyisessä omatoimisauna-alueessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu meressä omalla vastuulla, eikä saunalla ole juoksevaa vettä."}},
      // Current adopted city lease effective Jan1 2027, exact Mustikkamaa Kansanpuistonpolku5 whole 2147m2 site 58m2 permitted sauna and utility buildings. Current
      // operator https://sompasauna.fi/ digest 7f54d2d1ef3a50e74538ab2465ca5fab3966208afcaadc35276ab3a3826ddc6b self-service no staff/running water, bring drinking
      // water, own lock. Current city service map exact same site; independent completed move Yle https://yle.fi/a/74-20169238 initially two, current Dec2026
      // independent https://www.timeout.com/fi/helsinki/tekemista/helsinki-sauna confirms three. No adjacent facilities, winter dock construction or safety/availability
      // guarantees. Exact operator expressly no staff and bring own water; city current permitted support buildings, no service transfer.
      {"url":"https://paatokset.hel.fi/fi/asia/hel-2026-019877","sectionId":"fi-sompasauna","checkedAt":"2027-01-01T16:43:00.000Z","digest":"f9d243b05347d0ee51e2c52e80655713b39fed16931cc72bfc51f1f20cc35dde","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Sompasaunan Mustikkamaan nykyisellä yhteisöllisellä omatoimisauna-alueella ei ole yleistä kahvilaa. Saunalla ei ole henkilökuntaa eikä juoksevaa vettä; tuo oma juomavesi. Ei tietoa muualla Mustikkamaalla toimivista kahviloista tai myyntiautomaateista."}},
    ]},

  {"section":"fi-furuvikin-rantasauna-helsinki","name":"Furuvikin rantasauna","code":"091","address":"Furuvikintie 5, 00870 Helsinki","website":"https://saunat.fi/public-sauna-shifts","environment":"indoor","reservationOnly":true,entries:[
      // Exact current public sauna one building, additional changing wagons and WC at separate Pihasauna, public scope
      // https://villafuruvik.fi/furuvikin-rantasauna/avoimet-saunavuorot/ digest b60d03ce55c478b286f1e850586448978becdcd2c87079f69af7f60faf73a766; independent Finnish
      // Sauna Society first-hand same former net-shed conversion https://sauna.fi/furuvikin-rantasauna-sauna-lehti/ digest
      // a3df083db5267599fde4d60dc551f73117bb480c19832d3c009d9bc57dbd652c. Preserve warm tub and surrounding private facilities.
      {"url":"https://villafuruvik.fi/furuvikin-rantasauna/rantasauna_saapumisohjeet/","sectionId":"fi-furuvikin-rantasauna-helsinki","checkedAt":"2027-01-01T17:14:00.000Z","digest":"a086b2ecd0c897f06e0e27591dde7a706a417ce44033cc0330234b53e48aad1a","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Furuvikin yleisen rantasaunavuoron omassa saunarakennuksessa ja sen erillisissä pukukopeissa ei ole itsenäistä sisäkuntosalia. Muut huvilan tilat ja yksityiset varaukset ovat erillisiä."}},
      // Current exact public owner ordinary self-service beverages fridge; no permanent cafe. Independently exact full physical booking description (no permanent indoor rooms outside sauna/changing)
      // https://saunat.co/saunatila/furuvik-rantasauna-saunat-fi/ SHA 1bbf945707c66811472b6d40ad33202454eb4646731e531dd7aba402591ce494; Venuu same actual structure https://venuu.fi/tilat/furuvik-rantasauna-saunat-fi
      // SHA 006bf4849fd11417ca79adf035063bac4be99b2eb5fc82088a98526e98c9484e. Current exact fenced owner boundary https://villafuruvik.fi/furuvikin-rantasauna/rantasauna_saapumisohjeet/ SHA a086b2ecd0c897f06e0e27591dde7a706a417ce44033cc0330234b53e48aad1a.
      // Adjacent public beach had separately named 20-22 Feb 2026 popup event https://www.stadissa.fi/tapahtumat/69467/helsingin-latukahvila-pop-up-kahvila-jaalla SHA 67ac8d418993cf8675dbdacd4c99318f50aab5a6c1629942049e72a5eef4475d; no future event inference.
      {"url":"https://villafuruvik.fi/furuvikin-rantasauna/avoimet-saunavuorot/","sectionId":"fi-furuvikin-rantasauna-helsinki","checkedAt":"2027-01-01T21:31:00.355Z","digest":"b60d03ce55c478b286f1e850586448978becdcd2c87079f69af7f60faf73a766","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Furuvikin omalla yleisellä rantasaunalla ei ole varsinaista kahvilaa. Rantasaunan jääkaapista voi ostaa alkoholittomia virvokkeita omatoimisesti. Yksityisvarauksiin voi tuoda omat ruoat ja juomat tai tilata ulkopuolisen catering-palvelun. Viereisen kaupungin hiekkarannan ja muun huvilan palvelut ovat erillisiä."}},
      // Current exact owner fenced own facilities sauna/changing trailer/dock/covered terrace separate from municipal public beach. Owner linked winter dock IMG_6672-scaled.jpg (2024/10) visually reviewed all own dock end/steps/low railing and no tower. Independent current Helsinki tourism platform https://tpr.hel.fi/TPRalusta/notification/info/3541/ native SHA 351bdfa4056527e7ee3f7aedbe519ecc1797600aa07ba07020ba5fe6be28ab93 at 2027-01-02T03:03:46.139Z identifies exact year-round own named dock; previous independent Sauna Society actual former netshed conversion and current physical facility already verified. Only own dock, no other property or safety/depth inference.
      {"url":"https://villafuruvik.fi/furuvikin-rantasauna/rantasauna_saapumisohjeet/","sectionId":"fi-furuvikin-rantasauna-helsinki","checkedAt":"2027-01-02T03:03:45.695Z","digest":"80e97881c6cd836219a50add18fa6e6b87d02fb9a80e6e93d874dde33388bb3b","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Furuvikin rantasaunan omalla rajatulla laiturialueella on portaat meriveteen, ei kiinteää uimahyppytornia. Saunan laiturialue on erillinen viereisestä kaupungin yleisestä hiekkarannasta. Tieto ei koske muita Furuvikin saunoja tai rantoja eikä vahvista uinnin olosuhteita tai hyppylupaa."}},
    ]},
  {"section":"fi-ruokolahden-sataman-rantasauna","name":"Ruokolahden sataman rantasauna","code":"700","address":"Rasilan satama, 56100 Ruokolahti","website":"https://ruokolahti.fi/fi/ajankohtaista/sataman-rantasauna-on-vuokrattavissa","environment":"indoor","reservationOnly":true,entries:[
      // Exact native current instructions entire one sauna/wash with heated pot/changing/wood shed, WC separate; municipality completed Aug2026 renovated rental
      // https://ruokolahti.fi/fi/ajankohtaista/sataman-rantasauna-on-vuokrattavissa digest bb5c539646a51ba994d62ff05885fe76f58fbd0d60253be3bbc46080e2aaf886; municipal
      // harbor entire separate service/cafe/remote work https://visitruokolahti.fi/fi/nae-ja-koe/ruokolahden-satama digest
      // 7f9c6c1eb69dd45c1f1acaf13d00d0141304890f6d65aafe19c8208b410d0569. No ordinary public 2027 sessions or guarantee of availability.
      {"url":"https://visitruokolahti.fi/media/pdf-tiedostot/nae-ja-koe/rantasaunan-kayttoohjeet-3-0.pdf","sectionId":"fi-ruokolahden-sataman-rantasauna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"e5d2fdf74df0ba3900a70026e2d32379ac0c411672b6517bf203efc9e59f23c7","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Ruokolahden sataman vuokrattavassa rantasaunassa ei ole itsenäistä sisäkuntosalia. Sataman muut tilat ja palvelut ovat erillisiä.","hotTub":"Ruokolahden sataman vuokrattavassa rantasaunassa ei ole erillistä lämmintä poreallasta. Pesuvesi lämmitetään padassa ja uiminen tapahtuu Saimaassa."}},
    ]},
  {"section":"fi-lahdenperan-sauna-eurajoki","name":"Lahdenperän sauna","code":"051","address":"Verkkokarintie 606, Eurajoki","website":"https://www.eurajoki.fi/en/asuminen-ymparisto/tilapalvelut/","environment":"mixed",entries:[
      // Current owner municipal tourism exact seasonal sauna and fireplace room rental, outdoor facilities distinct. Independent official regulated beach complete
      // structures p6 https://www.eurajoki.fi/wp-content/uploads/2019/08/Uimavesiprofiili_Lahdenper%C3%A4n-uimaranta.pdf digest
      // b5af9535bb45dcf5ce80dcc6c4f098531661ec2f79d2ad6b37613a6057b9e7b1; current city native direct room route403 held, not claimed; public tourism current same owner
      // and address. Preserve winter closure and summer dates not guaranteed.
      {"url":"https://visiteurajoki.fi/kohde/lahdenperan-virkistysalue/","sectionId":"fi-lahdenperan-sauna-eurajoki","checkedAt":"2027-01-01T17:14:00.000Z","digest":"2e2a01d299c9251ed80a495f6cdebe68eff213f79e054870aaf73d96e6c90b64","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lahdenperän nykyisessä rantasauna- ja takkahuonerakennuksessa ei ole itsenäistä sisäkuntosalia. Virkistysalueen ulkoliikuntapalvelut ovat erillisiä.","hotTub":"Lahdenperän nykyisessä rantasaunapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu meressä."}},
    ]},
  {"section":"fi-saaronniemen-saukkojen-sauna-turku","name":"Saaronniemen Saukkojen Sauna","code":"853","address":"Tammirannantie 39, 20100 Turku","website":"https://saaronniemensaukot.fi/","environment":"indoor",entries:[
      // Current association exact two wood sauna, separate changing and no showers, current same Outori property history https://saaronniemensaukot.fi/?page_id=183
      // digest c0355b5a21daa796130f9a726764e85ed15f7fbbd68b25daa6d00150f9455f26; independent Finnish cold-swim association firsthand 2009 p6
      // https://bin.yhdistysavain.fi/1579534/KsncMCx9b7uR2EdJsCly0R9CqI/200902Kylmaaki.pdf same layout and changing/terrace. Preserve member summer/private/group, no
      // city-site transfer.
      {"url":"https://saaronniemensaukot.fi/","sectionId":"fi-saaronniemen-saukkojen-sauna-turku","checkedAt":"2027-01-01T17:14:00.000Z","digest":"70d0c0a8e5ba917ca78ab87c43034c224060d20f4347b9db671c3e6d349f9ffa","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Saaronniemen Saukkojen nykyisessä yleisessä talvisaunapalvelussa, kahdessa saunassa ja niiden pukutiloissa, ei ole itsenäistä sisäkuntosalia. Ulkoliikunta ja muut saunat ovat erillisiä.","hotTub":"Saaronniemen Saukkojen nykyisessä yleisessä talvisaunapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu meressä."}},
    ]},
  {"section":"fi-kirikeskuksen-avantosauna-posio","name":"Kirikeskuksen avantosauna","code":"614","address":"Kirinrinteentie 1, 97900 Posio","website":"https://www.posio.fi/tapahtumat/avantosauna-kirikeskus/","environment":"mixed",entries:[
      // Municipal exact current winter event https://www.posio.fi/tapahtumat/avantosauna-kirikeskus/ digest
      // 1f481efa9d528063dc3ab256bae12433325ed9dd2183a68e720628cdf0c13612 same location; named full sauna/shared changing/showers/two WC from previous municipal event;
      // owner separate shoreline sauna building and private bookable hot tub/fireplace https://www.kirikeskus.fi/kokoukset/ digest
      // b93ee685bd4a99975626c19a6e3ddbedcc141d6c7942c2108f915b8eab3c84f0. Do not infer warm tub use on ordinary public slot or lounge access.
      {"url":"https://www.posio.fi/tapahtumat/avantosauna/","sectionId":"fi-kirikeskuksen-avantosauna-posio","checkedAt":"2027-01-01T17:14:00.000Z","digest":"7e0a8bdf2d9f3515e646472e6fb819325a37501472ab349b5cf1d0a5fbd45db3","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kirikeskuksen yleisen avantosaunavuoron omassa saunarakennuksessa ja yhteisissä puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Hotellin muut tilat ja yksityiset varaukset ovat erillisiä."}},
    ]},
  {"section":"fi-falkinkosken-sauna-nousiainen","name":"Falkinkosken sauna","code":"538","address":"Valpperintie 561, Nousiainen","website":"https://nousiainen.fi/tiedote/kylmauintikauden-aloitus-falkinkoskella-ma-21-9/","environment":"mixed",entries:[
      // Current official completed June2025 handover; state-funded exact 84m² tender including sauna, social/WC
      // https://nousiainen.fi/tiedote/falkinkosken-uudelle-saunarakennukselle-myonnettiin-valtionavustusta/ digest
      // 8cfdd3df0f9f891befb45b3b8ba709c18223bdc94f904bfb35f639423f4ffc71; 2026 current exact summer facilities https://nousiainen.fi/tiedote/falkinkosken-kesa-4-6-15-8/
      // digest aff2a61bbe79cdcf5d3ee996265eceba731957af41581987abca283b71744416. Preserve kiosk/grill/SUP and public site, no current opening guarantee.
      {"url":"https://nousiainen.fi/tiedote/falkinkosken-uimala-ja-uusi-sauna-kaytossa/","sectionId":"fi-falkinkosken-sauna-nousiainen","checkedAt":"2027-01-01T17:14:00.000Z","digest":"8dcc95bed587b802943a00952e25563e9389c290ea9385ce7c59fa6f95f28c4d","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Falkinkosken nykyisessä 84 m² rantasaunarakennuksessa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Kioski ja ulkoliikuntapalvelut ovat erillisiä.","hotTub":"Falkinkosken nykyisessä rantasaunapalvelussa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu uimalan luonnonvedessä."}},
    ]},
  {"section":"fi-sauna-vitoren-parainen","name":"Sauna Vitören","code":"445","address":"Vitören, Nåtö, Parainen","website":"https://vitoren.com/","environment":"indoor",entries:[
      // Current own remote handmade sauna and original architect as-built small8m² single structure https://www.ark.fi/fi/2020/03/sauna-vitoren/ digest
      // 9575992ac5b0a3817656c5a8f1affb033e40da4a61579170d0b61ffa042eb650. Preserve remote access constraints; no boating, swimming safety or availability claim.
      {"url":"https://vitoren.com/","sectionId":"fi-sauna-vitoren-parainen","checkedAt":"2027-01-01T17:14:00.000Z","digest":"abfa9cacdef927ef07197806eb8e108ace748b457363ddacbb9fdc9dd068efaf","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Sauna Vitörenin pienessä, nykyisessä julkisessa saarisaunassa ei ole sisäkuntosalia. Muiden saarien tai toimijoiden palveluja ei arvioida tällä tiedolla.","hotTub":"Sauna Vitörenin pienessä saarisaunassa ei ole erillistä lämmintä poreallasta. Pesuvettä koskevat saunan omat ohjeet."}},
      // Current exact sole handmade remote sauna owner visitor own water/waste/wood and independent maker plus completed physical architect exact 8m² standalone
      // structure. https://folkbastu.se/en/about-us SHA 44227ea24a76caaf580d91ba05308207b94ecbc183d3868fe3209dbd5c975cab; https://www.ark.fi/fi/2020/03/sauna-vitoren/
      // SHA 9575992ac5b0a3817656c5a8f1affb033e40da4a61579170d0b61ffa042eb650
      {"url":"https://vitoren.com/","sectionId":"fi-sauna-vitoren-parainen","checkedAt":"2027-01-01T18:35:00.000Z","digest":"abfa9cacdef927ef07197806eb8e108ace748b457363ddacbb9fdc9dd068efaf","scoped114Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Vitörenin pienessä omatoimisaunassa ei ole kahvilapalvelua; kävijä tuo oman juomavesensä ja huolehtii jätteistä. Tieto koskee vain saarisaunaa, eikä venekuljetuksia tai saunan käytettävyyttä luvata."}},
    ]},
  {"section":"fi-klipunkarin-sauna-kustavi","name":"Klipunkarin sauna","code":"304","address":"Klipunkarintie 38 A, 23360 Kustavi","website":"https://visitkustavi.fi/kohde/klipunkarin-sauna/","environment":"mixed",entries:[
      // Current exact complete one sauna/changing/showers/WC, separate outdoor springboard; adopted sports inventory p5
      // https://kustavi.fi/wp-content/uploads/2024/01/Liikunnan-edistamisen-ohjelma-23-25.pdf digest 7250e88c0d907d0d365ed35281d984e708ebb773b4926fce12a5050db8280505
      // plus current gym separately located https://kustavi.fi/hyvinvointi/liikunta-ja-ulkoilu/sisaliikuntapaikat/kuntosali/ digest
      // 58fcc0c1b0d06bbc46bb392dfe8dc5f1cd18b6fa5a3f1410a8d63e1ff46fa6ae and official Dec2026 municipal bulletin p9
      // https://kustavi.fi/wp-content/uploads/2026/12/Kuntatiedote-1226.pdf (oversized native PDF not retained). No tower transfer.
      {"url":"https://kustavi.fi/hyvinvointi/uimarannat/","sectionId":"fi-klipunkarin-sauna-kustavi","checkedAt":"2027-01-01T17:14:00.000Z","digest":"dcdf38838d0e92e3138de08ad7e8df16389db0d34883c39a285d708675561e92","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Klipunkarin nykyisessä yleisessä rantasaunassa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Kunnan kuntosali sijaitsee erillisessä liikuntatilassa.","hotTub":"Klipunkarin nykyisessä yleisessä rantasaunapalvelussa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu rannalla."}},
      // Current municipal exact facility inventory and self-service key checks, independently current local accommodation operator exact visited public community sauna
      // room/wash scope, adopted municipal physical plan p5 matches same one sauna and pier springboard. No other private service transfer.
      // https://www.kalliokumpu.com/fi/kustavi-highlights SHA b6f035b4e76a95a71fc4b8d40e48660f987a51ebae8868ee8263b8f722a61044;
      // https://kustavi.fi/wp-content/uploads/2024/01/Liikunnan-edistamisen-ohjelma-23-25.pdf SHA 7250e88c0d907d0d365ed35281d984e708ebb773b4926fce12a5050db8280505
      {"url":"https://kustavi.fi/hyvinvointi/uimarannat/","sectionId":"fi-klipunkarin-sauna-kustavi","checkedAt":"2027-01-01T18:50:00.000Z","digest":"dcdf38838d0e92e3138de08ad7e8df16389db0d34883c39a285d708675561e92","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Klipunkarin nykyisen yleisen talviuinti- ja rantasaunapalvelun saunan, pukutilojen ja pesutilojen yhteydessä ei ole kahvilapalvelua. Tieto koskee tätä omatoimista kunnan talviuintipalvelua; muu alueen matkailu ja kesäpalvelut ovat erillisiä."}},
    ]},
  {"section":"fi-forum-sauna-turku","name":"Forum Sauna","code":"853","address":"Kurjenmäenkatu 17, 20720 Turku","website":"https://forumsauna.fi/","environment":"indoor",entries:[
      // Current native owner all ordinary and separately booked treatment offerings; city tourism exact physical two sauna/wash/changing both sides
      // https://visitturku.fi/kohdekortit/forum-sauna digest 57470acdb70df38465298e629d85887d622d1a7ad6feabd3bd3be4318cdfa3e0; owner-attributed booking same identity
      // explicitly no swimming possibility https://saunat.co/saunatila/forum-sauna/ (native article digest
      // 5df3097ad66407b397cb509c78d97368fc271045e440dab67e36716d3079465c, public listing wording verified through web, body regex omitted); independent firsthand 2019
      // https://saunamaailmalla.com/forum-sauna/ same property. Preserve treatments/foot baths, no broad water denial.
      {"url":"https://forumsauna.fi/saunahoidot-hinnasto/","sectionId":"fi-forum-sauna-turku","checkedAt":"2027-01-01T17:14:00.000Z","digest":"ba7196313f9dcb4ca712d08e6264094f131a98d6d8afbe7410332956d27e9df8","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Forum Saunan nykyisen yleisen saunavuoron sauna-, pesu- ja pukutiloissa ei ole itsenäistä sisäkuntosalia. Erikseen varattavat saunahoidot ovat eri palvelu.","hotTub":"Forum Saunan nykyisen yleisen saunavuoron yhteydessä ei ole erillistä lämmintä poreallasta. Erikseen varattavat hoidot ja jalkakylvyt ovat eri palveluja."}},
    ]},
  {"section":"fi-lamminrannan-sauna-forssa","name":"Lamminrannan sauna","code":"061","address":"Nummilähteenkatu 8, Forssa","website":"https://www.forssa.fi/en/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","environment":"mixed",entries:[
      // Current exact 2026–27 Apr17 end, one sauna and gender changing; adopted completed Dec2025 exact rebuilt room capacity
      // https://forssa.oncloudos.com/cgi/DREQUEST.PHP?id=2025899-5&page=meetingitem digest 8c2d759ca72a7c73d9f840fc2ed1c129597882d996f669ece7809a65d1d88bd1 and current
      // 2026 adopted same building scope https://forssa.oncloudos.com/cgi/DREQUEST.PHP?id=20261005-2&page=meetingitem digest
      // 7ebc0a658bb9dc1b87e0d1eba7282ea59f4242915b837d4da51791a4c6738c11. Preserve outdoor gym/summer pool facilities.
      {"url":"https://www.forssa.fi/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","sectionId":"fi-lamminrannan-sauna-forssa","checkedAt":"2027-01-01T17:14:00.000Z","digest":"3a66bb98ec04a990e1b0a288c3ab1a218277823c4c3b58c7ad3499f43b0d2c8e","scoped109Amenity":true,"negativeProofThrough":"2027-04-17","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lamminrannan nykyisessä yleisessä talvisaunassa ja sen pukuhuoneissa ei ole itsenäistä sisäkuntosalia. Rannalla ja ympäröivässä virkistysalueessa on erillisiä ulkokuntoiluvälineitä.","hotTub":"Lamminrannan nykyisessä yleisessä talvisaunapalvelussa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu luonnonvedessä."}},
      // Current exact 2026–27 Apr17 end, one sauna and gender changing; adopted completed Dec2025 exact rebuilt room capacity
      // https://forssa.oncloudos.com/cgi/DREQUEST.PHP?id=2025899-5&page=meetingitem digest 8c2d759ca72a7c73d9f840fc2ed1c129597882d996f669ece7809a65d1d88bd1 and current
      // 2026 adopted same building scope https://forssa.oncloudos.com/cgi/DREQUEST.PHP?id=20261005-2&page=meetingitem digest
      // 7ebc0a658bb9dc1b87e0d1eba7282ea59f4242915b837d4da51791a4c6738c11. Preserve outdoor gym/summer pool facilities.
      {"url":"https://www.forssa.fi/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/lamminrannan-sauna/","sectionId":"fi-lamminrannan-sauna-forssa","checkedAt":"2027-01-01T19:25:00.000Z","digest":"3a66bb98ec04a990e1b0a288c3ab1a218277823c4c3b58c7ad3499f43b0d2c8e","scoped117Amenity":true,"negativeProofThrough":"2027-04-17","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän kaupungin nykyisessä yleisessä talvisaunassa, puku- ja pesutiloissa ei ole omaa kahvilapalvelua. Erilliset ulkoliikuntavälineet ja kesäuintipalvelut eivät kuulu saunarakennuksen arvioon."}},
    ]},
  {"section":"fi-onkkaalan-rantasauna-palkane","name":"Onkkaalan rantasauna","code":"635","address":"Lomakodintie 13, 36600 Pälkäne","website":"https://www.palkane.fi/wp-content/uploads/Onkkaalan-rantasauna_vuokrausohjeet_asiakkaalle_2026.pdf","environment":"mixed","reservationOnly":true,entries:[
      // Current municipal exact full usage instructions and room equipment https://www.palkane.fi/kulttuuri-ja-vapaa-aika/vuokrattavat-tilat/saunat-ja-majoitus/ digest
      // 6d49f8fdb88b5b5e6bf3212fc2621c57bbbe53b02acf8b80497a7afb64ce6df3; independent official tourism exact same standalone one sauna/shower/fireplace WC kitchenette
      // https://visitpalkane.fi/kohde/onkkaalan-rantasauna/ digest 12ab4fe33dd4ada6f1ba7ac9f577ebdab7d6070122cb109458810d498ecf0ef9. Booking-only, no public
      // sessions/availability claim.
      {"url":"https://www.palkane.fi/wp-content/uploads/Onkkaalan-rantasauna_vuokrausohjeet_asiakkaalle_2026.pdf","sectionId":"fi-onkkaalan-rantasauna-palkane","checkedAt":"2027-01-01T17:14:00.000Z","digest":"d4ab3d50ef6a42e89b66d401cb470bd0a2f4ac4d962ac6430ab9b1682f7d124d","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Onkkaalan yksityisesti vuokrattavassa rantasaunassa ei ole itsenäistä sisäkuntosalia. Yleistä saunavuoroa ei tällä varauksella vahvisteta.","hotTub":"Onkkaalan yksityisesti vuokrattavassa rantasaunassa ei ole erillistä lämmintä poreallasta. Saunaan kuuluu pesutiloja ja takkahuone."}},
      // Current municipal exact full usage instructions and room equipment https://www.palkane.fi/kulttuuri-ja-vapaa-aika/vuokrattavat-tilat/saunat-ja-majoitus/ digest
      // 6d49f8fdb88b5b5e6bf3212fc2621c57bbbe53b02acf8b80497a7afb64ce6df3; independent official tourism exact same standalone one sauna/shower/fireplace WC kitchenette
      // https://visitpalkane.fi/kohde/onkkaalan-rantasauna/ digest 12ab4fe33dd4ada6f1ba7ac9f577ebdab7d6070122cb109458810d498ecf0ef9. Booking-only, no public
      // sessions/availability claim. Exact current municipal full room/equipment and independent official tourism same detached building.
      // https://visitpalkane.fi/kohde/onkkaalan-rantasauna/ SHA 12ab4fe33dd4ada6f1ba7ac9f577ebdab7d6070122cb109458810d498ecf0ef9
      {"url":"https://www.palkane.fi/kulttuuri-ja-vapaa-aika/vuokrattavat-tilat/saunat-ja-majoitus/","sectionId":"fi-onkkaalan-rantasauna-palkane","checkedAt":"2027-01-01T19:09:00.000Z","digest":"6d49f8fdb88b5b5e6bf3212fc2621c57bbbe53b02acf8b80497a7afb64ce6df3","scoped116Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Onkkaalan erikseen varattavassa omatoimisessa rantasaunassa ei ole kahvilapalvelua. Takkatuvan varustukseen kuuluvat kahvin- ja vedenkeitin, mutta varaaja huolehtii itse tarjoiluista. Tieto ei koske muita kohteita eikä vahvista varauksen saatavuutta."}},
    ]},
  {"section":"fi-ruuhijarven-talviuintipaikka","name":"Ruuhijärven talviuintipaikka","code":"732","address":"Saijantie 8, 98900 Salla","website":"https://sallanlatujapolku.fi/avantouinti","environment":"outdoor",entries:[
      // Completed official public EU final report lines218–223 building61m² one sauna14, two changing/showers/WC, technical room, inspection Jan8/open Jan10 2025;
      // current operator https://sallanlatujapolku.fi/avantouinti digest 4f351fdb7acf32bfb8b1487adec32b6cc4a3668af450e96ec606f40f63e27893 same municipal beach
      // Ruuhijärvi (visitor Saijantie6, completed building Saijantie8), exact current section access alias. Preserve summer shower/WC & future storage plan; no
      // availability/safety claim.
      {"url":"https://maaseutuverkosto.fi/projects/ruuhile-avantosauna/","sectionId":"fi-ruuhijarven-talviuintipaikka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"81545a0deeaff4ed50b12b9672f90aa6fad210106883e0b4e64b3528570b2a59","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Ruuhijärven nykyisessä 61 m² Ruuhile-avantosaunarakennuksessa ei ole itsenäistä sisäkuntosalia. Uimaranta ja muut ulkoilupalvelut ovat erillisiä.","hotTub":"Ruuhijärven nykyisessä Ruuhile-avantosaunassa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu Ruuhijärvessä."}},
      // Completed official public EU final report lines218–223 building61m² one sauna14, two changing/showers/WC, technical room, inspection Jan8/open Jan10 2025;
      // current operator https://sallanlatujapolku.fi/avantouinti digest 4f351fdb7acf32bfb8b1487adec32b6cc4a3668af450e96ec606f40f63e27893 same municipal beach
      // Ruuhijärvi (visitor Saijantie6, completed building Saijantie8), exact current section access alias. Preserve summer shower/WC & future storage plan; no
      // availability/safety claim. Same exact continuing physical site and current ordinary public offer; separate businesses or seasonal events are not included. No
      // pricing, hours or new access proof.
      {"url":"https://maaseutuverkosto.fi/projects/ruuhile-avantosauna/","sectionId":"fi-ruuhijarven-talviuintipaikka","checkedAt":"2027-01-01T19:09:00.000Z","digest":"81545a0deeaff4ed50b12b9672f90aa6fad210106883e0b4e64b3528570b2a59","scoped116Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän talviuintipaikan tavallisessa omatoimisessa uinti- ja pukutilapalvelussa ei ole omaa kahvilaa. Ruuhile-saunassa on yksi sauna, puku- ja pesutilat sekä WC. Kesäuimarannan muut palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-soitunlahden-talviuintipaikka","name":"Soitunlahden talviuintipaikka","code":"778","address":"Satamakatu, 77600 Suonenjoki","website":"https://suonenjoenlatu.fi/toiminta/avantouinti/","environment":"outdoor",entries:[
      // Municipality exact current whole site warm changing hut/dock heating mat/pump; independent association host all property roles
      // https://suonenjoenlatu.fi/toiminta/avantouinti/ digest ebba16ae3fdbf228453cad213ba51046c1ffdca5922a091197993527c05b03f3; current operator booking current season
      // 2026–27 https://suonenjoenlatu.johku.com/ digest 0ef5284b6629c4e42dee8405fc4500a303fb6fab5a150504e5140e62dec17da0 solely changing hut door code. Preserve
      // outdoor trails and sauna unknown.
      {"url":"https://suonenjoki.fi/vapaa-aika/liikunta/ulkoliikuntapaikat/uimarannat/","sectionId":"fi-soitunlahden-talviuintipaikka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"61dabf092c7c4fa9458fd481adfdd6a2fa5295c8420eb124d3c31ef81d0f6316","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Soitunlahden nykyisen talviuintipaikan lämmitetyssä pukukopissa ei ole itsenäistä sisäkuntosalia. Muut kaupungin liikuntapaikat ja ulkoilureitit ovat erillisiä.","hotTub":"Soitunlahden nykyisen talviuintipaikan pukukoppi- ja avantoalueella ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu luonnonvedessä."}},
      // Municipality exact current whole site warm changing hut/dock heating mat/pump; independent association host all property roles
      // https://suonenjoenlatu.fi/toiminta/avantouinti/ digest ebba16ae3fdbf228453cad213ba51046c1ffdca5922a091197993527c05b03f3; current operator booking current season
      // 2026–27 https://suonenjoenlatu.johku.com/ digest 0ef5284b6629c4e42dee8405fc4500a303fb6fab5a150504e5140e62dec17da0 solely changing hut door code. Preserve
      // outdoor trails and sauna unknown. Same exact continuing physical site and current ordinary public offer; separate businesses or seasonal events are not
      // included. No pricing, hours or new access proof.
      {"url":"https://suonenjoki.fi/vapaa-aika/liikunta/ulkoliikuntapaikat/uimarannat/","sectionId":"fi-soitunlahden-talviuintipaikka","checkedAt":"2027-01-01T19:09:00.000Z","digest":"61dabf092c7c4fa9458fd481adfdd6a2fa5295c8420eb124d3c31ef81d0f6316","scoped116Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän talviuintipaikan tavallisessa omatoimisessa uinti- ja pukutilapalvelussa ei ole omaa kahvilaa. Uimakoppi on henkilökohtaisella koodilla käytettävä pukutila; kaupungin muut tilat ovat erillisiä."}},
    ]},
  {"section":"fi-lahden-nosturi","name":"Lahden Nosturi","code":"398","address":"Jalkarannantie 23, 15900 Lahti","website":"https://www.ravintolanosturi.fi/nosturin-saunat-ja-kylmauinti/","environment":"mixed",entries:[
      // Exact current operator group programme; current regional venue profile explicitly guided yoga.
      // Independent Visit Lahti 200 native 23:13:56.215Z digest 6e6ec8aa9748211f73060ab05ad261cace849138b1ee17c690bb6fd4a2ed9210;
      // firsthand 2024 group visitor association https://www.lahdensihteerit.fi/menneet-tapahtumat/menneet-tapahtumat-2024/nosturi-21-8-20242/
      // native 23:13:57.839Z digest 96e047cc5be83c9d1c77453cd8c1d9e98fe7037fca4d86f5237aece8a90c626b corroborates custom sauna yoga. No ordinary public scheduled class.
      {"url":"https://www.ravintolanosturi.fi/1509-2/","sectionId":"fi-lahden-nosturi","checkedAt":"2027-01-01T23:13:54.681Z","digest":"951b23ced613b1efdb7b8a0d96ca73531461d45220258f563ed7b21587a09c38","scoped125Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"classes":true},"amenityNotes":{"classes":"Nosturi tarjoaa yksityisesti varattaviin ryhmätilaisuuksiin ohjattua saunajoogaa tai skumppajoogaa erikseen sovittavana ohjelmana. Tämä on saunamaailman tilattava ryhmäpalvelu, ei tavalliseen saunalippuun kuuluva viikkotunti. Varmista saatavuus, ohjaus ja hinta tilaisuuden varauksen yhteydessä."}},
      // Current full exact five named saunas and wash/changing/lake; independent 2024 firsthand original property
      // https://www.lahdensihteerit.fi/menneet-tapahtumat/menneet-tapahtumat-2024/nosturi-21-8-20242/ digest
      // 96e047cc5be83c9d1c77453cd8c1d9e98fe7037fca4d86f5237aece8a90c626b and 2026 completed addition https://savorak.fi/kolmen-yrityksen-yhteinen-visio/ digest
      // ec2efcdbf58ccf34961e4955d017e704b31876196626237a9f3b7663d8750298. Preserve known hotTub status, private yoga/events, other businesses/outdoor.
      {"url":"https://www.ravintolanosturi.fi/nosturin-saunat-ja-kylmauinti/","sectionId":"fi-lahden-nosturi","checkedAt":"2027-01-01T17:14:00.000Z","digest":"ba45d8caece16a52cdf6d9c5683348eca7f618c18580cd5bc33f909fd4bc135d","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Lahden Nosturin nykyisissä viidessä yleiseen saunatarjontaan kuuluvassa saunassa ja niiden puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Yksityisryhmien jooga, muiden yrittäjien aktiviteetit ja muut tilat ovat omia palvelujaan."}},
    ]},
  {"section":"fi-harrin-uimarannan-sauna","name":"Harrin uimarannan sauna","code":"010","address":"Saarankuja 3, 63300 Alavus","website":"https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html","environment":"indoor",entries:[
      // Current municipal regulated full beach site and exact public sauna; official winter continuation from Sep2026 explicitly distinct paid association sauna
      // https://www.alavus.fi/fi/etusivu/ajankohtaista/uutiset/harrin-sauna-lampiaa-lapi-talven-yleinen-saunavuoro-maanantaisin.html digest
      // 90db469266e77bbb66aca2622341be29fc6d1d046f3739496fe2c2f6de52cf51 and independent completed same 2022 refurb all sauna/showers/changing/terrace p9
      // https://lakeudenportti.com/assets/lapo-27.pdf digest 4c7f2933fc2788cd729dbb4b3434b49d6fd4f14b31176f92ed63b31a8adc7efd. Preserve outdoor sports/tower, no winter
      // swimming allowance inferred.
      {"url":"https://www.alavus.fi/fi/asuminen-ja-ymparisto/asuminen/viherpalvelut/uimarannat/harrin-uimala.html","sectionId":"fi-harrin-uimarannan-sauna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"a536f096889a6110823a2234be8979a516a23491989cf4f8a3a39f7f05688a43","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Harrin kaupungin maksuttoman yleisen saunan omassa saunarakennuksessa ja puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Rannalla on muita ulkoliikuntapalveluja.","hotTub":"Harrin kaupungin maksuttomassa yleisessä saunassa ei ole erillistä lämmintä poreallasta. Rannalla sijaitseva avantouimareiden yhdistyksen sauna ja avannon käyttö ovat erillisiä."}},
      // Current municipal regulated full beach site and exact public sauna; official winter continuation from Sep2026 explicitly distinct paid association sauna
      // https://www.alavus.fi/fi/etusivu/ajankohtaista/uutiset/harrin-sauna-lampiaa-lapi-talven-yleinen-saunavuoro-maanantaisin.html digest
      // 90db469266e77bbb66aca2622341be29fc6d1d046f3739496fe2c2f6de52cf51 and independent completed same 2022 refurb all sauna/showers/changing/terrace p9
      // https://lakeudenportti.com/assets/lapo-27.pdf digest 4c7f2933fc2788cd729dbb4b3434b49d6fd4f14b31176f92ed63b31a8adc7efd. Preserve outdoor sports/tower, no winter
      // swimming allowance inferred.
      {"url":"https://www.alavus.fi/fi/asuminen-ja-ymparisto/asuminen/viherpalvelut/uimarannat/harrin-uimala.html","sectionId":"fi-harrin-uimarannan-sauna","checkedAt":"2027-01-01T19:25:00.000Z","digest":"a536f096889a6110823a2234be8979a516a23491989cf4f8a3a39f7f05688a43","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Tämän kaupungin nykyisessä yleisessä talvisaunassa, puku- ja pesutiloissa ei ole omaa kahvilapalvelua. Erillisen avantouimareiden yhdistyksen sauna ja rannan muut kesäpalvelut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-petajaveden-talviuintipaikka","name":"Kirkonkylän rantauimalan talviuintipaikka","code":"592","address":"Matkailutie 7, 41900 Petäjävesi","website":"https://www.petajavedenseurayhtyma.fi/","environment":"outdoor",entries:[
      // Association direct current fee only access to sauna-adjoining changing and natural lake, explicitly separate Kulttuurikeskus gym; municipal current separate
      // sauna/gym booking https://www.petajavesi.fi/ulkoliikunta/ digest a6e9b7f4f50970a401d80853689a49c9823a0bceae9fc2d784fb1ed72be81d91. Preserve private sauna
      // reservations taking precedence; no availability guarantee or physical sauna denial.
      {"url":"https://www.petajavedenseurayhtyma.fi/","sectionId":"fi-petajaveden-talviuintipaikka","checkedAt":"2027-01-01T17:14:00.000Z","digest":"dbcb94dc4dcf7e9c4bd4331b236b2ed9d3466f6db79f40be2d727c7b3fdc20c3","scoped109Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Petäjäveden Kirkonkylän rantauimalan talviuintipaikan käyttömaksuun kuuluvassa pukutilassa ei ole itsenäistä sisäkuntosalia. Kulttuurikeskuksen kuntosali on erillinen palvelu.","hotTub":"Petäjäveden Kirkonkylän rantauimalan talviuintipaikan pukutila- ja avantoalueella ei ole erillistä lämmintä poreallasta. Saunan yksityisvaraukset ovat erillisiä."}},
    ]},
  {"section":"fi-kesan-sauna-oulu","name":"Kesän Sauna","code":"564","address":null,"website":"https://kesansauna.fi/","environment":"indoor",entries:[
      // Current direct annual same floating single sauna and changing baskets; owner explicit ongoing annual May–Sep
      // https://kesansauna.fi/kesan-saunassa-on-saunotettu-12-kesan-aikana-100000-asiakasta/ digest 2aecc9da54dc90862e8ebe02729df9b355bff810864a547c6a31ed7e96063d65;
      // independent city firsthand exact existing floating boat
      // https://www.munoulu.fi/kaupunki/kes%C3%A4n-saunalla-kymmenen-vuotta-t%C3%A4yteen-tuiran-ymp%C3%A4rivuotiselle-saunalle-aletaan-pian-hankkia-rahoitusta/ digest
      // 5baae82727387c7dd7e1ddcc7c11c7765b76d7e57f4087fc6e9d274f0b73f33c. No future Tuiran permanent structure or 2027 programme confirmed.
      {"url":"https://kesansauna.fi/","sectionId":"fi-kesan-sauna-oulu","checkedAt":"2027-01-01T17:14:00.000Z","digest":"190e447b32e0d98b2b1ac83f4c0f9799d11da2b9ce2bfd22533e9fce0ee64556","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kesän Saunan nykyisessä kausittain käytettävässä saunalautassa ei ole itsenäistä sisäkuntosalia. Muut Tuiran rannan palvelut ovat erillisiä.","hotTub":"Kesän Saunan nykyisessä kausittain käytettävässä saunalautassa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Oulujoessa."}},
    ]},
  {"section":"fi-tahmelan-huvilan-sauna-tampere","name":"Tahmelan Huvilan sauna","code":"837","address":"Uramonkatu 9, 33240 Tampere","website":"https://www.tahmelanhuvila.fi/sauna/","environment":"indoor",entries:[
      // Current direct two saunas own inner and Rantaportti new Sep2024, gender changing/wash; independent Finnish Sauna Society p53
      // https://sauna.fi/wp-content/uploads/2023/10/Sauna-lehti_3-2023_VERKKOON.pdf documented old inner and historical replaced outdoor; independent completed new
      // compact exact Rantaportti p5 https://pispala.fi/pispalalainen/pdf/Pispalalainen_2_2024.pdf. Both corroborated public excerpts; giant native PDFs held. Preserve
      // culture cafe and no event transfer.
      {"url":"https://www.tahmelanhuvila.fi/sauna/","sectionId":"fi-tahmelan-huvilan-sauna-tampere","checkedAt":"2027-01-01T17:14:00.000Z","digest":"e7e76fc570b996ebeb3d868d986846dfb41b472456779f6b6ca68c7e79192609","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tahmelan Huvilan nykyisessä kahden puusaunan yleisessä saunapalvelussa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Huvilan kulttuuri- ja kahvilapalvelut ovat erillisiä.","hotTub":"Tahmelan Huvilan nykyisen kahden puusaunan yleisen saunavuoron yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Pyhäjärvessä."}},
    ]},
  {"section":"fi-aulanko-ulkoilumajan-sauna","name":"Aulangon ulkoilumajan sauna","code":"109","address":"Linnanen 77, 13900 Hämeenlinna","website":"https://nature360finland.johku.com/fi_FI/aulangon-ulkoilumajan-sauna/saunavuoro","environment":"indoor","reservationOnly":true,entries:[
      // Current exact owner whole one sauna, changing/wash/WC, patio/lake dock; same operator-attributed booking full https://saunatila.fi/tila/50542 digest
      // 5f5f9a94881ed3b72f22b93970c3a2fcdbc484c732a154bb0139d7c4ce5def36 and regional tourism https://visithame.fi/tuotteet/rantasauna-aulanko-hameenlinna/ digest
      // d226c70396f7220c02dae07bc58e3352e175a7e900ee35b7234bce763380193f; municipal separate Ruusulaakso sauna project
      // https://www.hameenlinna.fi/vapaa-aika-ja-matkailu/luonto-ja-ulkoilu/arjen-ulkoilu-ja-virkistys/kaupunkiviljely/. Preserve other cafe/outdoor sport/guided
      // private group scope.
      {"url":"https://nature360.fi/saunat","sectionId":"fi-aulanko-ulkoilumajan-sauna","checkedAt":"2027-01-01T17:14:00.000Z","digest":"2b56cc1ec6e33d12023c056a2fe34d53b26ac2395584345ea26b5eb7d3da6272","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Aulangon Ulkoilumajan nykyisessä rantasaunassa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Luontoliikuntakeskuksen toiminta ja muut palvelut ovat erillisiä.","hotTub":"Aulangon Ulkoilumajan nykyisessä rantasaunassa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Aulangonjärvessä."}},
    ]},
  {"section":"fi-vesaniemen-avantosauna-kangasala","name":"Vesaniemen avantosauna","code":"211","address":"Vesaniementie 15, 36200 Kangasala","website":"https://www.uintiseura.fi/Vesaniemen-sauna/","environment":"mixed",entries:[
      // Current municipal exact whole building two saunas own changing, kitchen/fireplace room and separate cold shelter; independent clubs current 2026–27
      // https://www.uintikangasala.fi/avantouinti/ digest e2fcef0d3071a3e6529d3ebc781d748b74f1e1e25f5fee24748dfc7548dd974f and https://uintiseura.fi/Vesaniemen-sauna/
      // digest 7eb9752f46256fdf490e8a7767594cf9dbdeff458dbbde0ebad8253dc51194aa; 2027 adopted official current whole building rooms p13
      // https://www.kangasala.fi/wp-content/uploads/sites/2/2026/12/Kangasalan-kaupungin-vuokrattavien-tilojen-hinnasto-1.1.2027-alkaen.pdf digest
      // 2ae4b02717b94a7f6ac1b193ff8cd5ee97d0271288ca442e02801ba52d20f99a. No future project gym/tub or canoe/outdoor transfer.
      {"url":"https://www.kangasala.fi/koe-viihdy-ja-ela/vuokrattavat-tilat-ja-alueet/","sectionId":"fi-vesaniemen-avantosauna-kangasala","checkedAt":"2027-01-01T17:14:00.000Z","digest":"18b9847398732c5047bed25cbd355952a137d53fff23168da0337052b81309ff","scoped109Amenity":true,"negativeProofThrough":"2027-05-14","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Vesaniemen nykyisessä yleisessä avantosaunassa ja vapaa-aikatalon sauna- ja pukutiloissa ei ole itsenäistä sisäkuntosalia. Rannan ulkoliikunta, erillinen pukusuoja ja melontapalvelut ovat omia palvelujaan.","hotTub":"Vesaniemen nykyisen yleisen avantosaunavuoron yhteydessä ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu Vesijärvessä."}},
    ]},
  {"section":"fi-veittijarven-sauna-ylojarvi","name":"Veittijärven sauna","code":"980","address":"Viljakkalantie 140, 33480 Ylöjärvi","website":"https://www.ylojarvenavantouimarit.fi/","environment":"indoor",entries:[
      // Current association exact completed third sauna Dec19 2026 and same current offer https://www.ylojarvenavantouimarit.fi/ digest
      // 369bdb50c070e158ccb768c81e611988a6b02799c98f0b9592be4bc2b997066a; independent complete same site prior two sauna/changing/wash/jetty/grill
      // https://visittampere.fi/kayntikohde/veittijarven-sauna/ digest 73de5b13d34805c4189bdb5b28e01aaba55477aaf3def5be2a97628a8162f8ae; exact new added sauna only, no
      // broadened physical scope. Preserve prior amenities and seasonal access.
      {"url":"https://www.ylojarvenavantouimarit.fi/uutiset/veittijarven-kolmas-sauna-on-valmis-loylyihin-ensiloylyt-lauantaina-19-12/","sectionId":"fi-veittijarven-sauna-ylojarvi","checkedAt":"2027-01-01T17:14:00.000Z","digest":"9dcab6c75a5187297d66a3ceddd008000c3194a9fe4dd45cfaff444d737e9cc8","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Veittijärven nykyisessä kolmen saunan yleisessä saunapalvelussa sekä sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Ulkoilualueen muut palvelut ovat erillisiä.","hotTub":"Veittijärven nykyisessä kolmen saunan yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu Veittijärvessä."}},
    ]},
  {"section":"fi-katismaan-saaren-sauna-sakyla","name":"Katismaan Saaren sauna","code":"783","address":"Katismaantie 18, 27800 Säkylä","website":"https://katismaansaari.fi/sauna/","environment":"indoor",entries:[
      // Current exact owner two sauna and restaurant/terrace/jetty; independent current regional whole two sauna https://visitsatakunta.fi/kohde/katismaan-saari/ digest
      // e1b9c5d9ea10a0769dc2181b263fa5a8325a044a1337cba5d38a7b51318afd2d; independent 2024 first-hand completed enlarged restaurant terrace
      // https://alueviesti.fi/2024/06/02/sakylan-katismaassa-uidaan-ja-saunotaan-ympari-vuoden-pizzojen-takia-tanne-ajellaan-hyvinkin-kaukaa-yrittaja-kertoo/ digest
      // 502af38be2a0d23145a997a85c1ae29d3a30ddfb40ab8ce268f80036678d9e84 and Finnish Entrepreneurs 2025 award current continuity
      // https://www.yrittajat.fi/uutiset/satakunnan-vuoden-2025-yrittajapalkinnot-on-jaettu/. Preserve existing hotTub, restaurant/public beach/tower.
      {"url":"https://katismaansaari.fi/","sectionId":"fi-katismaan-saaren-sauna-sakyla","checkedAt":"2027-01-01T17:14:00.000Z","digest":"1388d1d4543d793ced20a463793c6f4924b48a194bc5b57df9edb36ef19769ac","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Katismaan Saaren nykyisen yleisen saunavuoron saunatiloissa ei ole itsenäistä sisäkuntosalia. Ravintola, terassi ja kunnan uimarannan muut palvelut ovat erillisiä."}},
    ]},
  {"section":"fi-alisniemen-sauna-nokia","name":"Alisniemen sauna","code":"536","address":"Porintie 584, 37130 Nokia","website":"https://www.alisniemi.com/sauna/","environment":"mixed",entries:[
      // Current own complete three named sauna units main24 with gender wash/change, summer sauna26 separate piharakennus washing, new hirsisauna; other
      // accommodation/event rooms https://www.alisniemi.com/ digest 6e1bdb9f1909c1b227b8468e73ca08d9556065dcbea90185554b3c1a949e96e5; independent municipal tourism
      // exact installed new sauna and full current facility https://visitnokia.fi/kohteet/alisniemen-sauna/ digest
      // df9d04244d505e4325bfb2bb5fc42555d9d534ea0e6806095f97cc586dde9864. Preserve known accessibility and other distinct properties.
      {"url":"https://www.alisniemi.com/sauna/","sectionId":"fi-alisniemen-sauna-nokia","checkedAt":"2027-01-01T17:14:00.000Z","digest":"a1623e5600931b6378d563029f5a2ecc689f06c43cb59fb64360072802ecadd2","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Alisniemen nykyisissä yleiseen saunatarjontaan kuuluvissa saunoissa ja niiden puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Majoitus-, kokous- ja muut vapaa-ajanpalvelut ovat erillisiä.","hotTub":"Alisniemen nykyisen yleisen saunapalvelun yhteydessä ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Alisenjärvessä."}},
    ]},
  {"section":"fi-lakeuden-avantouimarit-seinajoki","name":"Lakeuden Avantouimarit","code":"743","address":"Lampitie 8, 60510 Seinäjoki","website":"https://lakeudenavantouimarit.net/yhteystiedot-ja-hinnasto.html","environment":"mixed",entries:[
      // Independent completed government EU final May2026 approved final inspection, exact complete ~300m² current two sauna, 12 showers/4 changing,
      // office/minikitchen/storage/technical/terrace. Owner current https://lakeudenavantouimarit.net/index.html digest
      // 14ad557bd0b314aa0e0e6a4e567e7c070050ee8b9452b7997dab885e21ba7266 confirms 2026 completed sauna and 2027 continuity; city exact same facility
      // https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/uimarannat-ja-avannot/. Preserve outdoor sports and no cafe/relax claim.
      {"url":"https://maaseutuverkosto.fi/projects/talviuinnin-kehittamishanke-taneli/","sectionId":"fi-lakeuden-avantouimarit-seinajoki","checkedAt":"2027-01-01T17:14:00.000Z","digest":"5871454e9a680b7ec6c654ed7ab51b6935367513b554bdcbd2e51390d1019338","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Lakeuden Avantouimareiden Tanelinlammen nykyisessä kahden saunan rakennuksessa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Rannan ulkoliikuntapalvelut ovat erillisiä.","hotTub":"Lakeuden Avantouimareiden Tanelinlammen nykyisen kahden saunan yleisessä palvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu lammessa."}},
      // Independent completed government EU final May2026 approved final inspection, exact complete ~300m² current two sauna, 12 showers/4 changing,
      // office/minikitchen/storage/technical/terrace. Owner current https://lakeudenavantouimarit.net/index.html digest
      // 14ad557bd0b314aa0e0e6a4e567e7c070050ee8b9452b7997dab885e21ba7266 confirms 2026 completed sauna and 2027 continuity; city exact same facility
      // https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikunta-ja-ulkoilupaikat/uimarannat-ja-avannot/. Preserve outdoor sports and no cafe/relax claim.
      // Current independent completed official 2026 exact final inspection and complete mini-kitchen/office/sauna room scope; 2023 independent regional project office
      // room listing explicitly self-catering small kitchen and nonalcoholic beverages sale, new 2025 addition same swimming/sauna scope. Preserve actual beverage
      // service without promising sales. https://liiveri.net/juhlatalot/lakeuden-avantosauna/ SHA 17f3f2680d0a6a8882a64e010b7bc5a35a8e737db0d9622a9fb0fab4d1a2f926
      {"url":"https://maaseutuverkosto.fi/projects/talviuinnin-kehittamishanke-taneli/","sectionId":"fi-lakeuden-avantouimarit-seinajoki","checkedAt":"2027-01-01T19:37:00.000Z","digest":"5871454e9a680b7ec6c654ed7ab51b6935367513b554bdcbd2e51390d1019338","scoped118Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Lakeuden Avantouimareiden Tanelinlammen nykyisessä yleisessä kahden saunan rakennuksessa ei ole erillistä kahvilapalvelua. Vanhan saunaosan pienessä keittiössä on kahvinkeitin ja mikroaaltouuni, ja alkoholittomia juomia on ollut myynnissä; tämä ei ole erillinen kahvila. Terassi ja grilli säilyvät erillisinä palveluina."}},
    ]},
  {"section":"fi-saunakeidas-joensuu","name":"Saunakeidas","code":"167","address":"Siltakatu 1, 80100 Joensuu","website":"https://www.saunakeidas.fi/en/","environment":"mixed","reservationOnly":true,entries:[
      // Current direct 2026–27 owner public exact two Pielinen/Pyhäselkä, changing showers, lobby, lake; independent authorized reseller exact architectural entire
      // container compound two sauna + gender changing/shower/WC https://happywork.fi/lahja/saunakeidas-saunaelamys-joensuu-3-krt/ digest
      // 0b8f4066be560bf7074ef1c3580c00eb74fe60a686dd4ee9fdfc36cc4206f2c6. Preserve separate island facilities, no access/availability/safety guarantee.
      {"url":"https://www.saunakeidas.fi/info/","sectionId":"fi-saunakeidas-joensuu","checkedAt":"2027-01-01T17:14:00.000Z","digest":"e6ed91a045734024dc839f3df7db5d3f4bf907ed3a8aab13874f57699366f236","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Saunakeitaan Joensuun nykyisessä kahden saunan merikonttirakenteisessa saunapalvelussa ja sen puku- ja pesutiloissa ei ole itsenäistä sisäkuntosalia. Ilosaaren muut palvelut ovat erillisiä.","hotTub":"Saunakeitaan Joensuun nykyisessä yleisessä saunapalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu Pielisjoessa."}},
      // Current direct 2026–27 owner public exact two Pielinen/Pyhäselkä, changing showers, lobby, lake; independent authorized reseller exact architectural entire
      // container compound two sauna + gender changing/shower/WC https://happywork.fi/lahja/saunakeidas-saunaelamys-joensuu-3-krt/ digest
      // 0b8f4066be560bf7074ef1c3580c00eb74fe60a686dd4ee9fdfc36cc4206f2c6. Preserve separate island facilities, no access/availability/safety guarantee. Current direct
      // owner English visitor arrival instructions explicitly vending machine water/soft drinks, separate private group packages at restaurant Kerubi
      // https://www.saunakeidas.fi/vuokraus/. No other island business inference. https://www.saunakeidas.fi/vuokraus/ SHA
      // 01a47f890d48d48baa3ac4580223bb9b709caa8d3bf825d182af8c0ba41e0e21
      {"url":"https://www.saunakeidas.fi/en/","sectionId":"fi-saunakeidas-joensuu","checkedAt":"2027-01-01T19:25:00.000Z","digest":"837fe1cc33f87a20beb84aee1cf830f502bab3480e63080abe6c51f0e3b4e6f6","scoped117Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Saunakeitaan Joensuun oman yleisen sauna- ja pukutilakokonaisuuden yhteydessä ei ole varsinaista kahvilapalvelua. Tiloissa on juoma-automaatti, josta voi ostaa vettä tai virvoitusjuomia; erillinen Ravintola Kerubin ruokailupaketti ja Ilosaaren muut palvelut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-haimion-vapaasauna-uusikaupunki","name":"Haimion vapaasauna","code":"895","address":"Haimiontie 351, 23500 Uusikaupunki","website":"https://haimionsaunat.fi/avantouinti","environment":"outdoor",entries:[
      // Direct current same public standalone sauna and lake; owner whole exact separate private Pikkusauna https://haimionsaunat.fi/ digest
      // 1284432d626d116191262c3370c327ea6f7f55de28c3cf25d6d0b0845606b134; independent municipality completed all interior spring2025 and exact public
      // sauna/deck/ramp/grill https://visituusikaupunki.fi/fi/ajankohtaista/haimion-vapaasauna-kutsuu-kesasaunojia-remontti-valmis digest
      // ed47e251c951e122a018ac9a60d7c6ddbe00ce780db0c6568a1c57b62d3930ff and 2026 June official same
      // https://visituusikaupunki.fi/fi/ajankohtaista/tasmavinkit-juhannuksen-viettoon-19-2162026 digest
      // ac1e0e24cd86adbbc1115adbbd6adee5899c51a63afe46ab8ccd40df04eac4a8. Preserve other private/seasonal services.
      {"url":"https://haimionsaunat.fi/vapaasauna","sectionId":"fi-haimion-vapaasauna-uusikaupunki","checkedAt":"2027-01-01T17:14:00.000Z","digest":"ee771812c906667fc0b475f974ea56ea0ef237d6a570cedb02e26f53b3e43b8b","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Haimion nykyisessä yleisessä vapaasaunassa ei ole itsenäistä sisäkuntosalia. Alueen erillinen vuokrasauna ja muut ulkoilupalvelut ovat omia palvelujaan.","hotTub":"Haimion nykyisessä yleisessä vapaasaunassa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu makeanvedenaltaassa."}},
      // Current exact standing self-service free sauna first visitor heats, and prior same-day native complete municipal actual renovated detached public site
      // https://visituusikaupunki.fi/fi/ajankohtaista/haimion-vapaasauna-kutsuu-kesasaunojia-remontti-valmis SHA
      // ed47e251c951e122a018ac9a60d7c6ddbe00ce780db0c6568a1c57b62d3930ff; separate operator named Pikkusauna. Preserve outdoor grill/seats and private scope.
      {"url":"https://haimionsaunat.fi/vapaasauna","sectionId":"fi-haimion-vapaasauna-uusikaupunki","checkedAt":"2027-01-01T18:50:00.000Z","digest":"ee771812c906667fc0b475f974ea56ea0ef237d6a570cedb02e26f53b3e43b8b","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Haimion kaikille avoimessa omatoimisessa Vapaasaunassa ei ole kahvilapalvelua. Saunan ensimmäinen kävijä aloittaa lämmityksen ja muut tuovat tarvittaessa polttopuita. Erillinen vuokrattava Pikkusauna ja muut palvelut eivät kuulu tähän arvioon."}},
    ]},
  {"section":"fi-havukkalammen-kylasauna-kontiolahti","name":"Havukkalammen kyläsauna","code":"276","address":"Havukkavaarantie 7b, 81235 Lehtoi","website":"https://www.selkie.fi/wp-content/uploads/2026/03/Havukkalammen_sauna_ohjeet.pdf","environment":"mixed",entries:[
      // Current exact association single wood/off-grid10 sauna and changing/wood gas heater; independent state completed whole sauna site improvements report
      // https://maaseutuverkosto.fi/sv/projekt/havukkalammen-kylasauna-alueen-kunnostus-2/ digest 1e4bdb6372b9c1133f645768559a71b038be7829c0473720521bc7ab21864b3e one
      // existing sauna/dock/compost WC/shelter. Stored usage PDF404 held, not relied upon. Preserve private booking/occasional public and no availability.
      {"url":"https://www.selkie.fi/kylasauna/","sectionId":"fi-havukkalammen-kylasauna-kontiolahti","checkedAt":"2027-01-01T17:14:00.000Z","digest":"2d898fa2f7edafa6d6a35d3d13af709a907a369680efd36f1e3dd2bc88a6f79d","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Havukkalammen nykyisessä sähköttömässä kyläsaunassa ja sen pukutilassa ei ole itsenäistä sisäkuntosalia. Muut kylän ulkoilu- ja retkeilypalvelut ovat erillisiä.","hotTub":"Havukkalammen nykyisessä kyläsaunassa ei ole erillistä lämmintä poreallasta. Uiminen tapahtuu lammessa."}},
      // Current direct exact one off-grid sauna/kammari and self-service carry-water/wood, detailed current actual PDF (different official Feb2026 path) and previously
      // native state completed whole sauna site scope https://maaseutuverkosto.fi/sv/projekt/havukkalammen-kylasauna-alueen-kunnostus-2/
      // SHA1e4bdb6372b9c1133f645768559a71b038be7829c0473720521bc7ab21864b3e. https://www.selkie.fi/wp-content/uploads/2026/02/Havukkalammen_sauna_ohjeet.pdf SHA
      // 96fd0f97f59c9695cbe1edbac2a8d336a98827a195e93847b7bbac337b04e73a
      {"url":"https://www.selkie.fi/kylasauna/","sectionId":"fi-havukkalammen-kylasauna-kontiolahti","checkedAt":"2027-01-01T18:50:00.000Z","digest":"2d898fa2f7edafa6d6a35d3d13af709a907a369680efd36f1e3dd2bc88a6f79d","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Selkien Havukkalammen sähköttömässä omatoimisessa kyläsaunassa ja sen pukutilassa ei ole kahvilapalvelua. Saunan lämmitys, pesuvesi ja oma varustus hoidetaan ohjeen mukaan; muut kylän palvelut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-simpukka-sauna-tuuri","name":"Simpukka-sauna","code":"010","address":"Riihontie 200, 63610 Tuuri","website":"https://en.tuuriresorts.fi/about-1","environment":"mixed",entries:[
      // Current exact named standalone sauna12, showers and gender changing, separate nearby event rooms and separately rented tub; current operator public
      // https://www.tuuriresorts.fi/about-1 digest a0bbc87e2a62a9fb267b0e3bb82d71838d94d11196a71aff2e346a2bef37afac; municipal current same Tuuri public winter sauna
      // https://www.alavus.fi/fi/vapaa-aika/liikunta/talviliikunta/avantouinti.html digest 5daf9d08a1430050374580122dc5073eaba4d836655b0d5001b0ebafb8a2e072. Preserve
      // separate resort/lodging and existing warm tub.
      {"url":"https://www.tuuriresorts.fi/kokous-ja-juhlatilat","sectionId":"fi-simpukka-sauna-tuuri","checkedAt":"2027-01-01T17:14:00.000Z","digest":"ca4e4cab3a6969d31f73ca0100c9c92540ec5109a3a89caba7e9794f725c9831","scoped109Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Tuuri Resortsin nykyisen Simpukka-savuaromisaunan omassa sauna-, suihku- ja pukutilakokonaisuudessa ei ole itsenäistä sisäkuntosalia. Lomakylän muut tilat ja aktiviteetit ovat erillisiä."}},
    ]},

  {"section":"fi-zoolandian-savusauna-lieto","name":"Zoolandian savusauna ja lankkusauna","code":"423","address":"Eläintarhantie 51, 21360 Lieto as.","website":"https://zoolandia.fi/savusauna/","environment":"mixed",entries:[
      // Current native owner homepage explicitly public winter sauna Wed/Thu with cafe and pancake cafe operation; same current exact sauna own
      // https://zoolandia.fi/savusauna/ digest b69dfd45882aaecaaf4772a10f03532566a4e0f33bd614109b8242d9e9b24843 and exact current info https://zoolandia.fi/info/ digest
      // 9eb10655c676b0347a158a8a61eea924faa37fa40fc6606900910e50154a0bed season Nov4–Mar25; actual dedicated cafe and food https://zoolandia.fi/ravintola/ digest
      // 20401fba60cac16b2dbabf705c8e7f8b270797df3b752824e470b1a800adbb30. No private lounge or summer admission inference.
      {"url":"https://zoolandia.fi/","sectionId":"fi-zoolandian-savusauna-lieto","checkedAt":"2027-01-01T17:23:00.000Z","digest":"d1ec543ad580cddf93960950f1f6ad977889bc7f693707fb3b526e6c91d6b273","scoped110Positive":true,"positiveProofThrough":"2027-03-25","amenities":{"cafe":true},"amenityNotes":{"cafe":"Zoolandian yleisösaunojen talvikaudella 4.11.2026–25.3.2027 on normaalisti avoinna myös kahvila ja lettukahvila keskiviikkoisin ja torstaisin saunavuorojen yhteydessä; ne sulkeutuvat noin puoli tuntia ennen saunaa. Lettukahvilaan ei tarvita huvipuiston sisäänpääsymaksua. Ei tietoa kesän aukiolosta tai tarjoilun sisältymisestä saunalippuun."}},
    ]},
  {"section":"fi-honkalinna-sauna-vuokatti","name":"Honkalinna sauna","code":"765","address":"Suvikkaantie 8, Vuokatti","website":"https://vuokattibooking.fi/es/servicios/sauna-de-honkalinna","environment":"mixed",entries:[
      // Regional exact current Hotel Aateli gym in separate Suvikkaantie6, while public Honkalinna sauna/pool at Suvikkaantie8 is current owner
      // https://vuokattibooking.fi/en/services/honkalinna-sauna digest fcd14b36f87b40c9f13d67ea676de62eecd9fad02b745d3c20cca8313d1c6f97. Regional exact separate booking
      // operator https://vuokatti.fi/yritys/vuokatti-booking/ digest 17370971ba46e1e90a3f787290e392b23df5eea90b33373ac94b1aae31aa23dd. Independent owner-listed
      // neighbouring hotel separate gym https://www.nettimokki.com/vuokatti/lomahuoneisto-kivilinna-vuokatti/52403/ digest
      // a0cfd4b208ede4d3c9422fa81f06679f4af139a86ebacd1d0b98e10e0f1e1815. No hotel access/price/hotTub inference.
      {"url":"https://vuokatti.fi/aktiviteetti/kuntosali-ja-jumpat/","sectionId":"fi-honkalinna-sauna-vuokatti","checkedAt":"2027-01-01T17:37:00.000Z","digest":"00099aa4636b2ea90e073d6a8b71ef44bf9519910bac6f9e8935a21aa6cdcb24","scoped110Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Honkalinnan yleisen panoraamasaunan ja ulkoaltaan käyntiin ei kuulu itsenäistä sisäkuntosalia tässä saunarakennuksessa. Hotel Aateli Lakesiden erillinen kuntosali sijaitsee Suvikkaantie 6:ssa; tarkista sen omat käyttöehdot."}},
      // Exact native current public sauna + single outdoor winter ice pool. Current regional operator property inventory names three separate lodging buildings and one Honkalinna sauna + pool:
      // https://vuokatti.fi/paikka/vuokatti-suites/ SHA e7e61948c9f5e9bc7902e8fe99d176514564d92ce647fc00c796c3717742ed1b, independently corroborated current common property inventory (Etuovi hc6938 SHA dc6a978da38b48758ebb32282f244719e8bb1f9012224b5cd1db2307e84be34d).
      // Current exact private group separate Honkatupa meeting room native https://vuokattibooking.fi/p/91/sauna-ilta-honkalinna-saunalla SHA329cd05826717dcdf4dd2744ec8b40ee401e8704829248f609ecd5dc5ce5f232. No transfer or lodging scope.
      {"url":"https://vuokattibooking.fi/palvelut/honkalinna-sauna","sectionId":"fi-honkalinna-sauna-vuokatti","checkedAt":"2027-01-01T23:00:04.316Z","digest":"162ec3bf04efac3eb95f1e7f1841277e7f4f88d43bb23d8597fd04546e567b6d","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"hotTub":false},"amenityNotes":{"hotTub":"Honkalinnan tavalliseen yleiseen panoraamasauna- ja ulkoallaskäyntiin ei kuulu erillistä lämmintä poreallasta. Saunan edustalla on yksi ulkouima-allas, joka toimii talvella avantoaltaana. Erillinen Honkatupa, huoneistojen omat tilat ja muut alueen palvelut eivät kuulu tähän rajaukseen. Altaan tarkkaa lämpötilaa ei ole vahvistettu."}},
    ]},

  {"section":"fi-saunaravintola-flou-tampere","name":"Saunaravintola FLOU","code":"837","address":"Jalkasaarentie 7, 33230 Tampere","website":"https://www.flousauna.fi/sauna/","environment":"indoor",entries:[
      // Current native public owner same floating boat winter shared fireplace lounge; exact public sauna https://www.flousauna.fi/sauna/ digest
      // f3b41a1410c06418fa1b24b9b40f3d657bec7ea765b46020232be59e096028d4 and municipality approved same vessel dedicated cooling terraces and fireplace room plan
      // https://tampere.cloudnc.fi/download/noname/%7Bba8d0db8-48e6-4b06-9d47-5dee0b679c86%7D/8324108 SHA
      // 0c4690b1f715f42c77ab72bca3a77313c4b20ed109a95074751eb5cd4baa0cff. No private Premium tub or operating-time guarantee.
      {"url":"https://www.flousauna.fi/","sectionId":"fi-saunaravintola-flou-tampere","checkedAt":"2027-01-01T17:50:00.000Z","digest":"b4af02d171afdec54befc9615703afc0ad4e477935bb3f0465d0ae510eedec3a","scoped111Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"FLOU:n yhteisessä yleisessä saunapalvelussa on oleskeluun tarkoitettu takkahuone/lounge sekä saunojen vilvoitteluterassit. Kelluva kohde on talvella Pyynikin Rosendahlin laiturissa ja kesällä Ratinassa; tarkista kauden sijainti ja palvelut toimijalta. Erillinen yksityinen Premium-oleskelutila ei sisälly tähän väitteeseen eikä istumapaikkoja taata."}},
      // Exact current same floating sauna and public lounge; complete municipal approved physical layout of sauna/restaurant/terraces/support and current operator same
      // vessel in winter/summer. https://www.flousauna.fi/ SHA b4af02d171afdec54befc9615703afc0ad4e477935bb3f0465d0ae510eedec3a;
      // https://tampere.cloudnc.fi/download/noname/%7Bba8d0db8-48e6-4b06-9d47-5dee0b679c86%7D/8324108 SHA
      // 0c4690b1f715f42c77ab72bca3a77313c4b20ed109a95074751eb5cd4baa0cff
      {"url":"https://www.flousauna.fi/sauna/","sectionId":"fi-saunaravintola-flou-tampere","checkedAt":"2027-01-01T18:05:00.000Z","digest":"f3b41a1410c06418fa1b24b9b40f3d657bec7ea765b46020232be59e096028d4","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"FLOU:n nykyisessä kelluvassa yleisessä saunapalvelussa ei ole itsenäistä omatoimiseen harjoitteluun tarkoitettua kuntosalia. Saunat, vilvoittelu- ja oleskelutilat sekä ravintola ovat erillisiä saunapalveluja. Alueen muut ulkoliikuntamahdollisuudet ja erillinen yksityinen Premium eivät kuulu tähän arvioon."}},
    ]},

  {"section":"fi-vanai-bastu-hameenlinna","name":"Vanai Bistro & Bastu","code":"109","address":"Mensanaukio 4, 13200 Hämeenlinna","website":"https://vanai.fi/sauna-ja-poreet/","environment":"mixed",entries:[
      // Exact current owner detailed sauna support scope explicitly no other lounge room in detached building + public sauna route and municipal exact physical
      // sauna/property corroboration. https://vanai.fi/saunaetiketti-yleinen/ SHA 238febe7ace0b56df218659843c7a144fae94828fd2ec6ce4a4c406b954d920a;
      // https://www.hameenlinna.fi/matkailukohteet/vanai-sauna/ SHA 849f3426b6b3104cb47a2913431dbb487ea8aaec6cf9f6bac1e51a07d5ad5207;
      // https://www.hameenlinna.fi/en/matkailukohteet/vanai-bistro-bastu-restaurant/ SHA 16ac0b509081163e4e6c9ab383fe9cc4870b23be847fcf996654bb56a25e076c
      {"url":"https://vanai.fi/sauna-ja-poreet/","sectionId":"fi-vanai-bastu-hameenlinna","checkedAt":"2027-01-01T18:05:00.000Z","digest":"472e4c549deb1c26083a33fee9ac8b9e639a613996d8e4730a89bb2ebae168b2","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Vanain yleisen rantasaunan erillisessä saunarakennuksessa ei ole erillistä omatoimista kuntosalia. Ravintolan tiskiltä saa pukukaapin avaimen ja saunan tukitilat ovat pukutilat, suihkut ja saunatila. Tämä ei koske erillisiä ravintola- tai muita alueen liikuntapalveluita; yksityisten saunapakettien poreammeen käyttöehto säilyy erillisenä."}},
      // Current exact owner distinguishes Bistro/ravintola and summer bar
      // terrace coffee/snacks from a dedicated ordinary cafe operation.
      // https://vanai.fi/ravintola/ SHA b14984da32bb22e4dbc929ee96d377dba01843cc0cae5fca95149a972e6fb94d
      // https://vanai.fi/baari/ SHA d06df94557d4c77c4a455055bd97b9d67083f185cdf3864aef0969d6efd831a9
      // Current city tourism confirms same named bistro/bar/sauna property:
      // https://www.hameenlinna.fi/en/matkailukohteet/vanai-bistro-bastu-restaurant/ SHA 16ac0b509081163e4e6c9ab383fe9cc4870b23be847fcf996654bb56a25e076c
      {url:"https://vanai.fi/ravintola/",sectionId:"fi-vanai-bastu-hameenlinna",checkedAt:"2027-01-01T18:05:00.000Z",digest:"b14984da32bb22e4dbc929ee96d377dba01843cc0cae5fca95149a972e6fb94d",withdrawVanaiRestaurantCafe:true},
    ]},
  {"section":"fi-saunaravintola-kaarna-kaarina","name":"Saunaravintola Kaarna","code":"202","address":"Uimarannantie 58, 20780 Kaarina","website":"https://saunaravintolakaarna.fi/sauna/","environment":"mixed",entries:[
      // Current exact completed city-owned joint single-storey sauna and restaurant building, independent restaurant fitting supplier current built scope, current
      // operator rooms/public entrance, current distinct city outdoor gym official PTV.
      // https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/kulttuuripalvelut/prosenttiperiaatteen-taidehankkeet/hovirinnan-rantasauna SHA
      // 46a92d92c7d707a26e90db89d441e2edd7dfa30ce3d55f9ab9b0dbe85709f0f2; https://restatop.fi/ajankohtaista/saunaravintola-kaarna SHA
      // 11d9ca6d31515bcff16bce4b047031513f2d2633e7a5db1fa10105f8e3a156c3; https://saunaravintolakaarna.fi/tilat/ SHA
      // cbc6f35dfc87920222d22c57d69e0f4e5eb8b05df2487e2981349580b80a482a;
      // https://www.suomi.fi/palvelut/palvelupiste/hovirinnan-rantapuiston-ulkokuntoilulaitteet-kaarinan-kaupunki/a7adf40b-702e-4384-9c2a-428895b4ae84 SHA
      // 8119881fb9fb3385aaeaed5be5f457628b151db0a12550978a4db408d5d39232
      {"url":"https://saunaravintolakaarna.fi/sauna/","sectionId":"fi-saunaravintola-kaarna-kaarina","checkedAt":"2027-01-01T18:05:00.000Z","digest":"e9ddd6727b922c069ec3815360d95999882059551b761014870743148663007a","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Kaarnan omassa saunaravintolarakennuksessa ja saunapalvelussa ei ole erillistä omatoimista kuntosalia. Hovirinnan erilliset kaupungin ulkokuntoilulaitteet sijaitsevat Uimarannantie 33:ssa; tämä on eri palvelupaikka kuin saunaravintola Uimarannantie 58. Ulkoilu- ja uintipalvelut säilyvät erillisinä."}},
    ]},
  {"section":"fi-flamingo-spa","name":"Spa & saunamaailma","code":"092","address":"Tasetie 8, 01510 Vantaa","website":"https://www.flamingospa.fi/en/home-2/sauna-and-treatment-world-for-adults/","environment":"indoor",entries:[
      // Exact current distinct full public ticket/service inventory and current floor location same operator; current Jan4 2027 separate Wellness guided programme and
      // independent same mall named ELIXIA operator and mall registry separate business. https://www.flamingospa.fi/en/info/contact-information/ SHA
      // 883c74d455c2c2003b44e68e9dd05b1d9e258da90d7738431f6db9f59a4d710b; https://www.flamingospa.fi/uutinen/liikuntapalvelumme-uudistuvat-4-1-2027-alkaen/ SHA
      // 0b8573bb71cc8d994bc0b621f57cd4625c96ecf91c5de78859302e5b1eb66d3d; https://www.elixia.fi/kuntosali/vantaa/flamingo SHA
      // 43aad31eedf24e2668cb5798114ae66e6554b1634e042f944a9ff754070d5c12; https://jumbo.fi/en/stores/stores/elixia/ SHA
      // ba7f6643f144f25ce5280569cffb3919f5998342c84970cae94d3aa754bb0845
      {"url":"https://www.flamingospa.fi/","sectionId":"fi-flamingo-spa","checkedAt":"2027-01-01T18:05:00.000Z","digest":"3c78f555ef46364020a4724ac0fec76c7773edd33e91bef549612baac353849b","scoped112Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Flamingon aikuisten Spa- ja saunamaailmaan ei kuulu erillistä omatoimiseen kuivaharjoitteluun tarkoitettua kuntosalia. Ohjatut ja virtuaaliset vesiliikunta- ja joogatunnit sekä muu hyvinvointiohjelma ovat eri palveluja. Samassa kauppakeskuksessa on erillinen ELIXIA Flamingo -kuntokeskus; kuntokeskus ei ole tämän kylpyläalueen kuntosali eikä tässä väitetä sen sisältyvän kylpylälippuun."}},
    ]},

  {"section":"fi-valasrannan-talviuintipaikka","name":"Valasrannan talviuintipaikka","code":"636","address":"Valasrannantie 363, 21900 Yläne","website":"https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/","environment":"outdoor",entries:[
      // Exact current actual full VPK sauna building rental inventory and current public winter season, same regional property/sauna and municipality official winter
      // identity and separate public sports facilities in adopted 2025–32 map. https://www.valasranta.fi/ SHA
      // f9d0b802cbfe0e6a5fff89e603ec3797236894f1074ef8b953f105cbd7366d50; https://www.visitpyhajarviseutu.fi/tilaussaunat/ SHA
      // 6c0f22d957ee66da370a3c911683e5466c318094e7393021a09e82e41bc2a553; https://www.poytya.fi/voi-hyvin/liikunta/talviuintipaikat/ SHA
      // 263788cad1db3f7a2c45a5416ec2b5f72cac8a5b77cbc2bf7508c64c6fa0b58d; https://www.poytya.fi/client/poytya/userfiles/liikuntapaikkasuunnitelma-2025-2032.pdf SHA
      // c1b1bf241162a26057afffebcbfb9c9d2f3293aeb59cfaf4c48c3b2b2c1635d0; https://www.poytya.fi/voi-hyvin/liikunta/muut-liikuntapaikat/ SHA
      // beac9ba34973e055bde30881ee46346252b5fa1137fcf1f0844c5a13d1b5e50b
      {"url":"https://www.valasranta.fi/tilavuokraus/","sectionId":"fi-valasrannan-talviuintipaikka","checkedAt":"2027-01-01T18:20:00.000Z","digest":"7874ac6c8f6600120e4aba857d3e0205a1abbaed5f30ce6738323581f78726b1","scoped113Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Valasrannan talviuinnin omassa rantasaunassa ei ole erillistä omatoimiseen harjoitteluun tarkoitettua kuntosalia. Rantasaunalla on pukuhuoneet, pesu- ja WC-tilat, laituri ja katettu terassi sekä vieressä erillinen takkatila. Muut tanssi- ja mökkitilat eivät kuulu tähän arvioon.","hotTub":"Valasrannan nykyiseen yleiseen talviuintisaunaan ei kuulu erillistä lämmintä poreallasta. Saunasta pääsee järven luonnonveteen; muut erilliset alueen rakennukset ja yksityisvaraukset eivät kuulu tähän arvioon."}},
    ]},
  {"section":"fi-merry-camping-avantosauna-merikarvia","name":"Merry Camping avantosauna","code":"484","address":"Palosaarentie 67, Merikarvia","website":"https://merikarvia.fi/en/vapaa-aika-ja-hyvinvointi/ulkoilu/ulkoliikuntapaikat/","environment":"mixed",entries:[
      // Exact current organiser ordinary winter public single mixed sauna, current same independently enumerated resort shore buildings, official municipal same site
      // summer/winter offer and national Camping current independent complete sauna support, separate Rysä municipal gym. https://merrycamping.fi/ SHA
      // 30cc51d0a1ff6dee2a8bc6e42b3f2778c3d59d7cfa323a24eb0738b5816fa83c; https://merikarvia.fi/matkailijalle/majoitu-nauti/majoitu/merrycamping-leirintaalue/ SHA
      // 84eeac4e205741d1dea108c18502faf649fc70825f32598f929eb83df03f0471; https://camping.fi/leirintaalueet-ja-lomakylat/merry-camping/ SHA
      // d158f78a8b88a9bc91fdd200e07e5d10252935cdebcf8181842d59a632eb3c7e; https://merikarvia.fi/vapaa-aika-ja-hyvinvointi/liikuntatilat/sisaliikuntatilat/ SHA
      // 41c50538dc7739f7413bd483a9cf9e0e17e0d07b1d3bcb009e0ff66b0c040fcb; https://merikarvia.fi/vapaa-aika-ja-hyvinvointi/ulkoilu/ulkoliikuntapaikat/ SHA
      // c341d36fd313043ec937ba56a6ee642c57e8501b7e501ce16ce058c5ebd35774; https://merikarvia.fi/wp-content/uploads/2026/01/matkailupalvelut1_messu_2026p.pdf SHA
      // cb6dcad26da3cef952dfd55b6745cb27ec020bd6844a8505326fdc4608c59687
      {"url":"https://merikarvianlukko.sporttisaitti.com/avantouinti/","sectionId":"fi-merry-camping-avantosauna-merikarvia","checkedAt":"2027-01-01T18:20:00.000Z","digest":"7942c35c6abf160372a7059a6a0c2e41ba023f209dc36f8be69777b3d46dd46b","scoped113Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Merry Campingin Merikarvian Lukon järjestämän yleisen talviuinnin saunapalvelussa ei ole erillistä omatoimikuntosalia: käytössä on yksi sekasauna ja erilliset pukuhuoneet. Rysän kunnallinen kuntosali on Onnentie 1:ssä. Leirintäalueen muut palvelut ja ulkoliikunta eivät kuulu tähän arvioon.","hotTub":"Nykyisellä yleisellä talviuintivuorolla Merry Campingin rantasaunassa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä; tieto ei koske erillisiä mökkejä tai muita tilaussaunoja."}},
      // Current exact operator services explicitly place ordinary cafe/bar/shop/restaurant at reception, distinct shore sauna. Current Camping association complete layout corroborates reception restaurant
      // https://camping.fi/leirintaalueet-ja-lomakylat/merry-camping/ SHA d158f78a8b88a9bc91fdd200e07e5d10252935cdebcf8181842d59a632eb3c7e.
      // Current exact own separate shore physical electric building (two 6-person units, own shore and private wood sauna) https://kauppa.merikarvia.fi/fi_FI/vuokrattavat-tilat/merrycamping-sahkosauna-2deleted SHA 2c54fad560a61a319a519dfb08af72f0f9fcaea62890308b871cd4ff47d39767;
      // winter ordinary site support https://shop.merrycamping.fi/fi_FI/leirinta/caravan-paikka-sahkolla-talvi SHA 050855b85046d7656a64571263cd6c2a039273563cc74f2ffda0b376bf10ef6a.
      // Preserve separately operated reception/campsite and private services; no claim about nearby opening hours.
      {"url":"https://merrycamping.fi/palvelut/","sectionId":"fi-merry-camping-avantosauna-merikarvia","checkedAt":"2027-01-01T21:32:38.622Z","digest":"93870bff4581dadb86bc35a24f050b476253046038edd0912fd1796957b203bc","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Merry Campingin Merikarvian Lukon järjestämän yleisen talviuintisaunan omassa rantasaunarakennuksessa ei ole varsinaista kahvilaa. Leirintäalueen myymälä, ravintola, kahvila ja baari ovat vastaanoton yhteydessä erillisinä kausipalveluina; tarkista niiden ajantasainen aukiolo erikseen."}},
    ]},
  {"section":"fi-toijalan-sataman-sauna-akaa","name":"Toijalan sataman sauna","code":"020","address":"Kangassaarentie 14, 37800 Akaa","website":"https://gopark.fi/talvisauna/","environment":"indoor",entries:[
      // Exact current owner five differentiated sauna units and whole area inventory with separate outdoor exercise; municipality current named completed saunakylä and
      // separate dry gyms; independent YLE witnessed 2025 construction and operation continuity established current. No expired autumn clock claims. https://gopark.fi/
      // SHA 9427ca38a510c54a44acf9cffda3c423017599bbbef2fb800c346e730057f686; https://gopark.fi/yhteystiedot/ SHA
      // 81a3c55f49e7c11ff46edf8d8a2d58456dd64ff6d79ce984deef2ac287400e5e; https://akaa.fi/tee-ja-viihdy/liikunta/ulkoliikuntapaikat/uimarannat/ SHA
      // b24b093c20f2483cb9915a96d8c7bff6b4b3453639235b467943c1785e9fd2dd; https://yle.fi/a/74-20159839 SHA
      // 7646a8fd54d65009a1c3903ddae4d82db8f99ceca020eaf26f3c7e183db69a60; https://akaa.fi/tee-ja-viihdy/liikunta/sisaliikuntapaikat/kuntosalit/ SHA
      // e8fe9ec31231c3e5e5e5b8204f06fbc04f4d84fa59a0eb9c05ba107df9c5c9d0
      {"url":"https://gopark.fi/saunat/","sectionId":"fi-toijalan-sataman-sauna-akaa","checkedAt":"2027-01-01T18:20:00.000Z","digest":"3978191c0a513f06bb7ef4b9fab791088131703019f80093eaccd87968e51242","scoped113Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"GoParkin Toijalan Sataman nykyisessä yleisessä saunakylässä ei ole erillistä omatoimikuntosalia. Saunat, allas- ja terassialue sekä ohjatut saunapalvelut ovat erillisiä. Muut ranta-alueen ulkoilu- ja liikuntapalvelut sekä kaupungin kuntosalit eivät kuulu tähän arvioon."}},
    ]},

  {"section":"fi-arajarven-sauna-akaa","name":"Arajärven sauna","code":"020","address":null,"website":"https://www.vaaramaa.com/","environment":"indoor",entries:[
      // Current exact complete municipal self-heat shore sauna building inventory, exact current operator public scope and independent recent on-site Rotary property
      // tour and separately named public gyms. https://akaa.fi/tee-ja-viihdy/liikunta/ulkoliikuntapaikat/uimarannat/ SHA
      // b24b093c20f2483cb9915a96d8c7bff6b4b3453639235b467943c1785e9fd2dd; https://www.vaaramaa.com/about-3 SHA
      // f6ecca97524c401ff7283e8eb6af23c29722ea2d30ba4e702ce24eaa66ae8b53;
      // https://rotary.fi/akaa/ajankohtaiset/27-10-vierailu-arajarven-majalla-nolla-cabins-matkailukonseptiin-tutustumassa/ SHA
      // f7f43e774239c547453c74ff35c00efe85a28cd202ab47de99c26438136090d5; https://akaa.fi/tee-ja-viihdy/liikunta/sisaliikuntapaikat/kuntosalit/ SHA
      // e8fe9ec31231c3e5e5e5b8204f06fbc04f4d84fa59a0eb9c05ba107df9c5c9d0
      {"url":"https://www.vaaramaa.com/","sectionId":"fi-arajarven-sauna-akaa","checkedAt":"2027-01-01T18:35:00.000Z","digest":"4183cbb0f36dafa56299f32e38868845edb2e15ae2749521c64bf2604ca85a64","scoped114Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Arajärven yleiseen rantasaunapalveluun kuuluvat kolme rantasaunaa ja pukutilat, ei erillistä omatoimikuntosalia. Retkeilyreitit, Maja ja muut erilliset rakennukset eivät kuulu tähän arvioon.","hotTub":"Arajärven kolmen julkisen rantasaunan ja niiden nykyiseen omatoimiseen rantasaunapalveluun ei kuulu erillistä lämmintä poreallasta. Saunat sijaitsevat järven rannalla; erilliset majoitukset, Maja ja yksityisvaraukset eivät kuulu tähän arvioon."}},
    ]},
  {"section":"fi-mansikkakari-taivassalo","name":"Mansikkakari","code":"833","address":"Mansikkakarintie, 23310 Taivassalo","website":"https://www.taivassalo.fi/vapaa-aika/liikunta/ulkoliikuntapaikat","environment":"outdoor",entries:[
      // Exact current municipal standalone sauna-building full booking equipment and winter public owner program, current complete separate main camp product and
      // separately named municipal indoor/outdoor gyms. Independent scout property description corroborates same full detached rooms before municipality acquired site;
      // independent published municipal 2025 demolition procurement identifies obsolete villas, not continuing sauna. No reliance on inaccessible parish pages.
      // https://www.taivassalo.fi/ajankohtaista/mansikkakarissa-avantouintia-talvikaudella SHA 5bba5e0c3f98361e694b90acdd9f163d92339adb9124ad9b996729cd8a9dc350;
      // https://verkkokauppa.taivassalo.fi/tuote/mansikkakarin-leirikeskus/ SHA d8c3e27b2302daf081b78ec7bf16efa631303d0aec8891a79b8867e6ad413f27;
      // https://fi.scoutwiki.org/Mansikkakari SHA d960a99c6cc0a9fcdbf2a14c7cc5ff43584a07321f110d9ddffc021ad3ecd36a;
      // https://www.taivassalo.fi/vapaa-aika/liikunta/kuntosali SHA cf9b1758adbcbef5c2eb1f28b3bef44bf809a17a4d7a1159fe961de1a885e6f7;
      // https://www.taivassalo.fi/vapaa-aika/liikunta/ulkoliikuntapaikat SHA eebe98028fc52d1a6cbd9df8a267eb683b05c4234590816e29e34f13b254b430;
      // https://www.mercell.com/en/tender/249889722/taivassalon-kunta-tekninen-toimi-mansikkakarin-rakennusten-purku-tender.aspx SHA
      // 4a6534f45517ad8592ad24b71976c4645bd90549b4a367f25c201b91255618bd
      {"url":"https://verkkokauppa.taivassalo.fi/tuote/mansikkakarin-saunarakennus/","sectionId":"fi-mansikkakari-taivassalo","checkedAt":"2027-01-01T18:35:00.000Z","digest":"ed4c6debffc42737852e6faafa34e48b077b0e615cd425be4fe960227799cc28","scoped114Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Mansikkakarin yleisen talviuintisaunan erillisessä saunarakennuksessa ja sen tavallisessa talviuintipalvelussa ei ole omatoimikuntosalia. Kunnan liikuntahallin kuntosali ja Toivon puiston ulkokuntosali ovat erillisiä.","hotTub":"Mansikkakarin erillisessä nykyisessä yleisessä talviuintisaunassa ei ole erillistä lämmintä poreallasta. Saunarakennuksessa on sauna, suihku ja pukuhuoneet; uimapaikka on luonnonvedessä. Muut leirikeskuksen tilat ja yksityisvaraukset eivät kuulu arvioon.","cafe":"Mansikkakarin erillisen talviuintisaunarakennuksen varusteluun kuuluu omatoimikäyttöön tarkoitettu kahvinkeitin, jääkaappi ja mikroaaltouuni, ei erillistä kahvilapalvelua. Leirikeskuksen erillinen keittiö ja majoitustilat eivät kuulu arvioon."}},
    ]},

  {"facility":"fi-tommolansalmen-rantasauna-mantyharju","section":"fi-tommolansalmen-sahkorantasauna-mantyharju","name":"Tommolansalmen sähkölämmitteinen rantasauna","code":"507","address":"Kouvolantie 2216, 52700 Mäntyharju","website":"https://www.tommolansalmi.fi/vanha_sivusto/sauna_en.html","environment":"mixed","reservationOnly":true,entries:[
      // Exact current active operator separate electrically heated two-rental-room shore sauna and expressly own sauna terrace refreshments during sauna; current
      // independent regional tourism confirms same named resort and separate rentable shore saunas. No reliance on inaccessible regional secondary page, no drop-in or
      // seating promise. https://www.visitmikkeli.fi/palvelut/tommolansalmen-camping-alue SHA c62ae6905843222420daa926c14be30cef7aaf87ca4ebec88562d30b19ab53fa
      {"url":"https://www.tommolansalmi.fi/palvelut/lomakeskuspalvelut/rantasauna/","sectionId":"fi-tommolansalmen-sahkorantasauna-mantyharju","checkedAt":"2027-01-01T18:35:00.000Z","digest":"2e928caad657dae871dc237de0cce1230a0039ef9ba933ba397ba8d841485e05","scoped114Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Tommolansalmen erikseen varattavan sähkölämmitteisen rantasaunan asiakkaat voivat saunomisen välissä viettää aikaa ja nauttia omia virvokkeita saunan ulkoterassilla. Tieto koskee varatun rantasaunan terassia, ei yleistä sisäloungea, erillistä puusaunaa tai camping-alueen muita palveluja."}},
      // Current owner exact two electric rental sauna rooms, own shower/WC per room and sandy shore/pier, terrace. Current owner mandatory rules separate cafe/restaurant, sauna areas and camping https://www.tommolansalmi.fi/asiakasinfo/saannot/ SHA 2dac56d7ae5eeafe9368d662dc0c3f74ebf73f0ccddaa6f7fe42933d99cc244f. Independent Antti Henttonen June2023 actual full facility report same two electric rooms, shower end, sandy shore/pier and distinct wood sauna https://leirintaopas.fi/etela-savo/luonnollinen-tommolansalmi SHA d9d390303daf085850df4cead4656ad332eef3ac1f11ada3e564dfdbae0e0510 at 01:57:15.530Z. Preserve electric own terrace, no rate/current seat claim, no tower or lake depth.
      {"url":"https://www.tommolansalmi.fi/palvelut/lomakeskuspalvelut/rantasauna/","sectionId":"fi-tommolansalmen-sahkorantasauna-mantyharju","checkedAt":"2027-01-02T01:57:12.256Z","digest":"63c68183cf5eff472b9bb972a7374e0f14ed059df10e3a4a15d1156eae2f6a3c","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Tommolansalmen erikseen vuokrattavan sähkölämmitteisen rantasaunan kahdessa saunaosastossa, niiden suihku- ja wc-tiloissa ja omalla terassilla ei ole kuntosalia. Läheiset camping- ja ulkoilupalvelut ovat erillisiä.","hotTub":"Tommolansalmen sähkölämmitteisen vuokrattavan rantasaunan omassa sauna-, suihku- ja wc-kokonaisuudessa sekä sen nimetyn hiekkarannan ja laiturin yhteydessä ei ole erillistä lämmintä poreallasta. Korpijärven luonnonvesi ja muut majoitus- tai saunapalvelut ovat eri asia."}},
    ]},

  {"section":"fi-turarannan-rantasauna-eura","name":"Turarannan rantasauna","code":"050","address":"Etelärannantie 239, Turajärvi","website":"https://www.eura.fi/kulttuuri-ja-vapaa-aika/luonto-ja-ulkoilu/rantasaunat-ja-uimarannat/","environment":"mixed",entries:[
      // Exact 2023 municipal comparative official p1 names Turaranta jumping pontoon vs Vähäjärvi fixed tower; 2024 independent state first-hand completed Vähäjärvi
      // only deep enough confirms specific tower, current 14 Oct2026 adopted maintenance no major investments and Turaranta exact stove/terrace only, independent
      // firsthand 2025 confirms jumping pier. No winter Kiperi transfer. https://www.eura.fi/wp-content/uploads/2023/06/euran_kesa_2023.pdf SHA
      // 9015379284e03835ee0ec9e787df708ce849360c828e68900d430569703a6379;
      // https://maaseutu.fi/tarina/sukellus-syviin-vesiin-toi-vahajarven-rantasaunan-hyppytornin-takaisin/ SHA
      // aa72930eced68c2a68645bf74232119fa755fc6d795af98cd5fbd8870a2a273d; https://www.hagerlund.net/fi/node/4072 SHA
      // 67f582ff0d115abc4eb75819de4f9347dceb1d2e56d4c89e3c1211c475c61604
      {"url":"https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem","sectionId":"fi-turarannan-rantasauna-eura","checkedAt":"2027-01-01T18:50:00.000Z","digest":"c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"divingTower":false},"amenityNotes":{"divingTower":"Turarannan nykyisen uimaranta- ja rantasaunakohteen yhteydessä ei ole kiinteää hyppytornia. Vuoden 2023 kunnan kuvauksessa Turarannalla on hyppyponttoni, ja Vähäjärven kiinteä hyppytorni on erillinen. Kunnan 14.10.2026 katsaus kuvaa Turarannassa kiukaan vaihdon ja terassin huollon, ei uutta hyppytornia. Ponttonin nykyistä käytettävyyttä ei taata."}},
      // Same exact current municipal site and 2026 stove/terrace upkeep, independently completed actual 2025 room/shore inventory https://hagerlund.net/fi/euran-uimarannat/turarannan-uimaranta SHA 1bcb8e9aecf5d5f295cf75fc2499a40585e76345c8213d8f570166f6aa77b512; separate municipal sports locations verified 1.1.2027.
      {"url":"https://eura10.oncloudos.com/cgi/DREQUEST.PHP?id=2026414-8&page=meetingitem","sectionId":"fi-turarannan-rantasauna-eura","checkedAt":"2027-01-01T22:05:39.301Z","digest":"c53c5103e5a3017da0b5c3d5fbf7ff9620ad8b75ddfce11034e2105081964241","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Turarannan omassa rantasauna- ja uimaranta-alueen tavallisessa kesäkäytössä ei ole erillistä kuntosalia. Rannalla on pukukopit, käymälä, hyppylaituri, sauna ja grilli; kunnan muut kuntosalit ja liikuntapaikat ovat erillisiä.","hotTub":"Turarannan omassa rantasauna- ja uimaranta-alueen tavallisessa kesäkäytössä ei ole erillistä lämmintä poreallasta. Kunnan vuoden 2026 kohdekatsaus vahvistaa kiukaan vaihdon ja terassin huollon; järviuinti ja muu rannan toiminta ovat erillisiä."}},
    ]},
  {"section":"fi-pihlajasaaren-rantasauna-helsinki","name":"Rantasauna (Pihlajasaari)","code":"091","address":"Pihlajasaari, Helsinki","website":"https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari","environment":"indoor","reservationOnly":true,entries:[
      // Independent owner-attributed exact complete sauna single room/water pot/no shower/small changing and external ordered catering restaurant; current municipality
      // names same small self-heated south shore booked sauna, separately island restaurant/kiosk, ferry operator distinct. No reliance native inaccessible booking
      // endpoint or 2027 schedule. https://www.hel.fi/fi/kulttuuri-ja-vapaa-aika/ulkoilu-puistot-ja-luontokohteet/saaret/pihlajasaari SHA
      // 756b37fd125a360f27bebf7613f14ba23c3487cffc61f281a51035c38f346c9e; https://www.jt-line.fi/pihlajasaari/ SHA
      // 7d138b4077ca8b4875f7f0511df67df85d8ea29dc8e7279856d4a3cc07d51b53
      {"url":"https://saunat.co/saunatila/pihlajasaaren-rantasauna/","sectionId":"fi-pihlajasaaren-rantasauna-helsinki","checkedAt":"2027-01-01T18:50:00.000Z","digest":"850cb21d8e96277425e923111848791d8f20031c665de6ce8eae8daf7fd1de90","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Pihlajasaaren erikseen varattavassa pienessä puulämmitteisessä rantasaunassa ei ole omaa kahvilapalvelua. Saaren erillinen ravintola voi toimittaa tarjoiluja tilauksesta; asiakkaat voivat myös tuoda omat tarjoilunsa. Muiden saaripalvelujen aukioloa ei vahvisteta."}},
    ]},
  {"section":"fi-sotainvalidien-sauna-helsinki","name":"Sotainvalidien sauna","code":"091","address":"Länsiulapanpolku 29, Helsinki","website":"https://www.soke.fi/kesasaunat","environment":"indoor",entries:[
      // Exact current owner actual exhaustive standing inventory of single sauna/shower/change/terrace/own food fridge microwave/fireplace and external WC, own
      // snacks/drinks rules. Independent municipal exact historic property distinguishes separate club kitchen and sauna, neighboring association transfer identifies
      // same actual sauna+dock vs Veljesmaja. Current member same structure. No old or future time/fee claim. https://www.soke.fi/tietoa-mokkilaisille/sauna SHA
      // 6315bdd5bf72d0ab4ebe06ba0ecdb55c2ffebff817774790db618a25953aae5d; https://www.hel.fi/static/hkr/julkaisut/2007/siirtolapuutarhojen_vesihuolto_2007_5.pdf SHA
      // be026bcd63d96322d3524b1d4f7822e11c17535051add86f5ec3e50ef0ff7613; https://www.poliisimajalaiset.fi/lehti/pm2012.pdf SHA
      // e689817e5a3666cb59731497e780099d2e7d963788134a58f2f8c0eed0877f21
      {"url":"https://www.soke.fi/kesasaunat","sectionId":"fi-sotainvalidien-sauna-helsinki","checkedAt":"2027-01-01T18:50:00.000Z","digest":"32b0447847d111d363ded2dd4d4d0d0e65f962dc8efe2d9326ed118d931924f3","scoped115Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Länsiulapanniemen Sotainvalidien erillisessä 1952 valmistuneessa rantasaunassa ei ole omaa omatoimikuntosalia. Saunassa on yksi pukuhuone, pesuhuone ja vilvoitteluterassi; Veljesmaja ja muut mökkialueen rakennukset ovat erillisiä. Vuoden 2027 yleisövuoroja ei tällä tiedolla vahvisteta.","hotTub":"Sotainvalidien erillisessä rantasaunassa ei ole erillistä lämmintä poreallasta. Uimaan pääsee luonnonveteen laiturilta tai hiekkarannalta; tieto ei koske muita rakennuksia eikä vahvista vuoden 2027 saunavuoroja.","cafe":"Sotainvalidien rantasaunassa on omien eväiden ja juomien käyttöön jääkaappi, mikro ja takka eikä erillistä kahvilapalvelua. Erillinen Veljesmaja ja muut alueen palvelut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-varkauden-avantouintipaikka","name":"Varkauden avantouintipaikka","code":"915","address":"Wredenkatu, 78250 Varkaus","website":"https://varkaus.fi/fi/sivu/lajiliikunta","environment":"outdoor",entries:[
      // Current municipality and official tourism exact Varkauden Latu one heated changing hut and own dock/pump; authoritative safety document p33 exact Wredenkatu
      // property one warm changing building only. Separate commercial Lissee Löylyä Oy Tyyskän Sauna project independent state and current distinct operator; no
      // transfer. https://visitvarkaus.fi/fi/sivu/talviaktiviteetit SHA 3aecb530e1a293b905366ca5fccaa8e3d0276710d8d724553a262b2f9994039d;
      // https://varkaus.fi/sites/default/files/2023-03/varkaus-turvallisuusasiakirja-uimarannat-2020-1.pdf SHA
      // fc80582b70fa4249cd112e39f3615b76675be97a94ab41eae3e854eeb8de040a; https://maaseutuverkosto.fi/projects/avantosauna-tyyskan-sauna/ SHA
      // 636e48d9d70f513b5bef4e773e3bc9be33babed40ad10e3805056a766730a023; https://www.tyyskansauna.fi/ SHA
      // 3c6ceba002c2c76b68ec3b016256a7d1dc37d629f292bd850bcebeb66fc0abd4
      {"url":"https://varkaus.fi/fi/sivu/lajiliikunta","sectionId":"fi-varkauden-avantouintipaikka","checkedAt":"2027-01-01T18:50:00.000Z","digest":"4f298e9bddf69ed3c16f570452b7bade71a38cd02a2ae0784b1cc34e75c3b9f5","scoped115Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Varkauden Ladun nykyisen Tyyskän kunnallisen talviuintipaikan lämmitetyssä pukukopissa ja oman laiturin alueella ei ole kahvilapalvelua. Erillinen Tyyskän Sauna ja uimahalli Ilopisara eivät kuulu tähän arvioon."}},
      // Current municipality and official tourism exact Varkauden Latu one heated changing hut and own dock/pump; authoritative safety document p33 exact Wredenkatu
      // property one warm changing building only. Separate commercial Lissee Löylyä Oy Tyyskän Sauna project independent state and current distinct operator; no
      // transfer. https://visitvarkaus.fi/fi/sivu/talviaktiviteetit SHA 3aecb530e1a293b905366ca5fccaa8e3d0276710d8d724553a262b2f9994039d;
      // https://varkaus.fi/sites/default/files/2023-03/varkaus-turvallisuusasiakirja-uimarannat-2020-1.pdf SHA
      // fc80582b70fa4249cd112e39f3615b76675be97a94ab41eae3e854eeb8de040a; https://maaseutuverkosto.fi/projects/avantosauna-tyyskan-sauna/ SHA
      // 636e48d9d70f513b5bef4e773e3bc9be33babed40ad10e3805056a766730a023; https://www.tyyskansauna.fi/ SHA
      // 3c6ceba002c2c76b68ec3b016256a7d1dc37d629f292bd850bcebeb66fc0abd4 Scope exact own dedicated lounge only, changing benches/general rest and other providers
      // preserved.
      {"url":"https://varkaus.fi/fi/sivu/lajiliikunta","sectionId":"fi-varkauden-avantouintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"4f298e9bddf69ed3c16f570452b7bade71a38cd02a2ae0784b1cc34e75c3b9f5","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"relaxArea":false},"amenityNotes":{"relaxArea":"Tämän talviuintipaikan omassa nykyisessä tavallisessa pukutila- ja laituripalvelussa ei ole erillistä oleskelu- tai rentoutumistilaa. Pukutilojen penkkejä ja ympäristön yleisiä levähdyspaikkoja ei ole arvioitu erilliseksi sauna- tai rentoutumistilaksi. Erilliset Tyyskän Sauna ja uimahalli Ilopisara sekä lähialueen yleiset ulkoilun levähdyspaikat eivät kuulu tähän arvioon."}},
    ]},

  {"section":"fi-ruostejarven-sauna-tammela","name":"Ruostejärven sauna","code":"834","address":"Kesäsiirtolantie 71, 31380 Tammela","website":"https://www.visitforssaregion.fi/travel/see-and-experience/?targetid=740&title=Public+sauna+at+Ruostej%C3%A4rvi+Lake","environment":"mixed",entries:[
      // Exact current complete municipal self-catering recreation scope and independently adopted 2026 future café proposal not current operating service; independent
      // firsthand property manager June2025 confirms completed sauna2017 and own picnic in shelter, separate renovation goals. Municipal 2026 seasonal closure and
      // one-off event refreshments preserve. https://live.forssa.fi/uutiset/?newsid=3631&newstitle=Saunakausi+p%C3%A4%C3%A4t%C3%B6kseen+Ruostej%C3%A4rvell%C3%A4 SHA
      // e1c2a8fb97040b041771ab40fe3efecf7b81819dd974308456631fe228135321; https://forssa.oncloudos.com/cgi/DREQUEST.PHP?id=2026902-7&page=meetingitem SHA
      // 791e2625f00c22c2380573c4902d5b943679c8d038d42ca558281317af07fb0b; https://hameenvirkistysalueyhdistys.fi/alue/ruostejarven-virkistysalue/ SHA
      // c5dacf07034be56542d69a4e53546f068c8dfd98c9b0f34f8a16668cc43b2819; https://kotiseutulainen.fi/paikalliset/9987/ SHA
      // e0126aad255a8d2ef490032f3827477ff0d436d793841cfcd3c208a59dba68f6;
      // https://www.forssa.fi/tapahtumakalenteri/?eventid=12863&newstitle=Ruostej%C3%A4rven+retkeily-+ja+virkistysalueen+saunakauden+avajaiset SHA
      // c01a190bb08411d9116757a0be855be34b974d734dd2aaeab82006a10bba401f
      {"url":"https://www.tyovoitto.fi/asuminen-ja-ymparisto/tekniset-palvelut/kadut-ja-puistot/puistot-ja-yleiset-alueet/ruostejarven-retkeily-ja-virkistysalue/","sectionId":"fi-ruostejarven-sauna-tammela","checkedAt":"2027-01-01T19:09:00.000Z","digest":"25d15f67e64b50c83e39e7e8180abff636e5f6e04f16b7da3ee55ee6412be202","scoped116Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"cafe":false},"amenityNotes":{"cafe":"Ruostejärven tavallisessa yleisessä rantasaunapalvelussa ei ole omaa kahvilapalvelua. Retkieväitä voi tuoda ja nauttia kesäkeittiön katoksessa; yksittäisten tapahtumien tarjoilut ovat erillisiä. Sauna on talvitauolla, eikä vuoden 2027 aloituspäivää ole vahvistettu."}},
    ]},

  {"section":"fi-tarvolan-talviuintipaikka","name":"Tarvolan talviuintipaikka","code":"403","address":"Länsirannantie 289, 62620 Ala-Seppä","website":"https://lappajarvi.fi/avantouintikausi-on-tulossa/","environment":"outdoor",entries:[
      // Direct operator detailed Rantatupa shore sauna terrace for cooling and long dock benches particularly serving winter swimmers; same current named owner homepage
      // and municipality current winter shift at Länsirannantie289. Detailed plan lists address298, no address or pin edit, same named facility. https://tarvola.epk.fi/
      // SHA f0f0304b0d9cf0877af74bb5e197d6d83c2d3088cf51a4bbada47dbc72ba7eec; https://lappajarvi.fi/avantouinnissa-poikkeuksia-aukioloajoissa-joulun-pyhina/ SHA
      // dd73b9d62a78f5b9dcc878a0b7c34348bbf1d54576e4ee694ab7726680ff25d9
      {"url":"https://tarvola.epk.fi/rantatupa/","sectionId":"fi-tarvolan-talviuintipaikka","checkedAt":"2027-01-01T19:25:00.000Z","digest":"3c89a03531a988237be35df17a574a6025416e5f62ed1e46c297e2ecca37891f","scoped117Positive":true,"positiveProofThrough":"2027-04-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Rantatuvan saunan ulkoterassilla voi vilvoitella järvimaisemassa, ja pitkän laiturin penkit on tarkoitettu erityisesti myös talviuimareiden käyttöön. Kyseessä on ulkotilan levähdysalue; erillistä sisäoleskelutilan käyttöä ei ole vahvistettu tavallisella talviuintivuorolla."}},
    ]},
  {"section":"fi-stallorenin-avantouintipaikka-raasepori","name":"Stallörenin avantouintipaikka","code":"710","address":"Rantapuistikko, 10600 Tammisaari","website":"https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/","environment":"mixed",entries:[
      // Current exact city 2026–27 winter sauna/shower, changing and WC wristband. Independent municipal 2022 adopted planning p7 exact existing 1952 facility
      // sauna/changing distinct from marina restaurants; regulated Knipan 2023 p7 full beach equipment plus specific Simmis tower/docks/changing/toilets; 2026 city dock
      // deck renovation only. Preserve separate marine accessible basin, summer tower, and no winter operation claim.
      // https://www.raseborg.fi/wp-content/uploads/2020/06/7779_Forslag_beskrivning.pdf SHA 6768489f1c94594de20c2a4634324d448fcb2109644969c0ab024463702fc0b5;
      // https://www.raseborg.fi/wp-content/uploads/2023/06/Badvattenprofil-for-KNIPAN_2023.pdf SHA ee80b61cb565b3f954a5b2ff408c90a65a302ba2e6fadef62604dbd878e6eee2;
      // https://www.raseborg.fi/artiklar/idrott/simmis-2/ SHA a402261582bde33239601cd73741cbb7b61a29af69199dc013125e7b1bf3e723
      {"url":"https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/talviuinti/","sectionId":"fi-stallorenin-avantouintipaikka-raasepori","checkedAt":"2027-01-01T19:25:00.000Z","digest":"3889b1c8a1f2dd479cf44867fc230e31f9c958c69af7cb3468e3478f7f3ce87c","scoped117Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Stallörenin Simmis-uimalan nykyisessä tavallisessa talviuinnin sauna-, pesu- ja pukutilapalvelussa ei ole omaa omatoimikuntosalia. Alueen muut ulkoliikuntapalvelut ovat erillisiä.","hotTub":"Stallörenin Simmis-uimalan nykyisessä tavallisessa talviuinnin sauna- ja pesutilapalvelussa ei ole erillistä lämmintä poreallasta. Esteetön merivesiallas ja muut rannan uintipalvelut ovat erillisiä.","cafe":"Stallörenin Simmis-uimalan nykyisessä tavallisessa talviuinnin sauna- ja pukutilapalvelussa ei ole omaa kahvilapalvelua. Rannan ja venesataman erilliset ravintolat, kesäjäätelökioski ja muut palvelut eivät kuulu arvioon."}},
    ]},

  {"section":"fi-bodom-bar-sauna","name":"Bodom Bar & Sauna","code":"049","address":"Merituulentie 35, 02200 Espoo","website":"https://www.bodombar.com/","environment":"indoor",entries:[
      // Municipal firsthand exact Bodom public cooling balcony and authorized operator-attributed booking terrace; current exact municipal 2026–27 holiday bulletin and
      // official band-owner public site same venue, independent Jan2027 announced event at same address. Owner legacy direct site suspended, no closure/opening
      // inference or clock change. https://saunat.co/saunatila/bodom-bar-sauna/ SHA 525c6f5339135b2932c1602fcdb720ddff7640d4c7b1e685d1b956e90ae26de4;
      // https://www.visitespoo.fi/matkailija/nae-ja-koe/joulunaika/joulunajan-aukioloajat-2026-2027 SHA
      // 3edc777567a0320ee5027780c911e42da861a70c16aefaae59dadd827f875e02; https://www.cobhc.com/new-page SHA
      // 53aaf4bd4fa1495c5fc816ce370f44c18596920e56c3d77658a34a53b15ea4e2; https://ykkostyypit.fi/t/espoo-afterwork/ SHA
      // f57bcaa331cb91843db524d600abf45980b0c5a69e1d590d247417d3aec71da4
      // Jan 2 native official band owner lists drinks and memorabilia at
      // exact street address, current Visit Espoo confirms bar/beer/pizza.
      // Legacy cafe regex was solely "The bar has 15 beers on tap".
      // Direct old domain now serves an account suspended page; never infer closure.
      {"url":"https://www.visitespoo.fi/en/visitor/see-do/activities/3-unique-sauna-experiences-espoo","sectionId":"fi-bodom-bar-sauna","checkedAt":"2027-01-02T02:43:20.115Z","digest":"bd9242078e33a9a4a9e579b0949f82c14b634d21307c3ba87d57592f1958b895","withdrawBodomBeerTapCafe":true},
      {"url":"https://www.cobhc.com/new-page","sectionId":"fi-bodom-bar-sauna","checkedAt":"2027-01-02T02:43:19.667Z","digest":"53aaf4bd4fa1495c5fc816ce370f44c18596920e56c3d77658a34a53b15ea4e2","scopedNote":"Bodom Bar & Saunan vanha verkkosivu ei ollut käytettävissä 2.1.2027 tehdyn tarkistuksen aikana. Operaattorin virallinen yhtyesivu ohjaa ajankohtaisiin tietoihin Instagramissa (@bodombar)."},
      {"url":"https://www.visitespoo.fi/en/visitor/see-do/activities/3-unique-sauna-experiences-espoo","sectionId":"fi-bodom-bar-sauna","checkedAt":"2027-01-01T19:37:00.000Z","digest":"bd9242078e33a9a4a9e579b0949f82c14b634d21307c3ba87d57592f1958b895","scoped118Positive":true,"positiveProofThrough":"2027-06-30","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Bodom Bar & Saunan yleisten saunojen yhteydessä on suuri ulkoparveke/terassi, jossa saunojat voivat vilvoitella. Erillistä yksityistilaisuuksien Backstage-oleskelutilaa ei ole arvioitu tavalliseen saunakäyntiin kuuluvaksi."}},
    ]},
  {"section":"fi-veneskosken-avantosauna","name":"Veneskosken avantosauna","code":"743","address":"Kuortaneentie 905, 60640 Isokoski","website":"https://veneskoski.fi/avantosauna/","environment":"outdoor",entries:[
      // Exact current operator jointly lists quarry sauna/changing/laavu and separately relocated association gym; current season direct Oct3 2026 to Apr30 and
      // dedicated gym page. Current municipality distinguishes exact quarry winter sauna from village gym and nearby separate Venestalo.
      // https://veneskoski.fi/kuntosali/ SHA 3d384ed62a1b82ba0cadea3b7eccc083f6f0c9dbcac8f11f90953412f395dba0; https://veneskoski.fi/ajankohtaista/ SHA
      // 426ecf3ca7ac64e56b68542e3bae598606939b7bc2625e9b31c5033999f5e2d9;
      // https://www.seinajoki.fi/asukkaaksi/muutto-seinajoelle/asuinalueet/kyla-ja-kaupunginosatarinoita-avaruudesta/veneskoski-viitala-kylalla-rupatellaan-saunassa-yhdessa-tekemisessa-piilee-voima/
      // SHA d7a794b22829b094b5142d3483a40955d433b151498359ee576e24dd86246e54
      {"url":"https://veneskoski.fi/toiminta/","sectionId":"fi-veneskosken-avantosauna","checkedAt":"2027-01-01T19:37:00.000Z","digest":"fd5c550838ffce3eda940db81deed5ed44d08ae31a9ff0ea7b365187d97e905a","scoped118Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false},"amenityNotes":{"gym":"Veneskosken louhoksen tavallisessa yleisessä avantosauna- ja pukutilapalvelussa ei ole omaa omatoimikuntosalia. Saman yhdistyksen kuntosali toimii erillisessä Venestalon sivurakennuksessa osoitteessa Viitalantie 221; sen käyttöehdot tarkistettava erikseen."}},
      // Current exact owner public winter sauna 12 people, explicitly no wash and separate warm men/women dressing building; whole quarry site separate owner directory https://veneskoski.fi/toiminta/ SHA fd5c550838ffce3eda940db81deed5ed44d08ae31a9ff0ea7b365187d97e905a names laavu sauna and changing.
      // Current exact municipality full regulated public beach PTV https://www.suomi.fi/palvelut/palvelupiste/veneskosken-louhos-uimaranta-seinajoen-kaupunki/edb28740-2de9-4eb8-baa2-79f034603a17 SHA 2fabe6e7cfaa86f2f412526b2d24660347f7206b65f20298fb0758ba52a10f0c confirms dressing, outdoor WC, laavu, docks, slide, winter sauna. Independent city firsthand exact ongoing quarry sauna community account https://www.seinajoki.fi/asukkaaksi/muutto-seinajoelle/asuinalueet/kyla-ja-kaupunginosatarinoita-avaruudesta/veneskoski-viitala-kylalla-rupatellaan-saunassa-yhdessa-tekemisessa-piilee-voima/ SHA d7a794b22829b094b5142d3483a40955d433b151498359ee576e24dd86246e54.
      // Preserve separately operated private bookings, outdoor beach services, no washing and distinct other association facilities. No payment or access credential details.
      {"url":"https://veneskoski.fi/avantosauna/","sectionId":"fi-veneskosken-avantosauna","checkedAt":"2027-01-01T22:02:42.020Z","digest":"41e9bb783d509c7a59fb06e8c2a297063deae7bf1ba2f47d4fd93f2e39e47a02","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"hotTub":false,"cafe":false},"amenityNotes":{"hotTub":"Veneskosken louhoksen tavallisessa talviuintisaunan ja erillisessä lämpimässä pukeutumistilassa ei ole erillistä lämmintä poreallasta. Saunassa ei ole peseytymismahdollisuutta ja uinti tapahtuu louhosvedessä.","cafe":"Veneskosken louhoksen tavallisessa talviuintisauna- ja pukutilapalvelussa ei ole omaa varsinaista kahvilaa. Rannan laavu, yleinen uimaranta sekä kyläseuran muut tapahtumat ja erilliset tilat ovat eri palveluja."}},
    ]},
  {"section":"fi-kavalton-tilan-savusauna-kaarina","name":"Kavalton tilan savusauna ja avanto","code":"202","address":"Saapumisreitin piste: Kavaltontie 11, 21500 Piikkiö (savusauna noin 700 m eteenpäin)","website":"https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/","environment":"mixed","reservationOnly":true,entries:[
      // Current direct exact both smoke saunas physically have covered cooling terraces; detailed owner premises and independent firsthand Matka maalle visit confirms
      // both complete. Current Dec30 2026 updated owner programme https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/ announces Jan5–Mar16
      // public sauna (no external booking token stored), no event selection or availability claim. https://www.kavaltontila.com/tilat/ SHA
      // a0423b87d792b86257f6d7b651207fdd3e1647144ff33a50dded922c5fcaa81b; https://matkamaalle.fi/kavalton-tila-sydamellista-palvelua-kansallismaisemissa/ SHA
      // 512d195e71fc23319f88899be837c185a5ed17414572e23eb6591a5d96826701
      {"url":"https://www.kavaltontila.com/savusauna/","sectionId":"fi-kavalton-tilan-savusauna-kaarina","checkedAt":"2027-01-01T19:37:00.000Z","digest":"c8953453ca365f2f0a090e22481768731e812388911a8e547d37ec301daa3260","scoped118Positive":true,"positiveProofThrough":"2027-03-16","amenities":{"relaxArea":true},"amenityNotes":{"relaxArea":"Kavalton tilan molempien savusaunojen yhteydessä on katettu terassi saunan jälkeiseen vilvoitteluun. Tieto koskee ulko-oleskelualuetta; erillisten sisä- ja majoitustilojen käyttöä ei ole vahvistettu tavalliselle yleisövuorolle."}},
      // Current direct exact both smoke saunas physically have covered cooling terraces; detailed owner premises and independent firsthand Matka maalle visit confirms
      // both complete. Current Dec30 2026 updated owner programme https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/ announces Jan5–Mar16
      // public sauna (no external booking token stored), no event selection or availability claim. https://www.kavaltontila.com/tilat/ SHA
      // a0423b87d792b86257f6d7b651207fdd3e1647144ff33a50dded922c5fcaa81b; https://matkamaalle.fi/kavalton-tila-sydamellista-palvelua-kansallismaisemissa/ SHA
      // 512d195e71fc23319f88899be837c185a5ed17414572e23eb6591a5d96826701 Current existing physical whole two smoke-sauna structures each sauna/wash/changing/covered
      // terrace and independent firsthand complete scope as above. Structural assessment, no claim public sessions running before Jan5, other estate activities and
      // event catering excluded.
      {"url":"https://www.kavaltontila.com/savusauna/","sectionId":"fi-kavalton-tilan-savusauna-kaarina","checkedAt":"2027-01-01T20:01:00.000Z","digest":"c8953453ca365f2f0a090e22481768731e812388911a8e547d37ec301daa3260","scoped119Amenity":true,"negativeProofThrough":"2027-03-16","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Kavalton tilan kahden savusaunan olemassa oleviin sauna- ja pukutiloihin ja omiin vilvoitteluterasseihin ei kuulu omatoimikuntosalia. Tieto rajautuu 5.1.–16.3.2027 ilmoitettuun yleiseen savusaunapalveluun; tilan muut toiminnat ja yksityisvaraukset ovat erillisiä.","hotTub":"Kavalton tilan kahden olemassa olevan savusaunan ilmoitettuun yleiseen 5.1.–16.3.2027 sauna- ja avantopalveluun ei kuulu erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä; muut tilan ja yksityisten tilaisuuksien palvelut eivät kuulu arvioon."}},
    ]},
  {"section":"fi-maskun-jaakarhut","name":"Maskun Jääkarhujen talviuintipaikka","code":"481","address":"Maskuntie 248, 21250 Masku","website":"https://www.maskunjaakarhut.fi/","environment":"outdoor",entries:[
      // Current exact club all public compound buildings (old log sauna, Lumi trailer from 2024, Siiri supervision/pay, changing cabins and WC), explicit no showers;
      // independent firsthand Apu same rental club property and distinct Saunaparoni private owner complete separate three private saunas/catering, owner prohibits
      // bringing hot tubs due groundwater, not sole absence basis. https://www.apu.fi/artikkelit/maskussa-on-talviuintipaikka-johon-liittyy-spede-ja-lauri-torni SHA
      // da1ba8c2c425aaf0faeccdf23c576ca85b0f411bc4de9ef620eeb1645aa79cec; https://www.saunaparoni.fi/ota-yhteytta SHA
      // 1cd25e8162c389c5823ff673f60846886e27fb763a8c324a3ac34ba348911a96; https://www.saunaparoni.fi/saunat SHA
      // 1bb7506dd1817fb5318528a15e67e57829e6bafcd78a9f3c29ab78556055dd60
      {"url":"https://www.maskunjaakarhut.fi/seura/","sectionId":"fi-maskun-jaakarhut","checkedAt":"2027-01-01T19:37:00.000Z","digest":"4a32126a156ff5e3a1f66ca6df2f993d9fb16ec230aa714bfec98e17ef943369","scoped118Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false},"amenityNotes":{"gym":"Maskun Jääkarhujen nykyiseen tavalliseen talviuintisaunapalveluun kuuluvat saunat ja omat pukutilat, mutta ei omaa omatoimikuntosalia. Saunaparonin muut erilliset tilat ja ulkoilupalvelut eivät kuulu arvioon.","hotTub":"Maskun Jääkarhujen nykyisessä tavallisessa yleisessä kahden saunan talviuintipalvelussa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä; erikseen vuokrattavien muiden tilojen palveluja ei arvioida."}},
    ]},

  {"section":"fi-liipolanjarven-talviuintipaikka","name":"Liipolanjärven talviuintipaikka","code":"284","address":"Järvenmaantie 71, 31500 Koski Tl","website":"https://koski.fi/kunnan-uimaranta-ja-sauna/","environment":"outdoor",entries:[
      // Direct municipal current winter 7 Oct 2026–9 May 2027 self-service heating, cleaning, payment/icehole. Municipal firsthand actual 2022 completed renovation
      // whole sauna/fireplace/changing/WC/grill, separate town gym and separately operated summer kiosk. Independent actual 2026 visit confirms same complete existing
      // beach structures. No summer transfer or private booking assumption. https://koski.fi/visit/kosken-tl-kunnan-sauna-liipolanjarvella/ SHA
      // 15da1249d986b71de73575c2316e907a956b731e7ed51c7248d9af1c97281d69; https://koski.fi/visit/liiku-ja-kulje/ SHA
      // a723da037fa69350483775c00a9f04478b8e1384915bcac73b01cfad7db2b807; https://www.hagerlund.net/fi/koski-tl-kunnan-uimaranta SHA
      // 454334c777f191411a88a50345024046b13cb1e53d6eff386d9087b01c78ff9e
      {"url":"https://koski.fi/kunnan-uimaranta-ja-sauna/","sectionId":"fi-liipolanjarven-talviuintipaikka","checkedAt":"2027-01-01T20:01:00.000Z","digest":"6276bb42b6329fb551b54c3b5885c12776c583d913c4cabee94d038794d8a097","scoped119Amenity":true,"negativeProofThrough":"2027-05-09","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Liipolanjärven tämän talvikauden tavalliseen yleiseen saunapalveluun kuuluvat saunarakennus ja rannan tukitilat, ei omaa omatoimikuntosalia. Kunnan erillinen kuntosali ja ulkoliikuntapaikat säilyvät erillisinä.","hotTub":"Liipolanjärven tämän talvikauden yleisen saunavuoron yhteydessä ei ole erillistä lämmintä poreallasta; uinti tapahtuu luonnonvedessä. Muut erilliset tilaisuudet eivät kuulu arvioon.","cafe":"Liipolanjärven tämän talvikauden omatoimisessa yleisessä sauna- ja talviuintipalvelussa ei ole omaa kahvilapalvelua. Rannan erillinen kesäkioski on kesäkauden palvelu; takkatupa ja omatoiminen grillaus säilyvät erillisinä."}},
    ]},

  {section:"fi-mallassauna-oulu",name:"Mallassauna",code:"564",environment:"mixed",address:"Pikisaarentie 15, 90100 Oulu",website:"https://mallassauna.fi/",entries:[
    // Current owner describes beer restaurant, brewery shop and courtyard
    // saunas; regional tourism confirms the exact restaurant scope
    // https://visitoulu.fi/product/hailuodon-panimon-ravintola-mallassauna/
    // SHA b7c5abfa4fb43299f3facbbf2cb4c67eb6f85542bea4f3daf9d3f4f6613dd3d1.
    // National current exact listing as restaurant
    // https://www.visitfinland.com/en/product/7e6884fe-6c90-4dd0-b4d3-28260ad8d053/restaurant-mallassauna/
    // SHA 189423f81a3e1e72cfb1a8cccca5e9c2b17dacd1c9ef13961c0b615f9257bfba.
    // Current operator-attributed Visit Oulu listing explicitly distinguishes
    // summer free sauna visits and winter group prebooking. No published winter
    // start/end dates or guaranteed appointment times.
    {url:"https://visitoulu.fi/en/product/hailuodon-panimon-ravintola-mallassauna/",sectionId:"fi-mallassauna-oulu",checkedAt:"2027-01-02T02:43:20.615Z",digest:"fbfa32fe82bf4d219fbdb1b3057e993d5e275e474ec32fdd472b9776445ae66b",scopedNote:"Visit Oulun kohdekuvauksen mukaan pihasaunat ovat kesällä vapaasti käytettävissä ravintolan aukioloaikoina klo 21.30 asti. Talvikaudella saunat ovat vain ryhmien ennakkovarauksille puhelimitse tai sähköpostitse. Talvikauden tarkkoja päivämääriä ja vapaita vuoroja ei ole vahvistettu."},
    {url:"https://mallassauna.fi/",sectionId:"fi-mallassauna-oulu",checkedAt:"2027-01-01T20:33:00.000Z",digest:"afde8928e2f30f320ccb53de1de193a247f58e0df4446ec1c9006acec7d7ee59",withdrawLegacyFoodSaleCafe:true},
  ]},
  {"section":"fi-kempeleen-uimahalli-zimmari","name":"Kempeleen uimahalli Zimmari","code":"244","address":"Lehmikentäntie 2, 90450 KEMPELE","website":"https://api.lipas.fi/v1/sports-places/506028","environment":"indoor",entries:[
      // Current native owner whole Tila / palvelu table identifies actual sauna/water/transfer lift/cafe/virtual water exercise. Current adopted municipal sports pass
      // explicitly distinct Kempelehallin gym, pass bought at Zimmari only https://kempele.cloudnc.fi/download/noname/%7Bce999ecf-9444-48a1-9f0e-e8730609e058%7D/579265
      // SHA 85e888dd51691d906bd27f50ec62fbea8b39567d200d92505de812781d395e0e; current municipality also explicitly separate Easymove gym in Zemppi Areena
      // https://kempele.fi/zemppi-areena/ SHA 3a06442851bb1dd058457e251d4f777b45a506b79f478fac0a51292d3c6704d5. Exact active LIPAS506028 old Lehmikentäntie2 current
      // pin, current May2027 event organizer same location. Current city lists entrance Pekurintie1; preserve stored address/pin pending authoritative reconciliation.
      // No future-hall or broader adjacent property claim.
      {"url":"https://kempele.fi/virkistysuimala-zimmari/uimahallin-ohjeet/","sectionId":"fi-kempeleen-uimahalli-zimmari","checkedAt":"2027-01-01T21:00:13.695Z","digest":"9dcf5fa313d1ac314fdfd4b91529d96db25a04c957f443753faf92d6ffaabf78","scoped122Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"gym":false},"amenityNotes":{"gym":"Zimmarin omissa yleisöuintitiloissa ei ole erillistä kuntosalia. Kempelehallin kuntosali ja Zemppi Areenan kiinteistön Easymoven kuntosali ovat erillisiä kohteita. Zimmarin vesivoimistelu ja omatoiminen virtuaalivesivoimistelu säilyvät erillisinä palveluina."}},
    ]},

  // Current exact Hyvinkää city whole Kaupunkisilta facility list updated 24 Sep 2026: only dressing/WC/kiosk support, outdoor fitness and pond swimming.
  // Independent firsthand actual facility https://hagerlund.net/fi/hyvinkaan-uimarannat/kaupunkisillan-maauimala SHA 0dcbef6255d9fe0ed33c0e6052d7180be9c68b1007496f651410b88fa7b8c253
  // describes the same outdoor pond, separated child swimming area and completed changing/WC/kiosk buildings. Same-site summer 2026 report independently confirms ongoing ordinary physical
  // configuration and earlier fixed towers no longer present https://hyuffwingae.wordpress.com/tag/kaupunkisillan-maauimala/ SHA 52bba95a3291280518ae65e816d1a8797e1e09473c7150663635c6b34a4b2017.
  // No claim about 2027 season dates, outdoor gym, nearby premises or general jumping prohibition.
  {"section":"fi-kaupunkisillan-maauimala","name":"Kaupunkisillan maauimala","code":"106","address":"Ahdenkallionkatu 29-31, 05820 Hyvinkää","website":"http://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/virkistys-ja-ulkoilu1/uimarannat/","environment":"outdoor",entries:[
      {"url":"https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/virkistys-ja-ulkoilu1/uimarannat/","sectionId":"fi-kaupunkisillan-maauimala","checkedAt":"2027-01-01T21:20:33.097Z","digest":"db7511c6115410de6ec4ca04a423bee413f90d3852dea32754bddc765adbf3c8","scoped123Amenity":true,"negativeProofThrough":"2027-06-30","amenities":{"sauna":false,"hotTub":false,"divingTower":false},"amenityNotes":{"sauna":"Kaupunkisillan tavallisessa kesäuimalassa ei ole omaa saunaa. Alueella on pukutilat, wc, kioski ja ulkoliikuntapalveluita; vuoden 2027 toimintakausi ei ole vielä vahvistettu.","hotTub":"Kaupunkisillan oma kesäuintialue on maapohjainen vesiallas, jossa lasten uintialue on erotettu syvemmästä osasta; alueella ei ole erillistä lämmintä poreallasta.","divingTower":"Kaupunkisillan aiemmista hyppytorneista on luovuttu; kesän 2026 paikallinen kohdekuvaus vahvistaa niiden poistumisen. Tämä ei ole yleinen hyppäämis- tai turvallisuusohje."}},
    ]},

  // Current municipal exact ordinary winter self-heated shore sauna/warm changing and same municipal summer-winter shared site PTV https://www.suomi.fi/palvelut/palvelupiste/valkeajarven-uimaranta-pellon-kunta/5996fc88-7fc7-4552-aa23-a5c7ada3472a SHA 041170a8a6e28d250bb7926a47adb5a7ffdf20d4ca8c0cfb8f257ce3fb0f9ce2.
  // Independently commissioned adopted actual complete 2022 physical site text p9 https://www.pello.fi/media/tekninen/kaavat/ritavaaran_ak_selostus.pdf SHA ed42493612d88c3a2974ace37fced64e4a13b261a3d437ab951e6ccf599432bd names shore public sauna, changing/WC, grill and dock; separately ski-ticket/rental/café building and lodge restaurant. Current distinct commercial lodge provider https://explorethenorth.se/lodges/valkea-lodge SHA 50186a6cebbcece91bac862022d2e517cb17cbdaa553d26645e896750a93e1d2.
  // Preserve one-off association 2026 Kynttiläavanto optional mug for warm drink https://www.pello.fi/ajankohtaista/tapahtumat/kynttilaavanto-f0-9f-95-af-ef-b8-8f.html SHA 73ec65bfa8178e3845833f3d78462325b32fb85f8be575b34639ed69fafb6c3b; no ordinary caffeine service or current event inference, no private property/price/clock change.
  {"section":"fi-ritavalkean-talviuintipaikka-pello","name":"Ritavalkean talviuintipaikka","code":"854","address":"Ritavalkea, 95700 Pello","website":"https://www.suomi.fi/palvelut/uimarannat-ja-talviuinti-pellon-kunta/310c9c74-3d55-48f2-b7bf-d848038fbf1a","environment":"mixed","entries":[{"url":"https://www.pello.fi/kulttuuri-ja-vapaa-aika/liikuntapaikat/talviuinti","sectionId":"fi-ritavalkean-talviuintipaikka-pello","checkedAt":"2027-01-01T21:58:09.347Z","digest":"e5c99a3ebab2b84d730271249ac01c7bd994951d657c6b13aa447c3940031bc9","scoped123Amenity":true,"negativeProofThrough":"2027-04-30","amenities":{"gym":false,"hotTub":false,"cafe":false},"amenityNotes":{"gym":"Ritavalkean kunnan ja latuyhdistyksen talviuintipaikan varattava sauna, pukutilat ja ranta eivät sisällä itsenäistä kuntosalia. Ritavalkean muut liikunta- ja ulkoilupalvelut ovat erillisiä.","hotTub":"Ritavalkean Valkeajärven yleisen talviuintipaikan varattavassa puilla lämmitettävässä saunassa ja omassa rantakohteessa ei ole erillistä lämmintä poreallasta. Uinti tapahtuu luonnonvedessä. Läheiset majoitusyritysten saunapalvelut ovat erillisiä.","cafe":"Ritavalkean tavallisessa yleisessä talviuintipaikan sauna- ja pukutilapalvelussa ei ole varsinaista kahvilaa. Laskettelukeskuksen kahvila ja majoitusalueen ravintola ovat erillisiä kohteita. Yhdistyksen Kynttiläavannon tapahtumassa vuonna 2026 tarjottu lämmin juoma oli tapahtumapalvelu."}}]},

];


// Keep one canonical venue review even when the new adaptation evidence has
// its own composite collector. The pre-existing venue/date proofs remain
// independently owned and keep their original ordering and timestamps.
const adaptedBySection=new Map(adaptedAccessReviews.map(r=>[r.section,r]));
export const finnishVisitorReviews=[
  ...reviewedVisitorFacts.map(r=>{
    const a=adaptedBySection.get(r.section);
    if(!a)return r;
    // Koivuranta's earlier scoped relaxation observation belongs to the
    // old reservation-only identity. Retain its exact scope; the current
    // public venue adaptation has a disjoint access-mode guard.
    if(r.section==="fi-koivurannan-saunalautta-oulu"&&r.name===a.name&&r.code===a.code&&
      r.address===null&&a.address==="Kasarmintie 31, 90230 Oulu"&&r.environment===a.environment&&
      r.website===a.website&&r.reservationOnly===true&&!a.reservationOnly)return r;
    // Aurajärvi's original public note and municipal address correction
    // retain the former unaddressed review. The new independently dated
    // accessibility pair requires the corrected exact address and a
    // separate canonical club URL, never broadening that former rule.
    if(r.section==="fi-aurajarvi-sastamala"&&r.name===a.name&&r.code===a.code&&
      r.address===null&&a.address==="Aurajärventie 757, 32740 Sastamala"&&r.environment===a.environment&&
      r.website===a.website&&Boolean(r.reservationOnly)===Boolean(a.reservationOnly))return r;
    if(r.name!==a.name||r.code!==a.code||r.address!==a.address||r.environment!==a.environment||r.website!==a.website||Boolean(r.reservationOnly)!==Boolean(a.reservationOnly))
      throw Error("Adapted Finnish review conflicts with existing venue identity: "+r.section);
    adaptedBySection.delete(r.section);
    return {...r,entries:[...r.entries,...a.entries]};
  }),
  ...adaptedBySection.values(),
  ...reviewedSeparateIndoorWhirlpoolAdditionalReviews,
].map(withReviewedSeparateIndoorWhirlpool).map(withKatariinaPoolScope).map(withFiSpaPhysical121).concat(fiSpaPhysical121AdditionalReviews).map(withFiSpaTowers121Extra);
