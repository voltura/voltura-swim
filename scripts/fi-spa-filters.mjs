import { spaAdditions, spaPage } from "./fi-spa-additions.mjs";

const water = "fi-flamingo-spa-vesipuisto";
const flamingoSpa = ["https://www.flamingospa.fi/tutustu-kylpylaan/aikuisten-sauna-ja-hoitolamaailma/",
  "Spa & saunamaailma - Flamingo - Suomen suosituin Vesipuisto & Spa."];
const page = (url, title, proof, absent = {}, options) => ({ url, title, proof, absent, ...options });
const main = (proof, absent) => page(undefined, undefined, proof, absent);

const pages = new Map([
  ["fi-xo-center-spa", [
    main({ sauna: "höyrysauna ja perinteinen sauna", hotTub: "Spa-osastollamme on pore- ja kylmäaltaat",
      relaxArea: "pore- ja kylmäaltaat sekä höyrysauna" },
      { babysim: "Spa osasto K-18" }),
    page("https://xocenter.fi/palvelut/kuntosali/", "Kuntosali - XO Center", { gym: "Tilavalla kuntosalillamme on kokoa 323 m²" }),
    page("https://xocenter.fi/ravintola/", "Ravintola - XO Center", { cafe: "Rennossa ja viihtyisässä ravintolassamme on 90 asiakaspaikkaa." })
  ]],
  ["fi-flamingo-spa", [
    page(...flamingoSpa, { sauna: "Löydät sieltä kahdeksan erilaista saunaa", cafe: "Nauti allasravintola Tropical Barin tarjonnasta",
      relaxArea: "kellumalla porepedeissä" }, { babysim: "Spa-lippu on vain täysi-ikäisille" })
  ]],
  [water, [
    page(...flamingoSpa, { sauna: "Myös Vesipuiston sauna, altaat sekä vesiliukumäet ovat käytettävissä." }),
    page("https://www.flamingospa.fi/tutustu-kylpylaan/vesipuisto/", "Vesipuisto - Flamingo - Suomen suosituin Vesipuisto & Spa.", {
      divingTower: "hypitään hyppytornista altaaseen", hotTub: "Nauti porealtaiden kuohuista ja uiskentele lämpimissä altaissamme.",
      relaxArea: "Rentoudu Vesipuiston porealtaissa",
      cafe: "tarjoilee allasravintola Flamingo Beach Bistro herkullisia makuja" }),
    page("https://www.flamingospa.fi/ryhmaliikunnat/", "Ryhmäliikunnat - Flamingo Spa", {
      classes: "Aamun lempeä vesijumppa järjestetään tiistaisin klo" })
  ]],
  ["fi-holiday-club-caribian-kylpyla", [
    main({ sauna: "Miesten ja naisten suihkutiloissa omat perinteiset saunat", hotTub: "Pieni poreallas, syvyys 1 m",
      relaxArea: "Hierovia vesiputouksia, luolaosastoja sekä vesihierontapisteitä" },
      { accessible: "Kylpyläosastolla ei ole liuskoja tai allashissiä. Kaikkiin altaisiin sekä kylpyläosaston eri kerroksiin kulku portaita pitkin." }),
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/turun-caribia/tekemista/", "Tekemistä Turussa | Holiday Club", {
      gym: "Turun Caribian monipuolisesti varustellulla kuntosalilla treenaat", classes: "Vesijumpasta lisäpuhtia päivään.",
      babysim: "Alle 3-vuotiaille perheineen on tarjolla vauvauintia",
      cafe: "kylpylän sisällä sijaitsevassa Hesburgerissa" })
  ]],
  ["fi-hotelli-korpilampi", [
    main({ sauna: "Rentoudu kiireisen päivän jälkeen yhdessä saunoistamme.", hotTub: "Uima-altaamme, porealtaamme ja lastenaltaamme",
      relaxArea: "Terassi sijaitsee altaan vieressä, jossa voit viilentyä saunan jälkeen",
      cafe: "Voit tietenkin ostaa juomia allasalueelle aulabaaristamme" }),
    page("https://www.korpilampi.fi/en/", "Welcome to Hotel Korpilampi",
      { gym: "Enjoy our sauna, swimming pool, gym and squash court, open daily for guests." })
  ]],
  ["fi-majvik-pools-sauna", [
    page("https://majvik.fi/en/spa/", "Majvik Pools & Sauna - Majvik", {
      sauna: "not to mention first-class sauna facilities", hotTub: "a large swimming pool, a jacuzzi and a cold pool",
      relaxArea: "a large swimming pool, a jacuzzi and a cold pool",
      cafe: "A high-quality pool bar ensures coziness",
      classes: "You can also easily have a water gym moment in the pool" }),
    page("https://majvik.fi/en/services/", "SERVICES - Majvik", { gym: "an outdoor volleyball court, outdoor games and a gym." })
  ]],
  ["fi-rokuan-kylpyla", [
    main({ cafe: "Kahvila MA-SU 09.00-21.30", gym: "Päiväkävijöille kuntosali on avoinna kylpylän aukioloaikojen mukaisesti." }),
    page("https://www.rokua.com/hotelli/kylpyla/", "Kylpylä Rokuan luonnon keskellä - Rokua Health & Spa Hotel", {
      sauna: "perinteisen saunan kipakkoihin löylyihin", classes: "Kylpylään on asennettu virtuaalivesijumppanäyttö",
      relaxArea: "Rentoutusta haluavat pääsevät nauttimaan lämminvesialtaiden vesihierontapisteistä" })
  ]],
