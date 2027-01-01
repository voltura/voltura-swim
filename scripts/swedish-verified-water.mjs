import {collectKnownPoolGeometry} from "./swedish-known-pool-geometry.mjs";
import {collectMaryhillInventory} from "./swedish-maryhill-inventory.mjs";
import { createHash } from "node:crypto";

// Some registered pools carry a one-time reading. Recheck the named pool on
// the operator's page before giving its water temperature a new timestamp.
const vattenhuset = [
  ["alvsjo", "Älvsjö", "alvsjo", 10,
    /^Bassängerna Båda bassängerna är 10×10 meter med ett djup på 120-130 cm, det finns en avsats där även de allra minsta kan stå\. Vattentemperaturen är (\d{2}) grader\.$/u],
  ["hammarby-sjostad", "Hammarby Sjöstad", "hammarby-sjostad", 15,
    /^Bassängen Bassängen är 15×4 meter med ett djup på 130 cm\. Vattentemperaturen håller alltid varma (\d{2}) grader\.$/u],
  ["ostermalm", "Östermalm", "ostermalm", 10,
    /^Bassängen är 10 x 5 m, med sluttande botten 1\.40-1,80 djup\. Temperaturen är (\d{2}) grader\.$/u],
  ["saltskog", "Saltskog/Södertälje", "saltskogsodertalje", 10,
    /^Bassängen Bassängen är 10 x 10 m med sluttande botten [0-9,–-]* cm djup, vattentemperaturen håller alltid minst (\d{2}) grader med utmärkt vattenkvalité\.$/u],
  ["sickla", "Sickla-Curanten", "sickla-curanten", 10,
    /^Bassängen 10 x 5 meter och ca110-140cm djup, vattentemperaturen är (\d{2}) grader\.$/u],
  ["tyreso", "Tyresö", "tyreso", 12.5,
    /^Här har vi en stor fin terapibassäng som är 12,5 x 6,5 meter och 0,80-1,50 djup\. Vattentemperaturen ligger på (\d{2}) grader\.$/u],
  ["vasastan", "Vasastan", "vasastan", 15,
    /^Bassängen Bassängen är 15×5 meter med ett djup på 140 cm\. Vattentemperaturen håller alltid varma (\d{2}) grader\.$/u],
].map(([id, title, slug, length, reading]) => ["vattenhuset-" + id, {
  url: "https://vattenhuset.com/vara-anlaggningar/" + slug,
  title, region: "#content[role=main]",
  readings: (id === "alvsjo" ? ["Varmvattenbassäng 1", "Varmvattenbassäng 2"] : ["Varmvattenbassäng"])
    .map(name => ({ name, length, reading, minimum: id === "saltskog" })),
}]);

