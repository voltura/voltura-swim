import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Current venue-bound source images visually inspected in memory; only immutable source
// digests are retained. The photographs establish ordinary seating, not separate spa lounges.
export const currentPhotoSeatingDossiers160=[
  {
    "facilityId": "actic-uppsala-centralbadet",
    "sectionId": "actic-uppsala-centralbadet",
    "destination": [
      "Actic Centralbadet Uppsala",
      "Actic",
      "0380",
      "Actic Centralbadet Uppsala",
      "S:t Persgatan 4",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/",
    "url": "https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/",
    "title": "Bad på Actic Uppsala Centralbadet - Simning & avkoppling",
    "canonical": "",
    "proof": "På Actic Uppsala Centralbadet kombineras träning och avkoppling i en vacker miljö med utsikt över centrala Uppsala.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/Actic_centralbadet_bassang.jpg",
    "alt": "Träna och simma på Actic Centralbadet i Uppsala",
    "bytes": 766897,
    "digest": "08e915c86b38658c9cd61de0a33b55c1fce675c66e5d39af211f431a963458f7",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.uaf.se/hyresfastigheter/st-persgatan-2-4",
        "S:t Persgatan 2-4 - UAF - Uppsala Akademiförvaltning",
        "",
        "Centralbadet byggdes 1912 som ett exklusivt badhus med många badmöjligheter"
      ]
    ],
    "guidance": "Actics officiella bild visar flera liggstolar, bord och stolar vid motionsbassängen. Uppgiften avser vanlig möblerad sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "askims-simhall",
    "sectionId": "askims-simhall",
    "destination": [
      "Askims simhall",
      "Göteborgs Stad",
      "1480",
      "Askims simhall",
      "Gärdesvägen 5",
      "indoor",
      false
    ],
    "website": "https://goteborg.se/askimssimhall",
    "url": "https://goteborg.se/wps/portal/enheter/askims-simhall",
    "title": "Askims simhall - Göteborgs Stad",
    "canonical": "https://goteborg.se/wps/portal?uri=gbglnk%3a2015530171015",
    "proof": "Här finns en 25-metersbassäng och en grundare undervisningsbassäng.",
    "photo": "https://goteborg.se/dx/api/dam/v1/collections/b8895ba2-c20b-4fff-a697-270fef1e29c3/items/ba15bd71-1e93-4150-9f49-6b6e15b66a53/renditions/37bfe977-8117-4ab1-9e2c-dee3c42fa0fa?binary=true",
    "alt": "Bassäng med stilla vatten. I bakgrunden syns glasfönster och en till bassäng bakom.",
    "bytes": 27579,
    "digest": "9ab138b75644f65014b77d4ede15be4dc0b4a8ad2bc3ff3e918510af7d85298e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.brucestudios.com/studio/askims-simhall-393",
        "Askims simhall | Bruce Studios",
        "https://www.brucestudios.com/studio/askims-simhall-393",
        "Gärdesvägen 5, 436 51 Hovås, Sweden"
      ],
      [
        "https://goteborg.se/wps/portal/enheter/askims-simhall/infor-ditt-besok/sa-funkar-det-hos-oss",
        "Så funkar det hos oss - Askims simhall - Göteborgs Stad",
        "https://goteborg.se/wps/portal?uri=gbglnk%3a20251113141827686",
        "Du kan även ta med dig egen fika som du kan äta antingen i simhallen eller till höger om receptionen."
      ]
    ],
    "guidance": "Göteborgs Stads aktuella bassängbild visar en bänk vid undervisningsbassängen. Kommunen anger dessutom att egen fika får ätas i simhallen eller vid receptionen. Uppgiften avser befintlig simhalls vanliga sittyta, inte den nya planerade simhallen eller en separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "arena-skovde",
    "sectionId": "arena-skovde-barnbassang",
    "destination": [
      "Arena Skövde",
      "Skövde kommun",
      "1496",
      "Barnbassäng",
      "Egnells väg 1",
      "indoor",
      false
    ],
    "website": "https://www.arenaskovde.se/bad--simning/barnbassang/",
    "url": "https://www.arenaskovde.se/bad--simning/barnbassang/",
    "title": "Barnbassäng",
    "canonical": "",
    "proof": "Barnbassäng Om barnbassängen Öppettider",
    "photo": "https://www.arenaskovde.se/globalassets/kakelblocksbilder/1170x350px/1170x350px_barnbassang1_2204.png",
    "alt": "Barnbassängen",
    "bytes": 810369,
    "digest": "a10350ee3bd2c758e740edf4147036451f204d20b1c6a80a640187d9c644b079",
    "mime": "image/png",
    "photoAttr": "src",
    "other": [
      [
        "https://www.arenaskovde.se/bad--simning/barnbassang/om-barnbassangen/",
        "Om Barnbassängen",
        "",
        "Vår barnbassäng är anpassad för mindre barn med ett vattendjup på 70 cm till 90 cm."
      ],
      [
        "https://skovdess.web.sportadmin.se/start/?ID=74794",
        "Skövde Simsällskap — Skövde Simsällskap",
        "https://www.skovdess.com/",
        "Efter sportlovet 2027 kommer det att ske en del förändringar i vår verksamhet då Arena Skövde bad stänger för en omfattande renovering."
      ],
      [
        "https://www.arenaskovde.se/nyheter1/renovering-pa-arena-skovde/",
        "Renovering på Arena Skövde - besöksinformation",
        "",
        "22 februari 2027: Hela Arena Skövde Bad stänger för renovering"
      ]
    ],
    "guidance": "Arena Skövdes aktuella bild av den tidigare undervisningsbassängen, nu Barnbassäng, visar flera stolar vid bassängen. Uppgiften gäller denna sektion före den aviserade helrenoveringsstängningen den 22 februari 2027, inte separat spa eller andra bassänger.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-02-21"
  },
  {
    "facilityId": "badhuset-kaskad",
    "sectionId": "badhuset-kaskad",
    "destination": [
      "Badhuset Kaskad",
      "Marks kommun",
      "1463",
      "Badhuset Kaskad",
      "Varbergsvägen 4",
      "indoor",
      false
    ],
    "website": "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badhuset-kaskad",
    "url": "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badhuset-kaskad",
    "title": "Badhuset Kaskad | Marks kommun",
    "canonical": "https://www.mark.se/uppleva-och-gora/bad-idrott-och-friluftsliv/badhuset-kaskad",
    "proof": "Ett badhus som passar alla åldrar – här kan du simma, träna, leka, koppla av i bubbelpoolen, fika och fira med ett plaskande roligt badkalas.",
    "photo": "https://www.mark.se/images/200.5066d17419ddcab88001a5ae/1777555490318/(2)%20IMG_8117.jpg",
    "alt": "Vattengympa i bassängen",
    "bytes": 79710,
    "digest": "473319601fc9735303a54f36636342ff2ca1da89ef3886ef5a8e5c9c4780585f",
    "mime": "image/jpeg",
    "photoAttr": "data-src",
    "other": [
      [
        "https://swimtec.se/projekt/badhuset-kaskad/",
        "Badhuset Kaskad – Swimtec",
        "https://swimtec.se/projekt/badhuset-kaskad/",
        "ytterligare en 25 meters bassäng och en varmbassäng med höj-och sänkbar botten."
      ]
    ],
    "guidance": "Marks kommuns aktuella bild av vattengympa på Kaskad visar en lång bänk vid bassängen. Kommunen anger också möjlighet till fika. Uppgiften avser vanlig sittyta vid inomhusbadet, utan att ange en viss terapibassäng eller separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "gih-badet",
    "sectionId": "gih-badet",
    "destination": [
      "GIH-badet",
      "Stockholms stad",
      "0180",
      "GIH-badet",
      "Drottning Sofias Väg 20",
      "indoor",
      false
    ],
    "website": "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
    "url": "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
    "title": "GIH-badet - Stockholms stad",
    "canonical": "https://motionera.stockholm/trana-gymma-simma/gih-badet/",
    "proof": "GIH-badet erbjuder bland annat motionssimning, lek, simskola, vattengymnastik och hopp från 1-meters och 3-meters sviktbrädor",
    "photo": "https://motionera.stockholm/optimized/c2x1_medium/siteassets/motionera-simma-och-trana/simhallar/gih-badet/gih-badet.jpg?format=jpeg",
    "alt": "En av GIH-badets bassänger.",
    "bytes": 159924,
    "digest": "0740de959b476e76130ac7c296cba6c8f83d6fb449866f4600a7d728ed0473af",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.akademiskahus.se/campus--fastigheter/stockholm/campus-gih/",
        "Campus GIH | Akademiska Hus",
        "",
        "På campus finns GIH-badet, en gemensam sim- och rekreationshall för både GIH och allmänheten."
      ]
    ],
    "guidance": "Stockholms Stads officiella bassängbild visar fasta trappstegsformade sittplatser längs en långsida och stolar vid de motsatta fönstren. Uppgiften avser vanlig sittyta och läktare i simhallen, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T13:56:30Z",
    "validTo": "2027-06-30"
  },

  {
    "facilityId": "hannabadet",
    "sectionId": "hannabadet",
    "destination": [
      "Hannabadet",
      "Markaryds kommun",
      "0767",
      "Hannabadet",
      "Hannabadsvägen 2",
      "indoor",
      false
    ],
    "website": "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html",
    "url": "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html",
    "title": "Hannabadet - Markaryd",
    "canonical": "https://www.markaryd.se/sidor/uppleva-och-gora/bad/hannabadet.html",
    "proof": "Hannabadet i Markaryd är en välkomnande mötesplats för bad, lek och motion.",
    "photo": "https://www.markaryd.se/images/200.44f414b916699f299a98224f/1540751330136/(2)%20Hannabadet.JPG",
    "alt": "Bild",
    "bytes": 134916,
    "digest": "e47c3190ae54798a98c32a213a11a79fdbf66c85c20ce2eaa86fbd2a8471f1cd",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.markarydssimsallskap.se/trana-med-oss/",
        "Träna med oss – Markaryds simsällskap",
        "https://www.markarydssimsallskap.se/trana-med-oss/",
        "Hannabadet i Markaryd"
      ]
    ],
    "guidance": "Markaryds kommuns aktuella besöksartikel visar stolar vid motionsbassängen, längs bassängdäckets ena sida. Uppgiften avser vanlig sittyta vid inomhusbadet, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "herrljunga-sportcenter",
    "sectionId": "herrljunga-sportcenter",
    "destination": [
      "Herrljunga Sportcenter",
      "Herrljunga kommun",
      "1466",
      "Herrljunga Sportcenter",
      "Östra Parkgatan",
      "indoor",
      false
    ],
    "website": "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana",
    "url": "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana",
    "title": "Simma och träna - Herrljunga kommun",
    "canonical": "https://www.herrljunga.se/uppleva-och-gora/simma-och-trana",
    "proof": "Det finns ett trevligt café med enklare förtäring samt ett gym med möjlighet till gruppträning.",
    "photo": "https://www.herrljunga.se/images/18.366b317d16393e904c17ef/1528791391907/Vimplar%20simhall",
    "alt": "",
    "bytes": 211520,
    "digest": "e4a289b2d58d3994a418c3d383780698c1a1eb8279eee17b5aeca8b2f6d09172",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://demo.vgregion.se/herrljunga/produkter/herrljunga-sportcenter/",
        "Herrljunga Sportcenter",
        "https://demo.vgregion.se/herrljunga/produkter/herrljunga-sportcenter/",
        "Vattengymnastik, simskolor, babysim samt skolbad är några av de verksamheter som erbjuds i simhallen."
      ]
    ],
    "guidance": "Herrljunga kommuns aktuella simhallsbild visar flera röda stolar och bord vid bassängen. Kommunen anger dessutom ett café. Uppgiften avser vanlig besökssittyta i inomhusbadet, inte separat spaavdelning eller sporthallsläktare.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "hoforshallens-simhall",
    "sectionId": "hoforshallens-simhall",
    "destination": [
      "Hoforshallen simhall",
      "Hofors kommun",
      "2104",
      "Hoforshallen simhall",
      "Göklundsvägen 8",
      "indoor",
      false
    ],
    "website": "https://hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
    "url": "https://hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
    "title": "Hoforshallen Simhall - Hofors kommun",
    "canonical": "https://www.hofors.se/kultur--fritid/idrottsanlaggningar/hoforshallen-simhall.html",
    "proof": "Öppettider och priser i hoforshallen",
    "photo": "https://hofors.se/images/18.1134465318a404f36751662/1694674253952/interna+nyheter+start2.jpg",
    "alt": "Hofors kommun",
    "bytes": 491904,
    "digest": "223304d7cecc8ad6c34c04f51cb23b111d18277000e7d75e1c29f7355f298bf4",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://gastrikland.se/sv/hoforshallen",
        "Hoforshallen | Gästriklands besöksnäring",
        "https://gastrikland.se/sv/hoforshallen",
        "Förutom 25 m. inomhusbassäng, barnbassänger, bubbelpool och café"
      ]
    ],
    "guidance": "Hofors kommuns aktuella simhallsbild visar sittgrupper med stolar och bord vid motionsbassängen. Gästriklands besöksinformation bekräftar att café ingår i badanläggningen. Uppgiften avser vanlig sittyta i simhallen, inte separat spa eller sporthallens läktare.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "korsavads-simhall",
    "sectionId": "korsavads-simhall",
    "destination": [
      "Korsavads simhall",
      "Simrishamns kommun",
      "1291",
      "Korsavads simhall",
      "Backgatan 50",
      "indoor",
      false
    ],
    "website": "https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall",
    "url": "https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall",
    "title": "Korsavads simhall - Simrishamns kommun",
    "canonical": "https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall",
    "proof": "Korsavad simhall är inrymt i Korsavadshallen. Här finns en 25-meterssbassäng samt en undervisningsbassäng, båda inomhus.",
    "photo": "https://www.simrishamn.se/images/200.403166311a01f5f1aa81c2ca/1787552701193/Korsavadshallen_Simrishamn_fotograf_Kentaroo_Tryman.jpg",
    "alt": "Korsavads simhall. Fotograf  Kentaroo Tryman.",
    "bytes": 122125,
    "digest": "0064ec9dcdbe2719532a2a458e3132a3106826d53baa54bc6badfbbb9225a058",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.osterlensim.se/start/?ID=382898",
        "Föreningen Österlen-Sim — Mer om Österlen Sim",
        "https://www.osterlensim.se/start/?ID=382898",
        "Vår verksamhet bedrivs i Korsavads simhall i Simrishamn"
      ]
    ],
    "guidance": "Simrishamns kommuns aktuella namngivna bild av Korsavads simhall visar stolar vid den stora bassängens bortre del. Uppgiften avser vanlig sittyta i simhallen, inte en separat spaavdelning.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "kristiansborgsbadet",
    "sectionId": "kristiansborgsbadet",
    "destination": [
      "Kristiansborgsbadet",
      "Actic",
      "1980",
      "Kristiansborgsbadet",
      "Vallgatan 8",
      "indoor",
      false
    ],
    "website": "https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/",
    "url": "https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/",
    "title": "Gym & bad på Actic Kristiansborgsbadet - Träna och simma",
    "canonical": "",
    "proof": "Actic Västerås Kristiansborgsbadet erbjuder en komplett träningsupplevelse.",
    "photo": "https://www.actic.se/wp-content/uploads/2020/12/9032_Actic_Kristiansborgsbadet_ny-scaled.jpg",
    "alt": "",
    "bytes": 1340678,
    "digest": "1589fe62657c34400fcfb77946b981508767bf8b06a15d152e4aedd18f609f60",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.hemso.se/projekt/kristiansborgsbadet/",
        "Kristiansborgsbadet - Hemsö",
        "https://www.hemso.se/projekt/kristiansborgsbadet/",
        "Den 25 meter långa simbassängen, som på den djupaste delen var 3,8 meter, har grundats upp och är nu genomgående 1,4 meter djup."
      ]
    ],
    "guidance": "Actics aktuella bild av Kristiansborgsbadet visar fasta sittplatser i flera rader längs en långsida och liggstolar vid fönstren. Uppgiften gäller motionsbadets vanliga sittyta och läktare, inte det separat drivna romerska spaet.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "larslunda-simhall",
    "sectionId": "larslunda-simhall",
    "destination": [
      "Larslunda simhall",
      "Strängnäs kommun",
      "0486",
      "Larslunda simhall",
      "Arenavägen 10",
      "indoor",
      false
    ],
    "website": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall",
    "url": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall",
    "title": "Larslunda simhall - Strängnäs kommun",
    "canonical": "https://www.strangnas.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar/larslunda-simhall",
    "proof": "I direkt anslutning till entrén finns det ett kafé och möjlighet att sitta ner.",
    "photo": "https://www.strangnas.se/images/18.63c2878d19c47c88a1435b1d/1771238941106/mfp_55565cf6ffdc48789760db71a9922ca7_Larslunda+simhall_kaf%25C3%25A9_fotoLina%25C3%2596stling_1.jpg",
    "alt": "Bild från cafeterian i simhallen",
    "bytes": 373259,
    "digest": "ffdaa49c039e2ed717cd683ff115d6521f2ea7120c198d24ac3a99a9d845b73e",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://tarasljusdesign.se/projekt/larslunda-simhall",
        "Larslunda Simhall | Taras Ljusdesign",
        "https://tarasljusdesign.se/projekt/larslunda-simhall",
        "Larslunda Simhall i Strängnäs är en modern badanläggning med 25-metersbassäng"
      ]
    ],
    "guidance": "Strängnäs kommun anger möjlighet att sitta ner vid kaféet vid Larslunda simhalls entré. Den namngivna kommunbilden visar badgäster vid flera möblerade bord. Uppgiften avser vanlig besökssittyta vid caféet, inte separat spaavdelning.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "ljungandalens-bad-och-sport",
    "sectionId": "ljungandalens-bad-och-sport",
    "destination": [
      "Ljungandalens Bad & Sport",
      "Ånge kommun",
      "2260",
      "Ljungandalens Bad & Sport",
      "Badhusvägen 9",
      "indoor",
      false
    ],
    "website": "https://invanare.ange.se/uppleva-och-gora/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/ljungandalens-bad--sport.html",
    "url": "https://invanare.ange.se/uppleva-och-gora/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/ljungandalens-bad--sport.html",
    "title": "Ljungandalens Bad & Sport - Ånge kommun",
    "canonical": "https://invanare.ange.se/uppleva-och-gora/idrott-motion-och-friluftsliv/idrottsanlaggningar-och-hallar/ljungandalens-bad--sport.html",
    "proof": "Simhall med inomhusbad, 25 x 8 meter, småbarnspooler samt varmpool, trampoliner, rutschkana.",
    "photo": "https://invanare.ange.se/images/18.26cd2d8417c025238a5d6b09/1632989552440/Ljungandalens%20bad%20&%20sport.jpg",
    "alt": "Interiörbild badhuset.",
    "bytes": 118904,
    "digest": "0341f6e171756b3a29e1c1be80e1146ca7825dbd0802252d6a193d881f23660c",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.fritidsbanken.se/fritidsbank/ange/",
        "Ånge - Fritidsbanken",
        "",
        "Välkommen till Fritidsbanken Ånge som är beläget i Ljungadalens Bad&Sport i Fränsta."
      ]
    ],
    "guidance": "Ånge kommuns officiella bild av Ljungandalens badhus visar fasta sittplatser i flera nivåer och stolar vid motionsbassängen. Uppgiften gäller vanlig sittyta vid badet, inte en separat spaavdelning eller den angränsande sporthallen.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "hammarbadet",
    "sectionId": "hammarbadet",
    "destination": [
      "Hammarbadet",
      "Göteborgs Stad",
      "1480",
      "Hammarbadet",
      "Hammarkulletorget 63",
      "indoor",
      false
    ],
    "website": "https://goteborg.se/hammarbadet",
    "url": "https://goteborg.se/wps/portal/enheter/hammarbadet",
    "title": "Hammarbadet - Göteborgs Stad",
    "canonical": "https://goteborg.se/wps/portal?uri=gbglnk%3a201561105226",
    "proof": "Hammarbadet ligger på Hammarkulletorget.",
    "photo": "https://goteborg.se/dx/api/dam/v1/collections/80ba84bd-fa68-4023-b238-77e168ff6c5e/items/b362b289-cdfd-44be-bafe-ec7d054cece0/renditions/88a852ca-9c09-4ba2-a635-a958db1cdf41?binary=true",
    "alt": "Bassängen i Hammarbadet. Vattnet är stilla. I bakgrunden syns stora fönster och många växter längs dem.",
    "bytes": 22859,
    "digest": "9e3c8b7699e3b787476bee8556a5cb286b82b22e4b4e568cdeb1f2876b1c75ed",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.goteborg.com/guider/nordostra-goteborg",
        "Nordöstra Göteborg – kulturliv och vildmark",
        "https://www.goteborg.com/guider/nordostra-goteborg",
        "Hammarbadet i Hammarkullen är en vacker simhall med en bassäng för både vuxna och barn."
      ]
    ],
    "guidance": "Göteborgs Stads namngivna fotografi av Hammarbadets bassäng visar lång fast bänk längs fönstren med växter. Uppgiften avser ordinarie sittyta för badgäster under respektive tillträdesvillkor, inte en separat spaavdelning eller fri tillgång till bassängen.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  },
  {
    "facilityId": "karra-simhall",
    "sectionId": "karra-simhall",
    "destination": [
      "Kärra simhall",
      "Göteborgs Stad",
      "1480",
      "Kärra simhall",
      "Kärra Centrum 20",
      "indoor",
      false
    ],
    "website": "https://goteborg.se/karrasimhall",
    "url": "https://goteborg.se/wps/portal/enheter/karra-simhall",
    "title": "Kärra simhall - Göteborgs Stad",
    "canonical": "https://goteborg.se/wps/portal?uri=gbglnk%3a201552383235",
    "proof": "Kärra simhall ligger i Kärra centrum. Här kan du simträna, träna på gym och bada bastu.",
    "photo": "https://goteborg.se/dx/api/dam/v1/collections/c3d2852f-0720-4a67-a12d-c29f178feb3d/items/c6257325-e99d-4fc9-ae2c-c9e8734cd0cc/renditions/0f97d5f3-f530-43f2-9f67-575594ac0fb0?binary=true",
    "alt": "Bassängen i Kärra simhall sedd från ett hörn. I förgrunden syns en plint och handtag till trappan ner i bassängen. Vattnet är stilla.",
    "bytes": 23613,
    "digest": "dbd5e43c6081263212eca3d52cb35496131c3ba309157521f551e308f5c6184f",
    "mime": "image/jpeg",
    "photoAttr": "src",
    "other": [
      [
        "https://www.brucestudios.com/studio/karra-simhall-395",
        "Kärra simhall | Bruce Studios",
        "https://www.brucestudios.com/studio/karra-simhall-395",
        "Kärra centrum 20, 425 34 Hisings Kärra, Sweden"
      ]
    ],
    "guidance": "Göteborgs Stads aktuella bild av Kärra simhall visar fasta bänkar längs bassängdäckets vägg. Uppgiften avser vanlig sittyta vid badet, inte separat spaavdelning eller sporthallens läktare.",
    "checkedAt": "2027-01-02T14:04:30Z",
    "validTo": "2027-06-30"
  }

];
export const currentPhotoSeatingReviews160=currentPhotoSeatingDossiers160.map(({facilityId,sectionId,destination,website,url,proof,digest,guidance,checkedAt,validTo})=>({market:"se",facilityId,sectionId,key:"relaxArea",available:true,destination,website,url,proof,digest,guidance,checkedAt,validTo}));
export const isCurrentPhotoSeating160=url=>currentPhotoSeatingDossiers160.some(d=>d.url===url);
const invisible=($,n)=>n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
const absolute=(src,url)=>{try{return new URL(src,url).href}catch{return ""}};
function article(html,url,title,canonical,proof){
 const n=nordicPageFingerprint(html,url);
 if(n.title!==title||n.canonical!==canonical||!n.text.includes(proof))throw Error("Changed current seating venue identity or visible evidence");
 return n.text;
}
export function verifyCurrentPhotoSeating160(url,owner,others){
 const d=currentPhotoSeatingDossiers160.find(x=>x.url===url);
 if(!d||!Array.isArray(others)||others.length!==d.other.length)throw Error("Unknown current seating source");
 const $=load(owner);
 const n=$("img").filter((_,e)=>absolute($(e).attr(d.photoAttr),url)===d.photo);
 const base=$("base");
 // Göteborg's portal includes its own same-origin per-page routing base. The
 // exact root-relative DOM image must resolve to the pinned absolute image under it.
 const safeBase=base.length===0||(["askims-simhall","hammarbadet","karra-simhall"].includes(d.sectionId)&&base.length===1&&String(base.attr("href")).startsWith(d.url+"/!ut/p/")&&/^https:\/\/goteborg\.se\/wps\/portal\/enheter\/[a-z-]+\/!ut\/p\/z[01]\/[A-Za-z0-9_-]+\/$/u.test(base.attr("href")??"")&&String(n.attr("src")).startsWith("/dx/")&&absolute(n.attr("src"),base.attr("href"))===d.photo);
 if(!safeBase||$("meta[http-equiv=refresh i]").length||n.length!==1||(n.attr("alt")??"")!==d.alt||invisible($,n))throw Error("Changed current seating photo binding");
 const text=article(owner,url,d.title,d.canonical,d.proof);
 return [text,...d.other.map(([u,t,c,p],i)=>article(others[i],u,t,c,p))].join(" ");
}
export function verifiedCurrentPhotoBytes160(url,bytes){
 const d=currentPhotoSeatingDossiers160.find(x=>x.url===url);
 if(!d||!(bytes instanceof Uint8Array))throw Error("Unknown current seating photograph");
 const sig=d.mime==="image/jpeg"?bytes.subarray(0,3).join(",")==="255,216,255":bytes.subarray(0,8).join(",")==="137,80,78,71,13,10,26,10";
 if(bytes.byteLength!==d.bytes||!sig||createHash("sha256").update(bytes).digest("hex")!==d.digest)throw Error("Changed current seating photo bytes");
 return d.digest;
}
export async function readCurrentPhotoSeating160(url,fetchOfficial,fetchImpl=fetch){
 const d=currentPhotoSeatingDossiers160.find(x=>x.url===url);
 if(!d)throw Error("Unknown current seating source");
 const [own,...others]=await Promise.all([fetchOfficial(url),...d.other.map(([u])=>fetchOfficial(u))]);
 const text=verifyCurrentPhotoSeating160(url,own,others);
 const r=await fetchSourceResponse(d.photo,{redirect:"error",headers:{accept:d.mime},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==d.photo||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0]!==d.mime||(r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==d.bytes)){
  await r.body?.cancel();throw Error("Current seating photograph unavailable or changed");
 }
 return {digest:verifiedCurrentPhotoBytes160(url,await readSourceResponse(r,"bytes")),text};
}