["fi-scandic-aulangon-kylpyla", [
  main({ sauna: "Kylpyläosastolla on 7 saunaa", hotTub: "poreallas, lämminvesilaguuni",
    gym: "monipuolinen kuntosali", cafe: "kahvila-ravintola Karlberg" })
]],
["fi-kunnonlahde-uimahalli", [
  main({ sauna: "Kuntosali, sauna ja uinti nyt pakettina", hotTub: "Porealtaassa, hieronta-altaassa",
    gym: "Kuntosali on avoinna yleisölle joka päivä",
    classes: "Ohjattua liikuntaa",
    relaxArea: "Porealtaassa, hieronta-altaassa ja hierovien suihkujen alla voi rentoutua" }),
  page("https://www.kunnonlahde.fi/ravintolapalvelut/", "Ravintolapalvelut - Kunnonlähde",
    { cafe: "Kahviomme palvelee joka päivä aamusta iltaan" })
]],
  ["fi-naantalin-kylpyla", [
    page("https://www.naantalispa.fi/kylpylan-altaat/",
      "Kylpylän altaat - saunat ja altaat | Naantalin Kylpylä - Naantali Spa & Hotel", {
        sauna: "viisi elämyksellistä teemasaunaa",
        hotTub: "Uudistettu roomalainen allas poreineen",
        gym: "Hinta sisältää OLOfitness-kuntosalin käytön",
        classes: "omatoiminen Hydrohex-virtuaalivesiliikunta",
        cafe: "allasbaari, joka tarjoaa niin juomaa kuin purtavaakin" },
      { divingTower: "Altaisiin hyppiminen on kielletty." }),
    page("https://www.naantalispa.fi/en/spa-pools/",
      "Spa pools | Naantali Spa & Hotel", {
        relaxArea: "relaxing on a sun lounger" })
  ]],
  ["fi-ruissalon-kylpyla", [
    page("https://ruissalospa.fi/cafe/", "Café - Ruissalon Kylpylä - Ruissalo Spa Hotel", {
      cafe: "Kylpylän kahvila ja lobbybaari Piipahda kahvilla tai levähdä ulkoilun ja pulikoinnin lomassa viihtyisässä kylpyläkahvilassamme." }),
    // r295: vitality pool = relaxArea (warm 35C pool), diving prohibited.
    page("https://ruissalospa.fi/en/spa-pools-and-saunas/",
      "Spa pools and saunas - Ruissalon Kylpylä - Ruissalo Spa Hotel", {
        sauna: "The spa has two saunas",
        gym: "Includes access to the OLOfitness gym",
        relaxArea: "Warm vitality pool, water temperature 35°C" },
      { divingTower: "Diving into the pools is prohibited." })
  ]],
  ["fi-saaristokylpyla-kasnas", [
    page("https://www.kasnas.com/fi/spa/kylpylae", "Kasnäs", {
      hotTub: "Allasosastolla lastenallas, terapia-allas, poreallas, kylmäallas sekä kaksi 25m rataa kuntouimareille.",
      relaxArea: "Allasosastolla lastenallas, terapia-allas, poreallas, kylmäallas sekä kaksi 25m rataa kuntouimareille." },
      {}, { canonicalOptional: true }),
    page("https://www.kasnas.com/fi/spa/kuntosali-ja-peilisali", "Kasnäs", {
      gym: "Kuntosali on avoin kaikille. Ikäraja 15 vuotta." },
      {}, { canonicalOptional: true }),
    page("https://www.kasnas.com/fi/spa/kahvila", "Kasnäs", {
      cafe: "Kylpylän kahvilassa voit uinnin jälkeen nauttia kahvista tai virkistävästä juomasta." },
      {}, { canonicalOptional: true })
  ]],
