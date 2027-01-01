import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const normalized=x=>x.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const visiblePhoto=(html,pageUrl,photo)=>{
 const q=load(html);
 if(q("base,meta[http-equiv=refresh i]").length)throw Error("Changed pool gallery document");
 const images=q("img[src]").filter((_,e)=>new URL(q(e).attr("src"),pageUrl).href===photo.url&&
  (!photo.alt||q(e).attr("alt")===photo.alt)&&!q(e).closest(hidden).length&&
  !q(e).parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(q(n).attr("style")??"")));
 if(images.length!==1)throw Error("Changed exact pool gallery image binding");
};
const validTo="2027-06-30",until="2027-06-30T22:00:00Z";
const lemHome="https://www.xn--lemsvmmebad-kgb.dk/";
const lemPool="https://www.xn--lemsvmmebad-kgb.dk/svommebad.html";
const lemMunicipality="https://grundsalg.rksk.dk/alle-omraader/lem";
const lemCourse="https://www.aeldresagen.dk/aktiviteter-og-kurser/kommune/ringkoebing-skjern/ringkoebing-holmsland/667498968-vandgymnastik-for-mixhold-i-lem-svoemmehal-hold-a-foraar-2027";
const lemPhotos=[
 {url:"https://www.xn--lemsvmmebad-kgb.dk/images/Svommehal2.jpg",bytes:121421,digest:"bd142d40ab2c020d68de4095e998dbdeb5b406835824badf7ef5eda196f0a03d"},
 {url:"https://www.xn--lemsvmmebad-kgb.dk/images/svoemmebad_630_270.jpg",bytes:22650,digest:"ecd9eb0f60b3bbca798152609520184374b0b4f8d952374772cf051cf344808f"},
];
const vandOwner="https://www.vandhalla.dk/aktivitetsmuligheder";
const vandPermit="https://cdn.odder.dk/odderkommune/Media/638737573538682751/Godkendelse%20af%20sv%C3%B8mmebad%20med%20nyt%20vandbehandlingsanl%C3%A6g%20med%20eksisterende%20kemikaliedosering.pdf";
const vandDmo="https://www.kystlandet.dk/kystlandet/planlaeg-turen/vandhalla-gdk911137";
const vandIrfa="https://www.irfa.dk/inspiration/artikler/vandhalla-egmont-hojskolen-odder";
const vandPhotos=[
 {url:"https://files.guidedanmark.org/files/472/109303_vandhalla-svoemmehal-i-hou.jpg",bytes:478510,digest:"e21131a728ca2ae4361d35418aeac5a353272885cecb33a33972ec5e0f2f48e3",alt:"Vandhalla handicapvenlig svømmehal i Hou"},
 {url:"https://files.guidedanmark.org/files/472/109307_vandhalla-svoemmehal-i-oestjylland-hou.jpg",bytes:610872,digest:"5c705143230e3a4d0bf236be94144435421c5d279705fbc8caaa269e1045d17e",alt:"Vandhalla svømmehal for handicappede i Hou"},
 {url:"https://www.irfa.dk/application/files/5414/8543/2408/Varmtvandsbassin.jpeg",bytes:23632,digest:"d4a43af83a5c33904e906cf1fa4972e196834267889219a3ab11e8aaf5347243",alt:"Varmtvandsbassin Vandhalla"},
];
const hvidOwner="https://friluftsbadet.hvidovre.dk/friluftsbadet/";
const hvidMunicipality="https://www.hvidovre.dk/kultur-og-fritid/sport-og-idraetsanlaeg/svoemmehaller";
const hvidContact="https://friluftsbadet.hvidovre.dk/kontakt";
const hvidCertificate="https://emoweb.dk/getcompcon/api/Data/GetPDFToBrowser?EnergyLabelSerialIdentifier=311897780";
export const scopedPhysical110Tuples={
 "dk-lem-svoemmebad":["ed0424b6746270d3e05c6121abcb2552d18ea08208f2c21d6f7a95b1854c56a0","c52c8ffe77f8cc4c50812bb1ddf2e50c98fa53d1363a2863f4e32709666aabc7","4240c12bf917ff13e2ceb8a680fa40024d3e33114d313803369ec17221127d09","78078ab77685b35bb2399a6cfa73198fe187a351671fb8233003cc8bc29043d0","bd142d40ab2c020d68de4095e998dbdeb5b406835824badf7ef5eda196f0a03d","ecd9eb0f60b3bbca798152609520184374b0b4f8d952374772cf051cf344808f"],
 "dk-vandhalla":["6a75d2bde5cb4e7ae3d967f445e9b1cc948d3926619a9a074cbeb32f09ba3abe","f4ee55b1eabe1ac2a4dbdf77684d8a39444ffbb82d4b8c57d88048733ad1df90","148f85f444ad85ac01514ef8790b1292f9e9dcf781440b17ca0af1a3b32116f3","c4f959602756d8a4b6baad71075fa45c0f17a4ed5ca75ddbde9a4adb9a8e6aa7","e21131a728ca2ae4361d35418aeac5a353272885cecb33a33972ec5e0f2f48e3","5c705143230e3a4d0bf236be94144435421c5d279705fbc8caaa269e1045d17e","d4a43af83a5c33904e906cf1fa4972e196834267889219a3ab11e8aaf5347243"],
};
const rows=[
 {sectionId:"dk-lem-svoemmebad",website:"https://lemboldklub.dk/svoemning/",
  destination:["Lem Svømmebad","Fonden Lem Svømmebad","760","Lem Svømmebad","Kirkegade 40, 6940 Lem St.","indoor",true],
  url:lemPhotos[0].url,digest:"74277f4bd8c670d1f55dac41301459d737941d8e9c7114cf06dbb1b81bfbbbf4",
  absent:["hotTub","divingTower"],
  amenities:{
   hotTub:"Den gennemgåede 25×8 m saltvands-varmtvandssal har ét dokumenteret bassin og ingen særskilt boblekarfacilitet.",
   divingTower:"Modstående aktuelle fotos af Lem Svømmebads 25 m bassin viser startskamler og bassinkanter, ikke et fast udspringstårn.",
  },
  amenityGuidance:{
   hotTub:"Lem Svømmebads dokumenterede, lejede svømmesal har ét 25×8 m bassin med 33–34 °C vand; der er ikke et særskilt varmt boblebad i den gennemgåede bassinhal. Dette udelukker ikke dyser eller andre tilbud uden for hallen.",
   divingTower:"Ingen fast udspringsplatform i den gennemgåede 25 m svømmesal. Startskamler er ikke et udspringstårn. Ingen oplysning om regler for udspring fra bassinkanten.",
  }},
 {sectionId:"dk-hvidovre-friluftsbad",website:"https://friluftsbadet.hvidovre.dk/",
  destination:["Hvidovre Friluftsbad","Hvidovre Kommune","167","Hvidovre Friluftsbad","Præstemosen 209B, 2650 Hvidovre","outdoor",false],
  url:hvidCertificate,digest:"684071b9805a54e2678e3dfbf0d6735e795061440ed41971f482eed0bbb2642d",pdfPage:8,absent:["gym"],
  amenities:{gym:"2026 energimærkningsrapportens gennemgang af BBR-bygning 1 til omklædning og friluftsbad, samt den aktuelle kommunale gæsteoversigt, viser ikke et særskilt offentligt motionscenter ved friluftsbadet."},
  amenityGuidance:{gym:"Præstemosens egne dokumenterede friluftsbadsfaciliteter omfatter bassiner, omklædning, saunaer og udendørsarealer, ikke et særskilt motionscenter. Dette gælder ikke den tilstødende Præstemosehal eller andre idrætsfaciliteter."}},
 {sectionId:"dk-vandhalla",website:"https://www.vandhalla.dk/priser",
  destination:["Vandhalla","Egmont Højskolen","727","Vandhalla","Villavej 25, 8300 Odder","indoor",false],
  url:vandPermit,digest:"529563da3969d29057974450e3ff201751354960ace3e320901589ee7085760c",pdfPage:11,
  absent:["hotTub","divingTower"],
  amenities:{
   hotTub:"Den gældende kommunale godkendelse af Vandhalla beskriver 25 m svømmebassin og cirkulært varmtvandsbassin med hver sin vandbehandling; ingen særskilt boblekarfacilitet i svømmehallen.",
   divingTower:"Det dokumenterede svømmebassin og cirkulære varmtvandsbassin har ingen fast udspringsplatform; det høje plateau hører til vandrutsjebanen.",
  },
  amenityGuidance:{
   hotTub:"Vandhallas dokumenterede svømmehal har et 25×10,5 m svømmebassin og et separat varmtvandsbassin med diameter 9 m (ca. 34 °C). Ingen særskilt varmt boblebad i disse svømmefaciliteter; ingen påstand om fravær af dyser eller faciliteter andre steder på højskolen.",
   divingTower:"Ingen fast udspringsplatform ved de to dokumenterede bassiner. Startskamler og det høje udsigts-/startplateau til den tilgængelige vandrutsjebane er ikke udspringstårne. Ingen påstand om regler for udspring fra bassinkanten.",
  }},
];
export const danishScopedPhysical110Reviews=rows.map(r=>({...r,checkedAt:"2027-01-01T17:34:00Z",
 danishScopedPhysical110ValidTo:validTo,until}));
