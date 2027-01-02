import {isDeepStrictEqual} from "node:util";
import {createHash} from "node:crypto";
import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {matchesNordicReviewPin,matchesReviewWebsite} from "./nordic-review-destination.mjs";

export const solabadetPublicUrl="https://www.sola.kommune.no/kultur-fritid-og-idrett/idrettsanlegg-og-lokaler/svommehaller/solabadet/";
const normalize=s=>s.normalize("NFC").replace(/\s+/gu," ").trim();
const rows=[
  ["Billettype","Pris"],["Enkeltbillett","85"],["Enkeltbillett student/honnør/barn","45"],
  ["Klippekort 10 klipp, voksen","560"],["Klippekort 10 klipp, student/honnør/barn","295"],
  ["Halvårskort","1410"],["Halvårskort student/honnør/barn","675"],["Helårskort","2525"],
  ["Helårskort student/honnør/barn","1130"],
  ["Leie av svømmehall, inkl. garderobe, for bedrifter, lag og organisasjoner (per time)","1015"],
  ["Overtidstillegg når arrangementet går utenom ordinær åpningstid","560"],["ARMBÅND TIL KORT (engangskjøp)","100"]
];
const facilities=["konkurransebasseng","opplæringsbasseng","terapibasseng","innbydende foajé","felles badstue","moderne garderobeanlegg med egne familiegarderober"];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=(title,items)=>createHash("sha256").update(JSON.stringify([solabadetPublicUrl,"Solabadet - Sola kommune","Kornbergvegen 24, 4055 Sola",title,items])).digest("hex");
const reject=()=>{throw Error("Changed Solabadet current public panel identity or content");};
const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template,s,del,strike";
const styleHidden=e=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(e.attr("style")??"");
export function solabadetPublicPanelDigest(html,url,panel="Billettpriser"){
  if(url!==solabadetPublicUrl||!["Billettpriser","Fasiliteter"].includes(panel))reject();
  const identity=nordicPageFingerprint(html,url),$=load(html);
  if(identity.title!=="Solabadet - Sola kommune"||identity.canonical&&identity.canonical!==url||
    !identity.headings.length||identity.headings.length>2||identity.headings.some(h=>h!=="Solabadet")||
    !identity.text.includes("Besøksadresse Kornbergvegen 24, 4055"))reject();
  const control=$('article.artikkel .faqWrapper.js-faq > .faq > .divFaqSporsmal button.js-toggle-faq-button[type="button"][aria-controls]').filter((_,e)=>normalize($(e).text())===panel);
  const target=control.attr("aria-controls"),answer=control.closest(".faq").children(".divFaqSvar");
  const count=id=>$("[id]").filter((_,e)=>$(e).attr("id")===id).length;
  if(control.length!==1||!/^faq_[a-f0-9-]+_svar_[0-9]+$/u.test(target??"")||count(target)!==1||
    control.attr("aria-expanded")!=="false"||control.closest(hidden).length||answer.length!==1||
    answer.attr("id")!==target||answer.attr("aria-hidden")!=="true"||answer.parent().closest(hidden).length||
    answer.is("[hidden],[inert],template")||[control,...control.parents().toArray().map(e=>$(e)),answer].some(styleHidden))reject();
  // This exact public control was opened in the ordinary browser UI with
  // only necessary cookies. Remove only the reviewed accordion state.
  answer.removeAttr("aria-hidden");
  const visible=e=>!e.closest(hidden).length&&![e,...e.parents().toArray().map(n=>$(n))].some(styleHidden);
  if(panel==="Fasiliteter"){
    const list=answer.children("ul");
    if(list.length!==1||list.children().length!==facilities.length||!visible(list))reject();
    const found=list.children("li").toArray().map(e=>{if(!visible($(e))||$(e).find(hidden).length)reject();return normalize($(e).text());});
    if(!same(found,facilities))reject();
    return hash(panel,found);
  }
  const table=answer.find("table");
  // A nonempty caption can restrict the tariff to a specific year. The
  // legacy receipt reviewed rows alone; it must never accept a dated table.
  if(table.length!==1||!visible(table)||table.children("caption").length)reject();
  const found=table.find("tr").toArray().map(e=>{
    const row=$(e),cells=row.children("th,td");
    if(cells.length!==2||row.children().length!==2||!visible(row)||cells.toArray().some(n=>!visible($(n))||$(n).find(hidden).length))reject();
    return cells.toArray().map(n=>normalize($(n).text()));
  });
  if(!same(found,rows))reject();
  return hash(panel,found);
}
export const solabadetTicket129={
  sectionId:"no-solabadet",website:solabadetPublicUrl,url:solabadetPublicUrl,
  destination:["Solabadet","Sola kommune","1124","Solabadet","Kornbergvegen 24, 4055 Sola","indoor",false],
  checkedAt:"2027-01-01T23:56:23.894Z",until:"2027-01-02T06:59:30.527Z",solabadetPanel129:"Billettpriser",
  digest:hash("Billettpriser",rows),proofs:rows.map(r=>r.join(" ")),
  offer:{title:"Publiserte billettpriser",scope:"Solabadet – ordinære inngangsbilletter og periodekort",
    prices:["Enkeltbillett 85 kr; student/honnør/barn 45 kr","10 klipp voksen 560 kr; student/honnør/barn 295 kr","Halvårskort 1 410 kr; student/honnør/barn 675 kr","Helårskort 2 525 kr; student/honnør/barn 1 130 kr"],
    terms:["Armbånd til kort: separat engangskjøp 100 kr.","Billettprisene oppgis samlet for student, honnør og barn; nøyaktige kategori- og aldersvilkår er ikke angitt i pristabellen.","Billetter kjøpes i resepsjonen. Leie for bedrifter, lag og organisasjoner har separat pris. Publisert pristabell uten angitt årgang; sjekk aktuelle vilkår hos kommunen før besøk."]}
};


