import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";

// The regional tourism listing and operator's current facilities both
// identify two multi-use rooms. The regional listing also names wheelchair
// and family adaptations; the contact pages share the unique venue's
// public phone and website. Keep the operator's current address, not the
// tourism listing's older street label. No pool-transfer aid is inferred.
export const lustrabadetAccessUrl="https://www.fjordnorway.com/no/se-og-gjore/lustrabadet";
export const lustrabadetAccessProof="Det er i tillegg 2 fleirbruksgarderobar tilpassa rullestolbrukarar og familier. Dei har begge polstra heve og senke stellebord med sidegrind, og det finst òg ein dusjstol og ein rullestol.";
const witnesses=[
  {url:lustrabadetAccessUrl,title:"Lustrabadet - Fjord Norway",headings:["Lustrabadet"],
    proofs:[lustrabadetAccessProof,"Kontakt Adresse: Øyagata 7B 6868 Gaupne Telefon: 57 68 56 80","Nettside: www.lustrabadet.no"]},
  {url:"https://www.lustrabadet.no/fasilitetar",title:"Fasilitetar — Lustrabadet",headings:[],
    proofs:["Her på Lustrabadet har me varmebasseng med benkar med luft og vatnmassasje.",
      "Garderobe, dusj og WC Me har herregarderobe, damegarderobe og 2 fleirbruksgarderobar. Alle garderobane har dusjar."]},
  {url:"https://www.lustrabadet.no/kontakt",title:"Kontakt — Lustrabadet",headings:[],
    proofs:["LEVERINGS- OG BESØKSADRESSE Lustrabadet KF Rådhusvegen 7B 6868 Gaupne","Resepsjon: 57 68 56 80 post@lustrabadet.no"]},
];
export function lustrabadetAccessProjection(url,documents){
  if(url!==lustrabadetAccessUrl||!Array.isArray(documents)||documents.length!==witnesses.length)throw Error("Missing Lustrabadet accessibility evidence");
  const values=witnesses.map((w,i)=>{
    const html=documents[i];
    if(typeof html!=="string"||html.length>600_000)throw Error("Unexpected Lustrabadet source");
    const page=nordicPageFingerprint(html,w.url);
    if(page.canonical!==w.url||page.title!==w.title||JSON.stringify(page.headings)!==JSON.stringify(w.headings)||
      !w.proofs.every(p=>page.text.split(p).length===2))throw Error("Changed Lustrabadet exact adapted rooms or identity");
    return [w.url,w.title,w.headings,...w.proofs];
  });
  return Buffer.from(JSON.stringify(values));
}
export async function readLustrabadetAccess(url,fetchImpl=globalThis.fetch){
  if(url!==lustrabadetAccessUrl)throw Error("Unexpected Lustrabadet accessibility URL");
  const documents=await Promise.all(witnesses.map(async w=>{
    const r=await fetchSourceResponse(w.url,{headers:{accept:"text/html"},redirect:"error",signal:AbortSignal.timeout(10000)},fetchImpl);
    if(r.status!==200||r.url!==w.url||r.redirected||r.headers.has("refresh")||!/^text\/html\b/iu.test(r.headers.get("content-type")??"")){
      await r.body?.cancel();throw Error("Unverified Lustrabadet source");
    }
    return readSourceResponse(r,"text");
  }));
  return lustrabadetAccessProjection(url,documents);
}
