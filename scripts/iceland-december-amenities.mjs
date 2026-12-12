// Require the pool's own facilities list. Bare mentions of steam alone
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
];
