import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

const hash=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
const norm=value=>typeof value==="string"?value.normalize("NFC").replace(/\s+/gu," ").trim():"";
const nearby=(a,b)=>Array.isArray(a)&&a.length===2&&a.every((x,i)=>Number.isFinite(x)&&Math.abs(x-b[i])<0.000001);
const registryPrefix="https://vammaiskortti.fi/Vammaiskorttikohteet/";
const registryRows=["Esteetön pysäköintimahdollisuus","Esteetön sisäänpääsy ja kulku tilasta toiseen","Esteetön wc",
  "Vammaiskortilla avustaja maksutta","Vammaiskortin A-merkinnällä avustaja maksutta"];

// The Disability Card Office states that each provider submits its own
// accommodations; card acceptance or an accessible toilet alone does not
// prove accessible movement. LIPAS is the municipal sports register of the
// University of Jyväskylä, CC BY 4.0. In each case preserve the exact scope
// and corroborate today's venue identity/continued facilities independently.
export const adaptedAccessSpecs={
  "fi-keravan-uimahalli":{
    name:"Keravan uimahalli",owner:"Keravan kaupunki",code:"245",address:"Tuusulantie 45, 04200 Kerava",
    website:"https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/",
    point:[60.408474561798,25.0920862796141],kind:"lipas-v1",url:"https://api.lipas.fi/v1/sports-places/505842",
    supplement:"https://www.kerava.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-altaat/",
    evidence:["Uimahallissa on kaksi saunallista ryhmäpukuhuonetta, joita voi varata käyttöön maksutta uimahallin kassalta."],
    note:"LIPAS-liikuntapaikkarekisterin vuoden 2023 esteettömyystiedoissa erillispukuhuoneet, pesuhuoneet ja saunat soveltuvat liikuntaesteisille. Uimahallin nykyinen sivu vahvistaa varattavat saunalliset ryhmäpukuhuoneet (maksuton varaus kassalta). Altaaseen siirtymisen apuvälineitä ei ole vahvistettu; kysy henkilökunnalta. Ei koske viereistä maauimalaa.",
  },
  "fi-someron-uimahalli-loiske":{
    name:"Someron uimahalli Loiske",owner:"Somero",code:"761",address:"Kiiruuntie 6, 31400 Somero",
    website:"https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/",
    point:[60.629689736745746,23.51056601867107],kind:"lipas-v2",url:"https://api.lipas.fi/v2/sports-sites/510581",
    supplement:"https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/allastilat-ja-virtuaalivesijumppa/",
    evidence:["Saunat Naiset: 2 saunaa pesutiloissa Miehet: 2 saunaa pesutiloissa","Kiiruuntie 6, 31400 Somero"],
    note:"LIPAS-liikuntapaikkarekisteri (2024) merkitsee kaksi Loiskeen neljästä saunasta esteettömiksi; kaupungin nykyinen allastilasivu vahvistaa neljä saunaa. Varmista soveltuva sauna ja kulku altaaseen henkilökunnalta — allasnostinta ei ole vahvistettu.",
  },
  "fi-lapuan-virkistysuimala-sateenkaari":{
    name:"Lapuan Virkistysuimala Sateenkaari",owner:"Lapua",code:"408",address:"Urheilukatu 6, 62100 Lapua",
    website:"https://api.lipas.fi/v1/sports-places/505883",
    point:[62.9669642759393,23.0109490128543],kind:"registry",
    url:registryPrefix+"virkistysuimala-sateenkaari/",
    registryName:"Virkistysuimala Sateenkaari",registryTown:"Lapua",registryLink:"https://www.lapua.fi/?id=4487",
    supplement:"https://lapua.fi/kulttuuri-vapaa-aika-ja-matkailu/liikuntapalvelut/virkistysuimala-sateenkaari/",
    evidence:["Virkistysuimala Sateenkaari","Urheilukatu 6, 62100 Lapua"],
    note:"Vammaiskortin kohdetietoihin Sateenkaaren toimija on ilmoittanut esteettömän sisäänpääsyn ja kulun tilasta toiseen, esteettömän wc:n sekä pysäköinnin. Kaupungin nykyinen sivu vahvistaa kyseessä olevan Urheilukatu 6:n uimala. Altaaseen siirtymistä ei ole vahvistettu; kysy mahdollisista apuvälineistä. Ei koske tulevaa uutta uimahallia.",
  },
  "fi-lapland-hotels-saagan-kylpyla":{
    name:"Lapland Hotels Saagan kylpylä",owner:"",code:"273",address:"Iso-Ylläksentie 42, 95980 Ylläsjärvi",
    website:"https://www.laplandhotels.com/fi/hotellit-ja-kohteet/yllas/lapland-hotels-saaga/kylpyla",
    point:[67.551132854415,24.25077600583224],kind:"registry",
    url:registryPrefix+"lapland-hotels-saagan-kylpyla/",
    registryName:"Lapland Hotels Saaga spa",registryTown:"Ylläsjärvi",
    registryLink:"https://www.laplandhotels.com/FI/lapin-hotellit/yllas/lapland-hotels-saaga.html",
    supplement:"https://yllas.fi/retki/lapland-hotels-saaga-kylpyla/",
    evidence:["Lapland Hotels Saaga sijaitsee tunturin puurajan läheisyydessä","Kuntosalin käyttö sisältyy kylpylälipun hintaan."],
    note:"Lapland Hotels Saaga span Vammaiskorttiin ilmoittamissa tiedoissa on esteetön sisäänpääsy ja kulku tilasta toiseen, esteetön wc sekä pysäköinti. Ylläksen matkailun nykyisessä kylpyläkuvauksessa linkitetään sama toimijan kylpyläsivu. Tämä ei vahvista allasnostinta tai jokaisen altaan saavutettavuutta – tarkista tarvittavat apuvälineet kylpylältä.",
  },
  "fi-jarvela-lieto":{
    name:"Järvelä",owner:"Villa Järvelä Oy",code:"423",address:null,point:null,environment:"mixed",available:false,
    website:"https://www.jarvela.fi/j%C3%A4rvel%C3%A4-in-english",kind:"municipal-html",
    url:"https://www.lieto.fi/kohde/jarvela/",supplement:"https://www.jarvela.fi/yhteystiedot",
    primaryEvidence:["Järvelän avanto ja Villa Järvelä","Järveläntie 133","Haasteellinen maasto ja vanhat rakennukset eivät valitettavasti mahdollista esteettömyyttä alueella."],
    evidence:["Avanto- ja saunapalvelut Järvelässä","Villa Järvelä Oy","Järveläntie 133"],
    note:"Liedon kaupunki ilmoittaa, ettei Järvelän alue ole esteetön vaikeakulkuisen maaston ja vanhojen rakennusten vuoksi. Tämä ei ole arvio yksittäisistä apuvälineistä tai kaikista toimintarajoitteista. Henkilökunta auttaa mahdollisuuksien mukaan; varmista tarvitsemasi järjestelyt toimijalta ennen vierailua.",
  },
};

