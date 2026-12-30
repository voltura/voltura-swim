// Each excerpt must occur on the named operator page. Do not infer access
// to neighbouring pools from shared menus, timetables or course directories.
export const norwegianDecemberPages = [
  ["no-forsand-svommehall", {
    website: "https://svom.no/svommehall/forsand-svommehall",
    url: "https://www.sandnes.kommune.no/artikkel/forsand-svoemmehall",
    title: "Forsand svømmehall - Sandnes kommune",
    proof: { divingTower: "stupetårn på tre meter og fem meter" },
  }],
  ["no-riska-svommehall", {
    website: "https://svom.no/svommehall/hommersak",
    url: "https://www.sandnes.kommune.no/artikkel/riska-svoemmehall",
    title: "Riska svømmehall - Sandnes kommune",
    proof: { divingTower: "stupetårn på tre og fem meter" },
  }],
  ["no-sarpsborg-svommehall", {
    url: "https://www.sarpsborg.com/kultur-og-fritid/sarpsborg-svommehall/",
    title: "Sarpsborg kommune - Sarpsborg svømmehall",
    proof: { accessible: "kjøpt inn en handicap-heis, slik at svømmehallen er handicapvennlig" },
  }],
  ["no-ankerskogen-svommehall-og-idrettspark", {
    url: "https://www.ankerskogen.no/",
    title: "Ankerskogen | Svømmehall, badeland, treningssenter, spa- og velvære",
    proof: {
      sauna: "diverse badstuer, sildrende vann",
      gym: "et moderne treningssenter og egen spa",
      relaxArea: "egen spa og velværeavdeling er Ankerskogen"
    }
  }],
  ["no-aquarama", {
    url: "https://aquarama.no/badeland",
    title: "Badeland - Aquarama",
    proof: {
      sauna: "SaltluftbadstuSanariumFinsk saunaDampbadstu"
    }
  }],
  ["no-ardalshallen", {
    url: "https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
    title: "Basseng Årdalshallen - Årdal kommune",
    heading: "Basseng Årdalshallen",
    proof: {
      divingTower: "Stupetårn 3 og 5 meter"
    }
  }],
  ["no-asnes-svommehall", {
    url: "https://www.asnes.kommune.no/tjenester/kultur-idrett-og-fritid/asnes-svommehall/",
    title: "Åsnes svømmehall - Åsnes kommune",
    heading: "Åsnes svømmehall",
    proof: {
      classes: "Kun vannaerobics. Se lenger ned"
    }
  }],
  ["no-atlanterhavsbadet", {
    url: "https://www.atlanterhavsbadet.no/",
    title: "Velkommen til Atlanterhavsbadet - Atlanterhavsbadet",
    heading: "Velkommen til Atlanterhavsbadet",
    proof: {
      relaxArea: "Voksentid i velværeavdeling"
    }
  }],
  ["no-barduhallen-svommehall", {
    website: "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/",
    alternateWebsite: "https://www.bardu.kommune.no/barduhallen.533378.no.html",
    url: "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/",
    replaces: "https://www.bardu.kommune.no/barduhallen.533378.no.html",
    title: "Barduhallen - Bardu kommune", heading: "Barduhallen",
    checks: ["Barduhallen idretts- og svømmehall"],
    proof: {
      gym: "svømmehall, styrketreningsrom, spinningrom",
    },
  }],
  ["no-barentsbadet", {
    url: "https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/",
    title: "Barentsbadet - Sør-Varanger kommune",
    heading: "Barentsbadet",
    proof: {
      sauna: "svømmebasseng, badstuer, garderobeanlegg",
      hotTub: "sklier, stupebrett, boblebad og kafe",
      cafe: "I kafeen får du kjøpt varme og kalde drikker"
    }
  }],
  ["no-bybadet", {
    url: "https://bybadet.no/",
    title: "Bybadet | Badeland",
    heading: "Åpningstider",
    proof: {
      hotTub: "familiebad, boblebad, barnebasseng",
      divingTower: "sklier, stupetårn, aktivitetsbasseng",
      cafe: "treningsbasseng, café og deilig sydentemperatur",
      classes: "Vi har nå opprettet nye svømmekurs",
      babysim: "Babysvømming er en utrolig kjekk opplevelse"
    }
  }],
  ["no-drammensbadet", {
    url: "https://drammensbadet.no/",
    title: "Bad, trening og velvære på Drammensbadet",
    heading: "Velkommen til Drammensbadet",
    proof: {
      gym: "velværeavdeling og treningssenter.",
      classes: "Svømmekurs for barnDrammen svømmeklubb",
      divingTower: "vannsklier, stupetårn, velværeavdeling",
      relaxArea: "velværeavdeling og treningssenter."
    }
  }],
  ["no-elverum-svommehall", {
    url: "https://www.elverum.kommune.no/vare-tjenester/kultur-idrett-og-fritid/svommehallen/",
    title: "Elverum svømmehall - Elverum kommune",
    heading: "Elverum svømmehall",
    proof: {
      classes: "Les mer om svømmekurs og påmelding på Elverum svømmings nettside",
      divingTower: "med åpent stupetårn i den ene delen"
    }
  }],
  ["no-frolandia-bad", {
    url: "https://www.froland.kommune.no/frolandia/",
    title: "Frolandia",
    heading: "Bad og trening ⭐ Velkommen!",
    proof: {
      cafe: "priser, bassenger, kafé, butikk"
    }
  }],
  ["no-fron-badeland", {
    url: "https://fronbadeland.no/",
    title: "Fron Badeland - Fron Badeland",
    heading: "Velkommen tilFron Badeland",
    proof: {
      cafe: "Kafé Å svømme er fysisk krevende",
      babysim: "I perioder tilbyr vi babysvømming",
      divingTower: "klatrevegg, stupetårn og vannsklie",
      relaxArea: "Hos oss finner du en egen velværeavdeling"
    }
  }],
  ["no-fyresdal-symjehall", {
    url: "https://www.fyresdal.kommune.no/tenester/kultur-idrett-og-fritid/symjehall",
    title: "Symjehall - FYRESDAL KOMMUNE",
    heading: "Symjehall",
    proof: {
      sauna: "det er badstue i begge garderobane"
    }
  }],
  ["no-gaustadbadet", {
    url: "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/gaustadbadet-svoemmehall/",
    title: "Fredrikstad kommune - Gaustadbadet svømmehall",
    heading: "Gaustadbadet svømmehall",
    proof: {
      sauna: "Fasiliteter Stellebord Badstu Bassengheis",
      accessible: "Bassengheis Tilpasset bevegelseshemmede",
      classes: "Kongstensvømmerne er kursansvarlig i Kongstenbadet og Gaustadbadet"
    }
  }],
  ["no-grimstad-svommehall", {
    url: "https://www.grimstad.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/",
    title: "Grimstad svømmehall - Grimstad kommune",
    heading: "Grimstad svømmehall",
    proof: {
      sauna: "Badstuene er åpne torsdag og fredag",
      classes: "Svømmekurs og svømmeopplæringMer informasjon og påmelding"
    }
  }],
  ["no-gullbringbadet", {
    url: "https://www.gullbring.no/bad",
    title: "Gullbring Kulturhus| Bad",
    proof: {
      sauna: "Dusj/badstue: 50,-"
    }
  }],
  ["no-holmen-svommehall", {
    url: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/",
    title: "Holmen svømmehall | Asker kommune",
    heading: "Holmen svømmehall",
    proof: {
      sauna: "tørrbadstue i hver garderobe",
      gym: "treningsrom, sosialrom, kafe",
      cafe: "treningsrom, sosialrom, kafe"
    }
  }],
  ["no-horten-svommehall", {
    url: "https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/",
    title: "Horten svømmehall - Horten kommune",
    heading: "Horten svømmehall",
    proof: {
      sauna: "vannsklie og badstue.",
      gym: "for å benytte badstue og trimrom.",
      divingTower: "stupefasiliteter (1, 3 og 5 m)"
    }
  }],
  ["no-hovden-badeland", {
    url: "https://hovden.com/hovden-fjellbad",
    title: "Hovden Fjellbad | Hovden.com",
    proof: {
      sauna: "boblebad, badstue, dampbadstue og kaldkulp",
      hotTub: "boblebad, badstue, dampbadstue og kaldkulp",
      relaxArea: "I velværeavdelingen finner du boblebad",
      gym: "Hovden Treningssenter ligger i tilknytning til Hovden Fjellbad",
      cafe: "Fjellbad-kaféen har alt fra pizza",
      divingTower: "stupetårnet klart med 1, 3 og 5 meter"
    }
  }],
  ["no-hoyangerbadet", {
    url: "https://www.hoyanger.kommune.no/hoyangerbadet/",
    title: "Høyangerbadet - Høyanger",
    heading: "Høyangerbadet",
    proof: {
      sauna: "Unisex sauna, behald badekle på",
      divingTower: "Boblebenk Stupetårn"
    }
  }],
  ["no-jorekstad-fritidsbad", {
    url: "https://jorekstad.no/",
    title: "Jorekstad Fritidsbad | Badeland for hele familien",
    heading: "Jorekstad Bad",
    proof: {
      babysim: "Babysvømming (f.o.m 24.08.26)",
      classes: "Kurspåmelding, vanntrening og gavekort"
    }
  }],
  ["no-kjolnesbadet", {
    url: "https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
    title: "Svømmehall - Porsgrunn kommune",
    heading: "Svømmehall",
    betweenHeadings: [
      "Kjølnesbadet",
      "Svømmehallen på Stridsklev"
    ],
    proof: {
      sauna: "Badstue er åpen.",
      classes: "Vannaerobic kl. 17.30 – 18.15"
    }
  }],
  ["no-kongsbadet", {
    url: "https://www.kongsvinger.kommune.no/kultur-idrett-fritid/kongsbadet-svommehall/",
    title: "Kongsbadet (svømmehall) - Kongsvinger kommune",
    heading: "Kongsbadet (svømmehall)",
    proof: {
      sauna: "Du finner terapibasseng, badstuer, solarium",
      hotTub: "Babybasseng Boblebad Vannsklie",
      cafe: "Svømmekurs Kiosk/Kafé",
      classes: "Solarium Svømmekurs Kiosk/Kafé",
      babysim: "Babysvøm \"Vannvettene\"",
      divingTower: "Stupetårn i tre høyder Terapibasseng",
      accessible: "Rampe for rullestolbrukere og ribbevegg, 2 stk handikapgarderober"
    }
  }],
  ["no-kvinabadet", {
    url: "https://kvinabadet.no/",
    title: "Kvinabadet",
    heading: "Kvinabadet",
    proof: {
      hotTub: "innendørs- og utendørs boblebad",
      sauna: "boblebad, badstue og stupetårn",
      divingTower: "stupetårn med 5 meter, 3 meter og 1 meter",
      relaxArea: "kaldkulp som står i vår velværeavdeling",
      cafe: "Badet har egen kiosk/kafe"
    }
  }],
  ["no-leknes-svommehall", {
    url: "https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/",
    title: "Lofoten Arena svømmehall - Vestvågøy kommune",
    heading: "Lofoten Arena svømmehall",
    proof: {
      cafe: "Her finner du også kafé og idrettshaller"
    }
  }],
  ["no-lustrabadet", {
    url: "https://www.lustrabadet.no/",
    title: "Lustrabadet",
    proof: {
      relaxArea: "velværeavdeling med grotte, varmebasseng"
    }
  }],
  ["no-mjosbadet", {
    url: "https://www.ringsaker.kommune.no/tjenester/kultur-natur-og-fritid/idrett-og-friluftsliv/svommebasseng/mjosbadet-i-brumunddal",
    title: "Mjøsbadet i Brumunddal - Ringsaker kommune",
    heading: "Velkommen til Mjøsbadet!",
    proof: {
      sauna: "Mjøsbadet har to separate badstuer",
      classes: "Svømmekurs i Mjøsbadet arrangeres av Hamar",
      babysim: "Babysvømming i Mjøsbadet arrangeres av Elins babysvømming",
      accessible: "Anlegget har også egen bassengheis."
    }
  }],
  ["no-moldebadet", {
    url: "https://www.moldebadet.no/",
    title: "Moldebadet",
    proof: {
      cafe: "Moldebadet Café",
      classes: "Kurs på MoldebadetSvømmeskole for barn",
      babysim: "Svømmeskole for barnBabysvømmingLivredningskurs"
    }
  }],
  ["no-nordlysbadet", {
    url: "https://www.nordlysbadet.no/",
    title: "Hjem - Nordlysbadet",
    heading: "Sosiale Medier",
    proof: {
      sauna: "flere basseng, badstuer, vannsklie",
      gym: "Vi huser også treningssenteret Feel24",
      cafe: "kafé i tørt og vått miljø"
    }
  }],
  ["no-orklandbadet", {
    url: "https://www.orklandbadet.no/",
    title: "Folkehelsesenter | Orklandbadet | Trøndelag",
    heading: "Velkommen til Orklandbadet",
    proof: {
      sauna: "åtte bassenger, badstuer og sklie",
      gym: "huser Orklandbadet treningssenter"
    }
  }],
  ["no-ostfoldbadet", {
    url: "https://ostfoldbadet.no/",
    title: "Østfoldbadet | Badeland midt i Askim sentrum",
    proof: {
      cafe: "Åpningstider café Mandag"
    }
  }],
  ["no-ringeriksbadet", {
    url: "https://ringeriksbadet.no/",
    title: "Ringeriksbadet - Ringeriksbadet",
    heading: "Ringeriksbadet",
    proof: {
      classes: "Delta på vannaerobic eller svømmekurs for både barn og voksne",
      babysim: "baby- og småbarnssvømming hos Ringeriksbadet"
    }
  }],
  ["no-risenga-svommehall", {
    url: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/",
    title: "Risenga svømmehall | Asker kommune",
    heading: "Risenga svømmehall",
    proof: {
      divingTower: "varmtvannsbasseng, stupetårn og klatrevegg"
    }
  }],
  ["no-roa-bad", {
    url: "https://www.roabadet.no/",
    title: "Home - Røabadet - Badeland & Velvære",
    heading: "DIN NÆRMESTE SYDENFERIE! VI HAR ÅPENT 362 DAGER I ÅRET!",
    proof: {
      sauna: "velværeavdeling, badstuer, varmekulper",
      relaxArea: "velværeavdeling, badstuer, varmekulper",
      classes: "gruppetimer og svømmekurs er Røabadet"
    }
  }],
  ["no-roykenbadet", {
    url: "https://www.roykenbadet.no/",
    title: "Svømmehall & Treningssenter | Røykenbadet | Asker",
    heading: "Røykenbadet - Bygdas møteplass",
    proof: {
      classes: "Påmelding til svømmekurs har åpnet",
      babysim: "Ønsker du plass på babysvømming kan du sende e-post til svommekurs@roykenbadet.no"
    }
  }],
  ["no-skien-fritidspark", {
    url: "https://skienfritidspark.no/",
    title: "Alt på ett sted! | Skien Fritidspark",
    heading: "Skien Fritidspark",
    proof: {
      sauna: "inngang til velvære med badstuer, boblebad",
      hotTub: "inngang til velvære med badstuer, boblebad"
    }
  }],
  ["no-sor-aurdal-folkebad", {
    url: "https://www.sor-aurdal.kommune.no/tjenester/kultur-idrett-og-fritid/sor-aurdal-folkebad-svommehallen/",
    title: "Sør-Aurdal folkebad - Sør-Aurdal kommune",
    proof: {
      sauna: "inkludert badstue.Bassenget har maksimal kapasitet"
    }
  }],
  ["no-sor-odal-svommehall", {
    url: "https://www.sor-odal.kommune.no/kultur-idrett-fritid/idrett-og-aktivitetstilbud/svommehallen/",
    title: "Svømmehallen - Sør-Odal kommune",
    proof: {
      sauna: "åpnet for alle, badstu for damer"
    }
  }],
  ["no-stinta-svommehall", {
    url: "https://www.arendal.kommune.no/tjenester/kultur-og-fritid/idrettsanlegg/svommehaller-og-basseng/stinta-svommehall/",
    title: "Stinta svømmehall - Arendal kommune",
    heading: "Stinta svømmehall",
    proof: {
      sauna: "med 25 meters basseng og badstue."
    }
  }],
  ["no-stridsklevhallen", {
    url: "https://www.porsgrunn.kommune.no/kultur-idrett-fritid-og-frivillighet/idrett/svoemmehall/",
    title: "Svømmehall - Porsgrunn kommune",
    heading: "Svømmehall",
    betweenHeadings: [
      "Svømmehallen på Stridsklev",
      "Priser"
    ],
    proof: {
      sauna: "Badstue er åpen!",
      classes: "Vanngymnastikk kl. 16.15 – 17.00"
    }
  }],
  ["no-sunnmorsbadet-fosnavag-as", {
    url: "https://www.sunnmorsbadet.no/",
    title: "HEIM | Sunnmørsbadet",
    proof: {
      hotTub: "barnebasseng, boblebad, sklier, kafé",
      cafe: "barnebasseng, boblebad, sklier, kafé",
      babysim: "BABYSYMJINGOppstart: 19. januar. 2027"
    }
  }],
  ["no-sykkylven-svommehall", {
    url: "https://www.sykkylven.kommune.no/tenester/kultur-idrett-og-friluftsliv/idrett-og-friluftsliv/idrettsanlegg/sykkylven-symjehall/",
    title: "Sykkylven symjehall - Sykkylven kommune",
    proof: {
      sauna: "19:15 - 21:00 (sauna)"
    }
  }],
  ["no-tonsberg-svommehall", {
    url: "https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/tonsberg-svommehall/",
    title: "Tønsberg svømmehall - Tønsberg kommune",
    heading: "Tønsberg svømmehall",
    proof: {
      sauna: "Badstua stenger kl. 08.40",
      classes: "Vannaerobic Hver onsdag"
    }
  }],
  ["no-totenbadet", {
    url: "https://www.totenbadet.no/",
    title: "Totenbadet | badeland | Badelandveien 74 2833 Raufoss",
    heading: "TOTEN BADET",
    proof: {
      sauna: "velvære i badstuer og massasjebad",
      hotTub: "velvære i badstuer og massasjebad",
      classes: "Vi har babysvømming og svømmekurs!",
      babysim: "Vi har babysvømming og svømmekurs!",
      gym: "holde formen vedlike i vårt trimrom"
    }
  }],
  ["no-tromsobadet", {
    url: "https://www.tromsobadet.no/",
    title: "Tromsøbadet – badeland, svømmehall og utebasseng i Tromsø",
    heading: "Badeland, svømmehall og badstue i Tromsø",
    proof: {
      classes: "Svømmekurs med ledige plasser Påmeldingen er åpen"
    }
  }],
  ["no-tropicana-badeland", {
    url: "https://pers.no/tropicana-badeland/",
    title: "Tropicana Badeland – Pers Hotell",
    proof: {
      hotTub: "i boblebadet kan du synke ned i varmen",
      cafe: "Tropicana Kiosken. Her er det salg av enkel varmmat, is, snacks og diverse drikke.",
      relaxArea: "Palmehagen er stedet for deg som ønsker å koble av i rolige omgivelser."
    }
  }],
  ["no-tynset-svommehall", {
    url: "https://www.tynset.kommune.no/tjenester/kultur-fritid-og-turistinformasjon/idrett-og-mosjon/svommehallen/",
    title: "Svømmehallen - Tynset kommune",
    proof: {
      sauna: "BADSTU DagKlokkeslettBadstuTirsdager"
    }
  }],
  ["no-ueneshallen", {
    url: "https://www.flekkefjord.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettsanlegg/svommehall/",
    title: "Svømmehall - Flekkefjord kommune",
    heading: "Svømmehall",
    proof: {
      sauna: "Svømmehall - badstue enkeltbillett",
      gym: "Svømmehall og styrkerom - halvårskort"
    }
  }],
  ["no-vennesla-svommehall", {
    url: "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/",
    title: "Svømmehall - Vennesla kulturhus",
    heading: "Svømmehall",
    proof: {
      sauna: "boblebad, badstue og mye mer",
      hotTub: "boblebad, badstue og mye mer",
      cafe: "Kafé med godt utvalg og butikk med badeutstyr"
    }
  }],
  // Municipality audit, Alstahaug through Bærum.
  ["no-folkebadet-hemnes", {
    website: "https://www.aurskog-holand.kommune.no/innhold/kultur-idrett-fritid/folkebad/",
    url: "https://www.shiul.no/folkebadet",
    title: "SHIUL FOLKEBADET",
    proof: {
      sauna: "BADSTUE PÅ FREDAGER."
    }
  }],
  ["no-folkebadet-hemnes", {
    website: "https://www.aurskog-holand.kommune.no/innhold/kultur-idrett-fritid/folkebad/",
    url: "https://www.shiul.no/svomming-voksne",
    title: "Svømmekurs for voksne | SHIUL",
    proof: {
      classes: "Sted: Bråte skole Svømmekurs for voksne"
    }
  }],
  ["no-hovden-badeland", {
    website: "https://hovden.com/hovden-fjellbad",
    url: "https://hovden.com/hovden-fjellbad/faq",
    title: "FAQ - Hovden Fjellbad | Hovden.com",
    heading: "FAQ - Hovden Badeland",
    proof: {
      accessible: "Du kan låne en egen rullestol i plast som kan rulles ut i bassenget."
    }
  }],
  ["no-risenga-svommehall", {
    website: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/",
    url: "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/fakta-om-anlegget/",
    title: "Om Risenga svømmeanlegg | Asker kommune",
    heading: "Om Risenga svømmeanlegg",
    proof: {
      sauna: "Tørrbadstu og dampbadstu",
      hotTub: "Boblebad (37 grader)"
    }
  }],
  ["no-roykenbadet", {
    website: "https://www.roykenbadet.no/",
    url: "https://www.roykenbadet.no/trening",
    title: "Trening | Røykenbadet",
    heading: "Røykenbadets treningssenter",
    proof: {
      gym: "Røykenbadets treningssenter"
    }
  }],
  ["no-roykenbadet", {
    website: "https://www.roykenbadet.no/",
    url: "https://www.roykenbadet.no/kafeteria",
    title: "Kafeteria | Røykenbadet",
    heading: "velkommen til vår kafeteria",
    proof: {
      cafe: "Kafeteriaen har ca 20 sitteplasser i hyggelige omgivelser i resepsjonsområdet"
    }
  }],
  ["no-romskog-spa", {
    url: "https://romskogspa.no/dagspa/",
    title: "Spa-pakker | Rømskog Hotell Spa & Resort",
    heading: "Spa-pakker",
    proof: {
      sauna: "steambadstu • tradisjonell sauna",
      hotTub: "Ute har vi jacuzzi og en varmkulp"
    }
  }],
  ["no-barduhallen-svommehall", {
    website: "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/",
    alternateWebsite: "https://www.bardu.kommune.no/barduhallen.533378.no.html",
    url: "https://www.bardu.kommune.no/tjenester/kultur-idrett-og-fritid/barduhallen/fasiliteter/",
    replaces: "https://www.bardu.kommune.no/offentlig-bading.543611.no.html",
    title: "Fasiliteter - Bardu kommune", heading: "Fasiliteter",
    checks: ["Barduhallen ligger 2 km nord for Setermoen sentrum", "Hovedbasseng:25 meter x 12,5 meter"],
    proof: {
      sauna: "3 basseng, garderober, HC-toaletter, badstuer, billettkontor",
      accessible: "4 dusjer, 4 toaletter, god adkomst til svømmehall",
      divingTower: "Stupetårn:3 meter, 5 meter",
      cafe: "KafeteriaAreal:Lengde: 19 meter, bredde: 10 meterSitteplasser:50 stk",
    },
  }],
  ["no-hotel-norge-pool-spa", {
    url: "https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa",
    title: "The Pool & Spa | Scandic Hotels",
    heading: "The Pool & Spa",
    proof: {
      sauna: "a heated pool, sauna, cold shower, steam bath",
      gym: "free access to our ultra-modern fitness room",
      relaxArea: "a wonderful relaxation area with daybeds"
    }
  }],
  ["no-vannkanten-badeland", {
    website: "https://vestkantenopplevelser.no/badeland",
    url: "https://vestkantenopplevelser.no/svommekurs",
    title: "Svømmekurs i Bergen for barn og voksne | Vestkanten Opplevelser",
    heading: "Svømmekurs",
    proof: {
      classes: "svømmekurs for barn og voksne på ulike nivåer",
      babysim: "Vi har babysvømming som gir en trygg og positiv introduksjon til vann"
    }
  }],
  ["no-osbadet", {
    website: "https://www.osbadet.no/",
    url: "https://www.osbadet.no/fasiliteter",
    title: "Fasiliteter | Osbadet",
    proof: {
      sauna: "Ei badstove i kvar garderobe.",
      hotTub: "BoblebadKapasitet 10 personar.",
      cafe: "Kafeområde med sal av kioskvarer og varmmat.",
      accessible: "rullestolrampe og sitjebenk med boblar",
      divingTower: "startpallar og 1 m, 3 m og 5 m stup."
    }
  }],
  ["no-osbadet", {
    website: "https://www.osbadet.no/",
    url: "https://www.osbadet.no/kurs-og-opplevelser",
    title: "Kurs og opplevelser | Osbadet",
    proof: {
      classes: "Crawl-kurs for vaksne",
      babysim: "Babysvømming nybegynnerkurs"
    }
  }],
  ["no-nordlandsbadet", {
    website: "https://bodospektrum.no/nordlandsbadet/",
    url: "https://bodospektrum.no/nordlandsbadet/basseng-og-fasiliteter/bassengoversikt/terapibassenget/",
    replaces: "https://bodospektrum.no/nordlandsbadet/bassengoversikt/terapibassenget/",
    title: "Terapibassenget - Bodø spektrum", heading: "Terapibassenget",
    proof: {
      accessible: "Bassenget har en bassengheis som gjør det enklere for personer med nedsatt bevegelsesevne",
    },
  }],
  // Municipality audit, Drammen through Grimstad.
  ["no-bolgen-badebyen-drobak", {
    website: "https://bolgenbad.no/",
    url: "https://bolgenbad.no/bolgen-bad/",
    title: "Bølgen bad - bad for alle | Bølgen bad & aktivitetssenter | Drøbak",
    heading: "Bad og basseng på Bølgen",
    proof: {
      accessible: "rampe og heis for rullestol.",
      relaxArea: "Badet har behagelige velværeområder"
    }
  }],
  ["no-drammensbadet", {
    website: "https://drammensbadet.no/",
    url: "https://drammensbadet.no/velvaere/",
    title: "Velvære - Drammensbadet",
    heading: "Velvære på Drammensbadet",
    proof: {
      sauna: "tørrbadstue, dampbadstue og infrarød badstue",
      hotTub: "boblebad, kaldkulp, tørrbadstue"
    }
  }],
  ["no-drammensbadet", {
    website: "https://drammensbadet.no/",
    url: "https://drammensbadet.no/praktisk-informasjon/tilgjengelighet/",
    title: "Tilgjengelighet - Drammensbadet",
    heading: "Tilgjengelighet",
    proof: {
      accessible: "rullestolramper til bassengene"
    }
  }],
  ["no-eknes-svommehall", {
    url: "https://drammensbadet.no/eknes-svommehall/",
    title: "Eknes Svømmehall - Drammensbadet",
    heading: "Eknes Svømmehall",
    proof: {
      classes: "Fredag – kl 11.30 – 12.15 Vanngymnastikk"
    }
  }],
  ["no-kongstenbadet", {
    url: "https://www.fredrikstad.kommune.no/tjenester/idrett-aktivitet-og-friluftsliv/svoemmehaller/kongstenbadet-svoemmehall/",
    title: "Fredrikstad kommune - Kongstenbadet svømmehall",
    heading: "Kongstenbadet svømmehall",
    proof: {
      classes: "Aquagym i den grunne delen av lekebanen"
    }
  }],
  ["no-frolandia-bad", {
    website: "https://www.froland.kommune.no/frolandia/",
    url: "https://www.froland.kommune.no/frolandia/trening/fasiliteter/",
    title: "Frolandia Trening - Frolandia",
    heading: "Frolandia Trening",
    proof: {
      gym: "Ved Froland IdrettsAnlegg finner du Treningssenter og Frisklivssentral."
    }
  }],
  ["no-frolandia-bad", {
    website: "https://www.froland.kommune.no/frolandia/",
    url: "https://www.froland.kommune.no/frolandia/bad/fasiliteter/stupetarn/",
    title: "Stupetårn - Frolandia",
    heading: "Stupetårn",
    proof: {
      divingTower: "I Frolandia har vi tre stupetårn med 1, 3 og 5 meters stupebrett."
    }
  }],
  ["no-frolandia-bad", {
    website: "https://www.froland.kommune.no/frolandia/",
    url: "https://www.froland.kommune.no/frolandia/bad/kurs-og-aktiviteter/crawl/",
    title: "Lyst til å lære crawl? - Frolandia",
    heading: "Lyst til å lære crawl?",
    proof: {
      classes: "Crawlkurset passer for deg over 18 år som kan svømme"
    }
  }],
  ["no-frolandia-bad", {
    website: "https://www.froland.kommune.no/frolandia/",
    url: "https://www.froland.kommune.no/frolandia/bad/kurs-og-aktiviteter/babysvomming/",
    title: "Babysvømming - Frolandia",
    heading: "Babysvømming",
    proof: {
      babysim: "Babysvømming NybegynnerVideregående"
    }
  }],
  ["no-svommehallen-gol", {
    url: "https://gol.kommune.no/meny/kultur-fritid-og-aktivitet/offentleg-bading/",
    title: "Offentleg bading (Symjehallen) - Gol kommune",
    heading: "Offentleg bading (Symjehallen)",
    proof: {
      sauna: "Det er 1 badstove i kvar garderobe."
    }
  }],
  // Municipality audit, Hábmer through Indre Fosen.
  ["no-ankerskogen-svommehall-og-idrettspark", {
    website: "https://www.ankerskogen.no/",
    url: "https://www.ankerskogen.no/svommehall/",
    title: "Ankerskogen svømmehall | Ankerskogen",
    proof: {
      babysim: "Ankerskogen arrangerer babysvømming for de aller minste",
      classes: "Babysvømming og svømmekurs Vi har kurs for ulike aldersgrupper"
    }
  }],
  ["no-ankerskogen-svommehall-og-idrettspark", {
    website: "https://www.ankerskogen.no/",
    url: "https://www.ankerskogen.no/kafeen/",
    title: "Spise og drikke på Ankerskogen | Ankerskogen",
    heading: "Spise og drikke i Ankerskogen",
    proof: {
      cafe: "Ankerskogen kafé Noe for enhver smak i kafeen vår"
    }
  }],
  ["no-grottebadet", {
    website: "https://grottebadet.no/",
    url: "https://grottebadet.no/svommeskole/babysvomming/",
    title: "Babysvømming - Grottebadet",
    proof: {
      babysim: "Babysvømming (fra 3 mnd)",
      classes: "svømmekurs for voksne"
    }
  }],
  ["no-fyri-pool-club", {
    url: "https://fyrinorway.com/pool-club/",
    title: "Pool Club in Hemsedal | Fýri Resort",
    verifyProof: true,
    heading: "Fýri Resort Pool Club",
    proof: {
      sauna: "Heated pools, sauna, and 35°C water",
      relaxArea: "a sauna, a relaxation room, and music playing"
    }
  }],
  ["no-sunnmorsbadet-fosnavag-as", {
    website: "https://www.sunnmorsbadet.no/",
    url: "https://www.sunnmorsbadet.no/fasilitetar",
    title: "FASILITETAR | Sunnmørsbadet",
    heading: "FASILITETAR",
    proof: {
      sauna: "Klassisk badstue.",
      divingTower: "5-metaren, er der stupetårn."
    }
  }],
  ["no-sunnmorsbadet-fosnavag-as", {
    website: "https://www.sunnmorsbadet.no/",
    url: "https://www.sunnmorsbadet.no/opningstider",
    title: "OPNINGSTIDER | Sunnmørsbadet",
    proof: {
      classes: "09:30 - 10:15 • vassgymnastikk"
    }
  }],
  ["no-ringeriksbadet", {
    website: "https://ringeriksbadet.no/",
    url: "https://ringeriksbadet.no/fasiliteter/badstu-og-garderober/",
    title: "Badstu og garderober - Ringeriksbadet",
    heading: "Badstu og garderober",
    proof: {
      sauna: "fellesbadstue på hele 15 m²",
      accessible: "handicap-garderobe med et godt utvalg av assisterende hjelpemidler"
    }
  }],
  ["no-ringeriksbadet", {
    website: "https://ringeriksbadet.no/",
    url: "https://ringeriksbadet.no/fasiliteter/bassengene/",
    title: "Bassengene - Ringeriksbadet",
    heading: "Bassengene",
    proof: {
      divingTower: "et 5 meter høyt stupetårn"
    }
  }],
  ["no-holmestrand-svommehall", {
    url: "https://www.holmestrandif.no/svomming/",
    title: "Svømming - Holmestrand IF",
    proof: {
      sauna: "Badstu 40 kr",
      classes: "Voksen svøm Svømmekurs og Trim for voksne"
    }
  }],
  ["no-bakkenteigen-svommehall", {
    url: "https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold",
    title: "SSN Studentidrettssenter Vestfold - SSN",
    proof: {
      gym: "Med treningssenter, padelbane og svømmehall på campus"
    }
  }],
  ["no-hoyangerbadet", {
    website: "https://www.hoyanger.kommune.no/hoyangerbadet/",
    url: "https://www.hoyanger.kommune.no/hoyangerbadet/fasilitetar/utebasseng.27793.aspx",
    title: "Utebasseng - Høyanger",
    heading: "Utebasseng",
    proof: {
      cafe: "anna godt ein får kjøpt i kaféen."
    }
  }],
  // Municipality audit, Indre Østfold through Lier.
  ["no-ostfoldbadet", {
    website: "https://ostfoldbadet.no/",
    url: "https://ostfoldbadet.no/badeland/",
    title: "Badeland | Askim, Østfold | Landets beste | Østfoldbadet",
    proof: {
      sauna: "badstue, steambadstue og kaldkulp",
      hotTub: "boblebad, utendørs massasjebad",
      divingTower: "fire stupebrett/plattformer i ulike høyder"
    }
  }],
  ["no-ostfoldbadet", {
    website: "https://ostfoldbadet.no/",
    url: "https://ostfoldbadet.no/treningssenter/",
    title: "Treningssenter Askim | I vann eller på land | Østfoldbadet",
    heading: "Ditt nye treningssenter (Askim / Østfold)",
    proof: {
      gym: "Østfoldbadet har eget treningssenter"
    }
  }],
  ["no-ostfoldbadet", {
    website: "https://ostfoldbadet.no/",
    url: "https://ostfoldbadet.no/kurs/",
    title: "Våre svømmekurs med godkjente instruktører | Østfoldbadet",
    proof: {
      babysim: "babysvømmingskurs – småbarnssvømming",
      classes: "svømmekurs for barn – svømmekurs for voksne"
    }
  }],
  ["no-kragero-resort-spa", {
    website: "https://www.krageroresort.no/en/spa-2/",
    url: "https://www.krageroresort.no/spa",
    title: "Spa og velvære | Kragerø Resort",
    heading: "Tid til åsenke skuldrene",
    proof: {
      gym: "Spa-inngang inkluderer tilgang til spa og treningsrom",
      sauna: "der du har sittet i dampbadstuen",
      cafe: "Spa-baren er åpen kl. 15:00–21:00."
    }
  }],
  ["no-aquarama", {
    website: "https://aquarama.no/badeland",
    url: "https://aquarama.no/badeland/fasiliteter",
    title: "Fasiliteter - Aquarama Badeland",
    proof: {
      relaxArea: "nyt velværeområdet i Aquarama Bad"
    }
  }],
  ["no-aquarama", {
    website: "https://aquarama.no/badeland",
    url: "https://aquarama.no/badeland/mat-og-drikke",
    title: "Mat og drikke - Aquarama Badeland",
    proof: {
      cafe: "kafeen ved resepsjonen."
    }
  }],
  ["no-aquarama", {
    website: "https://aquarama.no/badeland",
    url: "https://aquarama.no/badeland/idrettsbasseng",
    title: "Idrettsbasseng - Aquarama Badeland",
    proof: {
      divingTower: "stupetårn og brett i flere høyder"
    }
  }],
  ["no-aquarama", {
    website: "https://aquarama.no/badeland",
    url: "https://aquarama.no/kurs/babysvomming-0-2",
    title: "Babysvømming - Kurs - Aquarama",
    heading: "Babysvømming",
    proof: {
      babysim: "Opplev babysvømming på Aquarama i Kristiansand!"
    }
  }],
  ["no-aquarama", {
    website: "https://aquarama.no/badeland",
    url: "https://aquarama.no/kurs/vanngymnastikk",
    title: "Vanngymnastikk - Kurs - Aquarama",
    heading: "Vanngymnastikk",
    proof: {
      classes: "Vanngymnastikk er en skånsom og effektiv treningsform i vann"
    }
  }],
  ["no-badelandet-i-dyreparken", {
    url: "https://www.dyreparken.no/badelandet/",
    title: "Badelandet | Dyreparken",
    heading: "En hel øy med badegøy!",
    proof: {
      hotTub: "plaskebasseng, klatrevegg, boblebad og sklier",
      accessible: "Rullestoler kan trilles ut i inneområdet via Dønningen"
    }
  }],
  ["no-atlanterhavsbadet", {
    website: "https://www.atlanterhavsbadet.no/",
    url: "https://www.atlanterhavsbadet.no/opplevelser/gruppetrim-i-varmebassenget/",
    title: "Gruppetrim i varmebassenget - Atlanterhavsbadet",
    heading: "Gruppetrim i varmebassenget",
    proof: {
      classes: "Alle er velkommen til vår gruppe i varmebassenget"
    }
  }],
  ["no-atlanterhavsbadet", {
    website: "https://www.atlanterhavsbadet.no/",
    url: "https://www.atlanterhavsbadet.no/opplevelser/stupeanlegg/",
    title: "Stupeanlegg - Atlanterhavsbadet",
    heading: "Stupeanlegg",
    proof: {
      divingTower: "Plattform på 3 og 5 meters høyde"
    }
  }],
  ["no-atlanterhavsbadet", {
    website: "https://www.atlanterhavsbadet.no/",
    url: "https://www.atlanterhavsbadet.no/opplevelser/felles-tepedarium-finsk-badstu/",
    title: "Felles Tepedarium / Finsk Badstu - Atlanterhavsbadet",
    heading: "Felles Tepedarium / Finsk Badstu",
    proof: {
      sauna: "Finsk Badstu er en del av velværeavdelingen"
    }
  }],
  ["no-atlanterhavsbadet", {
    website: "https://www.atlanterhavsbadet.no/",
    url: "https://www.atlanterhavsbadet.no/opplevelser/boblebad/",
    title: "Boblebad - Atlanterhavsbadet",
    heading: "Boblebad",
    proof: {
      hotTub: "Boblebadet er en del av familieavdelingen"
    }
  }],
  ["no-norefjell-velvaere-spa", {
    website: "https://www.norefjellskiogspa.no/apningstider/",
    url: "https://www.norefjellskiogspa.no/spa/",
    title: "Spa - Norefjell Ski & Spa",
    heading: "Spa",
    proof: {
      hotTub: "Boblebad ute og inne",
      sauna: "Finsk sauna– IR sauna"
    }
  }],
  ["no-hardangerbadet", {
    website: "https://www.hardangerbadet.no/",
    url: "https://www.hardangerbadet.no/ta-deg-eit-hardangerbad/",
    title: "Ta deg eit Hardangerbad - Hardangerbadet",
    proof: {
      accessible: "Ein kan nytta heis for enkel tilgang til bassenget"
    }
  }],
  ["no-hardangerbadet", {
    website: "https://www.hardangerbadet.no/",
    url: "https://www.hardangerbadet.no/om-hardangerbadet/basseng-og-treningsrom/",
    title: "Fasilitetar - Hardangerbadet",
    heading: "Om bassenga og treningsrommet",
    proof: {
      divingTower: "stupetårnet. Her kan du hoppe og stupe frå 1 eller frå 3 meter."
    }
  }],
  ["no-hardangerbadet", {
    website: "https://www.hardangerbadet.no/",
    url: "https://www.hardangerbadet.no/trening/",
    title: "Trening - Hardangerbadet",
    heading: "Trening",
    proof: {
      gym: "Hardangerbadet har eit lyst og moderne treningsrom"
    }
  }],
  ["no-kvinabadet", {
    website: "https://kvinabadet.no/",
    url: "https://kvinabadet.no/aktiviteter/babysvomming/",
    title: "Babysvømming - Kvinabadet",
    heading: "Babysvømming",
    proof: {
      babysim: "Kvinesdal Svømmeklubb tilbyr både babysvømming (0-2 år) og småbarnsvømming (2-3 år)."
    }
  }],
  ["no-farris-bad", {
    url: "https://farrisbad.no/en/day-packages",
    title: "Day Packages - Experience a Day of Wellness | Farris Bad",
    heading: "Day Packages",
    proof: {
      sauna: "atmospheric saunas, hot baths, steam baths",
      gym: "entrance to spa/gym",
      relaxArea: "wellness smoothie in the spa lounge",
      cafe: "dinner dish at Seaside Lounge &Foodbar"
    }
  }],
  ["no-farrishallen", {
    url: "https://www.larvik.kommune.no/kultur-idrett-og-frivillighet/idrettsanlegg-og-svoemmehaller/farrishallen/",
    title: "Farrishallen - Larvik kommune",
    heading: "Farrishallen",
    proof: {
      sauna: "Morgensvøm/ badstubad"
    }
  }],
  ["no-tronderhallen", {
    url: "https://www.levangerarena.no/aktiviteter/svomming-bading/",
    title: "Svømming - Levanger Arena",
    proof: {
      babysim: "Babysvømming - videregående (8-12 måneder)"
    }
  }],
  ["no-tronderhallen", {
    website: "https://www.levangerarena.no/aktiviteter/svomming-bading/",
    url: "https://www.levangerarena.no/kafe/",
    title: "Kafé & butikk - Levanger Arena",
    heading: "Kafé og butikk i Trønderhallen",
    proof: {
      cafe: "Kafé og butikk i Trønderhallen"
    }
  }],
  ["no-ostfoldbadet", {
    website: "https://ostfoldbadet.no/",
    url: "https://ostfoldbadet.no/badeland/varmtvannsbasseng/",
    title: "Varmtvannsbasseng | Trening og rehabilitering| Østfoldbadet",
    proof: {
      accessible: "En stolheis for funksjonshemmede"
    }
  }],
  ["no-ostfoldbadet", {
    website: "https://ostfoldbadet.no/",
    url: "https://ostfoldbadet.no/badeland/velvaerebad/",
    title: "Velværebad | Badeland for alle aldre | Østfoldbadet",
    proof: {
      relaxArea: "Østfoldbadet har en rekke tilbud innenfor velværebad."
    }
  }],
  ["no-kvinabadet", {
    website: "https://kvinabadet.no/",
    url: "https://kvinabadet.no/informasjon/innhold-i-badet/",
    title: "Innhold i badet - Kvinabadet",
    heading: "Innhold i badet",
    proof: {
      accessible: "egen heis som gjør at man lett kan komme ut i vannet"
    }
  }],
  // Municipality audit, Lillehammer through Namsos.
  ["no-jorekstad-fritidsbad", {
    website: "https://jorekstad.no/",
    url: "https://jorekstad.no/bassengomradene/",
    title: "Bassengområdene - Jorekstad Fritidsbad Lillehammer",
    heading: "Bassengområdene",
    proof: {
      divingTower: "stupetårn på 1, 3 og 5 meter",
      cafe: "kiosk med alt fra brus og kioskvarer til enklere varme retter"
    }
  }],
  ["no-jorekstad-fritidsbad", {
    website: "https://jorekstad.no/",
    url: "https://jorekstad.no/treningssenter/",
    title: "Treningssenter - MOVA JOREKSTAD - Jorekstad Fritidsbad Lillehammer",
    heading: "Treningssenter – MOVA JOREKSTAD",
    proof: {
      gym: "treningssenteret MOVA Jorekstad"
    }
  }],
  ["no-lustrabadet", {
    website: "https://www.lustrabadet.no/",
    url: "https://www.lustrabadet.no/fasilitetar",
    title: "Fasilitetar — Lustrabadet",
    proof: {
      divingTower: "Stupetårn Tårnet har følgande satsar",
      sauna: "Badstova Klassisk sauna",
      hotTub: "Varmekulp 39 grader, massasjedyser"
    }
  }],
  ["no-lustrabadet", {
    website: "https://www.lustrabadet.no/",
    url: "https://www.lustrabadet.no/kafe",
    title: "Kafé — Lustrabadet",
    proof: {
      cafe: "I kaféen vår har me eit godt utval"
    }
  }],
  ["no-sorlandsbadet", {
    website: "https://sorlandsbadet.no/",
    url: "https://sorlandsbadet.no/aktiviteter-og-fasiliteter/vanntrening",
    title: "Vanntrening – Sørlandsbadet",
    proof: {
      classes: "Hydrohex – virtuell vanntrening"
    }
  }],
  ["no-sorlandsbadet", {
    website: "https://sorlandsbadet.no/",
    url: "https://sorlandsbadet.no/trening",
    title: "Trening – Sørlandsbadet",
    proof: {
      gym: "På Sørlandsbadet Trening finner du et treningsstudio"
    }
  }],
  ["no-sorlandsbadet", {
    website: "https://sorlandsbadet.no/",
    url: "https://sorlandsbadet.no/aktiviteter-og-fasiliteter/familieaktiviteter",
    title: "Familieaktiviteter – Sørlandsbadet",
    proof: {
      divingTower: "utfordre seg selv i stupetårnet",
      hotTub: "et avslappende boblebad"
    }
  }],
  ["no-sorlandsbadet", {
    website: "https://sorlandsbadet.no/",
    url: "https://sorlandsbadet.no/aktiviteter-og-fasiliteter/velvaere",
    title: "Velvære – Sørlandsbadet",
    proof: {
      relaxArea: "Velværeavdelingen vår er en fredelig oase",
      sauna: "vår badstue og dampbadstue",
      babysim: "bassenget reservert for babysvømming"
    }
  }],
  ["no-sorlandsbadet", {
    website: "https://sorlandsbadet.no/",
    url: "https://sorlandsbadet.no/aktiviteter-og-fasiliteter/kafe-butikk",
    title: "Kafé og butikk – Sørlandsbadet",
    proof: {
      cafe: "Kafeen er et naturlig samlingspunkt for påfyll av mat og drikke"
    }
  }],
  ["no-sorlandsbadet", {
    website: "https://sorlandsbadet.no/",
    url: "https://sorlandsbadet.no/aktiviteter-og-fasiliteter/garderober",
    title: "Garderober – Sørlandsbadet",
    proof: {
      accessible: "en egen HC-garderobe som er universelt utformet"
    }
  }],
  ["no-bo-sommerland", {
    website: "https://www.sommarland.no/",
    url: "https://www.sommarland.no/se-og-gjore/hva-du-kan-gjore/spise",
    title: "Spis godt i parken | Sjekk utvalget | Bø Sommarland",
    heading: "Spise",
    proof: {
      cafe: "Ta en titt på spisestedene våre og sjekk ut utvalget."
    }
  }],
  ["no-gullbringbadet", {
    website: "https://www.gullbring.no/bad",
    url: "https://www.gullbring.no/kafe",
    title: "Gullbring Kulturanlegg | Kafe",
    proof: {
      cafe: "Foruten en kafé og kiosk er det også resepsjonen i Gullbring"
    }
  }],
  ["no-gullbringbadet", {
    website: "https://www.gullbring.no/bad",
    url: "https://www.gullbring.no/trening",
    title: "Gullbring Kulturanlegg | Trening",
    heading: "Gullbring Trening",
    proof: {
      gym: "leier lokaler i Gullbring Kulturhus. Treningssenteret"
    }
  }],
  ["no-furumo-svommehall", {
    website: "https://furumo-svommehall.no/",
    url: "https://furumo-svommehall.no/kursaktiviteter/babysvomming/",
    title: "Babysvømming - Furumo Svømmehall",
    proof: {
      babysim: "Babysvømming er en trivelig vannaktivitet for barn"
    }
  }],
  ["no-furumo-svommehall", {
    website: "https://furumo-svommehall.no/",
    url: "https://furumo-svommehall.no/trening-i-vann/",
    title: "Trening i vann - Furumo Svømmehall",
    proof: {
      classes: "Trening til musikk i varmt vann, 45 min"
    }
  }],
  ["no-furumo-svommehall", {
    website: "https://furumo-svommehall.no/",
    url: "https://furumo-svommehall.no/om-oss-2/",
    title: "Om oss - Furumo Svømmehall",
    proof: {
      accessible: "Rullestolrampe. 34°C i vannet.",
      hotTub: "Boblebad til 7 personer",
      sauna: "Badstuer både i tilknytning til damedusj og herredusj",
      cafe: "Kiosk med salg av enkel mat, is og drikke."
    }
  }],
  ["no-moldebadet", {
    website: "https://www.moldebadet.no/",
    url: "https://www.moldebadet.no/bassengene-vare/velvarebassenget/",
    title: "Velværebassenget - Moldebadet",
    proof: {
      relaxArea: "Velværebassenget er laget for ro, avslapning og velvære."
    }
  }],
  ["no-moldebadet", {
    website: "https://www.moldebadet.no/",
    url: "https://www.moldebadet.no/bassengene-vare/boblebadet/",
    title: "Boblebadet - Moldebadet",
    proof: {
      hotTub: "nyt det varme vannet i vårt boblebad."
    }
  }],
  ["no-moldebadet", {
    website: "https://www.moldebadet.no/",
    url: "https://www.moldebadet.no/bassengene-vare/torrbadstue/",
    title: "Tørrbadstue - Moldebadet",
    proof: {
      sauna: "Vi tilbyr badstuer både i dame- og herregarderobene."
    }
  }],
  ["no-moldebadet", {
    website: "https://www.moldebadet.no/",
    url: "https://www.moldebadet.no/bassengene-vare/idrettsbassenget/",
    title: "Idrettsbassenget - Moldebadet",
    proof: {
      divingTower: "flere svømmebaner og stupetårn"
    }
  }],
  ["no-moldebadet", {
    website: "https://www.moldebadet.no/",
    url: "https://www.moldebadet.no/bassengene-vare/tilpasset-garderobe/",
    title: "Tilpasset garderobe - Moldebadet",
    proof: {
      accessible: "tilrettelagte garderobefasiliteter"
    }
  }],
  ["no-riviera-pool-wellness", {
    website: "https://hotelriviera.no/en/day-spa",
    url: "https://hotelriviera.no/en/pool-wellness",
    title: "Rooftop Pool & Wellness Club - Hotel Riviera",
    heading: "Rooftop Pool &Wellness Club",
    proof: {
      sauna: "warmth of the saunas",
      hotTub: "relax in the hot tubs",
      gym: "changing rooms, gym, treatment rooms",
      cafe: "outdoor bar and terrace",
      relaxArea: "wellness facilities, lounge areas and a bar"
    }
  }],
  ["no-polarbadet", {
    website: "https://www.polarbadet.no/",
    url: "https://www.polarbadet.no/badelandet",
    replaces: "https://www.polarbadet.no/",
    title: "Badelandet | Polarbadet", heading: "Opplev badelandet",
    proof: {
      sauna: "tyrkisk dampbad og tradisjonell badstue",
      hotTub: "boblebad inne og ute",
      accessible: "universelt utformet, med HC-garderobe",
      divingTower: "Svøm i 25-metersbassenget eller prøv stupetårnet.",
    },
  }],
  ["no-polarbadet", {
    website: "https://www.polarbadet.no/",
    url: "https://www.polarbadet.no/kafe",
    replaces: "https://www.polarbadet.no/kafe/",
    title: "Bølgen Kafé | Polarbadet", heading: "Bølgen Kafé",
    proof: {
      cafe: "Ta en pause i kafeen ved resepsjonen",
    },
  }],
  ["no-polarbadet", {
    website: "https://www.polarbadet.no/",
    url: "https://www.polarbadet.no/kurs-og-aktiviteter",
    replaces: "https://www.polarbadet.no/kurs-og-aktiviteter/",
    title: "Kurs og aktiviteter | Polarbadet", heading: "Kurs og aktiviteter",
    proof: {
      classes: "Bli trygg i vannVoksne · 7 kursdager",
      babysim: "Babysvømming0–6 måneder · 10 kursdager",
    },
  }],
  ["no-oasen-svomme-og-miljosenter", {
    website: "https://namsos.kommune.no/oasen-namsos/",
    url: "https://namsos.kommune.no/oasen-namsos/om-oasen/",
    title: "Om Oasen - Oasen Namsos",
    proof: {
      sauna: "KaldvasstampBadstu",
      hotTub: "VannsklieBoblebad"
    }
  }],
  // Municipality audit, Nannestad through Oslo.
  ["no-krakstad-svommehall", {
    url: "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Krakstad-bad/",
    title: "Nordre Follo kommune - Kråkstad bad",
    heading: "Kråkstad bad",
    proof: {
      classes: "Publikumsbad og svømmekursKråkstad IL"
    }
  }],
  ["no-langhusbadet", {
    url: "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/",
    title: "Nordre Follo kommune - Langhusbadet",
    heading: "Langhusbadet",
    proof: {
      cafe: "en kiosk med minglearealer ved hovedinngangen"
    }
  }],
  ["no-sofiemyrhallen", {
    url: "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/",
    title: "Nordre Follo kommune - Sofiemyr svømmehall",
    heading: "Sofiemyr svømmehall",
    proof: {
      accessible: "egne garderober for personer med funksjonsnedsettelser"
    }
  }],
  ["no-the-well", {
    website: "https://thewell.no/en/spa/your-spa-visit/prices-and-opening-hours/",
    url: "https://thewell.no/en/about-the-well/faq/",
    title: "FAQ – Frequently Asked Questions About Spa, Hotel & Stay | The Well | The Well",
    heading: "FAQ",
    proof: {
      sauna: "Access to 15 saunas and steam baths",
      hotTub: "cold plunge pools, jacuzzis and outdoor pools",
      relaxArea: "Access to indoor and outdoor relaxation areas",
      accessible: "Can wheelchair users visit The Well? Yes."
    }
  }],
  ["no-the-well", {
    website: "https://thewell.no/en/spa/your-spa-visit/prices-and-opening-hours/",
    url: "https://thewell.no/en/food-beverage/",
    title: "Food & Beverage at The Well | Mori, Brasserie & Bar | Culinary Spa Experience | The Well",
    heading: "Food & Beverage",
    proof: {
      cafe: "Mori is The Well’s modern Asian restaurant"
    }
  }],
  ["no-orklandbadet", {
    website: "https://www.orklandbadet.no/",
    url: "https://www.orklandbadet.no/avdelinger/orklandbadet",
    title: "Orklandbadet",
    heading: "Orklandbadet",
    proof: {
      accessible: "egen rullestolrampe som gjør det mulig for alle å komme lett i vannet"
    }
  }],
  ["no-orklandbadet", {
    website: "https://www.orklandbadet.no/",
    url: "https://www.orklandbadet.no/avdelinger/gomle-kafeteria",
    title: "Gomle kafeteria",
    heading: "Gomle kafeteria",
    proof: {
      cafe: "kafe/restaurant Gomle i Orklandbadet"
    }
  }],
  ["no-orklandbadet", {
    website: "https://www.orklandbadet.no/",
    url: "https://www.orklandbadet.no/kurs",
    title: "KURS | Orklandbadet",
    heading: "KURS",
    proof: {
      classes: "informasjon om svømmekurs i Orklandbadet"
    }
  }],
  ["no-boler-bad", {
    website: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/boler-bad/",
    url: "https://www.lsvk.no/svommeopplaering3/kursbasseng/",
    title: "Basseng – LAMBERTSETER SVØMMEKLUBB",
    heading: "Våre svømmeskolebasseng",
    proof: {
      classes: "Bøler bad Bølerlia 3, 0691 Oslo Se kart for Bøler bad"
    }
  }],
  ["no-frognerbadet", {
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/frognerbadet/",
    title: "Frognerbadet - Svømmehaller i Oslo - Oslo kommune",
    heading: "Frognerbadet",
    proof: {
      accessible: "Tilpassede garderoberRullestolvennlig området",
      divingTower: "StupetårnHøyder 1, 3, 5, 7 og 10 meter"
    }
  }],
  ["no-furuset-bad", {
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/furuset-bad/",
    title: "Furuset bad - Svømmehaller i Oslo - Oslo kommune",
    heading: "Furuset bad",
    proof: {
      gym: "Treningsstudio Mova (for medlemmer)"
    }
  }],
  ["no-holmlia-bad", {
    website: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/holmlia-bad/",
    url: "https://www.lsvk.no/svommeopplaering3/kursbasseng/",
    title: "Basseng – LAMBERTSETER SVØMMEKLUBB",
    heading: "Våre svømmeskolebasseng",
    proof: {
      classes: "Holmlia bad Holmlia Senter vei 34, 1255 Oslo Se kart for Holmlia bad"
    }
  }],
  ["no-lambertseter-bad", {
    website: "https://www.lsvk.no/publikumsbading-2/",
    url: "https://www.lsvk.no/svommeopplaering3/kursbasseng/",
    title: "Basseng – LAMBERTSETER SVØMMEKLUBB",
    heading: "Våre svømmeskolebasseng",
    proof: {
      classes: "Våre svømmeskolebasseng Lambertseter bad Langbølgen 24, 1155 Oslo"
    }
  }],
  ["no-manglerud-bad", {
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/manglerud-bad/",
    title: "Manglerud bad - Svømmehaller i Oslo - Oslo kommune",
    heading: "Manglerud bad",
    proof: {
      hotTub: "BoblebadTemperatur: 36 grader",
      accessible: "Heis på bakkeplan for å komme inn på anleggetDusjstoler i dusjeneHC-heis"
    }
  }],
  ["no-montebello-bad-og-trim", {
    url: "https://montebellobad.no/",
    title: "Montebello Bad og Trim : et tilbud til deg som vil holde kroppen i form",
    proof: {
      gym: "treningsapparater, badstuer og dusjfasiliteter",
      sauna: "badstuer og dusjfasiliteter",
      classes: "arrangeres det ukentlige kurs i vannaerobic hos oss."
    }
  }],
  ["no-romsas-bad", {
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/romsas-bad/",
    title: "Romsås bad - Svømmehaller i Oslo - Oslo kommune",
    heading: "Romsås bad",
    proof: {
      accessible: "2 frittstående HC-garderober med dusjstoler"
    }
  }],
  ["no-roa-bad", {
    website: "https://www.roabadet.no/",
    url: "https://www.roabadet.no/svommekurs/",
    title: "Svømmekurs - Røabadet - Badeland & Velvære",
    heading: "SvømmekursRøabadet",
    proof: {
      babysim: "enten det er babysvømming eller barnesvømming."
    }
  }],
  ["no-stovner-bad", {
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/stovner-bad/",
    title: "Stovner bad - Svømmehaller i Oslo - Oslo kommune",
    heading: "Stovner bad",
    proof: {
      hotTub: "Boblebad36 grader",
      cafe: "kafeen heter Græb Stovner."
    }
  }],
  ["no-sorenga-sjobad", {
    url: "https://www.oslo.kommune.no/natur-kultur-og-fritid/tur-og-friluftsliv/badeplasser/sorenga-sjobad",
    title: "Sørenga sjøbad - Badeplasser - Oslo kommune",
    heading: "Sørenga sjøbad",
    proof: {
      divingTower: "stupetårn, utedusjer, HC-toalett"
    }
  }],
  ["no-vestkantbadet", {
    url: "https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",
    title: "Basseng og badstue",
    heading: "VestkantbadetBasseng & Sauna",
    proof: {
      sauna: "svømming og finsk sauna"
    }
  }],
  ["no-vestkantbadet", {
    website: "https://www.sommerrohouse.com/vestkantbadet/bath-wellness/",
    url: "https://www.sommerrohouse.com/vestkantbadet/",
    title: "Velvære hos Sommerro | Et komplett velværeparadis i Oslo",
    heading: "VESTKANT­BADET",
    proof: {
      gym: "VestkantbadetGym Vår 400 m2 store gym"
    }
  }],
];

