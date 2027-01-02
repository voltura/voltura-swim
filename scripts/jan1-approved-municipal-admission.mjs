import { createHash } from "node:crypto";
import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

// Exact adopted municipal documents, read in full with the normal bounded
// official-source PDF reader. Page numbers are visitor-facing source anchors;
// the reviewed digests bind the complete source including decision and scope.
export const mariestad2027Protocol = "https://mariestad.se/download/18.5d8526151a2985eccc41b8c/1798008594000/Protokoll%20kommunfullm%C3%A4ktige%202026-12-14.pdf";
export const mariestad2027Tariff = "https://mariestad.se/download/18.5d8526151a2985eccc41c03/1798011780893/Regler%20f%C3%B6r%20uthyrning%20av%20lokaler%20till%20f%C3%B6reningsverksamhet%202027.pdf";
export const hultsfred2027Tariff = "https://www.hultsfred.se/files/2026/12/Antagna-taxor-2027.pdf";
export const arjeplog2027Tariff = "https://arjeplog.se/wp-content/uploads/se/2026/12/taxor-2027-sammanstallning-ver1.pdf";
const arjeplogTariffList = "https://arjeplog.se/kommun-och-politik/ekonomi-och-budget/taxor-och-avgifter/";
const mariestadDocs = [
  [mariestad2027Protocol, "87cef2cea738eccff7ff2c38e922a5bc0683e6c7c6685a11a7abe657f50842a5"],
  [mariestad2027Tariff, "7ab13d05b5b34c5247b02bae27bcd1831be4031286a28343b292fb7a5fb1bd2b"],
];
const mariestadPrices = ["Vuxen – 70 kr", "Barn (6–17 år) – 35 kr", "Barn (3–5 år) – 20 kr"];
// Mariestad §213, 14 Dec, pp15–18 adopted the reviewed proposal
// effective 1 Jan. Attachment p6 explicitly names indoor badhus (gym and sauna
// included) and Ekuddens outdoor full-day ticket; the same approved rows apply.
const laholm2027Tariff = "https://laholm.se/download/18.b6011261a29863017c3d4cc/1798558019199/LFS%202.17%20Hyror%20och%20avgifter%20inom%20kultur-%20och%20folkh%C3%A4lson%C3%A4mnden%202027%20-%20KF%20%C2%A7%20119,%202026-11-24.pdf";
const laholmOutdoorPrice = {
  url: laholm2027Tariff + "#page=7", scope: "Flammabadet och Veingebadet",
  docs: [[laholm2027Tariff, "67813e4e8eed309400274a685fc97679d440441513c3c5d4ea2dcc2ae436dba2"]],
  prices: ["Barn och ungdom (2–19 år) – 30 kr", "Vuxen – 55 kr", "Pensionär – 45 kr", "Familj (max 2 vuxna och 3 barn) – 130 kr"],
  terms: ["Entré under öppet säsong. Med pensionär avses 65+ eller person med sjuk- eller aktivitetsersättning."],
};
const arboga2027Tariff = "https://arboga.se/download/18.416c453d1a1ce527151ee351/1795093215405/33.2%20Taxa%20Ekbacksbadet%202027.pdf";
const arbogaDocs = [
  ["https://arboga.se/download/18.1451ae0f1a23a65c48eadbf/1796310190000/Kommunfullm%C3%A4ktiges%20protokoll%202026-11-26.pdf", "2980b62e8ec132c559e71c7ac3266c449567ae4663a0c250b28d2a16ce634afb"],
  [arboga2027Tariff, "834dc191a3fc09ca070032947ab8b3cf8d4ce77c939e2a2eb0f8b5756aa2d95d"],
];
// The official council agenda published attachment 33.2 separately; the
// adopted final protocol §128 p63 establishes 1 Jan 2027 effectiveness.
const jonkoping2027Tariff = "https://docs.netpublicator.com/api/public/r86707370/document/e8bd0324ef11fd4caae3-dcc5-4ce1-99f1-c42fdd85cf98?hash=622e742871d759-ba31c2f4ad7e75096-2aae57951ebb10203674-ac80e27d571410203704";
// Municipality's official public Netpublicator reader, Nov 11 KFN §120,
// pp14–15 approved the supplied price table effective Jan 1. Its p7
// explicitly lists the three outdoor pools and distinct 2026/2027 columns.
// Family labels are as published, not inferred from accounting comments.
const jonkopingOutdoor = {
  url:jonkoping2027Tariff+"#page=7",scope:"Attarp, Brunstorp, Kumlaby",docs:[
    ["https://docs.netpublicator.com/api/public/r86707370/document/3c5bb521b89198dc14fe-ec74-4336-a027-a28e2213914e?hash=622e742871d759-ba31c2f4ad7e75096-2aae57951ebb10203674","d27b95726859e0640f4b5871b48ae1bd84fa91612a4e931548145bf3b036452b"],
    ["https://docs.netpublicator.com/api/public/r86707370/document/666499c061054ce5b49c-6216-42fe-ae34-392db8d53da7?hash=622e742871d759-ba31c2f4ad7e75096-2aae57951ebb10203674-ac80e27d571410203704","da0edee11ae69bc0469728372b928bd1ab422799864e5d5b443e4800818c026d"],
    [jonkoping2027Tariff,"104cd31db43ce903534d780adee59584775add94d25a3db88ebd28071ed5b2e9"],
  ],prices:["Vuxen – 90 kr","Pensionär/student – 60 kr","Ungdom 7–19 år – 45 kr","Barn 3–6 år – 30 kr","Familj – 240 kr","Minifamilj – 135 kr"],terms:["Beslutad enkelbesöksavgift för utomhusbaden under öppet säsong. Kontrollera familjevillkoren vid köp."],
};
const mjolby2027Tariff = "https://docs.netpublicator.com/api/public/r39954514/document/45197b8c566247482407-c9ee-4434-b429-a5175780fb87?hash=5431a22c5b08386-3ea99cc32fc12684937-190478232b7d10127139";
// KFN §61 26 Oct p8 adopted the reviewed proposal effective Jan 1.
// Attachment p5 contains both summer season cards and ordinary single
// visits; these are the separate single-entry rows, not indoor p3 prices.
const mjolbyOutdoor2027={
  facility:"lundbybadet-mjolby",url:mjolby2027Tariff+"#page=5",scope:"Lundbybadet, sommarperiodens engångsentré",
  docs:[
    ["https://docs.netpublicator.com/api/public/r39954514/document/ef739b805793159bd484-ea32-4bc0-83a8-785e5d972128?hash=5431a22c5b08386-3ea99cc32fc12684937-190478232b7d10127139","806eaddab5c25804be0d03c7a071e5eb35fee88e7be0cb7c38ec9b15b08f44f7"],
    [mjolby2027Tariff,"50b135531419409a7ffd9feb49ffac8c1616e5b5e54af02a724150d0ed835060"],
  ],prices:["Vuxen – 55 kr","Vuxen, reducerat pris – 45 kr","Barn 0–16 år – 35 kr"],
  terms:["Beslutad engångsentré under sommarperioden. Kontrollera utebadets öppettider och aktuell behörighet för reducerat pris."],
};
const falkoping2027Tariff="https://www.falkoping.se/download/18.1eb706c819e6eadae8abbb82/1786457199839/Handlingar%20kultur-%20och%20fritidsn%C3%A4mnden%202026-08-18.pdf";
const falkopingDocs=[
  ["https://www.falkoping.se/download/18.4548d0c1a2558f32cadaf/1796815432284/Protokoll%20-%20Kommunfullm%C3%A4ktige%202026-11-30,%20med%20signaturer.pdf","d24e51f58459c6076e650b2830e56d134cd99239ed328fd6e2b3f8ea61a19b87"],
  [falkoping2027Tariff,"b14e623ca5507ec8fb3b6c5dfc5d98887e1916f6d5bd8998a2847c52f553ffef"],
];
// Signed KF §144 (Nov 30, pp19–22) accepted the Aug 18 §88
// proposal unchanged. The packet has both the superseded May 2026 tariff
// and 2027 proposal starting p48; pp56,58–59 show old/new figures.
// Only the new 2027 figures from the reviewed proposal are used.
const falkopingOutdoorCommon={
  url:falkoping2027Tariff+"#page=59",scope:"Utomhusbad – Floby och Stenstorp",docs:falkopingDocs,
  prices:["Vuxen – 43 kr","Barn/ungdom 3–17 år – 33 kr","Familj (2 vuxna, 2 barn/ungdom) – 116 kr","Minifamilj (1 vuxen, 2 barn/ungdom) – 74 kr"],
  terms:["Beslutad engångsentré under öppen sommarsäsong; kontrollera utebadets aktuella öppettider."],
};
const gavle2027Tariff="https://meetingsplus.gavle.se/welcome-sv/namnder-styrelser/kultur-och-fritidsnamnden/mote-2026-09-22/agenda/bilaga-ordinarie-grundpriser-2027-pdf?downloadMode=open";
const gavle2027Docs=[
  ["https://meetingsplus.gavle.se/committees/kultur-och-fritidsnamnden/mote-2026-09-22/protocol/protokoll-kfn-2026-09-22pdf?downloadMode=open","dd69f696a9b441a8975757a43c7960f00359670a9de5e722600eea54f652f797"],
  [gavle2027Tariff,"9060999f082a6f90b32758f71785e616c07a63f6fee0bbf396bf6689c81870f3"],
];
// Gävle's KFN §93 (22 September, pp14–15) explicitly adopted
// the 2027 tariff; official outdoor visitor page offers the summer card.
// This is not a single-entry ticket and does not establish one.
const gavleValboSummer={
  facility:"valbobadet",url:gavle2027Tariff+"#page=6",title:"Beslutat sommarbadkort 2027",
  scope:"Valbobadet, sommarbadkort",docs:gavle2027Docs,
  prices:["Vuxen – 1 020 kr","12–20 år, student och pensionär – 765 kr","7–11 år – 440 kr"],
  terms:["Sommarbadkort, inte engångsentré. Beslutad prislista anger giltighet 1 juni–31 augusti; kommunen anger att utomhusbadets exakta öppningsdatum publiceras när sommarsäsongen närmar sig. Kontrollera aktuella köp- och giltighetsvillkor.","Ordinarie engångsentré specifikt för utomhusbadet har inte bekräftats."],
  corroboration:"https://www.gavle.se/kultur-och-fritid/natur-och-friluftsliv/bad-i-gavle/valbobadet/valkommen-till-valbobadets-utomhusbad/",
};
const tidanTariff="https://static.skovde.se/siteassets/kommun-och-politik/taxor-avgifter-och-styrande-dokument/taxor-och-avgifter/taxor-och-avgifter-for-fritidsverksamhet.pdf";
const tidanVenue="https://www.skovde.se/uppleva-gora/fritidsaktiviteter/tidanbadet";
const vaggaTariff="https://www.karlshamn.se/wp-content/uploads/5.22-Avgifter-for-Vaggabadet-2024-12-09.pdf";
const tinnisDecision="https://ciceron-diariet.linkoping.se/download/document?filename=UHJvdG9rb2xsIEtGTiAyMDI2LTEyLTE3LCBvbWVkZWxiYXIganVzdGVyaW5nLnNpZ25lcmFkLnB1Yi5wZGY%3D&id=27745";
const tinnisPrices="https://www.medley.se/tinnerbacksbadet/priser/";
const tinnisMunicipality="https://www.linkoping.se/uppleva-och-gora/idrott-motion-och-bad/simhallar-och-bad";
// Melleruds KF §100, 18 November 2026, adopted the registered appendix
// (case KS-2026-00585) effective 1 January. The public filename and document
// ID deliberately omit the session parameter; the reviewed PDF covers page 3.
const radahallen2027Tariff="https://diariet.mellerud.se/download/document?filename=Rm9yc2xhZyB0YXhvciBvY2ggYXZnaWZ0ZXIgMjAyNyBza2F0dGVmaW5hbnNpZXJhZGUucHViLnBkZg%3D%3D&id=11802";
const radahallen2027Docs=[
  ["https://www.mellerud.se/media/1bmdbjfp/2026-11-18.pdf","ccf2bd0321653f586d813275b2f9e91dfc5e2e3a869042afad78456fa3d3374d"],
  [radahallen2027Tariff,"6e55579dacdf0eb33176283b7ab69a8d3de122d16521e454374718fa6521018e"],
];
// Hässleholm KFN §55, 17 December 2026 (KFF-2026/00138), adopted
// the registered tariff appendix from 1 January 2027. Vinslöv is the
// undiscounted ordinary tariff; a previous-season sponsor is not a new
// price or proof of seasonal operation.
const vinslov2027Tariff="https://diariet.hassleholm.se/download/document?filename=VGF4b3Igb2NoIGF2Z2lmdGVyIC0gZvZyc2xhZyB0aWxsIGb2cuRuZHJpbmdhci5wZGY%3D&id=35294";
const vinslovVenue="https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/vinslovs-friluftsbad";
const vinslov2027Docs=[
  ["https://diariet.hassleholm.se/download/document?filename=UHJvdG9rb2xsICg0OSkuc2lnbmVyYWQucHViLnBkZg%3D%3D&id=37210","cc34bb3b92fced0993f86e2f53b2c410f0ea86ea70003510d70bf86112886d47"],
  [vinslov2027Tariff,"75b76904b48462f4d8e0bf2bf818fd6f3cd21a21a4a065133577f9e516305b6f"],
];
// Katrineholm's current KFS 4.11, §132 adopted 16 Nov 2026, has
// document history and explicit 2027 commencement on p2 and the indexed
// ordinary Simhallen single visits on p4 (not venue hire or family passes).
const katrineholm2027Tariff="https://www.katrineholm.se/download/18.17038c8a1a235896d297cb5c/1796918221961/Hyror%20och%20avgifter%20i%20kommunens%20lokaler%20och%20fritidsanl%C3%A4ggningar,%20KF%202026-11-16,%20%C2%A7%20132.pdf";
// Lund KF §251, 25 Nov 2026, protocol p32 explicitly adopts
// appendix 5; p84 identifies that same document. Appendix pp20–22
// explicitly applies its individual tariff products from 1 Jan 2027.
// On 1 Jan the outdoor operator page still labelled its older figures 2026,
// and Högevall's operator page still displayed different older figures.
export const lund2027Protocol="https://moten.lund.se/committees/kommunfullmaktige/kommunfullmaktige-25-26-november-2026/protocol/protokoll-kf-2026-11-25-26pdf?downloadMode=open";
export const lund2027Tariff="https://moten.lund.se/welcome-sv/namnder-styrelser/kommunfullmaktige/kommunfullmaktige-25-26-november-2026/agenda/bilaga-5-taxor-och-avgifter-2027-lunds-kommuns-verksamheter-inom-idrott-ungdom-kultur-bibliotek-samt-samlingslokalerpdf-83963?downloadMode=open";
const lund2027Docs=[
  [lund2027Protocol,"18f65233246838146b69a2dee228e20788eb653611d8f4cca4bc2a992a233626"],
  [lund2027Tariff,"57dea8987d305ac5c690480e0dbaa8b2db1cf69786c6d3e47160c7c2b9aa92c1"],
];
const lundOutdoorDiscrepancy="Kommunens besökssida visade vid granskningen 1 januari 2027 fortfarande 2026 års prislista. Kontrollera aktuell avgift och öppettider inför sommarsäsongen.";
const lundHogevallDiscrepancy="Högevalls webbsida visade andra priser vid granskningen 1 januari 2027. Här återges fullmäktiges beslutade taxa från 1 januari 2027; kontrollera faktisk avgift med badet före köp.";
const lundOutdoorProducts=[
  {url:lund2027Tariff+"#page=20",title:"Beslutad engångsentré 2027",scope:"Lunds friluftsbad – engångsentré",docs:lund2027Docs,
    prices:["Barn under 3 år med simkunnig vuxen (18+) – gratis","Barn 3–11 år – 21 kr","Barn och ungdom 12–17 år – 28 kr","Vuxen från 18 år – 58 kr"],
    terms:["Beslutad entréavgift per tillfälle under badets öppna säsong.",lundOutdoorDiscrepancy]},
  {url:lund2027Tariff+"#page=20",title:"Beslutade säsongskort 2027",scope:"Lunds friluftsbad – säsongskort",docs:lund2027Docs,
    prices:["Barn 3–11 år – 165 kr","Barn/ungdom 12–17 år – 335 kr","Vuxen – 505 kr","2+3-kort, ett friluftsbad – 1 010 kr","2+3-kort, fem friluftsbad – 1 230 kr","1+3-kort, ett friluftsbad – 505 kr","1+3-kort, fem friluftsbad – 615 kr"],
    terms:["2+3-kort gäller två vuxna och högst tre barn till och med 17 år; 1+3 gäller en vuxen och högst tre barn till och med 17 år. Ytterligare barn/ungdom: 100 kr per person.","Personliga kort för friluftsbad. Avgift för entréband anges separat i taxan. För barn under 3 år är entrén kostnadsfri i sällskap med en simkunnig vuxen (18+).",lundOutdoorDiscrepancy]},
];
const lundHogevallProducts=[
  {url:lund2027Tariff+"#page=21",title:"Beslutad motionsentré 2027",scope:"Högevall – motionssimning",docs:lund2027Docs,
    prices:["Barn 0–2 år med vuxen – gratis","Vardag: barn/ungdom 3–17 år – 31 kr","Vardag: vuxen 18+ – 56 kr","Vardag: student/pensionär – 50 kr","Helg: barn/ungdom 3–17 år – 39 kr","Helg: vuxen 18+ – 67 kr","Helg: student/pensionär – 62 kr"],
    terms:["Student visar Mecenatkort eller liknande. Pensionär visar intyg vid lägre ålder än 65 år.",lundHogevallDiscrepancy]},
  {url:lund2027Tariff+"#page=22",title:"Beslutad äventyrsentré 2027",scope:"Högevall – äventyrsbadets ordinarie entré",docs:lund2027Docs,
    prices:["Barn 0–2 år med vuxen – gratis","Barn 3–11 år – 58 kr","Ungdom 12–17 år – 93 kr","Vuxen från 18 år – 150 kr"],
    terms:["Ordinarie engångsentré; eventuell bokningsavgift och villkor anges separat på operatörens besökssida.",lundHogevallDiscrepancy]},
  {url:lund2027Tariff+"#page=22",title:"Beslutad Röd avgång 2027",scope:"Högevall – äventyrsbadets Röd avgång",docs:lund2027Docs,
    prices:["Barn 0–2 år med vuxen – gratis","Barn 3–11 år – 52 kr","Ungdom 12–17 år – 76 kr","Vuxen från 18 år – 105 kr"],
    terms:["Röd avgång gäller endast vid speciella tider, inte under skollov eller röda dagar. Kontrollera tid och eventuell separat bokningsavgift med Högevall.",lundHogevallDiscrepancy]},
];

