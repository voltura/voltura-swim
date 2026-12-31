import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewed="2026-12-31",through="2027-01-31",jan4="2027-01-04";
const span=(start,end,note,restricted=false)=>({start,end,...(note&&{note}),...(restricted&&{restricted:true})});
const day=(...pairs)=>pairs.map(([s,e])=>span(s,e));
const repeat=(range,n)=>Array.from({length:n},()=>day(range));
const unknown=()=>Array(7).fill(null), empty=()=>Array.from({length:7},()=>[]);
const sw=(source,label,week,validFrom=reviewed,validTo=through,notes=[],extras={})=>({kind:"swim",label,week,validFrom,validTo,notes,source,...extras});
const whole=(source,label,week,validFrom=reviewed,validTo=through,notes=[])=>sw(source,label,week,validFrom,validTo,notes,{facilityOnly:true});
const entry=(source,week=unknown(),notes=[])=>({kind:"entry",label:"Sidste indgang",week,validFrom:reviewed,validTo:through,notes,source});
const closed=(from,to=from)=>({from,to,intervals:[]});
const row=(from,to,kind,label,intervals)=>({from,to,kind,label,intervals});
const publicLabel="Offentlig svømning";

function nordvest(source) {
  const pension="Kun pensionistsvømning.";
  const baby="Forbeholdt babybadning, gravide og genoptræning.";
  const pregnant="Motion for gravide med instruktør.";
  const a=[360,480],p=()=>span(570,600,pension,true),b=()=>span(540,600,baby,true),g=()=>span(480,540,pregnant,true);
  const large=[
    [...day(a),p(),...day([600,660])],day(a,[600,660],[840,960]),
    [...day(a),p(),...day([600,660],[840,960])],day(a,[840,960]),
    [...day(a),p(),...day([600,660])],day([750,960]),day([720,960])
  ];
  const warm=[
    [...day(a),b()],[...day(a),b(),span(600,660,pension,true)],
    [...day(a),g(),...day([840,960])],[...day(a),span(480,540,baby,true),...day([840,960])],
    day(a),day([750,960]),day([720,960])
  ];
  const holiday="Juleferiens åbningstider – hele svømmehallen";
  return {hours:[
    sw(source,"Det store og det lille bassin",large,jan4,through,[],{poolLength:25}),
    sw(source,"Varmtvandsbassinet",warm,jan4),
    whole(source,holiday,unknown(),reviewed,"2027-01-03",[
      "Juleferien har et fælles program for hele svømmehallen, ikke en bekræftet tidsplan for et bestemt bassin."
    ]),
    entry(source,unknown(),["Separat sidste indgang og eventuelt tidligere opkald fra vandet er ikke angivet."])
  ],exceptions:[
    row(reviewed,reviewed,"swim",holiday,day([420,600])),
    closed("2027-01-01"),
    row("2027-01-02","2027-01-03","swim",holiday,day([480,720],[780,960]))
  ]};
}

function gribskov(source) {
  const swim=[null,day([330,1230]),day([360,1110]),day([360,690],[840,1230]),day([360,1110]),day([540,870]),day([540,870])];
  const gate=[day([360,480]),day([330,1200]),day([360,1080]),day([360,660],[840,1200]),day([360,1080]),day([540,840]),day([540,840])];
  return {hours:[
    whole(source,publicLabel,swim,reviewed,through,[
      "Foreninger og skoler kan optage enkelte bassiner eller baner. Mandagens opkald er ikke entydigt angivet."
    ]),
    entry(source,gate,["Billetsalg og indgang lukker en time før svømmehallens lukketid."])
  ],exceptions:[
    closed(reviewed,"2027-01-01"),
    row("2027-01-02","2027-01-03","swim",publicLabel,day([540,870])),
    row("2027-01-02","2027-01-03","entry","Sidste indgang",day([540,840]))
  ]};
}

