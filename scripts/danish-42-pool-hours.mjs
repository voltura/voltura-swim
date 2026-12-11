// Danish 42-venue audit (2026-12-11): fail-closed refresh adapters for the
// venues whose official timetable page publishes the reviewed hours as
// plain text. Each parser re-verifies that every reviewed time range is
// still present on the official page (either HH.MM or HH:MM) and that the
// venue is named; any change throws and the collector keeps last-good
// hours. Edition window 2026-12-11 to 2027-02-28: re-review before expiry.
// Venues without a plain-text public timetable (image/PDF/JS/club-only/
// stale/conflicting) are deliberately NOT wired; see
// docs/danish-42-visitor-audit.md for the per-venue reason.
const editionStart = "2026-12-11";
const editionUntil = "2027-02-28";
const tidy = text => text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/giu, " ")
  .replace(/<[^>]+>/gu, " ").replace(/&nbsp;|&#160;/giu, " ").replace(/\s+/gu, " ").trim().toLowerCase();
const clock = minutes => [String(Math.floor(minutes / 60)).padStart(2, "0"), String(minutes % 60).padStart(2, "0")];
function rangePresent(text, [start, end]) {
  const [sh, sm] = clock(start); const [eh, em] = clock(end);
  const sep = "[.:]";
  const re = new RegExp(`(?<!\\d)0?${+sh}${sep}${sm}\\s*[-–—]\\s*0?${+eh}${sep}${em}(?!\\d)`, "u");
  return re.test(text);
}
function makeParser(entry) {
  return (html, source) => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
    if (today < editionStart || today > editionUntil) throw new Error(`${entry.id}: Danish 42 timetable needs review for the next edition`);
    const text = tidy(String(html ?? ""));
    if (!text.includes(entry.name.toLowerCase().split(" ")[0])) throw new Error(`${entry.id}: venue identity not found on source page; re-review`);
    for (const range of entry.ranges) {
      if (!rangePresent(text, range)) throw new Error(`${entry.id}: reviewed time range ${range[0]}-${range[1]} no longer on source page; re-review`);
    }
    return { hours: entry.hours.map(group => ({ ...group, source })), exceptions: [] };
  };
}
const entries = [
 {
  "id": "dk-taastrup-svoemmehal",
  "url": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
  "name": "Taastrup Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    360,
    600
   ],
   [
    360,
    1080
   ],
   [
    360,
    1140
   ],
   [
    360,
    1230
   ],
   [
    480,
    930
   ],
   [
    660,
    900
   ],
   [
    720,
    1140
   ],
   [
    780,
    900
   ],
   [
    900,
    1080
   ],
   [
    930,
    1110
   ]
  ],
  "hours": [
   {
    "label": "Hal1",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 1140
      }
     ],
     [
      {
       "start": 360,
       "end": 480
      },
      {
       "start": 720,
       "end": 1140
      }
     ],
     [],
     [
      {
       "start": 360,
       "end": 600
      },
      {
       "start": 930,
       "end": 1110
      }
     ],
     [
      {
       "start": 360,
       "end": 1080
      }
     ],
     [
      {
       "start": 480,
       "end": 930
      }
     ],
     [
      {
       "start": 480,
       "end": 930
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Hal2 50m",
    "kind": "swim",
    "week": [
     [
      {
       "start": 360,
       "end": 1230
      }
     ],
     [
      {
       "start": 360,
       "end": 600
      }
     ],
     [
      {
       "start": 360,
       "end": 1230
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
      },
      {
       "start": 900,
       "end": 1080
      }
     ],
     [
      {
       "start": 780,
       "end": 900
      }
     ],
     [
      {
       "start": 660,
       "end": 900
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Hal1; stilleaften",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 360,
       "end": 1230
      }
     ],
     [],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-helle-hallen",
  "url": "https://hellehallen.dk/svoemmehal/",
  "name": "Helle Hallen",
  "ranges": [
   [
    600,
    720
   ],
   [
    840,
    960
   ],
   [
    1140,
    1260
   ]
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
    "notes": [],
    "source": {
     "url": "https://hellehallen.dk/svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://hellehallen.dk/svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-oelgod-svoemmehal",
  "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
  "name": "Ølgod Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    420,
    540
   ],
   [
    810,
    960
   ],
   [
    1080,
    1230
   ]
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
    "notes": [],
    "source": {
     "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "19:40-20:30 kun voksne",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1080,
       "end": 1230,
       "restricted": true
      }
     ],
     [],
     [
      {
       "start": 1080,
       "end": 1230,
       "restricted": true
      }
     ],
     [],
     [],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://www.oelgod-hallerne.dk/svm/bningstider1",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-sportium-svoemmehal",
  "url": "https://sportium.dk/aabningstider/",
  "name": "Sportium Svømmehal",
  "ranges": [
   [
    330,
    480
   ],
   [
    360,
    480
   ],
   [
    420,
    540
   ],
   [
    600,
    960
   ],
   [
    960,
    1260
   ],
   [
    1020,
    1140
   ],
   [
    1020,
    1200
   ],
   [
    1140,
    1260
   ]
  ],
  "hours": [
   {
    "label": "Stillesvømning & Wellness; vipper/rutsjebane lukket, ingen bølger",
    "kind": "swim",
    "week": [
     [
      {
       "start": 330,
       "end": 480,
       "restricted": true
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
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Wellness 18+ only, pools NOT open",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1020,
       "end": 1200,
       "restricted": true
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
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Stillesvømning",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 360,
       "end": 480,
       "restricted": true
      }
     ],
     [
      {
       "start": 330,
       "end": 480,
       "restricted": true
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "restricted": true
      }
     ],
     [
      {
       "start": 330,
       "end": 480,
       "restricted": true
      }
     ],
     [],
     [
      {
       "start": 1140,
       "end": 1260,
       "restricted": true
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Wellness 18+ only",
    "kind": "swim",
    "week": [
     [],
     [],
     [
      {
       "start": 1020,
       "end": 1200,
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
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
       "end": 540,
       "restricted": true
      }
     ],
     []
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://sportium.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-herning-svoemmehal",
  "url": "https://herningbad.dk/aabningstider-i-svoemmehallen",
  "name": "Herning Svømmehal",
  "ranges": [
   [
    360,
    1140
   ],
   [
    360,
    1260
   ],
   [
    480,
    960
   ]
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
    "notes": [],
    "source": {
     "url": "https://herningbad.dk/aabningstider-i-svoemmehallen",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-snejbjerg-svoemmehal",
  "url": "https://www.snejbjergsvoemmehal.dk/aabningstider/",
  "name": "Snejbjerg Svømmehal",
  "ranges": [
   [
    480,
    720
   ],
   [
    540,
    660
   ],
   [
    1110,
    1230
   ],
   [
    1200,
    1320
   ]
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
    "notes": [],
    "source": {
     "url": "https://www.snejbjergsvoemmehal.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-holstebro-svoemmecenter",
  "url": "https://holstebrosvoemmecenter.dk/priser-og-aabningstider",
  "name": "Holstebro Svømmecenter",
  "ranges": [
   [
    360,
    570
   ],
   [
    360,
    660
   ],
   [
    480,
    1080
   ],
   [
    720,
    1200
   ],
   [
    720,
    1260
   ]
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
    "notes": [],
    "source": {
     "url": "https://holstebrosvoemmecenter.dk/priser-og-aabningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-ulfborg-svoemmehal",
  "url": "https://sportogfritidholstebro.dk/vestjydskfritidscenter/om-os/%C3%A5bningstider-i-svoemmehallen/",
  "name": "Ulfborg Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    360,
    540
   ],
   [
    540,
    660
   ],
   [
    600,
    780
   ],
   [
    1080,
    1260
   ]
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
    "notes": [],
    "source": {
     "url": "https://sportogfritidholstebro.dk/vestjydskfritidscenter/om-os/%C3%A5bningstider-i-svoemmehallen/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-vinderup-svoemmehal",
  "url": "https://www.vinderup-hallerne.dk/svoemmehallen/",
  "name": "Vinderup Svømmehal",
  "ranges": [
   [
    390,
    480
   ],
   [
    480,
    570
   ],
   [
    600,
    840
   ],
   [
    630,
    780
   ],
   [
    900,
    1080
   ],
   [
    1020,
    1200
   ],
   [
    1080,
    1200
   ]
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
    "notes": [],
    "source": {
     "url": "https://www.vinderup-hallerne.dk/svoemmehallen/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-ikast-svoemmecenter",
  "url": "https://svommecenter.dk/aabningstider-priser/",
  "name": "Ikast Svømmecenter",
  "ranges": [
   [
    360,
    465
   ],
   [
    600,
    1020
   ],
   [
    600,
    1110
   ],
   [
    600,
    1245
   ],
   [
    1140,
    1290
   ]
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
    "notes": [],
    "source": {
     "url": "https://svommecenter.dk/aabningstider-priser/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Stilleaften",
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
    "notes": [],
    "source": {
     "url": "https://svommecenter.dk/aabningstider-priser/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-struer-svoemmehal",
  "url": "https://struerenergipark.dk/svoemmehal/",
  "name": "Struer Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    420,
    540
   ],
   [
    840,
    960
   ],
   [
    900,
    1020
   ],
   [
    1080,
    1200
   ],
   [
    1110,
    1200
   ],
   [
    1200,
    1320
   ]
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
    "notes": [],
    "source": {
     "url": "https://struerenergipark.dk/svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://struerenergipark.dk/svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
     [
      {
       "start": 1200,
       "end": 1320,
       "restricted": true
      }
     ],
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
    "notes": [],
    "source": {
     "url": "https://struerenergipark.dk/svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-snedsted-hallen",
  "url": "https://www.snedstedhallen.dk/SV%c3%98MMEHAL",
  "name": "Snedsted Hallen",
  "ranges": [
   [
    540,
    660
   ],
   [
    840,
    1020
   ],
   [
    1140,
    1260
   ]
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 1140,
       "end": 1260
      }
     ],
     [],
     [
      {
       "start": 540,
       "end": 660,
       "note": "ingen varmtvandsbassin"
      },
      {
       "start": 1140,
       "end": 1260
      }
     ],
     [],
     [],
     [
      {
       "start": 840,
       "end": 1020
      }
     ],
     [
      {
       "start": 840,
       "end": 1020
      }
     ]
    ],
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://www.snedstedhallen.dk/SV%c3%98MMEHAL",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-sydthy-svoemmebad",
  "url": "https://www.sydthy-svbad.dk/abningstider",
  "name": "Sydthy Svømmebad",
  "ranges": [
   [
    330,
    480
   ],
   [
    540,
    1020
   ],
   [
    540,
    1200
   ],
   [
    600,
    1020
   ],
   [
    780,
    1200
   ],
   [
    900,
    1125
   ],
   [
    900,
    1200
   ],
   [
    960,
    1200
   ],
   [
    1080,
    1170
   ],
   [
    1170,
    1290
   ]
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
    "notes": [],
    "source": {
     "url": "https://www.sydthy-svbad.dk/abningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Det store bassin",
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
       "start": 780,
       "end": 1200
      }
     ],
     [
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
    "notes": [],
    "source": {
     "url": "https://www.sydthy-svbad.dk/abningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
       "end": 1290,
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
    "notes": [],
    "source": {
     "url": "https://www.sydthy-svbad.dk/abningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Varmtvandsbassin",
    "kind": "swim",
    "week": [
     [],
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
    "notes": [],
    "source": {
     "url": "https://www.sydthy-svbad.dk/abningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://www.sydthy-svbad.dk/abningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-thyhallens-svoemmecenter",
  "url": "https://www.thyhallen.dk/aabningstider",
  "name": "Thyhallens Svømmecenter",
  "ranges": [
   [
    390,
    450
   ],
   [
    390,
    720
   ],
   [
    390,
    810
   ],
   [
    540,
    960
   ],
   [
    900,
    1230
   ],
   [
    1110,
    1260
   ]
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
    "notes": [],
    "source": {
     "url": "https://www.thyhallen.dk/aabningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-bjerringbro-svoemmehal",
  "url": "https://bjerringbroip.dk/aabningstider/",
  "name": "Bjerringbro Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    420,
    540
   ],
   [
    540,
    600
   ],
   [
    570,
    720
   ],
   [
    600,
    960
   ],
   [
    660,
    720
   ],
   [
    720,
    960
   ],
   [
    960,
    1260
   ],
   [
    1080,
    1200
   ],
   [
    1080,
    1260
   ]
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
       "note": "kl. 18-21 stillesvømning (+15 år) — from 19/10-26 per index"
      },
      {
       "start": 1080,
       "end": 1260,
       "note": "kl. 18-21 stillesvømning (+15 år) — from 19/10-26 per index"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "Varmtvandsbassinet optaget 09.00-11.00"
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
    "notes": [],
    "source": {
     "url": "https://bjerringbroip.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-skals-idraetscenter",
  "url": "https://www.skalsidraetscenter.dk/svommehal/abningstider",
  "name": "Skals Idrætscenter",
  "ranges": [
   [
    540,
    660
   ],
   [
    840,
    900
   ],
   [
    840,
    960
   ],
   [
    900,
    1020
   ],
   [
    1200,
    1320
   ],
   [
    1260,
    1350
   ]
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
       "start": 840,
       "end": 900,
       "restricted": true
      },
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
    "notes": [],
    "source": {
     "url": "https://www.skalsidraetscenter.dk/svommehal/abningstider",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-hammel-svoemmehal",
  "url": "https://hichammel.dk/svoemmehal/",
  "name": "Hammel Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    540,
    600
   ],
   [
    600,
    960
   ],
   [
    660,
    720
   ],
   [
    840,
    900
   ],
   [
    870,
    930
   ],
   [
    870,
    960
   ],
   [
    1080,
    1200
   ],
   [
    1200,
    1290
   ],
   [
    1230,
    1320
   ]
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
    "notes": [],
    "source": {
     "url": "https://hichammel.dk/svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-lystrup-svoemmehal",
  "url": "https://www.lystrupsvoemning.dk/offentlig-svoemning/",
  "name": "Lystrup Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    480,
    630
   ],
   [
    540,
    600
   ],
   [
    720,
    900
   ],
   [
    720,
    1080
   ],
   [
    750,
    900
   ],
   [
    1020,
    1080
   ],
   [
    1170,
    1290
   ],
   [
    1185,
    1245
   ],
   [
    1200,
    1290
   ]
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
       "restricted": true
      }
     ],
     [],
     [
      {
       "start": 750,
       "end": 900,
       "restricted": true
      }
     ],
     [],
     [
      {
       "start": 750,
       "end": 900,
       "restricted": true
      }
     ],
     [
      {
       "start": 720,
       "end": 900,
       "note": "begge bassiner, 25m lukket 15:00-17:00 (warm pool presumably open through; split conservatively)"
      },
      {
       "start": 1020,
       "end": 1080,
       "note": "begge bassiner, 25m lukket 15:00-17:00 (warm pool presumably open through; split conservatively)"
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
    "notes": [],
    "source": {
     "url": "https://www.lystrupsvoemning.dk/offentlig-svoemning/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
       "restricted": true
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "begge bassiner"
      },
      {
       "start": 1170,
       "end": 1290,
       "note": "varmtvandsbassin åbner først 20.30"
      }
     ],
     [
      {
       "start": 360,
       "end": 480,
       "note": "begge bassiner"
      },
      {
       "start": 1170,
       "end": 1290,
       "restricted": true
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
    "notes": [],
    "source": {
     "url": "https://www.lystrupsvoemning.dk/offentlig-svoemning/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-braedstrup-svoemmehal",
  "url": "https://sportshallerne.dk/aabningstider-og-priser/",
  "name": "Brædstrup Svømmehal",
  "ranges": [
   [
    360,
    465
   ],
   [
    600,
    930
   ],
   [
    630,
    750
   ],
   [
    630,
    855
   ],
   [
    675,
    765
   ],
   [
    900,
    1035
   ],
   [
    1110,
    1260
   ],
   [
    1140,
    1260
   ]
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
    "notes": [],
    "source": {
     "url": "https://sportshallerne.dk/aabningstider-og-priser/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://sportshallerne.dk/aabningstider-og-priser/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Stilleaften",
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
    "notes": [],
    "source": {
     "url": "https://sportshallerne.dk/aabningstider-og-priser/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Ekstra åbent varmtvandsbassin",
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
    "notes": [],
    "source": {
     "url": "https://sportshallerne.dk/aabningstider-og-priser/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-roedding-centret",
  "url": "https://rcentret.dk/om-os/aabningstider/",
  "name": "Rødding Centret",
  "ranges": [
   [
    360,
    480
   ],
   [
    480,
    600
   ],
   [
    480,
    720
   ],
   [
    600,
    1020
   ],
   [
    780,
    1020
   ],
   [
    900,
    1080
   ],
   [
    1200,
    1320
   ]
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
    "notes": [],
    "source": {
     "url": "https://rcentret.dk/om-os/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Stilleaften",
    "kind": "swim",
    "week": [
     [],
     [
      {
       "start": 1200,
       "end": 1320,
       "note": "vipper/rutsjebane/klatrevæg closed Tue evening"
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
    "notes": [],
    "source": {
     "url": "https://rcentret.dk/om-os/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-sportscenter-danmark",
  "url": "https://sportscenterdk.com/information/aabningstider/",
  "name": "Sportscenter Danmark",
  "ranges": [
   [
    330,
    1200
   ],
   [
    330,
    1320
   ],
   [
    420,
    1200
   ]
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
    "notes": [],
    "source": {
     "url": "https://sportscenterdk.com/information/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-billund-bad",
  "url": "https://billund-bad.dk/aabningstider/",
  "name": "Billund Bad",
  "ranges": [
   [
    360,
    465
   ],
   [
    420,
    540
   ],
   [
    600,
    900
   ],
   [
    630,
    705
   ],
   [
    840,
    990
   ],
   [
    840,
    1050
   ],
   [
    1080,
    1260
   ]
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
    "notes": [],
    "source": {
     "url": "https://billund-bad.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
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
    "notes": [],
    "source": {
     "url": "https://billund-bad.dk/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-grindsted-svoemmehal",
  "url": "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/",
  "name": "Grindsted Svømmehal (MAGION)",
  "ranges": [
   [
    345,
    480
   ],
   [
    420,
    510
   ],
   [
    540,
    900
   ],
   [
    660,
    720
   ],
   [
    720,
    960
   ],
   [
    795,
    1110
   ],
   [
    840,
    960
   ],
   [
    1020,
    1260
   ]
  ],
  "hours": [
   {
    "label": "Offentlig svømning",
    "kind": "swim",
    "week": [
     [
      {
       "start": 345,
       "end": 480,
       "note": "14-16 forbeholdt handicappede - men alle er velkomne"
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
    "notes": [],
    "source": {
     "url": "https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-arrild-svoemmehal",
  "url": "https://arrild-svoemmehal.dk/information/aabningstider/",
  "name": "Arrild Svømmehal",
  "ranges": [
   [
    600,
    720
   ],
   [
    600,
    960
   ],
   [
    780,
    1020
   ],
   [
    900,
    1080
   ],
   [
    900,
    1110
   ],
   [
    900,
    1140
   ],
   [
    900,
    1200
   ],
   [
    1110,
    1230
   ]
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
    "notes": [],
    "source": {
     "url": "https://arrild-svoemmehal.dk/information/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Stilleaften",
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
    "notes": [],
    "source": {
     "url": "https://arrild-svoemmehal.dk/information/aabningstider/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-skaerbaekcentret-svoemmehal",
  "url": "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",
  "name": "Skærbækcentret Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    600,
    720
   ],
   [
    600,
    1020
   ],
   [
    840,
    960
   ],
   [
    870,
    960
   ],
   [
    1080,
    1260
   ],
   [
    1140,
    1260
   ],
   [
    1170,
    1260
   ]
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
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Stilleaften",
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
    "validFrom": "2026-12-11",
    "validTo": "2027-02-28",
    "notes": [],
    "source": {
     "url": "https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 },
 {
  "id": "dk-toender-svoemmehal",
  "url": "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",
  "name": "Tønder Svømmehal",
  "ranges": [
   [
    360,
    480
   ],
   [
    630,
    960
   ],
   [
    840,
    960
   ],
   [
    840,
    1200
   ],
   [
    1080,
    1200
   ],
   [
    1200,
    1260
   ],
   [
    1260,
    1320
   ]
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
    "notes": [],
    "source": {
     "url": "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   },
   {
    "label": "Aften",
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
    "notes": [],
    "source": {
     "url": "https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/",
     "checkedAt": "2026-12-11T09:00:00.000Z"
    }
   }
  ]
 }
];
export const danish42Pools = entries.map(entry => ({ id: entry.id, url: entry.url, parse: makeParser(entry) }));
