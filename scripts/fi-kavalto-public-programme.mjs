import { saunaHours } from "./fi-sauna-hours.mjs";
export const kavalto={
  id:"fi-kavalton-tilan-savusauna-kaarina",name:"Kavalton tilan savusauna ja avanto",code:"202",environment:"mixed",
  operator:"Kavalton Tila Oy",
  address:"Saapumisreitin piste: Kavaltontie 11, 21500 Piikkiö (savusauna noin 700 m eteenpäin)",
  point:[60.4106864,22.5106601],
  facts:"https://www.kavaltontila.com/savusauna/",
  url:"https://www.kavaltontila.com/avoimet-savusauna-avantouinti-illat-talvi-2027/",
  proof:"e6fb5cbb4de067a5c4d5aabd4d07c9f752f4f65c3f0b3a0bc2c0160fcb7e3e14",
  supplement:{url:"https://www.kavaltontila.com/yhteystiedot/",proof:"3a91fd46aca32031cbc2274346052e5a2a6c48fb49b5c7fcd21c62e8bf47693b"},
  through:"2027-03-16",booking:true,bookablePublic:true,
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  sessions:[{label:"Avoin savusauna ja avanto (ennakkolippu)",times:"- 18-21/reserved - - - - -",start:"2027-01-05",waterOpen:true,
    notes:["Julkaistut yleisövuorot tiistaisin 5.1.–16.3.2027. Osta lippu ennakkoon verkossa; osallistujamäärä rajattu. Sekasauna, uima-asu, oma pyyhe ja uimakengät.",
      "Karttamerkki on tilan saapumisreitin lähtöpiste, ei uintipaikka. Jatka tilan pihapiiristä autolla noin 700 m mäkeä/metsätietä Tuurunlinnaan; pysäköinti rakennuksen takana."]}],
};
export function kavaltoProgramme(proofs={}){
  const review={...kavalto,proof:proofs.main??kavalto.proof,supplement:{...kavalto.supplement,proof:proofs.extra??kavalto.supplement.proof}};
  const base=saunaHours(review);
  return {...base,matches(f,s){return base.matches(f,s)&&f.name===kavalto.name&&f.operator===kavalto.operator&&
    s.address===kavalto.address&&s.sources.facts.url===kavalto.facts&&
    s.sources.location?.url==="https://visitkaarina.fi/toimipaikat/kavalton-tila"&&
    s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-kavalto.point[i])<0.000001)&&
    s.visit?.notes?.includes(kavalto.sessions[0].notes[1]);}};
}
