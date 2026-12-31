import { isDeepStrictEqual as same } from "node:util";
import { createHash } from "node:crypto";
import { saunaDocument,saunaTimetableKey } from "./fi-sauna-hours.mjs";
import { dateIn,hoursEntry } from "./finnish-pool-hours-shared.mjs";
const id="fi-olarin-uimahalli",from="2026-12-31",through="2027-01-31";
const url="https://espoo.oncloudos.com/cgi/DREQUEST.PHP?id=20261715-13&page=meetingitem";
const directory="https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit";
const facts="https://api.lipas.fi/v1/sports-places/505921";
const oldNote="Yleisöuintiin tarvitaan ranneke. Kertamaksut ja setelit eivät käy Olarin uimahallissa.";
const oldSeedNote="Uimahalli on suljettu toistaiseksi. Kaupunki ei ole ilmoittanut avausajankohtaa. Kuntosali on käytössä.";
const closure={from,text:"Olarin uima-allas on poistettu käytöstä toistaiseksi. Espoon valtuusto käsitteli uudelleenavaamista koskevan aloitteen 21.9.2026 § 132; uutta avaamispäivää ei ole ilmoitettu. Kuntosali on erillinen palvelu.",url,ongoing:true};
const priorClosure={text:"Uima-allas on poistettu käytöstä toistaiseksi; kaupunki ei ole ilmoittanut avausajankohtaa (valtuustoaloite avaamisesta käsittelyssä 2026). Samassa tilassa toimiva kuntosali on käytössä — kuntosalin aukiolo ei ole yleisöuintia.",url:directory};
const councilProof="0ccc0539946b9231fa4df48aa10ed9f09601fc749d566c54a5490814700b9e75";
const directoryProof="5570aff501e8663816882716addc51037c39fb34f62b8b3ba3d9564d69a4b450";
const priorTariff="7168c454968d188b9e267e16d5600c59c25fb25dbe4517f4eb3ded1ea3117df4";
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
export function olariClosurePool(proofs={council:councilProof,directory:directoryProof}){
  return {id,url,extraUrl:directory,reviewedFrom:from,through,
    matches(f,s){
      return f.id===id&&f.name==="Olarin uimahalli"&&f.operator==="Espoo"&&f.municipalityCode==="049"&&f.sections.length===1&&f.sections[0]===s&&
        s.id===id&&s.name===f.name&&s.address==="Yläportti 4 A-B, 02210 Espoo"&&s.environment==="indoor"&&s.website===directory&&s.sources?.facts?.url===facts;
    },
    parse(html,source,key,extra){
      if(key!==id||source.url!==url||dateIn(source)<from||dateIn(source)>through||
        saunaDocument(html).digest!==proofs.council||!extra||saunaDocument(extra).digest!==proofs.directory)throw Error("Olari council pool status or current public pool list needs review");
      return {hours:[hoursEntry("Yleisöuinti","swim",Array.from({length:7},()=>[]),from,through,source)],exceptions:[],
        hoursSupplement:{url:directory,checkedAt:source.checkedAt},closure};
    },
    ownsPrevious(s,result,now){
      const h=s.sources?.hours,extra=s.sources?.hoursSupplement,status=s.sources?.status;
      if(s.holidays?.length||s.sources?.specialHours||s.exceptions?.length)return false;
      if((!s.closure||same(s.closure,priorClosure))&&!status&&!extra&&!s.hours.length&&h?.url===directory&&(!h.checkedAt||checked(h,now)))return true;
      return same(s.closure,closure)&&h?.url===url&&checked(h,now)&&status?.url===url&&checked(status,now)&&extra?.url===directory&&checked(extra,now)&&
        s.hours.every(e=>e.source?.url===url&&checked(e.source,now))&&saunaTimetableKey(s)===saunaTimetableKey(result);
    },
    applyDetails(_f,s,parsed){
      const source=parsed.hours[0].source;
      s.closure=closure;
      s.sources.status=source;
      // Preserve separately verified gym facts and LIPAS measurements; only
      // retire the exact obsolete pool access statements and generic tariff.
      s.visit={...s.visit,notes:[closure.text,...(s.visit?.notes??[]).filter(n=>n!==oldNote&&n!==oldSeedNote&&n!==closure.text)],
        links:[...(s.visit?.links??[]).filter(l=>l.url!==url),{title:"Espoon valtuuston päätös 21.9.2026 § 132",url}]};
      s.sources.visit=source;
      if(s.admission)s.admission=s.admission.filter(a=>hash(a)!==priorTariff);
    },
  };
}
