import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// Exact 2027-01-02 official current venue article and original source images reviewed in-memory.
// No source markup or third-party embedded credentials are stored. Image digest is a bounded
// visual assertion, not an inference from alt text. Independent sources bind venue identity.
// Gimo public rules explicitly provide ordinary use of fika tables, not only private hire.
// All photos depict the existing wet area and do not establish a separate spa lounge.
const dossiers = [
  [
    "amals-simhall",
    [
      "Åmåls simhall",
      "Åmåls kommun",
      "1492",
      "Åmåls simhall",
      "Vikenborgsplan 4",
      "indoor",
      false
    ],
    "https://amal.se/uppleva-och-gora/idrott-friluftsliv-och-lek/simhall",
    "https://amal.se/uppleva-och-gora/idrott-friluftsliv-och-lek/simhall/om-anlaggningen",
    "Om anläggningen | Åmål kommun",
    "Här kan du läsa vad Åmåls simhall kan erbjuda dig, som 25 metersbassäng, lekland, bubbelpool, ångbastu med mera.",
    "https://amal.se/images/18.7f451bca1a0adbd29663291a/1790153901417/_MG_6850_-_kopia.jpg",
    "Åmåls simhall",
    122878,
    "dbc1d63229f96a10e91bbf5d51a2081349504e55264eb81b37e95dcb065afc1f",
    "image/jpeg",
    [
      "https://www.vastsverige.com/amal/produkter/amals-simhall/",
      "Åmåls Simhall",
      true,
      "En liten men härlig simhall som är till för motionssim så väl som lek och avslappning."
    ],
    "Åmåls simhalls officiella bassängbild visar flera bord och stolar på bassängdäcket vid lekbassängen. Uppgiften avser vanlig möblerad sittyta vid badet; bord kan vara reserverade och separat relaxavdelning är inte bekräftad."
  ],
  [
    "gimo-simhall",
    [
      "Gimo simhall",
      "Östhammars kommun",
      "0382",
      "Gimo simhall",
      "Idrottsvägen 2",
      "indoor",
      false
    ],
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/gimo-simhall/",
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/gimo-simhall-fakta/",
    "Gimo Simhall Fakta - Östhammars kommun",
    "Bild på undervisningsbassängen Gimo",
    "https://www.osthammar.se/globalassets/idrottshallar-och-motion/dokument/gimo-simhall-undervisningsbassangen.jpg",
    "",
    122353,
    "a9e9634e9b320da1c9bb0a57113663f712f87f11bb53614be37756be87413305",
    "image/jpeg",
    [
      "https://roslagen.se/hostlov/",
      "Höstlov i Roslagen | Hemsökt & utsökt",
      true,
      "Gimo simhall 25-metersbassäng med svikt och klättervägg samt barnbassäng. Hitta hit: Idrottsvägen 2, Gimo"
    ],
    "Kommunens bild av undervisningsbassängen visar bord och stolar på bassängdäcket. De aktuella allmänna reglerna anger att förtäring endast intas sittande vid fikaborden. Uppgiften avser vanlig sittyta, inte en separat spaavdelning.",
    [
      "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/gimo-simhall/",
      "Gimo simhall - Östhammars kommun",
      true,
      "Förtäring intas endast sittande vid fikaborden."
    ]
  ],
  [
    "osterbybruks-simhall",
    [
      "Österbybruks simhall",
      "Östhammars kommun",
      "0382",
      "Österbybruks simhall",
      "Herrgårdsvägen 4",
      "indoor",
      false
    ],
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/osterbybruks-simhall/",
    "https://www.osthammar.se/uppleva-och-gora/idrott-motion-och-friluftsliv/vara-simhallar/osterbybruks-simhall/",
    "Österbybruks simhall - Östhammars kommun",
    "Etagebyggd sim & sporthall, med simhallen två plan ner (hiss finns i entrén).",
    "https://www.osthammar.se/contentassets/bf1e31bce9c34c149fe4c665adffbe39/simhall-osterbybruk_1880.jpg",
    "Simhall-Österbybruk_1880.jpg",
    224032,
    "ba66ae485e60a79c95925900a3cc5896c7f73359407ffc68ecdbd7df5e1d75d3",
    "image/jpeg",
    [
      "https://roslagen.se/hostlov/",
      "Höstlov i Roslagen | Hemsökt & utsökt",
      true,
      "Österbybruks simhall 25-metersbassäng och en mindre bassäng för barn. Hitta hit: Herrgårdsvägen 4, Österbybruk"
    ],
    "Kommunens officiella bassängbild visar långa bänkar längs väggen på bassängdäcket. Uppgiften avser vanliga sittplatser vid badet, inte en separat relaxavdelning eller bord vid privat bokning."
  ],
  [
    "allehallen",
    [
      "Alléhallen",
      "Hallsbergs kommun",
      "1861",
      "Alléhallen",
      "Södra Allén 6",
      "indoor",
      false
    ],
    "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym.html",
    "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/badet.html",
    "Badet - Hallsbergs kommun",
    "Information om bassängerna, simskola, babysim med mera.",
    "https://www.hallsberg.se/images/18.50e484e91693880495d1c9b/1697787341067/Toppbild%20webben%20-%20pool.webp",
    "",
    51830,
    "846f58b8d07cb9b51ec1fb140564bb35b3afbdb31e2a4fba759875b8fe8abea9",
    "image/webp",
    [
      "https://simhallar.se/hallsberg/",
      "Badhus i Hallsberg – Alléhallens simhall och gym, öppettider",
      true,
      "Alléhallens simhall och gym, Södra Allén 6"
    ],
    "Alléhallens officiella inomhusbild visar bord och stolar på bassängdäcket vid lekpoolen. Kommunen anger dessutom att caféet kan nås inifrån badet. Avser inomhusbadets vanliga sittyta, inte det separata sommaröppna soldäcket eller en särskild spaavdelning.",
    [
      "https://www.hallsberg.se/kultur-och-fritid/allehallens-simhall-och-gym/cafeet.html",
      "Caféet - Hallsbergs kommun",
      true,
      "Det går också bra att handla inifrån badet."
    ]
  ],
  [
    "bro-simhall",
    [
      "Bro simhall",
      "Upplands-Bro kommun",
      "0139",
      "Bro simhall",
      "Bro centrum 1",
      "indoor",
      false
    ],
    "https://www.upplands-bro.se/uppleva-och-gora/simhallen.html",
    "https://www.upplands-bro.se/uppleva-och-gora/simhallen/vara-bassanger.html",
    "Våra bassänger - Upplands-Bro",
    "Den stora bassängen är en 25-metersbassäng med sex banor.",
    "https://www.upplands-bro.se/images/18.7df5c6ed182e8f937ad3a09/1662198482784/Simhallen%20stora%20bass%C3%A4ngen2.%20Foto%20Susanne%20Lindqvist.JPG",
    "Bild över stora bassängen i Bro simhall",
    90728,
    "3c1b16db7cd0596dd023ded46bfad6ebba66839f7d42c9dceebac03aa4e2570a",
    "image/jpeg",
    [
      "https://trampoolin.com/upplands-bro-simhall/",
      "Babysim, Simskola & Vuxensim i Upplands Bro, Bro Simhall",
      true,
      "I Brohuset ligger våra två bassänger i Upplands Bro."
    ],
    "Kommunens officiella bild visar flera fristående bänkar längs bassängdäcket vid den stora bassängen i befintliga Bro simhall. Uppgiften avser vanliga sittplatser vid badet, inte en separat spaavdelning eller det planerade nya badhuset."
  ]
];
const checkedAt="2027-01-02T12:56:30Z";
export const indoorSeatingPhotoReviews158=dossiers.map(([id,destination,website,url,,proof,,,,digest,,,guidance])=>({
 market:"se",facilityId:id,sectionId:id,key:"relaxArea",available:true,destination,website,url,checkedAt,validTo:"2027-06-30",digest,proof,guidance
}));
export const isIndoorSeatingPhoto158=url=>dossiers.some(d=>d[3]===url);
const invisible=($,n)=>n.closest("[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike").length||n.parents().addBack().toArray().some(x=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(x).attr("style")??""));
const absolute=(src,url)=>{try{return new URL(src,url).href}catch{return ""}};
function verifyArticle(html,url,title,canonical,proof){
 const page=nordicPageFingerprint(html,url);
 if(page.title!==title||(canonical&&page.canonical!==url)||!page.text.includes(proof))throw Error("Changed indoor seating venue identity or visible evidence");
 return page.text;
}
export function verifyIndoorSeatingPages158(url,owner,other,service){
 const dossier=dossiers.find(d=>d[3]===url);
 if(!dossier)throw Error("Unknown indoor seating article");
 const [, , , , title,proof,photo,alt,,,,[otherUrl,otherTitle,otherCanonical,otherProof],,serviceProof]=dossier;
 const $=load(owner);
 const n=$("img[src],img[data-src]").filter((_,e)=>["src","data-src"].some(a=>$(e).attr(a)&&absolute($(e).attr(a),url)===photo));
 if($("base,head meta[http-equiv=refresh i]").length||n.length!==1||(n.attr("alt")??"")!==alt||invisible($,n))throw Error("Changed indoor seating photograph binding");
 let text=verifyArticle(owner,url,title,true,proof);
 verifyArticle(other,otherUrl,otherTitle,otherCanonical,otherProof);
 if(serviceProof)text+=" "+verifyArticle(service,...serviceProof);
 return text;
}
export function verifiedIndoorSeatingBytes158(url,bytes){
 const dossier=dossiers.find(d=>d[3]===url);
 if(!dossier||!(bytes instanceof Uint8Array))throw Error("Unknown indoor seating photograph");
 const expected=dossier[8],digest=dossier[9],type=dossier[10];
 const signature=type==="image/jpeg"?bytes.subarray(0,3).join(",")==="255,216,255":bytes.subarray(0,4).join(",")==="82,73,70,70"&&bytes.subarray(8,12).join(",")==="87,69,66,80";
 if(bytes.byteLength!==expected||!signature||createHash("sha256").update(bytes).digest("hex")!==digest)throw Error("Changed indoor seating photograph");
 return digest;
}
export async function readIndoorSeatingPhoto158(url,fetchOfficial,fetchImpl=fetch){
 const dossier=dossiers.find(d=>d[3]===url);
 if(!dossier)throw Error("Unknown indoor seating article");
 const photo=dossier[6],type=dossier[10],size=dossier[8],other=dossier[11],service=dossier[13];
 const [a,b,c]=await Promise.all([fetchOfficial(url),fetchOfficial(other[0]),service?fetchOfficial(service[0]):undefined]);
 const text=verifyIndoorSeatingPages158(url,a,b,c);
 const r=await fetchSourceResponse(photo,{redirect:"error",headers:{accept:type},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.redirected||r.url!==photo||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0]!==type||
   (r.headers.has("content-length")&&Number(r.headers.get("content-length"))!==size)){await r.body?.cancel();throw Error("Indoor seating photo unavailable or changed");}
 return {digest:verifiedIndoorSeatingBytes158(url,await readSourceResponse(r,"bytes")),text};
}

