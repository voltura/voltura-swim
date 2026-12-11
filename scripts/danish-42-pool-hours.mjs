// Danish 42-venue audit (2026-12-11, revision): fail-closed refresh adapters.
// Each parser re-verifies the ACTUAL venue page: identity plus weekday /
// programme-anchored timetable phrases exactly as published on the official
// page (extracted from live HTML 2026-12-11). Any phrase missing (row moved,
// weekday swapped, audience/closure wording changed) throws and the
// collector keeps last-good hours with their original timestamp - a
// re-stamp is never proof by itself. Dated exceptions reviewed from the
// operator (Christmas closures, holiday programmes, unconfirmed dates) are
// returned with the hours; prepare-nordic-catalogue additionally preserves
// protected existing exceptions, so an adapter success can never erase a
// dated closure. Edition window 2026-12-11 to 2027-02-28: re-review before
// expiry. Held out (no adapter): Taastrup + Floeng (official site HTTP 403,
// hours unverified and not seeded), Snedsted (collector fetch fails; seed
// verified live, no refresh), Aqua Forum / Bramming / Egelund / Hinnerup /
// Them (seed-only, no plain-text timetable suitable for anchored phrases).
const editionStart = "2026-12-11";
const editionUntil = "2027-02-28";
const tidy = text => text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/giu, " ")
  .replace(/<[^>]+>/gu, " ")
  .replace(/&#x([0-9a-f]+);/giu, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  .replace(/&#(\d+);/gu, (_, code) => String.fromCodePoint(+code))
  .replace(/&amp;/giu, "&").replace(/&nbsp;/giu, " ")
  .replace(/&aring;/giu, "å").replace(/&oslash;/giu, "ø").replace(/&aelig;/giu, "æ")
  .replace(/[–—]/gu, "-").replace(/\s+/gu, " ").trim().toLowerCase();
function makeParser(entry) {
  return (html, source) => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
    if (today < editionStart || today > editionUntil) throw new Error(`${entry.id}: Danish 42 timetable needs review for the next edition`);
    const text = tidy(String(html ?? ""));
    const identity = entry.name.toLowerCase().split(" ")[0];
    if (!text.includes(identity) && !text.replace(/ /gu, "").includes(identity)) throw new Error(`${entry.id}: venue identity not found on source page; re-review`);
    for (const phrase of entry.phrases) {
      if (!text.includes(phrase)) throw new Error(`${entry.id}: reviewed timetable phrase "${phrase}" no longer on source page; re-review`);
    }
    return { hours: entry.hours.map(group => ({ ...group, source })), exceptions: entry.exceptions };
  };
}
const entries = [
 {
  "id": "dk-helle-hallen",
  "url": "https://hellehallen.dk/svoemmehal/",
  "name": "Helle Hallen",
  "phrases": [
   "lørdag kl. 10:00 - 12:00",
   "søndag kl. 14:00 - 16:00",
   "tirsdag kl. 19:00 - 21:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1140,
       "end": 1260
      }
     ],
     [],
     [],
     [],
     [
      {
       "start": 600,
       "end": 720
      }
     ],
     [
      {
       "start": 600,
       "end": 720
      },
      {
       "start": 840,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften 1/9-31/3, over 14 år",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 1140,
       "end": 1260,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "unconfirmed": true
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 840,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-oelgod-svoemmehal",
  "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
  "name": "Ølgod Svømmehal",
  "phrases": [
   "fredag: 06:00 - 8:00",
   "lørdag 07:00 - 9:00",
   "søndag 13:30 - 16:00",
   "torsdag 18:00 - 20:30 (19:40 - 20:30",
   "tirsdag og torsdag 18:00 - 20:30 (19:40 - 20:30 kun for voksne"
  ],
  "hours": [
   {
    "label": "Morgensvømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning (19:40-20:30 kun voksne)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1080,
       "end": 1180
      },
      {
       "start": 1180,
       "end": 1230,
       "restricted": true,
       "note": "kun voksne"
      }
     ],
     [],
     [
      {
       "start": 1080,
       "end": 1180
      },
      {
       "start": 1180,
       "end": 1230,
       "restricted": true,
       "note": "kun voksne"
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [],
     [],
     [
      {
       "start": 810,
       "end": 960
      }
     ],
     [
      {
       "start": 810,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-sportium-svoemmehal",
  "url": "https://sportium.dk/aabningstider/",
  "name": "Sportium Svømmehal",
  "phrases": [
   "mandag / montag / monday 05.30-08.00",
   "tirsdag / dienstag / tuesday 06.00-08.00",
   "lørdag / samstag / saturday 07.00-09.00",
   "søndag / sonntag / sunday 10.00-16.00",
   "tirsdag i uge 51 kl. 16.00-21.00",
   "ed. no waves in the wave pool 17.00-19.00",
   "svømmehal & wellness 19.00-21.00"
  ],
  "hours": [
   {
    "label": "Stillesvømning & Wellness; vipper/rutsjebane lukket, ingen bølger",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [
      {
       "start": 1140,
       "end": 1260
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Svømmehal & Wellness; 19-20 Emcare in large pool",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 960,
       "end": 1260
      }
     ],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 960,
       "end": 1260
      }
     ],
     [
      {
       "start": 1020,
       "end": 1140
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning; babysvømning 08:30-10 wave pool closed",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [],
     [],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-15",
    "to": "2026-12-15",
    "label": "Svømmehal & Wellness; 19-20 Emcare in large pool",
    "kind": "swim",
    "intervals": []
   },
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-herning-svoemmehal",
  "url": "https://herningbad.dk/aabningstider-i-svoemmehallen",
  "name": "Herning Svømmehal",
  "phrases": [
   "fredag kl. 06.00 - 19.00",
   "torsdag kl. 06.00 - 21.00",
   "helligdage kl. 08.00 - 16.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 1140
      }
     ],
     [
      {
       "start": 480,
       "end": 960,
       "note": "also helligdage"
      }
     ],
     [
      {
       "start": 480,
       "end": 960,
       "note": "also helligdage"
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 720
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 720
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-snejbjerg-svoemmehal",
  "url": "https://www.snejbjergsvoemmehal.dk/aabningstider/",
  "name": "Snejbjerg Svømmehal",
  "phrases": [
   "søndag: 08:00 - 12:00",
   "lørdag: 09:00 - 11:00",
   "tirsdag: 18:30 - 20:30",
   "onsdag: 20:00 - 22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1110,
       "end": 1230
      }
     ],
     [
      {
       "start": 1200,
       "end": 1320
      }
     ],
     [],
     [],
     [
      {
       "start": 540,
       "end": 660
      }
     ],
     [
      {
       "start": 480,
       "end": 720
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-19",
    "to": "2027-01-04",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-02-13",
    "to": "2027-02-21",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-holstebro-svoemmecenter",
  "url": "https://holstebrosvoemmecenter.dk/aabningstider-og-priser",
  "name": "Holstebro Svømmecenter",
  "phrases": [
   "mandag: kl. 6.00-9.30",
   "torsdag: kl. 6.00-11.00",
   "fredag kl. 08.00-18.00",
   "mandag: kl. 6.00-9.30 og kl.12.00-20.00",
   "tirsdag: kl.6.00-9.30 og kl.12.00-21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 660
      },
      {
       "start": 720,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 570
      },
      {
       "start": 720,
       "end": 1200
      }
     ],
     [
      {
       "start": 480,
       "end": 1080
      }
     ],
     [
      {
       "start": 480,
       "end": 1080
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2027-01-10",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1080
     }
    ]
   },
   {
    "from": "2027-02-15",
    "to": "2027-02-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1080
     }
    ]
   }
  ]
 },
 {
  "id": "dk-ulfborg-svoemmehal",
  "url": "https://sportogfritidholstebro.dk/svoemmehallen/%C3%A5bningstider/",
  "name": "Ulfborg Svømmehal",
  "phrases": [
   "mandag: 6.00-8.00",
   "torsdag: 6.00-09.00",
   "tirsdag: 9.00-11.00",
   "søndag: 10.00-13.00",
   "onsdag: 18.00-21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 540,
       "end": 660
      }
     ],
     [
      {
       "start": 1080,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 540
      }
     ],
     [],
     [],
     [
      {
       "start": 600,
       "end": 780
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-vinderup-svoemmehal",
  "url": "https://www.vinderup-hallerne.dk/svoemmehallen/",
  "name": "Vinderup Svømmehal",
  "phrases": [
   "torsdag: 06.30 - 08.00",
   "tirsdag: 08.00 - 09.30",
   "søndag: 10.00 - 14.00",
   "lørdag: 10.30 - 13.00",
   "fredag: 15.00 - 18.00",
   "mandag: 17.00 - 20.00",
   "onsdag: 18.00 - 20.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1020,
       "end": 1200
      }
     ],
     [
      {
       "start": 480,
       "end": 570
      }
     ],
     [
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 390,
       "end": 480
      }
     ],
     [
      {
       "start": 900,
       "end": 1080
      }
     ],
     [
      {
       "start": 630,
       "end": 780
      }
     ],
     [
      {
       "start": 600,
       "end": 840
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-ikast-svoemmecenter",
  "url": "https://svommecenter.dk/aabningstider-priser/",
  "name": "Ikast Svømmecenter",
  "phrases": [
   "onsdag 6:00 - 7:45",
   "fredag 6:00 - 7:45 10:00 - 17:00",
   "torsdag 6:00 - 7:45 10:00 - 18:30",
   "onsdag 6:00 - 7:45 10:00 - 20:45",
   "torsdag 6:00 - 7:45 10:00 - 18:30 19:00 - 21:30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1245
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1245
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1245
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1110
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      },
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften (16 år +, ikke i skolernes ferier)",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 1140,
       "end": 1290,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1140
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 780
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-27",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1140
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
      "end": 780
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
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   }
  ]
 },
 {
  "id": "dk-struer-svoemmehal",
  "url": "https://struerenergipark.dk/svoemmehal/",
  "name": "Struer Svømmehal",
  "phrases": [
   "tirsdag den 29. dec. 06.00-08.00",
   "torsdag den 24. dec. 07.00-09.00",
   "søndag den 27. dec. 14.00-16.00",
   "torsdage kl. 15.00-17.00",
   "mandag den 28. dec. 18.00-20.00",
   "torsdage 18.30-20.00",
   "tirsdag den 29. dec. 06.00-08.00 & 20.00-22.00"
  ],
  "hours": [
   {
    "label": "Morgensvømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Eftermiddagssvømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 900,
       "end": 1020
      }
     ],
     [
      {
       "start": 900,
       "end": 1020
      }
     ],
     [
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 840,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Aftensvømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [],
     [],
     [
      {
       "start": 1110,
       "end": 1200
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Aftensvømning (min. 16 år)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1200,
       "end": 1320,
       "restricted": true
      }
     ],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 540
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "kind": "swim",
    "intervals": [
     {
      "start": 840,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "kind": "swim",
    "intervals": [
     {
      "start": 1080,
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
      "start": 360,
      "end": 480
     },
     {
      "start": 1200,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-sydthy-svoemmebad",
  "url": "https://www.sydthy-svbad.dk/abningstider",
  "name": "Sydthy Svømmebad",
  "phrases": [
   "mandag d. 22/3 kl. 05.30 - 08.00",
   "onsdag: 09:00-17.00",
   "onsdag: 09:00-20:00",
   "åbningstider i vinterferien uge 7 fra den 13/2 til og med 21/2 åbent alle dage fra 10.00 - 17.00",
   "onsdag: 13:00-20.00",
   "torsdag: 05:30-08:00 & 15.00-18.45",
   "tirsdag: 15:00-20:00",
   "tirsdag: 16:00-20:00",
   "onsdag: 09:00-17.00 & 18.00- 19:30",
   "onsdag 19.30-21.30"
  ],
  "hours": [
   {
    "label": "Morgensvømning (store bassin og varmvandsbassinet)",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [],
     [
      {
       "start": 330,
       "end": 480
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Det store bassin",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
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
       "start": 780,
       "end": 1200
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      },
      {
       "start": 900,
       "end": 1200,
       "note": "krokodille bassinet er udlejet fra kl 18.00"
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
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1170,
       "end": 1290
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Varmtvandsbassin",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480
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
       "end": 1020
      },
      {
       "start": 1080,
       "end": 1170
      }
     ],
     [
      {
       "start": 330,
       "end": 480
      },
      {
       "start": 900,
       "end": 1125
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
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Grotten og strandbassin",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 540,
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
       "start": 600,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-18",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-02-13",
    "to": "2027-02-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-02-17",
    "to": "2027-02-17",
    "label": "Stillesvømning",
    "kind": "swim",
    "intervals": [
     {
      "start": 1170,
      "end": 1290
     }
    ]
   },
   {
    "from": "2027-02-18",
    "to": "2027-02-18",
    "label": "Morgensvømning (store bassin og varmvandsbassinet)",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 480
     }
    ]
   }
  ]
 },
 {
  "id": "dk-thyhallens-svoemmecenter",
  "url": "https://www.thyhallen.dk/aabningstider",
  "name": "Thyhallens Svømmecenter",
  "phrases": [
   "mandag: kl. 06.30 - 13.30 kl. 18.30 - 21.00 ingen banesvømning kl. 06.30 - 07.30",
   "onsdag: kl. 06.30 - 12.00",
   "mandag: kl. 06.30 - 13.30",
   "åbningstider i julen fra d. 19. december - 3. januar: åbent alle dage fra kl. 09.00-16.00",
   "onsdag: kl. 06.30 - 12.00 kl. 15.00 - 20.30",
   "mandag: kl. 06.30 - 13.30 kl. 18.30 - 21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 390,
       "end": 810,
       "note": "Ingen banesvømning 06.30-07.30; babysvømning 10.15-10.45 terapibassin lukket for øvrige; saunagus 07.00/18.30/19.30/20.30"
      },
      {
       "start": 1110,
       "end": 1260,
       "note": "Ingen banesvømning 06.30-07.30; babysvømning 10.15-10.45 terapibassin lukket for øvrige; saunagus 07.00/18.30/19.30/20.30"
      }
     ],
     [
      {
       "start": 390,
       "end": 810,
       "note": "Babysvømning 10.15-10.45 ingen adgang terapibassin; saunagus 11.00 (opstart 5/1)"
      }
     ],
     [
      {
       "start": 390,
       "end": 720,
       "note": "Aqua-fitness 08.30/09.30/11.00; saunagus 10.15/17.30/18.30/19.30; spring fra vipper 18.00-20.30"
      },
      {
       "start": 900,
       "end": 1230,
       "note": "Aqua-fitness 08.30/09.30/11.00; saunagus 10.15/17.30/18.30/19.30; spring fra vipper 18.00-20.30"
      }
     ],
     [
      {
       "start": 390,
       "end": 450,
       "note": "Saunagus 18.30/19.30; spring fra vipper 15.00-20.30"
      },
      {
       "start": 900,
       "end": 1230,
       "note": "Saunagus 18.30/19.30; spring fra vipper 15.00-20.30"
      }
     ],
     [
      {
       "start": 390,
       "end": 450,
       "note": "Ingen banesvømning 06.30-07.30 (note: babysvømning 11.00-11.30 stated though outside listed swim intervals — conflict); saunagus 07.00/18.30; spring 15.00-20.30"
      },
      {
       "start": 900,
       "end": 1230,
       "note": "Ingen banesvømning 06.30-07.30 (note: babysvømning 11.00-11.30 stated though outside listed swim intervals — conflict); saunagus 07.00/18.30; spring 15.00-20.30"
      }
     ],
     [
      {
       "start": 540,
       "end": 960,
       "note": "Saunagus 11.00 & 15.00; spring fra vipper 09.00-16.00; lukket 26/9-27/9 pga svømmestævne (past)"
      }
     ],
     [
      {
       "start": 540,
       "end": 960,
       "note": "Saunagus 11.00 & 15.00; spring fra vipper 09.00-16.00; lukket 26/9-27/9 pga svømmestævne (past)"
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-19",
    "to": "2026-12-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-28",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-03",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 960
     }
    ]
   }
  ]
 },
 {
  "id": "dk-bjerringbro-svoemmehal",
  "url": "https://bjerringbroip.dk/aabningstider/",
  "name": "Bjerringbro Svømmehal",
  "phrases": [
   "mandag 06.00 - 08.00",
   "lørdag 07.00 - 09.00",
   "onsdag 09.00 - 10.00",
   "tirsdag 06.00 - 08.00 09.30 - 12.00",
   "søndag 10.00 - 16.00",
   "onsdag 09.00 - 10.00 11.00 - 12.00",
   "lørdag 07.00 - 09.00 12.00 - 16.00",
   "onsdag 09.00 - 10.00 11.00 - 12.00 16.00 - 21.00",
   "fredag 06.00 - 08.00 18.00 - 20.00",
   "mandag 06.00 - 08.00 18.00 - 21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 570,
       "end": 720,
       "note": "Varmtvandsbassinet optaget 09.00-11.00"
      }
     ],
     [
      {
       "start": 540,
       "end": 600
      },
      {
       "start": 660,
       "end": 720
      },
      {
       "start": 960,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 540,
       "end": 600
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 420,
       "end": 540
      },
      {
       "start": 720,
       "end": 960
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stillesvømning (+15 år)",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1080,
       "end": 1260,
       "restricted": true,
       "note": "stillesvømning (+15 år)"
      }
     ],
     [],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-skals-idraetscenter",
  "url": "https://www.skalsidraetscenter.dk/svommehal/abningstider",
  "name": "Skals Idrætscenter",
  "phrases": [
   "søndag 09.00 - 11.00",
   "fredag 14.00 - 15.00",
   "lørdag 14.00 - 16.00",
   "onsdag 15.00 - 17.00",
   "mandag 20.00 - 22.00",
   "onsdag 15.00 - 17.00 21.00 - 22.30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1200,
       "end": 1320
      }
     ],
     [],
     [
      {
       "start": 900,
       "end": 1020
      },
      {
       "start": 1260,
       "end": 1350
      }
     ],
     [],
     [
      {
       "start": 900,
       "end": 1020
      }
     ],
     [
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 540,
       "end": 660
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Kun seniorer 60+",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [],
     [
      {
       "start": 840,
       "end": 900,
       "restricted": true
      }
     ],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 },
 {
  "id": "dk-lystrup-svoemmehal",
  "url": "https://www.lystrupsvoemning.dk/offentlig-svoemning/",
  "name": "Lystrup Svømmehal",
  "phrases": [
   "onsdag kl. 06:00 - 08:00",
   "lørdag kl. 08:00 - 10:30",
   "søndag kl. 09:00 - 10:00",
   "lørdag kl. 12:00 - 18:00",
   "mandag kl. 12.30-15.00",
   "torsdag kl. 19.30 - 21:30",
   "tirsdag kl. 19:45 - 20:45",
   "mandag kl. 20:00 - 21:30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 750,
       "end": 900,
       "note": "kun varmtvandsbassin"
      }
     ],
     [],
     [
      {
       "start": 750,
       "end": 900,
       "note": "kun varmtvandsbassin"
      }
     ],
     [],
     [
      {
       "start": 750,
       "end": 900,
       "note": "kun varmtvandsbassin"
      }
     ],
     [
      {
       "start": 720,
       "end": 1080,
       "note": "begge bassiner – 25m-bassin lukket 15:00-17:00"
      }
     ],
     [
      {
       "start": 720,
       "end": 1080,
       "note": "begge bassiner"
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "VoksenMotion",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1200,
       "end": 1290,
       "restricted": true
      }
     ],
     [
      {
       "start": 1185,
       "end": 1245,
       "restricted": true,
       "note": "halvdelen AquaFitness"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "restricted": true
      },
      {
       "start": 1170,
       "end": 1290,
       "note": "varmtvandsbassin åbner først 20.30",
       "restricted": true
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 1170,
       "end": 1290,
       "restricted": true,
       "note": "kun 25m-bassin, ingen sauna"
      }
     ],
     [],
     [
      {
       "start": 480,
       "end": 630,
       "restricted": true
      }
     ],
     [
      {
       "start": 540,
       "end": 600,
       "restricted": true
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-braedstrup-svoemmehal",
  "url": "https://sportshallerne.dk/aabningstider-og-priser/",
  "name": "Brædstrup Svømmehal",
  "phrases": [
   "mandag morgensvøm 06.00 - 07.45",
   "søndag 10.00 - 15.30",
   "mandag 10.30 - 12.30",
   "lørdag 10.30 - 14.15",
   "fredag 11.15 - 12.45",
   "tirsdag 15.00 - 17.15",
   "tirsdag 15.00 - 17.15 / / 18.30 - 21.00",
   "stilleaften 16+ 19.00 - 21.00"
  ],
  "hours": [
   {
    "label": "Morgensvøm",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 465,
       "note": "alle 3 bassiner"
      }
     ],
     [],
     [],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 900,
       "end": 1035
      },
      {
       "start": 1110,
       "end": 1260
      }
     ],
     [],
     [],
     [
      {
       "start": 675,
       "end": 765,
       "note": "fredag aften ung aften uge 45-11"
      },
      {
       "start": 1110,
       "end": 1260,
       "note": "fredag aften ung aften uge 45-11"
      }
     ],
     [
      {
       "start": 630,
       "end": 855
      }
     ],
     [
      {
       "start": 600,
       "end": 930
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften 16+",
    "kind": "swim",
    "week": [
     [],
     [],
     [],
     [
      {
       "start": 1140,
       "end": 1260,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Ekstra åbent varmtvandsbassin (kun voksne og voksne med små børn)",
    "kind": "swim",
    "week": [
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [
      {
       "start": 630,
       "end": 750,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-18",
    "to": "2026-12-18",
    "label": "Juleferie 18/12-4/1, alle 3 bassiner; aften lukket",
    "kind": "swim",
    "intervals": [
     {
      "start": 675,
      "end": 765
     }
    ]
   },
   {
    "from": "2026-12-19",
    "to": "2026-12-22",
    "label": "Juleferie, alle 3 bassiner",
    "kind": "swim",
    "intervals": [
     {
      "start": 630,
      "end": 855
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-26",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-30",
    "label": "Juleferie, alle 3 bassiner",
    "kind": "swim",
    "intervals": [
     {
      "start": 630,
      "end": 855
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-04",
    "label": "Juleferie, alle 3 bassiner",
    "kind": "swim",
    "intervals": [
     {
      "start": 630,
      "end": 855
     }
    ]
   }
  ]
 },
 {
  "id": "dk-roedding-centret",
  "url": "https://rcentret.dk/om-os/aabningstider/",
  "name": "Rødding Centret",
  "phrases": [
   "morgensvømning 08:00-12.00 - alle er velkomne 06.00-08.00",
   "morgensvømning 08:00-10.00",
   "morgensvømning 08:00-12.00",
   "søndag 10:00-17:00",
   "lørdag 13:00-17:00",
   "morgensvømning 15.00-18.00",
   "tirsdag 20:00-22:00 - alle er velkomne 20.00-22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480,
       "note": "06-08 morgensvømning; helsebad only 06-08+09-10"
      },
      {
       "start": 480,
       "end": 720,
       "note": "06-08 morgensvømning; helsebad only 06-08+09-10"
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 900,
       "end": 1080
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 480,
       "note": "helsebad 06-08+15-18 only"
      },
      {
       "start": 480,
       "end": 600,
       "note": "helsebad 06-08+15-18 only"
      },
      {
       "start": 900,
       "end": 1080,
       "note": "helsebad 06-08+15-18 only"
      }
     ],
     [
      {
       "start": 780,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Offentlig svømning (alle er velkomne)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1200,
       "end": 1320
      }
     ],
     [],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-sportscenter-danmark",
  "url": "https://sportscenterdk.com/information/aabningstider/",
  "name": "Sportscenter Danmark",
  "phrases": [
   "fredag den 16. okt. 05.30-20.00",
   "mandag den 12. okt. 05.30-22.00",
   "lørdag den 10. okt. 07.00-20.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1320,
       "note": "spaområde 18+ 20.00-22.00; before 08.00 contact lifeguard"
      }
     ],
     [
      {
       "start": 330,
       "end": 1200
      }
     ],
     [
      {
       "start": 420,
       "end": 1200
      }
     ],
     [
      {
       "start": 420,
       "end": 1200
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-19",
    "to": "2026-12-19",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-20",
    "to": "2026-12-20",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 930
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 330,
      "end": 1320
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 930
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 480,
      "end": 1200
     }
    ]
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Juleåbningstider 19/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 1200
     }
    ]
   }
  ]
 },
 {
  "id": "dk-billund-bad",
  "url": "https://billund-bad.dk/aabningstider/",
  "name": "Billund Bad",
  "phrases": [
   "mandag 06.00 - 07.45",
   "lørdag 07.00 - 09.00",
   "lørdag 10.00 - 15.00",
   "tirsdag 10.30 - 11.45",
   "torsdag 10.30 - 11.45 14.00 - 16.30",
   "tirsdag 10.30 - 11.45 14.00 - 17.30",
   "fredag 18.00 - 21.00"
  ],
  "hours": [
   {
    "label": "Morgensvømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 360,
       "end": 465
      }
     ],
     [
      {
       "start": 420,
       "end": 540
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Svømmehal/Wellness",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 630,
       "end": 705
      },
      {
       "start": 840,
       "end": 1050
      }
     ],
     [],
     [
      {
       "start": 630,
       "end": 705
      },
      {
       "start": 840,
       "end": 990
      }
     ],
     [
      {
       "start": 1080,
       "end": 1260
      }
     ],
     [
      {
       "start": 600,
       "end": 900
      }
     ],
     [
      {
       "start": 600,
       "end": 900
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-grindsted-svoemmehal",
  "url": "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/",
  "name": "Grindsted Svømmehal",
  "phrases": [
   "mandag 05.45-08.00",
   "lørdag 07.00-08.30",
   "søndag 09.00-15.00",
   "onsdag 05.45-08.00 / 11.00-12.00",
   "lørdag 07.00-08.30 / 12.00-16.00",
   "tirsdag 05.45-08.00 / 13.15-18.30",
   "mandag 05.45-08.00 / 14.00-16.00",
   "fredag 05.45-08.00 / 17.00-21.00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 840,
       "end": 960,
       "note": "14-16 forbeholdt handicappede - men alle er velkomne"
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 795,
       "end": 1110
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 660,
       "end": 720
      },
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      }
     ],
     [
      {
       "start": 345,
       "end": 480
      },
      {
       "start": 1020,
       "end": 1260
      }
     ],
     [
      {
       "start": 420,
       "end": 510
      },
      {
       "start": 720,
       "end": 960
      }
     ],
     [
      {
       "start": 540,
       "end": 900
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Juleferie; varmtvand kun 10:00-15:00",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 1110
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-26",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-30",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 345,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Juleferie; ingen morgensvømning",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 720
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 420,
      "end": 510
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Juleferie",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 900
     }
    ]
   }
  ]
 },
 {
  "id": "dk-arrild-svoemmehal",
  "url": "https://arrild-svoemmehal.dk/information/aabningstider/",
  "name": "Arrild Svømmehal",
  "phrases": [
   "tirsdag: kl. 10 - 12",
   "søndag: kl. 10 - 16",
   "lørdag d. 2/1: kl. 13.00-17.00",
   "onsdag: kl. 15 - 18",
   "fredag: kl. 15 - 19",
   "tirsdag: kl. 10 - 12 & 15 - 20",
   "stilleaften +18 år: kl. 18.30 - 20.30",
   "onsdag: kl. 15 - 18.30 & stilleaften +18 år: kl. 18.30 - 20.30"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 600,
       "end": 720
      },
      {
       "start": 900,
       "end": 1200
      }
     ],
     [
      {
       "start": 900,
       "end": 1110
      }
     ],
     [
      {
       "start": 600,
       "end": 720
      },
      {
       "start": 900,
       "end": 1080
      }
     ],
     [
      {
       "start": 900,
       "end": 1140
      }
     ],
     [
      {
       "start": 780,
       "end": 1020
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Stilleaften 18+",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1110,
       "end": 1230,
       "restricted": true
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 720
     },
     {
      "start": 900,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 900,
      "end": 1080
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Juleferien 21/12-3/1 - Lukket",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 780,
      "end": 1020
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Juleferien 21/12-3/1",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 960
     }
    ]
   }
  ]
 },
 {
  "id": "dk-skaerbaekcentret-svoemmehal",
  "url": "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",
  "name": "Skærbækcentret Svømmehal",
  "phrases": [
   "tirsdag/dienstag/tuesday 06-08",
   "tirsdag/dienstag/tuesday 06-08 10-12",
   "lørdag/samstag/saturday 10-17",
   "tirsdag/dienstag/tuesday 06-08 10-12 14-16",
   "onsdag/mittwoch/wedensday 10-12 14-16 18-21",
   "tirsdag/dienstag/tuesday 06-08 10-12 14-16 19-21",
   "mandag/montag/monday 14.30-16 19.30-21"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 870,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026, special weeks/holidays excepted"
      },
      {
       "start": 1170,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026, special weeks/holidays excepted"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 600,
       "end": 720,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 840,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 1140,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 720,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 840,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 870,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 720,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 840,
       "end": 960,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 1140,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 1020,
       "note": "valid 19.10.2026-20.12.2026"
      },
      {
       "start": 1140,
       "end": 1260,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [
      {
       "start": 600,
       "end": 1020,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ]
    ],
    "validFrom": "2026-10-19",
    "validTo": "2026-12-20",
    "notes": []
   },
   {
    "label": "Stilleaften - kun for voksne",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1080,
       "end": 1260,
       "restricted": true,
       "note": "valid 19.10.2026-20.12.2026"
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-10-19",
    "validTo": "2026-12-20",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-23",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-24",
    "to": "2026-12-24",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 780
     }
    ]
   },
   {
    "from": "2026-12-25",
    "to": "2026-12-25",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 780,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-26",
    "to": "2026-12-26",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-27",
    "to": "2026-12-27",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2026-12-31",
    "label": "Jul 21/12-31/12",
    "kind": "swim",
    "intervals": [
     {
      "start": 540,
      "end": 780
     }
    ]
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "label": "Januar 2027",
    "kind": "swim",
    "intervals": [
     {
      "start": 780,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2027-01-02",
    "to": "2027-01-02",
    "label": "Januar 2027",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     },
     {
      "start": 1140,
      "end": 1260
     }
    ]
   },
   {
    "from": "2027-01-03",
    "to": "2027-01-03",
    "label": "Januar 2027",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 1020
     }
    ]
   }
  ]
 },
 {
  "id": "dk-toender-svoemmehal",
  "url": "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",
  "name": "Tønder Svømmehal",
  "phrases": [
   "mandag morgen: 06:00 - 08:00",
   "helligdage: 10.30-16.00",
   "mandag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00",
   "onsdag morgen: 06:00 - 08:00 eftermiddag/aften 14:00-20:00",
   "mandag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00 aften: 18:00 - 20:00",
   "torsdag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00 aften: 18:00 - 21:00 (fra kl. 20:00 - 21:00",
   "tirsdag morgen: 06:00 - 08:00 eftermiddag: 14:00 - 16:00 aften: 20:00 - 22:00 ( fra kl. 21:00 - 22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      },
      {
       "start": 1200,
       "end": 1260
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "Uge 9-12 ingen åbningstid fra kl. 16-18 (weeks 9-12: no opening 16:00-18:00 within this interval)"
      },
      {
       "start": 840,
       "end": 1200,
       "note": "Uge 9-12 ingen åbningstid fra kl. 16-18 (weeks 9-12: no opening 16:00-18:00 within this interval)"
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 840,
       "end": 960
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "only morning published ordinary Friday"
      }
     ],
     [
      {
       "start": 630,
       "end": 960
      }
     ],
     [
      {
       "start": 630,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   },
   {
    "label": "Aften (kun voksne over 16 år)",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1260,
       "end": 1320,
       "restricted": true
      }
     ],
     [],
     [
      {
       "start": 1200,
       "end": 1260,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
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
    "from": "2026-12-31",
    "to": "2026-12-31",
    "kind": "swim",
    "unconfirmed": true
   },
   {
    "from": "2027-01-01",
    "to": "2027-01-01",
    "kind": "swim",
    "unconfirmed": true
   }
  ]
 },
 {
  "id": "dk-hammel-svoemmehal",
  "url": "https://hichammel.dk/svoemmehal/",
  "name": "Hammel Svømmehal",
  "phrases": [
   "mandag 21/12-26: 06:00 - 08:00",
   "onsdag: 06:00 - 08:00 09:00 - 10:00",
   "lørdag: 10:00 - 16:00",
   "mandag: 06:00 - 08:00 11:00 - 12:00",
   "fredag: 06:00 - 08:00 11:00 - 12:00 14:00 - 15:00",
   "tirsdag: 11:00 - 12:00 14:30 - 15:30",
   "stillesvømning 11:00 - 12:00 14:30 - 16:00",
   "åbningstider d. 26/02-2027 kl. 18.00 - 20.00",
   "stillesvømning 11:00 - 12:00 14:30 - 16:00 20:00 - 21:30",
   "stillesvømning 20:30 - 22:00"
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 660,
       "end": 720
      }
     ],
     [
      {
       "start": 660,
       "end": 720,
       "note": "14:30-15:30 Stillesvømning"
      },
      {
       "start": 870,
       "end": 930,
       "note": "14:30-15:30 Stillesvømning"
      },
      {
       "start": 1230,
       "end": 1320,
       "note": "14:30-15:30 Stillesvømning"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 540,
       "end": 600,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 660,
       "end": 720,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 870,
       "end": 960,
       "note": "09-10 and 20-21:30 Stillesvømning"
      },
      {
       "start": 1200,
       "end": 1290,
       "note": "09-10 and 20-21:30 Stillesvømning"
      }
     ],
     [
      {
       "start": 660,
       "end": 720
      },
      {
       "start": 1080,
       "end": 1200
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "14-15 Stillesvømning"
      },
      {
       "start": 660,
       "end": 720,
       "note": "14-15 Stillesvømning"
      },
      {
       "start": 840,
       "end": 900,
       "note": "14-15 Stillesvømning"
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ],
     [
      {
       "start": 600,
       "end": 960
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": []
   }
  ],
  "exceptions": [
   {
    "from": "2026-12-21",
    "to": "2026-12-21",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 660,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-22",
    "to": "2026-12-22",
    "kind": "swim",
    "intervals": [
     {
      "start": 660,
      "end": 900
     },
     {
      "start": 1080,
      "end": 1200
     }
    ]
   },
   {
    "from": "2026-12-23",
    "to": "2026-12-27",
    "kind": "swim",
    "intervals": []
   },
   {
    "from": "2026-12-28",
    "to": "2026-12-28",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-29",
    "to": "2026-12-29",
    "kind": "swim",
    "intervals": [
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-30",
    "to": "2026-12-30",
    "kind": "swim",
    "intervals": [
     {
      "start": 360,
      "end": 480
     },
     {
      "start": 600,
      "end": 900
     }
    ]
   },
   {
    "from": "2026-12-31",
    "to": "2027-01-01",
    "kind": "swim",
    "intervals": []
   }
  ]
 }
];
export const danish42Pools = entries.map(entry => ({ id: entry.id, url: entry.url, parse: makeParser(entry) }));
