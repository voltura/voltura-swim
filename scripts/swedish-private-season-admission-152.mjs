import {swedishAmenityArticle} from "./swedish-amenity-article.mjs";

export const privateSeasonRules152={
 "vattenlekpark-grodis": {
  url:"https://www.bjorkbacken.se/sv/vattenlekpark-grodis-i-vimmerby",
  title:"Senast publicerade badentré – säsongsbad",format:"privateSeasonStanding152",heading:"Heldagsbad, kvällsdopp och boende",
  prices:true,requiredPriceRows:12,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-05-31"
 },
 "ursands-poolomrade": {
  url:"https://www.ursand.se/pooler",title:"Senast publicerade badentré – barnavgift",
  format:"privateSeasonStanding152",heading:"Barn under 3 år och separat poolentré",
  prices:true,requiredPriceRows:1,requiredTermRows:3,validFrom:"2027-01-02",validTo:"2027-04-30"
 }
};
export const privateSeasonReceipts152={
 "vattenlekpark-grodis":{
  title:"Vattenlekpark Grodis i Vimmerby | Lek & bad för hela familjen | Björkbacken",
  digest:"bf542c44373345db7a369a50540a902dff216f5c7d623589a89ab86dcdefb77a",
  // Native current source read 2027-01-02T10:12:10.752Z. Exact operator
  // announces next season opening June 2027 but does not label these
  // published prices as new 2027 tariff. Retain all separate products,
  // and do not claim current opening or a future price guarantee.
  proofs:[
   "Priser Heldagsbad (09.00–21.00) Under 2 år: gratis tillsammans med betalande vuxen 2 år och uppåt: 90 kr Pensionär: 70 kr 4–5 personer: 290 kr",
   "Kvällsdopp (15.00–21.00) Under 2 år: gratis tillsammans med betalande vuxen 2 år och uppåt: 50 kr Pensionär: 30 kr 4–5 personer: 150 kr",
   "För boende gäster (giltigt hela vistelsen) Per familj: 390 kr",
   "För hela familjen (2 vuxna och upp till 3 barn) kostar biljett 390 kr.",
   "Vi erbjuder även säsongskort till Vattenlekpark Grodis: 1 person: 290 kr 3 personer: 590 kr 4–5 personer: 890 kr",
   "Entré köps separat och gäller för alla besökare.",
   "Poolen är nu stängd för säsongen 2026.",
   "poolen öppnar igen i juni 2027."
  ],
  prices:[
   "Heldagsbad – barn under 2 år: gratis med betalande vuxen",
   "Heldagsbad – från 2 år: 90 kr",
   "Heldagsbad – pensionär: 70 kr",
   "Heldagsbad – 4–5 personer: 290 kr",
   "Kvällsdopp – barn under 2 år: gratis med betalande vuxen",
   "Kvällsdopp – från 2 år: 50 kr",
   "Kvällsdopp – pensionär: 30 kr",
   "Kvällsdopp – 4–5 personer: 150 kr",
   "Boende – familj 2 vuxna och upp till 3 barn, hela vistelsen: 390 kr",
   "Säsongskort – 1 person: 290 kr",
   "Säsongskort – 3 personer: 590 kr",
   "Säsongskort – 4–5 personer: 890 kr"
  ],
  terms:[
   "Senast publicerade priser, inte bekräftade för säsongen 2027. Badet är säsongsstängt; operatören planerar öppning i juni 2027. Kontrollera årets priser och tider inför besöket.",
   "Separat entré för alla besökare. De publicerade avgifterna för heldagsbad (09–21) och kvällsdopp (15–21) gäller olika produkter; tiderna är inte aktuella öppettider.",
   "Familjebiljett för hela vistelsen är ett separat erbjudande för boende gäster."
  ]
 },
 "ursands-poolomrade":{
  title:"Vårt poolområde | Ursand Resort & Camping",
  digest:"4960d8b4cdf2094f6e331be3ae57bfce8cd4fadf7368090f3ad5a10ece0b26a6",
  // Native current source read 2027-01-02T10:12:11.267Z. The pool
  // advertises opening May 2027, but only the under-three price appears.
  // Never invent an adult fee or label this as free public access.
  proofs:[
   "Barn under 3 år går in gratis i samband med en betalande vuxen.",
   "Poolinträdet ingår inte i bokningen av stuga eller campingtomt",
   "Alla besökare som önskar gå in på poolområdet måste betala inträde, oavsett om man ska bada eller inte.",
   "POOLEN ÄR NU STÄNGD FÖR SÄSONGEN OCH ÖPPARN IGEN UNDER MAJ 2027",
   "Vi reserverar oss för eventuella ändringar.",
   "Inträdet köps i Glassbaren och alla är välkomna i mån av plats."
  ],
  prices:["Barn under 3 år: gratis i samband med betalande vuxen"],
  terms:[
   "Senast publicerade barnvillkor. Vuxen- och övriga entrépriser är inte publicerade på den aktuella sidan; badet är säsongsstängt och planerar öppna i maj 2027. Kontrollera årets priser.",
   "Separat avgift även för besökare som inte själva badar. Poolentré ingår inte i stug- eller campingbokning; boende kan få reducerat pris med servicekort eller stugnyckel.",
   "Entré säljs i Glassbaren i mån av plats; särskilda tidsbegränsade badpass kan användas under högsäsong."
  ]
 }
};

