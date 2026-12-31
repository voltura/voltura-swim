import {load} from "cheerio";
import {saunaHours,saunaDocument} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {imageDigest} from "./fi-winter-posters-current.mjs";

const url="https://www.maskunjaakarhut.fi/";
const ordinary=url+"seura/aukioloajat-ja-osoite/";
const news=url+"joulukuun-aukioloajat/";
const full=url+"wp-content/uploads/2026/11/Joulukuun-tiedoteV3.png";
const thumb=url+"wp-content/uploads/2026/11/Joulukuun-tiedoteV3-215x300.png";
const digests=["39d228ac502963862548d78d423f847cffd10c403ee9db6cc0c2f27506d25209",
  "1ae982bef804ccdb48eb9ab1b35a3706b23cb80755c354598f9e903a651f8f9c"];
const ordinaryProof="a978744c8487df4593d79f0de906a133bb29647af0d55e39e132c4f684417cc7";
const review={
  id:"fi-maskun-jaakarhut", code:"481", name:"Maskun Jääkarhujen talviuintipaikka", environment:"outdoor",url,
  proof:"f929d917a1881a20487418297f8ac76bfb4e401fbf179577a8965d0527f77c10",
  prior:"194aadc98fc053dd63c92f53e4e71344c13a43e52a93efebc7a8907ee02738ed",
  through:"2027-04-30",
  supplement:{url:news,proof:"8f2772a642eff3eebf2a240a7f9df3218ff66ee3651bbd676f1296dc5beada8b"},
  sessions:[{label:"Sauna ja avantouinti",times:"- 14.30-20 - 14.30-20 - - 14.30-20",
    notes:["Talviuintikausi lokakuusta huhtikuuhun. Kertakäynti avoin myös yhdistyksen ulkopuolisille.",
      "Joulukuun tiedotteen mukaan 31.12.2026 sauna avoinna normaalisti."]}],
  changes:{"2026-12-31":"14.30-20","2027-01-01":"?","2027-01-06":"?"},
};
const hidden="[hidden],[inert],[aria-hidden=true i]";
function visible($,el) {
  return !$(el).closest(hidden).length && !$(el).parents().add(el).toArray().some(node =>
    /display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(node).attr("style")??""));
}
function verifyLinkage(home,article) {
  const $=load(home),a=load(article);
  const links=$("a[href]").toArray().filter(node=>$(node).attr("href")===news&&
    $(node).text().trim()==="Joulukuun aukioloajat"&&visible($,node));
  const images=a("main article img[src]");
  if (!links.length || images.length!==1 || !visible(a,images[0]) ||
      images.attr("src")!==thumb || images.attr("srcset")!==thumb+" 215w, "+full+" 601w" ||
      a("meta[http-equiv=refresh i],[role=alert]").length)
    throw Error("Masku December timetable poster linkage changed");
}
export function maskuSaunaWithProof(spec=review,expectedDigests=digests,expectedOrdinary=ordinaryProof) {
  const base=saunaHours(spec);
  return {...base,reviewedFrom:"2026-12-31",
    matches(f,s) {
      return base.matches(f,s)&&f.operator==="Maskun Jääkarhut ry"&&f.name===spec.name&&
        s.address==="Maskuntie 248, 21250 Masku"&&s.location?.length===2&&
        s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-[60.551603,22.117974][i])<0.0001);
    },
    async readPages({fetchImpl,canStartSource,priorPage}) {
      const read=async address=>{
        const cached=await priorPage?.(address);
        if(typeof cached==="string")return cached;
        if(!canStartSource())throw Error("Masku timetable check deferred");
        return fetchNordicSource(address,{fetchImpl});
      };
      const home=await read(url),regular=await read(ordinary),article=await read(news);
      verifyLinkage(home,article);
      if(saunaDocument(regular).digest!==expectedOrdinary)throw Error("Masku season timetable changed");
      const hashes=[];
      for(const image of [thumb,full]){
        if(!canStartSource())throw Error("Masku December poster check deferred");
        hashes.push(await imageDigest(image,"png",fetchImpl));
      }
      return [home,{regular,article,hashes}];
    },
    parse(home,source,id,proof) {
      verifyLinkage(home,proof?.article);
      if(saunaDocument(proof?.regular).digest!==expectedOrdinary||
          JSON.stringify(proof?.hashes)!==JSON.stringify(expectedDigests))
        throw Error("Masku December timetable poster changed");
      return base.parse(home,source,id,proof.article);
    },
  };
}
export const maskuSaunaHours=maskuSaunaWithProof();