function roenne(source) {
  const labels=["Morgensvømning","Motionssvømning","Familie / svømning og leg","Pensionistsvømning","For alle"];
  const weeks=[
    [...repeat([360,540],5),day([480,600]),day([540,600])],
    [[],day([1200,1245]),[],day([1200,1245]),[],[],[]],
    [[],[],[],[],day([840,1005]),day([600,885]),day([600,885])],
    [...Array.from({length:5},()=>[span(780,825,"Kun for pensionister, førtidspensionister og efterlønnere.",true)]),[],[]],
    [day([840,1005]),day([1080,1185]),day([840,1005]),day([1080,1185]),[],[],[]]
  ];
  const notes=[
    ["Morgensvømning er kun til motionssvømning. Børn har adgang, når de skal svømme."],
    ["Aftensvømning er kun til motionssvømning."],
    ["Badeland har vandrutsjebane og leg samt 1–3 motionsbaner."],[],
    ["Offentlig svømning for alle. Rutsjebanen er lukket i dette program."]
  ];
  const hours=labels.map((label,i)=>whole(source,label,weeks[i],reviewed,through,notes[i]));
  hours.push(entry(source,unknown(),[
    "Billetsalget lukker 45 minutter før de anførte sluttider, 30 minutter om morgenen. Sidste indgang med allerede gyldig billet er ikke bekræftet.",
    "Opkald er normalt 15 minutter før lukketid. Morgensvømning og visse hverdagseftermiddage er undtaget; ved tvivl vises kun den tidligere, sikre del."
  ]));
  const exceptions=[closed(reviewed,"2027-01-01")];
  for(const [date,morning,family] of [
    ["2027-01-02",[480,600],[600,885]],["2027-01-03",[540,600],[600,885]],["2027-01-04",[360,540],[540,885]]
  ]){
    for(let i=0;i<labels.length;i++) exceptions.push(row(date,date,"swim",labels[i],i===0?day(morning):i===2?day(family):[]));
  }
  // The new published ordinary schedule starts Jan 5. All preceding days
  // are covered by explicit holiday overrides, never by ordinary fallback.
  return {hours,exceptions};
}

function vaerloese(source) {
  // Operator explicitly states pool exit equals advertised closing time;
  // the extra 30 minutes are for changing. Ticket-sales cutoff is not
  // translated into a last-entry limit for guests with existing tickets.
  const week=[...repeat([420,1200],4),day([420,1080]),day([540,900]),day([540,900])];
  return {hours:[
    whole(source,publicLabel,week,reviewed,through,[
      "Bassinerne lukker ved den annoncerede lukketid. Wellnessafdelingen er særskilt og kræver en anden billet."
    ]),
    entry(source,unknown(),["Billetsalget slutter 30 minutter før lukketid; sidste indgang med allerede gyldig billet er ikke bekræftet."])
  ],exceptions:[
    closed(reviewed,"2027-01-01"),
    row("2027-01-02","2027-01-02","swim",publicLabel,day([540,900]))
  ]};
}

function gudskov(source) {
  const swim=[day([600,900]),day([780,900]),day([840,900]),day([360,540],[870,930]),day([600,780]),day([480,660]),[]];
  const family=empty();family[5]=day([660,780]);
  return {hours:[
    whole(source,"Motionssvømning",swim,jan4,through,[
      "Svømning på eget ansvar; der skal altid være en voksen over 18 år til stede. Entre betales via MobilePay."
    ]),
    whole(source,"Leg med børn",family,jan4,through,["Lørdag kl. 11–13: leg, børn ifølge voksne."])
  ],exceptions:[{from:reviewed,to:"2027-01-03",unconfirmed:true}]};
}

function esbjerg(source) {
  const week=[...repeat([360,1240],4),day([360,1060]),day([540,1060]),day([540,1060])];
  return {hours:[whole(source,publicLabel,week,reviewed,through,[
    "Der kaldes op fra bassinerne 20 minutter før hallens lukketid. Rutsjebaner og bølgebassin åbner kl. 09.00."
  ])],exceptions:[
    row(reviewed,reviewed,"swim",publicLabel,day([360,760])),
    row("2027-01-01","2027-01-01","swim",publicLabel,day([660,1060]))
  ]};
}
const programmes={nordvest,gribskov,roenne,vaerloese,gudskov,esbjerg};

