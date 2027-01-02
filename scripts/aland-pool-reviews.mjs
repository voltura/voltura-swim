import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";

const mariebadWebsites=[
  "https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad",
  "https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad",
];
const mariebadDestination=["Mariebad","Mariehamns stad","478","Mariebad","Österleden 68, 22100 Mariehamn","indoor",false];
export const mariebadPdf="https://www.mariehamn.ax/sites/default/files/attachments/guidedocument/folder-mariebad_web.pdf#page=2";
// The page-number fragment is part of the existing reviewed citation,
// not an HTTP request component. This one exact document can be checked
// using its fragment-free URL without allowing any redirect.
export function readMariebadPoolGuide(url,fetchImpl) {
  if(url!==mariebadPdf) throw new Error("Wrong Mariebad guide citation");
  return readNordicVisitorDocument(mariebadPdf.slice(0,-"#page=2".length),fetchImpl);
}

// Exact operator-published measurements only; no inferred basin widths.
export const alandPoolReviews = [
  // Current city page confirms this same 25 m, eight-lane basin remains
  // open during the adventure-area repairs. The official guide supplies
  // the depth, not a current temperature or operating-time guarantee.
  ...mariebadWebsites.map(website=>({
    sectionId:"ax-mariebad",
    destination:mariebadDestination,
    website,
    url:mariebadPdf,
    checkedAt:"2026-12-31T14:08:31.102Z",
    digest:"6f62c7f8e10df009c52f407f724cab86764bc6473b6242eb57f57fe9d65359b3",
    pdfPage:2,
    geometryPriorSource:{url:mariebadPdf,checkedAt:"2026-12-07T14:42:13.411Z"},
    geometryPrior:[{name:"Motionsbassäng",kind:"lap",length:25},{name:"Terapibassäng",kind:"teaching"}],
    pools:[
      {name:"Motionsbassäng",kind:"lap",measuredLength:25,depth:[1.2,2],proof:"Fakta , motionsbassängen: längd 25 m, 8 banor, banbredd 2 m, vattendjup 1,2–2 m"},
      {name:"Terapibassäng",kind:"teaching"},
    ],
  })),
  {
    sectionId: "ax-alands-idrottscenter",
    destination: ["Ålands Idrottscenter","Ålands Idrottscenter","060","Ålands Idrottscenter","Bärvägen 5, 22410 Godby","indoor",false],
    url: "https://www.idrottscenter.com/simhall/",
    checkedAt: "2026-12-31T14:07:08.422Z",
    digest: "8b3647b9b23272ef95b2cc13358c5ffd4f916a197c7f357771d8fcb88261f779",
    geometryPriorSource: {url:"https://www.idrottscenter.com/simhall/",checkedAt:"2026-12-07T14:42:13.411Z"},
    geometryPrior: [
      {name:"Motionsbassäng",kind:"lap",length:25},
      {name:"Terapibassäng",kind:"teaching"},
      {name:"Barnbassäng",kind:"leisure"},
    ],
    pools: [
      {name:"Motionsbassäng",kind:"lap",measuredLength:25,depth:[1.2,1.8],
        proof:"Internationella banmått, 2,5 × 25 m, vattendjup 1,2–1,8 m, 8 banor"},
      {name:"Terapibassäng",kind:"teaching",depth:[1.2,1.6],
        proof:"Simhallen byggdes 2004 och består av motionsbassäng, varmvattenbassäng eller terapibassäng som vi kallar den samt en barnbassäng. Undervisningsbassäng 1,2–1,6 m djup, 32 grader"},
      {name:"Barnbassäng",kind:"leisure",depth:[0.4,0.8],proof:"Barnbassäng 0,4–0,8 m djup, 32 grader"},
    ],
  },
  {
    sectionId: "ax-folkhalsans-allaktivitetshus",
    destination: ["Folkhälsans Allaktivitetshus","Folkhälsan på Åland","478","Folkhälsans Allaktivitetshus","Skeppargatan 11, 22100 Mariehamn","indoor",true],
    website: "https://www.folkhalsan.fi/vara-verksamhetsplatser/allaktivitetshuset-i-mariehamn",
    url: "https://www.folkhalsan.fi/boka/konferens-och-moten/konferens-och-moten-i-allaktivitetshuset-i-mariehamn",
    checkedAt: "2026-12-31T14:07:09.056Z",
    digest: "6b40886efb93fe837a331cf4846ed9176fe77a9c9bc98fdb0b4b1d3305d79400",
    geometryPrior: [{name:"Terapibassäng",kind:"teaching",length:13.5}],
    pools: [{name:"Terapibassäng",kind:"teaching",measuredLength:13.5,width:6,proof:"Bassängens storlek är 6 x 13,5 meter."}],
  },
];

