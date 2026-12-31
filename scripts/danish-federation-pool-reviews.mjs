// Federation records identify the exact public pool, address and physical lane count.
// The federation does not establish a comprehensive inventory or timed access.
const reviews = [
  [196,"dk-nibe-svoemmebad","https://www.aalborg.dk/mit-liv/fritid-og-oplevelser/sport-og-idraet/svoemmehaller-med-offentlig-aabningstid/",["Nibe Svømmebad","Aalborg Kommune","851","Nibe Svømmebad","Skovbrynet 33, 9240 Nibe","indoor",false],"7d2b17497d25802b42efb20b7c176eeb5c0ceb802e2eea26c10b0238b0470491",6,"Nibe Svømmebad Skovbrynet 33 9240 Nibe Bassin: 25 m 6 baner Offentlig åbning: Ja","2026-12-31T02:13:00.000Z"],
  [29,"dk-blovstroed-svoemmehal","https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",["Blovstrød Svømmehal","Allerød Kommune","201","Blovstrød Svømmehal","Byagervej 12, 3450 Allerød","indoor",false],"7c06b0622a1d17ee196d01a2a156f64fb137115fe9c4272e6111b8a62b0ed73d",6,"Blovstrød Svømmehal Byagervej 12 3450 Allerød Bassin: 25 m 6 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  [34,"dk-engholm-svoemmehal","https://alleroed.dk/borger/kultur-og-fritid/svoemmehaller",["Engholm Svømmehal","Allerød Kommune","201","Engholm Svømmehal","Rådhusvej 5, 3450 Allerød","indoor",false],"f11db304422237bd6521c16a5cba31fb2a14bebe8d31a47eff50103e4590f576",6,"Engholm Svømmehal Rådhusvej 5 3450 Allerød Bassin: 25 m 6 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  [104,"dk-hadsund-svoemmehal","https://hadsund-skole.aula.dk/hadsund-svoemmehal",["Hadsund Svømmehal","Hadsund Skole","846","Hadsund Svømmehal","Stadionvej 5, 9560 Hadsund","indoor",false],"c5fab304f623186eb0796fb3a9ed55939c33a8015f8984d48db7c4ea71465d89",6,"Hadsund Svømmehal Stadionvej 5 9560 Hadsund Bassin: 25 m 6 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  [69,"dk-korsoer-svoemmehal","https://svoemmehal.slagelse.dk/",["Korsør Svømmehal","Slagelse Kommune","330","Korsør Svømmehal","Nor Alleen 1, 4220 Korsør","indoor",false],"7f3df41acc01be0c886fe77c825aa3129c2e9ccf4b752ef2fe9727382e226988",6,"Korsør Svømmehal Nor Alleen 1 4220 Korsør Bassin: 25 m 6 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  [87,"dk-slagelse-svoemmehal","https://svoemmehal.slagelse.dk/",["Slagelse Svømmehal","Slagelse Kommune","330","Slagelse Svømmehal","Antvorskov Alle 133, 4200 Slagelse","indoor",false],"ae488b46127f9544152ba87ea6b383d6a5b3a19e097116dbc7b2b49df4b4436a",6,"Slagelse Svømmehal Antvorskov Alle 133 4200 Slagelse Bassin: 25 m 6 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  [18,"dk-svoemmehallen-paa-centrumpladsen","https://www.svendborgsvoemmeland.dk/da/svoemmehal/aabningstider/",["Svømmehallen på Centrumpladsen","Svendborg Svømmeland","479","Svømmehallen på Centrumpladsen","Centrumpladsen 3, 5700 Svendborg","indoor",false],"23a7af324b7268c30294723efd0d7e98e2820d9000d27457ea54ddae9489de36",4,"Svømmehallen på Centrumpladsen Centrumpladsen 3 5700 Svendborg Bassin: 25 m 4 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  [253,"dk-vandhalla","https://www.vandhalla.dk/priser",["Vandhalla","Egmont Højskolen","727","Vandhalla","Villavej 25, 8300 Odder","indoor",false],"d6e946b4efc963664527ef53aed5e431f07bf554856f80d1559a851baaf627d5",4,"Vandhalla Villavej 25 8300 Odder Bassin: 25 m 4 baner Offentlig åbning: Ja","2026-12-31T02:15:00.000Z"],
  // Ærø is the island's only hall; municipality and local tourism confirm 5960
  // Marstal, and the federation's old website redirects to the current
  // municipal page. Its 5060 postal code and public-access flag are outdated.
  [225,"dk-aeroe-svoemmehal","https://www.aeroekommune.dk/mit-liv/kultur-og-fritidsliv/svoemmehal",["Ærø Svømmehal","Ærø Kommune","492","Ærø Svømmehal","Markgade 1, 5960 Marstal","indoor",false],"1fcc4860126431900427906c5904eb632fbb63c8c37b2661d8582249e2cac1a9",6,"Ærø Svømmehal Markgade 1 5060 Marstal Bassin: 25 m 6 baner","2026-12-31T02:19:00.000Z"],
  // Solbjerg IF itself publishes public Saturday swimming. The federation's
  // access flag is not an operating timetable, and cannot override it.
  [116,"dk-solbjerg-svoemmehal","https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/",["Solbjerg Svømmehal","Solbjerg IF Svømning","751","Solbjerg Svømmehal","Kærgårdsvej 4, 8355 Solbjerg","indoor",false],"91327721dc926655a4848adaf431ae103d0895b946f7bfd1d1c99413d149f050",6,"Solbjerg Svømmehal Kærgårdsvej 4 8355 Solbjerg Bassin: 25 m 6 baner","2026-12-31T02:19:00.000Z"],
];
export const danishFederationPoolReviews = reviews.map(([id, sectionId, website, destination, digest, lanes, proof, checkedAt]) => ({
  sectionId, website, destination, digest, checkedAt,
  url: "https://svomning.dk/haller/haller_info.php?id=" + id,
  inventory: [],
  pools: [{ name: "25 m bassin", kind: "lap", add: true, measuredLength: 25, lanes, proof }],
}));
const reviewedUrls = new Set(danishFederationPoolReviews.map(review => review.url));
export const isReviewedDanishFederationPopup = url => reviewedUrls.has(url);
