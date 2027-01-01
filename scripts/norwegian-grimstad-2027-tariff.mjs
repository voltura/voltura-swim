// Grimstad kommunestyre 17 December 2026, case 26/183. The official
// voting record (https://app.kaukus.no/grimstad/cases/44840/polls),
// observed 2027-01-01T21:05:21.979Z, contains point 5 adopting the 2027
// Framsikt fee list in the same card marked "Enstemmig vedtatt".
// Normalized card SHA256 469d796eb90422b3ce9e530f93e1cb990cbdcc6cb456f19190334a34c479df93.
// The fee PDF is an exact attachment of that case; page 12, 2027 column
// independently checked in memory. The old local-child free scheme was
// explicitly limited to 2026 on the municipal operator article; this
// adoption establishes the regular 2027 tariffs, not renewal/absence
// of other discounts. The rental row is not a public admission price.
const website="https://www.grimstad.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/";
const oldOffer={url:website,title:"Priser og billetter",scope:"Én times bading 2026",
  prices:["Voksen 68 kr · pensjonist 55 kr · student på tirsdagsbad 55 kr · barn 3–16 år 34 kr · under 3 år gratis"],
  terms:["Ut 2026 kommer barn 0–15 år som bor eller går i barnehage eller skole i Grimstad gratis inn sammen med én forelder eller foresatt."]};
export const grimstadTariff2027={
  sectionId:"no-grimstad-svommehall",website,
  destination:["Grimstad svømmehall","Grimstad kommune","4202","Grimstad svømmehall","Levermyrveien 34, 4878 Grimstad","indoor",false],
  url:"https://app.kaukus.no/grimstad/cases/44840/case_attachments/64536/download",
  checkedAt:"2027-01-01T21:04:24.762Z",until:"2027-12-30T23:00:00Z",pdfPage:12,
  digest:"0a63f0046658676227380b168bbcb9fd61d87b6bed9428bede3ca725c7833f34",
  proofs:["Grimstad Svømmehall Gebyr Enhet Sats 2026 Sats 2027",
    "Barn enkeltbillett 34 35 1","Honnør enkeltbillett 55 57 2","Student enkeltbillett 55 57 2","Voksen enkeltbillett 68 71 3"],
  previous:{...oldOffer,checkedAt:"2026-12-30T11:16:28.142Z"},
  previousAlternatives:[{...oldOffer,checkedAt:"2026-12-12T10:20:21.165Z"}],
  offer:{title:"Vedtatte billettpriser 2027",scope:"Offentlig bading · 2027",
    prices:["Enkeltbillett: voksen 71 kr · barn 35 kr · honnør 57 kr · student 57 kr",
      "Klippekort: voksen 550 kr · barn 272 kr · honnør 459 kr · familie 1 093 kr · student (tirsdager) 334 kr",
      "Månedskort: voksen 484 kr · barn 236 kr · honnør 399 kr",
      "Årskort: voksen 2 906 kr · barn 1 422 kr · honnør 2 373 kr"],
    terms:["Kommunestyret vedtok gebyrlisten 17. desember 2026, sak 26/183. Billettvilkår og eventuelle særordninger må avklares med svømmehallen.",
      "Den tidligere gratisordningen for barn 0–15 år bosatt eller i barnehage/skole i Grimstad med én forelder eller foresatt var uttrykkelig tidsbegrenset til utgangen av 2026. Videreføring i 2027 er ikke bekreftet."]}
};