export const alandPoolVisitorReviews=mariebadWebsites.map(website=>({
  sectionId:"ax-mariebad",
  destination:mariebadDestination,
  website,
  // Former article URL returned HTTP 301 to this precise replacement.
  // Read the replacement itself and retain its independently verified
  // content receipt rather than refreshing the old URL's digest.
  url:"https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad/bad-bassanger-och-sandstrand",
  checkedAt:"2027-01-01T11:06:57.717Z",
  digest:"e320cbaf11bfa0cd7d9d956ba144488448a7d1aeac47fcca5fde8eef7228ce20",
  visitLinkTitle:"Bad, bassänger och sandstrand",
  visitProof:"I terapibassängen kan både vattentemperaturen och vattennivån anpassas.",
  supplementalVisit:{
    note:"Staden anger att både vattentemperaturen och vattennivån i terapibassängen kan anpassas. Fråga om den inställning som gäller för ditt besök eller din bokade tid; fasta värden är inte publicerade.",
    proof:"I terapibassängen kan både vattentemperaturen och vattennivån anpassas.",
    prior:{url:"https://handicampen.ax/app/uploads/2025/05/rapport-mariebad.pdf#page=20",checkedAt:"2026-12-11T05:06:00.000Z"},
  },
})).concat({
  sectionId:"ax-havsvidden-poolhus",
  destination:["Havsviddens poolhus","Havsvidden","065","Havsviddens poolhus","Havsviddsvägen 90, 22340 Geta","indoor",true],
  website:"https://www.havsvidden.com/sv/information",
  url:"https://destination.eckerolinjen.se/sv/havsvidden",
  checkedAt:"2027-01-01T03:06:43.835Z",
  digest:"3600813c213ed01d767b0b17c373524f8149ebf0beebcd8c2120cd1b63f5035e",
  amenities:{gym:"Rum för allergiker Gym Fiske Biljard"},
  amenityGuidance:{gym:"Havsviddens bokningsprofil hos Eckerö Linjen anger gym bland hotellets faciliteter. Gymmets placering, öppettider och eventuell tillgång för poolhusets dagsbesökare behöver bekräftas med hotellet."},
  visitLinkTitle:"Havsviddens hotellfaciliteter",
  visitProof:"Rum för allergiker Gym Fiske Biljard",
}).concat({
  // The resort's current pool page places both outdoor pools by its terrace.
  // Its current rental list offers sun loungers; the property's booking
  // listing independently identifies sun loungers by the seasonal pools.
  sectionId:"ax-karingsund-resort",
  destination:["Käringsund Resort – utepooler","Käringsund Resort & Conference","043","Käringsund Resort – utepooler","Käringsundsvägen 194, 22270 Eckerö","outdoor",true],
  website:"https://www.karingsund.ax/aktiviteter/bastu-bad-chillax",
  url:"https://www.karingsund.ax/aktiviteter/uthyrning-tjanster",
  checkedAt:"2027-01-01T06:03:34.315Z",digest:"1fcc220543c9e1aea3f854a83828be8bbfe9b1d62eef0ff434a5e751a58a1a2c",
  amenities:{relaxArea:"Solstol 10 €"},
  amenityGuidance:{relaxArea:"Solstolar finns vid de säsongsöppna utepoolerna enligt resortens bokningsprofil. Resortens uthyrningslista anger solstol som betalt tillval; fråga om pris och tillgång. Detta innebär inte att poolområdet är öppet vintertid eller att privata stugterrasser ingår."},
  visitLinkTitle:"Käringsund – uthyrning av solstol",
  visitProof:"Solstol 10 €",
}).concat(mariebadWebsites.map(website=>({
  // The city's outdoor gym is a neighboring facility, not part of the
  // bath's indoor gym or ticket. Keep the gym question unanswered.
  sectionId:"ax-mariebad",
  destination:mariebadDestination,
  website,
  url:"https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/utegym",
  checkedAt:"2027-01-01T11:04:43.471Z",
  digest:"430b1cd90e353d80bc528dc86aab1b10fdcbe1a4c8ed44148ce608f80a95ec0b",
  visitLinkTitle:"Mariehamns stads utegym vid Mariebad",
  visitProof:"Precis bredvid Mariebad finns ett utegym med sju olika träningsredskap.",
  supplementalVisit:{
    note:"Precis intill Mariebad finns enligt stadens utegymssida ett separat offentligt utegym med sju träningsredskap, gratis för alla. Utegymmet kräver ingen badbiljett. Ett eventuellt gym inne i badhuset är inte bekräftat.",
    proof:"Gymmen är öppna för alla och gratis att använda.",
    prior:{url:"https://handicampen.ax/app/uploads/2025/05/rapport-mariebad.pdf#page=20",checkedAt:"2026-12-11T05:06:00.000Z"},
  },
})));

