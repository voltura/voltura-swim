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
 const safeBase=base.length===0||(d.sectionId==="askims-simhall"&&base.length===1&&/^https:\/\/goteborg\.se\/wps\/portal\/enheter\/askims-simhall\/!ut\/p\/z0\/[A-Za-z0-9_-]+\/$/u.test(base.attr("href")??"")&&String(n.attr("src")).startsWith("/dx/")&&absolute(n.attr("src"),base.attr("href"))===d.photo);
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
