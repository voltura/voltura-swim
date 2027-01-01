// The existing Swedish water collector already fingerprints these exact
// current operator/teacher pages. Reuse its successful visible-text lines for
// explicit physical dimensions, never make an additional network request.
export const knownGeometryRules=[
 {id:"jarpens-badhus",name:"Järpens badhus",operator:"Röjsmohallen",code:"2321",address:"Röjsmovägen 8",site:"https://www.rojsmohallen.se/badhuset/",source:"https://www.are.se/kultur-och-fritid/idrott-motion-och-friluftsliv/bada-och-simma/jarpens-badhus",
  pools:[{name:"Simbassängen",kind:"lap",initialLength:16.3,geometry:{width:6,depth:[0.8,3]},proof:/Järpens badhus erbjuder en simbassäng på 16,3 x 6 meter, med ett varierande djup från 0,8 till hela 3,0 meter,/u}]},
 {id:"helsingborg-simhallsbadet",name:"Simhallsbadet",operator:"Actic",code:"1283",address:"Södergatan 60",site:"https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/",source:"https://trampoolin.com/simskola-helsingborg-actic/",
  pools:[{name:"Undervisningsbassäng",kind:"teaching",geometry:{length:14,width:5.5,depth:[0.7,0.8]},proof:/Bassängen är 14 x 5,5 m och 0,7-0,8 djup[.]$/u}],
  extra:"Simhallsbadets undervisningsbassäng anges av Trampoolin till 14 × 5,5 meter med 0,7–0,8 meters djup."},
 {id:"kustparksbadet",name:"Kustparksbadet",operator:"Gotlands Idrottscenter",code:"0980",address:"Kustparksvägen 10",site:"https://www.gotlandsidrottscenter.se/tr%C3%A4na/simhallen-21361321",source:"https://www.gotlandsidrottscenter.se/tr%C3%A4na/simhallen-21361321",
  pools:[
   {name:"Motionsbassäng",kind:"lap",initialLength:18,geometry:{width:9,depthMaximum:2},proof:/Fakta Bassängmått: 18x9 m Maxdjup: 2 m Temperatur:/u},
   {name:"Barnbassäng",kind:"leisure",initialLength:7,geometry:{width:2,depth:[0.15,0.15]},proof:/Barnbassäng: 7x2 m \(15 cm djup\)/u}
  ]},
 {id:"stromstads-rehabbassang",name:"Strömstads rehabbassäng",operator:"Strömstads Badanstalt",code:"1486",address:"Västra Hamngatan 10",site:"https://www.stromstad-bad.se/rehabbassang/",source:"https://www.stromstad-bad.se/rehabbassang/",
  pools:[{name:"Rehabbassäng",initialLength:15,geometry:{width:6.2,depth:[1.15,1.15]},proof:/^Bassängen mäter 15 x 6,20 meter och 1,15 m djup \+ en träningsränna på 1,35 m och har en temperatur på/u}],
  extra:"Rehabbassängen har 1,15 meters djup enligt operatören; en särskilt angiven träningsränna har 1,35 meters djup."},
 {id:"grums-bad-och-sport",name:"Grums bad och sport",operator:"Grums kommun",code:"1764",address:"Åsgatan 26",site:"https://www.grums.se/upplevagora/badochsporthall.5831.html",source:"https://www.grums.se/upplevagora/badochsporthall/oppettiderbad.5807.html",
  pools:[
   {name:"Stora simbassängen",kind:"lap",initialLength:25,geometry:{width:8.5},proof:/^Stora simbassängen 25x8,5 m,/u},
   {name:"Lilla bassängen",kind:"teaching",initialLength:10,geometry:{width:5},proof:/^Lilla bassängen 10x5 m,/u}
  ],extra:"Trollbassängen för 0–3 år har tre angivna vattenhöjder: 20, 30 och 40 cm.",extraProof:/^Trollbassängen 0-3 år med tre vattenhöjder: 20, 30 och 40 cm,/u}
];
const fits=(s,r)=>s?.id===r.id&&s.name===r.name&&s.address===r.address&&s.website===r.site&&s.environment==="indoor";
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const matchPool=(p,r)=>p.name===r.name&&p.kind===r.kind&&(r.initialLength===undefined||p.length===r.initialLength);
const geometryCompatible=(p,g)=>Object.entries(g).every(([k,v])=>p[k]===undefined||equal(p[k],v))&&
 !(g.depth!==undefined&&(p.depthMaximum!==undefined||p.depthApproximate!==undefined))&&
 !(g.depthMaximum!==undefined&&(p.depth!==undefined||p.depthApproximate!==undefined));
const once=(lines,proof)=>lines.filter(line=>proof.test(line)).length===1;
export function collectKnownPoolGeometry(f,section,previous,headings,stamp){
 const r=knownGeometryRules.find(x=>x.id===f?.id),now=Date.parse(stamp);
 if(!r||f.name!==r.name||f.operator!==r.operator||f.municipalityCode!==r.code||f.sections.length!==1||!fits(section,r)||!Number.isFinite(now))return section;
 const currentSource=section.sources?.poolMeasurements,priorSource=fits(previous,r)?previous.sources?.poolMeasurements:undefined;
 if(currentSource&&(currentSource.url!==r.source||Date.parse(currentSource.checkedAt)>now)||priorSource&&(priorSource.url!==r.source||Date.parse(priorSource.checkedAt)>now))return section;
 const lines=[...headings.entries()].filter(([key])=>key.startsWith(r.source+"\n")).flatMap(([,value])=>value);
 const remembered=lines.length===0&&priorSource?.url===r.source&&Number.isFinite(Date.parse(priorSource.checkedAt))&&Date.parse(priorSource.checkedAt)<=now;
 let applied=false,changed=false;
 const pools=section.pools.map(p=>{
  const rule=r.pools.find(x=>matchPool(p,x));
  if(!rule||section.pools.filter(x=>matchPool(x,rule)).length!==1||!geometryCompatible(p,rule.geometry))return p;
  const old=remembered&&previous.pools?.find(x=>matchPool(x,rule)&&Object.entries(rule.geometry).every(([k,v])=>equal(x[k],v)));
  if(!once(lines,rule.proof)&&!old)return p;
  applied=true;
  const next={...p};
  for(const [k,v] of Object.entries(rule.geometry))if(next[k]===undefined){next[k]=v;changed=true;}
  return next;
 });
 if(!applied)return section;
 const source=remembered?priorSource:{url:r.source,checkedAt:stamp};
 // If a valid current source already owned these measurements, keep its
 // provenance fresh only after the actual current lines passed.
 const output=changed||currentSource?.url===r.source?{...section,pools,sources:{...section.sources,poolMeasurements:source}}:section;
 if(!r.extra||r.extraProof&&!once(lines,r.extraProof)&&!(remembered&&previous.visit?.notes.includes(r.extra)))return output;
 const visit=output.visit??{notes:[],links:[]},link={url:r.source,title:"Bassängmått och djup"};
 return {...output,visit:{...visit,notes:[...new Set([...visit.notes,r.extra])],links:visit.links.some(l=>l.url===r.source)?visit.links:[...visit.links,link]}};
}
