import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { tableWitness } from "./danish-january-renewals.mjs";
import { preserveVerifiedClosures } from "./nordic-reviewed-sections.mjs";

const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewed="2026-12-31",through="2027-01-31",jan4="2027-01-04";
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const day=(...pairs)=>pairs.map(([s,e])=>span(s,e));
const repeat=(range,n)=>Array.from({length:n},()=>day(range));
const unknown=()=>Array(7).fill(null);
const sw=(source,label,week,validFrom=reviewed,validTo=through,notes=[],extras={})=>({kind:"swim",label,week,validFrom,validTo,notes,source,...extras});
const whole=(source,label,week,validFrom=reviewed,validTo=through,notes=[])=>sw(source,label,week,validFrom,validTo,notes,{facilityOnly:true});
const entry=(source,label,week=unknown(),notes=[])=>({kind:"entry",label,week,validFrom:reviewed,validTo:through,notes,source});
const closed=(from,to=from)=>({from,to,intervals:[]});
const row=(from,to,kind,label,intervals)=>({from,to,kind,label,intervals});
const publicLabel="Offentlig svømning", gate="Sidste indgang";
const quietName="Stilleaften i Hal 1; kun for gæster over 18 år.";

function taastrup(source) {
  const holiday="Ferieåbningstider – offentlig svømning",closure="https://taastrupsv.dk/aabningstider-og-priser/ferie-og-lukkedage";
  const lap25=[
    day([360,1140]),day([360,480],[720,1140]),[...day([360,1140]),span(1140,1230,quietName,true)],
    day([360,600],[930,1110]),day([360,1080]),day([480,930]),day([480,930])
  ];
  const lap50=[
    day([360,1230]),day([360,600]),day([360,1230]),day([360,480]),
    day([360,480],[900,1080]),day([780,900]),day([660,900])
  ];
  const children=[
    day([360,1140]),day([360,480],[720,960]),[...day([360,1140]),span(1140,1230,quietName,true)],
    day([360,600]),day([360,1080]),day([480,930]),day([480,930])
  ];
  const therapy=[
    day([360,600],[795,870]),day([360,480],[735,1140]),[...day([360,510],[570,1140]),span(1140,1230,quietName,true)],
    day([360,510]),day([360,1080]),day([480,930]),day([480,930])
  ];
  const hours=[
    sw(source,"25 m bassin hal1",lap25,jan4,through,[],{poolName:"25 m bassin hal1",poolLength:25}),
    sw(source,"50 m bassin hal2",lap50,jan4,through,[],{poolName:"50 m bassin hal2",poolLength:50}),
    sw(source,"Børnebassin hal1",children,jan4,through,[],{poolName:"Børnebassin hal1"}),
    sw(source,"Baby- og terapibassin hal1",therapy,jan4,through,[],{poolName:"Baby- og terapibassin hal1"}),
    whole(source,holiday,unknown(),"2026-12-21","2027-01-03",[
      "Ferietiderne gælder begge haller, ikke et bestemt bassin eller en bane."
    ]),
    entry(source,"Sidste indgang ikke bekræftet",unknown(),[
      "Billetsalget lukker en time før hallens lukketid; sidste indgang med en allerede gyldig billet er ikke bekræftet.",
      "Opkald fra vand og sauna sker 30 minutter før hallens lukketid. De særskilte ordinære bassintider er ikke hallens omklædningstider."
    ])
  ];
  const dates=[
    ["2026-12-21",450,810],["2026-12-22",660,1050],["2026-12-23",450,810],["2026-12-27",540,870],
    ["2026-12-28",450,810],["2026-12-29",660,1050],["2026-12-30",450,810],[reviewed,450,810],
    ["2027-01-02",540,870],["2027-01-03",540,870]
  ];
  return {hours,exceptions:[...dates.map(([date,s,e])=>row(date,date,"swim",holiday,day([s,e]))),
    closed("2026-12-24","2026-12-26"),closed("2027-01-01")],
    hoursSupplement:{...source,url:closure}};
}

