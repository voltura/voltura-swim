import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const hash=x=>createHash("sha256").update(x).digest("hex");
const checkedAt="2027-01-01T18:07:00Z",validTo="2027-06-30",until="2027-06-30T22:00:00Z";
const harbor="https://svoemkbh.kk.dk/swimming-facilities/harbour/harbour-pools/";
const cityPdf="https://www.kk.dk/sites/default/files/2026-06/Badevandsprofil%20for%20";
const academy="https://www.arkitekturbilleder.dk";
const imageUrl=(id,name)=>academy+"/api/image/"+id+"/"+name+"?height=600&return=webp";
const destinations=[
 {sectionId:"dk-fisketorvet",name:"Havnebadet Fisketorvet",address:"Kalvebod Brygge 55, 1560 København V",website:harbor+"fisketorvet",operator:"Københavns Kommune",municipalityCode:"101",poolNames:["50 m bassin","Springbassin","Småbørnsbassin"],
  owner:[harbor+"fisketorvet","72bf27918b5d7aebdd9ced4d8fc18eec7d1acc0828b9cdd8924ba956508eda92"],
  pdf:[cityPdf+"Fisketorvet%20Havnebad%202026_0.pdf",170660,"dd430844474396acd76c5197828ea2b5c2a1527d18ad1fe45e9b3d8e99f73de7"],
  independent:["https://www.visitcopenhagen.dk/koebenhavn/planlaeg-din-tur/havnebadet-fisketorvet-gdk412709","71161f6e0fb795ce5df839eb719559733db63c90d17ab987444346fbb8f07c91"],
  photos:[["https://svoemkbh.kk.dk/sites/default/files/styles/hero_desktop_fallback/public/2026-09/fisk1.png?itok=PK8W2C4r","image/png",1618854,"6106ccc4b92c25dec05533c2868fd3f09bb17bd48e093ad2bafe0ea90874f323","owner"]],
  scope:"Kommunens aktuelle bassinoversigt, badevandsprofilen for 2026 og den dokumenterede flydende havnebadsstruktur viser tre åbne havnebassiner.",
  guidance:"Fisketorvets dokumenterede tre havnebassiner omfatter ikke et særskilt kunstigt varmt boblebad. Det gælder alene selve havnebadet, ikke særskilt drevne saunaer eller andre nærliggende faciliteter.",
  gymScope:"Det aktuelle oversigtsfoto og den fulde dokumenterede havnebadsstruktur viser badeområder og dæk, ikke et særskilt motionscenter.",gymGuidance:"Der er ikke et særskilt motionscenter med træningsudstyr på selve den dokumenterede flydende havnebadsstruktur ved Fisketorvet. Nærliggende anlæg og aktiviteter på land er ikke omfattet."},
 {sectionId:"dk-islands-brygge",name:"Havnebadet Islands Brygge",address:"Islands Brygge 14, 2300 København S",website:harbor+"islands-brygge",operator:"Københavns Kommune",municipalityCode:"101",poolNames:["75 m bassin","Springbassin","Legebassin","Småbørnsbassin"],
  owner:[harbor+"islands-brygge","a092bc1d94b60416467de3a06628a40d54f8278e232dae7df6382cddd3b5f012"],
  pdf:[cityPdf+"Islands%20Brygge%20Havnebad%202026_0.pdf",225146,"0c4490025d7100d5e245ae29b57fc25c2037e3f756fa1fc418b0a13acbd6094a"],
  independent:["https://loa-fonden.dk/projekter/havnebad-paa-islands-brygge-i-koebenhavn/","35f5c08682b759060fea560522685324be2f39ec349d4883b27d8e32e62b77c0"],
  photos:[["https://svoemkbh.kk.dk/sites/default/files/styles/hero_desktop_fallback/public/2024-10/ib5.JPG?itok=EGZvrjDO","image/jpeg",227551,"ef207aeb53762793a398a793ac593d9755842cbf1af74c0fe58f145567c10864","owner"]],
  scope:"Kommunens fire aktuelle bassiner, 2026-badevandsprofilen og den gennemførte projekteringsbeskrivelse fra Lokale og Anlægsfonden dokumenterer de åbne havnebassiner.",
  guidance:"Havnebadets fire dokumenterede bassiner ved Islands Brygge omfatter ikke et særskilt kunstigt varmt boblebad. Det gælder ikke selvstændige vinterbadeklubber eller andre anlæg ved havnen.",
  gymScope:"Den færdige projektbeskrivelse og kommunens aktuelle oversigt og foto dokumenterer de fire bassiner og det tilhørende dæk.",gymGuidance:"Der er ikke et særskilt motionscenter med træningsudstyr på selve den dokumenterede havnebadsstruktur ved Islands Brygge. Dette siger ikke noget om havneparken, nærliggende anlæg eller aktiviteter på land."},
 {sectionId:"dk-sluseholmen",name:"Havnebadet Sluseholmen",address:"Ben Websters Vej 69, 2450 København SV",website:harbor+"sluseholmen",operator:"Københavns Kommune",municipalityCode:"101",poolNames:["Motionsbassin","Lege- og soppebassin","Børne- og ungdomsbassin"],
  owner:[harbor+"sluseholmen","62ec55f041ce739759299a068984c8cdf2db06f36d6f375dad3abe104477f6f0"],
  pdf:[cityPdf+"Sluseholmen%20Havnebad%202026_0.pdf",196491,"17167a35f34acf5a2871ebff5870bbfc0bfb908f302b8bbcfa46e7b0f02fdf5a"],
  independent:["https://danielsen.eu/project/koralbadet/","eb3beaf514acee7eb49823015f6457f17bd5056c27f9c087a8bcf9467727839c"],
  additional:["https://www.visitcopenhagen.com/copenhagen/planning/sluseholmen-harbour-bath-gdk713181","a5214197c096345e87c0dd471ab79e084806517763d6160c2212d40c026ca547"],
  photos:[["https://danielsen.eu/content/uploads/2-site-plan-1680x980.jpg","image/jpeg",154062,"b4ca6a5f53336bdccc507a418abd5cdab255c83cb7fe727385b147ef73f2cae8","independent"],["https://files.guidedanmark.org/files/382/221309_Sluseholmen_Havnebad_Thomas_Hyrup_Christensen.jpg","image/jpeg",156744,"110656e992d0aa89c01a9527e14e321121bfca0958fea384bcda5398c04d4960","additional"]],
  scope:"Den aktuelle kommunale oversigt og badevandsprofilen for 2026 dokumenterer havnebadet. Arkitektens færdige anlægsplan og den aktuelle destinationsside dokumenterer de samme åbne afgrænsede havnebassiner.",
  guidance:"Sluseholmens dokumenterede havnebad har ikke et særskilt kunstigt varmt boblebad inden for selve den åbne badeanlægsstruktur. Det siger ikke noget om særskilte foreningssaunaer eller andre anlæg.",
  gymScope:"Arkitektens anlægsplan og den aktuelle destinationsside med foto dokumenterer hele den afgrænsede badeanlægsstruktur.",gymGuidance:"Der er ikke et særskilt motionscenter med træningsudstyr på selve det dokumenterede badeanlæg i Sluseholmen. Det siger ikke noget om andre anlæg eller idrætsaktiviteter på land."},
 {sectionId:"dk-kastrup-sobad",name:"Kastrup Søbad",address:"Amager Strandvej 301, 2770 Kastrup",website:"https://www.taarnby.dk/kultur-og-fritid/vandet-i-byen/kastrup-sobad/",operator:"Tårnby Kommune",municipalityCode:"185",poolNames:["Afgrænset søbad i Øresund"],
  owner:["https://www.oplevtaarnby.dk/brugbyen/kastrups%C3%B8bad/1350","9583d096912f75ed870a295a0ca805562d18e8b17f1b228b0e68495ebc5935a4"],
  independent:["https://dac.dk/magazine/steder/kastrup-sobad-badekonkylie-med-5-meter-hojt-udspringstarn-278","7809fdc662d21b888d87389d49e5753f8f9b4e8b4e7f5eef179673961542ff60"],
  archive:[academy+"/bygning/kastrup-soebad","e6267d6782f09906a49284a28128601ddb10ac344928087a4cd64971fad0a37d"],
  photos:[[imageUrl(3847,"9dcd020ab1e0232971f7bb3abf48cca7"),"image/webp",31166,"66a63311047e88f7353006c47b9405e91b7bed4933b50b00618ef0b83c623162","archive"],[imageUrl(33055,"26c444a52c227e635aa4afe4e4a9165d"),"image/webp",226620,"25295ddbb80ea88ba2c59f454fb391ea19a1a47f75c69d3bc179c68c766ea3b1","archive"],[imageUrl(33058,"c5eacecd7c8ad9f9a80059f2b3b22371"),"image/webp",230414,"5e43fb01f06c4c7636ec28ac0dcdae5cd40f3828743b3295b8c707a3c7e5112f","archive"]],
  scope:"Tårnbys offentlige stedbeskrivelse, Dansk Arkitektur Center og Arkitekturbilleder dokumenterer det samme færdige cirkulære søbad. Den offentliggjorte anlægsplan og fotos fra 2025 dokumenterer hele badeanlægget.",
  guidance:"Det dokumenterede cirkulære Kastrup Søbad i Øresund har ikke et særskilt kunstigt varmt boblebad i selve det afgrænsede søbad. Dette gælder ikke særskilte saunaer eller faciliteter på land.",
  gymScope:"Den fulde anlægsplan og fotos fra 2025 dokumenterer det cirkulære søbad, adgangsbro og de tilhørende faciliteter.",gymGuidance:"Der er ikke et særskilt motionscenter med træningsudstyr på selve det dokumenterede cirkulære Kastrup Søbad. Andre faciliteter på land er ikke omfattet."},
 {sectionId:"dk-odense-havnebad",name:"Odense Havnebad",address:"Gamle Havnekaj 3, 5000 Odense C",website:"https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad",operator:"Odense Idrætspark",municipalityCode:"461",poolNames:["Motionsbassin"],
  owner:["https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad","f45c682e70bfe6eef3a61fd07909de507e32331933c60d1da274fdbb2cf323c9",["Hvor kommer vandet fra?","Muligheder for opbevaring"]],
  independent:["https://www.visitodense.dk/odense-havnebad-gratis-svoemmetur-gdk1080932","b3b99c3bca9978d7ba7784f6f920fd63ed244ca3eddb5f37142afc2bec0c4ab8"],
  archive:[academy+"/bygning/odense-havnebad","c0ad7d401a634efe7f5b6ac6dfa6bb754785e8408e5eb2d6a4eebc7837720f4d"],
  photos:[[imageUrl(31039,"791e1858461afe16cbb78c86269585a6"),"image/webp",204366,"12976f68a08c08a0c5df091b59495a6711eec59d79740ca3fe03f444e7171dd4","archive"],[imageUrl(31040,"c52cf4abba135b40b75396e6a9909538"),"image/webp",209900,"06e4685c7154c42a3ee01e14cd82e2d8aec6dc364ed237164358436e902ac003","archive"],[imageUrl(31041,"74fd6a9671753314373d76a3393a1078"),"image/webp",221602,"db8f9beb01c50cad53ac1d76478cea304a7346203edf5df7180d5df1ba00d677","archive"],[imageUrl(31042,"d2120005464601e10105d137a50b6201"),"image/webp",215570,"93f2d460a4ea7c58db166e661a7a9cc6b9b272bbf2857d7b7de4bb5c4d729e8d","archive"]],
  scope:"Odense Idrætspark og VisitOdense dokumenterer det etablerede klorbassin; den færdige arkitekturbeskrivelse og fotos fra 2024 dokumenterer samme komplette pramformede badeanlæg med ét bassin.",
  guidance:"Odense Havnebads dokumenterede klorbassin har ikke et særskilt varmt boblebad på det afgrænsede badeanlæg. Eksisterende sauna og vandkanoner er fortsat særskilte faciliteter.",
  gymScope:"Den færdige arkitekturbeskrivelse angiver pavillonerne til omklædning, bad, sauna og kontor; modstående fotos fra 2024 viser hele det dokumenterede havnebadsanlæg, og aktuelle VisitOdense angiver gæstefaciliteterne.",
  gymGuidance:"Der er ikke et særskilt motionscenter med træningsudstyr på selve det dokumenterede pramformede havnebadsanlæg. Det siger ikke noget om andre motionsfaciliteter ved eller omkring Odense Havn."},

];