["fi-tampereen-kehraamon-kylpyla", [
  main({ sauna: "Perinteinen suomalainen sauna ja höyrysauna suihkutilojen yhteydessä",
    hotTub: "rentoudu porealtaassa", relaxArea: "Vesihierontapisteitä", classes: "osallistu vesijumppaan",
    babysim: "Kylpylässä järjestetään vauvauintia",
    accessible: "Pääaltaaseen on esteetön pääsy luiskaa pitkin ilman allashissiä" },
    { divingTower: "Uimahypyt eivät ole sallittuja" }),
  page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/tampereen-kehraamo/tekemista/",
    "Tekemistä | Tampereen Kehräämö | Holiday Club",
    { gym: "Kylpylähotellin yhteydessä sijaitsee monipuolinen kuntosali Powerhouse Gym" }),
  page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/tampereen-kehraamo/ravintolat-ja-palvelut/",
    "Ravintolat ja palvelut | Tampereen Kehräämö | Holiday Club",
    { cafe: "Allasbaari Juomat ja pikkupurtavat rennosti kylpytakissa." })
]],
["fi-holiday-club-vierumaen-kylpyla", [
  main({ sauna: "Saunamaailmasta löydät viisi erilaista tunnelmallista saunaa",
    hotTub: "Kaksi poreallasta",
    relaxArea: "Vesihierontapisteitä ja hierovia suihkuja" }),
  page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/vierumaki/tekemista/",
    "Vierumäki aktiviteetit | Vierumäki | Holiday Club | Holiday Club",
    { gym: "hyvin varusteltu kuntohuone" }),
  page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/vierumaki/ravintolat-ja-palvelut/",
    "Ravintolat ja palvelut | Vierumäki | Holiday Club | Holiday Club",
    { cafe: "Tule nautiskelemaan vastapaahdetuista pavuista" }),
  page("https://www.holidayclubresorts.com/en/hotels-resorts/vierumaki/spa-and-treatments/",
    "Vierumäki spa and indoor water park 2024 | Vierumäki | Holiday Club",
    { accessible: "a portable lift can be requested from the reception" })
]],
["fi-kylpylahotelli-rauhalahti", [
  main({ classes: "Kaikille kylpylän asiakkaille avoin vesijumppa",
         cafe: "Allasbaarissa maksuton vesipiste" }),
  page("https://www.rauhalahti.fi/kylpyla/",
    "Kylpylä Kuopiossa – Hyvinvointia ja hauskaa Rauhalahdessa", {
    sauna: "Suomalaiset saunat erikseen miehille ja naisille",
    hotTub: "Käytössänne on kaksi poreallasta (32 ºC)",
    relaxArea: "Monitoimialtaassa on hierontapisteitä, vastavirtalaite ja hierovia vesisuihkuja" }),
  page("https://www.rauhalahti.fi/kylpyla/kuntosali-liikuntasali-ja-ryhmaliikunta/",
    "Kuntosali ja ryhmäliikunta Kuopiossa | Rauhalahti", {
    gym: "Kuntosali + kylpyläkäynti: 20 € / hlö" }),
]],
  ["fi-keurusselan-kylpyla", [
    page("https://www.keurusselkaresort.fi/kylpyla/",
      "Kylpylä - Keurusselkä Resort - Keuruu", {
        sauna: "Miesten ja naisten saunat lämpiävät aina kylpylän aukioloaikoina.",
        hotTub: "Porealtaan lämpötila vähintään 32 astetta.",
        classes: "Kylpylästämme löytyy myös virtuaalivesijumppa" })
  ]],
  ["fi-kruunupuiston-kylpyla", [
    main({ sauna: "Kylpylässä on perinteiset naisille ja miehille erotellut saunat",
      hotTub: "Poreallas Porealtaassa voit uppoutua",
      classes: "Virtuaalijumpat Vesi rentouttaa",
      relaxArea: "rentoutua porealtaiden lempeissä hierovissa suihkuissa. Kokonaisuutta täydentää kylmä-lämmin vaihtoallas jaloille sekä elämyssuihku" }),
    page("https://www.kruunupuisto.fi/vapaa-aika/kuntosali/",
      "Harjoittele kuntosalilla sisällä tai ulkona | Kruunupuisto, Punkaharju",
      { gym: "Kuntosali kertamaksu 6 €" }),
    page("https://www.kruunupuisto.fi/info/aukioloajat/",
      "Aukioloajat - Kruunupuisto", { cafe: "kahvila Ma-pe: 8.30-20.00" })
  ]],
  ["fi-tahko-spa", [
    page("https://tahkospa.fi/allasosasto/", "Allasosasto - Tahko Spa Hotel", {
      sauna: "perinteisen suomalaisen saunan lisäksi höyrysauna",
      hotTub: "porealtaasta sekä lastenaltaasta",
      cafe: "Allasbaari palvelee", relaxArea: "kuntoutus-ja viihdealtaasta" }),
    page("https://tahkospa.fi/kuntosali/", "Kaikille avoin kuntosali Tahkolla",
      { gym: "Tahkon alueen suurin kuntosali sijaitsee Tahko Spassa" })
  ]],