// Current official municipal tariff index publishes the final 2027 edition, exact page 11. Keep separately published 2026 operator single-entry rows and flag the edition difference.
const arvika2027Products=[
  {
    "url": "https://www.arvika.se/download/18.8c0e0ea1a086721e2a23a9/1789032211627/Taxor%20och%20avgifter%20%C3%A5r%202027.pdf#page=11",
    "catalogue": "https://www.arvika.se/kommunochpolitik/planerochstyrandedokument/forfattningssamling/taxor.532.html",
    "catalogueTitle": "Taxor och avgifter 2027 pdf, 1.1 MB, öppnas i nytt fönster.",
    "docs": [
      [
        "https://www.arvika.se/download/18.8c0e0ea1a086721e2a23a9/1789032211627/Taxor%20och%20avgifter%20%C3%A5r%202027.pdf",
        "f29025d3bd431b2b21258006054075f1a8079bf474b97b2d3b4b082dc417ac18"
      ]
    ],
    "title": "Beslutad entrétaxa 2027",
    "scope": "Arvika simhall – enkel- och gruppentré",
    "prices": [
      "Vuxna (>20 år enligt taxan) – 80 kr",
      "Pensionär – 60 kr",
      "Barn och ungdom 0–19 år – 40 kr",
      "Grupp: 1 vuxen och högst 3 barn under 20 år – 120 kr",
      "Grupp: 2 vuxna och högst 3 barn under 20 år – 180 kr"
    ],
    "terms": [
      "Beslutad taxa för 2027. Kommunens besökssida visar fortfarande prislistan från januari 2026; kontrollera aktuell avgift i receptionen. Taxan anger vuxna >20 år och barn 0–19 år; priset för exakt 20 års ålder behöver kontrolleras.",
      "Pensionär visar legitimation som styrker 65 års ålder; sjuk- eller förtidspensionär visar intyg om förmånstagare från Försäkringskassan. Barn under 10 år måste bada med vuxen."
    ]
  },
  {
    "url": "https://www.arvika.se/download/18.8c0e0ea1a086721e2a23a9/1789032211627/Taxor%20och%20avgifter%20%C3%A5r%202027.pdf#page=11",
    "catalogue": "https://www.arvika.se/kommunochpolitik/planerochstyrandedokument/forfattningssamling/taxor.532.html",
    "catalogueTitle": "Taxor och avgifter 2027 pdf, 1.1 MB, öppnas i nytt fönster.",
    "docs": [
      [
        "https://www.arvika.se/download/18.8c0e0ea1a086721e2a23a9/1789032211627/Taxor%20och%20avgifter%20%C3%A5r%202027.pdf",
        "f29025d3bd431b2b21258006054075f1a8079bf474b97b2d3b4b082dc417ac18"
      ]
    ],
    "title": "Beslutade badkort 2027",
    "scope": "Arvika simhall – månads-, halvårs- och helårskort",
    "prices": [
      "Månadskort – 250 kr",
      "Halvårskort vuxna (>20 år enligt taxan) – 1 200 kr",
      "Halvårskort pensionär – 900 kr",
      "Halvårskort ungdom 10–19 år – 600 kr",
      "Halvårskort barn under 10 år – 300 kr",
      "Helårskort vuxna (>20 år enligt taxan) – 1 800 kr",
      "Helårskort pensionär – 1 400 kr",
      "Helårskort ungdom 10–19 år – 900 kr",
      "Helårskort barn under 10 år – 450 kr"
    ],
    "terms": [
      "Beslutad taxa för 2027, inte pris per badtillfälle. Besökssidan visade fortfarande 2026 års kortpriser vid granskningen; kontrollera köp och giltighetsvillkor. Taxan anger inte kortkategori för exakt 20 års ålder.",
      "Pensionär visar legitimation för 65+ eller intyg om förmånstagare från Försäkringskassan vid sjuk- eller förtidspension."
    ]
  },
  {
    "url": "https://www.arvika.se/download/18.8c0e0ea1a086721e2a23a9/1789032211627/Taxor%20och%20avgifter%20%C3%A5r%202027.pdf#page=11",
    "catalogue": "https://www.arvika.se/kommunochpolitik/planerochstyrandedokument/forfattningssamling/taxor.532.html",
    "catalogueTitle": "Taxor och avgifter 2027 pdf, 1.1 MB, öppnas i nytt fönster.",
    "docs": [
      [
        "https://www.arvika.se/download/18.8c0e0ea1a086721e2a23a9/1789032211627/Taxor%20och%20avgifter%20%C3%A5r%202027.pdf",
        "f29025d3bd431b2b21258006054075f1a8079bf474b97b2d3b4b082dc417ac18"
      ]
    ],
    "title": "Beslutade simkursavgifter 2027",
    "scope": "Arvika simhall – simkurser, inte badentré",
    "prices": [
      "Simskola – 950 kr",
      "Simskola, intensiv – 500 kr",
      "Plask & lek (4–5 år) – 950 kr",
      "Babysim (0–2 år) – 1 250 kr"
    ],
    "terms": [
      "Beslutade kursavgifter för 2027, inte ordinär badentré eller en bekräftad bokning. Kontrollera aktuellt kursutbud, datum, platstillgång och deltagarvillkor med simhallen."
    ]
  }
];

