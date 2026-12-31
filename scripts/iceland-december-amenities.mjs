// Require evidence specific to the pool. Bare mentions of steam alone
// don't establish a sauna. These pages distinguish steam and infrared
// cabins or list a separate steam bath alongside the sauna.
const hladirMunicipality = "https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-ad-hlodum";
const talknafjordurMunicipality = "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/ithrottamidstodin-a-talkanfirdi/";

// An adaptation may be a lift, a shower chair, a ramp, or grab rails.
// The venue notes distinguish which facilities a wheelchair user can reach.
// A true final field authorizes replacing an unknown from this exact website.
const accessDirectory = [
  // Both halls describe handrails at the water steps in their visitor notes.
  ["is-skeidalaug", "https://laug.is/laug/skeidalaug",
    "Skeiðalaug – Brautarholti", "Handrið er meðfram tröppunum í sundlaguina.",
    "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti"],
  ["is-sundholl-hafnarfjardar", "https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/",
    "Sundhöll Hafnarfjarðar", "Ofan í sundlaugina og í heitu pottana eru tröpppur og er handrið við þær.", true],
  ["is-sudurbaejarlaug", "https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/",
    "Suðurbæjarlaug – Hafnarfirði", "Hjólastólalyfta fyrir fatlaða er við innilaug", true],
  ["is-salalaug", "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/salalaug",
    "Salalaug – Kópavogi", "sturtustóll og baðbekkur til staðar", true],
  ["is-sundlaug-kopavogs", "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug",
    "Sundlaug Kópavogs", "Það er lyfta í 25 metra innilaugina", true],
  ["is-sundlaugin-borgarnesi", "https://www.borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar",
    "Íþróttamiðstöðin Borgarnesi", "Það er lyfta við innilaug."],
  ["is-sundlaug-olafsvikur", "https://www.snb.is/is/thjonusta/ithrottir-og-tomstundir/sundlaugar/sundlaug-snaefellsbaejar",
    "Sundlaugin Ólafsvík", "Sturtustólar eru í búningsaðstöðum."],
  ["is-sundlaug-stykkisholms", "https://www.stykkisholmur.is/is/mannlif/afthreying/yfirlit-thjonustu/sundlaug",
    "Sundlaugin Stykkishólmi", "Sturtustólar eru til staðar í búningsklefunum."],
  ["is-sundlaug-patreksfjardar", "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/",
    "Íþróttamiðstöðin Bröttuhlíð – Patreksfirði", "Það er lyfta í sundlaugina en ekki í potta"],
  ["is-sundlaugin-a-drangsnesi", "https://www.drangsnes.is/sundlaugin-a-drangsnesi",
    "Sundlaugin Drangsnesi", "Það er sér aðstaða fyrir fatlaða ef þeir vilja og þar er stóll sem má nota í sturtunni."],
  ["is-sundlaugin-thingeyri", "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar/thingeyrarlaug",
    "Þingeyrarlaug", "Það eru sturtustólar við sturturnar."],
  ["is-sundlaugin-blonduosi", "https://imb.is/",
    "Íþróttamiðstöðin Blönduósi", "Það er sturtustóll til staðar."],
  ["is-sundlaugin-varmahlid", "https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    "Sundlaugin Varmahlíð", "Það er sturtustóll til staðar."],
  ["is-sundlaug-dalvikur", "https://www.dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur",
    "Sundlaug Dalvíkur", "Það er nægt rými fyrir hjólastól til að fara í þann skáa.", true],
  ["is-sundlaug-husavikur", "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur",
    "Sundlaug Húsavíkur", "Það er skábraut að útidyrum", true],
  ["is-sundlaug-raufarhafnar", "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki",
    "Sundlaugin Raufarhöfn", "snyrting þar sem salernisstoðir eru við salernið.", true],
  ["is-sundlaugin-kirkjubaejarklaustri", "https://www.klaustur.is/is/ibuar/heilsa-og-fristundir/ithrottamidstodin-kirkjubaejarklaustri",
    "Íþróttamiðstöð Kirkjubæjarklausturs", "Það er sturtustóll til staðar.", true],
  ["is-neslaug", "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi",
    "Neslaug – Árnesi", "Það eru salernisstoðir við salernin.", true],
  ["is-sundlaug-hafnar-i-hornafirdi", "https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar",
    "Sundlaug Hornafjarðar", "Það er einnig lyfta til staðar til að komast í laugina.", true],
  ["is-sundlaugin-hvolsvelli", "https://www.hvolsvollur.is/is/ibuar/ithrottamidstodin/sundlaug",
    "Sundlaugin á Hvolsvelli", "sér búningsaðstaða, salernisstoðir við salerni og sturtustóll.", "https://laug.is/laug/sundlaugin-hvolsvelli"],
  ["is-sundlaugin-gardi", "https://laug.is/laug/sundlaugin-gardi",
    "Sundlaugin Garði", "Það eru salernisstoðir á salernum og handrið í sturtum."],
  ["is-sundlaug-grindavikur", "https://www.grindavik.is/sundlaug",
    "Sundlaugin Grindavík", "er þar sturtustóll, aðstaða fyrir aðstoðarmann"],
  ["is-sundlaug-sandgerdis", "https://www.sudurnesjabaer.is/is/thjonusta/fristundir/ithrottamidstodin-sandgerdi",
    "Sundlaugin Sandgerði", "þar eru salernisstoðir við salernið og sturtustóll."],
].map(([id, website, venueListHeading, accessible, prior]) => [id, {
  website,
  url: "https://sjalfsbjorg.is/thekkingarmidstod/tomstundir/ithrottir/sundlaugar/",
  title: "Sundlaugar – Sjálfsbjörg",
  venueListHeading,
  // The checked-in Skeiðalaug record still uses the municipal address.
  alternateWebsite: id === "is-skeidalaug" ? prior : undefined,
  priorUnknownSource: prior ? { accessible: prior === true ? website : prior } : undefined,
  proof: { accessible },
}]);

// Busla lists active certified instructors. Require named pools in each
// statement and omit Vestmannaeyjar, which explicitly has no fixed lessons.
const babySwimmingDirectory = {
  url: "https://www.ungbarnasund.is/ungbarnasundnamskeid",
  title: "Ungbarnasund", heading: "Listi yfir starfandi ungbarnasundkennara",
};

// Class availability only. A club's training times are not public swimming hours.
function classPage(id, website, { url, title, heading }, statement) {
  return [id, {
    website, url, title, heading,
    priorUnknownSource: { classes: website },
    proof: { classes: statement },
  }];
}

const armann = {
  url: "https://armenningar.is/sund/aefingatafla/",
  title: "Æfingatafla – Glímufélagið Ármann",
};
const breidablik = {
  url: "https://breidablik.is/sund/aefingatafla-sund/",
  title: "Æfingatafla sund - Breiðablik",
};

// Ármann puts the pool heading, optional dimensions, then a table in
// consecutive elements. Require the first swim-school row at that same pool.
const armannSwimSchools = [
  ["laugardalslaug", "Laugardalslaug50m · 8 brautir — Sundlaugavegur 30a", "Sundskóli3–4 ára"],
  ["arbaejarlaug", "Árbæjarlaug25m · 6 brautir — Fylkisvegur 9", "Sundskóli 3. ára3–4 ára"],
  ["grafarvogslaug", "Grafarvogslaug25m · 6 brautir", "Sundskóli3–4 ára"],
  ["dalslaug", "Dalslaug", "Sundskóli3–4 ára"],
].map(([slug, pool, group]) => classPage("is-" + slug, "https://reykjavik.is/" + slug, armann,
  pool + "HópurAldurÞjálfariTímar" + group));

export const icelandDecemberPages = [
  ["is-jadarsbakkalaug", {
    website: "https://www.akranes.is/thjonusta/fristund/sundlaugar",
    url: "https://sundlaugar.is/sundlaugasafn/jadarsbakkalaug-2/",
    title: "Jaðarsbakkalaug – opnunartímar og verð | sundlaugar.is", heading: "Jaðarsbakkalaug",
    proof: { accessible: "tveir sérklefar, sem henta meðal annars fyrir fólk í hjólastól." },
  }],
  ["is-klebergslaug", {
    website: "https://reykjavik.is/klebergslaug", url: "https://reykjavik.is/adgengi-i-sundlaugum",
    title: "Aðgengi í sundlaugum | Reykjavik", heading: "Aðgengi í sundlaugum Reykjavíkur",
    priorUnknownSource: { accessible: "https://reykjavik.is/klebergslaug" },
    proof: { accessible: "Klébergslaug Aðkoma: Eitt P-merkt bílastæði fyrir framan aðalinngang. Búningsaðstaða og aðstaða við sundlaug/potta/sána: Aðgengi að búningsklefum og að laugarsvæði er hindrunarlaust. Engin lyfta." },
  }],
  ["is-sundholl-selfoss", {
    website: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss",
    url: "https://www.selfoss.net/sund/ungbarnasund",
    title: "Guggusund | Ungmennafélag Selfoss", heading: "Guggusund",
    proof: { babysim: "ungbarnasund á Selfossi síðan 1991. Kennt er innilaug Sundhallar Selfoss í upphitaðri sundlaug um 34° c. Námskeiðin eru" },
  }],
  classPage("is-lagafellslaug", "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/", {
    url: "https://afturelding.is/sund/sundskoli/",
    title: "Fjör í vatni - sundnámskeið - Ungmennafélagið Afturelding",
  }, "Fjör í vatni 3-4 ára með Fabio Námskeiðið er kennt á mánudögum og hægt er að velja um annað hvort 16.50-17.20 eða 17.30 -18.00. Kennt er í Lágafellslaug."),
  ...armannSwimSchools,
  classPage("is-sundholl-hafnarfjardar", "https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/", {
    url: "https://hafnarfjordur.is/ithrottir-og-tomstundir/sundskoli-sundnamskeid/",
    title: "Sundskóli - sundnámskeið | Hafnarfjörður", heading: "Sundskóli – sundnámskeið",
  }, "Sundfélag Hafnarfjarðar Sundhöll - Suðurbæjarlaug - Ásvallalaug"),
  // Each Mörgæsir children's group has a separate pool and stroke lesson.
  classPage("is-sundlaug-kopavogs",
    "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug", breidablik,
    "Mörgæsir – Kópavogslaug (2020-2019) Þriðjudagar: 16:30 – 17:10 Fimmtudagar: 16:30 – 17:10 Æfingarlaugar: Litla innilaugin Færni: Skriðsund"),
  classPage("is-salalaug",
    "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/salalaug", breidablik,
    "Mörgæsir – Salalaug (2020-2019) Mánudagar: 16:30 – 17.10 Miðvikudagar: 16:30 – 17:10 Æfingarlaugar: Innilaug Færni: Skriðsund"),
  classPage("is-breidholtslaug", "https://reykjavik.is/breidholtslaug", {
    url: "https://www.syndaselur.com/", title: "Syndur sem Selur",
  }, "Aqua Fitness Breiðholtslaug(innilaug) Leiðbeinandi"),
  ["is-krauma", {
    website: "https://www.krauma.is/",
    url: "https://www.krauma.is/en/Krauma-geothermal-baths",
    title: "Krauma Geothermal Baths - Luxury and Relaxation in Iceland's Natural H", heading: "GEOTHERMAL BATHS",
    proof: { accessible: "The facilities at Krauma are designed and constructed to ensure full accessibility to all guests." },
  }],
  ["is-hraunborgir", {
    website: "https://hraunborgircamping.is/sundlaug/",
    url: "https://hraunborgircamping.is/veitingastadur/",
    title: "Veitingastaður - Hraunborgir", heading: "Veitingastaður",
    priorUnknownSource: { cafe: "https://hraunborgircamping.is/sundlaug/" },
    proof: { cafe: "Huggulegur veitingastaður með áherslu á hinar sívinsælu heimabökuðu pizzur og einfalda smárétti." },
  }],
  ["is-sundlaugin-laugaskardi", {
    url: "https://www.hveragerdi.is/is/mannlif/hvad-er-i-hvergerdi/sundlaugin-laugaskardi",
    title: "Sundlaugin Laugaskarði | Hveragerði",
    priorUnknownSource: { sauna: "https://laugaskard.is/" },
    proof: { sauna: "heitur pottur með vatnsnuddi og náttúrulegt gufubað." },
  }],
  ["is-sundlaugin-a-drangsnesi", {
    website: "https://www.drangsnes.is/sundlaugin-a-drangsnesi",
    url: "https://www.westfjords.is/en/experiences/things-to-do/swimming-pools/drangsnes-swimming-pool",
    title: "Drangsnes Swimming pool | Visit Westfjords", heading: "Drangsnes Swimming pool",
    priorUnknownSource: { sauna: "https://www.drangsnes.is/sundlaugin-a-drangsnesi" },
    proof: { sauna: "a hot tub where you can switch on massages, one paddling pool and a steam room." },
  }],
  ["is-sundlaug-patreksfjardar", {
    website: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/",
    url: "https://www.westfjords.is/en/experiences/things-to-do/swimming-pools/patreksfjordur-swimming-pool",
    title: "Patreksfjörður Swimming pool | Visit Westfjords", heading: "Patreksfjörður Swimming pool",
    priorUnknownSource: { sauna: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/" },
    proof: { sauna: "The pool is 16,5 x 8 meters, two hot pots and one small pool, sauna." },
  }],
  ["is-sundlaug-saudarkroks", {
    website: "https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    url: "https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/saudarkrokur-swimming-pool",
    title: "Sauðárkrókur Swimming Pool | Visit North Iceland", heading: "Sauðárkrókur Swimming Pool",
    proof: { sauna: "The pool is a 25m outdoor pool with sauna and sunbeds." },
  }],
  ["is-sundlaugin-hellu", {
    website: "https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar",
    url: "https://www.south.is/en/experiences/bathing-wellness/swimming-pools/hella-swimming-pool",
    title: "Hella Swimming pool | Visit South Iceland", heading: "Hella Swimming pool",
    priorUnknownSource: { sauna: "https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-hellu-1" },
    proof: { sauna: "Steambath and tanning area is available." },
  }],
  ["is-vatnaverold-reykjanesbae", {
    website: "https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold",
    url: "https://www.visitreykjanes.is/en/experiences/swimming-and-geothermal-areas/swimming-pools/waterworld",
    title: "Waterworld | Visit Reykjanes", heading: "Waterworld",
    priorUnknownSource: { sauna: "https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold" },
    proof: { sauna: "a 50 m long indoor pool, 4 hot tubs, and a steam bath." },
  }],
  ["is-sundlaug-grindavikur", {
    website: "https://www.grindavik.is/sundlaug",
    url: "https://www.visitreykjanes.is/en/experiences/swimming-and-geothermal-areas/swimming-pools/grindavik-swimming-pool",
    title: "Grindavík Swimming pool | Visit Reykjanes", heading: "Grindavík Swimming pool",
    priorUnknownSource: { sauna: "https://www.grindavik.is/sundlaug" },
    proof: { sauna: "Two hot tubs, one with jet massageCold potSaunaChildren's poolWaterslide" },
  }],
  ["is-stefanslaug", {
    url: "https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar",
    title: "Sundlaugar | Fjarðabyggð",
    proof: { sauna: "Stefánslaug Neskaupstað á Norðfirði Útilaug, pottar, gufubað og frábær sólbaðsaðstaða" },
  }],
  ["is-sundlaug-eskifjardar", {
    url: "https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar",
    title: "Sundlaugar | Fjarðabyggð",
    proof: { sauna: "Sundlaug Eskifjarðar Góð útilaug með heitum pottum og gufubaði." },
  }],
  ["is-sundlaugin-hrafnagili", {
    // The municipal swimming page links directly to the municipality's
    // ticket system. The named sports centre card describes the same pool.
    website: "https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar",
    url: "https://esveitarkort.is/",
    title: "Forsíða - Eyjafjarðarsveit",
    priorUnknownSource: { sauna: "https://www.esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar" },
    proof: { sauna: "Íþróttamiðstöð Eyjafjarðarsveitar Sjá nánari lýsingu Sundlaug var vígð 2007 og er hún 10 x 25 metrar, við hana er stór vaðlaug, heitur pottur, gufa og vatnsrennibraut." },
  }],
  ["is-sundlaugin-laugarvatni", {
    url: "https://www.blaskogabyggd.is/is/thjonusta/ithrottir-og-utivist/ithrottamidstodvar-og-sundlaugar-1",
    title: "Íþróttamiðstöðvar og sundlaugar | Bláskógabyggð", heading: "Íþróttamiðstöðvar og sundlaugar",
    proof: { sauna: "Í íþróttamiðstöðinni á Laugarvatni má finna útisundlaug, heita potta, gufubað" },
  }],
  ["is-sundlaug-egilsstada", {
    url: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod",
    title: "Sundlaug og íþróttahús | Múlaþing", heading: "Íþróttamiðstöðvar og sundlaugar",
    proof: { sauna: "Útisundlaug (25 m) er við Íþróttamiðstöðina á Egilsstöðum, með tveimur heitum pottum, barnalaug, köldu keri, vaðlaug, gufubaði og rennibraut." },
  }],
  ["is-dalslaug", {
    url: "https://reykjavik.is/dalslaug",
    title: "Dalslaug | Reykjavik", heading: "Dalslaug",
    proof: { sauna: "Þar er útilaug, innilaug, heitir pottar, kaldur pottur, eimbað og vatnsrennibrautir" },
  }],
  ["is-sundlaug-hafnar-i-hornafirdi", {
    url: "https://www.hornafjordur.is/thjonusta/ithrottir-og-fristundir/ithrottamannvirki/sundlaug-hafnar",
    title: "Sundlaug Hafnar | Hornafjörður", heading: "Sundlaug Hafnar",
    proof: { sauna: "tvo heita potta (annar þeirra er nuddpottur), gufubað og þrjár mismunandi rennibrautir." },
  }],
  ["is-sundlaugin-a-hvammstanga", {
    url: "https://www.hunathing.is/is/thjonusta/ithrottir-tomstundir/ithrottahus-raektin",
    title: "Íþróttamiðstöð og sundlaug | Húnaþing vestra", heading: "Íþróttamiðstöð",
    proof: { sauna: "Kaldur potturGufubaðÞvottavél og þurrkari til afnota" },
  }],
  ["is-asvallalaug", {
    url: "https://hafnarfjordur.is/sundlaug/asvallalaug/",
    title: "Ásvallalaug | Hafnarfjörður", heading: "Ásvallalaug",
    proof: { sauna: "Innanhúss er einnig vinsæl vatnsrennibraut, þrír heitir pottar og gufubað." },
  }],
  ["is-asgardslaug", {
    url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug",
    title: "Ásgarðslaug - Garðabær", heading: "Ás\u00adgarðs\u00adlaug",
    proof: { sauna: "Gufubað (47°C)." },
  }],
  ["is-sundlaug-thorlakshafnar", {
    url: "https://www.olfus.is/is/mannlif/gestir-og-gangandi/sundlaug-thorlakshafnar",
    title: "Íþróttamannvirki og útivist | Sveitarfélagið Ölfus", heading: "Íþróttamannvirki og útivist",
    priorUnknownSource: { sauna: "https://www.olfus.is/is/thjonustan/tomstundastarf/sundlaug-thorlakshafnar" },
    proof: { sauna: "Við laugina er vatnsgufa, tveir rúmgóðir búningsklefar og tveir útiklefar." },
  }],
  ["is-sundlaugin-thingeyri", {
    url: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar/thingeyrarlaug",
    title: "Sundlaugin á Þingeyri | Ísafjarðarbær", heading: "Sundlaugin á Þingeyri",
    priorUnknownSource: { sauna: "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar" },
    proof: { sauna: "Í sama húsi er íþróttasalur, gufubað og líkamsrækt." },
  }],
  ["is-sundlaug-sandgerdis", {
    url: "https://www.sudurnesjabaer.is/is/thjonusta/fristundir/ithrottamidstodin-sandgerdi",
    title: "Íþróttamiðstöðvar | Suðurnesjabær", heading: "Íþróttamiðstöðvar",
    priorUnknownSource: { sauna: "https://www.ig.is/sandgerdi/sundlaug" },
    proof: { sauna: "Sundlaugin í Sandgerði býður upp á 25 m keppnislaug, vaðlaug og tvær vatnsrennibrautir. Þar eru einnig tveir heitir pottar, gufubað og kaldur pottur." },
  }],
  ["is-sundlaugin-gardi", {
    website: "https://laug.is/laug/sundlaugin-gardi",
    url: "https://www.sudurnesjabaer.is/is/thjonusta/fristundir/ithrottamidstodin-sandgerdi",
    title: "Íþróttamiðstöðvar | Suðurnesjabær", heading: "Íþróttamiðstöðvar",
    priorUnknownSource: { sauna: "https://www.ig.is/sundlaug" },
    proof: { sauna: "Íþróttamiðstöð Garðs býður upp á 25 x 8 metra útisundlaug, tvo heita potta og kaldan pott, vaðlaug, gufubað og rennibraut." },
  }],
  ["is-sundlaugin-borg", {
    url: "https://www.gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug",
    title: "Íþróttamiðstöð og sundlaug | Grímsnes- og Grafningshreppur", heading: "Íþróttamiðstöð og sundlaug",
    priorUnknownSource: { sauna: "https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug" },
    proof: { sauna: "Í Íþróttamiðstöðinni Borg má finna sundlaug, heita potta, gufubað, líkamsræktaraðstöðu og íþróttasal" },
  }],
  ["is-highland-baths", {
    website: "https://highlandbase.is/highland-baths",
    url: "https://highlandbase.is/restaurant",
    title: "Restaurant in Kerlingarfjöll | Highland Base Iceland", heading: "Highland Base Restaurant",
    priorUnknownSource: { cafe: "https://highlandbase.is/highland-baths" },
    proof: { cafe: "From coffee and waffles to bistro comfort food and buffet dining, we have something for every appetite." },
  }],
  ["is-myvatn-nature-baths", {
    url: "https://www.earthlagoon.is/is",
    title: "Earth Lagoon Myvatn | Geothermal Baths Iceland",
    proof: { sauna: "Slakaðu á í náttúrulegu gufubaði, umvafinn hrauni og grjóti" },
  }],
  ["is-jadarsbakkalaug", {
    website: "https://www.akranes.is/thjonusta/fristund/sundlaugar",
    url: "https://www.west.is/is/thjonustur/sundlaugin-akranesi",
    title: "Jaðarsbakkalaug | Upplifðu Vesturland", heading: "Jaðarsbakkalaug",
    priorUnknownSource: { sauna: "https://akranes.is/thjonusta/fristund/sundlaugar" },
    proof: { sauna: "Jaðarsbakkalaug er 25 m útisundlaug með 5 heitum pottum, gufu og vatnsrennibraut." },
  }],
  ["is-geosea", {
    url: "https://www.geosea.is/",
    title: "Geosea Geothermal Sea Baths",
    proof: { sauna: "gufuböðin bjóða upp á enn frekari slökun." },
  }],
  ["is-nautholsvik", {
    website: "https://reykjavik.is/ylstrondin",
    url: "https://visitreykjavik.is/service/nautholsvik-geothermal-beach",
    title: "Nauthólsvík Geothermal Beach | Visit Reykjavík", heading: "Nauthólsvík Geothermal Beach",
    priorUnknownSource: { sauna: "https://reykjavik.is/ylstrondin" },
    proof: { sauna: "The beach is equipped with changing facilities and showers, steam baths and hot tubs." },
  }],
  ["is-reykjavik-edition-spa", {
    website: "https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/",
    url: "https://www.marriott.com/en-us/hotels/rekeb-the-reykjavik-edition/experiences/",
    title: "Curated Experiences | The Reykjavik EDITION", heading: "Sanctuary for Body and Soul",
    priorUnknownSource: { cafe: "https://www.marriott.com/en-gb/hotels/hotel-information/fitness-spa-services/rekeb-the-reykjavik-edition/" },
    proof: { cafe: "The relaxed lounge and spa bar serve dry snacks, detoxifying elixirs, and curated teas" },
  }],
  ["is-riverside-spa-selfoss", {
    website: "https://www.hotelselfoss.is/is/spa",
    url: "https://www.hotelselfoss.is/food", title: "DINING",
    priorUnknownSource: { cafe: "https://www.hotelselfoss.is/is/spa" },
    proof: { cafe: "Ós Restaurant warmly welcomes all guests, whether staying at the hotel or simply joining us for a memorable dining experience." },
  }],
  ["is-grandi-spa", {
    website: "https://www.centerhotels.com/is/spa",
    url: "https://www.centerhotels.com/en/hotel-grandi-reykjavik",
    title: "Grandi by Center Hotels Reykjavik | Center Hotels Iceland", heading: "Stylish harbor hotel with spa",
    priorUnknownSource: { cafe: "https://www.centerhotels.com/en/hotel-grandi-reykjavik/grandi-spa" },
    proof: { cafe: "With a lively bar, restaurant, spa, and cozy rooms" },
  }],
  ["is-midgardur-spa", {
    website: "https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa",
    url: "https://www.centerhotels.com/en/hotel-midgardur-reykjavik",
    title: "Midgardur by Center Hotels | Spa Hotel in Reykjavik Iceland", heading: "City Center Spa Hotel in Reykjavik",
    priorUnknownSource: { cafe: "https://www.centerhotels.com/en/hotel-midgardur-reykjavik-midgardur-spa" },
    proof: { cafe: "The hotel features Jörgensen Kitchen & Bar, known for its local flavors and live music, as well as a spa" },
  }],
  ["is-djupidalur", {
    website: "https://laug.is/laug/djupidalur",
    url: "https://www.westfjords.is/is/thjonusta/ferdathjonustan-i-djupadal",
    title: "Ferðaþjónustan í Djúpadal | Markaðsstofa Vestfjarða", heading: "Ferðaþjónustan í Djúpadal",
    proof: { hotTub: "Lítil innisundlaug með heitum potti er á staðnum." },
  }],
  ["is-reykjabod", {
    website: "https://reykjabod.is/",
    url: "https://reykjabod.is/faq",
    title: "FAQ | Reykjaböð Hot Springs in Reykjadalur", heading: "Frequently Asked Questions",
    priorUnknownSource: { accessible: "https://reykjabod.is/about" },
    proof: { accessible: "A private changing room with 8 lockers is fully equipped for families or guests with disabilities or special needs." },
  }],
  ["is-sundlaug-akureyrar", {
    ...babySwimmingDirectory,
    website: "https://www.visitakureyri.is/is/moya/extras/allt-sem-thu-oskar-ther/swimming-in-thermal-pools",
    proof: { babysim: "Akureyrarlaug (innilauginni niðri) Social Media Ungbarnasund fyrir börn frá 3-12 mánaða" },
  }],
  ["is-sundlaugin-borgarnesi", {
    ...babySwimmingDirectory,
    website: "https://www.borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar",
    proof: {
      babysim: "Ungbarnasund hjá FabioSundhöll Borgarnes Social Media 6 vikna námskeið",
      classes: "Námskeiðin fara fram í sundlauginni í Borgarnesi.",
    },
  }],
  ["is-sundlaugin-faskrudsfirdi", {
    ...babySwimmingDirectory,
    website: "https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar#accordion-sundlaug-faskrudsfjardar",
    priorUnknownSource: { classes: "https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar" },
    proof: {
      babysim: "Ungbarnasund á sunnudögum í sundlauginni á Fáskrúðsfirði.",
      classes: "Ungbarnasund á sunnudögum í sundlauginni á Fáskrúðsfirði.",
    },
  }],
  ...accessDirectory,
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
  ["is-grettislaug-reykjastrond", {
    url: "https://www.northiceland.is/en/experiences/bathing-wellness/geothermal-baths/reykir-reykjastrond-guesthouse",
    title: "Reykir Reykjastrond Guesthouse | Visit North Iceland", heading: "Reykir Reykjastrond Guesthouse",
    proof: { cafe: "two natural hot pots, small café, guesthouse and camping." },
  }],
  ["is-gvendarlaug", {
    website: "https://laugarholl.is/is/sundlaug", url: "https://laugarholl.is/is/veitingastadur",
    title: "Veitingastaður — Laugarhóll",
    proof: { cafe: "Veitingastaður Við bjóðum upp á bragðgóðan mat úr héraðinu" },
  }],
  ["is-heydalur", {
    website: "https://www.heydalur.is/", url: "https://www.heydalur.is/is/restaurant",
    title: "Heydalur — Veitingar", heading: "Velkomin!",
    proof: { cafe: "Veitingastaður. Veitingar eru bornar fram samkvæmt matseðli" },
  }],
  ["is-hveravellir", {
    website: "https://hveravellir.is/pricelist/", url: "https://hveravellir.is/restaurant-hveravellir/",
    title: "RESTAURANT HVERAVELLIR - Natural Hot Springs & Accomodation on Kjölur route / Road 35 \u200b", heading: "RESTAURANT HVERAVELLIR",
    proof: { cafe: "the Hveravellir Restaurant & Café offers a warm and welcoming dining experience" },
  }],
  ["is-laugarfell", {
    website: "https://laugarfell.is/hot-springs/", url: "https://laugarfell.is/food/",
    title: "FOOD | Laugarfell", heading: "FOOD",
    proof: { cafe: "Café Relax in our café with a selection of coffee, tea, hot chocolate, homemade cakes" },
  }],
  ["is-sundlaug-talknafjardar", {
    website: "https://laug.is/laug/sundlaug-talknafjardar",
    url: "https://www.westfjords.is/en/service/talknafjordur-swimming-pool",
    title: "Tálknafjörður Swimming pool | Visit Westfjords", heading: "Tálknafjörður Swimming pool",
    priorUnknownSource: { sauna: talknafjordurMunicipality },
    proof: {
      accessible: "There is also a lift for disabled people to assist in entering and exiting the pool.",
      sauna: "25 meter outdoor pool, two hot tubs, sauna, cold tub, baby pool and waterslide.",
    },
  }],
  ["is-sundlaugin-hlodum", {
    website: hladirMunicipality,
    url: "https://hladirsund.is/",
    title: "Sundlaugin að Hlöðum | Hlaðir sundlaug",
    priorUnknownSource: { sauna: hladirMunicipality, hotTub: hladirMunicipality },
    proof: {
      accessible: "Aðgengi fyrir hjólastóla er í útiklefa.",
      sauna: "Hefðbundin sauna með rafmagnsofni, 75–90 gráður.",
      hotTub: "Þrír heitir pottar. Tveir hitaveitupottar",
    },
  }],
  ["is-hreppslaug", {
    url: "https://www.west.is/en/service/hreppslaug-swimming-pool",
    title: "Hreppslaug geothermal pool | Visit West Iceland", heading: "Hreppslaug geothermal pool",
    proof: { sauna: "Facilities include two hot tubs, a sauna, an outdoor shower, and a cold plunge." },
  }],
  ["is-nautholsvik", {
    website: "https://reykjavik.is/ylstrondin",
    url: "https://reykjavik.is/en/geothermal-beach/accessibility",
    title: "Geothermal beach - Accessibility | Reykjavik", heading: "Geothermal Beach",
    priorUnknownSource: { accessible: "https://reykjavik.is/ylstrondin" },
    proof: { accessible: "Both changing rooms feature accessible restrooms and showers." },
  }],
  ["is-sundlaug-vestmannaeyja", {
    website: "https://laug.is/laug/sundlaug-vestmannaeyja",
    url: "https://www.south.is/en/experiences/bathing-wellness/swimming-pools/vestmannaeyjar-swimmingpool",
    title: "Vestmannaeyjar Swimmingpool | Visit South Iceland", heading: "Vestmannaeyjar Swimmingpool",
    priorUnknownSource: {
      hotTub: "https://vestmannaeyjar.is/menning-mannlif/ithrottir/sundlaug",
      sauna: "https://vestmannaeyjar.is/menning-mannlif/ithrottir/sundlaug",
    },
    proof: {
      hotTub: "There are three tiled hot tubs with temperature ranging from 37°C to 42°C",
      sauna: "The outside area is family friendly with tubs, sauna and water slides.",
    },
  }],
  ["is-sundlaugin-djupavogi", {
    website: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod",
    url: "https://www.east.is/en/experiences/bathing-wellness/swimming-pools/djupivogur-swimming-pool",
    title: "Djúpivogur Swimming pool | Visit Austurland", heading: "Djúpivogur Swimming pool",
    priorUnknownSource: { sauna: "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod" },
    proof: { sauna: "Gym, sauna and a newly built indoor swimming pool with hot tubs" },
  }],
  ["is-sundlaugin-kleppjarnsreykjum", {
    website: "https://laug.is/laug/sundlaugin-kleppjarnsreykjum",
    url: "https://www.west.is/en/experiences/activities/swimming-pools/kleppjarnsreykir-swimming-pool",
    title: "Kleppjárnsreykir Swimming pool | Visit West Iceland", heading: "Kleppjárnsreykir Swimming pool",
    proof: { gym: "An outside pool, hot tub and a gym." },
  }],
  ["is-sundlaugin-varmahlid", {
    website: "https://www.skagafjordur.is/is/thjonusta/ithrottir-og-utivera/sundlaugar",
    url: "https://www.northiceland.is/en/experiences/bathing-wellness/swimming-pools/varmahlid",
    title: "Varmahlíð | Visit North Iceland", heading: "Varmahlíð",
    proof: { sauna: "hot tub with massage jets and a sauna." },
  }],
];
