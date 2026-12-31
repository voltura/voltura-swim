import {load} from "cheerio";
import {saunaHours,saunaTimetableKey,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {imageDigest} from "./fi-winter-posters-current.mjs";

const origin="https://nousiainen.fi";
const url=origin+"/tiedote/kylmauintikauden-aloitus-falkinkoskella-ma-21-9/";
const directory=origin+"/vapaa-aika-ja-hyvinvointi/liikunta/tilat-ja-alueet/";
const stems=["IMG-20260904-WA0004","vuokraafalkki_1080x1080"];
const basePath="/wp-content/uploads/2026/09/";
const img=(stem,suffix)=>basePath+stem+suffix+".jpg";
const images=stems.flatMap(stem=>["-300x300",""].map(suffix=>origin+img(stem,suffix)));
const hashes=["63c6ef363d8994d02cff432735b628d30ea8f61b60c3e49b869651413a5dacd7",
  "f59ee4dd3e4f94b30597ba7bc440d0c8896609b2cdf4cc2518f92db0aa2ed522",
  "77e0c522f667c38bb16c2019a8a085842ad743f02191d00d7e7409130c49fa53",
  "7e0d50f49bd902e9f2cd0ff24bb9e42e96834b4e3f1740d098bcfbf3cb8a6eb3"];
const formerAddress="Valpperintie 550, 21270 Nousiainen",address="Valpperintie 561, Nousiainen";
const formerNote="Nousiaisten kunnan Falkinkosken kylmäuintipaikka: sauna, kirkasvetinen lampi, laiturit, hyppytorni ja grilli. Kylmäuintikausi käynnissä (4.12.2026); sauna vuokrattavissa. Yleisiä saunavuoroja/kellonaikoja ei ole julkaistu tekstinä.";
const newNote="Nousiaisten kunnan Falkinkosken kylmäuintipaikka: sauna, kirkasvetinen lampi, laiturit, hyppytorni ja grilli. Yleiset saunavuorot ma ja ke klo 17.30–20 ja la klo 15–19. Kertakäynti ilman yksityisvarausta; yksityissauna varattavissa erikseen.";
const review={
  id:"fi-falkinkosken-sauna-nousiainen",name:"Falkinkosken sauna",code:"538",environment:"mixed",url,
  proof:"843ab29669957fce4f4e85194c953c56e9ccacb6749305643af20f13a507dc5f",
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  through:"2027-01-31",
  supplement:{url:directory,proof:"66ad34c7a0093efcff6a3474b71681aedb4ef55623253d54a71a0dae9dc57bd6"},
  sessions:[{label:"Kylmäuinti ja yleinen sauna",times:"17.30-20 - 17.30-20 - - 15-19 -",waterOpen:true,
    notes:["Kylmäuintikausi alkoi 21.9.2026; kunnan mukaan yleiset saunavuorot ma ja ke klo 17.30–20 ja la klo 15–19. Yksityisvuorot erikseen. Asiointiosoite Valpperintie 561."]}],
};
function verifyLinks(html){
  const $=load(html),nodes=$("main img[src]").toArray();
  const actual=nodes.filter(n=>($(n).attr("src")??"").startsWith(basePath));
  if(actual.length!==stems.length||$("meta[http-equiv=refresh i],[role=alert]").length)throw Error("Falkinkoski poster inventory changed");
  stems.forEach((stem,i)=>{
    const node=actual[i],element=$(node),sources=["-300x300","-681x681","-150x150","-768x768",""].map((size,j)=>img(stem,size)+" "+[300,681,150,768,1080][j]+"w").join(", ");
    if(element.attr("src")!==img(stem,"-300x300")||element.attr("srcset")!==sources||
       element.closest("[hidden],[inert],[aria-hidden=true i]").length||
       element.parents().add(node).toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(n).attr("style")??"")))
      throw Error("Falkinkoski visible poster linkage changed");
  });
}
export function falkinkoskiCurrentPool(proofs={},expectedHashes=hashes){
  const spec={...review,proof:proofs.main??review.proof,supplement:{...review.supplement,proof:proofs.regular??review.supplement.proof}};
  const base=saunaHours(spec);
  return {...base,reviewedFrom:"2026-12-31",
    matches(f,s){
      if(f.operator!=="Nousiaisten kunta"||![formerAddress,address].includes(s.address))return false;
      const isOld=s.reservationOnly===true&&s.address===formerAddress&&s.sources.hours?.url===url&&saunaTimetableKey(s)===spec.prior;
      return base.matches(f,isOld?{...s,reservationOnly:false}:s);
    },
    async readPages({fetchImpl=fetch,canStartSource,priorPage}){
      const read=async u=>{const cached=await priorPage?.(u);if(typeof cached==="string")return cached;if(!canStartSource())throw Error("Falkinkoski check deferred");return fetchNordicSource(u,{fetchImpl});};
      const article=await read(url),regular=await read(directory);
      verifyLinks(article);
      const actual=[];
      for(const image of images){if(!canStartSource())throw Error("Falkinkoski poster deferred");actual.push(await imageDigest(image,"jpeg",fetchImpl));}
      return [article,{regular,hashes:actual}];
    },
    parse(html,source,id,extra){
      verifyLinks(html);
      if(saunaDocument(extra?.regular??"").digest!==spec.supplement.proof||JSON.stringify(extra?.hashes)!==JSON.stringify(expectedHashes))
        throw Error("Falkinkoski operating poster or directory needs review");
      return base.parse(html,source,id,extra.regular);
    },
    applyDetails(_facility,section){
      section.reservationOnly=false;
      if(section.address===formerAddress)section.address=address;
      if(section.visit?.notes?.includes(formerNote))section.visit.notes=section.visit.notes.map(n=>n===formerNote?newNote:n);
      for(const booking of section.booking??[])if(booking.url===url&&booking.title==="Varaa saunavuoro")booking.title="Varaa yksityinen saunavuoro";
    },
  };
}