const venues=[
  {
    "key": "nordvest",
    "id": "dk-svoemmecenter-nordvest",
    "name": "Svømmecenter Nordvest",
    "operator": "Silkeborg Kommune",
    "code": "740",
    "address": "Nylandsvej 80, 8600 Silkeborg",
    "site": "https://nordvestbadet.silkeborg.dk/",
    "location": [
      56.1787546,
      9.5330751
    ],
    "url": "https://nordvestbadet.silkeborg.dk/aabningstider",
    "title": "Åbningstider",
    "canonical": "https://nordvestbadet.silkeborg.dk/aabningstider",
    "digest": "76fd4b4e8098af6b88d80e7fead057578b2a601881b07f24694b8808be46d675",
    "table": "54a6193e3c911dc8e19732bec6c66fd1025142502e5a68644effbf466e97192f",
    "prior": "20fc4b8a453fd98040f1e1f6c579b6159d74f9ba90d1c6ba7639a593e47cfe47"
  },
  {
    "key": "gribskov",
    "id": "dk-gribskov-svoemmehal",
    "name": "Gribskov Svømmehal",
    "operator": "",
    "code": "270",
    "address": "Boagervej 26, 3200 Helsinge",
    "site": "https://xn--gribskovsvm-pgb.dk/",
    "location": [
      56.0259819,
      12.1917021
    ],
    "url": "https://xn--gribskovsvm-pgb.dk/aabningstider",
    "title": "Åbningstider | gribskovsvøm.dk",
    "canonical": "https://xn--gribskovsvm-pgb.dk/aabningstider",
    "digest": "0577f541fc0a1dc72dc474abd4fe2b67185024dcb49c2880d7b94d4784bf1e5c",
    "table": "2f4a1d1b6694d01968cbb8ded0220a591c4dcf6b9558e997c12a35edf9df74f3",
    "prior": "4ee1e70b82745288fdc03b6542a70869494fea58654af91d464fa2df6ee93ad4"
  },
  {
    "key": "roenne",
    "id": "dk-roenne-svoemmehal",
    "name": "Rønne Svømmehal",
    "operator": "",
    "code": "400",
    "address": "Højvangen 1, 3700 Rønne",
    "site": "https://ronnesvommehal.dk/",
    "location": [
      55.1112369,
      14.7163472
    ],
    "url": "https://ronnesvommehal.dk/",
    "title": "Rønne Svømmehal",
    "canonical": "https://ronnesvommehal.dk/",
    "digest": "c225a492a9006620c0a6b5fbb9a869e27c7bb4c5f852faf51d59383c3cad5aa5",
    "table": "768c04d5e1f67b8a30bd4ed8c010f73c096a25661a8329d5d606e7a882741bf2",
    "prior": "10c17412dfa8a39798ce76062d9445972c4ff6d937ee61502250065ac3f01589"
  },
  {
    "key": "vaerloese",
    "id": "dk-vaerloese-svoemmehal",
    "name": "Værløse Svømmehal",
    "operator": "Furesø Kommune",
    "code": "190",
    "address": "Kirke Værløsevej 60, 3500 Værløse",
    "site": "https://www.furesoe.dk/oplevelser/idraets-og-motionsanlaeg/svoemmehaller-i-furesoe-kommune",
    "location": [
      55.7835363,
      12.3505802
    ],
    "url": "https://vaerlosesvommehal.furesoe.dk/aabningstider-og-priser",
    "title": "Åbningstider og priser",
    "canonical": "https://vaerlosesvommehal.furesoe.dk/aabningstider-og-priser",
    "digest": "8be4233bd70930417127346be71432a69c6da8509cc13e104c7a80a433d1ad09",
    "table": "387ed825a1a3eecc5a1466e122a2275a610ba35a0a634940e93d7188b0034216",
    "prior": "14b5c994739c27514657fa3a3a785725077161dde27bf3d42ee93af07c9279a6"
  },
  {
    "key": "gudskov",
    "id": "dk-gudskov-svoemmehal-fyzfit",
    "name": "Gudskov Svømmehal · FyzFit",
    "operator": "FyzFit Spa & Wellness",
    "code": "480",
    "address": "Grusgyden 66, 5450 Otterup",
    "site": "https://fyzfit.dk/svoemning/",
    "url": "https://fyzfit.dk/svoemning/",
    "title": "FyzFit - Gå til svømning på Nordfyn",
    "canonical": "https://fyzfit.dk/svoemning/",
    "digest": "f367b6b24cba9a2a62043baedae7948e133d1b98099bbadbb925dcd1f039b17b",
    "table": "7f97d21f95957b53c9601cbbd99ec78bc1daa00dbb149a0f245340e579771f4d",
    "prior": "649962e79790e055f99c9aa519e0659a0bb96881ba4c1920e7d796f859728709"
  },
  {
    "key": "esbjerg",
    "id": "dk-svoemmestadion-danmark",
    "name": "Svømmestadion Danmark",
    "operator": "",
    "code": "561",
    "address": "Gl Vardevej 60, 6700 Esbjerg",
    "site": "https://svdk.dk/",
    "location": [
      55.4787319,
      8.438133
    ],
    "url": "https://svdk.dk/aabningstider-svdk/",
    "title": "Åbningstider » Svømmestadion Danmark",
    "canonical": "https://svdk.dk/aabningstider-svdk/",
    "digest": "f4a9b7f8292305f1478207626c94df809a0decef40c9bee289cb8d848c81d7ce",
    "table": "4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",
    "prior": "1551ae90d3af0f4ece58576a639aed822c098527de3da3074e4562f85d1516e1"
  }
]
;
const stable=o=>Array.isArray(o)?o.map(stable):o&&typeof o==="object"?Object.fromEntries(Object.keys(o).sort().map(k=>[k,stable(o[k])])):o;
const hash=o=>createHash("sha256").update(JSON.stringify(stable(o))).digest("hex");
function priorState(s) {
  const source=s.sources?.hours;
  if(s.hours.some(g=>g.source?.checkedAt!==source.checkedAt||g.source?.url!==source.url))return;
  return hash({hours:s.hours.map(g=>({...g,source:{...g.source,checkedAt:"owned"}})),exceptions:s.exceptions});
}
export function tableWitness(html) {
  const $=load(html);
  $("script,style,noscript,template,nav,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_,n)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test(n.attribs.style)).remove();
  $("br").replaceWith(" ");
  const norm=t=>t.normalize("NFC").replace(/[\u00ad\u200b\u200e\u200f\u2060]/gu,"").replace(/\s+/gu," ").trim();
  // Empty cells and row/column spans are evidence too: moving a value to
  // another weekday can retain the same article text but change the schedule.
  const matrix=$("body").find("table").toArray().map(t=>[norm($(t).find(":scope > caption").text()),$(t).find("tr").toArray()
    .filter(r=>$(r).closest("table")[0]===t).map(r=>$(r).children("td,th").toArray()
      .map(c=>[norm($(c).text()),c.attribs.colspan??"",c.attribs.rowspan??""]))]);
  return createHash("sha256").update(JSON.stringify(matrix)).digest("hex");
}
function need(ok,why){if(!ok)throw Error("Danish January renewal needs review: "+why);}
export function parseDanishJanuaryRenewal(html,source,id) {
  const v=venues.find(x=>x.id===id);
  const date=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(v&&source.url===v.url&&date>=reviewed&&date<=through,"edition");
  const x=reviewedArticleFingerprint(html,v.url);
  need(x.title===v.title&&x.canonical===v.canonical&&x.digest===v.digest&&tableWitness(html)===v.table,"changed official programme "+v.url);
  return programmes[v.key](source);
}
export function danishJanuaryRenewalRoute(facility,now) {
  const v=venues.find(x=>x.id===facility.id);
  if(!v||local.format(now)<reviewed)return;
  return {id:v.id,url:v.url,through,shareEvidence:true,
    matches(f,s) {
      const source=s.sources?.hours;
      if(f.id!==v.id||f.name!==v.name||(f.operator??"")!==v.operator||f.municipalityCode!==v.code||
        f.sections.length!==1||s.id!==v.id||s.name!==v.name||s.website!==v.site||s.address!==v.address||
        !same(s.location,v.location)||s.environment!=="indoor"||f.upcoming||f.hotel||s.closure||s.holidays?.length||s.notices?.length||
        s.memberSwimming||s.nonPublicAccess||s.reservationOnly||s.statusRequired||s.outdoorStatusRequired||
        s.sources?.hoursSupplement||s.sources?.specialHours||source?.url!==v.url||!(Date.parse(source.checkedAt)<=+now))return false;
      if(priorState(s)===v.prior)return true;
      const expected=programmes[v.key](source);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
    },
    parse:parseDanishJanuaryRenewal
  };
}