// Public ordinary accordion opened with only necessary cookies on 2 Jan
// 2027 at 06:59:30.527Z. Its visible table caption explicitly named 2026;
// normalized caption-and-rows receipt SHA256:
// 2a50889846aa9afcb2e72ee640722a7ddc807c01057f067dc78af10c352ab5eb.
// The exact numeric rows above were unchanged. Do not refresh this dated
// offer as 2027, but retain the historical tariff as scoped visitor advice.
export const solabadetTariffCaptionObserved145="2027-01-02T06:59:30.527Z";
export const solabadetHistoricalTariff145="Billettpristabellen på kommunens nettside, kontrollert 2. januar 2027, er merket 2026. Historiske 2026-priser: enkeltbillett 85/45 kr; 10 klipp 560/295 kr; halvårskort 1 410/675 kr; helårskort 2 525/1 130 kr (voksen / student, honnør eller barn). Separat engangskjøp av armbånd til kort 100 kr. Ordinære priser for 2027 er ikke bekreftet; spør hallen før besøk.";
export function retireSolabadetTariff145(candidate,checkedAt){
  const at=Date.parse(checkedAt);
  if(candidate.market!=="no"||!Number.isFinite(at)||at<Date.parse(solabadetTariffCaptionObserved145))return false;
  const facility=candidate.facilities.find(f=>f.id===solabadetTicket129.sectionId);
  if(facility?.sections.length!==1)return false;
  const [section]=facility.sections;
  if(section.id!==facility.id||!matchesNordicReviewPin(facility,section,solabadetTicket129.destination)||
    !matchesReviewWebsite(section,solabadetPublicUrl))return false;
  const owned=offer=>isDeepStrictEqual(offer,{...solabadetTicket129.offer,url:solabadetPublicUrl,checkedAt:offer.checkedAt})&&
    Date.parse(offer.checkedAt)>=Date.parse(solabadetTicket129.checkedAt)&&Date.parse(offer.checkedAt)<=at;
  if(!section.admission?.some(owned))return false;
  section.admission=section.admission.filter(offer=>!owned(offer));
  section.visit??={notes:[],links:[]};
  if(!section.visit.notes.includes(solabadetHistoricalTariff145))section.visit.notes.push(solabadetHistoricalTariff145);
  if(!section.visit.links.some(link=>link.url===solabadetPublicUrl))section.visit.links.push({title:"Kommunens 2026-prisliste – kontroller 2027-priser",url:solabadetPublicUrl});
  return true;
}
const oldGeometry={url:"https://rogalandkunstsenter.no/2025/12/04/kunstkonsulent-til-solabadet-sola-kommune/",checkedAt:"2026-12-07T23:42:31.283Z"};
const architect="https://nunoarkitektur.no/prosjekter/bad/Sola-sv%C3%B8mmehall";
const proof="Ny svømmehall med 3 bassenger, et 8 baners konkurransebasseng på 25 meter med tribune for 250 mennesker, opplæringsbasseng på 12,5 x 9,6 meter og et terapi/varmtvannsbasseng med mål på 12,5 x 9,6 meter.";
// Current primary municipal public facilities panel was opened normally,
// verified 23:56:23.894Z; the completed building officially opened Aug21
// 2026 https://www.sola.kommune.no/aktuelt/solabadet-offisielt-opna.66990.aspx
// native23:52:47.524Z e64d53a180654c234838d295a3029be31086c7ddf532a3e687d5f86f6074ed44.
// Independent appointed architect and engineering project description both
// explicitly identify three conventional basins in the same completed hall:
// architect 23:52:47.364Z 6691481a1929aa89929cf0ba54559ba73685623318112b0e51a84497808b786c
// https://opvc.no/sola-svommehall/ 23:52:47.819Z
// 1c2bc3812f19fd0fd393b4dacc8b0fcdbe3cc7cd73cc8fd4eb114a6fc29c83c6.
export const solabadetGeometry129={
  sectionId:"no-solabadet",website:solabadetPublicUrl,url:architect,
  destination:solabadetTicket129.destination,
  checkedAt:"2027-01-01T23:52:47.364Z",digest:"6691481a1929aa89929cf0ba54559ba73685623318112b0e51a84497808b786c",
  geometryPriorSource:oldGeometry,
  geometryPrior:[{name:"Konkurransebasseng",kind:"lap",length:25},{name:"Opplæringsbasseng"},{name:"Terapibasseng"}],
  pools:[{name:"Konkurransebasseng",kind:"lap",length:25,measuredLength:25,proof},
    {name:"Opplæringsbasseng",measuredLength:12.5,width:9.6,proof},
    {name:"Terapibasseng",measuredLength:12.5,width:9.6,proof}]
};
export const solabadetWhirlpoolRow129={
  sectionId:"no-solabadet",website:solabadetPublicUrl,url:solabadetPublicUrl,destination:solabadetTicket129.destination,
  checkedAt:solabadetTicket129.checkedAt,digest:hash("Fasiliteter",facilities),solabadetPanel129:"Fasiliteter",
  proof:"konkurransebasseng opplæringsbasseng terapibasseng innbydende foajé felles badstue moderne garderobeanlegg med egne familiegarderober",
  basinSource:architect,basins:[["Konkurransebasseng","lap",25,undefined,"unknown"],["Opplæringsbasseng",undefined,undefined,undefined,"unknown"],["Terapibasseng",undefined,undefined,undefined,"unknown"]],
  guidance:"Kommunen og de uavhengige anleggsbeskrivelsene dokumenterer tre ordinære basseng i Solabadet: konkurransebasseng, opplæringsbasseng og terapibasseng. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte ordinære anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."
};
export function recordSolabadetWhirlpool129(section,pin,source,evaluatedAt){
  const current=section.sources?.poolMeasurements,at=Date.parse(evaluatedAt);
  const old=isDeepStrictEqual(current,oldGeometry);
  const modern=current?.url===architect&&Date.parse(current.checkedAt)>=Date.parse(solabadetGeometry129.checkedAt)&&Date.parse(current.checkedAt)<=at;
  const main={name:"Konkurransebasseng",kind:"lap",length:25,lanes:8,lanesSource:oldGeometry};
  const shape=old?[main,{name:"Opplæringsbasseng"},{name:"Terapibasseng"}]:
    [main,{name:"Opplæringsbasseng",length:12.5,width:9.6},{name:"Terapibasseng",length:12.5,width:9.6}];
  const prior=section.amenities.hotTub;
  if(section.id!==pin.sectionId||section.website!==solabadetPublicUrl||section.name!=="Solabadet"||
    section.address!=="Kornbergvegen 24, 4055 Sola"||section.environment!=="indoor"||section.reservationOnly||section.poolCount!==undefined||
    (!old&&!modern)||!isDeepStrictEqual(section.pools,shape)||source.url!==pin.url||
    !Number.isFinite(at)||at<Date.parse(pin.checkedAt)||at>=Date.parse(pin.until)||
    !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||Date.parse(source.checkedAt)>at||
    prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
  section.amenities.hotTub={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},validTo:pin.norwegianOrdinaryPoolValidTo,guidance:pin.amenityGuidance.hotTub};return true;
}
