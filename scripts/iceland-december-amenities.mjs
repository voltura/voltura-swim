// Require evidence specific to the pool. Bare mentions of steam alone
// don't establish a sauna. These pages distinguish steam and infrared
// cabins or list a separate steam bath alongside the sauna.
export const icelandDecemberPages = [
  ["is-stapalaug", {
    url: "https://www.reykjanesbaer.is/mannlif/sundlaugar/stapalaug",
    title: "Stapalaug | Sundlaug í Innri-Njarðvík - Reykjanesbær", heading: "Stapalaug",
    proof: { sauna: "GufubaðInfrarauður klefi" },
  }],
  ["is-sundlaug-kopavogs", {
    url: "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug",
    title: "Kópavogslaug - Kópavogsbær", heading: "Kópa\u00advogs\u00adlaug",
    proof: { sauna: "Gufubað.Eimbað er í boði." },
  }],
  ["is-sundlaug-olafsvikur", {
    url: "https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/sundlaug-snaefellsbaejar",
    title: "Sundlaug Snæfellsbæjar | Snæfellsbær - þar sem Jökulinn ber við loft", heading: "Sundlaug Snæfellsbæjar",
    proof: { sauna: "Gufubað Infrarauða gufu" },
  }],
  ["is-sundlaugin-a-fludum", {
    url: "https://www.fludir.is/is/thjonusta/ithrottir-og-utivist/ithrottamannvirki/sundlaug",
    title: "Sundlaug | Hrunamannahreppur", heading: "Sundlaug",
    proof: { sauna: "náttúrulegt gufubað og infra rauður klefi." },
  }],
  ["is-riverside-spa-selfoss", {
    url: "https://www.hotelselfoss.is/is/spa",
    title: "HEILSULIND",
    proof: { relaxArea: "notalegu slökunarherbergi þar sem hægt er að leggjast niður í hægindarstólum undir róandi tónlist" },
  }],
  ["is-bjarnalaug", {
    url: "https://www.akranes.is/thjonusta/fristund/sundlaugar",
    title: "Sundlaugar | Akraneskaupstaður", heading: "Sundlaugar",
    proof: { babysim: "en einnig fer þar fram ungbarnasund og sundskóli. Bjarnalaug er opin almenningi" },
  }],
  ["is-lagafellslaug", {
    url: "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/",
    title: "Sund\u00adlaug\u00adar | Mosfellsbær", heading: "Sund\u00adlaug\u00adar",
    // This shared page also describes Varmárlaug. Pin the entire Lágafellslaug paragraph.
    proof: { sauna: "Lága\u00adfells\u00adlaug býð\u00adur upp á 25m keppn\u00adis\u00adlaug, inn\u00adisund\u00adlaug, barna\u00adlaug og vað\u00adlaug auk þriggja vatns\u00adrenni\u00adbrauta. Þar eru einn\u00adig tveir heit\u00adir pott\u00adar, nuddpott\u00adur og kald\u00adur pott\u00adur, vatns\u00adgufa, infrarauð gufa og hefð\u00adbund\u00adin gufa." },
  }],
  ["is-laugarvatn-fontana", {
    website: "https://fontana.is/", url: "https://fontana.is/hours-and-prices",
    title: "Hours and prices | Laugarvatn Fontana",
    proof: { cafe: "just ask in our bistro in the main building." },
  }],
  ["is-reykjanes-isafjardardjupi", {
    website: "https://laug.is/laug/reykjanes-isafjardardjupi", url: "https://rnes.is/wellness/",
    title: "Swimming pool | Hotel Reykjanes",
    proof: {
      gym: "THE GYM In Reykjanes we have a good fitness facility with weights and equipment.",
      cafe: "fine food we serve in our restaurant",
    },
  }],
  ["is-sundholl-reykjavikur", {
    url: "https://reykjavik.is/sundholl-reykjavikur",
    title: "Sundhöll Reykjavíkur | Reykjavik", heading: "Sundhöll Reykjavíkur",
    proof: { gym: "eimbað og stökkbretti auk aðstöðu til líkamsræktar." },
  }],
  ["is-sundlaugin-hrisey", {
    website: "https://laug.is/laug/sundlaugin-hrisey",
    url: "https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-hrisey",
    title: "Sundlaugin í Hrísey - Akureyrarbær", heading: "Sundlaugin í Hrísey",
    // Adapted changing room, shower and wheelchair access to the deck. No pool or hot tub lift.
    proof: { accessible: "Í Hrísey er sérstakur búnings- og sturtuklefi fyrir fatlað fólk með góðu aðgengi út á sundlaugarsvæði fyrir hjólastóla." },
  }],
];
