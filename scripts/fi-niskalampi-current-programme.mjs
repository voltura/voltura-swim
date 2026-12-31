import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const url="https://www.sahanlahtiresort.fi/aktiviteetit/saunapaeivaet";
const season="https://www.sahanlahtiresort.fi/tapahtumakalenteri-/tapahtumakalenteri/avantosauna-lauantaisin";
const event="https://www.sahanlahtiresort.fi/en/events/events-calendar/sauna-day-31-12";
const newYear="https://www.sahanlahtiresort.fi/en/events/events-calendar/new-year-at-sahanlahti-resort";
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
  const base=saunaHours(spec);
  return {...base,reviewedFrom:"2026-12-31",
    matches(f,s){return base.matches(f,s)&&f.operator==="Sahanlahti Resort"&&s.address==="Lietvedentie 830, 52200 Puumala";},
    async readPages({fetchImpl=fetch,canStartSource,priorPage}){
      const read=async u=>{const cache=await priorPage?.(u);if(typeof cache==="string")return cache;if(!canStartSource())throw Error("Niskalampi check deferred");return fetchNordicSource(u,{fetchImpl});};
      const h=await read(url),regularPage=await read(season),eventPage=await read(event),newYearPage=await read(newYear);
      return [h,{regularPage,eventPage,newYearPage}];
    },
    parse(html,source,id,extra){
      if(saunaDocument(extra?.eventPage??"").digest!==(proofs.event??"7ae671f38847418955e0a8dc519fddf06bbb5a5acd269d541f6c653744e41b1d")||
         saunaDocument(extra?.newYearPage??"").digest!==(proofs.newYear??"2f34e5fb73c48b4f6bc22f4444db99a53dfa27041cce3495ea3c33f2e295dc3c"))
        throw Error("Niskalampi New Year event scope or exact closing time needs review");
      const result=base.parse(html,source,id,extra.regularPage);
      for(const row of result.exceptions){
        if(row.from==="2026-12-31"&&row.label===big)row.source={url:newYear,checkedAt:source.checkedAt};
        else if(row.label===regular)row.source={url:season,checkedAt:source.checkedAt};
      }
      return result;
    },
  };
}
