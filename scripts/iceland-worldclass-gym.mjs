// Named, connected fitness centres. The gym belongs to a separate operator;
// this does not establish access to a gym with an ordinary pool ticket.
// World Class streams its page in a hidden server-response container; only
// the browser-visible About section is eligible as evidence.
const origin="https://www.worldclass.is";
const checkedAt="2026-12-31T15:39:00.000Z";
const urls=name=>origin+"/stodvar-og-sundlaugar/"+name;
const specs=[
  {
    key:"hella",heading:"Hella",address:"Útskálar 4, 850 Hella",
    sectionId:"is-sundlaugin-hellu",
    destination:["Sundlaugin Hellu","","8614","Sundlaugin Hellu","Útskálum 4, 850 Hellu","mixed",false],
    website:"https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar",
    prior:{url:"https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-hellu-1",checkedAt:"2026-12-10T22:30:00.000Z"},
    priorVisit:{url:"https://www.ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-hellu-1",checkedAt:"2026-12-11T11:33:38.825Z"},
    digest:"279e6a6888c2ad3c9d10c2ec616045d311f1f09b7b81192f8acb31249ee383ad",
    proof:"Afgreiðsla og búningsaðstaða er við sama inngang og sundlaug Hellu, með beinu aðgengi að lauginni.",
    note:"World Class á Hellu er við sama inngang og sundlaugin og hefur beina tengingu við laugina. Líkamsrækt er hjá sér rekstraraðila; athugið aðgang og verð hjá World Class.",
  },
  {
    key:"breidholt",heading:"Breiðholt",address:"Austurberg 3, 111 Reykjavík",
    sectionId:"is-breidholtslaug",
    destination:["Breiðholtslaug","Reykjavíkurborg","0000","Breiðholtslaug","Austurbergi 3, 111 Reykjavík","mixed",false],
    website:"https://reykjavik.is/breidholtslaug",
    prior:{url:"https://reykjavik.is/breidholtslaug",checkedAt:"2026-12-10T21:26:00.000Z"},
    priorVisit:{url:"https://reykjavik.is/adgengi-i-sundlaugum",checkedAt:"2026-12-11T10:29:50.997Z"},
    digest:"ca845b1f01b540a2728b0d8d39bf8edafab5b83cde2c08a864cae08c10c1c102",
    proof:"Afgreiðsla er við sama inngang og Breiðholtslaug.",
    note:"World Class Breiðholt er við sama inngang og Breiðholtslaug. Líkamsrækt er hjá sér rekstraraðila; athugið aðgang og verð hjá World Class.",
  },
  {
    key:"skolastigur",heading:"Skólastígur",address:"Skólastígur 4, 600 Akureyri",
    sectionId:"is-sundlaug-akureyrar",
    destination:["Sundlaug Akureyrar","","6000","Sundlaug Akureyrar","Skólastígur 4, 600 Akureyri","mixed",false],
    website:"https://www.visitakureyri.is/is/moya/extras/allt-sem-thu-oskar-ther/swimming-in-thermal-pools",
    prior:{url:"https://www.akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar",checkedAt:"2026-12-10T21:30:00.000Z"},
    priorVisit:{url:"https://www.akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar",checkedAt:"2026-12-10T21:30:00.000Z"},
    digest:"9f9e02ee60bf5ffd6826efe3cf86dc610d80feb94739607ff79e372a401944f4",
    proof:"Aðgangur að Sundlaug Akureyrar er um búningsklefa World Class á Skólastíg og gildir aðeins þegar opið er í báðum stöðunum.",
    note:"World Class á Skólastíg er við Sundlaug Akureyrar. Tengingin um búningsklefa World Class er aðeins opin þegar báðir staðir eru opnir. Líkamsrækt er hjá sér rekstraraðila; athugið aðgang og verð hjá World Class.",
  },
];
const byUrl=new Map(specs.map(spec=>[urls(spec.key),spec]));
// Separate premises; eligible for the narrowly scoped negative review only,
 // not for the existing positive same-building reviews above.
byUrl.set(urls("arbaer"),{heading:"Árbær",address:"Fylkisvegi 6, 110 Reykjavík",
  proof:"Árbæjarlaug er beint á móti og korthafar hafa aðgang að henni."});
const normalize=text=>text.normalize("NFC").replace(/\s+/gu," ").trim();
export const icelandWorldClassGymReviews=specs.map(spec=>({
  sectionId:spec.sectionId,destination:spec.destination,website:spec.website,url:urls(spec.key),checkedAt,
  digest:spec.digest,worldClassGym:true,unknownPrior:{gym:spec.prior},
  amenities:{gym:spec.proof},
  visitLinkTitle:"Líkamsrækt World Class – sér aðgangur",visitProof:spec.proof,
  supplementalVisit:{note:spec.note,proof:spec.proof,prior:spec.priorVisit},
}));

// Testable bounded projection; only the venue-specific About section is
// fingerprinted, not the unrelated live class timetable elsewhere.
export function worldClassGymEvidence(url,{title,canonical,heading,address,text}) {
  const spec=byUrl.get(url);
  if(!spec||title!==spec.heading+" | World Class"||canonical!==url||typeof heading!=="string"||heading.toLocaleUpperCase("is-IS")!==spec.heading.toLocaleUpperCase("is-IS")||
     address!==spec.address||typeof text!=="string"||text.length>12000||
     !normalize(text).startsWith("UM STÖÐINA World Class ")||!normalize(text).includes(spec.proof)||
     !/tækjasal/iu.test(text)) throw Error("Changed World Class gym identity or pool connection");
  return Buffer.from(JSON.stringify([url,title,canonical,spec.heading,address,normalize(text)]));
}
export async function readWorldClassGym(url,fetchImpl=globalThis.fetch) {
  const spec=byUrl.get(url);
  if(!spec||fetchImpl!==globalThis.fetch)throw Error("World Class live browser proof unavailable");
  const {chromium}=await import("playwright");
  const browser=await chromium.launch({headless:true,timeout:15000});
  try {
    const page=await browser.newPage({serviceWorkers:"block",locale:"is-IS",timezoneId:"Atlantic/Reykjavik"});
    await page.route("**/*",route=>{
      const request=route.request(),destination=new URL(request.url());
      const allowed=request.resourceType()==="document"
        ? request.frame()===page.mainFrame()&&request.url()===url
        : destination.origin===origin&&["script","stylesheet","xhr","fetch"].includes(request.resourceType());
      return allowed&&request.method()==="GET"?route.continue():route.abort();
    });
    const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:16000});
    if(response?.status()!==200||response.url()!==url||response.request().redirectedFrom()||
      response.headers().refresh!==undefined||!/^text\/html\b/iu.test(response.headers()["content-type"]??""))
      throw Error("Unverified World Class browser response");
    const about=page.locator("main section#um-stodina");
    await about.waitFor({state:"visible",timeout:10000});
    const heading=page.locator("main h1").filter({hasText:new RegExp("^"+spec.heading+"$","u")});
    const address=page.locator("main").getByText(spec.address,{exact:false}).filter({visible:true});
    const canonical=page.locator("head link[rel=canonical]");
    if(page.url()!==url||await about.count()!==1||await heading.count()!==1||!await heading.isVisible()||
      await address.count()!==1||await canonical.count()!==1)throw Error("Ambiguous World Class gym venue");
    return worldClassGymEvidence(url,{
      title:await page.title(),canonical:await canonical.getAttribute("href"),
      heading:normalize(await heading.innerText()),address:spec.address,text:await about.innerText(),
    });
  } finally { await browser.close(); }
}
