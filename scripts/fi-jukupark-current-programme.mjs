import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
const url="https://jukupark.fi/",park=url+"turku/";
const review={
  id:"fi-turun-jukupark",name:"Turun JukuPark",code:"853",environment:"outdoor",url,
  proof:"39e481bb7fd4f6013df955e9c4746fdd05377bb447d051d7430bcea394f3dd58",
  supplement:{url:park,proof:"ba975558347f49346f0c62fb81812bca7ae2091a4b9113fb32f459856357d39a"},
  prior:"0309455401d3e7787da62d078d773e82dae3397f5aa7ff9a0c87fc5cec203105",
  additionalPrior:["e583bcef2674657c913b0fcb175d99db969c22c6a99e2e4823a43cd6726373ae"],through:"2027-08-10",
  sessions:[
    {label:"Vesipuisto – kesäkauden ulkopuolella",times:"- - - - - - -",end:"2027-06-09",
      notes:["Julkaistu Turun JukuParkin vesipuistokausi alkaa 10.6.2027. Kalajoen vesipuisto ja seikkailugolf ovat eri kohteita."]},
    {label:"Vesipuisto 10.–24.6.",times:"11-17 11-17 11-17 11-17 11-19 11-19 11-19",start:"2027-06-10",end:"2027-06-24",useSupplement:true,
      notes:["Turun vesipuiston julkaistu aukioloaika. Aukiolot voivat vaihdella sään mukaan. Yksittäisten liukumäkien ja viimeisen sisäänpääsyn aikoja ei ole vahvistettu."]},
    {label:"Vesipuisto – juhannussulku",times:"- - - - - - -",start:"2027-06-25",end:"2027-06-26",useSupplement:true,
      notes:["Turun vesipuisto suljettu 25.–26.6.2027."]},
    {label:"Vesipuisto 27.6.–10.8.",times:"11-19 11-19 11-19 11-19 11-19 11-19 11-19",start:"2027-06-27",useSupplement:true,
      notes:["Turun vesipuiston julkaistu aukioloaika. Aukiolot voivat vaihdella sään mukaan. Yksittäisten liukumäkien ja viimeisen sisäänpääsyn aikoja ei ole vahvistettu."]},
  ],
};
export function jukuparkCurrentPool(proofs={}){
  const edition=proof=>saunaHours({...review,proof:proofs.main??review.proof,supplement:{...review.supplement,proof}});
  const base=edition(proofs.park??review.supplement.proof);
  const alternates=["a0572eb778b0b714670cf92bbb886da231b4ef4ee0f6ba6db998a8bac4c0fb14",
    "2280b8ccdc3b3647407b93c4f4560541abc645f0666b07b40ce70e9d1e4b2012",
    // Two evening reads confirm the exact unchanged Turku 2027 season,
    // including the June 25–26 closure and weather-dependent hours.
    "d5b3dd7e529e1c34168e4276ed807b77f7ec854ecc5976718adddb4a9c17a6ee"];
  return {...base,reviewedFrom:"2026-12-31",
    parse(html,source,id,extra){
      // This park page alternates between reviewed visible editions.
      // Both still publish exactly the same Turku-specific 2027 season.
      const digest=extra&&saunaDocument(extra).digest;
      if(proofs.park===undefined&&alternates.includes(digest))
        return edition(digest).parse(html,source,id,extra);
      return base.parse(html,source,id,extra);
    },
    matches(f,s){return base.matches(f,s)&&f.operator===""&&s.address==="Kurrapolku 1, 20320"&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/509908";}};
}