export function adaptedAccessSectionMatches(id,section){
  const r=adaptedAccessSpecs[id];
  return Boolean(r&&section&&section.id===id&&section.name===r.name&&(section.address??null)===r.address&&section.website===r.website&&section.environment===(r.environment??"indoor")&&
    (r.point?nearby(section.location,r.point):section.location==null)&&!section.closure&&!section.nonPublicAccess&&!section.reservationOnly&&!section.memberSwimming);
}
export function adaptedAccessMatches(id,facility,section){
  const r=adaptedAccessSpecs[id];
  return Boolean(r&&facility?.id===id&&facility.name===r.name&&facility.operator===r.owner&&facility.municipalityCode===r.code&&
    !facility.upcoming&&adaptedAccessSectionMatches(id,section));
}

function visible($,node){
  return node.length===1&&!node.closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
    !node.parents("[style]").addBack("[style]").toArray().some(el=>/(?:display\s*:\s*none|visibility\s*:\s*hidden|line-through)/iu.test($(el).attr("style")??""));
}
function registryProof(text,r){
  nordicPageFingerprint(text,r.url); // rejects unavailable/blocked documents
  const $=load(text),card=$("main article.location-card#content"),head=card.children("header"),list=card.children("ul.location-card__list"),a=card.find(".location-card__link a[href]");
  const canonical=$("head link[rel~=canonical i]"),title=$("head > title");
  const rows=list.children("li").toArray().map(el=>norm($(el).text()));
  if(canonical.length!==1||canonical.attr("href")!==r.url||title.length!==1||norm(title.text())!==r.registryName+" – Vammaiskortti"||
    !visible($,card)||!visible($,head)||!visible($,list)||!visible($,a)||head.find("h2").length!==1||
    norm(head.find("h2").text())!==r.registryName||norm(head.text())!==r.registryName+" "+r.registryTown||
    a.attr("href")!==r.registryLink||card.children().length!==3||
    list.children().length!==registryRows.length||rows.length!==registryRows.length||
    rows.some((row,i)=>row!==registryRows[i]||!visible($,list.children("li").eq(i))))throw Error("Disability Card venue adaptations changed");
  return hash([r.url,r.registryName,r.registryTown,r.registryLink,rows,norm(card.text())]);
}
function lipasProof(text,r){
  if(typeof text!=="string"||text.length>500000)throw Error("Unexpected LIPAS accessibility response");
  const j=JSON.parse(text),location=j.location;
  if(r.kind==="lipas-v1"){
    const info=norm(j.properties?.infoFi),phrase="Erillispukuhuoneet, pesuhuoneet ja saunat soveltuvat liikuntaesteisille ja ovat varattavissa käyttöön avustajan kanssa tai itsenäisesti.";
    const p=location?.coordinates?.wgs84;
    if(j.sportsPlaceId!==505842||j.name!==r.name||j.type?.typeCode!==3110||j.owner!=="Kunta"||
      location?.city?.cityCode!==245||location.address!=="Tuusulantie 45"||location.postalCode!=="04200"||
      !nearby([p?.lat,p?.lon],r.point)||!Number.isFinite(Date.parse(j.lastModified))||
      !info.includes(phrase)||j.properties?.accessibilityInfo!=="Kohteeseen on tehty esteettömyyskartoitus")
      throw Error("Kerava LIPAS adaptation or identity changed");
    return hash([j.lastModified,info,j.properties.accessibilityInfo]);
  }
  const p=location?.geometries?.features,geometry=p?.[0]?.geometry,saunas=j.saunas;
  if(j["lipas-id"]!==510581||j.name!==r.name||j.status!=="active"||j.owner!=="city"||j.type?.["type-code"]!==3110||
    location?.city?.["city-code"]!==761||location.address!=="Kiiruuntie 6"||location["postal-code"]!=="31400"||
    p?.length!==1||geometry?.type!=="Point"||!nearby(geometry.coordinates,[r.point[1],r.point[0]])||
    !Number.isFinite(Date.parse(j["event-date"]))||!Array.isArray(saunas)||saunas.length!==4||
    saunas.some(s=>s.type!=="sauna")||saunas.filter(s=>s["accessible?"]===true).length!==2)
    throw Error("Somero LIPAS sauna adaptations or identity changed");
  return hash([j["event-date"],saunas.map(s=>[s.type,s["accessible?"]??null])]);
}
export function adaptedAccessPairFingerprint(id,url,data){
  const r=adaptedAccessSpecs[id];
  if(!r||url!==r.url||!data||typeof data.primary!=="string"||typeof data.secondary!=="string"||
    data.primary.length>3_000_000||data.secondary.length>3_000_000)throw Error("Unexpected adapted venue proof");
  let first;
  if(r.kind==="municipal-html"){
    const primary=nordicPageFingerprint(data.primary,r.url),$=load(data.primary);
    if(primary.canonical!==r.url||!r.primaryEvidence.every(v=>primary.text.includes(v))||
      !primary.headings.includes("Järvelän avanto ja Villa Järvelä")||
      !$("main a[href]").toArray().some(el=>el.attribs.href==="https://www.jarvela.fi/"&&visible($,$(el))))
      throw Error("Järvelä's municipal accessibility statement or exact venue changed");
    first=primary.digest;
  }else first=r.kind==="registry"?registryProof(data.primary,r):lipasProof(data.primary,r);
  const secondary=nordicPageFingerprint(data.secondary,r.supplement);
  if(!r.evidence.every(v=>secondary.text.includes(v)))throw Error("Adapted venue current official evidence changed");
  // For Saaga the independent tourism product must link the exact current
  // operator spa, not merely identify an accessible hotel or gym.
  if(id==="fi-lapland-hotels-saagan-kylpyla"){
    const $=load(data.secondary);
    if(!$("a[href]").toArray().some(el=>el.attribs.href===r.website&&visible($,$(el))))throw Error("Saaga spa link changed");
  }
  return hash([first,secondary.digest]);
}
export async function readAdaptedAccessPair(id,url,fetchImpl){
  const r=adaptedAccessSpecs[id];
  if(!r||url!==r.url)throw Error("Unexpected adapted venue URL");
  const read=async(target,type)=>{
    const response=await fetchSourceResponse(target,{headers:{accept:type},signal:AbortSignal.timeout(12000)},fetchImpl);
    if(response.status!==200||response.url!==target||response.headers.has("refresh")||
      response.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!==type){
      await response.body?.cancel();throw Error("Unexpected adapted venue source at "+target);
    }
    return readSourceResponse(response,"html");
  };
  return {primary:await read(r.url,r.kind.startsWith("lipas")?"application/json":"text/html"),secondary:await read(r.supplement,"text/html")};
}