// Before the December redesign, the dated holiday programme and pool
// amenities shared the homepage. Preserve its exact historical edition.
export const polarPreviousPages = [
  {
    url: "https://www.polarbadet.no/",
    title: "Polarbadet - Bardufoss Badeland | Norges Mest Moderne Badeland",
    proof: {
      sauna: "tyrkisk dampbadstue og tradisjonell badstue",
      hotTub: "boblebad både inne og ute",
      accessible: "universelt utformet, med både HC-garderobe",
      divingTower: "stupetårn, idrettsbasseng, terapibasseng"
    }
  },
  {
    website: "https://www.polarbadet.no/",
    url: "https://www.polarbadet.no/kafe/",
    title: "Bølgen Kafé | Polarbadet",
    heading: "Mat og drikke i koselige omgivelser",
    proof: {
      cafe: "Kafeens åpningstider"
    }
  },
  {
    website: "https://www.polarbadet.no/",
    url: "https://www.polarbadet.no/kurs-og-aktiviteter/",
    title: "Kurs og aktiviteter | Polarbadet",
    heading: "Lær å svømme trygt med profesjonelle instruktører",
    proof: {
      classes: "Svømmekurs for alle aldre",
      babysim: "BabysvømmingGi babyen din en fantastisk start"
    }
  },
];