const roskildeMainEdition="2026-12-31T13:13:59.942Z";
const roskildeCurrent=source=>Date.parse(source.checkedAt)>=Date.parse(roskildeMainEdition);
const roskildeHolidayLabel="Ferieåbningstider – offentlig svømning";
const roskildeHolidayRows=[
  "Juleferie 2026 (19. december til og med den 3. januar 2027)",
  "Lørdag den 19. december 8.00 - 18.00","Søndag den 20. december 8.00 - 18.00",
  "Mandag den 21.december 8.00 – 18.00","Tirsdag 22. december 8.00 – 18.00","Onsdag den 23. december 8.00 - 16.00",
  "Torsdag den 24. december Lukket","Fredag den 25. december Lukket","Lørdag den 26. december Lukket",
  "Søndag den 27. december 8.00 – 16.00","Mandag den 28. december 8.00 – 18.00",
  "Tirsdag den 29. december 8.00 – 18.00","Onsdag den 30. december 8.00 – 18.00",
  "Torsdag den 31. december Lukket","Fredag den 1. januar 2027 Lukket",
  "Lørdag den 2. januar 8.00-18.00","Søndag den 3. januar 8.00-18.00",
  "Vinterferie 2027 hele uge 8 (22. februar til og med den 28. februar)","Mandag den 22. februar - søndag den 28. februar 8.00 - 18.00",
  "Påskeferie 2027 (22. marts til og med 29. marts)","Mandag den 22. marts - mandag den 29. marts 8.00 - 18.00",
  "Kristi Himmelfartsferie (6. maj til og med 9. maj 2027","Torsdag den 6. maj - søndag den 9. maj 8.00 - 18.00",
  "Pinseferie 2027 (15. maj - 17. maj 2027)","Lørdag den 15. maj - søndag den 17. maj 8.00 - 18.00",
  "Sommerferie 2027 (26. juni - 8. august 2027)","Afventer"
];
export function verifyRoskildeHolidayPanel(html) {
  const $=load(html),normalize=t=>t.replace(/\s+/gu," ").trim();
  const control=$("button[aria-controls]").filter((_,n)=>normalize($(n).text())==="Åbningstider i ferie- og helligdage");
  const target=control.attr("aria-controls"),cid=control.attr("id");
  const find=id=>$("[id]").filter((_,n)=>$(n).attr("id")===id);
  const panel=target?find(target):$();
  const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template,noscript,s,del,strike";
  const hiddenStyle=e=>/display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)|opacity\s*:\s*0(?:\.0+)?(?:;|$)/iu.test(e.attr("style")??"");
  if(control.length!==1||panel.length!==1||!cid||find(cid).length!==1||
     panel.attr("role")!=="region"||!panel.hasClass("c-accordion-panel")||
     panel.attr("style")!=="display:none;"||
     panel.parent().get(0)!==control.parent().get(0)||control.closest(hidden).length||
     [control,...control.parents().toArray().map(n=>$(n))].some(hiddenStyle)||panel.is(hidden))return false;
  panel.removeAttr("style");
  const rows=panel.find("p").toArray();
  return rows.every(n=>!$(n).closest(hidden).length&&![$(n),...$(n).parents().toArray().map(n=>$(n))].some(hiddenStyle))&&
    same(rows.map(n=>normalize($(n).text())).filter(Boolean),roskildeHolidayRows);
}
const roskildeLaneTitle="50 m – baner til motionssvømning";
function roskilde(source) {
  const ordinary=[...repeat([360,1230],4),day([360,1080]),day([480,1050]),day([480,1050])];
  const lap="50 meter bassin";
  const hours=[
    whole(source,publicLabel,ordinary,reviewed,through,["Bassinerne lukker 30 minutter før hallen. Se særskilte tider og ledige baner."]),
    sw(source,lap,ordinary,reviewed,through,[
      "Bane 1–3 er afsat til motionssvømmere på almindelige hverdage; flere kan være ledige.",
      "I weekenden kan aktivitetsudstyr begrænse svømning til to synlige baner."
    ],{poolName:lap,poolLength:50})
  ];
  const exceptions=[closed(reviewed,"2027-01-01")];
  if(roskildeCurrent(source)){
    hours.push(whole(source,roskildeHolidayLabel,unknown(),"2027-02-22","2027-05-17",
      ["Kun de særskilt offentliggjorte ferieperioder; ordinære tider efter januar er ikke bekræftet."]));
    for(const [from,to] of [["2027-02-22","2027-02-28"],["2027-03-22","2027-03-29"],
      ["2027-05-06","2027-05-09"],["2027-05-15","2027-05-17"]])exceptions.push(row(from,to,"swim",roskildeHolidayLabel,day([480,1050])));
  }
  for(const label of [publicLabel,lap])exceptions.push(row("2027-01-02","2027-01-03","swim",label,day([480,1050])));
  const windows=[];
  for(let n=2;n<=31;n++){
    const date="2027-01-"+String(n).padStart(2,"0"),d=(new Date(date+"T12:00:00Z").getUTCDay()+6)%7;
    const weekday=d<5, end=weekday?ordinary[d][0].end:d===6?960:1050;
    windows.push({date,start:weekday?360:480,end,publicLanes:weekday?3:2,activities:[
      weekday?"Bane 1–3 afsat til motionssvømmere; flere baner kan være ledige.":"To synlige baner til svømning med Aquagliden."
    ]});
  }
  return {hours,exceptions,...(!roskildeCurrent(source)&&{hoursSupplement:{...source,url:"https://www.roskildebadene.dk/da-dk/aktiviteter/december-i-roskilde-badet/"}}),
    laneSchedule:{title:roskildeLaneTitle,url:source.url,from:"2027-01-02",to:through,length:50,checkedAt:source.checkedAt,windows}};
}

