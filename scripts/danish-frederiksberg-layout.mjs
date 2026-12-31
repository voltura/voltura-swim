import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";

const base="https://frederiksbergbadene.frederiksberg.dk/";
const frederiksberg=base+"frederiksberg-svoemmehal";
const flintholm=base+"flintholm-svoemmehal";
const fDetails=frederiksberg+"/faciliteter/";
const fLayout=frederiksberg+"/faciliteter";
const definitions=[
  {
    sectionId:"dk-frederiksberg-svoemmehal",website:frederiksberg,url:fLayout,title:"Faciliteter",checkedAt:"2026-12-31T13:30:59.806Z",
    destination:["Frederiksberg Svømmehal","Frederiksberg Badene","147","Frederiksberg Svømmehal","Helgesvej 29, 2000 Frederiksberg","indoor",false],
    parentDigest:"72bd61018a943068f74880005e44c743eedc3e4b7084c0dce08ba16d349d9b0b",
    priorSource:{url:base+"aabningstider",checkedAt:"2026-12-07T18:34:10.479Z"},
    priorGeometry:[{name:"Motionsbassin",kind:"lap",length:25}],
    visitorPrior:{url:base+"om-os/bade-og-ordensregler",checkedAt:"2026-12-30T06:03:39.274Z"},
    visitorNotes:["En betalende voksen på mindst 18 år skal hele tiden holde opsyn med børn under 8 år."],
    conditions:[
      {detail:3,proof:"Børn under 18 år har kun adgang i selskab med en myndig.",title:"Familiehallens adgang",note:"I Familiehallen skal børn under 18 år være sammen med en myndig. På almindelige skoledage åbner Familiehallen normalt først kl. 15; der kræves ikke booking."},
      {detail:4,proof:"Billetterne giver adgang i 25 minutter i varmtvandsbassinet.",title:"Babybassinet og tillægsbillet",note:"Babybassinet kræver billet til én voksen med barn under 3 år eller en tillægsbillet til én person, for 25 minutter. Reservation koster 10 kr. ud over billetprisen."},
    ],
    details:[
      [fDetails+"25-meter-bassin","25 meter-bassin","122fdeb70d10945be74407987dfc59c8e096b3eaa400868f394db432f08fdc79"],
      [fDetails+"undervisningsbassin","Undervisningsbassinet","ad342059fe28f51444fd18f7dd0cb4f3c3d9a6614d902e6ff32d717e08320e81"],
      [fDetails+"soppebassin","Soppebassin","a6ce871535375a7a07ea53a9e0bc3e5df2683ef0987be3057908a27417a49428"],
      [fDetails+"familiehallen","Familiehallen","eb6428e1c53c863bcb000ad3a5c04d2aa5a53909cd9841482e997b8ba6b0990c"],
      [fDetails+"babybassin","Babybassinet","5a736f9a87cd05dae1c7233dec08019ecd32461ec06b3efd82b1647aa80a73a0"]
    ],
    pools:[
      {name:"Motionsbassin",kind:"lap",measuredLength:25,depth:[1.1,4.6],temperature:[28,28],detail:0,
        proof:"Bassinet er 1,1 meter dybt i den lave ende og 4,6 meter i den dybe. Vandtemperaturen er 28 grader."},
      {name:"Undervisningsbassin",kind:"teaching",depth:[0.95,1.1],temperature:[28,28],detail:1,
        proof:"Dybden er 95-110 cm og temperaturen 28 grader."},
      {name:"Soppebassin",kind:"leisure",depth:[0.51,0.51],detail:2,
        proof:"Soppebassinnet er et varmtvandsbassin i 25 meter-hallen, der er 51 cm dybt"},
      {name:"Familiebassin",kind:"leisure",depth:[0.8,1.35],temperatureApproximate:32,detail:3,
        proof:"Slip badeglæden løs i Familiebassinet, der har en børnevenlig temperatur på cirka 32 grader. Bassinet er 80-135 cm dybt."},
      {name:"Babybassin",kind:"leisure",depth:[1.12,1.12],restricted:true,detail:4,
        proof:"Babybassinet er et varmtvandsbassin med en børnevenlig temperatur og en dybde på 112 cm."}
    ]
  },
  {
    sectionId:"dk-flintholm-svoemmehal",website:flintholm,url:flintholm,title:"Flintholm Svømmehal",checkedAt:"2026-12-31T13:35:54.047Z",
    destination:["Flintholm Svømmehal","Frederiksberg Badene","147","Flintholm Svømmehal","Bernhard Bangs Alle 41, 2000 Frederiksberg","indoor",false],
    priorSource:{url:"https://oplev.frederiksberg.dk/oplev-byen/byliv/sevaerdigheder",checkedAt:"2026-12-07T23:51:53.445Z"},
    priorGeometry:[{name:"25 m bassin",kind:"lap",length:25},{name:"Familiebassin"},{name:"Soppebassin"}],
    visitorPrior:{url:base+"om-os/ofte-stillede-spoergsmaal",checkedAt:"2026-12-30T04:33:18.957Z"},
    visitorNotes:["Du skal være fyldt 9 år for at gå i svømmehallen alene."],
    conditions:[
      {detail:1,proof:"adgangen til Familieområdet i weekender, på helligdage samt i skoleferier begrænset til 1 time",title:"Familieområdet og reservation",note:"Familieområdet er inkluderet i normal svømmebillet, når der er plads. I weekender, skoleferier og på helligdage gælder en time fra halv til halv; anbefalet reservation koster 10 kr. pr. person. Mød senest 15 minutter før reserveret tid."},
      {detail:2,proof:"Billet til varmtvandsbassinet giver adgang i 25 minutter.",title:"Varmtvandsbassin og særskilt billet",note:"Varmtvandsbassinet er 1,35 m dybt og cirka 33 °C. Særskilt billet til 25 minutter; ofte optaget af undervisning eller kurbad. Det er samme bassin som bruges i Kurbadet, ikke et ekstra offentligt bassin."},
    ],
    details:[
      [flintholm+"/25-meter-bassin","25 meter-bassin","04814634f68fb9d2ea7554e23c4fc4d397b178c7c3d5c8aaca187e432d4ce941"],
      [flintholm+"/familieomraadet","Familieområdet","62f8a9e029f7ccbc756ba69cda22a87d1f06da0e741147745b83d2ce6052cc64"],
      [flintholm+"/varmtvandsbassin","Varmtvandsbassin","e4dcf0d92ef511f5ebeb214976f7eb750e1b1439a5672d336f3ab7694a6262dc"]
    ],
    pools:[
      {name:"25 m bassin",kind:"lap",measuredLength:25,depth:[1.35,2],temperature:[27,27],detail:0,
        proof:"Bassinet er 1,35 meter i den lave ende og 2,0 meter i den dybe ende."},
      {name:"Familiebassin",kind:"leisure",depth:[0.9,0.9],temperature:[29,29],detail:1,
        proof:"Familiebassinet er 90 cm dybt, og vandtemperaturen er 29 grader."},
      {name:"Soppebassin",kind:"leisure",depth:[0.2,0.5],temperature:[33,33],detail:1,
        proof:"Det babyvenlige soppebassin byder på 33 grader varmt vand, en ganske lille vandrutsjebane, en vandsprøjtende slange samt et springvand. Dybden er 20 cm i den ene ende af bassinet og 50 cm i den anden."}
    ]
  }
];
const bytesFor=d=>Buffer.from(JSON.stringify([d.url,d.title,d.parentDigest??null,...d.details]));
export const frederiksbergCompositeReviews=definitions.map(d=>({...d,compositeFrederiksberg:true,digest:createHash("sha256").update(bytesFor(d)).digest("hex")}));
const normalize=t=>t.replace(/\s+/gu," ").trim();
function visible($,el){
  return !el.closest("[hidden],[inert],[aria-hidden=true i],template,noscript,s,del,strike").length&&
    [el,...el.parents().toArray().map(n=>$(n))].every(e=>!/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test(e.attr("style")??""));
}
export function verifyFrederiksbergLayoutParent(url,html){
  const d=definitions.find(d=>d.url===url);
  if(!d)throw Error("Wrong Frederiksberg pool inventory source");
  const x=reviewedArticleFingerprint(html,url),$=load(html);
  const heading=$("h1").filter((_,n)=>normalize($(n).text())===d.title&&visible($,$(n)));
  if(x.title!==d.title||x.canonical!==url||heading.length!==1||d.parentDigest&&x.digest!==d.parentDigest)
    throw Error("Frederiksberg pool inventory edition changed");
  for(const [detail,label] of d.details){
    const linked=$("a[href]").toArray().some(n=>{
      const a=$(n);
      try{return visible($,a)&&new URL(a.attr("href"),url).href===detail&&
        (normalize(a.text())===label||normalize(a.text()).startsWith(label+" "));}catch{return false;}
    });
    if(!linked)throw Error("Missing named Frederiksberg basin link");
  }
  return d;
}
// One weekly inventory job per venue, at most six published pages, and
// only exact named children are fetched. No source HTML is retained.
export async function readFrederiksbergLayout(url,fetchImpl){
  const d=verifyFrederiksbergLayoutParent(url,await fetchNordicSource(url,{fetchImpl,retries:0}));
  const documents=await Promise.all(d.details.map(async([detail,,digest])=>{
    const x=reviewedArticleFingerprint(await fetchNordicSource(detail,{fetchImpl,retries:0}),detail);
    if(x.canonical!==detail||x.digest!==digest)throw Error("Frederiksberg detailed basin source changed");
    return x.text;
  }));
  if(![...d.pools,...d.conditions].every(p=>documents[p.detail].includes(p.proof)))throw Error("Frederiksberg measured basin proof changed");
  return bytesFor(d);
}

