import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const rows=[
 {id:"vivallabadet",name:"Vivallabadet",address:"Krönikegatan 26",site:"https://www.ledateamet.se/17/3/vivallabadet/",heading:"Välkommen till Vivallabadet",operatorName:"Vivallabadet",district:"Vivalla",distance:"5 kilometer",feature:"bollspel och lek",municipal:"https://orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/vivallabadet.html",canonical:"https://www.orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/vivallabadet.html",note:"Vid Vivallabadet finns grönytor för lek och bollspel i anslutning till utomhusbadet enligt Leda Teamet och Örebro kommun. Uppgiften avser sommarbadets omgivning; aktuella öppettider och aktiviteter för nästa säsong är inte bekräftade."},
 {id:"voxbadet",name:"Voxbadet",address:"Varbergagatan 20",site:"https://www.ledateamet.se/17/4/voxbadet/",heading:"Välkomna till VOXbadet",operatorName:"VOXbadet",district:"Varberga",distance:"3,5 kilometer",feature:"bollspel och lekpark",municipal:"https://orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/voxbadet.html",canonical:"https://orebro.se/kultur--fritid/fritid--aktiviteter/badanlaggningar/voxbadet.html",note:"Vid Voxbadet finns grönytor, bollspelsytor och lekpark i anslutning till utomhusbadet enligt Leda Teamet; Örebro kommun bekräftar lek- och bollspelsytor. Uppgiften avser sommarbadets omgivning; aktuella öppettider och aktiviteter för nästa säsong är inte bekräftade."}
];
function row(id){return rows.find(r=>r.id===id);}
function fits(s,r){return s?.id===r.id&&s.name===r.name&&s.website===r.site&&s.address===r.address&&s.environment==="outdoor";}
function identity(f,s,r){return f?.id===r.id&&f.name===r.name&&f.operator==="Leda Teamet AB"&&f.municipalityCode==="1880"&&f.sections.length===1&&fits(s,r);}
const unavailable=/(?:lekpark(?:en)?|grönytorna|bollspelsytorna) (?:är|har) (?:tillfälligt |permanent )?(?:avstäng|stäng|tagits bort)/iu;
export function verifyOrebroFamilyOperator(id,html){
 const r=row(id);if(!r)return false;const a=nordicPageFingerprint(html,r.site);
 return a.canonical===r.site&&a.title===r.operatorName+" - Leda Teamet AB"&&a.headings.includes(r.heading)&&a.text.includes("I bostadsområdet "+r.district+", cirka "+r.distance+" från centrum, finns en utomhusbassäng som Leda Teamet AB driver åt bostadsbolaget ÖBO.")&&a.text.includes("I anslutning till badet finns fina ytor för "+r.feature+".")&&a.text.includes(r.operatorName+" har en stor bassäng och en grönytor")&&!unavailable.test(a.text);
}
export function verifyOrebroFamilyMunicipal(id,html){
 const r=row(id);if(!r)return false;const a=nordicPageFingerprint(html,r.municipal);
 return (a.canonical===r.canonical||a.canonical===r.municipal.replace("https://orebro.se/","https://www.orebro.se/")||a.canonical===r.municipal)&&a.title===r.name+" - orebro.se"&&a.headings.includes(r.name)&&a.text.includes("I bostadsområdet "+r.district+", cirka "+r.distance+" från centrum, finns en utomhusbassäng som Leda Teamet AB driver åt bostadsbolaget ÖBO.")&&a.text.includes("I anslutning till badet finns fina ytor för bollspel och lek.")&&!unavailable.test(a.text);
}
function owned(s,r,now){const a=fits(s,r)?s.sources?.visit:undefined,t=Date.parse(a?.checkedAt);return a?.url===r.site&&s.visit?.notes.includes(r.note)&&Number.isFinite(t)&&t<=now?a:undefined;}
export async function collectOrebroFamilyVisitor(f,previous,stamp,fetchOfficial,trySource){
 const r=row(f.id),s=f.sections?.[0],now=Date.parse(stamp);
 if(!r||!identity(f,s,r)||!Number.isFinite(now))return f;
 const prior=[owned(s,r,now),owned(previous,r,now)].filter(Boolean).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0];
 const recent=prior&&now-Date.parse(prior.checkedAt)<23*3600000;
 let live;
 if(!recent){
  for(const [u,verify] of [[r.site,verifyOrebroFamilyOperator],[r.municipal,verifyOrebroFamilyMunicipal]]){
   live=await trySource(u,async()=>{const html=await fetchOfficial(u);try{return verify(r.id,html)}catch{return false;}});
   if(live!==true)break;
  }
 }
 const value=live===true?{url:r.site,checkedAt:stamp}:live===undefined&&prior&&now-Date.parse(prior.checkedAt)<7*86400000?prior:undefined;
 const links=[{title:"Leda Teamet – "+r.name+" och omgivning",url:r.site},{title:"Örebro kommun – "+r.name+" och lekytor",url:r.municipal}];
 const v=s.visit??{notes:[],links:[]},notes=v.notes.filter(n=>n!==r.note),vlinks=v.links.filter(l=>!links.some(x=>x.url===l.url&&x.title===l.title));
 if(value){notes.push(r.note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
 const sources={...s.sources};
 if(value&&(!sources.visit||sources.visit.url===r.site))sources.visit=value;
 else if(!value&&sources.visit?.url===r.site)delete sources.visit;
 if(!value&&!v.notes.includes(r.note))return f;
 return {...f,sections:[{...s,visit:{...v,notes,links:vlinks},sources}]};
}
