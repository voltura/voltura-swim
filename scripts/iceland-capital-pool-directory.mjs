// The metropolitan municipalities (SSH) added this joint public pool directory in 2026.
// https://www.ssh.is/is/utgefid-efni/arsskyrsla-2026
// Veitingasala denotes available food/refreshment sales, not necessarily a cafe with tables.
// Ungbarnaaðstaða denotes infant facilities, NOT baby-swim classes. No absences are inferred.
import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
const checkedAt="2026-12-31T15:52:00.000Z";
const specs=
[
  {
    "sectionId": "is-alftaneslaug",
    "slug": "alftaneslaug",
    "heading": "Álftaneslaug",
    "municipality": "Garðabær",
    "operatorLink": "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug",
    "website": "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug",
    "destination": [
      "Álftaneslaug",
      "",
      "1300",
      "Álftaneslaug",
      "Breiðumýri, 225 Garðabæ",
      "mixed",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      }
    },
    "digest": "73aa19d4e5fdfe6b67070386cd54c69e67da7fd3527a9b6ba6ed7b77cab2f130"
  },
  {
    "sectionId": "is-asgardslaug",
    "slug": "asgardslaug",
    "heading": "Ásgarðslaug",
    "municipality": "Garðabær",
    "operatorLink": "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug",
    "website": "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug",
    "destination": [
      "Ásgarðslaug Garðabæ",
      "",
      "1300",
      "Ásgarðslaug Garðabæ",
      "Ásgarði, 210 Garðabæ",
      "outdoor",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      }
    },
    "digest": "3a3f2c4d5e3d7fe9228266960f3c69fd1a83e91bcf2351feb5b368260c8c78da"
  },
  {
    "sectionId": "is-klebergslaug",
    "slug": "klebergslaug",
    "heading": "Klébergslaug",
    "municipality": "Reykjavík",
    "operatorLink": "https://reykjavik.is/klebergslaug",
    "website": "https://reykjavik.is/klebergslaug",
    "destination": [
      "Klébergslaug",
      "Reykjavíkurborg",
      "0000",
      "Klébergslaug",
      "Kollagrund 4, 116 Reykjavík",
      "outdoor",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://reykjavik.is/klebergslaug",
        "checkedAt": "2026-12-10T21:26:00.000Z"
      }
    },
    "digest": "4eb98a0e81bf17f6177289910aa7f89ae3c7fab40177f7e6e43bf60c9d521228",
    "geometryPriorSource": {
      "url": "https://reykjavik.is/klebergslaug",
      "checkedAt": "2026-12-10T21:26:00.000Z"
    }
  },
  {
    "sectionId": "is-lagafellslaug",
    "slug": "lagafellslaug",
    "heading": "Lágafellslaug",
    "municipality": "Mosfellsbær",
    "operatorLink": "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/",
    "website": "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/",
    "destination": [
      "Lágafellslaug",
      "",
      "1604",
      "Lágafellslaug",
      "Lækjarhlíð 1a, 270 Mosfellsbæ",
      "mixed",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      }
    },
    "digest": "465ace8b32ffb080c33ec9886db9d76ae7403f569edf9ff1f452e971c0fb0962"
  },
  {
    "sectionId": "is-salalaug",
    "slug": "salalaug",
    "heading": "Salalaug",
    "municipality": "Kópavogur",
    "operatorLink": "https://eldri.kopavogur.is/is/mannlif/ithrottafelog-og-mannvirki/sundlaugar/salalaug",
    "website": "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/salalaug",
    "destination": [
      "Salalaug",
      "",
      "1000",
      "Salalaug",
      "Versölum 3, 201 Kópavogi",
      "indoor",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/salalaug",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      },
      "gym": {
        "url": "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/salalaug",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      }
    },
    "digest": "b0b7c53141fa8fa9e894dbe039353508dd36b001b7487b1866f59658577b016a",
    "priorVisit": {
      "url": "https://sjalfsbjorg.is/thekkingarmidstod/tomstundir/ithrottir/sundlaugar/",
      "checkedAt": "2026-12-11T11:21:13.447Z"
    }
  },
  {
    "sectionId": "is-seltjarnarneslaug",
    "slug": "sundlaug-seltjarnarness",
    "heading": "Sundlaug Seltjarnarness",
    "municipality": "Seltjarnarnes",
    "operatorLink": "https://www.seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug",
    "website": "https://laug.is/laug/seltjarnarneslaug",
    "destination": [
      "Seltjarnarneslaug",
      "",
      "1100",
      "Seltjarnarneslaug",
      "Suðurströnd 8, 170 Seltjarnarnes",
      "outdoor",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://www.seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      }
    },
    "digest": "e26c46c28ded58d9a96367bcec61ec7d78c5be94119c3cdf08d2b166c4ee8fa2"
  },
  {
    "sectionId": "is-sundlaug-kopavogs",
    "slug": "kopavogslaug",
    "heading": "Kópavogslaug",
    "municipality": "Kópavogur",
    "operatorLink": "https://eldri.kopavogur.is/is/mannlif/ithrottafelog-og-mannvirki/sundlaugar/kopavogslaug",
    "website": "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug",
    "destination": [
      "Kópavogslaug",
      "",
      "1000",
      "Kópavogslaug",
      "Borgarholtsbraut 17, 200 Kópavogi",
      "mixed",
      false
    ],
    "unknownPrior": {
      "cafe": {
        "url": "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/kopavogslaug",
        "checkedAt": "2026-12-10T21:30:00.000Z"
      }
    },
    "digest": "64664daf70f06de4b60d885f493b57889055dc85fd4a1ba94041184230ce6dc3"
  }
];
const urlFor=spec=>"https://utumallt.is/sundlaug/"+spec.slug;
const byUrl=new Map(specs.map(spec=>[urlFor(spec),spec]));
const normalize=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
const gymProof="Í húsinu er einnig að finna líkamsrækt, Lemon veitingastað";
export const icelandCapitalVisitorReviews=specs.map(spec=>({
  sectionId:spec.sectionId,website:spec.website,destination:spec.destination,checkedAt,url:urlFor(spec),digest:spec.digest,
  capitalDirectory:true,unknownPrior:spec.unknownPrior,
  amenities:{cafe:"Veitingasala",...(spec.slug==="salalaug"?{gym:gymProof}:{})},
  visitLinkTitle:spec.slug==="salalaug"?"Veitingar og líkamsrækt":"Veitingasala",visitProof:"Veitingasala",
  ...(spec.slug==="salalaug"?{supplementalVisit:{prior:spec.priorVisit,proof:gymProof,
    note:"Líkamsrækt og Lemon veitingastaður eru í íþróttamiðstöðinni. Athugið aðgang og verð hjá viðkomandi rekstraraðila."}}:{}),
}));
export const icelandCapitalPoolReviews=specs.filter(spec=>spec.slug==="klebergslaug").map(spec=>({
  sectionId:spec.sectionId,website:spec.website,destination:spec.destination,checkedAt,url:urlFor(spec),digest:spec.digest,
  capitalDirectory:true,geometryPriorSource:spec.geometryPriorSource,
  geometryPrior:[{name:"Sundlaug",kind:"lap"},{name:"Vaðlaug",kind:"leisure"}],
  pools:[{name:"Sundlaug",kind:"lap",measuredLength:16.7,proof:"Þar er sundlaug (16.7 metrar)"},
    {name:"Vaðlaug",kind:"leisure",proof:"Vaðlaug"}],
}));
// Only the named public operator-linked record and its actual facility tags.
// Rating widgets and unrelated advertisements are outside the projection.
export function capitalDirectoryEvidence(html,url){
  const spec=byUrl.get(url);if(!spec)throw Error("Unknown metropolitan swimming pool");
  const $=load(html),visible=el=>el.length===1&&!el.closest("[hidden],[inert],[aria-hidden=true i],template").length&&
    ![el,...el.parents().toArray().map(n=>$(n))].some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(n.attr("style")??""));
  const article=$("main .node--type-swimming-pool"),heading=article.find("h1"),description=article.find(".field--name-field-details"),
    operator=article.find(".field--name-field-links a"),municipality=article.find(".field--name-field-municipality .taxonomy-municipality .field--name-name"),
    tags=article.find(".info-primary__wrapper .field--name-name"),tagNames=tags.toArray().map(n=>normalize($(n).text())),
    title=$("head title"),canonical=$("head link[rel=canonical]");
  if(![article,heading,description,operator,municipality].every(visible)||title.length!==1||
    normalize(title.text())!==spec.heading+" | Út um allt ... höfuðborgarsvæðið"||canonical.length!==1||canonical.attr("href")!==url||
    $("meta[http-equiv=refresh i]").length||normalize(heading.text())!==spec.heading||operator.attr("href")!==spec.operatorLink||
    normalize(municipality.text())!==spec.municipality||tags.length!==new Set(tagNames).size||!tags.toArray().every(n=>visible($(n)))||
    !tagNames.includes("Veitingasala")||spec.slug==="klebergslaug"&&!normalize(description.text()).includes("Þar er sundlaug (16.7 metrar)")||
    spec.slug==="salalaug"&&!normalize(description.text()).includes(gymProof))throw Error("Changed metropolitan pool identity or facility evidence");
  return Buffer.from(JSON.stringify([url,spec.heading,spec.municipality,spec.operatorLink,normalize(description.text()),tagNames]));
}
export async function readCapitalDirectory(url,fetchImpl=globalThis.fetch){
  if(!byUrl.has(url))throw Error("Unknown metropolitan swimming pool");
  const response=await fetchSourceResponse(url,{headers:{accept:"text/html"},signal:AbortSignal.timeout(12000)},fetchImpl);
  if(response.status!==200||response.url!==url||response.headers.has("refresh")||!/^text\/html\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Unverified metropolitan pool response");
  }
  return capitalDirectoryEvidence(await readSourceResponse(response,"text"),url);
}