// Native current exact pool articles observed on 2027-01-02 10:16:42–43 UTC.
// Distinguish standing lodging inclusion from explicitly historical
// 2026 public rates; retain historical rates only in explanatory terms,
// never as confirmed current tariff. Daftö explicitly publishes 2027 season.
Object.assign(privateSeasonRules152, {
  "dafto-resort-poolomrade": {
    "url": "https://www.dafto.se/gora/poolomrade",
    "title": "Poolentré 2027 – ingår för boende",
    "format": "privateSeasonStanding152",
    "heading": "Boende och begränsade dagsbesök",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "raa-vallar": {
    "url": "https://firstcamp.se/destinationer/raa-vallar-helsingborg/aktiviteter",
    "title": "Poolentré – ingår för boende",
    "format": "privateSeasonStanding152",
    "heading": "Poolentré för boende och dagsbesökare",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "first-camp-orsa-utomhusbad": {
    "url": "https://firstcamp.se/destinationer/orsa-dalarna/aktiviteter",
    "title": "Poolentré – ingår för boende",
    "format": "privateSeasonStanding152",
    "heading": "Boende och senast visade dagsbesöksvillkor",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "rostanga-friluftsbad": {
    "url": "https://firstcamp.se/destinationer/rostanga-soderasen/aktiviteter",
    "title": "Poolentré – ingår för boende",
    "format": "privateSeasonStanding152",
    "heading": "Boende och senast visade dagsbesöksvillkor",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(privateSeasonReceipts152, {
  "dafto-resort-poolomrade": {
    "title": "Camping med pool på Västkusten | Strömstad | Daftö",
    "digest": "be58181f2f55164cf12a335c68f8d3c02920d7293834c746d48cd8a6aa657021",
    "proofs": [
      "Poolområdet är öppet mellan 21 maj till 5 september 2027. Barnpoolen öppnar i juni.",
      "Entrén ingår i boendepriset, använd ditt Daftö-armband för att komma in.",
      "Ett begränsat antal entrébiljetter finns tillgängliga för dagsbesökare.",
      "Biljetterna köps i receptionen (Förköp är ej möjligt)"
    ],
    "prices": [
      "Poolentré ingår för boende på Daftö Resort"
    ],
    "terms": [
      "Operatören anger 2027 års poolöppning 21 maj–5 september; barnpoolen öppnar i juni. Kontrollera årets priser och faktiska öppettider vid besök.",
      "Boende använder sitt Daftö-armband. Begränsat antal entrébiljetter för dagsbesökare köps i receptionen; förköp är inte möjligt.",
      "Inget pris för dagsbesökare anges på den aktuella poolsidan. Ingen garanti för dagbiljett eller tillgång."
    ]
  },
  "raa-vallar": {
    "title": "First Camp Råå Vallar – Helsingborg - Aktiviteter",
    "digest": "af056aaeab5021927f0b597e757ed04c4de687fe3e7e72acc1f4ab62aaea228c",
    "proofs": [
      "Poolentré ingår alltid för boende gäster!",
      "Utomhuspoolen på Råå Vallar har en tempererad 50-metersbassäng",
      "Öppettider 2026",
      "kan poolområdet vid hög beläggning och under dagar med fint väder vara reserverat för våra boende gäster."
    ],
    "prices": [
      "Poolentré ingår för boende gäster"
    ],
    "terms": [
      "Operatörens publicerade villkor säger att poolentré alltid ingår för boende. Kontrollera årets priser och tider inför säsongen 2027.",
      "I den senast publicerade 2026-säsongen kunde poolområdet vid hög beläggning och fint väder reserveras för boende gäster. Ingen bekräftelse av motsvarande 2027-datum.",
      "Separat pris för dagsbesökare är inte publicerat på den aktuella poolsidan; ingen garanti för dagentré."
    ]
  },
  "first-camp-orsa-utomhusbad": {
    "title": "Aktiviteter på campingen i Orsa - Dalarna",
    "digest": "183682728d028b6744d8814a84c1d1cc803b9bd326e8a179fa8785be6fc73660",
    "proofs": [
      "Poolentré ingår för alla boende gäster!",
      "Öppettider 2026 17 juni – 9 augusti",
      "Bor du inte på campingen? Då är du välkommen i mån av plats",
      "Barn/senior: 70 kr Vuxen: 95 kr"
    ],
    "prices": [
      "Poolentré ingår för boende gäster"
    ],
    "terms": [
      "Operatörens stående poolinformation säger att poolentré ingår för boende. Kontrollera årets priser och tider inför säsongen 2027.",
      "Den senast publicerade sidan med 2026 års öppettider anger dagsbesök i mån av plats, barn/senior 70 kr, vuxen 95 kr. Dessa är tidigare visade referenspriser, inte bekräftade 2027.",
      "En dagbiljett eller aktuell tillgång garanteras inte."
    ]
  },
  "rostanga-friluftsbad": {
    "title": "First Camp Röstånga – Söderåsen - Aktiviteter",
    "digest": "4928fed5935c5dcb11b8a3d5ada3c53336c64138031bc166676d4d9f1d945150",
    "proofs": [
      "Vi bjuder alla våra incheckade campinggäster på entrén till vårt poolområde.",
      "För att vistas på badet krävs att du bär ett badband runt handleden som du kvitterar ut från badkassan/receptionen.",
      "För att bada utan vuxens sällskap ska barn ha fyllt 14 år och vara simkunniga.",
      "Öppettider 2026 1 juni – 31 augusti",
      "Priser för allmänheten Barn upp till 2 år: Gratis Barn 2 till 14 år: 50 kr Från 14 år och uppåt: 70 kr Familj 220:- (2 vuxna och 2 barn upp till 14 år)"
    ],
    "prices": [
      "Poolentré ingår för incheckade campinggäster"
    ],
    "terms": [
      "Operatörens stående information anger fri poolentré för incheckade campinggäster. Kontrollera årets priser och tider inför säsongen 2027.",
      "Den senast publicerade 2026-sidan anger barn upp till 2 år gratis, barn 2 till 14 år 50 kr, från 14 år 70 kr och familj 220 kr (2 vuxna och 2 barn upp till 14 år). Referenspriser, inte bekräftade 2027; åldersgränserna 2 och 14 anges överlappande och bör kontrolleras.",
      "Badband kvitteras ut i badkassan/receptionen. För bad utan vuxen ska barn ha fyllt 14 år och vara simkunniga enligt den publicerade informationen."
    ]
  }
});

// Native current exact pool articles observed on 2027-01-02 10:28:29 UTC.
// Do not treat 2026 dated annual passes, group offers or public prices as
// newly confirmed 2027 rates. Individual currently printed standing day
// rates and membership conditions retain a clear last-published label.
Object.assign(privateSeasonRules152, {
  "fellingsbrobadet": {
    "url": "https://www.laget.se/FellingsbroGoIF/Page/117305",
    "title": "Senast publicerade badentré – säsongsbad",
    "format": "privateSeasonStanding152",
    "heading": "Fellingsbrobadets dags- och säsongskort",
    "prices": true,
    "requiredPriceRows": 8,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "balingebadet": {
    "url": "https://www.simkraften.se/balingebadet",
    "title": "Senast publicerade badentré – dagsbiljett",
    "format": "privateSeasonStanding152",
    "heading": "Bälingebadets entrébiljett",
    "prices": true,
    "requiredPriceRows": 3,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "first-camp-sommarvik-utomhusbad": {
    "url": "https://firstcamp.se/destinationer/sommarvik-arjang/pool",
    "title": "Senast publicerade poolavgifter – säsongsbad",
    "format": "privateSeasonStanding152",
    "heading": "Sommarviks poolområde",
    "prices": true,
    "requiredPriceRows": 2,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "gustavsvik-sommarbadet": {
    "url": "https://gustavsvik.se/camping/utebad/",
    "title": "Senast publicerade badentré – kortvillkor",
    "format": "privateSeasonStanding152",
    "heading": "Sommarbadets gymkort och Lost City-årskort",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "melonenbadet": {
    "url": "https://www.wisbysim.se/sida/?ID=517699",
    "title": "Senast publicerade badentré – boendevillkor",
    "format": "privateSeasonStanding152",
    "heading": "Wisby Simsällskap: Melonen",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  },
  "terra-novabadet": {
    "url": "https://www.wisbysim.se/sida/?ID=517699",
    "title": "Senast publicerade badentré – boendevillkor",
    "format": "privateSeasonStanding152",
    "heading": "Wisby Simsällskap: Terra Nova",
    "prices": true,
    "requiredPriceRows": 1,
    "requiredTermRows": 3,
    "validFrom": "2027-01-02",
    "validTo": "2027-05-31"
  }
});
Object.assign(privateSeasonReceipts152, {
  "fellingsbrobadet": {
    "title": "Badet | Fellingsbro GoIF",
    "digest": "1df307f9cca0d5f4fb60f1fb3e712570d847a0e36b7b6d7d227885b38531757d",
    "proofs": [
      "Fellingsbrobadet är en kontantfri anläggning, det går bra att betala med kort eller swish.",
      "Inträde: Barn 0 - 7 år: Gratis Ungdom: 8 - 18 år: 25 kr Vuxna: 40 kr Pensionär: 25 kr",
      "Säsongskort: Ungdom: 8 - 18 år: 300 kr Vuxna: 350 kr Pensionär: 300 kr Familj: 850 kr"
    ],
    "prices": [
      "Dagsentré barn 0–7 år: gratis",
      "Dagsentré ungdom 8–18 år: 25 kr",
      "Dagsentré vuxen: 40 kr",
      "Dagsentré pensionär: 25 kr",
      "Säsongskort ungdom 8–18 år: 300 kr",
      "Säsongskort vuxen: 350 kr",
      "Säsongskort pensionär: 300 kr",
      "Säsongskort familj: 850 kr"
    ],
    "terms": [
      "Senast publicerade priser på föreningens ordinarie badsida; ingen bekräftad 2027-tariff. Kontrollera årets priser och säsong.",
      "Kontantfri anläggning; betalning med kort eller Swish.",
      "Familjekortets exakta hushållsvillkor behöver kontrolleras med föreningen."
    ]
  },
  "balingebadet": {
    "title": "Simskola & Sommaraktiviteter på Bälingebadet – Simkraften",
    "digest": "e11aa82cfea1933a3ea23ce9b31c9963013ba3d8d765bcc95c9f60533b6af33c",
    "proofs": [
      "Priser Entrébiljett ‍ Vuxen (från 16år): 40:- Pensionär: 30:- Barn/ungdom (6-15 år): 30:-",
      "Säsongsband (Giltigt 1/6 – 31/8 2026)",
      "Klippkort – 10 klipp (Giltigt 1/6 – 31/8 2026)"
    ],
    "prices": [
      "Dagsentré vuxen från 16 år: 40 kr",
      "Dagsentré pensionär: 30 kr",
      "Dagsentré barn/ungdom 6–15 år: 30 kr"
    ],
    "terms": [
      "Senast publicerade dagsentré på Simkraftens Bälingebadssida, inte uttryckligen bekräftade 2027. Kontrollera årets priser och öppettider.",
      "Pris för barn under 6 år anges inte i den publicerade entrélistan.",
      "Säsongsband och klippkort med uttrycklig giltighetstid 2026 omfattas inte. Andra aktiviteter har separata avgifter."
    ],
    "canonical": ""
  },
  "first-camp-sommarvik-utomhusbad": {
    "title": "Poolområde på First Camp Sommarvik - Årjäng",
    "digest": "3188d74aced00aa02f8dd97b7f998be972867f0cd982471e05b46f842126626c",
    "proofs": [
      "Alla poolerna värms upp med solenergi och håller en temperatur på ungefär 20–25 grader.",
      "Priser 40 kr per person 140 kr för familj",
      "Öppettider 2026"
    ],
    "prices": [
      "Poolentré: 40 kr/person",
      "Poolentré familj: 140 kr"
    ],
    "terms": [
      "Senast publicerade poolavgifter på sidan med 2026 års öppettider. Avgifterna är inte bekräftade 2027. Kontrollera årets priser och öppettider.",
      "Familjens storlek och eventuella åldersgränser i familjepriset anges inte på sidan; kontrollera med campingen.",
      "Poolavgiften avser poolområdet, inte andra aktiviteter eller boendepaket."
    ]
  },
  "gustavsvik-sommarbadet": {
    "title": "Sommarbadet – Gustavsvik",
    "digest": "9f9f7f76111893c546b756ba22b31a0dee0fe7abea48e4edff37912d892425d8",
    "proofs": [
      "Alla med gymkort & Lost City-årskort har fri entré till Sommarbadet!",
      "Priser Vuxen från 12 år 85 kr Barn 3-11 år 50 kr Barn 0-2 år fritt inträde",
      "Priser sommarbadkort: Sommarbadkort från 12 år 600 kr* Sommarbadkort barn 3-11 år 300 kr*",
      "Sommarbadet är öppet 12 juni till och med 16 augusti 2026."
    ],
    "prices": [
      "Publicerat kortvillkor: fri entré med Gustavsviks gymkort eller Lost City-årskort"
    ],
    "terms": [
      "Senast publicerade villkor på Sommarbadssidan, inte bekräftade 2027. Kontrollera årets priser och att kortet är giltigt efter inomhusbadets underhåll.",
      "2026 års publicerade referenspriser: vuxen från 12 år 85 kr, barn 3–11 år 50 kr, barn 0–2 år gratis; sommarbadkort från 12 år 600 kr, barn 3–11 år 300 kr. Inte bekräftade för 2027.",
      "Sommarbadet är separat utomhusbad. Inga aktuella 2027 öppettider eller entrégarantier."
    ]
  },
  "melonenbadet": {
    "title": "Utomhusbad — Wisby Simsällskap",
    "digest": "f1abe46fd5eca4272f8175e79c2ebd27203812d6035c562851e621ed4ceccc7f",
    "proofs": [
      "Wisby Simsällskap har i uppdrag av Gotlandshem att driva poolerna på Terra Nova (Terra Nova torg) och Melonen (Irisdalsgatan) under sommaren.",
      "Öppettider 2026",
      "Priser Endagsbiljett 75 kr Endagsbiljett, barn 3 - 12 år 50 kr Säsongskort 800 kr Säsongskort, barn 3 - 12 år 550 kr 10-kort 550 kr Boende Gotlandshem gratis",
      "Deltagare i någon av Wisby Simsällskaps grupper 2026 gratis"
    ],
    "prices": [
      "Publicerat boendevillkor: fri entré för boende hos Gotlandshem"
    ],
    "terms": [
      "Senast publicerade boendevillkor för både Melonen och Terra Nova. Kontrollera årets priser och att Gotlandshemsvillkoret fortsätter 2027.",
      "2026 års publicerade referenspriser: endagsbiljett 75 kr, barn 3–12 år 50 kr, säsongskort 800 kr, barn 3–12 år 550 kr, 10-kort 550 kr. Inte bekräftade 2027.",
      "Det uttryckligen daterade erbjudandet för Wisby Simsällskaps grupper 2026 omfattas inte av ett aktuellt boendevillkor."
    ]
  },
  "terra-novabadet": {
    "title": "Utomhusbad — Wisby Simsällskap",
    "digest": "f1abe46fd5eca4272f8175e79c2ebd27203812d6035c562851e621ed4ceccc7f",
    "proofs": [
      "Wisby Simsällskap har i uppdrag av Gotlandshem att driva poolerna på Terra Nova (Terra Nova torg) och Melonen (Irisdalsgatan) under sommaren.",
      "Öppettider 2026",
      "Priser Endagsbiljett 75 kr Endagsbiljett, barn 3 - 12 år 50 kr Säsongskort 800 kr Säsongskort, barn 3 - 12 år 550 kr 10-kort 550 kr Boende Gotlandshem gratis",
      "Deltagare i någon av Wisby Simsällskaps grupper 2026 gratis"
    ],
    "prices": [
      "Publicerat boendevillkor: fri entré för boende hos Gotlandshem"
    ],
    "terms": [
      "Senast publicerade boendevillkor för både Melonen och Terra Nova. Kontrollera årets priser och att Gotlandshemsvillkoret fortsätter 2027.",
      "2026 års publicerade referenspriser: endagsbiljett 75 kr, barn 3–12 år 50 kr, säsongskort 800 kr, barn 3–12 år 550 kr, 10-kort 550 kr. Inte bekräftade 2027.",
      "Det uttryckligen daterade erbjudandet för Wisby Simsällskaps grupper 2026 omfattas inte av ett aktuellt boendevillkor."
    ]
  }
});
export function isPrivateSeasonRule152(facility,section,rule){
 const expected=privateSeasonRules152[section];
 return facility===(section==="gustavsvik-sommarbadet"?"gustavsvik":section)&&Boolean(expected)&&Object.entries(expected).every(([key,v])=>rule?.[key]===v);
}
export function parsePrivateSeasonArticle152(article,rule,today){
 const section=Object.keys(privateSeasonRules152).find(id=>isPrivateSeasonRule152(id==="gustavsvik-sommarbadet"?"gustavsvik":id,id,rule));
 if(!section||today<rule.validFrom||today>rule.validTo)throw Error("Unexpected private seasonal admission period");
 const r=privateSeasonReceipts152[section];
 if(article?.canonical!==(r.canonical??rule.url)||article.title!==r.title||article.digest!==r.digest||
    typeof article.text!=="string"||!r.proofs.every(p=>article.text.includes(p)))throw Error("Changed private seasonal admission or venue identity");
 return {prices:[...r.prices],terms:[...r.terms]};
}
export function parsePrivateSeasonAdmission152(html,rule,today){
 return parsePrivateSeasonArticle152(swedishAmenityArticle(html,rule.url),rule,today);
}


// Retain the original dynamic First Camp current-year tariff parser and use
// the reviewed standing pre-season receipt only as a fallback. A newly
// published season wins, and an empty legacy entry must not shadow a
// successful partial/standing offer for the same pool.
const firstCampCurrentSeasonTitles152={
 "first-camp-orsa-utomhusbad":"Säsongens publicerade badentré för dagbesökare",
 "first-camp-sommarvik-utomhusbad":"Säsongens publicerade poolavgifter"
};
export function preferPrivateCurrentSeason152(facility,section,sources,checked){
 const expected=firstCampCurrentSeasonTitles152[section];
 if(facility!==section||!expected)return checked;
 const standing=sources.findIndex(rule=>isPrivateSeasonRule152(facility,section,rule));
 if(standing<0)return checked;
 const current=sources.findIndex(rule=>rule.calendarYear===true&&rule.url===sources[standing].url&&rule.title===expected);
 if(current<0)return checked;
 const out=[...checked];
 if(out[current]?.prices?.length)out[standing]=undefined;
 else if(out[standing]?.prices?.length)out[current]=undefined;
 return out;
}