function greve(source) {
  const early="Tidlig svømning – kun med klippe- eller periodekort";
  const passNote="Kun gæster med gyldigt klippe- eller periodekort før det almindelige billetsalg.";
  const normal=[...repeat([510,1200],4),day([510,1080]),day([480,870]),day([480,870])];
  const gates=[...repeat([510,1170],4),day([510,1050]),day([480,840]),day([480,840])];
  const earlyWeek=[...Array.from({length:5},()=>[span(390,510,passNote,true)]),[],[]];
  const hours=[whole(source,publicLabel,normal,reviewed,through,[
    "De anførte lukketider er opkald fra bassinerne. Når tårne og vipper er åbne, foregår motionssvømning på tværs af bassinet (21 m)."
  ]),whole(source,early,earlyWeek),entry(source,gate,gates,["Indgang og billetsalg lukker 30 minutter før anført lukketid."])];
  return {hours,exceptions:[
    closed(reviewed,"2027-01-01"),
    row("2027-01-02","2027-01-03","swim",publicLabel,day([480,870])),
    row("2027-01-02","2027-01-03","entry",gate,day([480,840])),
    row("2027-01-02","2027-01-03","swim",early,[]),
    // The municipal school calendar includes January 4 but the dedicated
    // Christmas swimming schedule stops January 3. Do not guess this day.
    {from:jan4,to:jan4,unconfirmed:true},
    row("2027-01-16","2027-01-16","swim",publicLabel,day([480,690])),
    row("2027-01-16","2027-01-16","entry",gate,day([480,660]))
  ]};
}

function oelstykke(source) {
  const adult="Voksensvømning +16 år";
  const adultTue="Kun voksne (+16 år ifølge åbningstabellen).";
  const adultThu="Rolig svømning for personer over 16 år; ingen vipper eller skumlegetøj.";
  const normal=[
    day([390,585]),day([900,1065]),day([390,705]),day([900,1065]),day([390,585],[900,1065]),day([420,705]),day([600,945])
  ];
  const adults=[[],[span(1200,1305,adultTue,true)],[],[span(1200,1305,adultThu,true)],[],[],[]];
  const gates=[
    day([390,555]),[...day([900,1035]),span(1200,1275,adultTue,true)],day([390,675]),
    [...day([900,1035]),span(1200,1275,adultThu,true)],day([390,555],[900,1035]),day([420,675]),day([600,915])
  ];
  const hours=[whole(source,publicLabel,normal,reviewed,through,[
    "Der kan forekomme skolesvømning i 25-meterbassinet. Det varme bassin er forbeholdt babyer og ældre; børn i følgeskab med en voksen +16."
  ]),whole(source,adult,adults),entry(source,"Seneste indgang",gates,["Indgang og billetsalg lukker 45 minutter før hallen; opkald fra vandet sker 15 minutter før."])];
  return {hours,exceptions:[closed(reviewed,"2027-01-01")]};
}

