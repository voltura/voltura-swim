// Exact venue inventories and current image receipts; no source payloads retained.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
export const designatedPools153=[
  {
    "sectionId": "no-slatthaughallen",
    "website": "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    "witnesses": [
      {
        "url": "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
        "checkedAt": "2027-01-02T10:39:14.364Z",
        "digest": "4c07d7efe13cbb83cc0c4343d0ac441dafcf8fbd61ba1ee1b90e17b37359d7cd",
        "proof": "Current exact Slåtthaug public pool 25m depth 0.9–1.8m."
      },
      {
        "url": "https://pub.framsikt.net/planoverview/bergen/planoverview-po/content/data/planmetadata-cab31a02-62c1-4b86-ae39-aa5464679bf7/idrettsplan%202023-2027%20rullering%20av%20anleggsdelen.pdf#page=175",
        "checkedAt": "2027-01-02T10:40:14.670Z",
        "digest": "63187cd7c43a3a781fe01d2e0eef7d55fa1a148c34718b2747d5a36d29f413c1",
        "proof": "Comprehensive municipal inventory: exact Slåtthaughallen 25m training/competition pool, not diving category."
      },
      {
        "url": "https://www.bvsk.no/artikkel/fana-sparebank-cup-2025-svoemmefest-i-slaatthaughallen/",
        "checkedAt": "2027-01-02T10:41:23.721Z",
        "digest": "a2d5fac6d3b036b276d74430a55e59a68347e598660f150ac0c7a0c5a90019a6",
        "proof": "Exact 2025 swim event photo shows ordinary pool with no elevated diving platform."
      }
    ],
    "gallery": [
      {
        "url": "https://st-bergenvestsvoemmeklubb.nf.cdn.netflexapp.com/media/rc/856x482/1748415532/20250525t084737-fanacup-pa4-3608.jpg",
        "source": "https://www.bvsk.no/artikkel/fana-sparebank-cup-2025-svoemmefest-i-slaatthaughallen/",
        "bytes": 376340,
        "sha256": "7f40bcbf759740ead6184310376f32a4da082a338340e90d059e4fb799e0dfdb"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
        "guidance": "Bergen kommunes gjeldende publikumsside oppgir et 25 m basseng som er 0,9–1,8 m dypt. Kommunens idrettsplan kartlegger Slåtthaug som trenings-/konkurransebasseng; et bilde fra Fana Sparebank Cup 2025 viser det eksisterende ordinære bassenget uten fast hevet stupetårn. Gjelder ikke løyve til stuping fra bassengkanten. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://svom.no/svommehaller",
    "destination": [
      "Slåtthaughallen",
      "Bergen kommune",
      "4601",
      "Slåtthaughallen",
      "Slåtthaugvegen 142, 5222 Nesttun",
      "indoor",
      false
    ],
    "location": [
      60.3084016,
      5.3592117
    ],
    "pools": [
      [
        "Hovedbasseng",
        25
      ]
    ],
    "seedPools": [
      [
        "Hovedbasseng",
        25
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30",
    "depth": [
      0.9,
      1.8
    ]
  },
  {
    "sectionId": "no-stemmemyren-svommehall",
    "website": "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
    "witnesses": [
      {
        "url": "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
        "checkedAt": "2027-01-02T10:39:14.364Z",
        "digest": "4c07d7efe13cbb83cc0c4343d0ac441dafcf8fbd61ba1ee1b90e17b37359d7cd",
        "proof": "Current exact Stemmemyren public pool 25m depth 1–2m."
      },
      {
        "url": "https://pub.framsikt.net/planoverview/bergen/planoverview-po/content/data/planmetadata-cab31a02-62c1-4b86-ae39-aa5464679bf7/idrettsplan%202023-2027%20rullering%20av%20anleggsdelen.pdf#page=170",
        "checkedAt": "2027-01-02T10:40:14.670Z",
        "digest": "63187cd7c43a3a781fe01d2e0eef7d55fa1a148c34718b2747d5a36d29f413c1",
        "proof": "Comprehensive municipal inventory: exact Stemmemyren 25m training/competition pool, distinct from named diving facilities."
      },
      {
        "url": "https://www.bsc1908.com/artikler/bsc-blir-vertskap-for-stemmemyren/",
        "checkedAt": "2027-01-02T10:41:23.422Z",
        "digest": "c44cb6e6d2e4ac9f9328473b82ad5bac7fea4bbb6fe9e18628e75affd15a2086",
        "proof": "Local club official 2025 article names exact hall and shows ordinary pool with starting blocks and depth 2m."
      }
    ],
    "gallery": [
      {
        "url": "https://st-bergensvommeclub.nf.cdn.netflexapp.com/media/rc/1296x729/1754979805/309383774-5825935040784259-2270363880855844107-n.jpg",
        "source": "https://www.bsc1908.com/artikler/bsc-blir-vertskap-for-stemmemyren/",
        "bytes": 635026,
        "sha256": "a5c46767a48e81397cfa5dee038c4d2c7a1a4883d8c9481362f0d806e949c716"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller",
        "guidance": "Bergen kommunes gjeldende publikumsside oppgir et 25 m basseng som er 1–2 m dypt. Kommunens idrettsplan kartlegger Stemmemyren som trenings-/konkurransebasseng; Bergens Svømme Clubs bilde viser det eksisterende ordinære bassenget med startpaller og tribune, ikke fast hevet stupetårn. Gjelder ikke løyve til stuping fra bassengkanten. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://svom.no/svommehaller",
    "destination": [
      "Stemmemyren svømmehall",
      "Bergen kommune",
      "4601",
      "Stemmemyren svømmehall",
      "Øyjordsveien 2, 5038 Bergen",
      "indoor",
      false
    ],
    "location": [
      60.4267931,
      5.3060017
    ],
    "pools": [
      [
        "Hovedbasseng",
        25
      ]
    ],
    "seedPools": [
      [
        "Hovedbasseng",
        25
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30",
    "depth": [
      1,
      2
    ]
  },
  {
    "sectionId": "no-engerdal-svommehall",
    "website": "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
    "witnesses": [
      {
        "url": "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
        "checkedAt": "2027-01-02T10:39:14.424Z",
        "digest": "70ca199260587c13d06d018167ba3c625efb8cd4adca5938401105dce1c2207a",
        "proof": "Complete current operator room inventory: school basement pool 12.5m, two changing rooms, sauna, lifeguard room."
      },
      {
        "url": "https://www.engerdal.kommune.no/_f/p1/ibf8cfc0d-9072-4f4a-af2c-2449d01ab551/instruks-for-leie-og-bruk-av-svommebasseng-med-tilhorende-arealer-pa-ebus.pdf",
        "checkedAt": "2027-01-02T10:41:22.890Z",
        "digest": "c977210454d205172538a1543680f7eae7301f73a80c3c11882c1287f5d42249",
        "proof": "Current linked signed private-hire rules confirm access only to pool, changing, showers, sauna; other doors lead to alarm-controlled areas."
      }
    ],
    "gallery": [
      {
        "url": "https://www.engerdal.kommune.no/handlers/bv.ashx/i5e02dd85-2a00-4385-9777-61717a5406fa/w1200/q162/kbab8605832a9/svommebassenget.jpg",
        "source": "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
        "bytes": 43285,
        "sha256": "24747fe3effd138da844c13f1329d194475d4c04b898c6f84ee90fd372ff492e"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
        "guidance": "Engerdal kommune dokumenterer et ordinært 12,5 m basseng i skolekjelleren, med garderober, badstue og vaktrom. Kommunens bilde viser det lave bassengrommet med vanlige bassengkanter, ikke fast hevet stupetårn. Gjelder ikke løyve til stuping fra bassengkanten. Ny kontroll senest 30. juni 2027."
      },
      "gym": {
        "available": false,
        "url": "https://www.engerdal.kommune.no/_f/p1/ibf8cfc0d-9072-4f4a-af2c-2449d01ab551/instruks-for-leie-og-bruk-av-svommebasseng-med-tilhorende-arealer-pa-ebus.pdf",
        "guidance": "Kommunens komplette beskrivelse og leieinstruks for svømmehallen avgrenser det ordinære tilbudet til basseng, garderober, dusj og badstue. Andre skoleområder er adskilt. Det er ikke et utstyrt treningsrom i det dokumenterte svømmehalltilbudet; gjelder ikke Engerdalshallen eller annen skoletrening. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://www.engerdal.kommune.no/kultur/tjenester/engerdalshallen-og-svommehallen/svommehallen/",
    "destination": [
      "Engerdal svømmehall",
      "Engerdal kommune",
      "3425",
      "Engerdal svømmehall",
      "Skoleveien 17, 2440 Engerdal",
      "indoor",
      false
    ],
    "location": [
      61.8193196,
      11.9210649
    ],
    "pools": [
      [
        "Svømmebasseng",
        12.5
      ]
    ],
    "seedPools": [
      [
        "Svømmebasseng",
        12.5
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30"
  },
  {
    "sectionId": "no-as-svommehall",
    "website": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    "witnesses": [
      {
        "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
        "checkedAt": "2027-01-02T10:39:14.476Z",
        "digest": "a4b59f85198800a6507542e8a154a76bfa8697bdbd86e73bef6c83928c83a765",
        "proof": "Current exact 12.5m warm pool depth 1–1.5 m, HC lift, changing & sauna."
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5361620.2703.ntnqabtuqpslst/03%2BKartlagte%2Bidrettsanlegg%2B27062024.pdf#page=5",
        "checkedAt": "2027-01-02T10:41:22.909Z",
        "digest": "cea4ac151ac670f24f1261ef3d99ff63ad52b9a6e5ba8193e99bfb98c0e809ad",
        "proof": "Survey existing Ås 12.5m warm pool at Ås ungdomsskole"
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5361485.2703.kzwsu7tsnib7kp/01%2520KDP%2520Kunnskapsgrunnlag%2520gjennomarbeidet%2520pr%252002082024%5B1%5D.pdf?return=as2020.custompublish.com#page=39",
        "checkedAt": "2027-01-02T10:41:22.959Z",
        "digest": "697e6cf77a53db4f8c1a033db72cee58760335f9394e2a2236659f8b6dc70678",
        "proof": "Existing 12.5m pool, no separate diving basin"
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5253823.2703.simzipb7wblmqj/Reglement%2Bfor%2Bbruk%2Bav%2B%2Bsv%C3%B8mmehaller%2B-%2B%2Bvedtatt%2BHTM%2B21.09.16%2B-%2Brevidert%2B04.07.23.pdf?return=www.as.kommune.no",
        "checkedAt": "2027-01-02T10:41:22.897Z",
        "digest": "9524e669966368a8235f23fb976c69dac5ceb7a7d9292f5e84e88626a2989827",
        "proof": "Detailed municipal facility rules for exactly two pools and separately allocated sports access."
      }
    ],
    "gallery": [
      {
        "url": "https://www.as.kommune.no/images/200.74e1f3d119c988a1bd4aca4/1773406835118/%C3%85s%20sv%C3%B8mmehall%20basseng%20(12).jpg",
        "source": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
        "bytes": 172990,
        "sha256": "1976ee4f816106099ff520783c4b240abb1df89c9e918c97f1ae6d404ed371bf"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
        "guidance": "Ås kommune dokumenterer ett 12,5 m varmtvannsbasseng, 1–1,5 m dypt; kommunens bilde viser det grunne bassengrommet med vanlige bassengkanter og lavt tak. Kommunens tilstandskartlegging bekrefter dette ene bassenget. Fast hevet stupetårn inngår ikke i ordinært bad. Gjelder ikke løyve til stuping fra bassengkanten. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/as-svommehall",
    "destination": [
      "Ås svømmehall",
      "Ås kommune",
      "3218",
      "Ås svømmehall",
      "Langbakken 45, 1434 Ås",
      "indoor",
      false
    ],
    "location": [
      59.6699188,
      10.798986
    ],
    "pools": [
      [
        "Varmtvannsbasseng",
        12.5
      ]
    ],
    "seedPools": [
      [
        "Varmtvannsbasseng",
        12.5
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30",
    "depth": [
      1,
      1.5
    ],
    "seedDepth": [
      1,
      1.5
    ]
  },
  {
    "sectionId": "no-nordby-svommehall",
    "website": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    "witnesses": [
      {
        "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
        "checkedAt": "2027-01-02T10:39:14.497Z",
        "digest": "16cad76f4a3e09f0e70205f691196b2cdc735bb4486ba1b5d75f26e161fb525f",
        "proof": "Current exact 25m pool depth 1–2m and sauna."
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5361620.2703.ntnqabtuqpslst/03%2BKartlagte%2Bidrettsanlegg%2B27062024.pdf#page=2",
        "checkedAt": "2027-01-02T10:41:22.909Z",
        "digest": "cea4ac151ac670f24f1261ef3d99ff63ad52b9a6e5ba8193e99bfb98c0e809ad",
        "proof": "Survey exact 25m competition pool; existing older adapted changing room inadequate and missing accessible WC in changing or near pool"
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5361485.2703.kzwsu7tsnib7kp/01%2520KDP%2520Kunnskapsgrunnlag%2520gjennomarbeidet%2520pr%252002082024%5B1%5D.pdf?return=as2020.custompublish.com#page=39",
        "checkedAt": "2027-01-02T10:41:22.959Z",
        "digest": "697e6cf77a53db4f8c1a033db72cee58760335f9394e2a2236659f8b6dc70678",
        "proof": "Completed 2023 upgrade: person lifts to both changing room and pool"
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5361485.2703.kzwsu7tsnib7kp/01%2520KDP%2520Kunnskapsgrunnlag%2520gjennomarbeidet%2520pr%252002082024%5B1%5D.pdf?return=as2020.custompublish.com#page=81",
        "checkedAt": "2027-01-02T10:41:22.959Z",
        "digest": "697e6cf77a53db4f8c1a033db72cee58760335f9394e2a2236659f8b6dc70678",
        "proof": "2023 six lifting devices purchased; five used by swimmers; remaining floor plan issues"
      },
      {
        "url": "https://img3.custompublish.com/getfile.php/5253823.2703.simzipb7wblmqj/Reglement%2Bfor%2Bbruk%2Bav%2B%2Bsv%C3%B8mmehaller%2B-%2B%2Bvedtatt%2BHTM%2B21.09.16%2B-%2Brevidert%2B04.07.23.pdf?return=www.as.kommune.no",
        "checkedAt": "2027-01-02T10:41:22.897Z",
        "digest": "9524e669966368a8235f23fb976c69dac5ceb7a7d9292f5e84e88626a2989827",
        "proof": "Detailed municipal facility rules for exactly two pools and separately allocated sports access."
      }
    ],
    "gallery": [
      {
        "url": "https://www.as.kommune.no/images/200.74e1f3d119c988a1bd4acaa/1773406891887/Nordby%20sv%C3%B8mmehall%20basseng%20(27).jpg",
        "source": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
        "bytes": 178162,
        "sha256": "63b553e26ba3aa038b344695472f4d480950cb0496163937ffebf20d47d88353"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
        "guidance": "Ås kommune dokumenterer ett 25 m basseng, 1–2 m dypt, også bekreftet i kommunens tilstandskartlegging. Kommunens bilde viser ordinær bassengkant, startpaller og en stol til badevakt; det er ikke fast hevet stupetårn. Gjelder ikke løyve til stuping fra bassengkanten. Ny kontroll senest 30. juni 2027."
      },
      "accessible": {
        "available": true,
        "url": "https://img3.custompublish.com/getfile.php/5361485.2703.kzwsu7tsnib7kp/01%2520KDP%2520Kunnskapsgrunnlag%2520gjennomarbeidet%2520pr%252002082024%5B1%5D.pdf?return=as2020.custompublish.com#page=39",
        "guidance": "Ås kommune dokumenterer installerte personheiser til garderobe og basseng i Nordby ved oppgraderingen i 2023. Tilstandskartleggingen i 2024 oppgir samtidig en slitt eldre HC-garderobe og manglende tilrettelagt WC i garderobene eller ved bassengrommet. Det finnes dokumentert tilrettelegging, men ikke full universell utforming. Kontakt badevaktene før besøk for å få bekreftet drift og om fasilitetene passer behovet."
      }
    },
    "directory": "https://www.as.kommune.no/tjenester/idrett-og-folkehelse/nordby-svommehall",
    "destination": [
      "Nordby svømmehall",
      "Ås kommune",
      "3218",
      "Nordby svømmehall",
      "Emily Kirkeruds vei 6, 1407 Vinterbro",
      "indoor",
      false
    ],
    "location": [
      59.7251289,
      10.7639969
    ],
    "pools": [
      [
        "Svømmebasseng",
        25
      ]
    ],
    "seedPools": [
      [
        "Svømmebasseng",
        25
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30",
    "depth": [
      1,
      2
    ],
    "seedDepth": [
      1,
      2
    ]
  },
  {
    "sectionId": "no-enebakk-folkebad",
    "website": "https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
    "witnesses": [
      {
        "url": "https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
        "checkedAt": "2027-01-02T10:39:14.444Z",
        "digest": "1f548ba8ab935800e31cfe0784cccc5df74a5e8a1cde7aef68e03fe5992d7a4a",
        "proof": "Current operator: one 12.5m pool 1–1.5m deep and expressly prohibits even edge jumping/diving for depth; exact public pool at Lotterudveien 4."
      },
      {
        "url": "https://www.enebakk.kommune.no/_f/i0425980a-b9cb-46d7-a2af-5781951df6a2/folkehelseoversikt-enebakk-2024-korrigert.pdf#page=60",
        "checkedAt": "2027-01-02T10:39:14.666Z",
        "digest": "2713f1e964cbf0b9f31484829c9aa19b2aaf34d3f0e9514863293f180776bd79",
        "proof": "Municipal 2024–27 overview confirms sole 12.5m swimming pool on Kirkebygda premises."
      },
      {
        "url": "https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/idrettshaller/",
        "checkedAt": "2027-01-02T10:41:23.069Z",
        "digest": "1cd964debe6ecac8f5f160f9aa9242be27f12d326cffb1c7c85bb82987a2fd8e",
        "proof": "Equipped strength room located separately at Enebakkhallen Lotterudveien 2 and requires group agreement for members age 16+."
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
        "guidance": "Enebakk kommune oppgir at det eneste kommunale bassenget er 12,5 m og bare 1–1,5 m dypt, med uttrykkelig forbud mot hopping eller stup fra bassengkanten. Det ordinære grunne bassenget har ikke et fast hevet stupetårn. Ny kontroll senest 30. juni 2027."
      },
      "gym": {
        "available": false,
        "url": "https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/idrettshaller/",
        "guidance": "Det utstyrte treningsrommet ved nabohallen Enebakkhallen, Lotterudveien 2, krever en særskilt avtale for grupper med medlemmer fra 16 år. Folkebadet på Lotterudveien 4 er et annet, ordinært badetilbud uten eget dokumentert utstyrt treningsrom for badegjester. Gjelder ikke klubbtrening eller vanngym. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://www.enebakk.kommune.no/tjenester/kultur-idrett-og-fritid/park-idrett-og-friluftsliv/idrettshaller-og-bad/folkebadet/",
    "destination": [
      "Enebakk folkebad",
      "Enebakk kommune",
      "3220",
      "Enebakk folkebad",
      "Lotterudveien 4, 1912 Kirkebygda",
      "indoor",
      false
    ],
    "location": [
      59.7648890947867,
      11.149712793608028
    ],
    "pools": [
      [
        "Svømmebasseng",
        12.5
      ]
    ],
    "seedPools": [
      [
        "Svømmebasseng",
        12.5
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30",
    "depth": [
      1,
      1.5
    ],
    "seedDepth": [
      1,
      1.5
    ]
  },
  {
    "sectionId": "no-smola-svommehall",
    "website": "https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
    "witnesses": [
      {
        "url": "https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
        "checkedAt": "2027-01-02T10:41:22.971Z",
        "digest": "3313c8132ab98c33faf0afed0f1f7391b4037965be484a06a531553b0e19d685",
        "proof": "Current exact 12m pool maximum 1.4m in Dyrnes Vestsmøla samfunnshus; 2026/27 season reopen after holidays 6 Jan."
      },
      {
        "url": "https://backoffice.anleggsregisteret.no/map-search",
        "checkedAt": "2027-01-01T15:32:27Z",
        "proof": "Previously verified active exact registry ID23752 for sole Dyrnes 12m pool; municipal current dimensions corroborated."
      }
    ],
    "gallery": [
      {
        "url": "https://www.smola.kommune.no/handlers/bv.ashx/i9adcc1b1-5816-419e-9e98-178b42de5ccb/w1227/h1520/q1893/k73fde2769280/basseng.jpg",
        "source": "https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
        "bytes": 355733,
        "sha256": "ed1f6990a0fc91355eb1963b247f42007337a53feb3acfe446f97414bf9bbf3a"
      }
    ],
    "facts": {
      "divingTower": {
        "available": false,
        "url": "https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
        "guidance": "Smøla kommune oppgir ett 12 m basseng på Dyrnes som er høyst 1,4 m dypt. Kommunens bilde av det lille grunne bassengrommet med lavt tak og ordinære bassengkanter viser ikke fast hevet stupetårn. Gjelder ikke løyve til stuping fra bassengkanten. Ny kontroll senest 30. juni 2027."
      }
    },
    "directory": "https://www.smola.kommune.no/tjenester/kultur-natur-og-fritid/idrett/idrettsanlegg/svommehallen-informasjon-og-apningstider/",
    "destination": [
      "Smøla svømmehall",
      "Smøla kommune",
      "1573",
      "Smøla svømmehall",
      "Vestsideveien 2565, 6570 Smøla",
      "indoor",
      false
    ],
    "location": [
      63.422799503174346,
      7.850165917030097
    ],
    "pools": [
      [
        "Svømmebasseng",
        12
      ]
    ],
    "seedPools": [
      [
        "Svømmebasseng",
        12
      ]
    ],
    "checkedAt": "2027-01-02T10:41:23.721Z",
    "validTo": "2027-06-30",
    "depthMaximum": 1.4,
    "seedDepthMaximum": 1.4
  }
];
function exact(s,r,seed=false){const p=seed?r.seedPools:r.pools,depth=seed?r.seedDepth:r.depth,max=seed?r.seedDepthMaximum:r.depthMaximum;return same(s.location,r.location)&&(s.poolCount==null||s.poolCount===p.length)&&s.pools?.length===p.length&&p.every(([name,len])=>s.pools.some(p=>p.name===name&&p.length===len))&&same(s.pools[0]?.depth,depth)&&same(s.pools[0]?.depthMaximum,max);}
const unknown=v=>v===undefined||same(v,{available:null});
export function applyDesignatedPools153(market,f,s,entry,time){
 const r=designatedPools153.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!(exact(s,r)||exact(s,r,true))||!exact(entry.section,r,true))return false;
 let changed=false;
 for(const [field,g] of Object.entries(r.facts)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance};changed=true;
 }
 return changed;
}