const exactPage=(html,url,digest,proofs)=>{
 const p=nordicPageFingerprint(html,url);
 if(p.digest!==digest||proofs.some(t=>!p.text.includes(t)))throw Error("Changed exact facility description: "+url);
 return p.digest;
};
const getPage=(url,fetchImpl)=>fetchNordicSource(url,{fetchImpl,retries:0});
async function checkedJpeg(photo,fetchImpl){
 const r=await fetchSourceResponse(photo.url,{headers:{accept:"image/jpeg"},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==photo.url||r.redirected||r.headers.has("refresh")||
  !/^image\/jpeg(?:;|$)/iu.test(r.headers.get("content-type")??"")){
  await r.body?.cancel();throw Error("Unverified exact pool photo");
 }
 const b=await readSourceResponse(r,"bytes");
 if(b.length!==photo.bytes||hash(b)!==photo.digest)throw Error("Changed exact pool photo");
 return photo.digest;
}
async function checkedPdf(url,bytes,digest,fetchImpl){
 const b=await readNordicVisitorDocument(url,fetchImpl);
 if(b.length!==bytes||Buffer.from(b.subarray(0,5)).toString()!=="%PDF-"||hash(b)!==digest)
  throw Error("Changed exact physical inventory document");
 return b;
}
export async function readLemPhysical110(url,fetchImpl=fetch){
 if(url!==lemPhotos[0].url)throw Error("Wrong Lem physical scope source");
 const html=await getPage(lemPool,fetchImpl),home=await getPage(lemHome,fetchImpl);
 visiblePhoto(html,lemPool,lemPhotos[0]);visiblePhoto(home,lemHome,lemPhotos[1]);
 const tuple=scopedPhysical110Tuples["dk-lem-svoemmebad"],d=[
  exactPage(html,lemPool,tuple[0],["8 x 25 meter basin","90 cm til 190 cm.","Vandtemperaturen er 33-34 grader."]),
  exactPage(home,lemHome,tuple[1],["8 x 25 meter","Vandtemperaturen er 33-34 grader."]),
  exactPage(await getPage(lemMunicipality,fetchImpl),lemMunicipality,tuple[2],["en svømmehal med varmtvandsbassin, og en idrætshal"]),
  exactPage(await getPage(lemCourse,fetchImpl),lemCourse,tuple[3],["Kirkegade 40, Lem.","8 x 25 meter"]),
 ];
 for(const photo of lemPhotos)d.push(await checkedJpeg(photo,fetchImpl));
 return Buffer.from(JSON.stringify(d));
}
export async function readHvidovrePhysical110(url,fetchImpl=fetch){
 if(url!==hvidCertificate)throw Error("Wrong Hvidovre physical scope source");
 const html=await getPage(hvidOwner,fetchImpl),q=load(html);
 exactPage(html,hvidOwner,"1424f7add2b0ecf3d537c9c606e9e253cd7a3ce691e27fb70027909898b96bec",
  ["Der er en lille sauna på hver afdeling"]);
 // These are normal, publicly expandable pool description panels.
 const body=normalized(q("body").text());
 if(!body.includes("Vi har et 25 meter bassin med en vanddybde på 80 cm. i den lave ende og 160 cm. i den dybe ende.")||
  !body.includes("Vi har også et soppebassin med en vanddybde på 30 cm.")||
  !body.includes("Vandet i begge bassiner er cirka 26 grader varmt."))throw Error("Changed Hvidovre public basin panels");
 exactPage(await getPage(hvidMunicipality,fetchImpl),hvidMunicipality,"70c3aca6ec118941c27ac48d274a2285e2bf5dc3e96c2bcda014215d19c5d65f",
  ["Præstemosen er Hvidovres friluftsbad","et soppebassin og en beachvolleybane"]);
 exactPage(await getPage(hvidContact,fetchImpl),hvidContact,"bf0cc4b550631c96d05cdca00810450b85383589ddb903372b84760dd2021d9e",
  ["Hvidovre Friluftsbad Præstemosen 209B 2650 Hvidovre"]);
 return checkedPdf(url,1371159,rows[1].digest,fetchImpl);
}
export function inspectVandIrfa(html){
 const q=load(html),title=q("title").text(),canonical=q("link[rel=canonical]").attr("href");
 // This independent firsthand architectural article emits two titles;
 // require its exact named heading, canonical and reviewed text instead.
 if(title!=="Vandhalla, Egmont Højskolen, Odder :: IRFAIrfa - Idrætsrum for alle, Guide til tilgængelige idrætsanlæg"||
  canonical!==vandIrfa||q("h1").length!==1||normalized(q("h1").text())!=="Vandhalla, Egmont Højskolen, Odder"||
  hash(normalized(q("body").text()))!==scopedPhysical110Tuples["dk-vandhalla"][3])throw Error("Changed Vandhalla architectural field report");
 visiblePhoto(html,vandIrfa,vandPhotos[2]);
 return scopedPhysical110Tuples["dk-vandhalla"][3];
}
export async function readVandhallaPhysical110(url,fetchImpl=fetch){
 if(url!==vandPermit)throw Error("Wrong Vandhalla physical scope source");
 const tuple=scopedPhysical110Tuples["dk-vandhalla"];
 const owner=exactPage(await getPage(vandOwner,fetchImpl),vandOwner,tuple[0],
  ["25 meter bassin (475 m3) med 4 baner.","Varmtvandsbassin (210 m3) med ca. 34 grader","trappen eller elevatoren højt op til et plateau"]);
 await checkedPdf(url,975640,tuple[1],fetchImpl);
 const dmo=await getPage(vandDmo,fetchImpl),irfa=await getPage(vandIrfa,fetchImpl);
 visiblePhoto(dmo,vandDmo,vandPhotos[0]);visiblePhoto(dmo,vandDmo,vandPhotos[1]);
 const d=[owner,tuple[1],exactPage(dmo,vandDmo,tuple[2],["90 meter lang vandrutsjebane.","Varmtvandsbassin med 34 grader"]),inspectVandIrfa(irfa)];
 for(const photo of vandPhotos)d.push(await checkedJpeg(photo,fetchImpl));
 return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical110Readers=new Map([
 [lemPhotos[0].url,readLemPhysical110],[hvidCertificate,readHvidovrePhysical110],[vandPermit,readVandhallaPhysical110],
]);
// Only these precisely reviewed facility scopes, not adjacent buildings or
// ordinary access policy. Existing independent observations are protected.
export function recordDanishScopedPhysical110(section,review,source){
 const r=danishScopedPhysical110Reviews.find(x=>x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||
  section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||
  section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||
  !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 const names=section.id==="dk-lem-svoemmebad"?["25 m bassin"]:section.id==="dk-vandhalla"?["25 m bassin","Varmtvandsbassin"]:["25 m bassin","Soppebassin"];
 if(section.pools?.some(p=>!names.includes(p.name))||section.pools?.length>names.length)return false;
 let changed=false;
 for(const key of r.absent){
  const current=section.amenities[key];
  if(current?.source||current?.available!=null)continue;
  section.amenities[key]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical110ValidTo,guidance:r.amenityGuidance[key]};
  changed=true;
 }
 return changed;
}
