import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id="medley-balsta-simhall",name="Bålsta simhall",website="https://www.habo.se/uppleva-och-gora/balsta-simhall.html";
const owner="https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html";
const supplier="https://www.berndorf-baederbau.com/referenzen/2585";
const poolName="Bubbelpool (rehabavdelningen)";
const note="På rehabavdelningen finns en separat bubbelpool, utöver varmvattensbassängen. Bassängleverantören redovisar den färdigställda nya bubbelpoolen 2026 som 2,5 × 2,5 m. Vilken temperatur bubbelpoolen håller och tillträde vid valt besök är inte verifierat.";
export const balstaWhirlpoolPages=[
  {url:owner,title:"Våra avdelningar - Håbo",heading:"Våra avdelningar",proof:[
    "I simhallen finns 25-metersbassäng, multibassäng, rehabbassäng, relaxrum, småbarnsbassäng och café med konstvägg.",
    "Varmvattenbassäng med vattentemperatur på 34 grader. Bubbelpool. Relaxrummet"
  ]},
  {url:supplier,title:"Balsta Simhall | Berndorf Bäderbau",heading:"Balsta Simhall",proof:[
    "Balsta Simhall Badhusvägen 1, Balsta, 74632, Schweden",
    "Alle Projekte in Balsta Simhall Projekte (1)",
    "Beckenarten Warmsprudelbecken Wasserfläche 4,9 m² Ausführung Neubau Abmessung 2,5 x 2,5 m Fertigstellungsjahr 2026"
  ]}
];
// Operator current exact complete departments, 2027-01-02T07:59:49.981Z
// SHA a946b3e9cfe21a52a10eedc224b1d0da775ee2ac47e9da537d6b9dd0dc90ba83.
// Completed supplier exact unique installation, 2027-01-02T07:56:58.796Z
// SHA 279ea06c798d14b9c9d359c055a08c71472c0ccdce545dbb505652203069556b.
// Existing four pools and their independent measured values remain untouched.
export function verifyBalstaWhirlpoolPage(html,r){
  const a=nordicPageFingerprint(html,r.url);
  return a.canonical===r.url&&a.title===r.title&&a.headings.filter(x=>x===r.heading).length===1&&r.proof.every(s=>a.text.split(s).length===2);
}
const names=["25-metersbassängen","Multibassängen","Småbarnsbassängen","Rehabbassängen"];
function fits(s){
  const wanted=s?.id===id&&s.name===name&&s.website===website&&s.address==="Badhusvägen 1"&&s.environment==="indoor"&&!s.reservationOnly;
  return wanted&&Array.isArray(s.pools)&&s.pools.length>=4&&s.pools.length<=5&&
    names.every(n=>s.pools.filter(p=>p.name===n&&(!p.quantity||p.quantity===1)).length===1)&&
    (s.pools.length===4||s.pools.filter(p=>p.name===poolName&&p.kind==="leisure"&&p.length===2.5&&p.width===2.5&&!p.quantity).length===1);
}
function owned(s){
  return fits(s)&&s.pools.length===5&&s.visit?.notes.includes(note)&&
    [owner,supplier].every(u=>s.visit.links.some(l=>l.url===u));
}
export async function collectBalstaRehabWhirlpool(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(f.id!==id||f.name!==name||f.operator!=="Håbo kommun"||f.municipalityCode!=="0305"||f.sections.length!==1||!fits(s)||!Number.isFinite(now))return f;
  if(s.pools.length===5)return f;
  const prior=owned(previous)?previous:undefined;
  let live;
  if(!prior){
    for(const r of balstaWhirlpoolPages){
      live=await trySource(r.url,async()=>{
        const html=await fetchOfficial(r.url);
        try{return verifyBalstaWhirlpoolPage(html,r)}catch{return false;}
      });
      if(live!==true)break;
    }
  }
  // Existing measured physical fixtures are retained byte-for-byte; never
  // stamp failed reads or apply an unrelated fifth pool by name similarity.
  if(live!==true&&!prior)return f;
  const pool=prior?.pools.find(p=>p.name===poolName)??{name:poolName,kind:"leisure",length:2.5,width:2.5};
  const v=s.visit??{notes:[],links:[]},links=[...v.links];
  for(const l of [{title:"Bålsta simhalls avdelningar",url:owner},{title:"Berndorf – färdigställd bubbelpool 2026",url:supplier}])if(!links.some(x=>x.url===l.url))links.push(l);
  return {...f,sections:[{...s,pools:[...s.pools,pool],visit:{...v,notes:[...new Set([...v.notes,note])],links}}]};
}