// The two observations per review were completed at these times; never
// advance the initial proof timestamp on an offline catalogue build.
const reviewed={
  "fi-jarvela-lieto":["2027-01-01T08:23:55.987Z","f339dbe4b9003b07a6cccc10b2909ce6c4b2761f2d1c29016be84d2fcce96c88"],
  "fi-keravan-uimahalli":["2027-01-01T08:13:08.075Z","179ab6547b275fd0965e5a45cd3cfa8a969e3d570de18f2f445338ce2bf7f0d1"],
  "fi-someron-uimahalli-loiske":["2027-01-01T08:13:08.784Z","de80c234c8e1e204e8ea24938a125eda3ef7f4647d67e17251c0fdcca476e685"],
  "fi-lapuan-virkistysuimala-sateenkaari":["2027-01-01T08:13:25.807Z","9088e13367a7b64bbe1efee10f48981a0d383645514d10c7798a077249704ef7"],
  "fi-lapland-hotels-saagan-kylpyla":["2027-01-01T08:13:26.556Z","61981ad624beafb8567d33489f515c303a5d9677a953c94d97f9d95930328860"],
};
export const adaptedAccessReviews=Object.entries(adaptedAccessSpecs).map(([id,r])=>({
  section:id,name:r.name,code:r.code,environment:r.environment??"indoor",address:r.address,website:r.website,adaptedAccess:true,
  entries:[{url:r.url,checkedAt:reviewed[id][0],digest:reviewed[id][1],adaptedAccessPair:id,
    amenities:{accessible:r.available??true},amenityNotes:{accessible:r.note}}],
}));
