import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const url="https://www.sahanlahtiresort.fi/aktiviteetit/saunapaeivaet";
const season="https://www.sahanlahtiresort.fi/tapahtumakalenteri-/tapahtumakalenteri/avantosauna-lauantaisin";
const event="https://www.sahanlahtiresort.fi/en/events/events-calendar/sauna-day-31-12";
const newYear="https://www.sahanlahtiresort.fi/en/events/events-calendar/new-year-at-sahanlahti-resort";
const municipal="https://puumala.fi/tapahtumat/niskalammen-avantosauna-lauantaisin/";
const regional="https://www.visitmikkeli.fi/palvelut/koko-kansan-saunapaivat-sahanlahdessa-talvella-2026-2027";
const municipalEvent="https://puumala.fi/tapahtumat/koko-kansan-saunapaiva-2-1/";
// Owner's exact dated February–March event header and unchanged public
// sauna days are independently corroborated by the current municipal
// programme, which explicitly corrects the stale old-season prose in
// the owner's regular event body. December 31 historical event remains
// sourced to the original verified receipt, not the new read.
const january2={checkedAt:"2027-01-02T06:38:14.746Z",
  main:"1b941f873615176750010e57af9e482df852fd5c408b87d87627fa8cf16b840a",
  season:"8c31add404fcee089e9c216ea897c3b161f6a37621951d3afb52e715a27a8136",
  municipal:"3d10ef7d4900c739a796791f7e2601e9447a0416f4c589d131669d2acbcc6941",
  regional:"f5a5305c24d7a84c6370e7c5b189a2ede729cbc642372091d3ff5a160c84d155",
  municipalEvent:"06ad43b1253711f0dcc27bfa57f10f875e637be70f6ebb254d9fa02550fdc7b7",
  event:"1253bb19176302be1343a8764834eaf066560464d62b56696214ba35bd3e62f2",
  newYear:"e30d2e6e87ec3fa016c4d11a31b875876900e66272f246ff03b92eda2314f0df",
  historicalAt:"2026-12-31T23:45:35.702Z"};
