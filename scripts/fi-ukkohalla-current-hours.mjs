import {createHash} from "node:crypto";
import {load} from "cheerio";
import {saunaHours} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readSourceResponse} from "./source-response.mjs";
const url="https://ukkohalla.fi/saunamaailma/";
const extraUrl="https://ukkohalla.fi/info/aukioloajat-ja-yhteystiedot/";
const pdf="https://ukkohalla.fi/wp-content/uploads/2026/12/Saunamaailma_tiedote_verkko-1.pdf";
const pdfDigest="eacb8c2c22d51727dde5ae377dbfcfe9188f0bcf6d717a5a92005222771879b1";
const spec={
  id:"fi-ukkohallan-saunamaailma-hyrynsalmi",name:"Ukkohallan Saunamaailma & Spa",code:"105",environment:"mixed",url,
  before:"https://ukkohalla.fi/ohjelmapalvelut/",
  proof:"2d281ff1ba6ed9965bbb7788f03e57e3cb26a6fcbfc75bc2530dbd3c8518dce1",
  prior:"f6a4580133e485c2308cbfaeb9e476f2b2857e8675a476cffc5ca63296a08895",
  // Jan 2 native current shared services page confirms exactly the same
  // separate sauna period; main sauna article and renovation PDF unchanged.
  supplement:{url:extraUrl,proof:"00277e169115dc43506784b64aa5eab59f2466d254ac1cdc7adfd74514776ec0"},
  through:"2027-01-06",
  sessions:[{label:"Saunamaailma",times:"14-20 14-20 14-20 14-20 14-20 14-20 14-20",
    notes:["Sisäaltaat suljettu toistaiseksi uudistustöiden vuoksi. Maisemasaunan ulkoporeallas käytössä keskiviikkoisin ja lauantaisin. Saunat avoinna muutostöiden aikana.",
      "Aukiolo 20.12.2026–6.1.2027; seuraavan kauden aukioloa ei ole vielä julkaistu."]}],
  normal:["2026-12-31","2027-01-01","2027-01-06"],
};
function linked(html) {
  const $=load(html);
  const links=$("a[href]").filter((_,e)=>$(e).attr("href")===pdf&&
    !$(e).closest("[hidden],[inert],[aria-hidden=true i]").length&&
    !$(e).parents().add(e).toArray().some(n=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test($(n).attr("style")??"")));
  return links.length>=1;
}
const currentNote="Saunamaailma on avoinna remontin aikana. Sisäaltaat ovat toistaiseksi suljettuina; maisemasaunan ulkoporeallas käytössä ke ja la.";
export function ukkohallaSaunaPool(proofs={main:spec.proof,extra:spec.supplement.proof,pdf:pdfDigest}) {
  const base=saunaHours({...spec,proof:proofs.main,supplement:{url:extraUrl,proof:proofs.extra}});
  return {...base,
    matches(f,s) {
      return base.matches(f,s)&&f.operator==="Ukkohalla Resort"&&f.name===spec.name&&s.address==="Ukkohallantie 20, 89400 Hyrynsalmi";
    },
    async readPages({fetchImpl=fetch,canStartSource,priorPage}) {
      const read=async address=>{
        const cached=await priorPage?.(address);
        if(typeof cached==="string")return cached;
        if(!canStartSource())throw Error("Ukkohalla timetable deferred");
        return fetchNordicSource(address,{fetchImpl});
      };
      const main=await read(url),other=await read(extraUrl);
      if(!linked(main)||!linked(other)||!canStartSource())throw Error("Ukkohalla renovation notice needs review");
      const response=await fetchImpl(pdf,{redirect:"manual",signal:AbortSignal.timeout(16000)});
      if(response.status!==200||!/^application\/pdf(?:;|$)/iu.test(response.headers.get("content-type")??"")||
          response.url&&response.url!==pdf)throw Error("Unexpected Ukkohalla renovation PDF");
      const bytes=await readSourceResponse(response,"bytes");
      const digest=createHash("sha256").update(bytes).digest("hex");
      return [main,{other,digest}];
    },
    parse(html,source,key,extra) {
      if(!linked(html)||!linked(extra?.other??"")||extra?.digest!==proofs.pdf)throw Error("Ukkohalla renovation notice needs review");
      return base.parse(html,source,key,extra.other);
    },
    applyDetails(_f,s,parsed) {
      const note={text:currentNote,url:pdf,ongoing:true};
      if(!s.notices.some(n=>n.url===pdf))s.notices.push(note);
      s.visit={...s.visit,notes:[currentNote,...(s.visit?.notes??[]).filter(n=>n!==currentNote&&!n.startsWith("Saunamaailma-vierailu päivittäin, alkaen 15 €"))],
        links:[...(s.visit?.links??[]).filter(l=>l.url!==pdf),{title:"Saunamaailman uudistustyöt",url:pdf}]};
      if(!s.sources.visit)s.sources.visit={url:pdf,checkedAt:parsed.hours[0].source.checkedAt};
    },
  };
}
