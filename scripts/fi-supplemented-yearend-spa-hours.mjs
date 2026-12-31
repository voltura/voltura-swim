import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { dateIn } from "./finnish-pool-hours-shared.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";

// Exact official 2026/27 editions with dated operator supplements.
const specs =
[
  {
    "id": "fi-lohja-spa",
    "name": "Lohja Spa",
    "sectionName": "Lohja Spa",
    "operator": "",
    "code": "444",
    "address": "Ylhäntie 1, 09120 Karjalohja",
    "website": "https://www.lohjaspa.fi/",
    "environment": "indoor",
    "reserved": false,
    "url": "https://www.lohjaspa.fi/kylpyla/aukioloajat-hinnat/",
    "title": "Kylpylän aukioloajat ja hinnat | Lohja Spa Resort",
    "digest": "8bdc34afacb209661d2cd2608dd9eb37f3d8b7e2ad0d20df6d3daffba2b3331b",
    "priorHash": "1643cb716a6421c3862b5f3512a235c55bf01f252ed5009658b1794144de4a01",
    "through": "2027-01-31",
    "evidence": [
      "Kylpylän aukioloajat 21.12.2026-10.1.2027, katso täältä",
      "Kylpylän aukioloajat 11.1.2027 alkaen Aamu-uinti talon majoittuville vieraille ma-su klo 10.00-12.00 ma-to klo 14.00 – 20.00 pe klo 14.00 – 22.00, K18 19.30-22.00 la klo 12.00 -22.00, K18 19.30-22.00 su klo 12.00 – 18.00",
      "kylpylään tulee saapua viimeistään 60 min ennen kylpylän sulkeutumisaikaa, uintiaika päättyy 30 min ja saunomisaika 15 min ennen sulkemisaikaa"
    ],
    "pdf": {
      "url": "https://www.lohjaspa.fi/wp-content/uploads/sites/2/2026/11/Kylpyla-joulu-ja-uusivuosi-2026.pdf",
      "sha256": "c0471d2a8f8d8fd2afb756d09ea49ad575ea518bb5b4319222ba6b43c54ad32a",
      "linkText": "täältä"
    },
    "hours": [
      {
        "label": "Kylpylä",
        "kind": "swim",
        "week": [
          [],
          [],
          [],
          [],
          [],
          [],
          []
        ],
        "validFrom": "2026-12-21",
        "validTo": "2027-01-10",
        "notes": [
          "Pe ja la klo 19.30–22 vain yli 18-vuotiaille. Joulun ja uudenvuoden poikkeusohjelmassa myös 31.12. aikuisten ilta klo 19.30–22.",
          "Uintiaika päättyy 30 min ja sauna-aika 15 min ennen sulkemista. Aamu-uinti klo 10–12 vain majoittuville vieraille."
        ]
      },
      {
        "label": "Sisäänpääsy",
        "kind": "entry",
        "week": [
          [],
          [],
          [],
          [],
          [],
          [],
          []
        ],
        "validFrom": "2026-12-21",
        "validTo": "2027-01-10",
        "notes": [
          "Saavu viimeistään 60 minuuttia ennen kylpylän sulkeutumista."
        ]
      },
      {
        "label": "Kylpylä",
        "kind": "swim",
        "week": [
          [
            {
              "start": 840,
              "end": 1170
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
              "start": 840,
              "end": 1170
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
              "start": 840,
              "end": 1290
            }
          ],
          [
            {
              "start": 720,
              "end": 1290
            }
          ],
          [
            {
              "start": 720,
              "end": 1050
            }
          ]
        ],
        "validFrom": "2027-01-11",
        "validTo": "2027-01-31",
        "notes": [
          "Pe ja la klo 19.30–22 vain yli 18-vuotiaille. Joulun ja uudenvuoden poikkeusohjelmassa myös 31.12. aikuisten ilta klo 19.30–22.",
          "Uintiaika päättyy 30 min ja sauna-aika 15 min ennen sulkemista. Aamu-uinti klo 10–12 vain majoittuville vieraille."
        ]
      },
      {
        "label": "Sisäänpääsy",
        "kind": "entry",
        "week": [
          [
            {
              "start": 840,
              "end": 1140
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
              "start": 840,
              "end": 1140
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
              "start": 840,
              "end": 1260
            }
          ],
          [
            {
              "start": 720,
              "end": 1260
            }
          ],
          [
            {
              "start": 720,
              "end": 1020
            }
          ]
        ],
        "validFrom": "2027-01-11",
        "validTo": "2027-01-31",
        "notes": [
          "Saavu viimeistään 60 minuuttia ennen kylpylän sulkeutumista."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-21",
        "to": "2026-12-22",
        "kind": "swim",
        "intervals": [
          {
            "start": 840,
            "end": 1170
          }
        ]
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1170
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
            "end": 1110
          }
        ]
      },
      {
        "from": "2026-12-25",
        "to": "2026-12-26",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1290
          }
        ]
      },
      {
        "from": "2026-12-27",
        "to": "2026-12-27",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1170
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
            "end": 1170
          }
        ]
      },
      {
        "from": "2026-12-31",
        "to": "2027-01-02",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1290
          }
        ]
      },
      {
        "from": "2027-01-03",
        "to": "2027-01-03",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1170
          }
        ]
      },
      {
        "from": "2027-01-04",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": [
          {
            "start": 600,
            "end": 1170
          }
        ]
      },
      {
        "from": "2027-01-07",
        "to": "2027-01-07",
        "kind": "swim",
        "intervals": [
          {
            "start": 840,
            "end": 1170
          }
        ]
      },
      {
        "from": "2027-01-08",
        "to": "2027-01-08",
        "kind": "swim",
        "intervals": [
          {
            "start": 840,
            "end": 1290
          }
        ]
      },
      {
        "from": "2027-01-09",
        "to": "2027-01-09",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
            "end": 1290
          }
        ]
      },
      {
        "from": "2027-01-10",
        "to": "2027-01-10",
        "kind": "swim",
        "intervals": [
          {
            "start": 720,
            "end": 1050
          }
        ]
      },
      {
        "from": "2026-12-21",
        "to": "2026-12-22",
        "kind": "entry",
        "intervals": [
          {
            "start": 840,
            "end": 1140
          }
        ]
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "entry",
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
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1080
          }
        ]
      },
      {
        "from": "2026-12-25",
        "to": "2026-12-26",
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1260
          }
        ]
      },
      {
        "from": "2026-12-27",
        "to": "2026-12-27",
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1140
          }
        ]
      },
      {
        "from": "2026-12-28",
        "to": "2026-12-30",
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1140
          }
        ]
      },
      {
        "from": "2026-12-31",
        "to": "2027-01-02",
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1260
          }
        ]
      },
      {
        "from": "2027-01-03",
        "to": "2027-01-03",
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1140
          }
        ]
      },
      {
        "from": "2027-01-04",
        "to": "2027-01-06",
        "kind": "entry",
        "intervals": [
          {
            "start": 600,
            "end": 1140
          }
        ]
      },
      {
        "from": "2027-01-07",
        "to": "2027-01-07",
        "kind": "entry",
        "intervals": [
          {
            "start": 840,
            "end": 1140
          }
        ]
      },
      {
        "from": "2027-01-08",
        "to": "2027-01-08",
        "kind": "entry",
        "intervals": [
          {
            "start": 840,
            "end": 1260
          }
        ]
      },
      {
        "from": "2027-01-09",
        "to": "2027-01-09",
        "kind": "entry",
        "intervals": [
          {
            "start": 720,
            "end": 1260
          }
        ]
      },
      {
        "from": "2027-01-10",
        "to": "2027-01-10",
        "kind": "entry",
        "intervals": [
          {
            "start": 720,
            "end": 1020
          }
        ]
      }
    ]
  },
  {
    "id": "fi-kamp-spa",
    "name": "Kämp Spa",
    "sectionName": "Kämp Spa",
    "operator": "Kämp Spa",
    "code": "091",
    "address": "Pohjoisesplanadi 29, 00100 Helsinki",
    "website": "https://kampspa.com/opening-hours",
    "environment": "indoor",
    "reserved": true,
    "url": "https://kampspa.com/opening-hours",
    "title": "Opening Hours | Kämp Spa",
    "digest": "180459e8381d2238ff64d3081a4ccda4a9a112cdd2b3dc583826271b8f9baab8",
    "priorHash": "09faf503a135f47484a79247d994d6a765c3a05b36327854d4898c1337f2da68",
    "through": "2027-01-31",
    "evidence": [
      "Kämp Spa Mon - Fri 8 AM - 9 PM Sat 9 AM - 8 PM Sun 9 AM - 6 PM",
      "31.12.2026 9 AM - 6 PM 1.1.2027 9 AM - 6 PM 6.1.2027 9 AM - 6 PM"
    ],
    "extraPages": [
      {
        "url": "https://kampspa.com/spa-etiquette",
        "digest": "d411a4fa9c3997909d7136b1fcec62bc6286cca3e0e7a731f554033ba68ccea5",
        "evidence": [
          "The pool and sauna area must be vacated 15 minutes before Kämp Spa closes."
        ]
      },
      {
        "url": "https://kampspa.com/faq",
        "digest": "90f52824a5cb3755b7351ebe5b6fbb56171f528bf82463d46574eea67b5bf343",
        "evidence": [
          "Access to Kämp Spa is included in all Kämp Spa treatments and packages.",
          "Spa access is also included in Premium Deluxe rooms, Executive rooms and Suites",
          "Visiting time is 2 hours."
        ]
      }
    ],
    "hours": [
      {
        "label": "Kämp Spa (hoito/paketti/jäsenyys)",
        "kind": "swim",
        "week": [
          [
            {
              "start": 480,
              "end": 1245
            }
          ],
          [
            {
              "start": 480,
              "end": 1245
            }
          ],
          [
            {
              "start": 480,
              "end": 1245
            }
          ],
          [
            {
              "start": 480,
              "end": 1245
            }
          ],
          [
            {
              "start": 480,
              "end": 1245
            }
          ],
          [
            {
              "start": 540,
              "end": 1185
            }
          ],
          [
            {
              "start": 540,
              "end": 1065
            }
          ]
        ],
        "validFrom": "2026-12-12",
        "validTo": "2027-01-31",
        "notes": [
          "Sisäänpääsy hoidon, kylpyläpaketin, Premium Deluxe/Executive-huoneen tai sviitin tai jäsenyyden yhteydessä; ikäraja 16 vuotta.",
          "Allas- ja sauna-alueelta poistuttava 15 min ennen sulkemista; käyntiaika 2 h. Jäsenet voivat käydä aukioloaikojen puitteissa."
        ]
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-24",
        "to": "2026-12-24",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 1065
          }
        ]
      },
      {
        "from": "2026-12-25",
        "to": "2026-12-25",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 1065
          }
        ]
      },
      {
        "from": "2026-12-26",
        "to": "2026-12-26",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 1065
          }
        ]
      },
      {
        "from": "2026-12-31",
        "to": "2026-12-31",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 1065
          }
        ]
      },
      {
        "from": "2027-01-01",
        "to": "2027-01-01",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 1065
          }
        ]
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": [
          {
            "start": 540,
            "end": 1065
          }
        ]
      }
    ]
  },
  {
    "id": "fi-luoto-kuopio",
    "name": "Luoto Kuopio",
    "sectionName": "Luoto Kuopio",
    "operator": "",
    "code": "297",
    "address": "Makasiininkatu 5, 70100 Kuopio",
    "website": "https://www.luotokuopio.fi/fi/tilat-ja-palvelut",
    "environment": "indoor",
    "reserved": false,
    "url": "https://www.luotokuopio.fi/fi/saunan-aukioloajat-ja-hinnasto",
    "title": "Saunamme tarjoaa löydyt aamusta iltaan | Luoto Kuopio",
    "digest": "891e08b4eb17bf4adebe94314fbc5fe27aec2f5dc3634e18f1d52ddf04ab9d22",
    "priorHash": "1b2d4bb6ea6c68514abb00f8b1306b39588852c63f8a15606d3af69eae7113a5",
    "through": "2027-01-31",
    "evidence": [
      "Aukioloajat Katso aukioloajat täältä"
    ],
    "extraPages": [
      {
        "url": "https://www.luotokuopio.fi/fi/yhteystiedot-aukioloajat-ja-saapuminen",
        "digest": "d456728151fa6b1bc19148f06c2c9a37d37af31d4811a6669168c7d1a1e10225",
        "linkText": "täältä",
        "evidence": [
          "Sauna Ma kiinni Ti–pe klo 11–22 La klo 12–22 Su klo 12–17 Vastaanotamme viimeiset saunojat tuntia ennen sulkemisaikaa.",
          "Ke 6.1. Loppiainen Suljettu"
        ]
      }
    ],
    "hours": [
      {
        "kind": "entry",
        "label": "Viimeiset saunojat sisään",
        "week": [
          [],
          [
            {
              "start": 660,
              "end": 1260
            }
          ],
          [
            {
              "start": 660,
              "end": 1260
            }
          ],
          [
            {
              "start": 660,
              "end": 1260
            }
          ],
          [
            {
              "start": 660,
              "end": 1260
            }
          ],
          [
            {
              "start": 720,
              "end": 1260
            }
          ],
          [
            {
              "start": 720,
              "end": 960
            }
          ]
        ],
        "notes": [],
        "validFrom": "2026-12-12",
        "validTo": "2027-01-31"
      },
      {
        "kind": "swim",
        "label": "Sauna",
        "week": [
          [],
          [
            {
              "start": 660,
              "end": 1320
            }
          ],
          [
            {
              "start": 660,
              "end": 1320
            }
          ],
          [
            {
              "start": 660,
              "end": 1320
            }
          ],
          [
            {
              "start": 660,
              "end": 1320
            }
          ],
          [
            {
              "start": 720,
              "end": 1320
            }
          ],
          [
            {
              "start": 720,
              "end": 1020
            }
          ]
        ],
        "notes": [
          "Ma suljettu. Saunomisaika 2 h, ei ennakkovarausta yleiseen saunaan."
        ],
        "validFrom": "2026-12-12",
        "validTo": "2027-01-31"
      }
    ],
    "exceptions": [
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "entry",
        "unconfirmed": true
      },
      {
        "from": "2026-12-23",
        "to": "2026-12-23",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2026-12-24",
        "to": "2026-12-24",
        "kind": "entry",
        "unconfirmed": true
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
        "kind": "entry",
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
        "kind": "entry",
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
        "kind": "entry",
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
        "kind": "entry",
        "unconfirmed": true
      },
      {
        "from": "2027-01-01",
        "to": "2027-01-01",
        "kind": "swim",
        "unconfirmed": true
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "entry",
        "intervals": []
      },
      {
        "from": "2027-01-06",
        "to": "2027-01-06",
        "kind": "swim",
        "intervals": []
      }
    ]
  }
];
const hash = (hours,exceptions) => createHash("sha256").update(JSON.stringify([hours.map(({source,...rest})=>({...rest,source:source.url})),exceptions])).digest("hex");
function programme(spec,source) {
  return {hours:spec.hours.map(h=>({...structuredClone(h),source})),exceptions:structuredClone(spec.exceptions)};
}
function prove(html,origin,digest,evidence,title) {
  const a=reviewedArticleFingerprint(html,origin);
  if(a.digest!==digest || title&&a.title!==title || !evidence.every(x=>a.text.includes(x)))
    throw Error("Supplemented Finnish spa edition changed");
}
function hasUnexpectedAlert(html) {
  const $=load(html);
  return $("meta[http-equiv=refresh i]").length || $("[role=alert]").filter((_,el)=>$(el).text().trim() || !$(el).closest("[hidden],[aria-hidden=true i]").length).length;
}
function requireLink(html,origin,url,text) {
  const $=load(html);
  $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(node).attr("style"))).remove();
  const links=$("a[href]").filter((_,el)=>{try{return new URL(el.attribs.href,origin).href===url && $(el).text().trim().replace(/\s+/gu," ")===text;}catch{return false;}});
  if(links.length!==1)throw Error("Finnish spa supplementary link changed");
}
export const supplementedYearEndSpaPools = specs.map(spec=>({
  id:spec.id,url:spec.url,through:spec.through,
  matches(f,s) {
    return f.id===spec.id && f.name===spec.name && (f.operator??"")===spec.operator && f.municipalityCode===spec.code &&
      f.sections.length===1 && s.id===spec.id && s.name===spec.sectionName && s.address===spec.address && s.website===spec.website &&
      s.environment===spec.environment && Boolean(s.reservationOnly)===spec.reserved && !s.memberSwimming && !s.nonPublicAccess && !f.upcoming;
  },
  async readPages({fetchImpl,canStartSource,priorPage}) {
    const read=async(url)=>{const prior=await priorPage?.(url);if(typeof prior==="string")return prior;
      if(!canStartSource())throw Error("Supplemented Finnish spa check deferred");return fetchNordicSource(url,{fetchImpl});};
    const primary=await read(spec.url), extra={};
    for(const p of spec.extraPages??[])extra[p.url]=await read(p.url);
    if(spec.pdf){if(!canStartSource())throw Error("Finnish spa holiday schedule deferred"); extra.bytes=await readNordicVisitorDocument(spec.pdf.url,fetchImpl,{label:"Finnish"});}
    return [primary,extra];
  },
  parse(html,source,id,extra) {
    const day=dateIn(source);
    if(id!==spec.id || source.url!==spec.url || day<"2026-12-31" || day>spec.through ||
      hasUnexpectedAlert(html)) throw Error("Spa schedule identity/edition changed");
    prove(html,spec.url,spec.digest,spec.evidence,spec.title);
    for(const p of spec.extraPages??[]){if(p.linkText)requireLink(html,spec.url,p.url,p.linkText);prove(extra?.[p.url],p.url,p.digest,p.evidence);}
    if(spec.pdf){requireLink(html,spec.url,spec.pdf.url,spec.pdf.linkText);
      if(!(extra?.bytes instanceof Uint8Array)||createHash("sha256").update(extra.bytes).digest("hex")!==spec.pdf.sha256)
        throw Error("Finnish spa holiday schedule changed");}
    return programme(spec,source);
  },
  ownsPrevious(s,result,now) {
    const h=s.sources.hours;
    if(s.holidays?.length||s.closure||s.sources.hoursSupplement||s.sources.specialHours||h?.url!==spec.url ||
      !Number.isFinite(Date.parse(h.checkedAt)) || Date.parse(h.checkedAt)>+new Date(now) ||
      s.hours.some(x=>x.source?.url!==spec.url || !(Date.parse(x.source.checkedAt)<=+new Date(now)))) return false;
    return hash(s.hours,s.exceptions)===spec.priorHash ||
      (same(s.hours,programme(spec,h).hours) && same(s.exceptions,spec.exceptions));
  }
}));
