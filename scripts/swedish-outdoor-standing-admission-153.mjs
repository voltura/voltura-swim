import {createHash} from "node:crypto";
import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";
import {sudersandVisibleArticle156,sudersandPoolUrl156} from "./swedish-sudersand-stream156.mjs";

export const outdoorStandingRules153={
 "boda-sands-badland":{
  url:"https://www.bodasand.se/gora/bad/badlandet/",title:"Senast publicerade boendevillkor – badlandet",format:"outdoorStanding153",
  heading:"Boende vecka 33–34 och separata dagsbiljetter",prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
 },
 "hassela-aventyrsland":{
  url:"https://hasselaif.se/aventyrsland.html",title:"Senast publicerade dagsentré – säsongsbad",format:"outdoorStanding153",
  heading:"Dagsentré och småbarn",prices:true,requiredPriceRows:2,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
 },
 "torsebrobadet":{
  url:"https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/torsebrobadet.4930.html",title:"Senast publicerade badentré – ej bekräftad 2027",
  format:"outdoorStanding153",heading:"Torsebrobadets dags- och säsongskort",prices:true,requiredPriceRows:5,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
 },
 "huarodsbadet":{
  url:"https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/huarodsbadet.4928.html",title:"Senast publicerade badentré – ej bekräftad 2027",
  format:"outdoorStanding153",heading:"Huarödsbadets dags- och säsongskort",prices:true,requiredPriceRows:7,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
 }
};
// Current native exact operator / local authority articles, 2027-01-02
// 10:53:25–26 UTC. No claim that last season's published amount or
// accommodation condition is guaranteed for 2027. Do not copy dated
// memberships, infer missing fees, or replace valid historical adapters.
export const outdoorStandingReceipts153={
 "boda-sands-badland":{
  title:"Äventyrsbad, badland & boka pool på Öland hos Böda Sand | Böda Sand",
  digest:"f708e3a9e5636aad7114e33725cf6484f87b1509e9e6fac8f76b9ebe8edb12b3",
  proofs:[
   "Under vecka 33 och 34 är inträdet till badlandet gratis för alla boende gäster.",
   "Dessa veckor behövs ingen förbokning - det är bara att komma på drop-in.",
   "Visa upp ditt boendeband som du får vid incheckning.",
   "Boende gäster förköper poolbiljetter. Dagsbesökare köper biljett i entrén",
   "2027 är badlandet öppet 4 juni - 29 augusti",
   "Öppet dagligen från 18 juni till och med 23 augusti"
  ],
  prices:["Senast publicerade boendevillkor: fri entré vecka 33–34 med boendeband"],
  terms:[
   "Operatören publicerar öppning 4 juni–29 augusti 2027 men anger även andra datum i snabbfakta. Villkoret om boende vecka 33–34 är inte uttryckligen daterat 2027. Kontrollera årets priser, villkor och tider.",
   "Det publicerade villkoret ger boende med boendeband fri entré och drop-in dessa veckor. Övrig tid förköper boende poolbiljetter.",
   "Dagsbesökare köper separat biljett i entrén i mån av plats efter kl. 11 enligt publicerade villkor; aktuellt belopp anges inte. Ingen platsgaranti."
  ]
 },
 "hassela-aventyrsland":{
  title:"ÄVENTYRSLAND | hasselaif.se",
  digest:"dcd8fdd331364cedf41440c0a012ba0e7e130c7d7877dfdcd19e4d382eb22fcf",
  proofs:[
   "TACK! för i år - med hopp om att ses igen under 2027",
   "DAGSENTRÉ: 120:- /person (samma pris barn/vuxna)",
   "0-2 år= GRATIS",
   "Nej, vi har inga rabatterade familje-kort, det är samma entré/säsongs-kostnad för vuxna och barn.",
   "(inbetald mellan 1/1 - 1/6 2026)"
  ],
  prices:["Dagsentré barn/vuxen: 120 kr/person","Barn 0–2 år: gratis"],
  terms:[
   "Senast publicerade dagsentré på föreningens ordinarie frågor och svar. Föreningen hoppas öppna 2027, men årets säsong och priser är ännu inte bekräftade. Kontrollera före besök.",
   "Ingen rabatt för familjekort enligt det publicerade villkoret; dagsentré med samma pris för vuxna och barn samt särskilt villkor för 0–2 år.",
   "Säsongs- och medlemskortsbelopp med uttryckliga villkor från 2026 omfattas inte av ett bekräftat 2027-erbjudande."
  ]
 },
 "torsebrobadet":{
  title:"Torsebrobadet | Kristianstads kommun",
  digest:"94f4f6f72af4a21d85157c13efb76cb3b5ec7445d7d029d428afba746ef7993d",
  proofs:[
   "Observera att kommunens säsongskort för friluftsbad gäller inte på Torsebrobadet.",
   "Torsebrobadet Kategori Avgift Vuxen 60 kr Barn 0–17 år 40 kr Säsongskort familj (2 vuxna + 3 barn) 1050 kr Säsongskort vuxen 600 kr Säsongskort barn 400 kr",
   "Vi är helt kontantfria.",
   "Uppdaterades: 22 juni 2026"
  ],
  prices:["Dagsentré vuxen: 60 kr","Dagsentré barn 0–17 år: 40 kr","Säsongskort familj (2 vuxna + 3 barn): 1050 kr","Säsongskort vuxen: 600 kr","Säsongskort barn: 400 kr"],
  terms:[
   "Senast publicerade Torsebrobadets priser på kommunens 2026-uppdaterade sida; inte bekräftade 2027. Kontrollera årets priser och säsong.",
   "Kommunens gemensamma säsongskort för friluftsbad gäller inte på Torsebrobadet.",
   "Kontantfri anläggning; betalning med Swish eller kort enligt sidan."
  ]
 },
 "huarodsbadet":{
  title:"Huarödsbadet | Kristianstads kommun",
  digest:"81dce7accd1b7ce92045ac4a593a5e4f3ee626802aea752703b0c1cc0ecba0c9",
  proofs:[
   "Huaröds friluftsbad driftas av Huaröds byalag.",
   "Grupp: 100 kronor, 2 vuxna och 3 barn Vuxen: 40 kronor, från 18 år Ungdom: 25 kronor, 7–17 år",
   "Säsongskort Familj: 700 kronor Vuxen: 400 kronor (från 18 år) Ungdom: 275 kronor (7–17 år)",
   "Alla barn som ej fyllt 7 år badar fritt.",
   "Samtliga besökare betalar entré oavsett om man badar eller ej.",
   "Kommunens säsongskort för friluftsbad gäller inte på Huarödsbadet.",
   "Uppdaterades: 20 april 2026"
  ],
  prices:["Dagsentré barn under 7 år: gratis","Dagsentré ungdom 7–17 år: 25 kr","Dagsentré vuxen från 18 år: 40 kr","Dagsentré grupp (2 vuxna och 3 barn): 100 kr","Säsongskort familj: 700 kr","Säsongskort vuxen från 18 år: 400 kr","Säsongskort ungdom 7–17 år: 275 kr"],
  terms:[
   "Senast publicerade Huarödsbadets priser på kommunens 2026-uppdaterade sida; inte bekräftade 2027. Kontrollera årets priser och säsong.",
   "Samtliga besökare betalar entré även om de inte badar; barn under 7 år har separat fri entré. Betalning med Swish enligt sidan.",
   "Kommunens gemensamma säsongskort för friluftsbad gäller inte på Huarödsbadet; byalagets produkter är separata."
  ]
 }
};
// Wave154 native normalized article receipts (2 January 2027, 11:06:49 UTC).
// Current exact Slite 2027 season. Mölle primary standing operator pool
// inventory (camping page https://firstcamp.se/destinationer/molle-hoganas
// native SHA256 95619c3c79817b330903f79e94d9da1695d1d7f5704ac703c54e16089ca02500;
// activity page SHA256 fa15643e7967cab34e5f7d4974a40a8eda50a236db93fc93ff9243e65f751223
// explicitly labels 2026). Höganäs municipal identity SHA256
// edaf2eaa8244293c5d0b8311eea54a043a67c0820fd8bde8acd23ef5f40b28e1.
// Överkalix old operator URL redirects; local DMO exact pool/address remains
// current and operator new Grand Arctic Resort page confirms campsite and
// summer pool: https://explorethenorth.se/lodges/grand-arctic-resort SHA256
// d4dabf217bd699f91373e6b3a10eaa056f0f061c5bfba631ff139c54f8e815e9.
// Västervik current Jungfruskär detail confirms same family ticket term
// (https://vastervikresort.se/bo/stugor-studiolagenheter-och-villavagnar/jungfruskar/
// SHA256 ca9b14d27e51a297a7257165356e3d6de2878eb2493a729a2546f4337e2e1863).
// Current bad page shows closed season, old crossed-out rate and 100 kr
// end-season offer, normalized SHA256 c27899e3ef5e0f6f07bcb97eafc90b6004cf9c1da09c659db9421c4091a6512d.
// Preserve price booking adapter and never infer or promise an external fee.
Object.assign(outdoorStandingRules153, {
  "slite-strand-resort-pool": {
    "url": "https://www.slitestrand.se/aktiviteter/poolen-paa-strandbaren/",
    "title": "Poolentré 2027 – boendegästers första timme",
    "format": "outdoorStanding153",
    "heading": "Solsängsbokning och särskilt boendevillkor",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "first-camp-molle-utebad": {
    "url": "https://firstcamp.se/aktiviteter/pool",
    "title": "Poolentré – ingår för boende",
    "format": "outdoorStanding153",
    "heading": "Mölle–Höganäs boendevillkor",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "overkalix-camping-utebad": {
    "url": "https://www.visitoverkalix.se/se-och-goera/sommaraktiviteter/sommarpool/",
    "title": "Poolentré – ingår för boende på campingen",
    "format": "outdoorStanding153",
    "heading": "Boende och separata dagskort",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "vastervik-resort-upplevelsebad": {
    "url": "https://vastervikresort.se/bo/stugor-studiolagenheter-och-villavagnar/",
    "title": "Poolentré – boendegästers familjebiljett",
    "format": "outdoorStanding153",
    "heading": "Längre stugvistelse och separat badentré",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "slite-strand-resort-pool": {
    "title": "Poolen på Strandbaren - Slite Strand Resort",
    "digest": "d1de0862ec2a32d4937e51de58b07b15eb6905a91d3c9d283a79df3daae271cb",
    "proofs": [
      "Öppettider 2027 11.00-18.00 mellan 25:e Juni till 14:e Augusti.",
      "För våra boendegäster ingår första timmen vid bokning samma dag i receptionen.",
      "För att bada i poolen måste du boka och betala för en fast solsäng.",
      "Barn under 18år endast i målsmans sällskap."
    ],
    "prices": [
      "Boende: första timmen ingår vid bokning samma dag i receptionen"
    ],
    "terms": [
      "Villkoren står på operatörens uttryckliga 2027-säsongssida för poolen på Strandbaren. Kontrollera tillgänglighet, pris och villkor vid bokning.",
      "Dagsbesökare och ytterligare timmar: betald fast solsäng krävs. Beloppet framgår inte på anläggningens sida; se separat bokning.",
      "En säng rymmer två vuxna och upp till två badande barn under 12 år; 13–18 år behöver egen solsäng. Under 18 år endast med målsman. Bad och handdukar ingår i solsängsbokningen."
    ]
  },
  "first-camp-molle-utebad": {
    "title": "Campingar med pool | Sverige, Norge och Danmark | First Camp",
    "digest": "c2b42f69c5b087128109e8ae32db740cb81f40f231faa28781a04941184b8f84",
    "proofs": [
      "Mölle - Höganäs På mysiga Mölle väntar både pooläventyr, aktiviteter och roliga utflykter.",
      "Två pooler Entré ingår för boende gäster Kombinera aktiviteter och utflykter Till destinationen Ansia"
    ],
    "prices": [
      "Poolentré ingår för boende vid First Camp Mölle–Höganäs"
    ],
    "terms": [
      "Stående boendevillkor på operatörens poolöversikt, även bekräftat på campingens egen destinationssida. Kontrollera årets öppettider och villkor.",
      "Under 2026 var vecka 27–32 endast för campingens boende; motsvarande 2027-datum och tillgång för dagsbesökare är ännu inte uttryckligen bekräftade.",
      "Inget aktuellt pris för externa dagsbesökare kan utläsas. Förväxla inte boendevillkoret med fri allmän entré."
    ]
  },
  "overkalix-camping-utebad": {
    "title": "Sommarpool - Visit Överkalix",
    "digest": "2bd79f43f0774803cdbaeca6f1f9986ab46945aeee9188a93de9bffa0a42a3fe",
    "proofs": [
      "Den härliga poolen och barnpoolen på Överkalix Camping håller +27° och kan nyttjas gratis av alla boendegäster under vistelsen.",
      "Dagskort finns att köpa för de som inte bor på campingen.",
      "Adress Överkalix Camping Bulandsgatan 2, Överkalix"
    ],
    "prices": [
      "Poolentré ingår för boende på Överkalix Camping"
    ],
    "terms": [
      "Stående boendevillkor på lokal besöksorganisationens aktuella sida för sommarpoolen. Kontrollera 2027 års utbud, öppettider och villkor med campingen.",
      "Det finns separata dagskort för övriga besökare; aktuella belopp framgår inte. Se inte boendevillkoret som fri allmän entré.",
      "Anläggningens tidigare säsongspriser gäller inte som en bekräftad 2027-tariff; den gamla operatörssidan har ersatts."
    ]
  },
  "vastervik-resort-upplevelsebad": {
    "title": "Stuga i Västervik | Boka idag | Västervik Resort",
    "digest": "5de013a0bf4117486c5e3d8cc47728461f24b3853610a6399d5c862d1bf785e9",
    "proofs": [
      "Upplevelsebadet ingår inte i priset förutom om du bor mer än 7 nätter.",
      "Då ingår 1 familjebiljett/ 7 nätters period.",
      "Som boende gäst hos oss kostar Upplevelsebadet 160kr/person.",
      "Du kan också köpa en familjebiljett för 465kr (2 vuxna+3 barn)."
    ],
    "prices": [
      "Stugboende längre än sju nätter: en inkluderad familjebiljett per sjunättersperiod"
    ],
    "terms": [
      "Stående villkor på resortens egen boendesida. Kontrollera 2027 års villkor, när badet är öppet och vilka boenden erbjudandet gäller.",
      "Badet ingår normalt inte i boendet. För kortare vistelser och externa dagsbesök betalas separat entré; resorten annonserar rabatter för boende.",
      "Badets sida är fortfarande säsongsstängd och visar motstridiga tidigare entrépriser jämfört med boendesidan. Inget belopp presenteras som gällande 2027."
    ]
  }
});
// Wave155 exact current operator articles, native normalized receipts
// checked 2 January 2027. Separate historical amounts from standing visitor terms.
Object.assign(outdoorStandingRules153, {
  "parkenbadet": {
    "url": "https://parkenzoo.se/infor-besoket/fragor-svar/",
    "title": "Parkentré – dagsbiljett och säsongskort 2027",
    "format": "outdoorStanding153",
    "heading": "Badentré ingår i parkens biljett",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "lundegards-beachpool": {
    "url": "https://lundegard.se/aktiviteter/beachpoolen/",
    "title": "Senast publicerade badentré – säsongsbad",
    "format": "outdoorStanding153",
    "heading": "Entré till badområdet och barnvillkor",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "sydpoolen-saxnas": {
    "url": "https://kcsaxnas.se/boende/camping",
    "title": "Poolentré – stående villkor för campinggäster",
    "format": "outdoorStanding153",
    "heading": "Campingbokning sju nätter och rabatterad entré",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "parkenbadet": {
    "title": "Frågor & Svar – Parken Zoo",
    "digest": "1d075f175e4f93e68b8033a2ce5c2aa9065b709b28bc105be48c39ce67c29d9d",
    "proofs": [
      "Hos oss ingår allt i entrén – Djurparken, fria åk i Tivolit, Parkenbadet och konserter! Det gäller både dagsbiljetter och säsongskort, under respektive upplevelses öppettider och programdagar.",
      "Då är säsongskort 2027 det perfekta valet! Allt ingår och ni kan besöka oss hur många gånger ni vill under parkens öppetdagar.",
      "Ledsagare eller assistent till gäst med synlig eller dold funktionsvariation erhåller fri entré mot uppvisande av ett ledsagar-/assistensintyg"
    ],
    "prices": [
      "Parkenbadet ingår i parkens dagsbiljett och säsongskort 2027 när badet är öppet"
    ],
    "terms": [
      "Stående villkor på Parken Zoos aktuella frågor och svar. Badet omfattas av respektive upplevelses öppettider och programdagar. Kontrollera 2027 års badöppning och biljettpris.",
      "Det aktuella priset för parkbiljetten framgår inte på denna informationssida. Ingen separat offentlig badentré under parkens dagöppet är bekräftad för 2027.",
      "Ledsagare eller personlig assistent kan få fri parkentré mot intyg enligt operatörens besöksvillkor."
    ]
  },
  "lundegards-beachpool": {
    "title": "Beachpoolen – tempererad utomhuspool på Öland | Lundegård",
    "digest": "e973f57fae9bb0b0896a165f42a7165179207ba9353810723f33857d600a08f5",
    "proofs": [
      "Alla som tillträder poolområdet betalar inträde, även de som inte badar.",
      "Barn under 2 år badar kostnadsfritt tillsammans med en vuxen.",
      "Dagsentré 80 kr, 7-dagarskort 490 kr, säsongsband 1 200 kr. Säsongsbandet gäller endast incheckade gäster och bärs under hela vistelsen.",
      "Poolen har öppet sista dagen för säsongen söndag 17/8"
    ],
    "prices": [
      "Barn under 2 år: kostnadsfritt tillsammans med en vuxen"
    ],
    "terms": [
      "Stående besöksvillkor och småbarnsundantag på operatörens ordinarie frågor och svar. Kontrollera årets villkor och priser inför säsongen 2027.",
      "Separat inträde krävs även för den som inte själv badar, med det publicerade undantaget för barn under två år.",
      "Senast visade belopp: dagsentré 80 kr, 7-dagarskort 490 kr, säsongsband 1 200 kr endast för incheckade gäster. Sidan har äldre säsongsdatum; beloppen är inte bekräftade för 2027."
    ]
  },
  "sydpoolen-saxnas": {
    "title": "Boka Campingplats på Öland! Tält, Husvagn & Husbil | Saxnäs Camping",
    "canonical": "",
    "digest": "697b8794b8cc297ef780631514e6e5959f559f5722e79e30f68147ca2b57cf17",
    "proofs": [
      "Camping & Husbil",
      "Rabatterad entré till Sydpoolen och om du bokar 7 nätter ingår 10-entréer till Sydpoolen.",
      "Saxnäs Camping Öland AB Saxnäs 402-404 386 95 Färjestaden, Sweden"
    ],
    "prices": [
      "Campingbokning 7 nätter: 10 entréer till Sydpoolen ingår"
    ],
    "terms": [
      "Operatörens aktuella campingbokningssida anger att campinggäster har rabatterad entré. Kontrollera 2027 års villkor, eventuell förskottsbetalning och tillgång när du bokar.",
      "Poolentré ingår inte generellt för alla gäster. Det publicerade villkoret om 10 entréer gäller campingbokning om sju nätter; tillämpning på andra boendeprodukter är inte bekräftad.",
      "Aktuella dagsbesöksbelopp anges inte på campingbokningssidan; den separata prislistan är fortfarande märkt 2026."
    ]
  }
});
// Wave155 exact standing partner accommodation condition, checked natively.
Object.assign(outdoorStandingRules153, {
  "gasthamnspoolen-ulvohamn": {
    "url": "https://ulvohotell.se/sv/upptack-ulvon",
    "title": "Badband – boende och dagsbesök",
    "format": "outdoorStanding153",
    "heading": "Badband till Gästhamnspoolen",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "gasthamnspoolen-ulvohamn": {
    "title": "Upptäck Ulvön | Ulvö Hotell",
    "digest": "9525bba9919d140c4173d6ad7466f5cd9d482cfb016be6bb164b18ac4e083369",
    "proofs": [
      "Gästhamnspoolen Den stora poolen ligger i Ulvöhamn, alldeles nedanför hotellet och sköts av Ulvö Lakeside Resort.",
      "Du köper ditt badband i bageriet i den röda sjöboden bredvid poolen och Ulvö Hamnkrog.",
      "Badband ingår för gäster som bor på Ulvö Hotell och hämtas ut i receptionen."
    ],
    "prices": [
      "Badband till Gästhamnspoolen ingår för gäster på Ulvö Hotell"
    ],
    "terms": [
      "Stående villkor på hotellets egen aktuella besöksinformation för den stora poolen vid hamnen. Kontrollera 2027 års öppning och tillgång.",
      "Dagsbesökare köper badband i bageriet i röda sjöboden intill poolen; aktuellt belopp anges inte.",
      "Hotellets gäster hämtar sitt inkluderade badband i receptionen. Uppgifterna avser Gästhamnspoolen, inte den mindre poolen uppe vid Ulvö Lakeside Resorts stugby."
    ]
  }
});
// Wave156 direct current replacement operator. The old .se /pool route redirects to a 404 on .eu.
// Exact identity and two summer pools independently corroborated by the new operator's activity page
// https://kostalodge.eu/aktiviteter normalized SHA256 078d6a9c163ea4b9fe50a29448f6ab24fc11a84e174ef0d6ff858c2c16c23f11
// and destination record https://destinationkosta.se/sv/KostaLodge b27e0710deb21bb0b3e3380b94dc362d99b21654f71c75a7c7b591a9e726fd89.
// Do not use the older 2026 Early Bird package or winter jacuzzi tariff as current outdoor pool pricing.
Object.assign(outdoorStandingRules153, {
  "kosta-lodge-poolomrade": {
    "url": "https://kostalodge.eu/home/st-llplats",
    "title": "Poolentré – tillägg för ställplatsgäster",
    "format": "outdoorStanding153",
    "heading": "Högsäsongens separata badtillägg",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "kosta-lodge-poolomrade": {
    "title": "Ställplats | Losta Lodge - Lodgify your lifestyle",
    "digest": "cccc8a507300480d18d2678bd3c51f79187ac2f1400f8fd4268fc4c4f30d4afd",
    "proofs": [
      "Jacuzzi och bastu ingår under lågsäsong 1 september – 26 juni.",
      "Under högsäsong kan Jacuzzi, bastu och pooler köpas till.",
      "Välj till att bada i två uppvärmda pooler på utedäck under högsäsong.",
      "Rentalcenter, äventyrsgolf och pooler endast öppet under sommarsäsong.",
      "ADRESS: Stora vägen 2 36543 Kosta"
    ],
    "prices": [
      "Ställplatsgäster under högsäsong: badtillägg för utomhuspoolerna (belopp ej publicerat)"
    ],
    "terms": [
      "Kosta Lodges ordinarie ställplatsvillkor på operatörens nya webbplats: poolentré köps som tillägg under högsäsong; aktuellt belopp anges inte. Kontrollera 2027 års priser och öppethållande.",
      "Under lågsäsong 1 september–26 juni anges jacuzzi och bastu som inkluderade för ställplatsgäster. Utomhuspoolerna är endast sommaröppna; villkoret innebär inte fri poolentré vintertid.",
      "Gäller Kosta Lodge, Stora vägen 2, inte separat Kosta Bad & Camping eller Safariparkens ställplats. Dagsbesökares och hotell-/stuggästers aktuella poolavgifter är inte bekräftade."
    ]
  }
});
// Wave156 direct current Rätan and Tofta exact standing pool inclusion, observed 12:08 UTC.
// Rätans pool article https://ratanscamping.se/kontakt normalized SHA256 44b8be5b7e66ffb058ea5d6672d3e6ebeb3de99516101b94736b9b853a0c01e3
// confirms exact two outdoor pools. https://ratanscamping.se/priser normalized 84633cf54cc225e606a607431af3c17be4429154b197bcf888a09b36b26ab8d0 explicitly labels 2023 tariff; do not reproduce it as current.
// Tofta exact public pool article https://www.toftagarden.se/pub-pool normalized 51a6273b4760051723be79e29eae7b67a4857065ba911429bc72474f9ff9ffb3 confirms separate other guests paid entry; prior link retained.
Object.assign(outdoorStandingRules153, {
  "ratansbadet": {
    "url": "https://ratanscamping.se/",
    "title": "Poolentré – ingår för camping- och stuggäster",
    "format": "outdoorStanding153",
    "heading": "Boendevillkor för Rätansbadet",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "toftagarden-pool": {
    "url": "https://www.toftagarden.se/vanliga-fr%C3%A5gor",
    "title": "Poolentré – ingår för hotellgäster",
    "format": "outdoorStanding153",
    "heading": "Inkluderat för boende på Hotell Toftagården",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "ratansbadet": {
    "title": "Rätans Camping",
    "digest": "2019665d4630df3b38cc01f8758fcc03c849c0ae1e50b6c9fa52285a9d4fa2e5",
    "proofs": [
      "Alla som bor på campingen eller i stugorna, har fri entre till badet.",
      "Campingen har öppet året runt, reception och bad håller öppet från juni fram till mitten av augusti.",
      "Det finns två pooler, omklädningsrum med duschar och bastu."
    ],
    "prices": [
      "Fri entré till Rätansbadet för camping- och stuggäster"
    ],
    "terms": [
      "Stående villkor på campingens egen aktuella webbplats: inkluderad badentré för gäster som bor på campingen eller i stugorna. Kontrollera 2027 års öppning och tillgång.",
      "Utomhusbadet är säsongsöppet; campingens öppethållande året runt innebär inte att poolerna är öppna året runt.",
      "Den separat publicerade prislistan är daterad 1 juli 2023; aktuella dagsbesöks- och säsongskortsavgifter är inte bekräftade för 2027."
    ]
  },
  "toftagarden-pool": {
    "title": "Vanliga frågor - Tofta",
    "digest": "677acee7a8a0c45719dc65aad96f0df27d19c0c0ecb0810f6270300ce2fef08f",
    "proofs": [
      "Vi har en säsongsöppen pool som är 1,30m djup och alla boende gäster på Hotell Toftagården har fri tillgång till poolen.",
      "Adress Spireavägen 14, 622 66 Gotlands Tofta"
    ],
    "prices": [
      "Fri tillgång till poolen för boende på Hotell Toftagården"
    ],
    "terms": [
      "Hotellets ordinarie frågor och svar bekräftar inkluderad tillgång till den säsongsöppna poolen för hotellgäster. Kontrollera 2027 års öppning och tillgång.",
      "Hotellets separata poolinformation anger entréavgift för andra gäster i receptionen eller puben när den är bemannad, men aktuellt belopp anges inte.",
      "Villkoret gäller boende på Hotell Toftagården, inte generellt boende i privata bostadsrättslägenheter på samma område eller fri dagsentré."
    ]
  }
});
// Wave156 exact native streamed pool article and independently verified
// current browser-visible article normalized to the exact same digest.
// Resort FAQ independently corroborates all guests pay, including lodging.
// No 2027 price claimed from the earlier season's undated amount rows.
Object.assign(outdoorStandingRules153, {
  "sudersands-utomhusbad": {
    "url": "https://www.sudersand.se/sv/aktiviteter/barn-och-familjeaktiviteter/pool-med-vattenrutschbana",
    "title": "Poolentré – separat avgift för alla besökare",
    "format": "outdoorStanding153",
    "heading": "Badbiljett även för boende och icke badande",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "sudersands-utomhusbad": {
    "title": "Utomhuspooler & vattenrutschbana på Sudersand | Sudersand Resort",
    "canonical": "https://sudersand.se/sv/aktiviteter/barn-och-familjeaktiviteter/pool-med-vattenrutschbana",
    "digest": "decf0a1319c6ff99c6f4f76b97a8dc49473aee2d94ac12988d8133f41841765e",
    "proofs": [
      "Poolområdet erbjuder en barnpool, en vuxenpool, en spännande vattenrutschbana och bekväma solstolar.",
      "Entrébiljetter köper ni i kiosken vid entrén och ger tillgång till hela området, inklusive poolerna, vattenrutschbanan och toaletten intill relaxentrén.",
      "Alla som vistas inom poolområdet behöver betala entré, även om man inte badar.",
      "Sista öppna dagen för säsongen är söndag 23 augusti.",
      "Veckokort vuxen (7 dagar)",
      "Säsongskort barn (upp till 12 år)"
    ],
    "prices": [
      "Separat entréavgift för alla i poolområdet (2027 års belopp ej bekräftat)"
    ],
    "terms": [
      "Stående villkor på anläggningens aktuella poolinformation: alla som vistas i poolområdet betalar, även den som inte badar. Poolentré ingår inte generellt i boendet. Kontrollera 2027 års priser och öppethållande.",
      "Badbiljetterna köps i kiosken vid entrén och avser pooler, vattenrutschbana och toaletten intill relaxentrén; vecko- och säsongskort publiceras som separata produkter.",
      "Sidan visar den tidigare säsongens prislista och sista öppetdag söndag 23 augusti; aktuella belopp 2027 är inte bekräftade. Egen mat och dryck får inte medtas enligt resortens publicerade regler."
    ]
  }
});
// Wave156 standing membership scope, exact current operator source. Current
// 2027 season announcement at https://www.valkebobadet.se/Start normalized ce12add5ac1618bd5a49afda67fe72350e453f661920a6bf76b2d3a69a68e9c7
// links prior 2026 opening hours, while the separate expired 2026 tariff rule is retained.
// https://www.valkebobadet.se/Priser normalized bf84b28365d590d821bdf1e92082ffed929702ce8a10e19c1eafb6ea862a008b displays earlier fee rows; no assumed 2027 amount.
Object.assign(outdoorStandingRules153, {
  "valkebobadet": {
    "url": "https://www.valkebobadet.se/Medlemskap/Information",
    "title": "Badentré – barn under tre och medlemskap",
    "format": "outdoorStanding153",
    "heading": "Stående barn- och medlemsvillkor",
    "prices": true,
    "requiredPriceRows": 3,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(outdoorStandingReceipts153, {
  "valkebobadet": {
    "title": "Valkebobadet",
    "canonical": "",
    "digest": "1b7233d0b67c1ecad6b41cba3fa28503df3927e94a74ff562ecfcb61838ac74a",
    "proofs": [
      "När du köper badkort blir du automatiskt medlem under innevarande säsong.",
      "Fritt bad under säsongen för familjemedlemmar tillhörande samma hushåll (max 2 vuxna och 4 barn 3-19 år).",
      "Barn under tre år går in gratis och behöver inget badkort.",
      "Personligt medlemskap Fritt bad under säsongen för en person",
      "Medlemskapet betalas i entrékassan när du hämtar ut dina badkort. Du kan betala med kort eller swish."
    ],
    "prices": [
      "Barn under 3 år: fri entré, inget badkort krävs",
      "Personligt medlemskap: säsongsbad för en person",
      "Familjemedlemskap: säsongsbad, samma hushåll (max 2 vuxna + 4 barn 3–19 år)"
    ],
    "terms": [
      "Stående villkor på föreningens ordinarie medlemsinformation. Badet är säsongsstängt och välkomnar besökare åter sommaren 2027. Kontrollera årets öppning och avgifter.",
      "Familjemedlemskap gäller samma hushåll med möjlighet till tillägg för extra barn. Barn under tre år går in gratis utan badkort. Personligt medlemskap avser en person.",
      "Medlemskap betalas i entrén när badkorten hämtas ut, med kort eller Swish. Den tidigare prislistan avser 2026; aktuella belopp och årets öppningserbjudande är ännu inte bekräftade för 2027."
    ]
  }
});
export function isOutdoorStandingRule153(facility,section,rule){
 const expected=outdoorStandingRules153[section];
 return facility===section&&Boolean(expected)&&Object.entries(expected).every(([key,v])=>rule?.[key]===v);
}
export function inactiveLegacyOutdoor153(facility,section,rule,today){
 if(facility!==section||!["huarodsbadet","torsebrobadet"].includes(section))return false;
 const title=section==="huarodsbadet"?"Priser och badentré":"Dagsentré (2026)";
 return rule.title===title&&rule.url===outdoorStandingRules153[section].url&&rule.validTo==="2026-12-31"&&today>rule.validTo;
}
// The operator's page contains two different properties. The complete visible
// Kosta Lodge standing-offer block (before the separate Safaripark H1) was
// re-reviewed 2027-01-02. Whole-page digest changed from cccc8a... to
// 35f87d36058286817e72e75c449e7b7fcee5d56f35f32d3948dd697d822bf9f6; all
// existing exact proofs, canonical and title remained. The owner activities
// and destination pages still have the original verified complete digests.
// Pin the entire relevant visible block, not just individual keywords, so
// unrelated text after the distinct property cannot reopen this fact.
const kostaStandingScope160="a6689ff268a7227c1fbf1c738851decc57546a4dc24f8a51a28f6a58dbddadab";
export function kostaStandingScopeDigest160(article){
 const text=article?.text,heading="Kosta Safariparks ställplats";
 if(typeof text!=="string"||!Array.isArray(article.headings)||article.headings.join("|")!=="Ställplatser|"+heading||
    !text.startsWith("Ställplatser Ställ husbilen mitt i småländska glasriket! ")||text.split(heading).length!==2)return undefined;
 const end=text.indexOf(heading);
 if(end<=0)return undefined;
 return createHash("sha256").update(text.slice(0,end).trim()).digest("hex");
}
export function parseOutdoorStandingArticle153(article,rule,today){
 const section=Object.keys(outdoorStandingRules153).find(id=>isOutdoorStandingRule153(id,id,rule));
 if(!section||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected outdoor seasonal admission period");
 const r=outdoorStandingReceipts153[section];
 if(article?.canonical!==(r.canonical??rule.url)||article.title!==r.title||(article.digest!==r.digest&&!(section==="kosta-lodge-poolomrade"&&kostaStandingScopeDigest160(article)===kostaStandingScope160))||
    typeof article.text!=="string"||!r.proofs.every(p=>article.text.includes(p)))throw Error("Changed outdoor seasonal admission or venue identity");
 return {prices:[...r.prices],terms:[...r.terms]};
}
export function parseOutdoorStandingAdmission153(html,rule,today){
 return parseOutdoorStandingArticle153(rule.url===sudersandPoolUrl156?sudersandVisibleArticle156(html,rule.url):swedishAmenityArticle(html,rule.url),rule,today);
}