const dates=["2026-12-31","2027-01-02","2027-01-30","2027-02-27","2027-03-27"];
const regular="Niskalammen lauantaiavantosauna",big="Koko Kansan Saunapäivä (myös Niskalampi)";
const review={
  id:"fi-niskalammen-rantasauna-puumala",name:"Niskalammen rantasauna",code:"623",environment:"indoor",url,
  proof:"b4b7c22d0b45dd21a264ea0e18ca7ecebe741792194c207b3665fe2967552f88",
  supplement:{url:season,proof:"4a759d3efb705de03e9c508fd9ea1726ed7916ded1f596963f8c57d9935e6053"},
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",through:"2027-03-27",
  bookablePublic:true,
  sessions:[
    {label:regular,times:"- - - - - 15-16.30/womenReserved+16.30-18/menReserved -",start:"2027-02-06",end:"2027-03-20",waterOpen:true,useSupplement:true,
      notes:["Niskalammen puusauna ja avantouinti lauantaisin 6.2.–20.3.2027, naiset klo 15–16.30, miehet klo 16.30–18. Varaukset vain ennakkoon verkkokaupasta. Majoittumattomille kertalippu 8 €. 27.2. tavallinen vuoro poikkeuksellisesti pois; Koko Kansan Saunapäivä erikseen."]},
    {label:big,times:"? ? ? ? ? ? ?",waterOpen:true,
      notes:["Koko Kansan Saunapäivät 31.12.2026 ja 2.1., 30.1., 27.2., 27.3.2027. Niskalammen sauna mukana usean saunan rannekkeella. Sekasauna, uima-asu, rannekkeen varaamista ennakkoon suositellaan rajallisen kapasiteetin vuoksi. 31.12. tapahtuma klo 14–19; myöhempien tapahtumien päättymisaikoja ei ole vahvistettu."]},
  ],
  normal:dates,
  sessionChanges:{
    "2026-12-31":{[big]:"14-19"},
    "2027-01-02":{[big]:"?"},"2027-01-30":{[big]:"?"},
    "2027-02-27":{[regular]:"-",[big]:"?"},"2027-03-27":{[big]:"?"},
  },
};
export function niskalampiCurrentPool(proofs={}){
  const spec={...review,proof:proofs.main??review.proof,supplement:{...review.supplement,proof:proofs.season??review.supplement.proof}};
  const base=saunaHours(spec),current=proofs.current??january2;
  // Operator-submitted Visit Mikkeli listing names exactly the same
  // dates, 14–19 event envelope and both timed advance-booked starts.
  // Local municipal Jan2 event corroborates dates/starts/venue. Do not
  // transfer any independently differing package price from these pages.
  const currentChanges={...spec.sessionChanges};
  for(const date of dates.slice(1))currentChanges[date]={...spec.sessionChanges[date],[big]:"14-19"};
  const currentBase=saunaHours({...spec,proof:current.main,supplement:{...spec.supplement,proof:current.season},
    currentPrior:["0a4995c9a33e7d369978e7176412411e746e82565220a69e56922d4482ea9283"],
    sessions:[spec.sessions[0],{...spec.sessions[1],notes:["Koko Kansan Saunapäivät 31.12.2026 ja 2.1., 30.1., 27.2., 27.3.2027 klo 14–19. Niskalammen sauna mukana usean saunan rannekkeella. Varaus alkaen klo 14 tai 16.30; yhteissaunat, uima-asu, rannekkeen varaamista ennakkoon suositellaan rajallisen kapasiteetin vuoksi. Tapahtuma-aika, ei vapaa sisäänpääsy."]}],
    sessionChanges:currentChanges});
  return {...base,reviewedFrom:"2026-12-31",
    matches(f,s){return base.matches(f,s)&&f.operator==="Sahanlahti Resort"&&s.address==="Lietvedentie 830, 52200 Puumala";},
    async readPages({fetchImpl=fetch,canStartSource,priorPage,source}){
      const read=async u=>{const cache=await priorPage?.(u);if(typeof cache==="string")return cache;if(!canStartSource())throw Error("Niskalampi check deferred");return fetchNordicSource(u,{fetchImpl});};
      const h=await read(url),regularPage=await read(season),eventPage=await read(event),newYearPage=await read(newYear);
      const currentPages=Date.parse(source?.checkedAt)>=Date.parse(current.checkedAt);
      const municipalPage=currentPages?await read(municipal):undefined,regionalPage=currentPages?await read(regional):undefined,
        municipalEventPage=currentPages?await read(municipalEvent):undefined;
      return [h,{regularPage,eventPage,newYearPage,municipalPage,regionalPage,municipalEventPage}];
    },
    parse(html,source,id,extra){
      const currentEdition=Date.parse(source.checkedAt)>=Date.parse(current.checkedAt)&&
        saunaDocument(html).digest===current.main&&saunaDocument(extra?.regularPage??"").digest===current.season&&
        saunaDocument(extra?.municipalPage??"").digest===current.municipal&&
        saunaDocument(extra?.regionalPage??"").digest===current.regional&&saunaDocument(extra?.municipalEventPage??"").digest===current.municipalEvent;
      if(saunaDocument(extra?.eventPage??"").digest!==(currentEdition?current.event:proofs.event??"7ae671f38847418955e0a8dc519fddf06bbb5a5acd269d541f6c653744e41b1d")||
         saunaDocument(extra?.newYearPage??"").digest!==(currentEdition?current.newYear:proofs.newYear??"2f34e5fb73c48b4f6bc22f4444db99a53dfa27041cce3495ea3c33f2e295dc3c"))
        throw Error("Niskalampi New Year event scope or exact closing time needs review");
      const result=(currentEdition?currentBase:base).parse(html,source,id,extra.regularPage);
      for(const row of result.exceptions){
        if(row.from==="2026-12-31"&&row.label===big)row.source={url:newYear,checkedAt:currentEdition?current.historicalAt:source.checkedAt};
        else if(row.label===regular)row.source={url:season,checkedAt:source.checkedAt};
        else if(currentEdition&&row.label===big)row.source={url:regional,checkedAt:source.checkedAt};
      }
      return result;
    },
    ownsPrevious(section,replacement,now){
      return base.ownsPrevious(section,replacement,now)||currentBase.ownsPrevious(section,replacement,now);
    },
  };
}