// Signed council §158 p42 adopted the final 2027 fee table effective Jan 1. Moga remains closed for refurbishment; disclose statutory rates only, not current purchase availability.
const moga2027Products=[
  {
    "docs": [
      [
        "https://www.svenljunga.se/download/18.7f89aca61a217036bd17e1/1796141507545/Kommunfullm%C3%A4ktiges%20protokoll%202026-11-23%2C%20%C2%A7%20141-163.pdf",
        "6a6113decd5100d233ca31c58f62ba24f55c457039e8fcdfe0f0e3c0103b99d7"
      ],
      [
        "https://www.svenljunga.se/download/18.db3ae06193aeb4017eb9c5/1798464473141/Taxor%20och%20avgifter%20inom%20samh%C3%A4llsbyggnadsn%C3%A4mndens%20verksamhetsomr%C3%A5de%202027.pdf",
        "0e27da306049cbe81d0f96d57d0522c5cd3e662765184be942a626ccbe83cb5a"
      ]
    ],
    "mogaClosure": "https://www.svenljunga.se/uppleva--gora/idrott-motion-och-friluftsliv/friskvardsanlaggning-moga-fritid",
    "url": "https://www.svenljunga.se/download/18.db3ae06193aeb4017eb9c5/1798464473141/Taxor%20och%20avgifter%20inom%20samh%C3%A4llsbyggnadsn%C3%A4mndens%20verksamhetsomr%C3%A5de%202027.pdf#page=4",
    "title": "Beslutad entrétaxa 2027 – simhallen stängd",
    "scope": "Moga Fritid – INFORMATION: stängd för renovering, ej köpbar badentré",
    "prices": [
      "Barn och unga 2–19 år – 40 kr",
      "Vuxen – 65 kr",
      "Pensionär – 55 kr",
      "Familj (2 vuxna och 2 barn) – 170 kr"
    ],
    "terms": [
      "Simhallen är stängd för omfattande renovering från sommaren 2026 och cirka ett och ett halvt år framåt. Uppgifterna är kommunfullmäktiges beslutade taxa från 1 januari 2027, inte ett köp- eller öppningserbjudande medan anläggningen är stängd.",
      "Inget exakt återöppningsdatum eller pris för 2028 är bekräftat. Kontrollera aktuella villkor och avgift när kommunen meddelar att simhallen öppnar igen.",
      "Taxans ordinarie badavgifter fortsätter på sida 5."
    ]
  },
  {
    "docs": [
      [
        "https://www.svenljunga.se/download/18.7f89aca61a217036bd17e1/1796141507545/Kommunfullm%C3%A4ktiges%20protokoll%202026-11-23%2C%20%C2%A7%20141-163.pdf",
        "6a6113decd5100d233ca31c58f62ba24f55c457039e8fcdfe0f0e3c0103b99d7"
      ],
      [
        "https://www.svenljunga.se/download/18.db3ae06193aeb4017eb9c5/1798464473141/Taxor%20och%20avgifter%20inom%20samh%C3%A4llsbyggnadsn%C3%A4mndens%20verksamhetsomr%C3%A5de%202027.pdf",
        "0e27da306049cbe81d0f96d57d0522c5cd3e662765184be942a626ccbe83cb5a"
      ]
    ],
    "mogaClosure": "https://www.svenljunga.se/uppleva--gora/idrott-motion-och-friluftsliv/friskvardsanlaggning-moga-fritid",
    "url": "https://www.svenljunga.se/download/18.db3ae06193aeb4017eb9c5/1798464473141/Taxor%20och%20avgifter%20inom%20samh%C3%A4llsbyggnadsn%C3%A4mndens%20verksamhetsomr%C3%A5de%202027.pdf#page=5",
    "title": "Beslutade badkort 2027 – simhallen stängd",
    "scope": "Moga Fritid – INFORMATION: badkort under stängning, ej köpbara",
    "prices": [
      "Rabattkort 10 bad, barn och unga 2–19 år – 350 kr",
      "Rabattkort 10 bad, vuxen – 580 kr",
      "Rabattkort 10 bad, pensionär – 495 kr",
      "Årskort, barn och unga 2–19 år – 800 kr",
      "Årskort, vuxen – 1 600 kr",
      "Årskort, pensionär – 1 300 kr",
      "Passerbricka vid rabatt- eller årskort, engångskostnad – 55 kr"
    ],
    "terms": [
      "Simhallen är stängd för omfattande renovering från sommaren 2026 och cirka ett och ett halvt år framåt. Uppgifterna är kommunfullmäktiges beslutade taxa från 1 januari 2027, inte ett köp- eller öppningserbjudande medan anläggningen är stängd.",
      "Inget exakt återöppningsdatum eller pris för 2028 är bekräftat. Kontrollera aktuella villkor och avgift när kommunen meddelar att simhallen öppnar igen."
    ]
  }
];

