import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The public Norwegian drop-in page is rendered dynamically. Its old
// "drop-in 2026" metadata title has not changed, so the exact *visible*
// price panels and the operator's separately dated 2027 announcement
// are the evidence. No hidden request, arithmetic or quote was used.
export const tromsoObservedTariff143={
 sectionId:"no-tromsobadet",website:"https://www.tromsobadet.no/",
 destination:["Tromsøbadet","Tromsøbadet","5501","Tromsøbadet","Templarheimvegen 35, 9010 Tromsø","indoor",false],
 location:[69.6514362,18.9552985],directory:"https://svom.no/svommehaller",
 url:"https://www.tromsobadet.no/kjop/drop-in",checkedAt:"2027-01-02T05:58:56.569Z",
 digest:"242967379beecdda174b0da1672b9de22389e6c5238c2a68d20e9626b495c260",
 weekday:{checkedAt:"2027-01-02T05:58:56.023Z",digest:"dc383ae3d40fb1837cd782f631e52555085c82bddcc3bd573baf701101006262",proof:"Ukedager: Voksen 221 kr; Ungdom 184 kr; Barn 179 kr; Student / Honnør 184 kr; Baby 91 kr"},
 holiday:{proof:"Helg & Ferie: Voksen 260 kr; Ungdom 206 kr; Barn 200 kr; Student / Honnør 206 kr; Baby 103 kr"},
 concept:{checkedAt:"2027-01-02T05:58:41.581Z",digest:"513205c8aa37c495d6d0d252e6b2a36f2020beab82cc8a60b7510910a7d1faec",
 proof:"Morgenbad 135 kr; Babyplask 166 kr; Seniorbading 135 kr; Siste time 135 kr"},
 announcement:{url:"https://www.tromsobadet.no/aktuelt/nye-priser-i-2027-arlig-prisjustering-pa-tromsobadet",checkedAt:"2027-01-02T05:59:13.728Z",digest:"158d7cc2cd2ba833dafb59692c88ddb8c34a622c527a9f1f9d7f820c9c30ccf1",proof:"27.11.2026. De nye prisene gjelder fra 1. januar 2027. Prisene justeres med 3,8 prosent."},
 cards:{url:"https://www.tromsobadet.no/kjop/klippekort",checkedAt:"2027-01-02T05:59:52.773Z",digest:"be909ea068d1ae5224042499402efe47cd139e123ef62c1391ad12441ea170d7",
 proof:"10 klipp: Voksen 2 004,- Barn (4–11 år) 1 142,- Ungdom (12–17 år) 1 246,- Student / Honnør 1 723,- Baby (0–3 år) 730,-. Årskort Voksen 9 190,- Barn 7 260,- Student / Honnør 7 560,-"},
 // The receipt is deliberately valid for only the ordinary 24-hour
 // admission visibility window. Do not restamp the observed browser state.
 until:"2027-01-03T05:58:56.023Z",
 previous:{url:"https://www.tromsobadet.no/prices",checkedAt:"2027-01-01T08:46:23.000Z",title:"Admission",scope:"Single ticket",
  prices:["Adults 18+ NOK 213 on weekdays and NOK 250 on weekends","Ages 12–17 NOK 177 on weekdays and NOK 198 on weekends","Ages 4–11 NOK 172 on weekdays and NOK 193 on weekends","Ages 0–3 NOK 88 on weekdays and NOK 99 on weekends"],
  terms:["Weekend rates apply on Norwegian school holidays and public holidays."]}
};
const r=tromsoObservedTariff143;
export const tromsoObservedOffers143=[
 {url:r.url,checkedAt:r.checkedAt,title:"Enkelt- og konseptbilletter – gjeldende 2027-priser",scope:"Drop-in · ukedager / helg og ferie, samt særskilt tidsbegrensede konseptbilletter",
 prices:["Ukedager: voksen fra 18 år 221 kr · ungdom 12–17 år 184 kr · barn 4–11 år 179 kr · student/honnør 184 kr · baby 0–3 år 91 kr",
 "Helg og ferie: voksen fra 18 år 260 kr · ungdom 12–17 år 206 kr · barn 4–11 år 200 kr · student/honnør 206 kr · baby 0–3 år 103 kr",
 "Familie med minst én voksen og to barn: tre personer 15 % rabatt, fire personer 20 % rabatt (kjøpes i resepsjonen)",
 "Separat konseptbillett: Morgenbad 135 kr (man–fre 06.15–08.15) · Babyplask én voksen + én baby 166 kr (hverdager 08–14)",
 "Separat konseptbillett: Seniorbading 135 kr (tirsdag 06.15–13, gyldig honnørbevis) · Siste time 135 kr (man–fre 19.30–21)"],
 terms:["Enkeltbillett gjelder ett besøk uten tidsbegrensning. Operatørens felles student/honnør-felt viser 18–33 år med gyldig bevis; avklar særvilkårene for honnør og student hos badet.",
 "Konseptbillettene gjelder ikke i ferier og helligdager. Dette er publiserte billettvilkår, ikke bekreftede åpningstider eller kapasitet for et valgt besøk.",
 "Nye priser fra 1. januar 2027 ifølge operatørens 27. november 2026-melding. Beløpene er lest direkte fra den nåværende norske prisvisningen, ikke beregnet fra prosentøkningen."]},
 {url:r.cards.url,checkedAt:r.cards.checkedAt,title:"Klippekort og årskort – publiserte priser",scope:"Separat 10-klippskort og personlig årskort",
 prices:["10 klipp: voksen 2 004 kr · barn 4–11 år 1 142 kr · ungdom 12–17 år 1 246 kr · student/honnør 1 723 kr · baby 0–3 år 730 kr",
 "Årskort: voksen 9 190 kr · barn 7 260 kr · student/honnør 7 560 kr",
 "Nytt gjenbrukbart armbånd til klippekort 99 kr i tillegg"],
 terms:["Klippekortet gjelder alle åpne dager også helger og helligdager, i tre år fra kjøp, og kan deles med familie og venner. Klipp fylles på armbånd.",
 "Årskort gjelder ett år og betales samlet; personlig armbånd. Aldersgrenser for årskortets barnekategori er ikke oppgitt i denne tabellen.",
 "Operatøren tar forbehold om prisendringer, skrivefeil og delvis stenging. Ingen garantert tilgang til enhver attraksjon."]}
];
function priorOwned(active){
 const at=Date.parse(active?.checkedAt);
 return Number.isFinite(at)&&at>=Date.parse("2026-12-30T04:55:48.408Z")&&at<Date.parse(r.checkedAt)&&
   same(active,{...r.previous,checkedAt:active.checkedAt});
}
export function applyTromsoObservedTariff143(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.cards.checkedAt)||at>=Date.parse(r.until)||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    !Array.isArray(s.visit?.links))return false;
 const old=s.admission??[];
 if(old.length!==0&&(old.length!==1||!priorOwned(old[0])))return false;
 s.admission=structuredClone(tromsoObservedOffers143);
 for(const [title,url] of [["Tromsøbadet – drop-in og konseptbilletter",r.url],["Tromsøbadet – klippe- og årskort",r.cards.url],["Tromsøbadet – nye priser fra 1. januar 2027",r.announcement.url]])
  if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 return true;
}