const geometryFields=["name","kind","length","depth","width","swimLength","quantity","restricted","depthMaximum","depthApproximate"];
const geometry=pool=>Object.fromEntries(geometryFields.filter(k=>pool[k]!==undefined).map(k=>[k,pool[k]]));
const expected=p=>({name:p.name,kind:p.kind,...(p.measuredLength&&{length:p.measuredLength}),depth:p.depth,...(p.restricted&&{restricted:true})});
export function recordFrederiksbergLayout(section,review,source,rechecked){
  const d=definitions.find(d=>d.sectionId===section.id&&d.url===source.url);
  if(!d||review.sectionId!==d.sectionId||review.digest!==createHash("sha256").update(bytesFor(d)).digest("hex")||!rechecked||
    !(Date.parse(source.checkedAt)>=Date.parse(d.checkedAt))||section.poolCount!==undefined)return false;
  const prior=section.sources.poolMeasurements;
  const before=section.pools.map(geometry),after=d.pools.map(expected);
  const original=same(prior,d.priorSource)&&same(before,d.priorGeometry);
  const owned=prior?.url===source.url&&Date.parse(prior.checkedAt)>=Date.parse(d.checkedAt)&&
    Date.parse(prior.checkedAt)<=Date.parse(source.checkedAt)&&same(before,after);
  if(!original&&!owned)return false;
  // Preserve all existing per-basin proof and other fields. An independent
  // temperature or lane observation never inherits the composite stamp.
  section.pools=d.pools.map(p=>{
    const existing=section.pools.find(b=>b.name===p.name);
    const pool={...existing,...structuredClone(expected(p))};
    const detailSource={url:d.details[p.detail][0],checkedAt:source.checkedAt};
    const tempField=p.temperature!==undefined?"temperature":p.temperatureApproximate!==undefined?"temperatureApproximate":null;
    if(tempField){
      const current=pool.temperatureSource;
      const value=p[tempField],present=pool.temperature!==undefined||pool.temperatureApproximate!==undefined||
        pool.temperatureMinimum!==undefined||pool.temperatureRangeApproximate!==undefined;
      if(!present&&!current||current?.url===detailSource.url&&same(pool[tempField],value)&&Date.parse(current.checkedAt)<=Date.parse(source.checkedAt)){
        pool[tempField]=structuredClone(value);pool.temperatureSource=detailSource;
      }
    }
    return pool;
  });
  section.sources.poolMeasurements=source;
  // These current restrictions are helpful alongside the measured basins.
  // Preserve the existing visit proof/notes exactly; only append to the
  // known prior edition, and link directly to the relevant child article.
  if(same(section.sources.visit,d.visitorPrior)&&same(section.visit?.notes,d.visitorNotes)&&Array.isArray(section.visit.links)){
    for(const condition of d.conditions){
      section.visit.notes.push(condition.note);
      const url=d.details[condition.detail][0];
      if(!section.visit.links.some(l=>l.url===url))section.visit.links.push({title:condition.title,url});
    }
  }
  return true;
}