const vadumMorning="https://www.vadumsvoemmehal.dk/morgensvomning";
const vadumClosed="https://www.vadumsvoemmehal.dk/lukkedage";
const vadumNotice={url:"https://www.vadumsvoemmehal.dk/",from:jan4,to:jan4,
  text:"Mandag den 4. januar er morgensvømningen aflyst på grund af renovering af brugsvandsbeholderen."};
function vadum(source) {
  const label="Morgensvømning";
  const morningSource={...source,url:vadumMorning};
  const mornings=[day([480,580]),day([480,580]),[],day([480,580]),[],[],[]];
  const hours=[
    sw(morningSource,label,mornings,reviewed,through,[
      "Morgensvømning mandag, tirsdag og torsdag 08.00–09.40. Omklædningen skal forlades kl. 10.00."
    ],{poolName:"25 m bassin",poolLength:25}),
    whole(source,"Øvrige offentlige åbningstider ikke bekræftet",unknown(),reviewed,through,[
      "Den almindelige åbningsplan kunne ikke bekræftes i denne opdatering; der vises kun den særskilte aktuelle morgensvømning."
    ]),
    entry(morningSource,"Sidste indgang ikke bekræftet",unknown(),["Sidste indgang til morgensvømning er ikke oplyst."])
  ];
  return {hours,exceptions:[closed(reviewed,"2027-01-01"),row(jan4,jan4,"swim",label,[])],
    hoursSupplement:{...source,url:vadumClosed}};
}
const programmes={taastrup,roskilde,greve,oelstykke,vadum};