export const scopedPhysical112Tuples=Object.fromEntries(destinations.map(r=>[r.sectionId,[r.owner[1],...(r.pdf?[r.pdf[2]]:[]),r.independent[1],...(r.additional?[r.additional[1]]:[]),...(r.archive?[r.archive[1]]:[]),...r.photos.map(p=>p[3])]]));
export const danishScopedPhysical112Reviews=destinations.map(r=>({sectionId:r.sectionId,website:r.website,destination:[r.name,r.operator,r.municipalityCode,r.name,r.address,"outdoor",false],poolNames:r.poolNames,url:r.pdf?.[0]??r.photos[0][0],...(r.pdf?{pdfPage:2}:{}),absent:r.gymScope?["hotTub","gym"]:["hotTub"],amenities:{hotTub:r.scope,...(r.gymScope&&{gym:r.gymScope})},amenityGuidance:{hotTub:r.guidance,...(r.gymGuidance&&{gym:r.gymGuidance})},checkedAt,digest:hash(JSON.stringify(scopedPhysical112Tuples[r.sectionId])),danishScopedPhysical112ValidTo:validTo,until}));

const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],template,s,del,strike";
const visible=(q,e)=>!q(e).closest(hidden).length&&!q(e).parents().addBack().toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(q(n).attr("style")??""));
const binding=(html,pageUrl,url)=>{
 const q=load(html);
 if(q("base,meta[http-equiv=refresh i]").length)throw Error("Changed harbor source document");
 const hits=q("img[src],img[data-src]").filter((_,e)=>["src","data-src"].some(a=>{const s=q(e).attr(a);return s&&new URL(s,pageUrl).href===url;})&&visible(q,e));
 if(hits.length!==1)throw Error("Changed exact harbor photo binding");
};
const getPage=(url,fetchImpl)=>fetchNordicSource(url,{fetchImpl,retries:0});
async function checkedPage(rule,fetchImpl,archive=false){
 const [url,digest,anchors]=rule,html=await getPage(url,fetchImpl);
 let actual;
 if(archive){const q=load(html);q("script,style,noscript,template,svg").remove();if(q("main").length!==1||q("h1").length!==1||q("link[rel=canonical]").attr("href")!==url)throw Error("Changed archive identity");actual=hash(q("main").text().replace(/\s+/gu," ").trim());}
 else {const p=nordicPageFingerprint(html,url);if(anchors){const [a,z]=anchors,i=p.text.indexOf(a),j=p.text.indexOf(z,i);if(i<0||j<=i||p.text.lastIndexOf(a)!==i||!p.text.includes("Gamle Havnekaj 3")||!p.text.includes("Motionsbassin - med stor sauna, omklædningsrum og flere steder til afslapning mål 33,3 m x 12,5 m")||!p.text.includes("Vandkanoner 2 stk Handicapvenlig trappe"))throw Error("Changed Odense physical scope");actual=hash(p.text.slice(i,j+z.length));}else actual=p.digest;}
 if(actual!==digest)throw Error("Changed exact harbor physical page "+url);
 return html;
}
async function checkedImage([url,mime,bytes,digest],fetchImpl){
 const r=await fetchSourceResponse(url,{headers:{accept:mime},signal:AbortSignal.timeout(12000)},fetchImpl);
 if(r.status!==200||r.url!==url||r.redirected||r.headers.has("refresh")||(r.headers.get("content-type")??"").split(";")[0].trim().toLowerCase()!==mime){await r.body?.cancel();throw Error("Unverified exact harbor image");}
 const b=await readSourceResponse(r,"bytes");if(b.length!==bytes||hash(b)!==digest)throw Error("Changed exact harbor image");return digest;
}
export async function readHarborPhysical112(url,fetchImpl=fetch){
 const r=destinations.find(d=>(d.pdf?.[0]??d.photos[0][0])===url);if(!r)throw Error("Wrong harbor physical source");
 const pages={owner:await checkedPage(r.owner,fetchImpl)},d=[r.owner[1]];
 if(r.pdf){const b=await readNordicVisitorDocument(r.pdf[0],fetchImpl);if(b.length!==r.pdf[1]||hash(b)!==r.pdf[2])throw Error("Changed exact harbor profile");d.push(r.pdf[2]);}
 for(const k of ["independent","additional","archive"]){if(r[k]){pages[k]=await checkedPage(r[k],fetchImpl,k==="archive");d.push(r[k][1]);}}
 for(const photo of r.photos){binding(pages[photo[4]],r[photo[4]][0],photo[0]);d.push(await checkedImage(photo,fetchImpl));}
 return Buffer.from(JSON.stringify(d));
}
export const danishScopedPhysical112Readers=new Map(danishScopedPhysical112Reviews.map(r=>[r.url,readHarborPhysical112]));
export function recordDanishScopedPhysical112(section,review,source){
 const r=danishScopedPhysical112Reviews.find(x=>x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6]||!(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until)))return false;
 if(section.pools?.some(p=>!r.poolNames.includes(p.name))||section.pools?.length>r.poolNames.length)return false;
 let changed=false;for(const key of r.absent){const current=section.amenities[key];if(current?.source||current?.available!=null)continue;section.amenities[key]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.danishScopedPhysical112ValidTo,guidance:r.amenityGuidance[key]};changed=true;}return changed;
}
