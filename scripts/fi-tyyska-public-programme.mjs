import {load} from "cheerio";
import {saunaHours} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {imageDigest} from "./fi-winter-posters-current.mjs";
const url="https://varkaus.fi/fi/sivu/lajiliikunta",club="https://varkaudenlatu.fi/";
const notices=[
  ["2026/11/tiedote-Tyyska-sauna-6_page-0001",["","-232x300","-791x1024","-768x994","-1187x1536","-1080x1398"],[1275,232,791,768,1187,1080]],
  ["2026/04/tiedote-Tyyska-sauna-www_page-0001",["","-212x300","-724x1024","-768x1086","-1086x1536","-1080x1527"],[1241,212,724,768,1086,1080]],
];
const jpg=(stem,suffix="")=>club+"wp-content/uploads/"+stem+suffix+".jpg";
const hashes=["c0eb27df3942b12fda00dd5fec33a5b24d2c9bcb3ef6d9466dee7f813181b9dd","a48df7d444ebe18566d8b228f0d70ec23445f431ddbe320dbd1ea6391133e0eb"];
export const tyyska={
  id:"fi-varkauden-avantouintipaikka",name:"Varkauden avantouintipaikka",code:"915",environment:"outdoor",
  operator:"Varkauden Latu ry",address:"Wredenkatu, 78250 Varkaus",point:[62.3103674718902,27.8892720759902],
  facts:"https://api.lipas.fi/v2/sports-sites/518385",url,
  proof:"e62b7533292d6b7064fcdffc5bd49ab2243fbc10fe1d4f4df9d14c976a4541db",
  supplement:{url:club,proof:"0608f13326935a3850cd1065890cbeee9467c747f3c2c91fe9b2a5710d5f68b2"},
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",through:"2027-01-31",
  sessions:[{label:"Talviuinti (kausimaksu)",times:Array(7).fill("0-24").join(" "),waterOpen:true,
    notes:["Kunta ilmoittaa talviuintipaikan olevan avoinna koko vuorokauden. Varkauden Latu ry hoitaa talviuintipaikan ja luovuttaa pukukopin avaimen; kausimaksu myös yhdistykseen kuulumattomille. Pukukopin aukioloaikaa ei ole erikseen vahvistettu.",
      "16.11.2026 tiedotteen mukaan viereinen erillinen saunatyömaa rajoittaa kulkua. Pysäköinti Navitaksen P-alueella, kulje rantareittiä ja noudata työmaan opasteita. Tarkista ajankohtainen väylä, avanto ja laiturin kunto ennen uintia; uuden pumpun asennusta ei ole vahvistettu. Yhdistyksen pukukoppiin ei kuulu kaupallinen sauna."]}],
  normal:["2026-12-31","2027-01-01","2027-01-06"],
};
function linked(html){
  const $=load(html);
  const items=$("img[src]").toArray().filter(n=>($(n).attr("src")??"").startsWith(club+"wp-content/uploads/2026/"));
  if(items.length!==notices.length||$("meta[http-equiv=refresh i],[role=alert]").length)throw Error("Tyyskä operator notice inventory changed");
  notices.forEach(([stem,suffixes,widths],i)=>{
    const node=items[i],element=$(node),srcset=suffixes.map((suffix,j)=>jpg(stem,suffix)+" "+widths[j]+"w").join(", ");
    if(element.attr("src")!==jpg(stem)||element.attr("srcset")!==srcset||
       element.closest("[hidden],[inert],[aria-hidden=true i]").length||
       element.parents().add(node).toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(n).attr("style")??"")))
      throw Error("Tyyskä operator notice linkage changed");
  });
}
export function tyyskaPool(proofs={},expectedHashes=hashes){
  const base=saunaHours({...tyyska,proof:proofs.main??tyyska.proof,supplement:{...tyyska.supplement,proof:proofs.club??tyyska.supplement.proof}});
  return {...base,reviewedFrom:"2026-12-31",
    matches(f,s){return base.matches(f,s)&&f.operator===tyyska.operator&&s.address===tyyska.address&&s.sources?.facts?.url===tyyska.facts&&
      s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-tyyska.point[i])<0.000001);},
    async readPages({fetchImpl=fetch,canStartSource,priorPage}){
      const read=async u=>{const cache=await priorPage?.(u);if(typeof cache==="string")return cache;if(!canStartSource())throw Error("Tyyskä check deferred");return fetchNordicSource(u,{fetchImpl});};
      const main=await read(url),operator=await read(club);
      linked(operator);
      const actual=[];
      for(const [stem] of notices){if(!canStartSource())throw Error("Tyyskä notice check deferred");actual.push(await imageDigest(jpg(stem),"jpeg",fetchImpl));}
      return [main,{operator,hashes:actual}];
    },
    parse(html,source,id,extra){
      linked(extra?.operator??"");
      if(JSON.stringify(extra?.hashes)!==JSON.stringify(expectedHashes))throw Error("Tyyskä operator notice changed");
      return base.parse(html,source,id,extra.operator);
    },
  };
}
