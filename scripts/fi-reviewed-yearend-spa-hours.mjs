import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";
import { load } from "cheerio";

// Reviewed official operator schedules, 2026-12-31. Exact visible
// article fingerprint; no renewal of independently edited timetables.
const specs = [
  {
    "id": "fi-fontanella-kylpyla",
    "name": "Fontanella kylpylä",
    "sectionName": "Fontanella kylpylä",
    "operator": "Siilinjärvi",
    "code": "749",
    "address": "Kuiluntie 2, 71800 Siilinjärvi",
    "website": "https://fontanella.fi/",
    "environment": "indoor",
    "reserved": false,
    "url": "https://fontanella.fi/",
    "through": "2027-01-31",
    "title": "Kylpylä Fontanella - Kylpylä Siilinjärvi Kuopio - Tahko",
    "digest": "d2fb219d06a315a395b769b7cbb2eeb2ba6935b868842be147d18d53cae71803",
    "evidence": [
      "Torstaina 31.12. kylpylä palvelee klo 10-16",
      "Perjantaina 1.1. olemme suljettuna. Loppiaisena 6.1. klo 12-18.",
      "Kylpylä (katso poikkeukset ylhäältä!) ma, ke, to, pe ti la su 12 – 20 8 – 20 11 – 19 12 – 18",
      "Allasosasto sulkeutuu 20 min. ennen kylpylän varsinaista sulkeutumisaikaa."
    ],
    "priorHash": "986695858b080c9c92aa7dda36aad1df373888a13ce159cab7e9d3efa1bd3f65",
    "hours": [
      {
        "label": "Kylpylä",
        "kind": "swim",
        "week": [
          [
            {
              "start": 720,
              "end": 1180
            }
          ],
          [
            {
              "start": 480,
              "end": 1180
            }
          ],
          [
            {
              "start": 720,
              "end": 1180
            }
          ],
          [
            {
              "start": 720,
              "end": 1180
            }
          ],
          [
            {
              "start": 720,
              "end": 1180
            }
          ],
          [
            {
              "start": 660,
              "end": 1120
            }
          ],
          [
            {
              "start": 720,
              "end": 1060
            }
          ]
        ],
        "validFrom": "2026-12-31",
        "validTo": "2027-01-31",
        "notes": [
          "Allasosasto sulkeutuu 20 minuuttia ennen kylpylän sulkeutumista; uintiaika päättyy silloin."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-22",
        "to": "2026-12-22",
        "kind": "swim",
        "intervals": [
          {
            "start": 480,
            "end": 940
          }
        ]
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-25",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2026-12-26",
        "to": "2026-12-26",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
            "end": 1060
          }
        ]
      },
      {
        "from": "2026-12-31",
        "to": "2026-12-31",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 940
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
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
            "end": 1060
          }
        ]
      }
    ]
  },
  {
    "id": "fi-koli-relax-spa",
    "name": "Koli Relax Spa",
    "sectionName": "Koli Relax Spa",
    "operator": "",
    "code": "422",
    "address": "Ylä-Kolintie 39, 83960 Lieksa",
    "website": "https://kolirelaxspa.fi/aukiolo-ja-hinnat",
    "environment": "indoor",
    "reserved": false,
    "url": "https://kolirelaxspa.fi/aukiolo-ja-hinnat",
    "through": "2027-01-31",
    "title": "Aukiolo ja hinnat | Koli Relax Spa",
    "digest": "0f2590252d137c13d470564f09f01a77fd7c2ff16aa67c8a79be0124d2cbd4f3",
    "evidence": [
      "Kylpylä avoinna: ma-to klo 10–22 pe klo 10–24 la klo 10–18, klo 18–24 ensisijaisesti hotellivieraiden käytössä. su klo 10–22",
      "Joulun välipäivät su 27.12.2026 - la 2.1.2027 Koli Relax Spa auki klo 10–24, K-18 klo 18 jälkeen.",
      "Koli Relax Spa suljettu ma 10.5.2027 - pe 21.5.2027 klo 16 saakka.",
      "Koli Relax Spa suljettu ma 1.11.2027 - pe 5.11.2027 klo 16 saakka.",
      "Oleskeluaika kylpylässä on 2 tuntia. Alle 15-vuotiaat kylpylään vain aikuisten seurassa."
    ],
    "priorHash": "e74c4cf84892ca84ba0528d3846be4d355df59a845ec2694b88244d5c947756f",
    "hours": [
      {
        "label": "Kylpylä",
        "kind": "swim",
        "week": [
          [
            {
              "start": 600,
              "end": 1320
            }
          ],
          [
            {
              "start": 600,
              "end": 1320
            }
          ],
          [
            {
              "start": 600,
              "end": 1320
            }
          ],
          [
            {
              "start": 600,
              "end": 1320
            }
          ],
          [
            {
              "start": 600,
              "end": 1440
            }
          ],
          [
            {
              "start": 600,
              "end": 1080
            }
          ],
          [
            {
              "start": 600,
              "end": 1320
            }
          ]
        ],
        "validFrom": "2026-12-27",
        "validTo": "2027-01-31",
        "notes": [
          "Oleskeluaika 2 tuntia. Klo 18 alkaen ikäraja 18 vuotta; alle 15-vuotiaat vain aikuisen seurassa.",
          "La klo 18–24 ensisijaisesti hotellivieraiden käytössä; yleisöaika päättyy klo 18, lukuun ottamatta julkaistuja poikkeusaikoja."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-24",
        "to": "2026-12-24",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2026-12-25",
        "to": "2026-12-25",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2026-12-26",
        "to": "2026-12-26",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2026-12-27",
        "to": "2027-01-02",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1440
          }
        ]
      },
      {
        "from": "2027-05-10",
        "to": "2027-05-20",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-05-21",
        "to": "2027-05-21",
        "kind": "swim",
        "intervals": [
          {
            "start": 960,
            "end": 1440
          }
        ]
      },
      {
        "from": "2027-11-01",
        "to": "2027-11-04",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2027-11-05",
        "to": "2027-11-05",
        "kind": "swim",
        "intervals": [
          {
            "start": 960,
            "end": 1440
          }
        ]
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "unconfirmed": true
      }
    ]
  },
  {
    "id": "fi-metsakylpyla-lahde-tahko",
    "name": "Metsäkylpylä Lähde",
    "sectionName": "Metsäkylpylä Lähde",
    "operator": "Panorama Landscape Hotel",
    "code": "297",
    "address": "Tahkomäentie 335, 73310 Nilsiä",
    "website": "https://www.panoramahotel.fi/metsakylpyla/",
    "environment": "outdoor",
    "reserved": true,
    "url": "https://www.panoramahotel.fi/metsakylpyla/",
    "through": "2027-03-31",
    "title": "Metsäkylpylä - Panorama Landscape Hotel",
    "digest": "1d69601806061196bf76e9090e7076b53770794694317937475c205176f1c630",
    "evidence": [
      "Vko 53: MA-LA 12-20 Tammikuu Vko 1: MA-LA 12-20 Vko 2-4: KE-PE 15-20, LA 12-20",
      "Helmikuu Vko 5-6: KE-PE 15-20, LA 12-20 Vko 7: KE-PE 15-20, LA 12-20, SU 12-18 Vko 8: MA-LA 12-20, SU 12-18",
      "Maaliskuu MA-LA 12-20, SU 12-18",
      "Metsäkylpylä on tarkoitettu vain aikuisille – ikäraja 18 vuotta."
    ],
    "priorHash": "ec1f9b93bc0097fb1cb80a385dcb0fed9355ee9bba5a75bdb1c6cec909fa0c64",
    "hours": [
      {
        "label": "Metsäkylpylä",
        "kind": "swim",
        "week": [
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          []
        ],
        "validFrom": "2026-12-28",
        "validTo": "2027-01-10",
        "notes": [
          "Aukiolot vaihtelevat viikoittain. Varaa paikka etukäteen, asiakaspaikkoja rajoitetusti. Ikäraja 18 vuotta. Kaikki saunat ja altaat sijaitsevat ulkona."
        ]
      },
      {
        "label": "Metsäkylpylä",
        "kind": "swim",
        "week": [
          [],
          [],
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          []
        ],
        "validFrom": "2027-01-11",
        "validTo": "2027-02-14",
        "notes": [
          "Aukiolot vaihtelevat viikoittain. Varaa paikka etukäteen, asiakaspaikkoja rajoitetusti. Ikäraja 18 vuotta. Kaikki saunat ja altaat sijaitsevat ulkona."
        ]
      },
      {
        "label": "Metsäkylpylä",
        "kind": "swim",
        "week": [
          [],
          [],
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [
            {
              "start": 900,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1080
            }
          ]
        ],
        "validFrom": "2027-02-15",
        "validTo": "2027-02-21",
        "notes": [
          "Aukiolot vaihtelevat viikoittain. Varaa paikka etukäteen, asiakaspaikkoja rajoitetusti. Ikäraja 18 vuotta. Kaikki saunat ja altaat sijaitsevat ulkona."
        ]
      },
      {
        "label": "Metsäkylpylä",
        "kind": "swim",
        "week": [
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1200
            }
          ],
          [
            {
              "start": 720,
              "end": 1080
            }
          ]
        ],
        "validFrom": "2027-02-22",
        "validTo": "2027-03-31",
        "notes": [
          "Aukiolot vaihtelevat viikoittain. Varaa paikka etukäteen, asiakaspaikkoja rajoitetusti. Ikäraja 18 vuotta. Kaikki saunat ja altaat sijaitsevat ulkona."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-24",
        "to": "2026-12-24",
        "kind": "swim",
        "intervals": []
      },
      {
        "from": "2026-12-25",
        "to": "2026-12-25",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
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
            "start": 720,
            "end": 1200
          }
        ]
      },
      {
        "from": "2027-01-01",
        "to": "2027-01-01",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
            "end": 1200
          }
        ]
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
            "end": 1200
          }
        ]
      }
    ]
  }
];
const hash = (hours,exceptions) => createHash("sha256").update(JSON.stringify([hours.map(({source,...rest})=>({...rest,source:source.url})),exceptions])).digest("hex");
function programme(spec,source) {
  return {hours:spec.hours.map(h=>({...structuredClone(h),source})),exceptions:structuredClone(spec.exceptions)};
}
export const reviewedYearEndSpaPools = specs.map(spec=>({
  id:spec.id,url:spec.url,through:spec.through,
  matches(f,s) {
    return f.id===spec.id && f.name===spec.name && (f.operator??"")===spec.operator && f.municipalityCode===spec.code &&
      f.sections.length===1 && s.id===spec.id && s.name===spec.sectionName && s.address===spec.address && s.website===spec.website &&
      s.environment===spec.environment && Boolean(s.reservationOnly)===spec.reserved && !s.memberSwimming && !s.nonPublicAccess && !f.upcoming;
  },
  parse(html,source,id) {
    const day=dateIn(source);
    if(id!==spec.id || source.url!==spec.url || day<"2026-12-31" || day>spec.through ||
      load(html)("[role=alert],meta[http-equiv=refresh i]").length) throw Error("Spa schedule identity/edition changed");
    const a=reviewedArticleFingerprint(html,spec.url);
    if(a.digest!==spec.digest || a.title!==spec.title || !spec.evidence.every(x=>a.text.includes(x))) throw Error("Spa schedule edition changed");
    return programme(spec,source);
  },
  ownsPrevious(s,result,now) {
    const h=s.sources.hours;
    if(s.holidays?.length||s.closure||s.sources.hoursSupplement||s.sources.specialHours||h?.url!==spec.url ||
      !Number.isFinite(Date.parse(h.checkedAt)) || Date.parse(h.checkedAt)>+new Date(now) ||
      s.hours.some(x=>x.source?.url!==spec.url || Date.parse(x.source.checkedAt)>+new Date(now))) return false;
    return hash(s.hours,s.exceptions)===spec.priorHash ||
      (same(s.hours,programme(spec,h).hours) && same(s.exceptions,spec.exceptions));
  }
}));