["fi-imatran-kylpyla", [
  // r295: main page has no canonical; strict identity threw. canonicalOptional.
  page(undefined, undefined, { sauna: "Kylpyläosastolla on suomalaiset saunat naisille sekä miehille sekä yhteinen höyrysauna.",
         hotTub: "16 erilaista allasta poreineen",
         cafe: "Kylpylän allasbaarissa on myynnissä",
         relaxArea: "16 erilaista allasta poreineen ja vesihierontapisteineen" },
       {}, { canonicalOptional: true }),
  page("https://www.imatrankylpyla.fi/ukk-faq", "Usein kysytyt kysymykset - Imatran Kylpylä",
    { gym: "kuntosali, omatoiminen Hydrohex-vesijumppa",
      classes: "kuntosali, omatoiminen Hydrohex-vesijumppa" }, {}, { canonicalOptional: true }),
  page("https://en.imatrankylpyla.fi/accessibility", "Accessibility - Imatra Spa",
    { accessible: "There is also a mobile pool hoist between the fitness pool and the Taikajoki area." },
    {}, { canonicalOptional: true })
]],
["fi-hotelli-lahteen-kylpyla", [
  main({ sauna: "Höyrysauna Suomalainen sauna Elämyssauna",
         hotTub: "Porealtaat Kuumavesialtaat Jalkaporealtaat",
         relaxArea: "ihania altaita rentoon lekotteluun ja hierovia poreita nautinnolliseen hemmotteluun" })
]],
  ["fi-aisti-sauna-spa", [
    main({ sauna: "5 erilaista saunaa",
      hotTub: "Aistissa on lämmitetty infinity-allas ja kuumat ulkoporealtaat",
      relaxArea: "Kaikissa altaissa on hierontaominaisuuksia" })
  ]],
  ["fi-simpukka-sauna-tuuri", [
    main({ sauna: "Simpukka-savuaromisaunassaan" })
  ]],