const venues=[
  {
    "key": "taastrup",
    "id": "dk-taastrup-svoemmehal",
    "name": "Taastrup Svømmehal",
    "operator": "Høje-Taastrup Kommune",
    "code": "169",
    "address": "Parkvej 78, 2630 Taastrup",
    "site": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
    "location": [
      55.6510668,
      12.3165751
    ],
    "priorSource": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
    "prior": "38bde381d3cf0ed751b11b46134cd3c8a727a59d685adafa9ae5f2a42947f92e",
    "pages": [
      {
        "url": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
        "title": "Hallens åbningstider",
        "canonical": "https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider",
        "digest": "cdfb325ed97c27e54f4a662aed9b343ea8589380026cd305b59f7b824ae0b963",
        "table": "54c8086a87ada5254052a619d45fe2b5a65a6a552c8121d4797425f513a762fc"
      },
      {
        "url": "https://taastrupsv.dk/aabningstider-og-priser/ferie-og-lukkedage",
        "title": "Ferie og lukkedage",
        "canonical": "https://taastrupsv.dk/aabningstider-og-priser/ferie-og-lukkedage",
        "digest": "2107b1712f1ffcb8503f6ff11db8713fb434b3523df020af44a67af8dc94fe0b",
        "table": "54c8086a87ada5254052a619d45fe2b5a65a6a552c8121d4797425f513a762fc"
      },
      {
        "url": "https://taastrupsv.dk/aabningstider-og-priser/ferieaabningstider",
        "title": "Ferieåbningstider",
        "canonical": "https://taastrupsv.dk/aabningstider-og-priser/ferieaabningstider",
        "digest": "f68d26ebc2118b12e0f6a9eb1371c9768fc9815c16e51f5762e14df36b72f79f",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      },
      {
        "url": "https://taastrupsv.dk/aktiviteter/stilleaften",
        "title": "Stilleaften",
        "canonical": "https://taastrupsv.dk/aktiviteter/stilleaften",
        "digest": "c1ad4347fe5a1b932dd4048b4bfd80a3e65a9812e4cf9fa9be8e1068a4ef9c0e",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      }
    ],
    "priorSupplement": "https://taastrupsv.dk/aabningstider-og-priser/ferie-og-lukkedage"
  },
  {
    "key": "roskilde",
    "id": "dk-roskildebadet",
    "name": "Roskildebadet",
    "operator": "Roskilde Badene",
    "code": "265",
    "address": "Bymarken 37, 4000 Roskilde",
    "site": "https://www.roskildebadene.dk/da-dk/",
    "location": [
      55.638693,
      12.1044196
    ],
    "priorSource": "https://www.roskildebadene.dk/da-dk/abningstider/",
    "prior": "3acde0f028bb3551f717bfb7248010968bfc5accc02e49da7e52384b338b2dc9",
    "pages": [
      {
        "url": "https://www.roskildebadene.dk/da-dk/abningstider/",
        "title": "Åbningstider - Roskilde Badet",
        "canonical": "https://www.roskildebadene.dk/da-dk/abningstider/",
        "digest": "7bb728001876ba0c8bdbc57e3158fad534eaf847d77d31f1528bc40afea4fa11",
        "table": "d6937a4f7799d6743fe9ae22cd25191f2f1009cd5efaa5ddebd38337f64ab567"
      },
      {
        "url": "https://www.roskildebadene.dk/da-dk/aktiviteter/december-i-roskilde-badet/",
        "title": "December i Roskilde Badet - Roskilde Badet",
        "canonical": "https://www.roskildebadene.dk/da-dk/aktiviteter/december-i-roskilde-badet/",
        "digest": "02999ac6f88531ddce66a9ed71eac8614967412b069d48300ef0f80a6ec3167b",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      }
    ],
    "priorSupplement": "https://www.roskildebadene.dk/da-dk/aktiviteter/december-i-roskilde-badet/"
  },
  {
    "key": "greve",
    "id": "dk-greve-svoemmehal",
    "name": "Greve Svømmehal",
    "operator": "",
    "code": "253",
    "address": "Jørgen Bachs Plads 1, 2670 Greve",
    "site": "https://gsh.dk/",
    "location": [
      55.5808675,
      12.292124
    ],
    "priorSource": "https://gsh.dk/gaester/aabningstider",
    "prior": "c85ad660cee06f50fec4550760ed2e9e8fb25cac86d32680bfa6b952849b314a",
    "pages": [
      {
        "url": "https://gsh.dk/gaester/aabningstider",
        "title": "Åbningstider i Greve Svømmehal",
        "canonical": "https://gsh.dk/gaester/aabningstider",
        "digest": "5ef56de9167b002f88311a350e193ec85aba34073fb46db14d57afa20028ac49",
        "table": "22e65007271b72ee542bedd0efe8d787b97ac455e9ff38f8ebf4a27b8161a6b3"
      }
    ]
  },
  {
    "key": "oelstykke",
    "id": "dk-oelstykke-svoemmehal",
    "name": "Ølstykke Svømmehal",
    "operator": "Egedal Kommune",
    "code": "240",
    "address": "Stadionvej 14, 3650 Ølstykke",
    "site": "https://www.egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/oelstykke-svoemmehal",
    "location": [
      55.7815147,
      12.1475315
    ],
    "priorSource": "https://www.egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/oelstykke-svoemmehal",
    "prior": "f4c8181b6902b075072f03a4f6667e07c0ff1cfead0b9244506000702adf5cf8",
    "pages": [
      {
        "url": "https://www.egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/oelstykke-svoemmehal",
        "title": "Ølstykke Svømmehal",
        "canonical": "https://egedalkommune.dk/mit-liv/kultur-fritid-og-idraet/idraetsanlaeg-og-svoemmehaller/oelstykke-svoemmehal",
        "digest": "5d4385e58eed89b5a83925520500023d8700ab4ff4be4f74d55feefa9143aed5",
        "table": "85fb9310f90c5efe8ebab5a209b92e846270c86360f640c23f7f9a0048217b31"
      }
    ]
  },
  {
    "key": "vadum",
    "id": "dk-vadum-svoemmehal",
    "name": "Vadum Svømmehal",
    "operator": "",
    "code": "851",
    "address": "Søndermarken 20, 9430 Vadum",
    "site": "https://www.vadumsvoemmehal.dk/",
    "location": [
      57.1188414,
      9.8524738
    ],
    "priorSource": "https://www.vadumsvoemmehal.dk/abningstider",
    "prior": "d852eb465c4e70558ae15ffe67f9f1270c41dcaffc4068353d5094458ead82c9",
    "pages": [
      {
        "url": "https://www.vadumsvoemmehal.dk/",
        "title": "Forside",
        "canonical": "",
        "digest": "6494d03287a570a7b5f7fc49f672562312f810347a032ca8d169c0a54b65b9e4",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      },
      {
        "url": "https://www.vadumsvoemmehal.dk/morgensvomning",
        "title": "Morgensvømning",
        "canonical": "",
        "digest": "89d95b7c2e2167a64224da6f02b2f759068f647041398f965a913aa01cd1271d",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      },
      {
        "url": "https://www.vadumsvoemmehal.dk/lukkedage",
        "title": "Lukkedage",
        "canonical": "",
        "digest": "6dce84149b872ce1fb477afce4d1bf6006ba740603ba4942d3ed1d02a9637314",
        "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945"
      }
    ],
    "priorSupplement": "https://www.vadumsvoemmehal.dk/lukkedage"
  }
]
;
const stable=o=>Array.isArray(o)?o.map(stable):o&&typeof o==="object"?Object.fromEntries(Object.keys(o).sort().map(k=>[k,stable(o[k])])):o;
const hash=o=>createHash("sha256").update(JSON.stringify(stable(o))).digest("hex");
function priorState(s) {
  const source=s.sources?.hours,supplement=s.sources.hoursSupplement;
  if(s.hours.some(g=>g.source?.checkedAt!==source.checkedAt||g.source?.url!==source.url)||supplement&&supplement.checkedAt!==source.checkedAt)return;
  return hash({source:{...source,checkedAt:"owned"},hours:s.hours.map(g=>({...g,source:{...g.source,checkedAt:"owned"}})),
    exceptions:s.exceptions,supplement:supplement&&{...supplement,checkedAt:"owned"}});
}
const tidy=text=>text.replace(/\s+/gu," ").trim();
function visible($) {
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test(n.attribs.style)).remove();
  $("br").replaceWith(" ");
  return $;
}
function need(ok,why){if(!ok)throw Error("Danish special January renewal needs review: "+why);}
export function parseDanishSpecialJanuaryRenewal(html,source,id,extra) {
  const v=venues.find(x=>x.id===id);
  const date=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(v&&source.url===v.pages[0].url&&date>=reviewed&&date<=through,"edition");
  const pages=v.key==="roskilde"&&roskildeCurrent(source)?
    [{...v.pages[0],digest:"2306c62fdafd20214ac605a38dc5d122f565338a04f71280ceb2fce935190887"}]:v.pages;
  const docs=[html,...(Array.isArray(extra)?extra:[])];
  need(docs.length===pages.length,"supporting pages");
  for(let i=0;i<docs.length;i++){
    const p=pages[i],doc=docs[i],x=reviewedArticleFingerprint(doc,p.url);
    need(x.title===p.title&&x.canonical===p.canonical&&x.digest===p.digest&&tableWitness(doc)===p.table,"changed official programme "+p.url);
  }
  if(v.key==="roskilde"&&roskildeCurrent(source))need(verifyRoskildeHolidayPanel(html),"Roskilde holiday accordion");
  if(v.key==="taastrup"){
    const $=visible(load(html)),contact=$("p").filter((_,e)=>tidy($(e).text())==="Taastrup Svømmehal Parkvej 78A 2630 Taastrup");
    need(contact.length===1,"Taastrup venue contact");
  }
  if(v.key==="vadum"){
    const $=visible(load(html));
    for(const [url,label] of [[vadumMorning,"Morgensvømning"],[vadumClosed,"Lukkedage"]]){
      const matches=$("a[href]").toArray().filter(a=>{
        try{return tidy($(a).text())===label&&new URL(a.attribs.href,source.url).href===url;}catch{return false;}
      });
      need(matches.length>=1,"Vadum linked official source");
    }
  }
  return programmes[v.key](source);
}
function ownPools(v,s) {
  if(v.key==="taastrup")return ["25 m bassin hal1","50 m bassin hal2","Børnebassin hal1","Baby- og terapibassin hal1"].every((name,i)=>
    s.pools.filter(p=>p.name===name&&(i>=2||p.length===(i===0?25:50))).length===1);
  if(v.key==="roskilde")return s.pools.filter(p=>p.name==="50 meter bassin"&&p.length===50&&p.lanes===8).length===1;
  if(v.key==="vadum")return s.pools.length===1&&s.pools[0].name==="25 m bassin"&&s.pools[0].length===25;
  return true;
}
export function danishSpecialJanuaryRoute(facility,now) {
  const v=venues.find(x=>x.id===facility.id);
  if(!v||local.format(now)<reviewed)return;
  const url=v.pages[0].url;
  const currentRoskilde=v.key==="roskilde"&&roskildeCurrent({checkedAt:new Date(now).toISOString()});
  return {id:v.id,url,through,shareEvidence:true,
    ...(!currentRoskilde&&v.pages.length>1&&{extraUrl:v.key==="vadum"?vadumClosed:v.pages[1].url,extra:({sharedPage})=>Promise.all(v.pages.slice(1).map(p=>sharedPage(p.url)))}),
    ...(v.key==="vadum"&&{statusSections:[v.id],statusUrl:url}),
    matches(f,s) {
      const source=s.sources?.hours;
      if(f.id!==v.id||f.name!==v.name||(f.operator??"")!==v.operator||f.municipalityCode!==v.code||
        f.sections.length!==1||s.id!==v.id||s.name!==v.name||s.website!==v.site||s.address!==v.address||
        !same(s.location,v.location)||s.environment!=="indoor"||f.upcoming||f.hotel||s.closure||s.holidays?.length||
        s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.statusRequired||s.outdoorStatusRequired||
        s.sources?.specialHours||!(Date.parse(source?.checkedAt)<=+now)||!ownPools(v,s))return false;
      const managedNotice=v.key==="vadum"&&same(s.notices,[vadumNotice]);
      if(s.notices?.length&&!managedNotice)return false;
      const managedLanes=v.key==="roskilde"&&s.schedules.find(x=>x.title===roskildeLaneTitle||x.url===url&&x.length===50);
      if(source.url===v.priorSource&&s.sources.hoursSupplement?.url===v.priorSupplement&&priorState(s)===v.prior&&!managedLanes&&!managedNotice)return true;
      if(source.url!==url)return false;
      const expected=programmes[v.key](source);
      const exceptions=same(s.exceptions,expected.exceptions)||(v.key==="taastrup"&&same(s.exceptions,preserveVerifiedClosures(expected.exceptions,expected.exceptions,expected.hours)));
      return same(s.hours,expected.hours)&&exceptions&&same(s.sources.hoursSupplement,expected.hoursSupplement)&&
        (v.key!=="roskilde"||same(managedLanes,expected.laneSchedule))&&(v.key!=="vadum"||managedNotice);
    },
    parse:parseDanishSpecialJanuaryRenewal,
    applyDetails(_f,s,parsed) {
      // The December event page disappeared; the main page now supplies the
      // exact holiday dates, so retire only this specific managed supplement.
      if(currentRoskilde){if(s.sources.hoursSupplement?.url===v.priorSupplement)delete s.sources.hoursSupplement;return;}
      if(v.key!=="vadum")return;
      const source=parsed.hours.find(x=>x.source.url===url).source;
      if(!s.notices.some(n=>same(n,vadumNotice)))s.notices.push({...vadumNotice});
      if(!s.sources.status||Date.parse(s.sources.status.checkedAt)<=Date.parse(source.checkedAt))s.sources.status=source;
    }
  };
}
