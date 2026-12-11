
import {createHash} from "node:crypto";
import {load} from "cheerio";

const base="https://kildeskovshallen.gentofte.dk/svoemmehal/";
const url=base+"juleferie-2026/";
const ordinary=base+"svoemmehallens-aabningstider/";
const id="dk-kildeskovshallen";
const from="2026-12-21", to="2027-01-03";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const H="Svømmehallens åbningstider i juleferien", O="Svømmehallens åbningstider";
const dates=Array.from({length:14},(_,i)=>new Date(Date.parse(from)+i*86400000).toISOString().slice(0,10));
const names=["25 m bassin","Børnebassin","Springbassin"];
const remove="script,style,noscript,template,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]";
const semantic="h1,h2,h3,h4,h5,h6,article,section,p,li,caption,th,td,br";
const clean=t=>t.replace(/\s+/gu," ").trim();
const fail=what=>{throw Error("Kildeskovshallen "+what+" changed; re-review");};

export function kildeskovEdition(html,isHoliday) {
  const $=load(html??"");$(remove).remove();
  const canonical=$("link[rel=canonical]"), m=$("main"), h=m.find("h1");
  if(m.length!==1||m.attr("id")!=="main"||canonical.length!==1||h.length!==1||
    clean(h.text())!==(isHoliday?H:O)||canonical.attr("href")!==(isHoliday?url:ordinary))fail("page identity or edition");
  if(!isHoliday&&m.find("a[href]").toArray().filter(node=>{
    const link=$(node);return clean(link.text())==="Finde åbningstider i juleferien her" &&
      new URL(link.attr("href"),ordinary).href===url;
  }).length!==1)fail("official holiday link");
  const adjacent=m.siblings("aside,[role=alert],.notice-banner,.alert-banner")
    .not("header,footer,nav,[role=navigation]").toArray().filter(node=>clean($(node).text()));
  const visible=m.clone();
  for(const node of adjacent)visible.append($(node).clone());
  visible.find(semantic).each((_,e)=>{$(e).prepend(" \u241e ").append(" \u241e ");});
  return createHash("sha256").update(clean(visible.text())).digest("hex");
}

const intervals = s => !s ? [] : s.split(" ").map(pair=>{
  const [a,b]=pair.replace("*","").split("-");
  const times=t=>{ const [h,m]=t.split(":").map(Number);return h*60+m; };
  return {start:times(a),end:times(b),...(pair.includes("*")?{restricted:true,
    note:"Der kan forekomme en lukning på 30 minutter. Tjek den aktuelle svømmebaneoversigt."}:{})};
});
const no=[];
const datesByBasin=[
  ["07:30-17:30","05:30-17:30*","05:30-17:30"],
  ["05:30-11:00 12:30-17:00","05:30-11:00* 13:00-17:00","05:30-11:00 12:30-17:00"],
  Array(3).fill("05:30-11:00 14:00-17:30"),
  no,no,no,
  ["08:30-16:00","05:30-16:00","05:30-16:00"],
  Array(3).fill("05:30-10:00 13:00-17:30"),
  ["05:30-11:00 12:30-17:30","05:30-11:00* 13:00-17:30","05:30-11:00 12:30-17:30"],
  Array(3).fill("05:30-10:00 13:00-17:30"),
  no,no,
  Array(3).fill("10:00-17:00"),
  ["08:30-15:30","07:00-15:30","07:00-15:30"],
];
const reviewedHoliday="321ba5d22fb1d2129c4f2a1cc742cbc724196f0a1bf9ec78c8b273d1477a710f";
const reviewedOrdinary="74dc72708b7a948200e45d9ba187aa48ea293b59277961ba4f6eaeb12ec4be44";
export const kildeskovHolidayPool={
  id,url,extraUrl:ordinary,
  extra:({sharedPage})=>sharedPage(ordinary),
  parse(html,source,candidate,ordinaryHtml) {
    const checked=new Date(source?.checkedAt??"");
    const day=Number.isFinite(checked.getTime())?local.format(checked):"";
    if(candidate!==id||source?.url!==url||day<"2026-12-11"||day>to)fail("venue or review window");
    if(kildeskovEdition(html,true)!==reviewedHoliday||kildeskovEdition(ordinaryHtml,false)!==reviewedOrdinary)fail("visible published schedule");
    const common={validFrom:from,validTo:to,source,week:Array(7).fill(null)};
    return {
      hours:[
        ...names.map((label,j)=>({kind:"swim",label,poolName:label,...common,...(j===0?{poolLength:25}:{}),
          notes:[
            "Julens offentliggjorte bassintider. 50 m-bassinet og babybassinet er under renovering; det er ikke en lukning af hele svømmehallen.",
            ...(j===0?["Banefordeling og antal ledige baner er ikke bekræftet."]:[]),
            ...(j===1?["Stjernemarkerede perioder kan blive afbrudt af 30 minutters lukning."]:[]),
          ]})),
        {kind:"entry",label:"Seneste indgang ikke bekræftet",...common,
          notes:["Juleplanen angiver bassintider, ikke et sidste indgangstidspunkt. De ordinære tider for indgang og billetkontor er ikke overført til juleferien."]},
      ],
      exceptions:dates.flatMap((d,i)=>names.map((label,j)=>({
        kind:"swim",label,from:d,to:d,intervals:intervals(datesByBasin[i][j]),
      }))),
      hoursSupplement:{...source,url:ordinary},
    };
  },
};