["fi-lapland-hotels-saagan-kylpyla", [
  main({ sauna: "Kylpylästä löytyy perinteinen suomalainen sauna ja hyörysauna",
         hotTub: "Perinteinen poreallas",
         gym: "Kuntosalin käyttö sisältyy kylpylälipun hintaan" })]],
["fi-ametistikylpyla", [
  main({ sauna: "Kylpylästä löytyy niin perinteinen suomalainen sauna kuin höyrysaunakin",
         hotTub: "ametistiluolan poreallas",
         gym: "Kuntosali Ilman kylpyläkäyntiä 11 €" })]],
["fi-pohjanrannan-kylpyla", [
  main({ sauna: "erilliset saunat naisille ja miehille",
         hotTub: "uima-allas, poreallas sekä lastenallas" })]],
["fi-harman-kylpyla", [
  main({ accessible: "Kylpylämme on esteetön, lukuun ottamatta Paanu-osastoa" }),
  page("https://harmankylpyla.fi/altaat-ja-saunat/", "Altaat ja saunat | Härmän Kylpylä",
    { sauna: "Kylpylässämme on suomalaisen saunan lisäksi turkkilainen yhteissauna",
      hotTub: "Keidasallas Poreallas 16 m allas",
      classes: "virtuaalista vesijumppaa varten",
      relaxArea: "Keidasaltaasta löydät rentouttavat elementit; poreet, vesiputouksen ja hierovan vesisienen" }),
  page("https://harmankylpyla.fi/anssin-jussin-areena/kuntosali/", "Kuntosali | Härmän Kylpylä",
    { gym: "Kuntosalille voit ostaa kertalipun" }),
  page("https://harmankylpyla.fi/uikkari/", "Kylpyläkioski Uikkari | Härmän Kylpylä",
    { cafe: "Kylpylätiloissamme palvelee kylpyläkiska Uikkari" })
]],
  // SaniFani/Saana/Lohja Spa/Kulttuurisauna raw-verified 2026-12-12 (r108).
  ["fi-kylpyla-sanifani", [
    page("https://sanifani.fi/aukioloajat-ja-hinnasto/", "Aukioloajat ja hinnat - SaniFani",
      { sauna: "tropiikin hieroviin poreisiin ja nauti rentouttavista löylyistä",
        hotTub: "tropiikin hieroviin poreisiin" }),
    page("https://sanifani.fi/vesiliikunta/", "Vesiliikunta - SaniFani",
      { classes: "ammattilaisten ohjaamille vesiliikuntatunneille" }),
    page("https://sanifani.fi/palvelut/", "Hyvinvointitalon palvelut - SaniFani",
      { cafe: "kylpylä SaniFanin tiloissa" })]],
  ["fi-kuopion-saana", [
    page("https://www.kuopionsaana.fi/sauna-kylpyla/", "Saunat & kylpylä - Saana",
      { sauna: "Kylpylästä löytyy sauna, poreallas",
        hotTub: "Kylpylästä löytyy sauna, poreallas",
        cafe: "Kylpylän puolella palvelee myös baari",
        relaxArea: "lämpötuoleja" })]],
  ["fi-lohja-spa", [
    page("https://www.lohjaspa.fi/kylpyla/altaat-ja-saunat/", "Elämyssaunat ja allasosasto | Lohja Spa & Resort",
      { sauna: "PERINTEISET SAUNAT", hotTub: "kahdessa porealtaassa (+32 C°)",
        classes: "Hydrohex-virtuaalinen allasjumppaohjelma",
        relaxArea: "Lämmitetyt divaanit" }),
    page("https://www.lohjaspa.fi/kylpyla/kuntosali-liikuntatilat/", "Kuntosali ja liikuntahalli | Lohja Spa & Resort",
      { gym: "Tilava 200 neliön kuntosalimme" }),
    page("https://www.lohjaspa.fi/ravintolat/ravintolat/", "Ravintolatilat | Lohja Spa & Resort",
      { cafe: "Hotellin vastaanoton yhteydessä on aulakahvila" }),
    page("https://www.lohjaspa.fi/info/esteettomyys/", "Esteettömyys I Lohja Spa & Resort",
      {}, { accessible: "mutta kylpylä ei ole esteetön" })]],
  ["fi-kulttuurisauna-helsinki", [
    page("https://kulttuurisauna.fi/", "kulttuurisauna – k u l t t u u r i s a u n a",
      { sauna: "Kulttuurisauna is a public sauna",
        relaxArea: "having private discussions in the salon, atrium or the sea, not in the sauna" })]],
  // Bomba/Haikko/Peurunka raw-verified 2026-12-12 (r123); Koli 403 held.
  ["fi-bomba-spa", [
    page("https://www.sokoshotels.fi/hotellit/nurmes/break-sokos-hotel-bomba/kylpyla",
      "Break Sokos Hotel Bomba | Kylpylä - sokoshotels.fi",
      { sauna: "Karjalainen Kyly, suomalainen Sampo ja höyryävä Taivaankansi-saunat",
        hotTub: "poreallas (35°C)",
        classes: "virtuaalivesijumppanäyttö",
        cafe: "Kylpylän allasbaarista voi ostaa",
        relaxArea: "Relax-alueen lämpötuoleissa" },
      {}, { canonicalOptional: true })]],
  ["fi-haikon-kylpyla", [
    page("https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla",
      "Haikko Spa – Rentouttava kylpyläelämys Porvoossa",
      { sauna: "perinteiset suomalaiset saunat +90 °C",
        hotTub: "Poreallas Porealtaaseen mahtuu 6 henkilöä",
        gym: "Haikon moderni kuntosali tarjoaa",
        classes: "Käytössäsi ovat moderni kuntosali, viikkojumpat",
        cafe: "Spa Cafe & Lounge tarjoaa myös",
        relaxArea: "Altaan reunoilla on hierovia pisteitä sekä suihkuja" })]],
  ["fi-peurungan-kylpyla", [
    page("https://peurunka.fi/kylpyla/", "Kylpylä - Peurunka",
      { sauna: "Teemasauna: Saraakallio-sauna",
        hotTub: "porealtaita ylä-ja alatasanteella",
        gym: "Kylpylä ja kuntosalit Ma-Su 8.00-21.00",
        classes: "Hydrohex-vesijumppa",
        cafe: "Kylpylän puolella palvelee allasbaari",
        accessible: "Esteettömän kulkemisen pukutilat",
        relaxArea: "Hemmottelu-ja terapia-allas +30-31°C" })]],
  // Järvisydän/Kuusijärvi/Oittaa raw-verified 2026-12-12 (r122);
  // St. George hotel/member-only, held.
  ["fi-jarvisydamen-jarvikylpyla", [
    page("https://www.jarvisydan.com/jarvikylpyla/",
      "Järvikylpylä - Hotel & Spa Resort Järvisydän",
      { sauna: "Kylpylässämme on 6 saunaa",
        hotTub: "Poreallas Savolaisen bumerangin muotoisessa altaassa",
        cafe: "Allasalueen ylätasanteella sijaitseva allasbaari tarjoaa",
        // FI anchor verified live 2026-12-12 (worker-d-1017-r2), replacing
        // the DE seespa seed source as collector proof. Lounges are
        // rentable/private: maintains the existing seed judgement only;
        // if policy requires public relax areas, revisit the seed value.
        relaxArea: "Kylpylästämme löytyy lounge-tiloja, joita voi vuokrata oman seurueen tai ryhmän käyttöön." }),
    page("https://www.jarvisydan.com/aktiviteetti/kuntosali/",
      "Kuntosali - Hotel & Spa Resort Järvisydän",
      { gym: "Monipuolinen kuntosali palvelee asiakkaita päivittäin klo 6.00-22.00" },
      {}, { canonicalOptional: true })]],
  // Regatta/Kumpeli/Saimaan Rauha raw-verified 2026-12-12 (r127).
  ["fi-regatta-spa", [
    page("https://regattaspahotel.fi/spa-kylpyla/kylpylaosasto/",
      "Kylpyläosasto - Regatta Spa kylpylähotelli Hanko",
      { sauna: "Rentoudu höyrysaunassa ja suomalaisen saunan löylyissä",
        relaxArea: "Terapia-altaan +31°C-asteinen vesi ja vesihierontalaitteet hellivät kehoa ja mieltä" })]],
  ["fi-kumpeli-spa", [
    page("https://hulluporospa.fi/fi/spa/", "Spa | Hullu Poro -Kumpeli Spa",
      { sauna: "Kylpylämme lämpimät altaat, poreet ja lempeät saunat kutsuvat rentoutumaan",
        hotTub: "Kylpylämme lämpimät altaat, poreet ja lempeät saunat" }),
    page("https://hulluporospa.fi/fi/spa/kuntosali",
      "Kuntosali | Hullu Poro -Kumpeli Spa",
      { gym: "Kuntosali on käytettävissä hotellin majoittujille ja kylpylävieraille veloituksetta" }),
    page("https://hulluporospa.fi/fi/spa/suolahuone",
      "Suolahuone | Hullu Poro -Kumpeli Spa",
      { relaxArea: "tekevät suolahuoneesta täydellisen paikan palautumiselle ja hiljaiselle lepohetkelle" })]],
  ["fi-saimaan-rauhan-kylpyla", [
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/saimaan-rauha/kylpyla-ja-hoidot/",
      "Kylpylä ja hoidot | Saimaan Rauha | Holiday Club",
      { sauna: "testaa saunamaailman kaikki neljä erilaista saunaa",
        hotTub: "Hyppyallas (syvyys 2,5m) Poreallas Vauva-allas",
        classes: "kokeile virtuaalivesijumppaa",
        cafe: "Allasosaston kioskilta voi ostaa virvokkeita poistumatta kylpylästä",
        relaxArea: "Löylyjen välissä voit vilvoitella lepotuoleilla" },
      { accessible: "Oman pyörätuolin, lastenrattaiden ja rollaattoreiden käyttö kylpyläosastollamme on hygieniasyistä kiellettyä" }),
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/saimaan-rauha/tekemista/",
      "Tekemistä | Saimaan Rauha | Holiday Club",
      { gym: "Hyvin varustellulta kuntosalilta löytyvät kaikki yleisimmät kuntosalilaitteet" })]],
  ["fi-kuusijarven-saunat-vantaa", [
    page("https://www.cafekuusijarvi.fi/saunat",
      "Kuusijärvi Saunat | Cafe Kuusijärvi",
      { sauna: "Saunat ovat kaikkien vapaassa käytössä yleisövuoroilla",
        accessible: "Savusauna Havu on esteetön" })]],
  ["fi-oittaan-saunat", [
    page("https://www.oittaanetti.fi",
      "Oittaa | Ravintola & Ulkoilukeskus Oittaa",
      { sauna: "Erikseen saunat naisille ja miehille",
        cafe: "Sauna+Buffet arkisin",
        relaxArea: "iso oma terassi" })]],
  ["fi-kuusamon-tropiikin-kylpyla", [
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/kuusamon-tropiikki/kylpyla-ja-hoidot/",
      "Kylpylä Kuusamo ja Ruka | Kuusamon Tropiikki | Holiday Club",
      { sauna: "Miesten ja naisten saunat ovat erikseen, ja näiden lisäksi löytyy myös yhteinen höyrysauna",
        hotTub: "Porealtaita",
        classes: "Virtuaalijumpat sisältyvät kylpylälipun hintaan",
        accessible: "Pääaltaaseen on esteetön pääsy luiskaa pitkin" },
      { divingTower: "Uimahypyt eivät ole sallittuja" }),
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/kuusamon-tropiikki/tekemista/",
      "Tekemistä Kuusamossa | Kuusamon Tropiikki | Holiday Club",
      { gym: "Kuntosalin hinta muille asiakkaille on 5 €/henkilö" }),
    page("https://www.holidayclubresorts.com/fi/kylpylahotellit-resortit/kuusamon-tropiikki/ravintolat-ja-palvelut/",
      "Ravintolat ja palvelut | Kuusamon Tropiikki | Holiday Club",
      { cafe: "Hotellin vastaanoton yhteydessä sijaitsevasta olevasta R-kioskista voit ostaa virvokkeita" })]],
  ["fi-nokian-kylpylahotelli-eden", [
    page("https://www.edengym.fi/en/spa-and-saunas/",
      "Spa and Saunas – Kuntosali EdenGym – Scandic Eden Nokia",
      { sauna: "try a traditional sauna, a wonderfully moist tropical sauna",
        cafe: "our guests are served by the pool bar Pool Market" }),
    page("https://www.edengym.fi/en/the-gym/",
      "The Gym – Kuntosali EdenGym – Scandic Eden Nokia",
      { gym: "The gym is open daily from 06:00 until 23:00." }),
    page("https://www.edengym.fi/en/restaurants-and-hotel/",
      "Restaurants and Hotel – Kuntosali EdenGym – Scandic Eden Nokia",
      { hotTub: "varied hot tubs and swimming pools" })]],
  // r295: Runni front page anchors verified.
  ["fi-runnin-kylpyla", [
    page("https://spahotelrunni.fi/", "Spa Hotel Runni", {
      sauna: "Pääsyn kylpylään ja savusaunaan yleisövuoroilla to-la",
      hotTub: "Hydrohex vesijumpasta sekä porealtaista",
      classes: "Hydrohex vesijumpasta sekä porealtaista",
      gym: "10 käyntikertaa täysin uudistuneelle kuntosalille",
      relaxArea: "rentoutumaan vesihieronta-altaisiin" })]],
  // r315: Ukkohalla standalone (seeded r303, relax anchor verified).
  ["fi-ukkohallan-saunamaailma-hyrynsalmi", [
    page("https://ukkohalla.fi/saunamaailma/", "Saunamaailma - Ukkohalla", {
      sauna: "luolasaunan, höyrysaunan",
      hotTub: "hemmottele itseäsi vaikkapa ulkoporealtaassa tähtitaivaan alla",
      gym: "kuntosalin, jonka käyttö sisältyy kylpylälippuun",
      cafe: "Allasbaarissa voit nauttia virkistävän juoman tai pientä purtavaa",
      relaxArea: "virkistäytymisaltaan hierontalaitteineen" })]],
]);