// Current exact operator separately lists a jump ledge on the floating
// M/S Sauna Marin. Eckerö Linjen's current named vessel description
// independently identifies the upper-deck jumping feature:
// https://www.eckerolinjen.se/en/see-and-do/saunax
// native 2027-01-02T06:22:47.284Z SHAe7b458d8038c690bcb933549d4ecad5c0982447c3e15d81eecbaad8d0543460e.
// This is visitor guidance only, not a geographically fixed diving tower,
// permission to jump, or a water/safety assessment.
alandPoolVisitorReviews.push({
  sectionId:"ax-saunax",
  destination:["Saunax – M/S Sauna Marin","Saunax","478","Saunax – M/S Sauna Marin","Östra hamnen, 22100 Mariehamn","mixed",true],
  website:"https://www.saunax.ax/",url:"https://www.saunax.ax/",
  checkedAt:"2027-01-02T06:22:47.040Z",digest:"c85e8eeb065b8ae9ff63d0ad676a50304c95c6e73d94df7bb9c11c4234bae0c9",
  visitLinkTitle:"Saunax – bastuflottens utrustning",visitProof:"Hoppavsats",
  supplementalVisit:{
    note:"Operatören listar en hoppavsats ombord på M/S Sauna Marin; rederiets beskrivning nämner övre däck. Det är en flytande bastuflotte, inte ett bekräftat fast hopptorn. Kontrollera operatörens regler och förhållandena vid besöket; uppgiften är inte ett besked om att det är tillåtet eller säkert att hoppa.",
    proof:"Hoppavsats",
    prior:{url:"https://www.saunax.ax/information",checkedAt:"2026-12-31T11:36:37.976Z"},
    priorNotes:[
      "Privat bokningsbar bastuflotte med el- och vedbastu, lounge, takterrass, dusch och möjlighet till dopp i havet. Ingen ordinarie drop-in-tid bekräftad.",
      "Bokaren ska vara minst 18 år; minderåriga behöver ha en vuxen med under hela besöket. Ta med flytväst för barn. Vid körning max 12 gäster; bryggbokning kan ha fler gäster.",
      "Hårda vindar kan påverka bokningar. Under isbildning ligger flotten vid bryggan.",
    ],
  },
});
