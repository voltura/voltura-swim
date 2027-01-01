// Reviewed current, public, anonymously visible municipal product catalogues.
// No login, checkout, credential, booking or payment data is accessed.
// Current prices are observed, not calculated from the old tariff or increase.
const fjallaWebsite="https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar";
const fjallaUrl="https://fjallakort.is/yfirlit?code=ESUND";
const fjallaPrevious={
  url:"https://www.fjallabyggd.is/static/research/files/1770904480-gjaldskra-ithrottamidstodvar-2026.pdf",
  checkedAt:"2026-12-11T12:16:12.989Z",title:"Gjaldskrá íþróttamiðstöðva Fjallabyggðar 2026",
  scope:"Stakur aðgangur í sundlaug",prices:["Fullorðnir 1.090 ISK","Börn 520 ISK","Gestir 67 ára og eldri og öryrkjar 520 ISK"],
  terms:["Aðgangur að tækjasal hefur sérgjald og innifelur sund."],
};
// Fjallabyggð's independent official launch notice links Fjallakort and
// expressly provides single tickets for both municipal sports centres.
// https://www.fjallabyggd.is/is/frettir/fjallakortis-rafraen-sundkort-og-likamsraektarkort-ithrottamidstodva-fjallabyggdar
// 2027-01-01T19:56:32.085Z digest73c133030cedb566796a391dd4fc7489032600cf3268c5f35f37e29e9eee9891.
const fjalla=(sectionId,destination)=>({
  sectionId,destination,website:fjallaWebsite,url:fjallaUrl,
  checkedAt:"2027-01-01T19:56:33.379Z",digest:"0589aef9946d97e375663bd409962d61649824dea68d9cedc303f992a1bee191",
  previous:fjallaPrevious,
  proofs:["Stakur miði Stakur miði gildir í 1 ár eftir að miði hefur verið keyptur. Verð 1.117 kr.",
    "Börn: Stakur miði Stakur miði gildir í 1 ár eftir að miði hefur verið keyptur. Verð 533 kr.",
    "10 skipta kort Sund Verð 7.688 kr.","30 skipta kort Sund Verð 17.520 kr.","Hjónakort Sund Hjónakort í sundlaugina gildir í eitt ár frá kaupum kortsins. Verð 22.806 kr."],
  offer:{title:"Sundlaugar Fjallabyggðar – verð í opinberri vefverslun",scope:"Stakur aðgangur í sund og sérstaklega skráð sundkort",
    prices:["Stakur almennur miði 1.117 ISK","Stakur barnamiði 533 ISK",
      "Almennt 10 skipta kort 7.688 ISK","Almennt 30 skipta kort 17.520 ISK","Almennt árskort 29.059 ISK",
      "Barnakort 10 skipti 3.249 ISK","Barnakort 30 skipti 5.535 ISK","Barnakort árskort 6.355 ISK",
      "Öryrkjar 10 skipti 3.249 ISK","Öryrkjar 30 skipti 5.535 ISK","Öryrkjar árskort 6.355 ISK","Hjónakort árskort 22.806 ISK"],
    terms:["Stakur miði gildir í eitt ár eftir kaup. Árskort og hjónakort gilda í eitt ár frá kaupum.",
      "Aldursmörk barna, stakur afsláttarmiði öryrkja eða eldri borgara og önnur sérkjör eru ekki staðfest í þessari vefskrá. Gengið er frá kaupum í opinberri vefverslun."],
  },
});
export const icelandDigitalTickets119=[
  fjalla("is-sundlaug-olafsfjardar",["Sundlaug Ólafsfjarðar","","6250","Sundlaug Ólafsfjarðar","Tjarnarstíg 1, 625 Ólafsfirði","outdoor",false]),
  fjalla("is-sundlaug-siglufjardar",["Sundlaug Siglufjarðar","","6250","Sundlaug Siglufjarðar","Hvanneyrarbraut 52, 580 Siglufirði","mixed",false]),
  // Current municipal pool page explicitly sends users to this public shop:
  // https://www.olfus.is/is/thjonustan/tomstundastarf/sundlaug-thorlakshafnar
  // 2027-01-01T19:55:45.555Z digest5b973869df29cbdb1ca51d70e9e64d15465f3b537442e0e453dee225134f4cc6.
  {
    sectionId:"is-sundlaug-thorlakshafnar",
    destination:["Sundlaug Þorlákshafnar","","8717","Sundlaug Þorlákshafnar","Hafnarbergi 41, 815 Þorlákshöfn","mixed",false],
    website:"https://www.olfus.is/is/mannlif/gestir-og-gangandi/sundlaug-thorlakshafnar",
    url:"https://olfuskort.is/yfirlit?code=ESUND",checkedAt:"2027-01-01T19:55:46.881Z",
    digest:"2978255be7f3fba24cd9ff1d5bdd3c113681c6892f87810b503d522c9b72802a",
    previous:{url:"https://www.olfus.is/static/files/Stjornsysla/Gjaldskrar/2026/sundlaug-og-ithrottahus.pdf",
      title:"Gjaldskrá Sundlaugar Þorlákshafnar 2026",checkedAt:"2026-12-11T13:39:43.701Z",
      scope:"Stakur aðgangur í sundlaug",prices:["Fullorðnir 1.345 ISK","10–18 ára 400 ISK","Eldri borgarar og öryrkjar frítt"],
      terms:["Börn að 18 ára aldri með lögheimili í Ölfusi fá frítt. Stakur miði í rækt og sund saman kostar 3.110 ISK."]},
    proofs:["Stakur miði í sund Stakur miði í sund Verð 1.345 kr.",
      "Stakur miði börn (10 - 18 ára)- Sund Stakur miði fyrir 10 - 18 ára Verð 400 kr.",
      "Stakur miði í sund og rækt Stakur miði í sund og rækt Verð 3.110 kr.","10 miða sundkort 10 miða kort í sund Verð 6.150 kr."],
    offer:{title:"Sundlaug Þorlákshafnar – verð í opinberri vefverslun",scope:"Stakur aðgangur í sund, sundkort og sérstaklega merkt sund og rækt",
      prices:["Stakur almennur sundmiði 1.345 ISK","Stakur sundmiði barna 10–18 ára 400 ISK","Stakur miði í sund og rækt 3.110 ISK",
        "10 miða sundkort 6.150 ISK","30 miða sundkort 12.990 ISK","6 mánaða sundkort 20.260 ISK","Árskort í sund 38.965 ISK",
        "10 miða sundkort barna 10–18 ára 2.150 ISK"],
      terms:["Verðin eru skráð í opinberri vefverslun sveitarfélagsins. Sund og rækt er sérstakur samsettur miði.",
        "Frímiðar og önnur sérkjör íbúa, eldri borgara og öryrkja eru ekki staðfest í þessari núverandi vefskrá."],
    },
  },
];