export function spaFilterSources(market, facility) {
  if (market !== "fi") return [];
  const venue = spaAdditions.find(a => a.id === facility.id);
  if (!venue) {
    // Standalone filter pages (hours collected elsewhere, e.g. SaniFani,
    // Saana, Lohja Spa, Kulttuurisauna): explicit url+title per page,
    // identity still enforced by spaPage canonical+title on apply.
    return facility.sections
      .filter(section => section.id === facility.id)
      .flatMap(section => (pages.get(section.id) ?? [])
        .filter(rule => rule.url && rule.title)
        .map(rule => ({ ...rule, sectionId: section.id,
          keys: Object.keys({ ...rule.proof, ...rule.absent }) })));
  }
  return facility.sections.flatMap(section => {
    if ((section.id !== venue.id && !venue.additionalHours?.includes(section.id)) || section.sources?.hours?.url !== venue.url) return [];
    return (pages.get(section.id) ?? []).map(rule => ({ ...rule, sectionId: section.id, title: rule.title ?? venue.title,
      url: rule.url ?? venue.url, keys: Object.keys({ ...rule.proof, ...rule.absent }) }));
  });
}

export function applySpaFilters(rule, section, html, checkedAt) {
  if (section.id !== rule.sectionId) throw new Error("Wrong spa amenity section");
  const { body } = spaPage(html, rule.url, rule.title, { canonicalOptional: rule.canonicalOptional });
  for (const key of rule.keys) {
    const old = section.amenities[key];
    if (old?.available != null || old?.source || !body.includes(rule.proof[key] ?? rule.absent[key])) continue;
    section.amenities[key] = { available: key in rule.proof, source: { url: rule.url, checkedAt } };
  }
}