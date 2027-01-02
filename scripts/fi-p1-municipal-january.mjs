import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { sourceChecks } from "./source-response.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";

// Revised municipal schedules published in the last week of December.
const specs =
[
  {
    "id": "fi-uimahalli-lahde",
    "name": "Uimahalli Lähde",
    "sectionName": "Uimahalli Lähde",
    "operator": "Oulainen",
    "code": "563",
    "address": "Uimarinkatu 2, 86300 Oulainen",
    "website": "https://www.oulainen.fi/uimahalli-lahde",
    "environment": "indoor",
    "reserved": false,
    "url": "https://www.oulainen.fi/uimahalli-lahde",
    "title": "Uimahalli Lähde | Oulainen",
    "digest": "91f7baa490c57c516647f449b29c2e4e09a3697c36c823c979d176bdc1c7d2ae",
    "priorHash": "e5072c4d08200ece0f823fb3e5db483ed715699ceab10c4b956b8692d590f62b",
    "through": "2027-05-23",
    // The operator re-linked the original, byte-identical Christmas chart
    // under an encoded filename. Both the current named page and JPEG
    // were actually checked again on Dec 31. Only the four poster weeks,
    // not the old ordinary programme, receive that observed timestamp.
    "holidayPoster": {
      "path": "/sites/oulainen.fi/files/Uimahalli%20L%C3%A4hde/JOULU%202026%20%281%29_0.jpg",
      "sha256": "788fd740e96439bc688ba694426ce26f8c02b564680b53b3721da102803a12a2",
      "checkedAt": "2026-12-31T18:40:43.199Z",
      "from": "2026-12-14",
      "through": "2027-01-10"
    },
    "evidence": [
      "Aukioloajat 11.1. - 23.5.2027 ( ei vk 10) MA 14.00-21.00 TI 6.30-21.00 KE 14.00-21.00 TO *6.30-8.00 14.00-21.00 PE 14.00-20.00 LA 11.00-18.00 SU SULJETTU",
      "*Torstain aamu-uinti vain omalla rannekkeella.",
      "Lipunmyynti ja kahvio suljetaan tuntia ennen, uintiaika päättyy puoli tuntia ennen sulkemisaikaa. Arkipyhien aattoina suljemme 20.00. Juhlapyhät olemme kiinni."
    ],
    "historical": [
      {
        "label": "Yleisöuinti",
        "kind": "swim",
        "week": [
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 390,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 390,
              "end": 450
            },
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1170
            }
          ],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          []
        ],
        "validFrom": "2026-12-08",
        "validTo": "2026-12-13",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Lipunmyynti",
        "kind": "entry",
        "week": [
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 390,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1140
            }
          ],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          []
        ],
        "validFrom": "2026-12-08",
        "validTo": "2026-12-13",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Yleisöuinti",
        "kind": "swim",
        "week": [
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1170
            }
          ],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          []
        ],
        "validFrom": "2026-12-14",
        "validTo": "2026-12-20",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Lipunmyynti",
        "kind": "entry",
        "week": [
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1140
            }
          ],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          []
        ],
        "validFrom": "2026-12-14",
        "validTo": "2026-12-20",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Yleisöuinti",
        "kind": "swim",
        "week": [
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          [],
          [],
          [],
          []
        ],
        "validFrom": "2026-12-21",
        "validTo": "2026-12-27",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Lipunmyynti",
        "kind": "entry",
        "week": [
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          [],
          [],
          [],
          []
        ],
        "validFrom": "2026-12-21",
        "validTo": "2026-12-27",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Yleisöuinti",
        "kind": "swim",
        "week": [
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          [],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          []
        ],
        "validFrom": "2026-12-28",
        "validTo": "2027-01-03",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Lipunmyynti",
        "kind": "entry",
        "week": [
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          [],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          []
        ],
        "validFrom": "2026-12-28",
        "validTo": "2027-01-03",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Yleisöuinti",
        "kind": "swim",
        "week": [
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [],
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 720,
              "end": 1170
            }
          ],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          []
        ],
        "validFrom": "2027-01-04",
        "validTo": "2027-01-10",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      },
      {
        "label": "Lipunmyynti",
        "kind": "entry",
        "week": [
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [],
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 720,
              "end": 1140
            }
          ],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          []
        ],
        "validFrom": "2027-01-04",
        "validTo": "2027-01-10",
        "source": {
          "url": "https://www.oulainen.fi/uimahalli-lahde",
          "checkedAt": "2026-12-14T06:46:04.214Z"
        },
        "notes": []
      }
    ],
    "hours": [
      {
        "label": "Yleisöuinti",
        "kind": "swim",
        "week": [
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 390,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 390,
              "end": 450
            },
            {
              "start": 840,
              "end": 1230
            }
          ],
          [
            {
              "start": 840,
              "end": 1170
            }
          ],
          [
            {
              "start": 660,
              "end": 1050
            }
          ],
          []
        ],
        "validFrom": "2027-01-11",
        "validTo": "2027-05-23",
        "notes": [
          "Torstain aamu-uinti vain omalla rannekkeella. Viikon 10 aukioloja ei ole julkaistu tässä ohjelmassa."
        ]
      },
      {
        "label": "Lipunmyynti",
        "kind": "entry",
        "week": [
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 390,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1200
            }
          ],
          [
            {
              "start": 840,
              "end": 1140
            }
          ],
          [
            {
              "start": 660,
              "end": 1020
            }
          ],
          []
        ],
        "validFrom": "2027-01-11",
        "validTo": "2027-05-23",
        "notes": [
          "Torstain aamu-uinti vain omalla rannekkeella."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2027-03-08",
        "to": "2027-03-14",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2027-03-26",
        "to": "2027-03-26",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-03-28",
        "to": "2027-03-29",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-05-01",
        "to": "2027-05-01",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-05-06",
        "to": "2027-05-06",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-03-25",
        "to": "2027-03-25",
        "kind": "swim",
        "cap": 1170
      },
      {
        "from": "2027-05-05",
        "to": "2027-05-05",
        "kind": "swim",
        "cap": 1170
      },
      {
        "from": "2027-03-08",
        "to": "2027-03-14",
        "kind": "entry",
        "unconfirmed": true
      },
      {
        "from": "2027-03-26",
        "to": "2027-03-26",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-03-28",
        "to": "2027-03-29",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-05-01",
        "to": "2027-05-01",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-05-06",
        "to": "2027-05-06",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-03-25",
        "to": "2027-03-25",
        "kind": "entry",
        "cap": 1140
      },
      {
        "from": "2027-05-05",
        "to": "2027-05-05",
        "kind": "entry",
        "cap": 1140
      }
    ]
  },
  {
    "id": "fi-utsjoen-uimahalli",
    "name": "Utsjoen uimahalli",
    "sectionName": "Utsjoen uimahalli",
    "operator": "Utsjoki",
    "code": "890",
    "address": "Utsjoentie 48, 99980 Utsjoki",
    "website": "https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/",
    "environment": "indoor",
    "reserved": false,
    "url": "https://www.utsjoki.fi/vapaa-aika-ja-hyvinvointi/liikuntapaikat/uimahalli/",
    "title": "Utsjoen uimahalli | Utsjoki",
    "digest": "a42fa63065c0ba6e2955c8077277259a915d7fe47e1eb11251157bbd5de3ae04",
    "priorHash": "bac5b3e79768d7a4e5fb9173e2447604fa8c100b63a0ad106fe39a3902953772",
    "through": "2027-05-06",
    "evidence": [
      "Aukioloajat 24.8.2026 alkaen Maanantai 15-20 Keskiviikko 14-18 Torstai 16-19",
      "Uimahalli on suljettu 21.12.2026 – 3.1.2027",
      "Uimahalli on suljettu ke 6.1.2027",
      "Uimahalli on suljettu ke 17.3.2027",
      "Uimahalli on suljettu 26.-29.3.2027",
      "Uimahalli on suljettu to 6.5.2027",
      "Uimahallin kassa suljetaan puoli tuntia ennen sulkemista."
    ],
    "hours": [
      {
        "kind": "swim",
        "label": "Yleisöuinti",
        "validFrom": "2026-12-11",
        "validTo": "2027-05-06",
        "week": [
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [],
          [
            {
              "start": 840,
              "end": 1080
            }
          ],
          [
            {
              "start": 960,
              "end": 1140
            }
          ],
          [],
          [],
          []
        ],
        "notes": []
      },
      {
        "kind": "entry",
        "label": "Lipunmyynti",
        "validFrom": "2026-12-11",
        "validTo": "2027-05-06",
        "week": [
          [
            {
              "start": 900,
              "end": 1170
            }
          ],
          [],
          [
            {
              "start": 840,
              "end": 1050
            }
          ],
          [
            {
              "start": 960,
              "end": 1110
            }
          ],
          [],
          [],
          []
        ],
        "notes": []
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-12",
        "to": "2026-12-12",
        "kind": "swim",
        "intervals": [
          {
            "start": 840,
            "end": 1080
          }
        ]
      },
      {
        "from": "2026-12-12",
        "to": "2026-12-12",
        "kind": "entry",
        "intervals": [
          {
            "start": 840,
            "end": 1050
          }
        ]
      },
      {
        "from": "2026-12-21",
        "to": "2027-01-03",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2026-12-21",
        "to": "2027-01-03",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-03-17",
        "to": "2027-03-17",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-03-17",
        "to": "2027-03-17",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-03-26",
        "to": "2027-03-29",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-03-26",
        "to": "2027-03-29",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-05-06",
        "to": "2027-05-06",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-05-06",
        "to": "2027-05-06",
        "kind": "entry",
        "intervals": []
      }
    ]
  },
  {
    "id": "fi-narpion-uimahalli",
    "name": "Närpiön uimahalli",
    "sectionName": "Närpiön uimahalli",
    "operator": "Närpiö",
    "code": "545",
    "address": "Simhallsvägen 3, 64230 Närpiö as",
    "website": "https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/uimahalli/",
    "environment": "indoor",
    "reserved": false,
    "url": "https://www.narpes.fi/fi/kulttuuri-vapaa-aika-ja-nuoriso/liikunta-ja-ulkoilu/uimahalli/",
    "title": "Uimahalli - Närpes stad / Närpiön kaupunki",
    "digest": "41217ebb76fb28d780d0bb411d54221418c66b1e1e85030204dde4f9347fbdb8",
    // Exact Jan2 published programme has the same ordinary/holiday hours;
    // the separate pool reservation list was revised for spring.
    "currentDigest": "191decf0cdbe8059de732f6e088e956d66d96a1196162ff3a2c72647752f39a0",
    "currentFrom": "2027-01-02",
    "priorHash": "9d3b19f07403ca674489c49b95b47ec99876b8f48ac4acfd736d5877c6f91c00",
    "through": "2027-01-31",
    "evidence": [
      "Uimahallin aukioloajat yleisölle 19.10.2026 alkaen: Ma–pe klo 16.00–21.00 La klo 9.00–16.00",
      "Aamu-uinti 19.10.2026 alkaen Tiistaisin klo 6.30–8.30 Torstaisin klo 6.30–8.30 Pukuhuoneiden tulee olla tyhjiä viimeistään klo 8.30. Kassa on avoinna normaalisti aamuuinnin aikana.",
      "Allasosasto ja kahvio suljetaan puoli tuntia ennen uimahallin sulkemisaikaa. Lipunmyynti suljetaan tuntia ennen uimahallin sulkemisaikaa.",
      "ma. 28.12 klo. 13-21 ti. 29.12 klo. 13-21 ke. 30.12 klo. 13-21 to. 31.12 klo. 11-18 pe. 1.1 Suljettu. la. 2.1 klo. 9-16 ti. 5.1 klo 16-21 ke. 6.1 Suljettu."
    ],
    "hours": [
      {
        "kind": "swim",
        "label": "Yleisöuinti",
        "validFrom": "2026-12-11",
        "validTo": "2027-01-31",
        "week": [
          [
            {
              "start": 960,
              "end": 1230
            }
          ],
          [
            {
              "start": 390,
              "end": 510
            },
            {
              "start": 960,
              "end": 1230
            }
          ],
          [
            {
              "start": 960,
              "end": 1230
            }
          ],
          [
            {
              "start": 390,
              "end": 510
            },
            {
              "start": 960,
              "end": 1230
            }
          ],
          [
            {
              "start": 960,
              "end": 1230
            }
          ],
          [
            {
              "start": 540,
              "end": 930
            }
          ],
          []
        ],
        "notes": [
          "Aamu-uinnin aikana pukuhuoneet tyhjinä viimeistään klo 8.30. Kassa on avoinna aamuuinnin aikana."
        ]
      },
      {
        "kind": "entry",
        "label": "Lipunmyynti",
        "validFrom": "2026-12-11",
        "validTo": "2027-01-31",
        "week": [
          [
            {
              "start": 960,
              "end": 1200
            }
          ],
          [
            {
              "start": 960,
              "end": 1200
            }
          ],
          [
            {
              "start": 960,
              "end": 1200
            }
          ],
          [
            {
              "start": 960,
              "end": 1200
            }
          ],
          [
            {
              "start": 960,
              "end": 1200
            }
          ],
          [
            {
              "start": 540,
              "end": 900
            }
          ],
          []
        ],
        "notes": [
          "Aamu-uinnin kassan ilmoitetaan olevan avoinna; tarkkaa viimeistä sisäänpääsyaikaa ei ole julkaistu."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-21",
        "to": "2026-12-21",
        "kind": "swim",
        "intervals": [
          {
            "start": 780,
            "end": 1230
          }
        ]
      },
      {
        "from": "2026-12-21",
        "to": "2026-12-21",
        "kind": "entry",
        "intervals": [
          {
            "start": 780,
            "end": 1200
          }
        ]
      },
      {
        "from": "2026-12-22",
        "to": "2026-12-22",
        "kind": "swim",
        "intervals": [
          {
            "start": 390,
            "end": 1230
          }
        ]
      },
      {
        "from": "2026-12-22",
        "to": "2026-12-22",
        "kind": "entry",
        "intervals": [
          {
            "start": 390,
            "end": 1200
          }
        ]
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "swim",
        "intervals": [
          {
            "start": 660,
            "end": 1050
          }
        ]
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "entry",
        "intervals": [
          {
            "start": 660,
            "end": 1020
          }
        ]
      },
      {
        "from": "2026-12-24",
        "to": "2026-12-27",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2026-12-24",
        "to": "2026-12-27",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2026-12-28",
        "to": "2026-12-28",
        "kind": "swim",
        "intervals": [
          {
            "start": 780,
            "end": 1230
          }
        ]
      },
      {
        "from": "2026-12-28",
        "to": "2026-12-28",
        "kind": "entry",
        "intervals": [
          {
            "start": 780,
            "end": 1200
          }
        ]
      },
      {
        "from": "2026-12-29",
        "to": "2026-12-29",
        "kind": "swim",
        "intervals": [
          {
            "start": 780,
            "end": 1230
          }
        ]
      },
      {
        "from": "2026-12-29",
        "to": "2026-12-29",
        "kind": "entry",
        "intervals": [
          {
            "start": 780,
            "end": 1200
          }
        ]
      },
      {
        "from": "2026-12-30",
        "to": "2026-12-30",
        "kind": "swim",
        "intervals": [
          {
            "start": 780,
            "end": 1230
          }
        ]
      },
      {
        "from": "2026-12-30",
        "to": "2026-12-30",
        "kind": "entry",
        "intervals": [
          {
            "start": 780,
            "end": 1200
          }
        ]
      },
      {
        "from": "2026-12-31",
        "to": "2026-12-31",
        "kind": "swim",
        "intervals": [
          {
            "start": 660,
            "end": 1050
          }
        ]
      },
      {
        "from": "2026-12-31",
        "to": "2026-12-31",
        "kind": "entry",
        "intervals": [
          {
            "start": 660,
            "end": 1020
          }
        ]
      },
      {
        "from": "2027-01-01",
        "to": "2027-01-01",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-01-01",
        "to": "2027-01-01",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-01-02",
        "to": "2027-01-02",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 930
          }
        ]
      },
      {
        "from": "2027-01-02",
        "to": "2027-01-02",
        "kind": "entry",
        "intervals": [
          {
            "start": 540,
            "end": 900
          }
        ]
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-01-05",
        "to": "2027-01-05",
        "kind": "swim",
        "intervals": [
          {
            "start": 960,
            "end": 1230
          }
        ]
      },
      {
        "from": "2027-01-05",
        "to": "2027-01-05",
        "kind": "entry",
        "intervals": [
          {
            "start": 960,
            "end": 1200
          }
        ]
      }
    ]
  }
];
const hash = (hours,exceptions) => createHash("sha256").update(JSON.stringify([hours.map(({source,...rest})=>({...rest,source:source.url})),exceptions])).digest("hex");
function historicalProgramme(spec,source,posterAt=spec.holidayPoster?.checkedAt) {
  const historical=structuredClone(spec.historical??[]);
  const poster=spec.holidayPoster;
  if(poster && Date.parse(posterAt)<=Date.parse(source.checkedAt)){
    // This is the timestamp of actual separately verified poster bytes,
    // not the current collection time or the unrelated spring timetable.
    for(const group of historical){
      if(group.validFrom>=poster.from && group.validTo<=poster.through)
        group.source.checkedAt=posterAt;
    }
  }
  return historical;
}
function visibleHolidayPoster(html,poster){
  const $=load(html);
  return $("img").filter((_,e)=>$(e).attr("src")===poster.path &&
    !$(e).closest("[hidden],[inert],[aria-hidden=true i],template").length &&
    ![e,...$(e).parents().toArray()].some(node=>/(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(node).attr("style")??""))).length===1;
}
function incumbentPosterTimestamp(spec,section,source) {
  const poster=spec.holidayPoster;
  if(!poster || !section?.hours)return;
  const target=spec.historical.map((row,index)=>({row,index}))
    .filter(({row})=>row.validFrom>=poster.from && row.validTo<=poster.through);
  const at=section.hours[target[0]?.index]?.source?.checkedAt;
  if(!target.length || !(Date.parse(at)>=Date.parse(poster.checkedAt) &&
      Date.parse(at)<=Date.parse(source.checkedAt)))return;
  if(target.every(({row,index})=>same(section.hours[index],{...row,source:{...row.source,checkedAt:at}})))return at;
}
const MAX_POSTER_BYTES=500000;
function verifyPosterBytes(bytes,poster){
  return bytes instanceof Uint8Array && bytes.length>=3 && bytes.length<=MAX_POSTER_BYTES &&
    bytes[0]===255 && bytes[1]===216 && bytes[2]===255 &&
    createHash("sha256").update(bytes).digest("hex")===poster.sha256;
}
export async function readOulainenHolidayPoster(fetchImpl,primary,poster){
  const url=new URL(poster.path,primary).href;
  const address=new URL(url),key=address.origin+address.pathname;
  let response;
  try{
    response=await fetchImpl(url,{redirect:"manual",signal:AbortSignal.timeout(8000),
      headers:{Accept:"image/jpeg","User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"}});
    const length=response.headers.get("content-length");
    if(response.status!==200 || response.url!==url ||
        !/^image\/jpeg(?:\s*;|$)/i.test(response.headers.get("content-type")??"") ||
        (length!==null && (!/^\d+$/.test(length)||+length>MAX_POSTER_BYTES)) || !response.body){
      await response.body?.cancel();
      throw Error("Oulainen holiday poster response changed");
    }
    const reader=response.body.getReader(), chunks=[];
    let size=0;
    try{
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        size+=value.length;
        if(size>MAX_POSTER_BYTES)throw Error("Oulainen holiday poster exceeds reviewed size");
        chunks.push(value);
      }
    }catch(error){await reader.cancel();throw error;}
    finally{reader.releaseLock();}
    const bytes=Buffer.concat(chunks,size);
    if(!verifyPosterBytes(bytes,poster))throw Error("Oulainen holiday poster bytes changed");
    sourceChecks.publish({key,status:response.status,ok:true});
    return bytes;
  }catch(error){
    sourceChecks.publish({key,status:response?.status??error.cause?.code??error.name,ok:false});
    throw error;
  }
}
function verifyArticle(spec,html,source,id){
  const day=dateIn(source);
  if(id!==spec.id || source.url!==spec.url || day<"2026-12-31" || day>spec.through ||
    load(html)("[role=alert],meta[http-equiv=refresh i]").length)throw Error("January pool schedule identity/edition changed");
  const a=reviewedArticleFingerprint(html,spec.url);
  const exact=a.digest===spec.digest || spec.currentFrom && day>=spec.currentFrom && a.digest===spec.currentDigest;
  if(!exact || a.title!==spec.title || !spec.evidence.every(x=>a.text.includes(x)))throw Error("January pool schedule edition changed");
  const poster=spec.holidayPoster;
  if(poster && Date.parse(poster.checkedAt)<=Date.parse(source.checkedAt) && day<=poster.through &&
      !visibleHolidayPoster(html,poster))throw Error("Current Oulainen holiday poster link changed");
}
function programme(spec,source,posterAt) {
  // A new spring programme must never renew unrelated holiday proof;
  // the exact re-read poster above is an independent observation.
  return {hours:[...historicalProgramme(spec,source,posterAt),...spec.hours.map(h=>({...structuredClone(h),source}))],exceptions:structuredClone(spec.exceptions)};
}
export function p1JanuaryMunicipalRoute(original,now) {
  const spec = original && specs.find(item=>item.id===original.id);
  if(!spec||dateIn({checkedAt:now})<"2026-12-31")return original;
  return {
    id:spec.id,url:spec.url,through:spec.through,
    matches(f,s) {
      return f.id===spec.id && f.name===spec.name && (f.operator??"")===spec.operator && f.municipalityCode===spec.code &&
        f.sections.length===1 && s.id===spec.id && s.name===spec.sectionName && s.address===spec.address && s.website===spec.website &&
        s.environment===spec.environment && Boolean(s.reservationOnly)===spec.reserved && !s.memberSwimming && !s.nonPublicAccess && !f.upcoming;
    },
    ...(spec.holidayPoster && {
      sharedOrdinaryUrls:[spec.url],
      async readPages({readSharedPage,fetchImpl,canStartSource,source,section}){
        const html=await readSharedPage(spec.url);
        verifyArticle(spec,html,source,spec.id);
        const poster=spec.holidayPoster;
        const previousAt=incumbentPosterTimestamp(spec,section,source)??poster.checkedAt;
        // Only one independently bounded request when the last verified
        // poster is within the final half-hour of its three-hour freshness.
        const due=dateIn(source)<=poster.through &&
          Date.parse(source.checkedAt)-Date.parse(previousAt)>=150*60*1000;
        if(!due)return [html,{previous:section}];
        if(!canStartSource())throw Error("Oulainen holiday poster refresh deferred by source budget");
        return [html,{previous:section,bytes:await readOulainenHolidayPoster(fetchImpl,spec.url,poster)}];
      },
    }),
    parse(html,source,id,extra) {
      verifyArticle(spec,html,source,id);
      const poster=spec.holidayPoster;
      let posterAt=incumbentPosterTimestamp(spec,extra?.previous,source);
      if(poster && extra?.bytes){
        if(dateIn(source)>poster.through || !verifyPosterBytes(extra.bytes,poster))
          throw Error("Oulainen holiday poster bytes changed");
        // Source checkedAt is the conservative start of this actual round.
        posterAt=source.checkedAt;
      }
      return programme(spec,source,posterAt);
    },
    ownsPrevious(s,result,now) {
      const h=s.sources.hours;
      if(s.holidays?.length||s.closure||s.sources.hoursSupplement||s.sources.specialHours||h?.url!==spec.url ||
        !Number.isFinite(Date.parse(h.checkedAt)) || Date.parse(h.checkedAt)>+new Date(now) ||
        s.hours.some(x=>x.source?.url!==spec.url || !(Date.parse(x.source.checkedAt)<=+new Date(now)))) return false;
      const incumbentAt=incumbentPosterTimestamp(spec,s,h);
      if(spec.historical && !same(s.hours.slice(0,spec.historical.length),spec.historical) &&
          !same(s.hours.slice(0,spec.historical.length),historicalProgramme(spec,h,incumbentAt)))return false;
      // The immediately preceding Oulainen collector published the new
      // spring programme but preserved all old Christmas poster timestamps.
      // Accept that exact known predecessor only, including the incumbent
      // spring source and all historical/exception rows. The seed hash and
      // already-renewed programme alone cannot recognize this intermediate
      // edition after independently verifying the poster.
      const priorPosterProgramme=spec.holidayPoster && same(s.hours,[
        ...spec.historical,...spec.hours.map(row=>({...row,source:h})),
      ]) && same(s.exceptions,spec.exceptions);
      return hash(s.hours,s.exceptions)===spec.priorHash || priorPosterProgramme ||
        (same(s.hours,programme(spec,h,incumbentAt).hours) && same(s.exceptions,spec.exceptions));
    },
  };
}
