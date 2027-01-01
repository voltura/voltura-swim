import {finnishYearEndPool} from "./finnish-year-end-hours.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const from="2026-12-31";
const wintteri={
  id:"fi-wintterin-uimahalli",name:"Wintterin uimahalli",code:"895",
  website:"https://uusikaupunki.fi/fi/uimahalli?p=liikunta",url:"https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli",
  proof:"b71b2e013c87112dd2ac5a24bb6293f05ced2c8aeadcfaacbb318152d101948b",
  previous:"4b5dd394c22394ea42f568e5c968ca77b5e376cb63eea560ecccc813b6206c00",from,through:"2027-08-09",
  schedule(){
    const changes={"2026-12-31":"","2027-01-01":"","2027-01-05":"6-17:30","2027-01-06":"",
      "2027-03-25":"6-17:30","2027-03-26":"","2027-03-27":null,"2027-03-28":null,"2027-03-29":"12-17:30",
      "2027-04-30":"8-17:30","2027-05-01":"","2027-05-05":"12-17:30","2027-05-06":"","2027-05-16":null,
      "2027-06-21":"10-17:30","2027-06-22":"10-17:30","2027-06-23":"12-17:30",
      "2027-06-24":"","2027-06-25":"","2027-06-26":"","2027-06-27":"",
      "2027-06-28":"10-17:30","2027-06-29":"10-17:30","2027-06-30":"12-17:30","2027-07-01":"10-17:30","2027-07-02":"10-17:30"};
    for(let d=new Date("2027-07-03");d<=new Date("2027-08-09");d.setUTCDate(d.getUTCDate()+1))changes[d.toISOString().slice(0,10)]="";
    return {week:["8-21:30","6-21:30","12-21:30","6-21:30","8-21:30","9-17:30","12-17:30"],changes,waterOffset:-30,
      entry:["8-19:30","8-19:30","9:30-19:30","8-19:30","8-19:30","8:45-16","11:45-16"],entryLabel:"Lipunmyynti",
      entryChanges:Object.fromEntries(Object.entries(changes).map(([k,v])=>[k,v===""?"":null])),
      notes:["Uintiaika allasosastolla on kaksi tuntia. Lipunmyynnin ollessa suljettuna pääset uimaan vain sarjarannekkeella."]};
  }
};
const tammisaari={
  id:"fi-tammisaaren-uimahalli",code:"710",name:"Tammisaaren uimahalli",url:"https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/",
  proof:"2922a7afc7cdeccd690227b2129830c32ec59f833c4b2e4ad7a89f4fe700012b",
  previous:"d3b5f90716b8afc7e187a89e79d03a05119f77e2d09a944911934f65f91190df",from,through:"2027-06-18",
  schedule(){return {week:["6-21","8-21","9-21","6-21","8-21","11-18","11-18"],waterOffset:-15,ticketOffset:-60,entryLabel:"Sisäänpääsy",
    changes:{"2026-12-31":"6-16","2027-01-01":"","2027-01-06":"11-18","2027-03-25":"6-18",
      "2027-03-26":null,"2027-03-27":"11-18","2027-03-28":"11-18","2027-03-29":"11-18","2027-04-30":"6-16","2027-05-01":"",
      "2027-05-06":"11-18","2027-05-16":null,"2027-06-05":"","2027-06-06":"","2027-06-12":"","2027-06-13":"","2027-06-18":"8-16"},
    notes:["Käyntiaika uimahallissa on kaksi tuntia. Pääsiäisen pitkänperjantain 26.3. aukiolo on ristiriitainen kaupungin taulukossa; varmista uimahallilta."]};}
};
const poriExceptions="https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/poikkeavat-aukioloajat/";
// 31 Dec 2026: the shared sports-facility document changed. Re-verified both
// named pool tables (Keskusta 31.12 10–17, 1.1 closed, 6.1 10–17; Meri-Pori
// 31.12 6–14, 1.1/6.1 closed) and both unchanged primary venue pages.
const poriExtraProof="08639def0df6f4b640e0c1abbafe444a3bfa3f5678cb39235f10c7838b62340b";
const poriSpring=[
  {id:"fi-porin-keskustan-uimahalli",name:"Porin keskustan uimahalli",code:"609",
    url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/keskustan-uimahalli/",
    proof:"f4ce0deb8b0dfb479d0227fccf55e5523203665acec6004f507d3780e7ff9280",
    previous:"d313d7a4bb14de94c58bd04e498951f878082d0bd75f54a5d7bc844c531fc422",
    through:"2027-06-03",week:["6-20:30","6-20:30","6-20:30","10-22","6-20:30","6-18","10-17"],yearEnd:"10-17",epiphany:"10-17"},
  {id:"fi-meri-porin-uimahalli",name:"Meri-Porin uimahalli",code:"609",
    url:"https://www.pori.fi/vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-rannat/meri-porin-uimahalli/",
    proof:"c7684275fd3c67a3fe0845ef4b27c8b32a18d4282cacd24d287119a808220e28",
    previous:"5802f31d1d71d6446cbca8b319eb898504f96731b5f62b212adc0d5614de1dc2",
    through:"2027-04-29",week:["","6-20","10-20","6-20","8-20","13-18","11-18"],yearEnd:"6-14",epiphany:""},
].map(row=>({...row,from,extraUrl:poriExceptions,extraProof:poriExtraProof,
  schedule:()=>({week:row.week,waterOffset:-30,ticketOffset:-60,entryLabel:"Lipunmyynti",
    changes:{"2026-12-31":row.yearEnd,"2027-01-01":"","2027-01-06":row.epiphany,
      "2027-03-26":null,"2027-03-27":null,"2027-03-28":null,"2027-03-29":null,
      ...(row.through>"2027-05-01"&&{"2027-04-30":null,"2027-05-01":null,"2027-05-06":null,"2027-05-16":null})},
    notes:["Uintiaika on kaksi tuntia. Lipunmyynti päättyy tuntia ennen sulkemista, vaikka kassa palvelee muissa asioissa sulkemiseen asti."]})
}));
const porvoo={
  id:"fi-porvoon-uimahalli",name:"Porvoon uimahalli",code:"638",
  website:"https://api.lipas.fi/v1/sports-places/505944",
  url:"https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/porvoon-uimahalli/",
  proof:"1a36e07169971602c07348285b66cb60117b6784980150226dbefc23de894f41",
  extraUrl:"https://www.porvoo.fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/porvoon-uimahalli/uimahallin-poikkeavat-aukioloajat/",
  extraProof:"d1d835e671d3a703200a6d75e78f15a4e8a630074cd67d78e5be26e98e75bb1a",
  previous:"29eaae02342c7f0a0ce46e67156dadeaa997f88ec5a92737fd14d307196e1e43",
  // The earlier reviewed holiday imports described the cashier cutoff as
  // entry on 31.12 and 6.1. The source does not establish a prepaid gate.
  previousEdition:"429c54b593242bde7a85d990a0837ca17475e25d082a1ff14315c5417d553e76",
  currentPrevious:"0732c749d7a8f56f6bb00a9677194fd69d7ea46f25ecb06008b5647fe9b8081d",
  from,through:"2027-08-02",
  schedule(){
    const changes={"2026-12-31":"6:15-16","2027-01-01":"","2027-01-04":"","2027-01-06":"10:30-18",
      "2027-03-25":"6:15-21","2027-03-26":"","2027-03-27":"10:30-18","2027-03-28":"10:30-18","2027-03-29":"",
      "2027-04-30":"6:15-21","2027-05-01":"","2027-05-05":"","2027-05-06":"10:30-18","2027-05-16":null,
      "2027-06-05":"","2027-06-06":"","2027-06-12":"","2027-06-13":"","2027-06-19":"","2027-06-20":"",
      "2027-06-24":"6:15-21","2027-06-25":"","2027-06-26":"","2027-06-27":"","2027-08-02":""};
    for(let d=new Date("2027-06-28");d<=new Date("2027-08-01");d.setUTCDate(d.getUTCDate()+1))changes[d.toISOString().slice(0,10)]="";
    return {week:["6:15-21","6:15-21","6:15-21","6:15-21","6:15-21","10:30-18","10:30-18"],waterOffset:-20,changes,
      entry:Array(7).fill(null),entryLabel:"Sisäänpääsy",entryChanges:Object.fromEntries(Object.entries(changes).map(([k,v])=>[k,v===""?"":null])),
      entryNotes:["Uimahallin kassa sulkeutuu tuntia ennen hallin sulkemista (arkisin klo 20, viikonloppuna klo 17). Kassa-aika ei vahvista viimeistä pääsyä etukäteen ladatulla lipulla."],
      notes:["Uimahallivierailu kestää enintään 2 tuntia. Altaista poistutaan 20 minuuttia ennen hallin sulkemista.", "AquaWibit 5.1.2027 klo 10–18; kuntouinnille on varattu radat 4–5 ja vesijuoksulle rata 6."]};
  }
};
// January 1 main venue article changed its product/visitor content while
// ordinary swim hours, the January event, and all cutoff semantics remained
// unchanged. The separate published exception article was independently read
// again at 2027-01-01T21:37:09.398Z and retains its exact reviewed digest.
// Do not use the cashier closing as a universal prepaid entry deadline.
const porvoo123Observed="2027-01-01T21:37:08.999Z";
const porvoo123Digest="7c5caa5d9af93974e8bbdc314ba40b10589c36972b7429e1053a64843d2500af";
const porvoo123Previous="894df0eaeb5e21b0d95431a909dcec2023d2a5a3844edd263544665e26789e9d";
export function municipalSpring2027Route(legacy,now,proofs={}){
  const found=[wintteri,tammisaari,...poriSpring,porvoo].find(x=>x.id===legacy?.id);
  if(!found||dateIn({checkedAt:now})<from)return legacy;
  const spec=found===porvoo&&Date.parse(now)>=Date.parse(porvoo123Observed)?
    {...found,proof:porvoo123Digest,currentPrevious:porvoo123Previous}:found;
  const pool=finnishYearEndPool({...spec,proof:proofs[spec.id]??spec.proof,extraProof:proofs.extra??spec.extraProof});
  return {...pool,destination:legacy.destination,reviewedFrom:from,matches(f,s){return pool.matches(f,s)&&(!legacy.matches||legacy.matches(f,s));}};
}
