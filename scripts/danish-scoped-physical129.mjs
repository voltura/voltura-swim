import {load} from "cheerio";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const rows=[
  {
    "sectionId": "dk-bagsvaerd-svoemmehal",
    "website": "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/aabningstider-for-bagsvaerd-svoemmehal",
    "destination": [
      "Bagsværd Svømmehal",
      "Gladsaxe Idrætsanlæg",
      "159",
      "Bagsværd Svømmehal",
      "Værebrovej 158, 2880 Bagsværd",
      "indoor",
      false
    ],
    "poolNames": [
      "25 m bassin",
      "Modstrømsbassin",
      "Strandbredden",
      "Varmvandsbassin"
    ],
    "url": "https://www.arkitekturbilleder.dk/bygning/bagsvaerd-svoemmehal",
    "checkedAt": "2027-01-02T00:02:00Z",
    "validTo": "2027-04-30",
    "pages": [
      [
        "https://idraet.gladsaxe.dk/idraetsanlaeg/bagsvaerd-svoemmehal/velkommen-til-bagsvaerd-svoemmehal",
        "9f3dafbbc0a574936d61e20185f40775fd8c4b0d258df005af1af8b6a197f474"
      ],
      [
        "https://gladsaxe.dk/borger/fritid-og-oplevelser/lokaler-og-pladser/lokaler-i-bagsvaerd-svoemmehal",
        "2d04c1838f6980a1bf46586f5c49ebd83cfec8e71c9fe7cfbd11b8fdcfd4d59f"
      ],
      [
        "https://svoemmeskolen.dk/faciliteter/",
        "bda15219a8c1ee98b53f28ef235ed13f12f7f27ee3c2d7079d2f00ecb222f713"
      ],
      [
        "https://www.arkitekturbilleder.dk/bygning/bagsvaerd-svoemmehal",
        "d89787c1dc0d80964d96dd08b9e5f8dbc082f03069f080cca96928d6088eadad",
        "archive"
      ]
    ],
    "photos": [
      [
        "https://www.arkitekturbilleder.dk/api/image/8780/50fce83d971249d4e514cd1037168a08?height=600&return=webp",
        "image/webp",
        224448,
        "3de749560fa9688f64b050f6a7bc2e508126c055fcc7764a567f3139c603253b"
      ],
      [
        "https://www.arkitekturbilleder.dk/api/image/8783/809399c41c2684457242881e32ee7a4a?height=600&return=webp",
        "image/webp",
        239330,
        "86028b6ede72c106f8a73644de80ef6e4842f63b06dc4e8e55fb4b9eb3a3c149"
      ],
      [
        "https://www.arkitekturbilleder.dk/api/image/8784/efe8528611571be0d0ac23a3a7c658b5?height=600&return=webp",
        "image/webp",
        160068,
        "92dc3ff59a86cab22a5897875ee50e5e2e5892ca5eb85c90094d8d3c2fc4e312"
      ],
      [
        "https://www.arkitekturbilleder.dk/api/image/8788/776d07fe8baef46853624f383a71c5dd?height=600&return=webp",
        "image/webp",
        211638,
        "1f7cf10ad8eeb5ef8f916e83dcc6b408506238af3d4c1bdabfcbdfa3089401d2"
      ]
    ],
    "amenities": {
      "hotTub": "De aktuelle kommunale beskrivelser dokumenterer 25-meterbassinet, de forbundne lege- og springområder med modstrøm, Strandbredden og varmtvandsbassinet. Den aktuelle undervisningsoperatør bekræfter det ene særskilt indrettede varmtvandsbassin. Arkitekturbilleder dokumenterer det færdige anlægs øvrige bassiner fra flere retninger; den beskrevne nuværende bassinbestand svarer til samme fysiske områder."
    },
    "amenityGuidance": {
      "hotTub": "Den dokumenterede almindelige Bagsværd Svømmehal har ikke et særskilt varmt spabad i de beskrevne bassiner. Der er fortsat varmtvandsbassin og lege-/modstrømsområder. Dette er ikke en vurdering af fremtidige ændringer eller aktuel drift."
    },
    "absent": [
      "hotTub"
    ]
  }
];
// Exact composite proofs bind the complete ordinary physical scope, and do
// not infer absence from an incomplete list. Access evidence is scoped.
export const scopedPhysical129Tuples=Object.fromEntries(rows.map(r=>[r.sectionId,[...r.pages.map(p=>p[1]),...r.photos.map(p=>p[3])]]));
export const danishScopedPhysical129Reviews=rows.map(r=>({sectionId:r.sectionId,...(r.facilityId&&{facilityId:r.facilityId}),website:r.website,destination:r.destination,poolNames:r.poolNames,url:r.url,absent:r.absent,amenities:r.amenities,amenityGuidance:r.amenityGuidance,checkedAt:r.checkedAt,digest:hash(JSON.stringify(scopedPhysical129Tuples[r.sectionId])),danishScopedPhysical129ValidTo:r.validTo,until:r.validTo+"T22:00:00Z"}));
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const visible=(q,e)=>!q(e).closest(hidden).length&&!q(e).parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(q(n).attr("style")??""));
const binding=(html,pageUrl,url)=>{
 const q=load(html);
 if(q("base,meta[http-equiv=refresh i]").length)throw Error("Changed Bagsværd source document");
 const hits=q("img[src],img[data-src]").filter((_,e)=>["src","data-src"].some(a=>{const s=q(e).attr(a);return s&&new URL(s,pageUrl).href===url;})&&visible(q,e));
 if(hits.length!==1)throw Error("Changed exact Bagsværd photo binding");
};
const getPage=(url,fetchImpl)=>fetchNordicSource(url,{fetchImpl,retries:0});
async function checkedPage([url,digest,type],fetchImpl){
 const html=await getPage(url,fetchImpl);
 let actual;
 if(type==="archive"){const q=load(html);q("script,style,noscript,template,svg").remove();if(q("main").length!==1||q("h1").length!==1||q("link[rel=canonical]").attr("href")!==url)throw Error("Changed archive identity");actual=hash(q("main").text().replace(/\s+/gu," ").trim());}
 else actual=nordicPageFingerprint(html,url).digest;
 if(actual!==digest)throw Error("Changed exact physical page "+url);
 return html;
}
export async function readDanishPhysical129(sectionId,url,fetchImpl=fetch){
 const r=rows.find(d=>d.sectionId===sectionId&&d.url===url);if(!r)throw Error("Wrong physical source");
 const d=[];let archiveHtml;for(const page of r.pages){const html=await checkedPage(page,fetchImpl);if(page[2]==="archive")archiveHtml=html;d.push(page[1]);}
 for(const photo of r.photos){binding(archiveHtml,r.url,photo[0]);d.push(await checkedImage(photo,fetchImpl));}
 return Buffer.from(JSON.stringify(d));
}
async function checkedImage([url,mime,bytes,digest],fetchImpl){
 const r=await fetchSourceResponse(url,{headers:{accept:mime},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==mime){await r.body?.cancel();throw Error("Unverified exact Bagsværd image");}
 const b=await readSourceResponse(r,"bytes");if(b.length!==bytes||hash(b)!==digest)throw Error("Changed exact Bagsværd image");return digest;
}
export const danishScopedPhysical129Readers=new Map(danishScopedPhysical129Reviews.map(r=>[r.sectionId,(url,fetchImpl)=>readDanishPhysical129(r.sectionId,url,fetchImpl)]));
export function recordDanishScopedPhysical129(section,review,source){
 const r=danishScopedPhysical129Reviews.find(x=>x.sectionId===section.id);
 const exactAddress=section.address===r?.destination[4];
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||!exactAddress||!(section.website===r.website)||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of Object.keys(r.amenities)){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:!r.absent.includes(key),source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical129ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
