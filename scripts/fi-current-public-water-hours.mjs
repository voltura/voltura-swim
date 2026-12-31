import {saunaHours,saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const allas={
  id:"fi-allas-pool",name:"Allas Pool",code:"091",environment:"outdoor",
  website:"https://allaspool.fi/",url:"https://www.allaspool.fi/info/",before:"https://www.allaspool.fi/",
  proof:"206a535d5d457674f9a3b9fa9d6cf017bb8d208e7018728a9443ca86b3672941",
  prior:"94b057beb70205db2df5cf4fa86e7efa557aff4055f0f1c4ab6fe450b1f7cabe",
  through:"2027-01-31",
  sessions:[{label:"Yleisöuinti ja sauna",times:"6.30-20.40 6.30-20.40 6.30-20.40 6.30-20.40 6.30-20.40 8-20.40 8-20.40",waterOpen:true,
    notes:["Uinti- ja sauna-aika päättyy 20 minuuttia ennen sulkemista, lipunmyynti tuntia ennen. Ennakkolipulla varmistat valitun ajan; suosituimmat ajat voivat täyttyä."]}],
  entryLabel:"Lipunmyynti",entry:"6.30-20 6.30-20 6.30-20 6.30-20 6.30-20 8-20 8-20",
  changes:{"2026-12-31":"6.30-20.40 6.30-20","2027-01-01":"8-20.40 8-20","2027-01-06":"8-20.40 8-20"},
};
const koivuDates={
  "2026-12-31":"12-24","2027-01-01":"12-22","2027-01-02":"10-22","2027-01-03":"10-20",
  "2027-01-04":"15-22","2027-01-05":"15-22","2027-01-06":"15-22","2027-01-07":"15-22","2027-01-08":"15-22",
  "2027-01-09":"10-22","2027-01-10":"10-20","2027-01-11":"15-22","2027-01-12":"15-22","2027-01-13":"15-22",
};
const sauna="Yleinen saunavuoro ja avanto",water="Pelkkä avantouinti";
const koivu={
  id:"fi-koivurannan-saunalautta-oulu",name:"Koivurannan saunalautta",code:"564",environment:"indoor",
  url:"https://koivurannansaunalautta.fi/",proof:"283698c4b75342eebba420c68500b77da12a4372640223e9d544caace8c41bf0",
  supplement:{url:"https://koivurannansaunalautta.fi/palvelut/yleinen-sauna/",proof:"bbd05a7ebab8c886d95a9a3b38b627b910b21c965faee257bf2d133635c742a4"},
  prior:"35be51b2bfd67a248ea9757e84d8f2fa37a1a292dbadddf671ac02048784183c",through:"2027-01-13",
  booking:true,bookablePublic:true,
  sessions:[
    {label:sauna,times:"? ? ? ? ? ? ?",waterOpen:true,
      notes:["31.12. walk-in-sauna klo 12–24. Muina julkaistuina päivinä varaa 1,5 h yleisövuoro verkossa, enintään 20 saunojaa samanaikaisesti; kausikorttilaiset ilman varausta. Muut päivät päivitetään lähempänä."]},
    {label:water,times:"? ? ? ? ? ? ?",waterOpen:true,useSupplement:true,
      notes:["Pelkkä avanto ilman ajanvarausta lautan ollessa auki, 3 €/kerta. Ei lippua saunaan. Ilmoitetut yleisövuorojen päivät; muiden yksityisvuorojen aukioloa ei ole vahvistettu."]},
  ],
  normal:Object.keys(koivuDates),
  sessionChanges:Object.fromEntries(Object.entries(koivuDates).map(([date,time])=>[date,{[sauna]:time+(date==="2026-12-31"?"":"/reserved"),[water]:time}])),
};
export function allasCurrentRoute(original,now,proofs={}){
  if(original?.id!==allas.id||dateIn({checkedAt:now})<from)return original;
  const base=saunaHours({...allas,proof:proofs.main??allas.proof});
  return {...base,reviewedFrom:from,matches(f,s){return base.matches(f,s)&&f.operator==="Helsinki Allas Oy"&&s.address==="Katajanokanlaituri 2 A, 00160 Helsinki";}};
}
export function koivurantaCurrentPool(proofs={}){
  const base=saunaHours({...koivu,proof:proofs.main??koivu.proof,supplement:{...koivu.supplement,proof:proofs.extra??koivu.supplement.proof}});
  return {...base,reviewedFrom:from,
    matches(f,s){return f.operator==="KS-Lautta Oy"&&s.address==="Kasarmintie 31, 90230 Oulu"&&
      !s.sources.booking&&!s.sources.status&&base.matches(f,{...s,reservationOnly:true})&&
      Boolean(s.reservationOnly)===(saunaTimetableKey(s)===koivu.prior);},
    applyDetails(_facility,s){s.reservationOnly=false;},
  };
}