// Signed standing municipal rates independently corroborated by the current official venue page. No assumption of the next seasonal opening.
const overtorneaEcoProducts=[
  {
    "url": "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=20668#page=19",
    "title": "Kommunens beslutade dagentré (stående taxa)",
    "scope": "Ekobadet, engångsentré under öppen säsong",
    "validTo": "2027-05-31",
    "overtorneaProof": "ekobadet-overtornea",
    "docs": [
      [
        "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=20668",
        "19accc212e36fcb2dedb0ee4119765886616e6a445611034f672d20cb1248a2d"
      ]
    ],
    "prices": [
      "Barn 3–18 år – 50 kr",
      "Pensionär – 50 kr",
      "Vuxen – 90 kr",
      "Familj – 250 kr"
    ],
    "terms": [
      "Kommunens beslutade taxa 2025-05-05 (§37), förtydligad 2025-06-23 (§74), har inget angivet slutdatum. Den senaste publicerade besökssidan återger samma avgifter men badet är stängt för säsongen. Kontrollera pris och öppning inför sommaren 2027.",
      "Ingen begränsning av antalet barn i familjepriset enligt beslutet."
    ]
  },
  {
    "url": "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=20668#page=19",
    "title": "Kommunens beslutade säsongskort (stående taxa)",
    "scope": "Ekobadet, säsongskort",
    "validTo": "2027-05-31",
    "overtorneaProof": "ekobadet-overtornea",
    "docs": [
      [
        "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=20668",
        "19accc212e36fcb2dedb0ee4119765886616e6a445611034f672d20cb1248a2d"
      ]
    ],
    "prices": [
      "Barn 3–18 år – 550 kr",
      "Pensionär – 550 kr",
      "Vuxen – 800 kr",
      "Familj – 2 200 kr",
      "Familj folkbokförd i Övertorneå kommun – 1 000 kr"
    ],
    "terms": [
      "Kommunens beslutade taxa 2025-05-05 (§37), förtydligad 2025-06-23 (§74), har inget angivet slutdatum. Den senaste publicerade besökssidan återger samma avgifter men badet är stängt för säsongen. Kontrollera pris och öppning inför sommaren 2027.",
      "Ingen begränsning av antalet barn i familjepriset. Kommunkortet gäller endast boende i Övertorneå kommun, inte boende i Ylitornio kommun."
    ]
  },
  {
    "url": "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=20668#page=19",
    "title": "Kommunens beslutade privata hyra (stående taxa)",
    "scope": "Ekobadet, separat privat uthyrning",
    "validTo": "2027-05-31",
    "overtorneaProof": "ekobadet-overtornea",
    "docs": [
      [
        "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=20668",
        "19accc212e36fcb2dedb0ee4119765886616e6a445611034f672d20cb1248a2d"
      ]
    ],
    "prices": [
      "Privat hyra av hela Ekobadet – 1 000 kr/timme"
    ],
    "terms": [
      "Kommunens beslutade taxa 2025-05-05 (§37), förtydligad 2025-06-23 (§74), har inget angivet slutdatum. Den senaste publicerade besökssidan återger samma avgifter men badet är stängt för säsongen. Kontrollera pris och öppning inför sommaren 2027.",
      "Förfrågan krävs; vid ostädad anläggning debiteras faktisk städkostnad. Ingen tillgänglig tid bekräftad."
    ]
  }
];
const overtorneaHedenProducts=[
  {
    "url": "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=22640#page=9",
    "title": "Kommunens beslutade hallhyra (stående taxa)",
    "scope": "Hedenäsets simhall, privat bokning av hela simhallen",
    "validTo": "2027-05-31",
    "overtorneaProof": "hedenaset-simhall",
    "docs": [
      [
        "https://overtornea.se/wp-admin/admin-ajax.php?juwpfisadmin=false&action=wpfd&task=file.download&wpfd_category_id=296&wpfd_file_id=22640",
        "4b9ba0037e998f17ae43afd2dffd5804ab91c6d8e1096c57e6e25b198190bd6d"
      ]
    ],
    "prices": [
      "Säsongsbokning – 250 kr/timme",
      "Enstaka hyrestillfälle – 500 kr/timme",
      "Ideell förening i Övertorneå kommun – 0 kr/timme"
    ],
    "terms": [
      "Kommunens stående taxa 2025-11-03 (§81) gäller från 1 januari 2026 utan angivet slutdatum. Aktuell besökssida anger att Hedenäsets simhall kan bokas privat september–maj. Kontrollera aktuellt pris och bekräfta bokning; ingen individuell badentré eller ledig tid är bekräftad.",
      "Vid ostädad lokal debiteras faktisk städkostnad. Större arrangemang kräver separat avtal."
    ]
  }
];
const owned = new Map([
  ["ekobadet-overtornea",overtorneaEcoProducts],
  ["hedenaset-simhall",overtorneaHedenProducts],
  ["moga-fritid-simhall",moga2027Products],
  ["arvika-simhall",arvika2027Products],
  ["dalbybadet",lundOutdoorProducts],["genarpsbadet",lundOutdoorProducts],["kallbybadet",lundOutdoorProducts],
  ["sandbybadet",lundOutdoorProducts],["veberodsbadet",lundOutdoorProducts],["hogevall",lundHogevallProducts],
  ["duveholmshallens-simhall",{url:katrineholm2027Tariff+"#page=4",scope:"Duveholmshallen, entré simhallen",
    docs:[
      ["https://www.katrineholm.se/download/18.63d976d91a22c6710a198/1796042666556/Kommunfullm%C3%A4ktiges%20protokoll%202026-11-16.pdf","3e30d6a3a94b4551bb1d04953ea4d6c2a2ff9491b8303c5a6a65cb60c8857400"],
      [katrineholm2027Tariff,"735c6c3ac11056f63159f14c0051d0dcbceeaa7c892c23411e5205436e32d663"]],
    prices:["Barn 0–7 år – 20 kr","Ungdom 8–17 år – 55 kr","Vuxen – 80 kr"],
    terms:["Kommunfullmäktiges beslut 16 november 2026 § 132, gällande från 1 januari 2027."]}],
  ["vinslovs-friluftsbad",{url:vinslov2027Tariff+"#page=7",scope:"Vinslövs friluftsbad, ordinarie entré",docs:vinslov2027Docs,
    prices:["Vuxen – 80 kr","Barn/ungdom 7–17 år – 40 kr","Barn 3–6 år – 20 kr","Pensionär/funktionsnedsättning – 60 kr","Barn 0–2 år – gratis","Grupp (max 5 personer, minst 1 och högst 2 vuxna) – 200 kr"],
    terms:["Kommunens beslutade ordinarie taxa från 1 januari 2027, före eventuell sponsring. Besökssidan från föregående säsong anger halverad entré genom Sparbanksstiftelsen Vinslöv; 2027 års sponsring och faktiskt pris är ännu inte bekräftade. Kontrollera pris och öppettider inför sommarsäsongen. Samtliga besökare betalar entré enligt tillämplig kategori."]}],
  ["radahallen",{url:radahallen2027Tariff+"#page=3",scope:"Rådahallen, simhallens enkelentré",docs:radahallen2027Docs,
    prices:["Vuxen – 75 kr","Ungdom 7–18 år, pensionär, student – 65 kr","Barn 3–6 år – 45 kr","Familj (2 vuxna + 3 barn) – 250 kr"],
    terms:["Kommunfullmäktiges beslut 18 november 2026 § 100, gällande från 1 januari 2027."]}],
  // KFN §139 (17 Dec 2026), immediately adjusted and signed. Exact
  // public decision freezes 2026 charges only until 31 July 2027, before
  // the new contract starts. The operator's current separate outdoor
  // entry rows are independently verified, not the indoor or pass rows.
  ["medley-tinnerbacksbadet-utomhusbad",{
    facility:"medley-tinnerbacksbadet",url:tinnisPrices,title:"Entré utebadet Tinnis – taxa januari–juli 2027",scope:"Entré utebadet Tinnis",
    validTo:"2027-07-31",tinnis:true,
    docs:[[tinnisDecision,"8003a28382a2b072b1a6729905c5b69ed59165f001af8ca5e8cade72e9906416"]],
    prices:["Barn 0–2 år – gratis","Barn 3–11 år – 50 kr","Ungdom 12–17 år – 55 kr","Vuxen – 80 kr","Pensionär – 65 kr"],
    terms:["Kommunens beslut 17 december 2026 (§139) behåller avgifterna för 2026 till och med 31 juli 2027. Kontrollera utebadets exakta öppningsdatum och aktuella priser inför besök.", "Ny taxa gäller från augusti 2027; denna taxa anger inte entrépriset efter juli."],
  }],
  // Current municipal statute index still lists KF §203 (9 Dec 2024).
  // Effective Jan 2025 without end; actual prior operator day prices agree.
  // Allmänhetens bad is the indoor admission, not a separate outdoor rate.
  ["vaggabadet",{
    url:vaggaTariff+"#page=2",title:"Kommunens beslutade enkelentré (gällande taxa)",scope:"Väggabadet, allmänhetens bad",
    catalogue:"https://www.karlshamn.se/kommun-och-politik/kommunfakta/forfattningssamling/avgifter-och-taxor/",catalogueTitle:"Avgifter för Väggabadet",
    docs:[[vaggaTariff,"02c1377cdc60dbd4690ee52632ebc69251862dfe5039fa5aa93f50b62433fbf8"]],
    prices:["Vuxen (18+) – 80 kr","Pensionär – 55 kr","Skolungdom (12–17 år) – 55 kr","Barn (3–11 år) – 35 kr"],
    terms:["Kommunens beslutade taxa gäller från 1 januari 2025 utan angivet slutdatum. Kontrollera aktuellt pris i receptionen.","20 % grupprabatt för sällskap om minst fyra personer."],
  }],
  // KFN §48/26 30 Sep 2026, indefinite validity; the reviewed PDF
  // image table p12 names Tidanbadet. Only clearly labelled rates are used.
  ["tidanbadet",{
    url:tidanTariff+"#page=12",title:"Kommunens beslutade enkelentré (gällande taxa)",scope:"Tidanbadet, enkelentré",
    catalogue:"https://www.skovde.se/kommun-och-politik/taxor-avgifter-och-styrande-dokument/taxor-och-avgifter",
    catalogueTitle:"Taxor och avgifter för fritidsverksamhet",venueProof:tidanVenue,
    docs:[[tidanTariff,"b5d4f8cc3309a8f4322399214caa9c94243b2aecb7070688029294831f7bfcde"]],
    prices:["Ungdom – 15 kr","Vuxen – 25 kr"],
    terms:["Kommunens beslutade taxa 2026-09-30 (§48/26) gäller tills vidare. Åldersgräns för ungdom anges inte.","Badet drivs av Skövde Simsällskap; kontrollera föreningens aktuella pris och säsongsöppettider före besök."],
  }],
  // Mora KF §170, 15 Dec 2026, p11 adopted the four single-entry
  // rows effective 1 Jan 2027, expressly replacing the 2016 tariff.
  ["mora-simhall",{
    url:"https://morakommun.se/download/18.1c1dd8c01a271dfbe986345c/1797780004176/2026-12-15.pdf#page=11",scope:"Mora Simhall, engångsentré",
    docs:[["https://morakommun.se/download/18.1c1dd8c01a271dfbe986345c/1797780004176/2026-12-15.pdf","3acbe5d96a4a077d5f7cc60c51fc49ca3866dd8c1227f1909d540dc09804bf23"]],
    prices:["Barn 0–5 år – gratis","Barn/ungdom 6–19 år – 40 kr","Pensionär – 40 kr","Vuxen från 20 år – 60 kr"],
    terms:["Beslutad entrétaxa från 1 januari 2027; tidigare taxa från 2016 upphör att gälla. Grupper om minst 10 personer får 5 kr rabatt/person."],
  }],
  ["valbobadet-utomhus",gavleValboSummer],
  ["flobybadet",falkopingOutdoorCommon],["stenstorpsbadet",falkopingOutdoorCommon],
  ["odenbadet-utebad",{
    facility:"odenbadet",url:falkoping2027Tariff+"#page=58",scope:"Utomhusbad – Odenbadet",docs:falkopingDocs,
    prices:["Vuxen – 54 kr","Barn/ungdom 3–17 år – 38 kr","Familj (2 vuxna, 2 barn/ungdom) – 143 kr","Minifamilj (1 vuxen, 2 barn/ungdom) – 90 kr"],
    terms:["Beslutad engångsentré under öppen sommarsäsong; kontrollera utebadets aktuella öppettider."],
  }],
  ["odenbadet",{
    url:falkoping2027Tariff+"#page=56",scope:"Inomhusbad – Odenbadet",docs:falkopingDocs,
    prices:["Vuxen – 80 kr","Barn/ungdom 3–17 år – 49 kr","Familj (2 vuxna, 2 barn/ungdom) – 208 kr","Minifamilj (1 vuxen, 2 barn/ungdom) – 128 kr","Övriga barn till familj/minifamilj – 33 kr","Pensionär – 64 kr"],
    terms:[],
  }],
  ["lundbybadet-mjolby-utomhus",mjolbyOutdoor2027],
  ["attarpsbadet",jonkopingOutdoor],["brunstorpsbadet",jonkopingOutdoor],["kumlabybadet",jonkopingOutdoor],
  ["ekbacksbadet", {url:arboga2027Tariff+"#page=3",scope:"Ekbacksbadet, inomhusbad",docs:arbogaDocs,
    prices:["Barn 0–2 år – gratis","Barn 3–6 år – 46 kr","Ungdom 7–19 år – 67 kr","Vuxen från 20 år – 98 kr","Pensionär – 52 kr","Familjebad (2 vuxna, 3 barn) – 262 kr"],terms:[]}],
  ["ekbacksbadet-utebad", {facility:"ekbacksbadet",url:arboga2027Tariff+"#page=3",scope:"Ekbacksbadet, utebad",docs:arbogaDocs,
    prices:["Barn 0–2 år – gratis","Barn 3–6 år – 39 kr","Ungdom 7–19 år – 47 kr","Vuxen från 20 år – 67 kr","Pensionär – 39 kr","Familjebad (2 vuxna, 3 barn) – 156 kr"],terms:["Entré när utebadet är öppet."]}],
  ["flammabadet", laholmOutdoorPrice],
  ["veingebadet", laholmOutdoorPrice],
  ["asele-simhall", {
    url: "https://www.asele.se/media/3lobnnc0/taxor-och-avgifter-2027-1.pdf#page=19",
    scope: "4.4 Simhallen", docs: [
      ["https://www.asele.se/media/3lobnnc0/taxor-och-avgifter-2027-1.pdf", "223ede7d8cc940284ed17068a148d1a21e43cd557877a14ffae520298c257be4"],
    ], prices: ["Vuxna – 70 kr", "Ungdomar – 45 kr", "Barn 0–5 år – gratis"], terms: [],
  }],
  ["vislandabadet", {
    url: "https://www.alvesta.se/wp-content/uploads/2026/10/Avgifter-och-priser-inom-kultur-och-fritidsforvaltningen-2027.pdf#page=13",
    scope: "Vislandabadet", docs: [
      ["https://www.alvesta.se/wp-content/uploads/2026/10/Avgifter-och-priser-inom-kultur-och-fritidsforvaltningen-2027.pdf", "6cf8a8f8b512726964b1f81dd976ffe6834088b533fab07255a8909c485be793"],
    ], prices: ["Vuxen (18+) – 50 kr", "Barn och ungdom (4–17 år) – 35 kr", "Familj (två vuxna och två barn) – 140 kr", "Senior (65+), student, person med aktivitets- eller sjukersättning – 35 kr", "Barn under 4 år med vuxen – gratis"],
    terms: ["Rabatt för personer med aktivitets- eller sjukersättning mot intyg från Försäkringskassan."],
  }],

  ["arjeplogs-simhall", { url: arjeplog2027Tariff + "#page=11", scope: "Simhall", catalogue: arjeplogTariffList, docs: [
    [arjeplog2027Tariff, "509ecde89af687f92b1000df03ee42ebd9c1e4b3736d4791f690f3d93a957465"],
  ], prices: ["Vuxna, per gång – 56 kr", "Barn, per gång – 19 kr", "Pensionärer, studerande - per gång – 35 kr"], terms: [] }],

  ["mariestads-badhus", { url: mariestad2027Tariff + "#page=6", scope: "Engångsentré inomhusbadet", docs: mariestadDocs,
    prices: mariestadPrices, terms: ["Ordinarie engångsentré inklusive gym och bastu."] }],
  ["ekuddens-utebassanger", { url: mariestad2027Tariff + "#page=6", scope: "Utomhusbadet Ekudden", docs: mariestadDocs,
    prices: mariestadPrices, terms: ["Heldagsbiljett för Ekuddens utomhusbad under öppet säsong."] }],
  // Hultsfred adopted council fee document 16 Nov, pp1 and 8. The 2027
  // column supplies these ordinary single visits; Hagadal has a separate table.
  ["virserums-badhus", { url: hultsfred2027Tariff + "#page=8", scope: "Virserums Badhus", docs: [
    [hultsfred2027Tariff, "4e985e409d968865c541d1ee9f3de3a1c109adb0a2a0e533506645b810389968"],
  ], prices: ["Vuxen – 64 kr", "Ungdom – 33 kr", "Familjebad (1 vuxen + 2 barn) – 105 kr", "Familjebad (2 vuxna + 2 barn) – 159 kr"], terms: [] }],
]);
// The Lund resolution has distinct ordinary, discount and card products;
// disambiguate by reviewed title, scope and source, not a generic venue price.
function ownedProduct(rule) {
  const value=owned.get(rule.approvedMunicipalVenue);
  return Array.isArray(value)?value.find(p=>p.title===rule.title&&p.scope===rule.heading&&p.url===rule.url):value;
}
export function isJan1ApprovedMunicipalOwner(facility, section, rule) {
  const product=ownedProduct(rule);
  return Boolean(product && section===rule.approvedMunicipalVenue && facility===(product.facility??section));
}
const period = (today, product) => today >= "2027-01-01" && today <= (product.validTo??"2027-12-31");
function exact(rule) {
  const product = ownedProduct(rule);
  if (!product || rule.format !== "jan1ApprovedMunicipal2027" || rule.url !== product.url ||
      rule.title !== (product.title??"Beslutad entrétaxa 2027") || rule.heading !== product.scope ||
      rule.validFrom !== "2027-01-01" || rule.validTo !== (product.validTo??"2027-12-31") ||
      rule.requiredPriceRows !== product.prices.length) throw Error("Unexpected municipal 2027 admission owner");
  return product;
}
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export function cachedJan1ApprovedMunicipalAdmission(id, rule, previous, stamp, today) {
  const product = exact(rule);
  const age = Date.parse(stamp) - Date.parse(previous?.checkedAt);
  if (id !== rule.approvedMunicipalVenue || !period(today, product) || !(age >= 0 && age < 23*60*60_000) ||
      Date.parse(previous?.checkedAt) < Date.parse("2026-12-31T23:00:00Z") ||
      previous?.title !== rule.title || previous.url !== rule.url || previous.scope !== rule.heading ||
      JSON.stringify(previous.prices) !== JSON.stringify(product.prices) ||
      JSON.stringify(previous.terms) !== JSON.stringify(product.terms)) return;
  return previous;
}
export async function collectJan1ApprovedMunicipalAdmission(rule, fetchOfficial, today, fingerprint = digest, article = nordicPageFingerprint) {
  const product = exact(rule);
  if (!period(today, product)) return { prices: [], terms: [] };
  if (product.overtorneaProof) {
    const portal="https://overtornea.se/oppettider/";
    const page=article(await fetchOfficial(portal),portal);
    const proof=product.overtorneaProof==="ekobadet-overtornea"
      ? "Ekobadet OBS! STÄNGT FÖR SÄSONGEN!"
      : "Hedenäset simhall är tillgänglig för privata bokningar september-maj.";
    if(page.title!=="Öppettider - Övertorneå kommun" || page.digest!=="0325554a0e6350b9cb4b2ae647666b9ff5d612e7659ac21f6cd78fa1c19762cb" || !page.text.includes(proof))
      throw Error("Övertorneå current exact seasonal or private scope changed");
  }
  if (product.mogaClosure) {
    const page=article(await fetchOfficial(product.mogaClosure),product.mogaClosure);
    if(page.canonical!==product.mogaClosure || page.title!=="Friskvårdsanläggning Moga Fritid - Svenljunga.se" ||
      page.digest!=="a78ce050f99d0b5741d0f14f1faba42fc043211cc16bdee0f6e9e2a3a35a27b7" ||
      !page.text.includes("Simhallen Moga Fritid har stängt på grund av omfattande renovering från sommaren 2026 och cirka ett och ett halvt år framåt.")) throw Error("Moga renovation/visitor context changed");
  }
  if (product.catalogue) {
    const $ = load(await fetchOfficial(product.catalogue));
    if ($("a[href]").filter((_, node) => {
      try { return normal($(node).text()) === (product.catalogueTitle??"Taxor och avgifter 2027") &&
        new URL($(node).attr("href"), product.catalogue).href === product.docs[0][0]; }
      catch { return false; }
    }).length !== 1) throw Error("Current municipal tariff link was withdrawn or changed");
  }
  if (rule.approvedMunicipalVenue==="vinslovs-friluftsbad") {
    const $=load(await fetchOfficial(vinslovVenue));
    if (normal($("h1").text())!=="Vinslövs friluftsbad" ||
      $("h2").filter((_,e)=>normal($(e).text())==="Vinslövs friluftsbad är stängt för säsongen.").length!==1 ||
      $("p").filter((_,e)=>normal($(e).text())==="* Sparbanksstiftelsen Vinslöv bjuder på halva entréavgiften! Detta gäller bara ordinarie entréavgifter och inga säsongskort.").length!==1)
      throw Error("Vinslöv seasonal subsidy context has changed; verify actual current public ticket");
  }
  if (product.tinnis) {
    const town=load(await fetchOfficial(tinnisMunicipality)), $=load(await fetchOfficial(tinnisPrices));
    if (normal($("title").text())!=="Priser Tinnerbäcksbadet – Medley" ||
        $('link[rel="canonical"]').attr("href")!==tinnisPrices ||
        !town("p").toArray().some(node=>normal(town(node).text())==="Utebadet har vinterstängt och öppnar igen till sommaren 2027. Välkommen då!") ||
        !town("p").toArray().some(node=>normal(town(node).text()).includes("Ett i kommunens regi, Tinnis, drivs av Medley och finns i Linköping."))) throw Error("Missing current Tinnis outdoor ownership");
    const h=$("medley-expandable-teaser h3").filter((_,node)=>normal($(node).text())===product.scope);
    const section=h.closest("medley-expandable-teaser");
    const single=section.find("h4").filter((_,node)=>normal($(node).text())==="Entré");
    const prices=single.next(".price-list").find("li.price-item").toArray().map(node=>{
      const label=$(node).children(".price-label"), price=$(node).children(".price-value");
      if(label.length!==1||price.length!==1)throw Error("Missing Tinnis public price row");
      return normal(label.text())+"|"+normal(price.text()).replace(/([0-9])kr$/u,"$1 kr");
    });
    if(h.length!==1 || section.length!==1 || single.length!==1 ||
      normal(single.next(".price-list").next("h4").text())!=="Klippkort" ||
      prices.join(";")!=="Barn 0-2 år|Kostnadsfritt;Barn 3-11 år|50 kr;Ungdom 12-17 år|55 kr;Vuxen|80 kr;Pensionär|65 kr") throw Error("Tinnis approved outdoor admission rows have changed");
  }
  if (product.venueProof) {
    const $=load(await fetchOfficial(product.venueProof));
    if (normal($("h1").text())!=="Tidanbadet" || !$( "p").toArray().some(node=>normal($(node).text())==="Badet drivs av Skövde Simsällskap. Kontakta föreningen för mer information om öppettider och priser.")) throw Error("Missing current Tidanbadet operator scope");
  }
  if (product.corroboration) {
    const $=load(await fetchOfficial(product.corroboration));
    if (normal($("h1").text())!=="Välkommen till Valbobadets utomhusbad" ||
        !$("h2").toArray().some(node=>normal($(node).text())==="Sommarbadkort – bada hela sommaren!") ||
        !$("p").toArray().some(node=>normal($(node).text()).includes("Sommarbadkortet är giltigt mellan juni och augusti."))) {
      throw Error("Outdoor summer pass is no longer corroborated");
    }
  }
  // Only the exact reviewed PDFs, at most daily after verified success. The
  // 7.52 MB Hultsfred attachment stays below the existing normal 10 MB cap.
  for (const [url, expected] of product.docs) {
    if (fingerprint(await fetchOfficial(url, "bytes")) !== expected) throw Error("Adopted municipal admission document changed");
  }
  return { prices: [...product.prices], terms: [...product.terms] };
}