const sourceEntries = [
  ["himnabadet", {
    website: "https://himnabadet.se/",
    url: "https://himnabadet.se/om-himnabadet/",
    title: "Om Himnabadet", pageTitle: "Om Himnabadet – Himnabadet", region: "#page-body main", rowSelector: "p",
    nominalGuidance: "Badets mål är cirka 24–25 °C i bassängerna under badsäsongen; faktisk temperatur kan variera.",
    // The operating association identifies all three basins and calls
    // 24–25°C an ambition, not a measured temperature or guarantee.
    proof: [/^Himnabadet består av 3 bassänger, en 50-meters bassäng för badande som kan simma 25 meter, en mellanbassäng för icke simkunniga barn och en plaskdamm för de minsta[.]$/u],
    readings: [
      { name: "50-metersbassäng", length: 50 }, { name: "Barnbassäng" }, { name: "Plaskpool" },
    ].map(pool => ({
      ...pool, approximateRange: true,
      reading: /^Vår ambition är att hålla ca (\d{2})-(\d{2}) grader i poolerna!$/u,
    })),
  }],

  ...[
    ["dalbybadet", "Dalbybadet", 50], ["genarpsbadet", "Genarpsbadet", 25],
    ["kallbybadet", "Källbybadet", 50], ["sandbybadet", "Sandbybadet", 25],
    ["veberodsbadet", "Veberödsbadet", 25],
  ].map(([id, name, length]) => [id, {
    website: "https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad",
    url: "https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad",
    title: "Här hittar du äventyr- och friluftsbad, simhallar och naturbadplatser",
    pageTitle: "Bad", region: "#svid94_5d8a5cd41793ff87c4e18d1a", identitySelector: "h1",
    rowSelector: "h3,p",
    // The operator identifies all five municipal outdoor installations
    // and gives a common approximate weather-dependent temperature. Use
    // it for the named site's main swimming pool only; the source does
    // not distinguish independently heated child or teaching basins.
    proof: [new RegExp("^" + name + "$", "u"), /^Våra friluftsbad$/u, /^Vattentemperatur$/u],
    readings: [{
      name: length + "-metersbassäng", length, approximate: true,
      reading: /^Temperaturen på friluftsbaden är generellt (\d{2}) grader men det är väderberoende[.]$/u,
    }],
  }]),
  ["tobisviksbadet", {
    website: "https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad#svid12_46efd5d5196c8e877443a167",
    url: "https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad#svid12_46efd5d5196c8e877443a167",
    canonical: "https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad",
    title: "Tobisviksbadet", pageTitle: "Friluftsbad - Simrishamns kommun",
    region: "#svid12_46efd5d5196c8e877443a167", identitySelector: "h2", rowSelector: "li",
    proof: [
      /^En 50-meter lång tävlingsbassäng utrustad med /u,
      /^En undervisningsbassäng för barn där /u,
      /^En lekfull plaskbassäng för de allra minsta /u,
    ],
    // The operator publishes a common summer heating target, not a sensor
    // reading: weather can change the temperature in any of these pools.
    readings: [
      {name: "50-metersbassäng", length: 50},
      {name: "Undervisningsbassäng"},
      {name: "Plaskbassäng"},
    ].map(pool => ({
      ...pool, approximate: true,
      reading: /^Poolerna värms upp till (\d{2}) grader, men påverkas av lufttemperatur över dygnet, väder och vind[.] När det är varmt och sol värms de upp ytterligare[.]$/u,
    })),
  }],
  ["vana-spa-eskilstuna", {
    website: "https://www.elite.se/vana-spa/eskilstuna/vana-spa-eskilstuna/",
    url: "https://ladingen.se/projekt/vana-spa",
    title: "Vana Spa", pageTitle: "Hyresgästanpassning för Vana Spa Eskilstuna",
    region: ".pb-0:has(h1)", rowSelector: "p.lead",
    // The property developer documents the completed on-site installation.
    // The water is 38°C; the adjacent 30°C refers to the room, not a pool.
    readings: [{
      name: "Uppvärmd inomhuspool", approximate: true,
      reading: /När Elite Stadshotellet Eskilstuna väckte idén.*Här finns isbad, kallbad, ångbad, finsk bastu och en (\d{2})-gradig varmkälla på \d+ x \d+ meter med stämningsskapande belysning[.]/u,
    }],
    measurements: {
      name: "Uppvärmd inomhuspool",
      reading: /När Elite Stadshotellet Eskilstuna väckte idén.*Här finns isbad, kallbad, ångbad, finsk bastu och en \d{2}-gradig varmkälla på (?<width>\d{1,2}) x (?<length>\d{1,2}) meter med stämningsskapande belysning[.]/u,
    },
  }],
  ["varbergs-stadshotell-asia-spa", {
    website: "https://varbergsstadshotell.com/erbjudanden/dagspa/",
    url: "https://enviroprocess.com/reference/asia-spa",
    title: "Asia Spa & Varbergs Stadshotell", pageTitle: "Asia Spa & Varbergs Stadshotell - EnviroProcess",
    region: ".elementor-location-single.reference", rowSelector: "p.wp-block-paragraph",
    // The builder explicitly differentiates the steel infinity pool and
    // the separate cold pool on the roof terrace.
    readings: [],
    measurements: {
      name: "Uppvärmd takpool",
      reading: /Leverans och installation av två stålbassänger på takterrassen: en kallpool och en stålpool som är (?<width>\d{1,2})×(?<length>\d{1,2}) meter pool med infinityränna, nattsänkningsfunktion och automatiskt bassängtäcke[.]$/u,
    },
  }],
  ["skara-sommarland-vattenpark", {
    url: "https://www.sommarland.se/tips-information/sakerhet",
    title: "Trygghet & Säkerhet", identitySelector: "h2", rowSelector: "p",
    // The operator's waterpark safety guide sets one nominal heating target
    // for the pools and explicitly says actual water temperature varies.
    readings: ["Vågpoolen", "Övre Sagopool", "Mellan Sagopool"].map(name => ({
      name, approximate: true,
      reading: /^· Poolerna är uppvärmda till (\d{2}) grader, temperaturen kan variera beroende på väder[.] · Vi förbehåller oss rätten att stänga av delar eller hela vattenparken/u,
    })),
  }],
  ["kvidinge-friluftsbad", {
    url: "https://astorp.se/uppleva-och-gora/turism/hemester.html",
    title: "Hemester", pageTitle: "Hemester - Åstorp", rowSelector: "p.font-normal",
    // The municipal tourism guide groups the three pools and publishes
    // their 25–26°C operating range; do not reduce it to one fixed reading.
    readings: [
      { name: "25-metersbassängen", length: 25 },
      { name: "Barn- och undervisningsbassängen" }, { name: "Plaskdammen" },
    ].map(pool => ({
      ...pool, approximateRange: true,
      reading: /^På Kvidinge Friluftsbad finns en 25-metersbassäng, en barn- och undervisningsbassäng och en plaskdamm för de minsta barnen[.]Temperaturen i badet är mellan (\d{2}) och (\d{2}) grader[.]$/u,
    })),
  }],
  ["kustparksbadet", {
    url: "https://www.gotlandsidrottscenter.se/tr%C3%A4na/simhallen-21361321",
    title: "Vår simhall", pageTitle: "Simhallen | Gotlands IdrottsCenter",
    canonicalOptional: true, region: "body", identitySelector: "h2",
    rowSelector: ".text_content p",
    // The operator identifies the adult pool as 18 × 9 m and separately
    // describes the child pool. Keep both seasonal values, not the child pool.
    readings: [{ name: "Motionsbassäng", length: 18, winterFirst: true,
      reading: /^Välkommen till Kustparksbadet[.].*Fakta Bassängmått: 18x9 m Maxdjup: 2 m Temperatur: (\d{2}) \(sommartid (\d{2})\) Barnbassäng: 7x2 m \(15 cm djup\)/u }],
  }],
  ["sankt-jorgen-park-spa", {
    url: "https://www.sanktjorgenpark.se/en/spa",
    title: "Our Spa", pageTitle: "Spa in Gothenburg – Sankt Jörgen Park", rowSelector: "p",
    readings: [{ name: "Isvak i ritualspaet",
      reading: /^- 60° Aroma sauna, dry sauna - 70° Aufguss sauna \(the sauna ritual is performed twice a day\) - Kneipp bath - (\d{2})° ice plunge pool - Waterfall shower - Relaxing fire room - Foot bath - Marble spring for classical ablution - 40° Caldarium - Steam bath with eucalyptus The age limit for the ritual spa is 18[.] In the company of a guardian, the age limit is 13[.]$/u }],
  }],
  ["helsingborg-simhallsbadet", {
    url: "https://trampoolin.com/simskola-helsingborg-actic/",
    title: "Simskola i Helsingborg, Simhallsbadet", rowSelector: "p",
    proof: [/^Vi har simlektionerna i Undervisningsbassängen på Simhallsbadet[.] Det är den mindre och grundare poolen[.] Vi har även vissa lektioner i stora bassängen[.]$/u],
    readings: [{ name: "Undervisningsbassäng", reviewedLength: 14,
      reading: /^Vattnet är (\d{2})-(\d{2}) grader, något varmare än en ”vanlig” pool[.] Bassängen är 14 x 5,5 m och 0,7-0,8 djup[.]$/u }],
  }],
  ["badcenter-norrkoping", {
    url: "https://badcenter.se/bassanger", title: "Varmvattenbassäng i Norrköping", rowSelector: "p",
    proof: [/^Lindövägen 17, 602 28 Norrköping$/u],
    readings: [{ name: "Varmvattenbassäng", approximate: true,
      reading: /^Vattengympa och babysim i vår inomhusbassäng med cirka (\d{2}) °C varmt vatten[.] Temperaturen kan variera[.]$/u }],
  }],
  ["badkompaniet-arsta", {
    url: "https://www.badkompaniet.com/babysim", title: "Babysim i Årsta, Stockholm", rowSelector: "div.keyfacts__item",
    readings: [{ name: "Varmbassäng", minimum: true, reading: /^Vattnet håller minst (\d{2}) grader$/u }],
  }],
  ["monas-gashaga-lidingo", {
    url: "https://monasimskola.com/platser/simskola-lidingo/mona-simskola-gashaga-lidingo/",
    region: "body", title: "Gåshaga – Lidingö", rowSelector: ".entry-content p",
    proof: [/^Värdshusvägen 7\s*\(byggnaden Rahmqvist AB\)\s*181 63 Lidingö$/u],
    readings: [{ name: "Varmbassäng", length: 12,
      reading: /^Varm bassäng på Lidingö[.] 12 gånger 6 meter och (\d{2}) grader i vattnet[.] I anläggningen finns det också bastu[.]$/u }],
  }],
  ["trampoolin-rosenlundsbadet", {
    url: "https://trampoolin.com/sodermalm-rosenlunds-sjukhus/",
    title: "Babysim, Simskola & Vuxensim på Södermalm, Rosenlunds sjukhus", identitySelector: "h1", rowSelector: "p",
    readings: [{ name: "Varmvattenbassäng",
      reading: /^Vattentemperaturen i bassängen är härliga (\d{2}) grader[.] Det varma vattnet har tyngdavlastande,/u }],
  }],
  ["edsbyns-simhall", {
    url: "https://www.ovanaker.se/kulturochfritid/simhallar/edsbynssimhall.335.html",
    region: "body", title: "Edsbyns simhall", rowSelector: "p.ingress",
    // The lower endpoint is the ordinary reading; 33 °C is a separately
    // advertised warm session. Keep the existing visit note accurate.
    readings: [{ name: "Lilla bassängen", approximateRange: true,
      reading: /^(?=.*Övrig tid är temperaturen ca (29)-30 grader[.])Simhallen i Edsbyn är centralt placerad med två bassänger samt bastu[.] Den stora simbassängen är 25 meter lång och dessutom finns en mindre barnbassäng[.] Barnbassängen är uppvärmd till ca (33) grader onsdagar kl 14-17 och lördagar kl 10-15[.] Övrig tid är temperaturen ca 29-30 grader[.] Välkommen till oss[!]$/u }],
  }],
  ["nolhaga-parkbad", {
    url: "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/motionssim/",
    title: "Motionssim", rowSelector: "p",
    readings: [
      { name: "Mjörn", length: 25, approximate: true,
        reading: /^Bassängen, som är en tävlings-, tränings- och motionsbassäng, har sex banor[.] Den är 25 m lång och 12,5 m bred[.].+ Temperaturen i vattnet ligger på ca (\d{2}) grader[.]/u },
      { name: "Färgen", length: 25, approximate: true,
        reading: /^Bassängen har fyra banor och är 25 m lång och 8 m bred[.].+ Temperaturen ligger på ca (\d{2}) grader[.]/u },
      { name: "Badgallerians varmbassäng", url: "https://www.alingsas.se/uppleva-och-gora/nolhaga-parkbad/upplevelsebad/",
        title: "Upplevelsebad",
        reading: /^När du går ut från omklädningsrummet kommer du först ut i Badgallerian[.] Här hittar du en grund varmbassäng som håller (\d{2}) grader,/u },
    ],
  }],
  ["kungsors-badhus", {
    url: "https://kungsor.se/uppleva-och-gora/simma-och-bada/badhuset/om-badhuset.html",
    region: "body", title: "Om badhuset", pageTitle: "Om badhuset - Kungsörs kommun", rowSelector: "p",
    readings: [{ name: "Bassäng", length: 16,
      reading: /^Bassängen i badhuset är 6x16 m, vattendjupet 1,50 m till 3 m och vattnet håller en temperatur på (\d{2})-(\d{2}) grader året om[.]/u }],
  }],
  ["medley-balsta-simhall", {
    url: "https://www.habo.se/uppleva-och-gora/balsta-simhall/trana/vattengympa.html",
    title: "Vattengympa", identitySelector: "h1", pageTitle: "Vattengympa - Håbo", rowSelector: "p",
    readings: [{ name: "Rehabbassängen", approximate: true,
      reading: /^Passen hålls i rehabbassängen, där vattentemperaturen är cirka (\d{2}) grader[.]$/u }],
  }],
  ["holjebadet", {
    url: "https://olofstrom.se/uppleva-och-gora/idrott-motion-och-friluftsliv/holjebadet/simundervisning",
    title: "Simundervisning", pageTitle: "Simundervisning - Olofström", rowSelector: "p",
    readings: [{ name: "Varmvattenbassäng",
      reading: /^Babysim är startskottet för ett underbart äventyr i vattnet med ditt barn[.] Vattnet i vår varmvattenbassäng håller (\d{2}) grader och omfamnar,/u }],
  }],
  ["saffle-simhall", {
    url: "https://saffle.se/uppleva-och-gora/idrott-friluftsliv-och-lek/saffle-simhall/bassanger.html",
    region: "body", title: "Våra bassänger", pageTitle: "Bassänger - Säffle kommun", rowSelector: ".pagecontent p",
    readings: [
      { name: "Delbar 50-metersbassäng", length: 50,
        reading: /^I 50-metersbassängen kan du motionsträna och simma många längder[.].+ Bassängen går från 1,2-3,8 meters djup och är uppvärmd till (\d{2}) grader[.]$/u },
      { name: "Multibassängen", length: 12.5,
        reading: /^Multibassängen bjuder in till lek och rörelse och standarddjupet är 100 centimeter[.] Bassängens golv går att sänka ner till 1[.]8 meters djup och är uppvärmd till mellan (\d{2})-(\d{2}) grader[.]/u },
    ],
  }],
  ["oasen-sim-och-ishall", {
    url: "https://aquabarn.se/project/oasen-kungalv/",
    region: "body", title: "Oasen Kungälv – Lagunen, varmbassäng",
    pageTitle: "Babysim & simskola Oasen Kungälv | Aqua Barn", rowSelector: "li",
    proof: [/^Bassängdjup 80–140 cm$/u],
    readings: [{ name: "Lagunen",
      reading: /^(\d{2}) grader i vattnet$/u }],
  }],
  ...vattenhuset,
  ["akerbobadet", {
    url: "https://www.borgholm.se/akerbobadet/",
    region: ".page-content:has(h1)", title: "Åkerbobadet", pageTitle: "Åkerbobadet - Borgholms kommun",
    rowSelector: "p",
    readings: [{ name: "Inomhusbassängen", length: 12.5,
      reading: /^Inomhusbassängen är 12,5 meter och vattnet är (\d{2}) grader varmt[.] Den är öppen under skolåret/u }],
  }],
  ["radahallen", {
    url: "https://mellerud.se/uppleva-och-gora/bad-och-simhall/",
    canonicalOptional: true, region: "body", title: "Bad och simhall", pageTitle: "Bad och simhall - Melleruds kommun",
    rowSelector: "div:has(>h2:contains('Simhall')):has(>p:contains('Rådahallen i Mellerud är en sport och simhall')) > ul > li",
    readings: [{ name: "Varmvattenbassäng",
      reading: /^Varmvattenbassäng\/rehabbassäng \(uppvärmd till (\d{2}) grader året runt\)$/u }],
  }],
  ["osby-simhall", {
    url: "https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-osby-simhall.html",
    title: "Osby simhall", identitySelector: "h1",
    readings: [{ name: "25-metersbassängen", length: 25, approximate: true,
      reading: /^Simhallen har en 25 meters bassäng med 6 banor och en svikt på 1 meter\. Vattentemperaturen håller ca (\d{2}) grader\.$/u }],
  }],
  ["varby-simhall", {
    url: "https://www.sodertornsim.se/sida/?ID=91165",
    title: "Södertörns Simsällskap", region: "body", heading: "VÅRBY SIMHALL",
    readings: [
      { name: "Stora bassängen", length: 25, approximate: true,
        reading: /^Stora bassängen: Storlek: 25,00 m \* 9,30 m Djup: min 115 cm - max 155 cm Temperatur: ca (\d{2}(?:,\d)?) grader$/u },
      { name: "Undervisningsbassäng", length: 9.3, approximate: true,
        reading: /^Undervisningsbassäng \(tillgänglig för allmänheten när inga simskolor pågår\): Storlek: 9,30 m \* 5,00 m Djup: min 80 cm - max 100 cm Temperatur: ca (\d{2}(?:,\d)?) grader$/u },
    ],
  }],
  ["bjorndammens-simhall", {
    url: "https://www.partille.se/bad",
    title: "Simhall", pageTitle: "Simhall", heading: "Fakta om bassängen", region: "body", canonicalOptional: true,
    proof: [/^Bassängen är 16,67 meter lång, 7 meter bred och som djupast 1,40 meter\.$/u],
    readings: [{ name: "Simbassäng", length: 16.67, approximate: true,
      reading: /^Vattentemperaturen ligger runt (\d{2}) grader och bastu finns att tillgå\.$/u }],
  }],
  ["breviksbadet", {
    url: "https://breviksbadet.se/",
    title: "Välkommen till Breviksbadet!", region: "body",
    readings: [{ name: "25-metersbassängen", length: 25 }, { name: "Barnbassängen" }].map(pool => ({
      ...pool, approximate: true,
      reading: /^Vi har 2 pooler, varav en barnbassäng, som båda är uppvärmda till cirka (\d{2}) grader\. Temperaturen varierar med uteklimatet\.$/u,
    })),
  }],
  ["ekero-badhus", {
    url: "https://www.ekero.se/uppleva-gora/badhuset/allmant-om-ekero-badhus",
    title: "Allmänt om Ekerö badhus",
    readings: [
      { name: "25-metersbassängen", length: 25, approximate: true,
        reading: /^I vår 25-metersbassäng kan du motionssimma\. Temperaturen i bassängen är cirka (\d{2}) grader\.$/u },
      { name: "Multibassängen", reading: /^Här är vattnet varmare \((\d{2}) grader\) och bassängen har en höj- och sänkbar botten\b/u },
      { name: "Undervisningsbassängen", approximate: true, reading: /^Här är det cirka (\d{2}) grader och 90 centimeter djup\./u },
      { name: "Rekreationsbassängen", reading: /^Vårt härliga bubbelbad\. Här är det (\d{2}) grader varmt\./u },
      { name: "Barnbassängen", reading: /^För våra allra minsta har vi ett område med ett litet lekland\b.+ Här håller vattnet (\d{2}) grader\.$/u },
    ].map(pool => ({ ...pool, heading: pool.name })),
  }],
  ["furuboda-simhall", {
    url: "https://furuboda.se/mat-och-moten/uthyrning-och-aktiviteter/simhall/",
    title: "Simhall",
    readings: [
      { name: "Stora bassängen", length: 12.5, approximate: true, reading: /^Vattentemperaturen är cirka (\d{2}) °C i den stora bassängen och \d{2} °C i den lilla bassängen\.$/u },
      { name: "Lilla bassängen", length: 4, approximate: true, reading: /^Vattentemperaturen är cirka \d{2} °C i den stora bassängen och (\d{2}) °C i den lilla bassängen\.$/u },
    ],
  }],
  ["heby-arena", {
    url: "https://www.heby.se/kultur-och-fritid/idrott-motion-och-lek/heby-arena",
    title: "Heby Arena", heading: "Simhall",
    readings: [
      { name: "Simbassäng", length: 25, approximate: true,
        reading: /^I vår simhall finns en bassäng på 25 meter som har en temperatur på cirka (\d{2}) grader\./u },
      ...["Undervisningsbassäng", "Plaskbassäng"].map(name => ({ name, approximate: true,
        reading: /Vi har också en undervisningsbassäng och en plaskbassäng för våra yngsta badgäster\. De små bassängerna värmer vi till cirka (\d{2}) grader\.$/u })),
    ],
  }],
  ["halsohuset-knivsta", {
    url: "https://halsohuset.knivsta.se/halsohuset/startsida-halsohuset/simhall",
    title: "Simhall", heading: "Temperaturen",
    readings: [{ name: "25-metersbassängen", length: 25, approximate: true,
      reading: /^Temperaturen i bassängen ligger runt (\d{2}) grader\. Djupet på den grunda delen mäter 83 cm/u }],
  }],
  ["hoors-bad-och-sportcentrum", {
    url: "https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/",
    title: "Simhall, badhus",
    readings: [
      { name: "25-metersbassängen", length: 25, heading: "25-metersbassängen", approximate: true,
        reading: /^Den stora bassängen är 25 meter lång och rymmer fem banor\..+ Temperaturen är cirka (\d{2}) grader\.$/u },
      { name: "Undervisningsbassängen", heading: "Undervisningsbassäng", approximate: true,
        reading: /^Djupet kan variera från 0-180 centimeter och bassängens temperatur är cirka (\d{2}) grader\./u },
    ],
  }],
  ["rockhammarsbadet", {
    url: "https://www.rockhammar.nu/index.php?Itemid=102&id=22&option=com_content&view=category",
    title: "Friluftsbadet", pageTitle: "Friluftsbadet", heading: "Badet - Allmän info", canonicalOptional: true,
    readings: [{ name: "Stora bassängen", length: 16 }, { name: "Barnbassäng", length: 8 }].map(pool => ({
      ...pool, approximate: true,
      reading: /De två bassängerna på 16 x 8 meter respektive 8 x 4 meter håller en temperatur på ca (\d{2}) grader genom en värmeväxlare via massafabriken Billerud AB Rockhammar\./u,
    })),
  }],
  ["sorsele-simhall", {
    url: "https://www.sorsele.se/kultur-och-fritid/simhall/",
    title: "Simhall", heading: "Bassängen",
    readings: [{ name: "Bassäng", length: 16.6, approximate: true,
      reading: /^Vattentemperaturen är normalt cirka (29) grader\. Vid varmbad på torsdagar höjs temperaturen till cirka 32 grader\.$/u }],
  }],
  ["backefors-varmvattenbassang", {
    url: "https://www.bengtsfors.se/uppleva-och-gora/varmvattenbassang",
    canonical: "https://www.bengtsfors.se/stod-i-livet/varmvattenbassang",
    title: "Varmvattenbassäng", heading: "Om bassängen",
    readings: [{ name: "Varmvattenbassäng", length: 10, approximate: true,
      reading: /^Vattentemperatur: cirka (\d{2}(?:,\d)?) grader$/u }],
  }],
  ["gullmarsborgs-simhall", {
    url: "https://lysekil.se/uppleva-och-gora/gullmarsborgs-sim--och-ishall/simhall",
    title: "Simhall", region: "body", heading: "Bassänger",
    readings: [
      { name: "Stora bassängen", length: 25, reading: /^Stora bassängen Stora bassängen 25x12,5 meter med 6 banor .+ Vattentemperaturen här är (\d{2}(?:,\d)?) grader\.$/u },
      { name: "Undervisningsbassängen", length: 12.5, reading: /^Undervisningsbassängen Undervisningssängen är 12,5x5 meter .+ Vattentemperaturen här är (\d{2}(?:,\d)?) grader\.$/u },
    ],
  }],
  ["tibro-badhus", {
    url: "https://www.tibro.se/Kultur-fritid-och-idrott/friluftsliv-och-motion/anlaggningar/badhuset/",
    title: "Badhuset", pageTitle: "Badhuset - Tibro kommun", canonicalOptional: true,
    readings: [
      { name: "Bassäng", length: 16,
        reading: /^Tibro badhus har en 16 meter lång bassäng\..+ Vattentemperaturen är (\d{2}) grader\.$/u },
    ],
  }],
  ["tibro-varmbadhus", {
    url: "https://www.tibro.se/Kultur-fritid-och-idrott/friluftsliv-och-motion/anlaggningar/varmbadhuset/",
    title: "Varmbadhuset", pageTitle: "Varmbadhuset - Tibro kommun", canonicalOptional: true,
    readings: [
      { name: "Varmbassäng", length: 10,
        reading: /^I varmbadhuset finns en bassäng .+ tio meter lång .+ Vattnet i bassängen är (\d{2}) grader varmt\.$/u },
    ],
  }],
  ["pilangsbadet", {
    url: "https://pilangen.se/bad/",
    title: "Pilängsbadet", heading: "Om Pilängsbadet", region: "body",
    readings: [
      { name: "Stora bassängen", length: 25,
        reading: /^Vi har en 25meters bassäng med 4 banor på (\d{2}) grader med sluttande botten\b/u },
      { name: "Lilla bassängen",
        reading: /^Vi har en 25meters bassäng .+ samt en grundare bassäng med barndel för de minsta på (\d{2})grader\./u },
    ],
  }],
  ["vetlanda-badhus", {
    url: "https://vetlanda.se/kampanjsida/bad--gym/vara-anlaggningar/vetlanda-badhus",
    title: "Vetlanda badhus",
    readings: [
      { name: "Rehabbassängen",
        reading: /^Här finns en bassäng på 16 meter och en rehabbassäng som håller (\d{2}) grader och har höj- och sänkbar botten\./u },
    ],
  }],
  ["actic-friskvagen-varberg", {
    url: "https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/",
    title: "Bada & simma på Actic Friskvågen", pageTitle: "Gym & bad i Varberg – Actic Friskvågen", canonicalOptional: true,
    readings: [
      { name: "Varmvattenbassäng", length: 12.5,
        reading: /^Centralt belagt i Varberg finner ni Actic Friskvågen .+ bad i vår 12,5-metersbassäng, som är temperad till (\d{2}) grader\./u },
    ],
  }],
  ["eddahallen", {
    url: "https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/eddahallen",
    title: "Välkommen till Eddahallen", heading: "Våra bassänger",
    readings: [
      { name: "Varmvattenbassängen (för personer med särskilda behov)",
        reading: /^Varmvattenbassängen, som är handikappanpassad, är en (34) grader varm bassäng för små grupper\./u },
    ],
  }],
  ["aspenbadet", {
    url: "https://www.tierp.se/underwebbar/badhus-och-utebad/aspenbadet.html",
    title: "Aspenbadet", heading: "Simhallen",
    readings: [
      { name: "Barnbassäng", length: 7,
        reading: /^De två mindre poolerna håller en temperatur på (\d{2}) grader\. I småbarnsbassängen finns ett mindre vattenfall/u },
      { name: "Småbarnsbassäng", length: 7,
        reading: /^De två mindre poolerna håller en temperatur på (\d{2}) grader\. I småbarnsbassängen finns ett mindre vattenfall/u },
    ],
  }],
  ["rimbo-badhus", {
    url: "https://www.norrtalje.se/info/kultur-och-fritid/bad/badhus/rimbo-badhus/",
    title: "Välkommen till Rimbo badhus", pageTitle: "Rimbo badhus - Kultur & fritid | Norrtälje kommun", canonicalOptional: true,
    readings: [
      { name: "Stora bassängen", length: 25,
        reading: /^Rimbo badhus är ett bad för alla åldrar\. Här finns en 25-metersbassäng med fyra banor,.+ Vattnet håller (\d{2}) grader\./u },
      { name: "Undervisningsbassäng", approximate: true,
        reading: /^Rimbo badhus är ett bad för alla åldrar\..+ Badhuset har också en undervisningsbassäng med cirka (\d{2}) grader varmt vatten\./u },
    ],
  }],
  ["stromstads-rehabbassang", {
    url: "https://www.stromstad-bad.se/rehabbassang/",
    canonical: "https://stromstad-bad.se/rehabbassang",
    title: "Rehabbassäng", heading: "Välkommen till Rehabbassängen!",
    readings: [
      { name: "Rehabbassäng", length: 15,
        reading: /^Bassängen mäter 15 x 6,20 meter och 1,15 m djup \+ en träningsränna på 1,35 m och har en temperatur på (\d{2}) grader\./u },
    ],
  }],
  ["trampoolin-kungsholmstorg", {
    url: "https://trampoolin.com/kungsholmstorg-kungsholmen/",
    title: "Simskola på Kungsholmen, Kungsholmstorg",
    readings: [
      { name: "Varmvattenbassäng", length: 12,
        reading: /^På Södra Agnegatan 20, Kungsholmstorg ligger vår egna bassäng\. Bassängen är 6×12 meter och håller en skön temperatur på (\d{2})°C\./u },
    ],
  }],
  ["trampoolin-parkmollan", {
    url: "https://trampoolin.com/malmo-friskis-svettis/",
    title: "Babysim, simskola & vuxensim i Malmö", identitySelector: "h2",
    readings: [
      { name: "Varmvattenbassäng", length: 12.5,
        reading: /^Friskis & Svettis Parkmöllan, .+ Bassängen är 12,5 \* 6 meter och håller en temperatur på (\d{2}) grader\./u },
    ],
  }],
  ["mariestads-badhus", {
    url: "https://mariestad.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-mariestads-kommun/badhuset/om-badhuset",
    title: "Om badhuset",
    readings: [
      { name: "Motionsbassäng", length: 25, heading: "Stora bassängen",
        reading: /^Den stora bassängen är 25 meter lång, 90 centimeter till 4 meter djup, 8 meter bred och är (\d{2}) grader varm\./u },
      { name: "Mellanbassäng", heading: "Mellanbassängen",
        reading: /^Mellanbassängen kan regleras från 0–180 centimeter djup och den är (\d{2}) grader varm\./u },
      { name: "Plaskbassäng", heading: "Plaskbassängen",
        reading: /^Plaskbassängen är en liten plaskbassäng för de minsta barnen\. 15–25 centimeter djup och är (\d{2}) grader varm\.$/u },
    ],
  }],
  ["skonviks-varmbad", {
    url: "https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/skonviks-varmbad/",
    title: "Skönviks varmbad",
    readings: [
      { name: "Varmvattenbassäng",
        reading: /^Skönviks varmbad erbjuder möjlighet till bad, skonsam vattenträning, vattengymnastik och rekreation i (\d{2}) grader varmt vatten\.$/u },
    ],
  }],
  ["strandvagens-varmvattenbassang", {
    url: "https://nybro.se/uppleva-gora/idrott-motion/sport-och-fritidsanlaggningar/badanlaggningar/varmvattenbassang/",
    title: "Varmvattenbassäng",
    readings: [
      { name: "Varmvattenbassängen", length: 10,
        reading: /^Hyr varmvattenbassängen på Strandvägen .+ Bassängen håller (\d{2}) grader och passar perfekt för en mindre grupp\b/u },
    ],
  }],
  ["akersberg-andrum-spa", {
    url: "https://akersberg.se/andrum/",
    title: "Tid för stillhet", heading: "För ditt sinne",
    readings: [
      { name: "Varm inomhuspool",
        reading: /^Inomhuspool (\d{2})°$/u },
      { name: "Uppvärmd utomhuspool",
        reading: /^Utomhuspool (\d{2})°$/u },
    ],
  }],
  ["arvika-simhall", {
    url: "https://www.arvika.se/upplevaochgora/idrottmotionochfriluftsliv/simhallbadhus.2692.html",
    title: "Simhall, badhus",
    readings: [
      { name: "Kombibassäng", length: 12.5,
        reading: /^Simhallen har en särskild handikappanpassad avdelning med relaxrum, bastu och en uppvärmd \((34) grader\) kombibassäng på 6 x 12,5 meter med höj- och sänkbar botten\.$/u },
    ],
  }],
  ["naas-fabriker-badhuset", {
    url: "https://www.naasfabriker.se/hotell/badhuset/",
    title: "Badhuset vid sjön Sävelången", region: "body",
    readings: [
      { name: "Uppvärmda bubbelpooler utomhus",
        reading: /^Badhuset på Nääs Fabriker .+ två varma bubbelpooler utomhus som håller (\d{2}) grader året om\b/u },
    ],
  }],
  ["hogberga-gard-havsspa", {
    url: "https://hogberga.se/weekend-stockholm/havsspa/",
    title: "Havs-SPA & livsnjutning 15 minuter från Stockholm.",
    readings: [
      { name: "Varma utomhuskällan",
        reading: /^I Paviljongen finns jacuzzi och bastu .+ Den varma utomhuskällan håller (\d{2}) grader året runt\.$/u },
    ],
  }],
  ["the-lodge-honulele-spa", {
    url: "https://www.thelodge.se/svenska/honulelespa/dagspa-skane/",
    title: "Honulele Day Spa", region: "body",
    readings: [
      { name: "Infinitypool utomhus", length: 12,
        reading: /^Njut av dagspa i Skåne .+ Sjunk ner i vår (\d{2}) grader varma infinitypool med en vidunderlig utsikt\b/u },
    ],
  }],
  ["larkans-familjebad", {
    url: "https://www.sala.se/info/14135",
    title: "Lärkans familjebad", heading: "Undervisningsbassängen", region: "body", pageTitle: "Lärkans familjebad - Kultur och fritidskontoret - Sala kommun", canonicalOptional: true,
    readings: [
      { name: "Undervisningsbassängen", length: 12.5,
        reading: /^I undervisningsbassängen är det (\d{2}) grader\. Bassängen är 12,5 meter lång och 0,6–0,9 meter djup\.$/u },
    ],
  }],
  ["kiviks-hotell-spa", {
    url: "https://kivikshotell.se/dagspa-upplevelser/",
    title: "Dagspa upplevelser", heading: "Morgon-sim", region: "body",
    readings: [
      { name: "Inomhuspool", length: 12,
        reading: /^Poolen är 12 meter lång och 4 meter bred, temperaturen ligger mellan (\d{2})-(\d{2}) grader\.$/u },
    ],
  }],
  ["warmbadhuset-vastervik", {
    url: "https://slottsholmen.com/spa/",
    title: "Spahotell Småland", heading: "Swimmingpool",
    readings: [
      { name: "Simbassäng",
        reading: /^Vår originalpool från början av 1900-talet .+ Poolen håller en behaglig temperatur på (\d{2})–(\d{2}) °C och har ett djup på 1,35 meter\./u },
    ],
  }],
  ["ornahallens-halsocenter", {
    url: "https://www.hylte.se/uppleva-och-gora/ornahallens-halsocenter/utbud/simhall",
    title: "Simhall",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen",
        reading: /^Den stora simbassängen har fyra banor .+ Vattnet håller en temperatur på (\d{2}) grader och bassängen är 25 meter lång\b/u },
      { name: "Lilla bassängen", heading: "Lilla bassängen",
        reading: /^Den lilla simbassängen är för barn och lugnare lek\. Vattnet håller en temperatur mellan (\d{2}) till (\d{2}) grader och maxdjupet är 0,7 meter\.$/u },
    ],
  }],
  ["brunflobadet", {
    url: "https://www.ostersund.se/uppleva-och-gora/idrott-fritid-och-friluftsliv/badhus.html#h-OppettiderBrunflobadet",
    canonical: "https://www.ostersund.se/uppleva-och-gora/idrott-fritid-och-friluftsliv/badhus.html",
    title: "Badhus", heading: "Brunflobadet",
    readings: [
      { name: "Stora bassängen", length: 25, reading: /^Stora bassängen \(6 banor, 25 meter lång,12,5 meter bred, djup mellan 1,20-1,70 meter, (\d{2}) grader varm\)$/u },
      { name: "Lilla bassängen", length: 12, reading: /^Lilla bassängen \(12 meter lång, 8 meter bred, djup mellan 0,6-0,9 meter, (\d{2}) grader varm\)$/u },
    ],
  }],
  ["hallens-badhus", {
    url: "https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/hallens-badhus",
    title: "Hallens badhus",
    readings: [{ name: "Simbassängen", length: 16.3, reading: /^Hallens badhus har en bassäng som är 16,3 x 6 meter\. Vattnet i bassängen är uppvärmt till (\d{2}) grader\./u }],
  }],
  ["morsils-badhus", {
    url: "https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/morsils-badhus",
    title: "Mörsils badhus",
    readings: [{ name: "Simbassängen", length: 12.5, reading: /^Bassängen i Mörsils badhus är 12,5 x 6 meter\. Vattnet i bassängen är uppvärmt till (\d{2}) grader\./u }],
  }],
  ["linneabassangen-uppsala", {
    url: "https://linneassimskola.se/linneabassangen",
    title: "Vår härliga bassäng - Linnéabassängen",
    readings: [{ name: "Bassäng", length: 12, reading: /^Bassängen är 12 x 6 m \(130 cm djup\) och håller (\d{2})-(\d{2}) grader\./u }],
  }],
  ["solbergabadet", {
    url: "https://gotland.se/kultur-och-fritid/idrott-motion-och-friluftsliv/simhallar/solbergabadet",
    title: "Solbergabadet",
    readings: [{ name: "Motionsbassäng med hopptorn", length: 25,
      reading: /^Solbergabadet i Visby har en bassäng som är 25 gånger 10 meter och håller en temperatur på (\d{2}) grader\./u }],
  }],
  ["hemsebadet", {
    url: "https://gotland.se/kultur-och-fritid/idrott-motion-och-friluftsliv/simhallar/hemsebadet",
    title: "Hemsebadet",
    readings: [
      { name: "Motionsbassäng", length: 25, reading: /^På Hemsebadet kan du motionssimma.+ En är 25 meter lång och anpassad för motionssim och lek med (\d{2}) grader i vattnet\./u },
      { name: "Barnbassänger", reading: /Tre mindre bassänger har (\d{2}) grader i vattnet, två är för barn\b/u },
    ],
  }],
  ["allegria-spa-retreat", {
    url: "https://hotelfratelli.se/spa/",
    title: "Allegria Spa & Retreat", identitySelector: "h2",
    readings: [
      { name: "Inomhuspool", heading: "Vilka bastur, bad och upplevelser finns i era spafaciliteter?",
        reading: /^Här finns en varm pool på (\d{2}(?:[.,]\d+)?) grader, kallbad på \d{2}-\d{2} grader, finsk bastu,/u },
    ],
  }],
  ["allehallen", {
    url: "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html",
    title: "Badet", sectionId: "allehallen",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen",
        reading: /^(\d{2}(?:[.,]\d+)?) grader varm\.$/u },
      { name: "Aktivitetsbassängen", heading: "Aktivitetsbassängen",
        reading: /^Bassängen är 1,3 meter djup och håller (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Plaskpool", heading: "Plaskpoolen för barn",
        reading: /^(\d{2}(?:[.,]\d+)?) grader varm\.$/u },
      { name: "Undervisningsbassäng", length: 10, heading: "Undervisningsbassängen, höj- och sänkbar rehabbassäng",
        reading: /^(\d{2}(?:[.,]\d+)?) grader varm\.$/u },
    ],
  }],
  ["almunge-simhall", {
    url: "https://www.uppsala.se/kultur-idrott-fritid/plats/simhallar-och-badhus/almunge-simhall/",
    title: "Almunge simhall", canonicalOptional: true, pageTitle: "Almunge simhall - Uppsala kommun",
    readings: [
      { name: "Bassäng", length: 12,
        reading: /^Bassängen är 12 x 5,5 meter med 70–170 centimeter djup\. Vattentemperaturen är (\d{2}(?:[.,]\d+)?) grader alla dagar utom tisdag–torsdag då den är (\d{2}(?:[.,]\d+)?) grader\./u },
    ],
  }],
  ["alvdalens-simhall", {
    url: "https://www.alvdalen.se/uppleva-och-gora/hallar-lokaler-och-idrottsanlaggningar/alvdalens-simhall.html",
    title: "Älvdalens simhall",
    readings: [
      { name: "Stora bassängen", length: 50,
        reading: /^Vattnet i stora bassängen är \+(\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Undervisningsbassängen",
        reading: /I den mindre undervisningsbassängen och barnbassängen är vattnet \+(\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Barnbassängen",
        reading: /I den mindre undervisningsbassängen och barnbassängen är vattnet \+(\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["arbra-simhall", {
    url: "https://bollnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/arbra-simhall",
    title: "Arbrå simhall",
    readings: [
      { name: "Barnbassängen", length: 7, heading: "Hyr simhallen",
        reading: /^I den nyrenoverade simhallen i Arbrå .*samt en tempererad \((\d{2}(?:[.,]\d+)?) grader\) barnbassäng som är 7 x 4\.6 m stor/u },
    ],
  }],
  ["borgholms-badhus", {
    url: "https://borgholmsbadhus.se/bad-sim/badhuset/",
    title: "Badhuset", identitySelector: "h2", sectionId: "borgholms-badhus",
    readings: [
      { name: "Motionsbassängen", length: 25,
        reading: /^I Borgholms badhus är det alltid (\d{2}(?:[.,]\d+)?) grader i vattnet\. Bassängen är 25 meter lång med svikt och 6 banor,/u },
      { name: "Lek- och plaskhörnan", heading: "Lek- & plaskhörna",
        reading: /^För de mindre barnen finns en lek- och plaskhörna som är (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["bromolla-simhall", {
    url: "https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/",
    title: "Bassäng och bastu", region: "body",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen", approximate: true,
        reading: /^Den stora bassängen är 25 x 12,5 meter\..*Vattnet håller ca (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Barnbassängen", heading: "Barnbassängen", approximate: true,
        reading: /Djupet varierar mellan 20 och 90 cm och det är ca (\d{2}(?:[.,]\d+)?) grader i vattnet\.$/u },
      { name: "Bubbelpoolen", heading: "Bubbelpool", approximate: true,
        reading: /i vår bubbelpool som har plats för 10 personer och skön temperatur på ca (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["copperhill-level-spa", {
    url: "https://www.copperhill.se/spa/",
    title: "Spa with a view", region: "body",
    readings: [
      { name: "Stora inomhuspoolen", heading: "2 inomhuspooler",
        reading: /^Stora poolen: (\d{2}(?:[.,]\d+)?)°C Varm källa:/u },
      { name: "Varm källa inomhus", heading: "2 inomhuspooler",
        reading: /^Stora poolen: \d{2}°C Varm källa: (\d{2}(?:[.,]\d+)?)°C$/u },
      { name: "Varm källa utomhus", heading: "1 utomhuspool",
        reading: /^Varm källa: (\d{2}(?:[.,]\d+)?)°C$/u },
    ],
  }],
  ["djuronaset", {
    url: "https://www.djuronaset.com/spa/",
    title: "Spa i Stockholms skärgård",
    proof: [/^Den nya poolen ligger nedsänkt bland klippor.*Även den håller 37 grader,/u],
    readings: [
      { name: "Infinitypool", heading: "Infinitypooler",
        reading: /^Den första poolen ligger nedanför hotellet .*Sjunk ner i det varma vattnet, som håller (\d{2}(?:[.,]\d+)?) grader,/u },
    ],
  }],
  ["duva-pool-motion", {
    url: "https://monasimskola.com/platser/linkoping-simskola/linkoping-duva-pool/",
    title: "Duva pool", region: "body",
    readings: [
      { name: "Varm inomhusbassäng", heading: "Duva Pool – Linköping",
        reading: /i vår fina pool som är 140 cm djup och håller en behaglig temperatur på mellan (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["ekbacksbadet", {
    url: "https://arboga.se/uppleva-och-gora/simma-och-bada/ekbacksbadet/om-badet.html",
    title: "Om Ekbacksbadet", heading: "Inomhusbadet", region: "body", sectionId: "ekbacksbadet",
    readings: [
      { name: "25-metersbassängen", length: 25,
        reading: /^25-metersbassäng som håller (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Undervisningsbassängen",
        reading: /^Undervisningsbassäng som håller (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Plaskbassängen",
        reading: /^En liten plaskbassäng för de minsta som håller (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["flens-simhall", {
    url: "https://flen.se/uppleva--gora/simhall",
    title: "Simhall", heading: "Våra bassänger",
    readings: [
      { name: "25-metersbassängen", length: 25,
        reading: /^25-metersbassäng med 6 banor .*Badtemperatur (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Undervisningsbassängen",
        reading: /^Undervisningsbassäng Simskola, vattenlek och vattenträning .*Badtemperatur (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["freja-bad-gym", {
    url: "https://www.gnesta.se/kulturfritid/frejabadgym/varabassanger.4.461d20c314f87f52c96894.html",
    title: "Våra bassänger på Freja Bad & Gym",
    readings: [
      { name: "25-metersbassängen", length: 25, heading: "25-metersbassäng", approximate: true,
        reading: /Vattentemperatur: cirka (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Undervisningsbassängen", heading: "Undervisningsbassäng",
        reading: /Plattform för bassängrullstol finns\. Vattentemperatur: (\d{2}(?:[.,]\d+)?) grader$/u },
      { name: "Barnbadet", heading: "Barnbad",
        reading: /Maxdjup: 32 cm Vattentemperatur: (\d{2}(?:[.,]\d+)?) grader$/u },
    ],
  }],
  ["grums-bad-och-sport", {
    url: "https://www.grums.se/upplevagora/badochsporthall/oppettiderbad.5807.html",
    title: "Öppettider bad", heading: "Simbassänger",
    readings: [
      { name: "Stora simbassängen", length: 25,
        reading: /^Stora simbassängen 25x8,5 m, (\d{2}(?:[.,]\d+)?)°C-(\d{2}(?:[.,]\d+)?)°C$/u },
      { name: "Lilla bassängen", length: 10,
        reading: /^Lilla bassängen 10x5 m, (\d{2}(?:[.,]\d+)?)°C-(\d{2}(?:[.,]\d+)?)°C$/u },
      { name: "Trollbassängen",
        reading: /^Trollbassängen 0-3 år med tre vattenhöjder: 20, 30 och 40 cm, (\d{2}(?:[.,]\d+)?)°C$/u },
    ],
  }],
  ["guldkroksbadet", {
    url: "https://hjo.se/Kultur_turism_fritid/friluftsliv-och-motion/guldkroksbadet2/",
    title: "Guldkroksbadet", heading: "Bassängerna", canonicalOptional: true, pageTitle: "Guldkroksbadet - Hjo kommun",
    readings: [
      { name: "Motionsbassäng", length: 50,
        reading: /^Badet har en 50-metersbassäng .*Alla bassänger har uppvärmt vatten som mäter (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Undervisningsbassäng",
        reading: /^Badet har en 50-metersbassäng .*Alla bassänger har uppvärmt vatten som mäter (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Plaskdamm",
        reading: /^Badet har en 50-metersbassäng .*Alla bassänger har uppvärmt vatten som mäter (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["halleviksbadet", {
    url: "https://solvesborg.se/uppleva-och-gora/friluftsliv/badplatser/utomhusbassanger.html#h-PriserHalleviksbadet",
    title: "Utomhusbassänger", heading: "Om Hälleviksbadet", canonicalOptional: true, pageTitle: "Utomhusbassänger - Sölvesborgs kommun",
    readings: [
      { name: "50-metersbassäng", length: 50,
        reading: /^Hälleviksbadet erbjuder tre tempererade utomhusbassänger och vattenrutschbana\. Vattentemperaturen i bassängerna är (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Mellanbassäng",
        reading: /^Hälleviksbadet erbjuder tre tempererade utomhusbassänger och vattenrutschbana\. Vattentemperaturen i bassängerna är (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Plaskbassäng",
        reading: /^Hälleviksbadet erbjuder tre tempererade utomhusbassänger och vattenrutschbana\. Vattentemperaturen i bassängerna är (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["hallstavik-badhus", {
    url: "https://www.norrtalje.se/info/kultur-och-fritid/bad/badhus/hallstavik-badhus/",
    title: "Välkommen till Hallstavik badhus", canonicalOptional: true, pageTitle: "Hallstavik badhus - Kultur & fritid | Norrtälje kommun",
    readings: [
      { name: "Huvudbassäng", length: 25, approximate: true,
        reading: /^Hallstavik badhus har en 10 meter bred huvudbassäng .*Vattnet är tempererat till cirka (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["harnosands-simhall", {
    url: "https://harnosandssimhall.se/bassanger/",
    title: "Bada på Härnösands Simhall", heading: "Bassängerna", identitySelector: "h1", region: "body",
    readings: [
      { name: "Stora bassängen", length: 25,
        reading: /^Bassängen är idealisk för motionssimning och vattenträning, .*Här är vattnet (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Mellanbassängen",
        reading: /^Bassängen används till simskolor av olika typer, babysim och vattenlek för de yngre\..*Här är vattnet (\d{2}(?:[.,]\d+)?) grader, när vi har babysim höjer vi temperaturen till (\d{2}(?:[.,]\d+)?) grader\. Mellanbassängen/u },
    ],
  }],
  ["huddingehallen", {
    url: "https://www.huddinge.se/huddingehallen/simhall",
    title: "Simhall", heading: "Våra bassänger",
    readings: [
      { name: "25-metersbassäng", length: 25,
        reading: /^25-metersbassäng: åtta banor, (\d{2}(?:[.,]\d+)?) grader,/u },
      { name: "Bassäng med vattenrutschkana",
        reading: /^Bassäng med vattenrutschkana: (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Bubbelpool",
        reading: /^Bubbelpool: (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Hoppbassäng",
        reading: /^Hoppbassäng: (\d{2}(?:[.,]\d+)?) grader,/u },
      { name: "Undervisningsbassäng",
        reading: /^Undervisningsbassäng: (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["jarpens-badhus", {
    url: "https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/jarpens-badhus",
    title: "Järpens badhus",
    readings: [
      { name: "Simbassängen", length: 16.3,
        reading: /Järpens badhus erbjuder en simbassäng på 16,3 x 6 meter, .*Vattnet i bassängen är uppvärmt till (\d{2}(?:[.,]\d+)?) grader\./u },
    ],
  }],
  ["kalls-badhus", {
    url: "https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/kalls-badhus",
    title: "Kalls badhus",
    readings: [
      { name: "Simbassängen", length: 12,
        reading: /^Kalls badhus har en bassäng som är 12 x 5 meter\. Vattnet i bassängen är uppvärmt till (\d{2}(?:[.,]\d+)?) grader\. Här finns även en barnbassäng\./u },
    ],
  }],
  ["kopings-bad-och-sport", {
    url: "https://koping.se/kultur-fritid--natur/simma-och-bada/kopings-bad--sport/varje-dag-i-badhuset/bassanger-och-vattenrutchkanor.html",
    title: "Bassänger och vattenrutchkanor", region: "body", sectionId: "kopings-bad-och-sport",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen",
        reading: /Djup 1,20-3,80 m\. Temperaturen är (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Undervisningsbassängen", heading: "Undervisningsbassängen",
        reading: /Inställd på 90 cm djup vid allmänhetens bad\. Temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Lek- och plaskbassängen", heading: "Plaskpoolen",
        reading: /Djup 0-30 cm\. Temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["kosta-bad-och-camping", {
    url: "https://kostabadcamping.se/pool",
    title: "POOLOMRÅDE", region: "body",
    readings: [
      { name: "Tempererad utomhusbassäng med hopptorn", length: 25, heading: "POOLEN",
        reading: /^Poolen är 25 meter lång .*Vattentemperaturen ligger mellan (\d{2}(?:[.,]\d+)?)°C - (\d{2}(?:[.,]\d+)?)°C, vattnet är klorerat/u },
    ],
  }],
  ["kosta-boda-art-hotel-spa", {
    url: "https://kostabodaarthotel.se/infor-ditt-besok/",
    title: "Bra att veta inför ditt besök", heading: "Frågor och svar",
    readings: [
      { name: "Stora inomhuspoolen",
        reading: /^Stora inomhuspoolen med glaskonstutställning i botten: (\d{2}(?:[.,]\d+)?)°/u },
      { name: "Lilla inomhuspoolen",
        reading: / Lilla inomhuspoolen: (\d{2}(?:[.,]\d+)?)°/u },
      { name: "Lilla utomhuspoolen",
        reading: / Lilla utomhuspoolen: (\d{2}(?:[.,]\d+)?)° året om$/u },
    ],
  }],
  ["kristinehamn-arena", {
    url: "https://kristinehamnarena.se/bad/",
    title: "vår fina Simhall", identitySelector: "h1", region: "body",
    readings: [
      { name: "25-metersbassängen", length: 25, heading: "25meters bassäng",
        reading: /^Temperatur (\d{2}(?:[.,]\d+)?) grader$/u },
      { name: "Familjebassängen", heading: "Familjebassäng",
        reading: /^En bassäng med djup 1-1\.4 Temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Bubbelpoolen", heading: "Bubbelpool",
        reading: /^Temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["kronoskogsbadet", {
    url: "https://www.ljungby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/utomhusbassanger#h-KronoskogsbadetLjungby",
    title: "Utomhusbassänger", canonical: "https://www.ljungby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad/utomhusbassanger",
    readings: [
      { name: "Motionsbassäng", length: 50,
        reading: /^I Kronoskogsbadet är det alltid (\d{2}(?:[.,]\d+)?) grader tack vare användning av restvärme från vårt fjärrvärmeverk\./u },
    ],
  }],
  ["kusthotellet-styrso-havskuren", {
    url: "https://kusthotelletstyrso.se/havskuren-spa/",
    title: "Havskuren spa och pool", identitySelector: "h1", region: "body",
    readings: [
      { name: "Uppvärmd utomhuspool", heading: "Poolen", winterFirst: true,
        reading: /^Njut av utsikten i vår uppvärmda pool som håller (\d{2}(?:[.,]\d+)?) grader under vinterhalvåret och (\d{2}(?:[.,]\d+)?) grader under sommartid\./u },
    ],
  }],
  ["leksand-sommarland", {
    url: "https://leksandsommarland.se/fragor-och-svar/",
    title: "Frågor och svar",
    readings: [
      { name: "Strandpoolen", heading: "Hur varmt är det i vattnet i poolerna och vattenlandet på Leksand Sommarland?",
        reading: /^Poolerna i vattenlandet på Leksands Sommarland håller sedan 2025 alltid (\d{2}(?:[.,]\d+)?) grader!$/u },
      { name: "Aktivitetspoolen", heading: "Hur varmt är det i vattnet i poolerna och vattenlandet på Leksand Sommarland?",
        reading: /^Poolerna i vattenlandet på Leksands Sommarland håller sedan 2025 alltid (\d{2}(?:[.,]\d+)?) grader!$/u },
      { name: "Djuppoolen", heading: "Hur varmt är det i vattnet i poolerna och vattenlandet på Leksand Sommarland?",
        reading: /^Poolerna i vattenlandet på Leksands Sommarland håller sedan 2025 alltid (\d{2}(?:[.,]\d+)?) grader!$/u },
    ],
  }],
  ["leksandshallen", {
    url: "https://leksand.se/uppleva-och-gora/leksandshallen/simhall",
    title: "Simhall",
    readings: [
      { name: "Lilla bassängen", heading: "Lilla bassängen",
        reading: /Här håller vattnet alltid (\d{2}(?:[.,]\d+)?) grader och det finns tillgång till flytleksaker\.$/u },
    ],
  }],
  ["lundbybadet-mjolby", {
    url: "https://www.mjolby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/lundbybadet/bad-och-anlaggning",
    title: "Bad och anläggning", sectionId: "lundbybadet-mjolby",
    readings: [
      { name: "25-metersbassängen", length: 25, heading: "25-metersbassäng",
        reading: /^Vi har fyra banor totalt i vår 25-metersbassäng\. Vattentemperaturen är (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Varmvattenbassängen", heading: "Varmvattenbassäng",
        reading: /Bassängen har en temperatur på (\d{2}(?:[.,]\d+)?) grader\. Detta blir vissa stunder lägre/u },
    ],
  }],
  ["lundbybadet-mjolby-utomhus", {
    url: "https://www.mjolby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/lundbybadet/utomhusbad",
    title: "Utomhusbad", sectionId: "lundbybadet-mjolby-utomhus", facilityId: "lundbybadet-mjolby",
    readings: [
      { name: "50-metersbassängen", length: 50,
        reading: /^Välkommen till vårt utomhusbad .*Vattentemperaturen i bassängerna håller en behaglig temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Undervisningsbassängen",
        reading: /^Välkommen till vårt utomhusbad .*Vattentemperaturen i bassängerna håller en behaglig temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Hoppbassängen",
        reading: /^Välkommen till vårt utomhusbad .*Vattentemperaturen i bassängerna håller en behaglig temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Barnpoolen",
        reading: /^Välkommen till vårt utomhusbad .*Vattentemperaturen i bassängerna håller en behaglig temperatur på (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["maryhill-estate-pool-club", {
    url: "https://maryhillestate.com/pool-club-spa/",
    title: "Pool Club & Spa i Skåne",
    readings: [
      { name: "Uppvärmd utomhuspool", heading: "A Glass of Sparkling by the Pool",
        reading: /Ta ett simtag i inomhuspoolen eller bli omfamnad av (\d{2}(?:[.,]\d+)?) grader värme i poolen utomhus\./u },
    ],
  }],
  ["metropoolen", {
    url: "https://www.avesta.se/gora-och-uppleva/metropoolen/undervisningsbassangen/",
    title: "Undervisningsbassängen", region: "body", canonical: "https://avesta.se/gora-och-uppleva/metropoolen/undervisningsbassangen/",
    readings: [
      { name: "Undervisningsbassängen",
        reading: /^Undervisningsbassängen är en varmvattenbassäng \((\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader\)$/u },
    ],
  }],
  ["mora-simhall", {
    url: "https://morakommun.se/uppleva-och-gora/idrott-motion-och-aktiviteter/hallar-och-idrottsanlaggningar/mora-simhall/om-mora-simhall.html",
    title: "Om Mora simhall",
    readings: [
      { name: "Motionsbassängen", length: 25,
        reading: /^Alla bassänger utom bubbelpoolen är (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Undervisningsbassängen",
        reading: /^Alla bassänger utom bubbelpoolen är (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Plaskbassängen",
        reading: /^Alla bassänger utom bubbelpoolen är (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Bubbelpoolen", heading: "Vilken temperatur är det på vattnet i bubbelpoolen?",
        reading: /^Svar: Det är (\d{2}(?:[.,]\d+)?) grader i bubbelpoolen\.$/u },
    ],
  }],
  ["norrahammar-sportcenter", {
    url: "https://www.jonkoping.se/fritid-kultur--natur/idrott-motion-och-bad/bad-simhallar-och-utomhusbassanger/norrahammar-sportcenter/om-norrahammar-sportcenter",
    title: "Om Norrahammar sportcenter",
    rowSelector: "li",
    readings: [
      { name: "Simbassäng", length: 25,
        reading: /^Simbassäng: 25 x 8,5 meter\. Djup 0\.9-1\.3 meter\. Vattentemperatur (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Barnpool",
        reading: /^Barnpool: Djup 0\.2-0\.4 meter\. Vattentemperatur (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Massagepool i relaxavdelningen",
        reading: /^Relaxavdelning: Massagepool \(max 4 personer samtidigt\)\. Vattentemperatur (\d{2}(?:[.,]\d+)?) grader\. Ångbastu\./u },
    ],
  }],
  ["orbaden-spa", {
    url: "https://orbaden.se/spa/",
    title: "Spa", heading: "Vanliga frågor",
    readings: [
      { name: "Inomhuspool",
        reading: /^Swimmingpool (\d{2}(?:[.,]\d+)?)°C, mineralpool \d{2}°C, utepooler \d{2}°C\.$/u },
      { name: "Utomhuspool",
        reading: /^Swimmingpool \d{2}°C, mineralpool \d{2}°C, utepooler (\d{2}(?:[.,]\d+)?)°C\.$/u },
      { name: "Ytterligare utomhuspool",
        reading: /^Swimmingpool \d{2}°C, mineralpool \d{2}°C, utepooler (\d{2}(?:[.,]\d+)?)°C\.$/u },
    ],
  }],
  ["orkelljunga-simhall", {
    url: "https://www.simmotionbowling.se/simhall-2/",
    title: "SIMHALL", identitySelector: "h2", region: "body", canonical: "https://simmotionbowling.se/simhall-2/",
    readings: [
      { name: "Stora bassängen", length: 25,
        reading: /^Vår stora bassäng håller (\d{2}(?:[.,]\d+)?) grader och på onsdagar har vi dessutom extra varmt då är det uppåt (\d{2}(?:[.,]\d+)?) grader/u },
      { name: "Barnbassängen", approximate: true,
        reading: /För våra små besökare i barnpoolen har vi alltid varmare, ca (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["osterasbadet-utebadet", {
    url: "https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet",
    title: "Familjebadet", sectionId: "osterasbadet-utebadet", facilityId: "osterasbadet",
    measurements: {
      name: "Sommarpool (säsongsöppen)", heading: "Sommarpool", separateFrom: "Uteterrassens varmpool",
      proof: [/^Under sommarsäsongen har vi en svalkande utomhuspool öppen, med splashlek för de yngre\.$/u],
      reading: /^Mått: (?<width>\d{1,2}) × (?<length>\d{1,2}(?:,\d)?) meter$/u,
    },
    readings: [
      { name: "Uteterrassens varmpool", heading: "Uteterass med varmpool",
        reading: /i anslutning till Familjebadet hittar du en varmpool på (\d{2}(?:[.,]\d+)?) grader som är öppen året runt\./u },
    ],
  }],
  ["osterlenbadet", {
    url: "https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/utbud/bassangerbasturochsolrum.1165.html",
    title: "Bassänger, bastur och solrum",
    readings: [
      { name: "25-metersbassäng", length: 25, heading: "25-metersbassäng",
        reading: /Temperaturen i bassängen ligger på (\d{2}(?:[.,]\d+)?)°C\. På bassängens ena sida/u },
      { name: "Kombibassäng", length: 12.5, heading: "Kombibassäng",
        reading: /Temperaturen ligger på (\d{2}(?:[.,]\d+)?)°C och bassängen är 12,5 meter lång och 8 meter bred\./u },
      { name: "Barnpool", heading: "Barnpool",
        reading: /Temperaturen ligger på (\d{2}(?:[.,]\d+)?)°C och poolen har ett djup på 0,25 meter\./u },
    ],
  }],
  ["rosenlundsbadet", {
    url: "https://www.jonkoping.se/fritid-kultur--natur/idrott-motion-och-bad/bad-simhallar-och-utomhusbassanger/rosenlundsbadet/bassanger-badets-olika-delar",
    title: "Bassänger, badets olika delar",
    readings: [
      { name: "Simbassäng", length: 50, heading: "Simbassäng",
        reading: /^Temperatur: (\d{2}(?:[.,]\d+)?) grader$/u },
      { name: "Hoppbassäng", length: 25, heading: "Hoppbassäng",
        reading: /^Temperatur: (\d{2}(?:[.,]\d+)?) grader$/u },
      { name: "Undervisningsbassäng", length: 12, heading: "Undervisningsbassäng",
        reading: /^Temperatur: (\d{2}(?:[.,]\d+)?) grader$/u },
      { name: "Äventyrsbadet", heading: "Äventyrsbadet",
        reading: /^Temperatur: (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Massagepool i äventyrsbadet", heading: "Äventyrsbadet",
        reading: /^Massagepool: (\d{2}(?:[.,]\d+)?) grader$/u },
    ],
  }],
  ["sarohus-saro-kalla-spa", {
    url: "https://sarohus.se/egenbehandling/",
    title: "Egenbehandling", region: "body",
    readings: [
      { name: "Pool med utomhusdel", heading: "Poolen",
        reading: /^Välkommen till vår (\d{2}(?:[.,]\d+)?)° grader varma källa\. Poolen är en utmärkt plats att umgås\./u },
    ],
  }],
  ["satra-brunn-spa", {
    url: "https://satrabrunn.se/spa/",
    title: "Här får du en riktigt skön spaupplevelse – låt oss ta hand om dig!", identitySelector: "h2",
    rowSelector: "h2",
    readings: [
      { name: "Varmbassängen",
        reading: /^Stor pool med (\d{2}(?:[.,]\d+)?) grader varmt vatten, bubbelpool och bastu omringade av sittgrupper/u },
    ],
  }],
  ["solviken-gamleby", {
    url: "https://www.campa.se/kustcamp-gamleby/solviken/",
    title: "Solviken - charterkänsla i småland", identitySelector: "h1",
    measurements: {
      name: "Utomhusbassäng med öppningsbart tak", rowSelector: ".fl-rich-text",
      reading: /^(?<length>\d{1,2}) × (?<width>\d{1,2}) m pool, 1,40 m djup$/u,
    },
    readings: [
      { name: "Utomhusbassäng med öppningsbart tak",
        reading: /^(\d{2}(?:[.,]\d+)?) grader i vattnet, palmer, solstolar och Sveriges största öppningsbara/u },
    ],
  }],
  ["spangbergshallen-bad", {
    url: "https://www.filipstad.se/simhall",
    title: "Simhallen - Spångbergshallen Bad", heading: "Bassänger och avdelningar", canonical: "https://www.filipstad.se/toppmeny/upplevaochgora/sportochfritid/simhallenspangbergshallenbad.1504.html",
    readings: [
      { name: "25-metersbassängen", length: 25,
        reading: /^25-metersbassäng \((\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) °C\)$/u },
      { name: "Multibassängen",
        reading: /^Multibassäng med höj- och sänkbar botten \((\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) °C\)$/u },
      { name: "Leklandet",
        reading: /^Lekland \((\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) °C\)$/u },
      { name: "Varmvattenpoolen",
        reading: /^Relaxavdelning som består av gemensam bastu med ångfunktion, varmpool \((\d{2}(?:[.,]\d+)?) °C\),/u },
    ],
  }],
  ["sports-club-vallentuna", {
    url: "https://sportsclubvallentuna.se/vart-utbud/simhall/",
    title: "SIMHALL", heading: "Våra bassänger", identitySelector: "h2",
    readings: [
      { name: "Stora bassängen", length: 25, approximate: true,
        reading: /^Vattnet i vår 25-metersbassäng är ca (\d{2}(?:[.,]\d+)?) grader/u },
      { name: "Lilla bassängen", length: 12, approximate: true,
        reading: /i 12-metersbassängen är temperaturen ca (\d{2}(?:[.,]\d+)?) grader\./u },
      { name: "Bubbelpoolen",
        reading: / Bubbelpoolen: För max 9 personer – (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?)°C /u },
      { name: "Plaskpoolen",
        reading: / Plaskpoolen: För små barn – 20cm djup – (\d{2}(?:[.,]\d+)?)°C$/u },
    ],
  }],
  ["steam-hotel-voltage-lounge", {
    url: "https://kokpunkten.se/voltagelounge/",
    title: "Voltage Lounge",
    readings: [
      { name: "Uppvärmd takpool", length: 17, heading: "Utomhuspool", identical: true,
        reading: /^(\d{2}(?:[.,]\d+)?) grader året runt med en härlig utsikt över Mälaren\.$/u },
    ],
  }],
  ["stora-bla-tanumstrand", {
    url: "https://tanumstrand.se/storabla/",
    title: "Familjebadet Stora Blå", sectionId: "stora-bla-tanumstrand",
    readings: [
      { name: "Familjebassäng med vattenrutschkana",
        reading: /^Simbassängen är (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader, perfekt för att simma och lek\./u },
    ],
  }],
  ["strandbadet-karlskoga", {
    url: "https://karlskoga.se/uppleva--gora/strandbadet/strandbadets-utbud.html",
    title: "Strandbadets utbud",
    readings: [
      { name: "Undervisningsbassäng",
        reading: /Det finns även en grund undervisningsbassäng med (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader varmt vatten och en plaskbassäng\.$/u },
    ],
  }],
  ["stromstads-badanstalt", {
    url: "https://www.stromstad-bad.se/simhall/",
    title: "Simhall med saltvatten", canonical: "https://stromstad-bad.se/simhall",
    readings: [
      { name: "Saltvattensbassäng", length: 25, heading: "Alltid salta bad!",
        reading: /^Vår simhall är unik med saltvatten! .*Bassängen är 25 meter och håller (\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["sundbybergs-simhall", {
    url: "https://www.sundbyberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhall-och-gym/bassanger",
    title: "Bassänger",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen",
        reading: /^Bassängvattnet är (\d{2}(?:[.,]\d+)?) grader varmt\.$/u },
      { name: "Multibassäng", length: 25, heading: "Multibassäng",
        reading: /^Bassängvattnet är (\d{2}(?:[.,]\d+)?) grader varmt\.$/u },
    ],
  }],
  ["sundstabadet-aktivitetsbassangen", {
    url: "https://karlstad.se/sundstabadet/oppettider/aktivitetsbassangen",
    title: "Aktivitetsbassängen", sectionId: "sundstabadet-aktivitetsbassangen", facilityId: "sundstabadet",
    readings: [
      { name: "Aktivitetsbassängen",
        reading: /^Aktivitetsbassängen håller behagliga (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader och är placerad mitt emellan Stora bassängen och Motions/u },
    ],
  }],
  ["the-winery-hotel-rooftop-pool", {
    url: "https://www.thewineryhotel.se/besok/pool",
    title: "ROOFTOP POOL", region: "body",
    readings: [
      { name: "Uppvärmd takpool", heading: "Hur varm är poolen?", minimum: true,
        reading: /^Poolen är uppvärmd till över (\d{2}(?:[.,]\d+)?)°C hela året\.$/u },
    ],
  }],
  ["tjornbro-arena-pool", {
    url: "https://tjornbroarena.se/aktiviteter/pool-och-bastu/",
    title: "Poolområdet", identitySelector: "h1", region: "body",
    readings: [
      { name: "Utomhusbassäng", length: 25, heading: "Information",
        reading: /^Uppvärmd till (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader$/u },
    ],
  }],
  ["toftabadet", {
    url: "https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html#svid10_26a3fd58195b8a67f171daf",
    title: "Inomhusbad och Vejbybadet", canonical: "https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html",
    readings: [
      { name: "25-metersbassängen", length: 25, heading: "Toftabadet - inomhusbad i Munka Ljungby",
        reading: /^Här finns en 25-metersbassäng med (\d{2}(?:[.,]\d+)?) grader i vattnet\. Det finns bastu/u },
    ],
  }],
  ["vaggabadet", {
    url: "https://vaggabadet.karlshamn.se/om-oss/",
    title: "Om oss", identitySelector: "h2", sectionId: "vaggabadet",
    readings: [
      { name: "Stora bassängen", length: 25,
        reading: /^Inomhusdelen består av en 25 meters bassäng \((\d{2}(?:[.,]\d+)?) grader\)/u },
      { name: "Undervisningsbassäng",
        reading: /^Inomhusdelen består av .*en undervisningsbassäng \((\d{2}(?:[.,]\d+)?) grader\) för simskola,/u },
      { name: "Varmpool",
        reading: /^Inomhusdelen består av .*en varmpool \((\d{2}(?:[.,]\d+)?) grader\) och en bubbelpool/u },
      { name: "Bubbelpool",
        reading: /^Inomhusdelen består av .*en bubbelpool \((\d{2}(?:[.,]\d+)?) grader\) för avkoppling/u },
      { name: "Plaskpool",
        reading: /^Inomhusdelen består av .*och plaskpool \((\d{2}(?:[.,]\d+)?) grader\) för bus och lek\./u },
    ],
  }],
  ["varnamo-simhall", {
    url: "https://kommun.varnamo.se/miniwebbar/varnamo-simhall/simhall.html",
    title: "Simhall", region: "body",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen och hopptorn", approximate: true,
        reading: /^Stora bassängen är 25 meter lång, 10 meter bred och har en vattentemperatur på cirka (\d{2}(?:[.,]\d+)?) grader\.$/u },
      { name: "Mellanbassängen", heading: "Mellanbassängen", approximate: true,
        reading: /^Mellanbassängen har en vattentemperatur på cirka (\d{2}(?:[.,]\d+)?) grader och den djupaste/u },
      { name: "Safarifloden", heading: "Plaskbassängen", approximate: true,
        reading: /^Plaskbassängen "Safarifloden" har en vattentemperatur på cirka (\d{2}(?:[.,]\d+)?) grader och är anpassad/u },
    ],
  }],
  ["vattenkompaniet-goteborg", {
    url: "https://aquabarn.se/project/vattenkompaniet-aquabassangen/",
    title: "Vattenkompaniet – Aquabassängen", region: "body",
    readings: [
      { name: "Aquabassängen", length: 12,
        reading: /^(\d{2}(?:[.,]\d+)?) grader i vattnet$/u },
      { name: "Kupolbassängen", length: 9,
        url: "https://aquabarn.se/project/vattenkompaniet-kupolbassangen/", title: "Vattenkompaniet – Kupolbassängen",
        reading: /^(\d{2}) grader i vattnet$/u },
    ],
  }],
  ["sysslebacksbadet", {
    url: "https://torsby.se/upplevagora/idrottmotionochfriluftsliv/simhallarbadhus/sysslebacksbadet.4.108f9ad3156b3ea512042593.html",
    title: "Sysslebäcksbadet", tableHeaders: ["i anläggningen", "information", "temperatur"],
    readings: [
      { name: "Simbassängen", length: 20, reading: /^Bassäng \| Ja, 20 x 8 m, 4 banor, startpallar \| (\d{2}) grader$/u },
      { name: "Plaskbassängen", reading: /^Barnpool \| Ja, plaskbassäng för de minsta \| (\d{2}) grader$/u },
      { name: "Bubbelpoolen", reading: /^Relaxavdelning \| Ja, bubbelpool, TV, AUX-ljud \| (\d{2}) grader$/u },
    ],
  }],
  ["torsbybadet", {
    url: "https://torsby.se/upplevagora/idrottmotionochfriluftsliv/simhallarbadhus/torsbybadet.4.5e596bbf19ed4536d5e488a5.html",
    title: "TorsbyBadet", tableHeaders: ["i anläggningen", "information", "temperatur"],
    readings: [
      { name: "25-metersbassängen", length: 25, reading: /^Bassäng 25 meter \| 4 simbanor, startpallar \| (\d{2}) grader$/u },
      { name: "Undervisningsbassängen", reading: /^Undervisningsbassäng \| Höj- och sänkbar botten \| (\d{2}) grader$/u },
      { name: "Plaskbassängen", reading: /^Barnpool \| Plaskbassäng för de minsta \| (\d{2}) grader$/u },
      { name: "Trivseldelen", reading: /^Trivseldel \| Virvelkanal, sittbänk med champagnebubbel \| (\d{2}) grader$/u },
    ],
  }],
  ["ystad-arena-bad", {
    url: "https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad",
    title: "Om Ystad Arena Bad",
    readings: [
      { name: "25-metersbassäng", length: 25, heading: "Motionsbassäng",
        reading: /^Motionsbassängen håller en temperatur på (\d{2}(?:[.,]\d+)?) grader, är 25 meter lång och har 8 breda tävlingsbanor\./u },
      { name: "Multibassäng", heading: "Multibassäng",
        reading: /^Multibassängen har höj- och sänkbar botten, .*Temperaturen är (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader, beroende på aktivitet\.$/u },
    ],
  }],
  ["asele-simhall", {
    url: "https://www.asele.se/fritid-turism-och-kultur/idrott-och-motion/simhall/",
    title: "Simhall",
    readings: [
      { name: "Stora bassängen", length: 25,
        reading: /^Stora bassängen: 25x8,5 meter, 4 st\. simbanor\. Vattendjup [\d,.-]+ meter\. Vattentemperatur \+(\d{2}(?:[.,]\d+)?) C\.$/u },
      { name: "Undervisningsbassängen", length: 8.5,
        reading: /^Undervisningsbassängen: 8,5x5,0 meter\. Vattendjup [\d,.-]+ meter\. Vattentemperatur \+(\d{2}(?:[.,]\d+)?) C\.$/u },
    ],
  }],
  ["astad-vingard-sinnenas-spa", {
    url: "https://astadvingard.se/sinnenas-spa/",
    title: "Mata dina sinnen", heading: "VARMA OCH KALLA BAD", identitySelector: "h1",
    readings: [
      { name: "Uppvärmd utomhuspool",
        reading: /På Sinnenas Spa finns varma och kalla utomhusbad .*värma dig i utomhuspoolens (\d{2}(?:[.,]\d+)?)°C året om\./u },
    ],
  }],
  ["bassangen-pa-hedens-by", {
    url: "https://www.ockero.se/fritid-och-kultur/idrott-motion-och-friluftsliv/idrottsanlaggningar/bassangen-pa-hedens-by",
    title: "Bassängen på Hedens by", heading: "Simhall eller badhus?",
    readings: [
      { name: "Varmvattenbassäng", length: 12,
        reading: /^Bassängen på Hedens by .*Bassängens mått: 6 m x 12 m .*Temperatur: varierar mellan (\d{2}(?:[.,]\d+)?) - (\d{2}(?:[.,]\d+)?) C$/u },
    ],
  }],
  ["dalecarlia-spa", {
    url: "https://www.dalecarlia.se/faq/",
    title: "Vanliga Frågor & Svar", heading: "Spa & Relax",
    readings: [
      { name: "Inomhuspool för simning", approximate: true,
        reading: /^Inomhuspool: ca (\d{2}(?:[.,]\d+)?)°C$/u },
    ],
  }],
  ["gimo-simhall", {
    url: "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/gimo-simhall-fakta/",
    title: "Gimo Simhall Fakta", region: "body", rowSelector: "p:has(strong:contains(\"Stora bassängen/6 banor\")) + table.table-default",
    readings: [
      { name: "Stora bassängen", length: 25, approximate: true,
        reading: /^Mått 12,5x25m Djup 1,25-3,6m Temperatur ca (\d{2}(?:[.,]\d+)?) grader Placering Markplan\b/u },
    ],
  }],
  ["haggardsbadet", {
    url: "https://fisab.se/lediga-lokaler/hagg%C3%A5rdsbadet-42066979",
    title: "Haggårdsbadet", identitySelector: "h2", region: "body", rowSelector: ".js-text-content",
    readings: [
      { name: "Varmvattenbassäng",
        reading: /^Hyr en simhall! Haggårdsbadet, behagligt (\d{2}(?:[.,]\d+)?) gradigt vatten för både allmänhet och gruppverksamheter\./u },
    ],
  }],
  ["hoganas-sportcenter", {
    url: "https://www.hoganas.se/besok--upplev/hoganas-sportcenter/vanliga-fragor-och-allman-information.html",
    title: "Vanliga frågor och allmän information", heading: "Simhallens utbud",
    readings: [
      { name: "Hopptornsbassängen", length: 25,
        reading: /^1 st\. 25 metersbassäng med 6 banor, (\d{2}(?:[.,]\d+)?) grader \(hopptornsbassängen\)/u },
      { name: "Multibassängen",
        reading: /^Multibassängen, (\d{2}(?:[.,]\d+)?) grader \(rehabbassängen\)/u },
    ],
  }],
  ["sjobo-simanlaggning", {
    url: "https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html",
    title: "Bassänger och temperaturer", heading: "Vattentemperaturer",
    readings: [
      { name: "25-metersbassängen", length: 25,
        reading: /^25 metersbassäng (\d{2}(?:[.,]\d+)?)˚C$/u },
      { name: "Multibassängen", length: 16,
        reading: /^Multibassäng (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?)˚C$/u },
      { name: "Barnbassängen",
        reading: /^Barnpool (\d{2}(?:[.,]\d+)?)˚C$/u },
    ],
  }],
  ["tanumstrand-spa-horisont", {
    url: "https://tanumstrand.se/dagspa/",
    title: "SPA för dagsutflykten!", heading: "Ingår alltid i alla dagSPA paket:", sectionId: "tanumstrand-spa-horisont", facilityId: "stora-bla-tanumstrand",
    readings: [
      { name: "Lagunen",
        reading: /^Lagunen, vår egen lugna oas en trappa ner med (\d{2}(?:[.,]\d+)?) gradig varm pool\.$/u },
    ],
  }],
  ["toreboda-simhall", {
    url: "https://toreboda.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bada-i-toreboda-kommun/simhallen/om-simhallen",
    title: "Om simhallen", heading: "Simhallen",
    readings: [
      { name: "Motionsbassäng", length: 25,
        reading: /I simhallen finns två bassänger\..*Vattentemperaturen är (\d{2}(?:[.,]\d+)?) grader i båda bassängerna\./u },
      { name: "Lilla bassängen",
        reading: /I simhallen finns två bassänger\..*Vattentemperaturen är (\d{2}(?:[.,]\d+)?) grader i båda bassängerna\./u },
    ],
  }],
  ["trosa-stadshotell-spa", {
    url: "https://www.trosastadshotell.se/spa/",
    title: "Spa", heading: "Harmoni och avkoppling", region: "body",
    readings: [
      { name: "Varm källa inomhus",
        reading: /^Kryp ner i (\d{2}(?:[.,]\d+)?) gradig varm källa och känn hur musklerna slappnar av\.$/u },
    ],
  }],
  ["ansia-badpark", {
    url: "https://www.ansiabadpark.se/attraktioner.html",
    title: "Attraktioner", identitySelector: "h2", region: "body", canonicalOptional: true, pageTitle: "Attraktioner", rowSelector: ".paragraph",
    proof: [/^Motionsbassängen/u, /^Vågbassängen/u, /^Barnbassängen/u, /^Tårtan/u, /^Champagnepoolen/u],
    readings: [
      { name: "Motionsbassängen", length: 25 }, { name: "Vågbassängen", length: 30 },
      { name: "Barnbassängen" }, { name: "Tårtan" }, { name: "Champagnepoolen" },
    ].map(pool => ({
      ...pool, minimum: true,
      reading: /^På Ansia Badpark finns flera olika bassänger och attraktioner\. Vattnet är alltid över (\d{2}(?:[.,]\d+)?) grader, oftast ännu varmare\./u,
    })),
  }],
  ["falsterbo-utomhuspool", {
    url: "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/falsterbo-utomhuspool",
    title: "Falsterbo utomhuspool",
    readings: [
      { name: "25-metersbassängen", length: 25, approximateRange: true,
        reading: /^Falsterbo utomhuspool är en 25-metersbassäng utomhus med cirka (\d{2}(?:[.,]\d+)?)–(\d{2}(?:[.,]\d+)?) grader i vattnet\./u },
    ],
  }],
  ["stuguns-inomhusbad", {
    url: "https://www.ragunda.se/upplevaochgora/badplatserochinomhusbad.1371.html",
    title: "Badplatser och inomhusbad", heading: "Inomhusbadet i Stugun",
    readings: [
      { name: "Bassäng", length: 16.5, approximateRange: true,
        reading: /^Badtemperaturen ligger kring (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader\.$/u },
    ],
  }],
  ["varvets-bad-ellos", {
    url: "https://www.hotellvarvet.se/bad",
    title: "Bad & Wellness", heading: "Information & Trivselregler", identitySelector: "h1", region: "body", canonical: "https://hotellvarvet.se/bad",
    readings: [
      { name: "Simbassäng", length: 15, approximateRange: true, identical: true,
        reading: /OBS! Vår simbassäng håller cirka (\d{2}(?:[.,]\d+)?)–(\d{2}(?:[.,]\d+)?) grader vilket kan upplevas som lite svalt för de minsta barnen\.$/u },
    ],
  }],
  ["first-camp-sommarvik-utomhusbad", {
    url: "https://firstcamp.se/destinationer/sommarvik-arjang/pool",
    title: "Poolområde med sjöutsikt på Sommarvik - Årjäng", region: "body",
    readings: [{ name: "Infinitypoolen", length: 25 }, { name: "Utomhuspoolen" }, { name: "Barnpoolen" }].map(pool => ({
      ...pool, approximateRange: true,
      reading: /^På Sommarvik – Årjäng finns tre olika pooler\..*Alla poolerna värms upp med solenergi och håller en temperatur på ungefär (\d{2}(?:[.,]\d+)?)–(\d{2}(?:[.,]\d+)?) grader\.$/u,
    })),
  }],
  ["utebadet-kungalv", {
    url: "https://www.kungalv.se/kultur--fritid/bada/utebadet/",
    title: "Utebadet i Kungälv", heading: "På Utebadet finns:", region: "body", canonicalOptional: true, pageTitle: "Utebadet i Kungälv - kungalv.se",
    readings: [{ name: "50-metersbassäng", length: 50 }, { name: "Rund lekbassäng" }].map(pool => ({
      ...pool, approximateRange: true,
      reading: /^50-metersbassäng med 8 banor\. Bassängerna är uppvärmda och håller en tempe(?:ratu|raru)r på cirka (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader\./u,
    })),
  }],
  ["larslunda-simhall", {
    url: "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall/bassanger-i-larslunda-simhall",
    title: "Bassänger i Larslunda simhall", region: "body",
    readings: [
      { name: "Stora bassängen", length: 25, heading: "Stora bassängen",
        reading: /^Temperatur: (\d{2}(?:[.,]\d+)?) grader$/u },
      { name: "Undervisningsbassängen", length: 12, heading: "Undervisningsbassängen",
        reading: /^Temperatur: Mellan (\d{2}(?:[.,]\d+)?)–(\d{2}(?:[.,]\d+)?) grader beroende på aktivitet\.?$/u },
      { name: "Varmvattenbassängen", length: 12, heading: "Varmvattenbassängen",
        reading: /^Temperatur: Mellan (\d{2}(?:[.,]\d+)?)–(\d{2}(?:[.,]\d+)?) grader beroende på aktivitet\.?$/u },
    ],
  }],
  ["garden-spa-ronneby-brunn", {
    url: "https://ronnebybrunn.se/garden-spa/spa-2/entre-oppettider/",
    title: "Entré & Öppettider", heading: "Relaterad information", region: "body",
    readings: [
      { name: "Varmvattenbassäng",
        reading: /^I entréavgiften ingår att utnyttja vår varmvattenbassäng \((\d{2}(?:[.,]\d+)?) grader\), ångbastu, torrbastu och bubbelbad inomhus och varma badtunnor utomhus i vår SPA-trädgård\.$/u },
    ],
  }],
  ["alundabadet", {
    url: "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/alundabadet/",
    title: "Alundabadet", region: "body",
    readings: [
      { name: "Stora bassängen", length: 25 }, { name: "Mellanbassängen", length: 11 },
      { name: "Plaskbassängen", length: 11 },
    ].map(pool => ({
      ...pool, approximateRange: true,
      reading: /^Ett utomhusbad med tre bassänger och två vattenrutschkanor\. Uppvärmda bassänger från (\d{2}(?:[.,]\d+)?)-(\d{2}(?:[.,]\d+)?) grader, med solens hjälp stiger temperaturen ytterligare\.?$/u,
    })),
  }],
  ["vattenhuset-bergshamra", {
    url: "https://vattenhuset.com/vara-anlaggningar",
    title: "Våra anläggningar", region: "body", booking: "/vara-anlaggningar/solnabergshamra",
    readings: [
      { name: "Varmvattenbassäng", length: 12.5, minimum: true,
        reading: /^Våra anläggningar har alla en härlig varmvattenbassäng med minst (\d{2}(?:[.,]\d+)?) grader\./u },
    ],
  }],
  ["brahogsbadet", {
    url: "https://brahogsbadet.staffanstorp.se/om-brahogsbadet/inomhusbadet/",
    title: "Inomhusbadet", sectionId: "brahogsbadet", accordion: "Simhall och äventyrsbassäng",
    proof: [/^Undervisningsbassäng 12,5 gånger 6,25 meter, djup 0,75 meter[.]$/u],
    readings: [
      { name: "Undervisningsbassängen", length: 12.5, weekdayAndWeekend: true,
        reading: /^Temperatur vardagar mellan (\d{2}) till (\d{2}) grader[.] Lördagar och söndagar (\d{2}) till (\d{2}) grader i undervisningsbassängen[.]$/u },
    ],
  }],
  ["brahogsbadet-friluftsbad", {
    url: "https://brahogsbadet.staffanstorp.se/om-brahogsbadet/utomhusbadet/",
    title: "Utomhusbadet", sectionId: "brahogsbadet-friluftsbad", facilityId: "brahogsbadet",
    accordion: "Utomhusbad/Friluftsbadet",
    proof: [/^50 meters bassäng med 6 banor med ett djup från 1 meter till 3,6 meter[.]$/u],
    readings: [
      { name: "50-metersbassängen", length: 50, approximate: true,
        reading: /^Temperaturen är, beroende på väderleken – vi värmer vattnet till (\d{2}) grader[.]$/u },
    ],
  }],
];
const sources = new Map(sourceEntries);
if (sources.size !== sourceEntries.length) throw new Error("Duplicate reviewed Swedish water facility");

function degrees(lines, rule) {
  // Some hotel templates repeat the same text in desktop and mobile layouts.
  // Never merge differing statements, even when both mention a temperature.
  const values = (rule.identical ? [...new Set(lines)] : lines).map(line => rule.reading.exec(line)).filter(Boolean);
  if (values.length !== 1) throw new Error("Missing or ambiguous reviewed pool temperature for " + rule.name);
  if (rule.weekdayAndWeekend) {
    const [dayLow, dayHigh, weekendLow, weekendHigh] = values[0].slice(1).map(Number);
    if (!(dayLow > 0 && dayLow <= dayHigh && dayHigh <= weekendLow && weekendLow <= weekendHigh && weekendHigh <= 45)) {
      throw new Error("Invalid weekday or weekend pool temperature");
    }
    return [dayLow, weekendHigh];
  }
  const [, from, to = from] = values[0];
  const low = Number((rule.winterFirst ? to : from).replace(",", "."));
  const high = Number((rule.winterFirst ? from : to).replace(",", "."));
  if (!(low > 0 && low <= high && high <= 45) || rule.approximateRange && low === high) {
    throw new Error("Invalid water temperature");
  }
  return rule.minimum || rule.approximate ? low : [low, high];
}

function waterField(rule) {
  if (rule.minimum) return "temperatureMinimum";
  if (rule.approximateRange) return "temperatureRangeApproximate";
  return rule.approximate ? "temperatureApproximate" : "temperature";
}

function waterProperties(pool, rule, value, source) {
  const result = { ...pool };
  if (rule.minimum) {
    // A guaranteed minimum replaces an unsourced seed temperature, but
    // should never remove an independent, verified reading.
    if (!result.temperatureSource) {
      delete result.temperature;
      delete result.temperatureApproximate;
      delete result.temperatureRangeApproximate;
    }
    result.temperatureMinimumSource = source;
  } else {
    delete result.temperature;
    delete result.temperatureApproximate;
    delete result.temperatureRangeApproximate;
    result.temperatureSource = source;
  }
  result[waterField(rule)] = value;
  return result;
}

// Pool dimensions use their own evidence and check time. A summer-only
// pool on a shared terrace must never lengthen the year-round warm pool.
async function measurePool(section, previous, page, stamp, fetchOfficial, trySource, confirmed) {
  const rule = page.measurements;
  const { pools, sources } = section;
  const matches = pools.filter(pool => pool.name === rule.name);
  const target = matches[0];
  if (matches.length > 1 || target && (target.kind !== "leisure" || target.swimLength) ||
      !target && (!rule.separateFrom || pools.length !== 1 || pools[0].name !== rule.separateFrom)) return section;
  const { url } = page;
  const prior = sources?.poolMeasurements;
  if (prior && (prior.url !== url || Date.parse(prior.checkedAt) > Date.parse(stamp))) return section;
  if (page.website && (!prior && target && (target.length || target.width) ||
      !prior && previous?.id===section.id && previous?.website===section.website &&
      previous.sources?.poolMeasurements?.url && previous.sources.poolMeasurements.url!==url)) return section;
  let source = { url, checkedAt: stamp };
  let dimensions = await trySource(url, async () => {
    const lines = confirmed(await fetchOfficial(url), { proof: [], ...page, ...rule });
    const readings = lines.map(line => rule.reading.exec(line)).filter(Boolean);
    if (readings.length !== 1) throw new Error("Missing or ambiguous reviewed pool dimensions");
    const { length, width } = readings[0].groups;
    const metres = { length: Number(length.replace(",", ".")), width: Number(width.replace(",", ".")) };
    if (!(metres.length >= metres.width && metres.width > 0)) throw new Error("Invalid pool dimensions");
    return metres;
  });
  if (!dimensions) {
    source = previous?.id === section.id && previous.sources?.poolMeasurements;
    if (source?.url !== url || !source.checkedAt || prior && Date.parse(prior.checkedAt) > Date.parse(source.checkedAt)) return section;
    const old = previous.pools?.find(pool => pool.name === rule.name && pool.kind === "leisure");
    if (!(old?.length >= old?.width && old?.width > 0)) return section;
    dimensions = { length: old.length, width: old.width };
  }
  const measured = { name: rule.name, kind: "leisure", ...target, ...dimensions };
  return {
    ...section,
    pools: target ? pools.map(pool => pool === target ? measured : pool) : [...pools, measured],
    sources: { ...sources, poolMeasurements: source },
  };
}

// The municipal council reaffirmed the common nominal 27°C policy in
// September 2026. It is a target, not a contemporaneous pool measurement.
// Do not assign it to Föllinge while that pool's reopening remains unknown.
const krokomNominalWater = new Map([
  ["alsens-badhus", undefined],
  ["ange-badhus", 16.67],
  ["krokoms-badhus", 16.67],
]);
const krokomDecision = "https://diariet.krokom.se/download/document?filename=UHJvdG9rb2xsIHNhbWjkbGxzYnlnZ25hZHNu5G1uZGVuLnB1Yi5wZGY%3D&id=1313";
const krokomProof = krokomDecision + "#page=36";
const krokomEdition = "5efe8f7a90af2b1a8bb94405c41ac31ad26bce36faea30a87861fb9f9be9120d";
const krokomNote = "Kommunens riktvärde för badhusens vatten är 27 °C enligt protokoll 24 september 2026 (§ 84). Detta är ett riktvärde, inte en aktuell temperaturmätning.";
export function reviewedKrokomNominalWater(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 1_000_000 ||
      createHash("sha256").update(bytes).digest("hex") !== krokomEdition) throw new Error("Unrecognized Krokom nominal temperature decision");
  return 27;
}
async function collectKrokomNominalWater(facility, previous, stamp, fetchOfficial, trySource) {
  const section = facility.sections.length === 1 && facility.sections[0];
  if (!section || section.id !== facility.id || !krokomNominalWater.has(section.id) || stamp.slice(0,10) > "2027-03-31") return facility;
  const matches = p => p.name === "Simbassängen" && p.length === krokomNominalWater.get(section.id);
  if (section.pools?.length !== 1 || !matches(section.pools[0])) return facility;
  const pool = section.pools[0];
  // A newer independently measured value wins over the nominal policy.
  if (pool.temperatureSource?.url && pool.temperatureSource.url !== krokomProof || pool.temperatureMinimumSource) return facility;
  const read = await trySource(krokomDecision, async () => reviewedKrokomNominalWater(await fetchOfficial(krokomDecision, "bytes")));
  const old = previous?.id === section.id && previous.pools?.find(p => matches(p) && p.temperatureApproximate === 27 && p.temperatureSource?.url === krokomProof);
  if (!read && !old) return facility;
  const source = read ? { url: krokomProof, checkedAt: stamp } : old.temperatureSource;
  const newPool = waterProperties(pool, { approximate: true }, 27, source);
  const visit = section.visit ?? { notes: [], links: [] };
  const link = { title: "Krokoms kommun – beslutat riktvärde för badhusens temperatur", url: krokomProof };
  const note = krokomNote + (section.id === "alsens-badhus" ? " Vid protokollets kontroll visade flödesgivaren i Alsen 28 °C." : "");
  return { ...facility, sections: [{ ...section, pools: [newPool], visit: {
    ...visit, notes: [...new Set([...visit.notes, note])],
    links: visit.links.some(l => l.url === link.url) ? visit.links : [...visit.links, link],
  } }] };
}

// The municipality reported on 9 November 2026 that Överkalix's
// swimming pool had returned to a constant nominal 27°C. The authority
// subsequently scheduled a new review on 8 February 2027, so this exact
// historical edition is deliberately not treated as an indefinite policy.
const overkalixDecision = "https://www.overkalix.se/media/2v5lfa2k/au-2026-11-09-109-141.pdf";
const overkalixProof = overkalixDecision + "#page=29";
const overkalixEdition = "226df165b7fdbb7961d9f77359c0ab13a2196d03de3cb6dd0d01512f8c1d7b37";
const overkalixNote = "Kommunens protokoll 9 november 2026 (§ 124) anger att badhusets simbassäng håller 27 °C. Detta är angiven driftstemperatur, inte en aktuell mätning.";
export function reviewedOverkalixNominalWater(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > 1_000_000 ||
      createHash("sha256").update(bytes).digest("hex") !== overkalixEdition) throw new Error("Unrecognized Överkalix pool temperature decision");
  return 27;
}
async function collectOverkalixNominalWater(facility, previous, stamp, fetchOfficial, trySource) {
  const section = facility.sections.length === 1 && facility.sections[0];
  if (!section || section.id !== facility.id || stamp.slice(0,10) > "2027-02-08") return facility;
  const matches = p => p.name === "Simbassängen" && p.kind === "lap";
  if (section.pools?.length !== 1 || !matches(section.pools[0]) ||
      section.website !== "https://www.overkalix.se/kultur-och-fritid/fritidsanlaggningar/badhuset/") return facility;
  const pool = section.pools[0];
  if ((pool.temperatureSource?.url && pool.temperatureSource.url !== overkalixProof) || pool.temperatureMinimumSource ||
      Date.parse(pool.temperatureSource?.checkedAt) > Date.parse(stamp)) return facility;
  // This is a fixed, signed minutes edition, not a sensor reading. Preserve
  // its genuine first-observed timestamp rather than re-downloading a
  // 637 KB document and claiming new evidence every collection cycle.
  const old = [pool, ...(previous?.id === section.id ? previous.pools ?? [] : [])].find(p =>
    matches(p) && p.temperatureApproximate === 27 && p.temperatureSource?.url === overkalixProof &&
    Number.isFinite(Date.parse(p.temperatureSource.checkedAt)) && Date.parse(p.temperatureSource.checkedAt) <= Date.parse(stamp));
  const read = old ? 27 : await trySource(overkalixDecision, async () => reviewedOverkalixNominalWater(await fetchOfficial(overkalixDecision, "bytes")));
  if (!read) return facility;
  const source = old ? old.temperatureSource : { url: overkalixProof, checkedAt: stamp };
  const newPool = waterProperties(pool, { approximate: true }, 27, source);
  const visit = section.visit ?? { notes: [], links: [] };
  const link = { title: "Överkalix kommun – badhusets driftstemperatur", url: overkalixProof };
  return { ...facility, sections: [{ ...section, pools: [newPool], visit: {
    ...visit, notes: [...new Set([...visit.notes, overkalixNote])],
    links: visit.links.some(l => l.url === link.url) ? visit.links : [...visit.links, link],
  } }] };
}

export async function collectVerifiedWater(facility, previous, stamp, fetchOfficial, trySource, confirmed) {
  if (facility.id === "badhuset-overkalix") return collectOverkalixNominalWater(facility, previous, stamp, fetchOfficial, trySource);
  if (krokomNominalWater.has(facility.id)) return collectKrokomNominalWater(facility, previous, stamp, fetchOfficial, trySource);
  const section = facility.sections.length === 1 ? facility.sections[0] : facility.sections.find(item => item.id === facility.id);
  const page = section && sources.get(section.id);
  if (!page || page.website && section.website !== page.website || !Array.isArray(section.pools) || facility.sections.length !== 1 && page.sectionId !== section.id ||
      section.id !== facility.id && page.facilityId !== facility.id) return facility;
  // Scope each named reading independently. A missing child-pool paragraph
  // must not give an old temperature the main pool's check time.
  const pools = [...section.pools];
  const headings = new Map();
  let maryhillHtml;
  for (const rule of page.readings) {
    const matches = pool => pool.name === rule.name &&
      (pool.length === rule.length || rule.reviewedLength!==undefined&&pool.length===rule.reviewedLength&&(!pool.temperatureSource||pool.temperatureSource.url===(rule.url??page.url)) || page.measurements?.name === rule.name && pool.kind === "leisure");
    const pool = pools.find(matches);
    if (!pool || pools.filter(matches).length !== 1) continue;
    const url = rule.url ?? page.url;
    if (page.website && (pool.temperatureSource?.url && pool.temperatureSource.url !== url ||
      pool.temperatureMinimumSource?.url && pool.temperatureMinimumSource.url !== url)) continue;
    const title = rule.title ?? page.title;
    const heading = rule.heading ?? page.heading ?? title;
    const key = url + "\n" + heading;
    const value = await trySource(url, async () => {
      if (!headings.has(key)) {
        const html = await fetchOfficial(url);
        if(facility.id==="maryhill-estate-pool-club"&&url===page.url)maryhillHtml=html;
        headings.set(key, confirmed(html, { proof: [], ...page, url, title, heading }));
      }
      return degrees(headings.get(key), rule);
    });
    let updated;
    if (value) updated = waterProperties(pool, rule, value, { url, checkedAt: stamp });
    else if (previous?.id === section.id) {
      const field = waterField(rule);
      const source = rule.minimum ? "temperatureMinimumSource" : "temperatureSource";
      const old = previous.pools?.find(old => matches(old) && old.kind === pool.kind &&
        old[source]?.url === url && old[source].checkedAt && old[field]);
      if (old) updated = waterProperties(pool, rule, old[field], old[source]);
    }
    if (updated) pools[pools.indexOf(pool)] = updated;
  }
  let updated = page.measurements
    ? await measurePool({ ...section, pools }, previous, page, stamp, fetchOfficial, trySource, confirmed)
    : { ...section, pools };
  updated=collectKnownPoolGeometry(facility,updated,previous,headings,stamp);
  if (page.nominalGuidance && pools.some(p => p.temperatureRangeApproximate && p.temperatureSource?.url === page.url)) {
    const visit = updated.visit ?? { notes: [], links: [] };
    updated = { ...updated, visit: { ...visit, notes: [...new Set([...visit.notes, page.nominalGuidance])],
      links: visit.links.some(link => link.url === page.url) ? visit.links : [...visit.links, { title: "Badets mål för vattentemperatur", url: page.url }] } };
  }
  if(facility.id==="maryhill-estate-pool-club")updated=await collectMaryhillInventory(facility,updated,previous,stamp,maryhillHtml,fetchOfficial,trySource);
  return { ...facility, sections: facility.sections.map(item => item === section ? updated : item) };
}
