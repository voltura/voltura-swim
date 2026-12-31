import {createHash} from "node:crypto";
import {load} from "cheerio";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readSourceResponse} from "./source-response.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";

const from="2026-12-31";
const i=(start,end)=>({start,end}),w=(start,end)=>[i(start,end)],sw=kind=>kind==="swim";
const specs=[
  {
    id:"fi-isonkyron-uimahalli",name:"Uimahalli Pärske",operator:"Isokyrö",code:"152",
    website:"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/",address:"Knaapilantie 8, 61500 ISOKYRÖ",
    url:"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/aukioloajat-ja-maksut/",
    primary:"97a6134b57a425f394a2fa948f29b8762c7c7cb50d239d1f576b79d877278afd",
    news:"https://isokyro.fi/hyvinvointi-ja-vapaa-aika/vapaa-aika/uimahalli-parske/ajankohtaista/",
    supplementary:"bb24428ac2a0d571e317c68024545a2b20714d45c2c078bd8fbb7b31783cb46a",
    old:"e8a9c09a6603c89116e1c0abc91db024d6b86c630e24d9561518dd3756479b1c",through:"2027-01-31",
    images:[
      // New December 23 sauna poster is past-only and contradicts the
      // earlier day's promotional text. Do not copy either backward.
      ["https://isokyro.fi/images/kuvapankki/medium/joulusauna-2026_13856.jpg","8b2f0de6b0d0a5e528b7c7f14c3c0ab43b017d97adcc770df3065353440de5c8","jpeg"],
      ["https://isokyro.fi/images/kuvapankki/large/joulu-ja-vuodenvaihde-2026_13853.jpg","fc8d5b7a3af073e89a2ad325d003a2a69ccc3b1801c4dc3329e2c4da077e4aa6","jpeg"],
    ],
    scope:"main",
    week:kind=>sw(kind)?[w(780,1200),w(780,1050),[i(360,510),i(780,1200)],w(780,1200),w(900,1200),w(600,930),[]]:
      [w(780,1170),w(780,1050),[i(360,480),i(780,1170)],w(780,1170),w(900,1170),w(600,900),[]],
    changes:[
      ["2026-12-31","2027-01-03",[],[]],
      ["2027-01-05","2027-01-05",w(780,1050),w(780,1050)],
      ["2027-01-06","2027-01-06",[],[]],
    ],
    notes:["Jos päivisin on ryhmiä, yleisölle avataan viimeistään klo 15."]
  },
  {
    id:"fi-haapaveden-uimahalli",name:"Haapaveden uimahalli",operator:"Haapavesi",code:"071",
    website:"https://haapavesi.fi/uimahalli",address:"Urheilutie 56, 86600 Haapavesi",url:"https://haapavesi.fi/uimahalli",
    primary:"00e1504ee95b4e899f94256429d4f51fc8569c9a10ce3c042e3c16c4192f0266",
    alternate:"846b0ff447eec75c945513589b8853bea52f4a00e3d2d3f0340d127dfdb75d4e",
    old:"5420d0bbdaece4cc28c14a7d829f5d714e885f12a444588fba65d84764c2fb68",through:"2027-04-04",
    images:[
      ["https://haapavesi.fi/sites/default/files/joulu%20uh%20-26.png","8ea77f2f809c3ee02c7500d34e88070a456537dac191534e6bf65576c2a1f30b","png"],
      ["https://haapavesi.fi/sites/default/files/Uimahalli%20avoinna%20seuraavina%20sunnuntaina%20-26-27.png","8d33bdad392a533966cd05118c464ea5a2dcbb9d0790a1c9cc2d6cfe3f6ef667","png"],
    ],
    scope:".main-content",
    week:kind=>sw(kind)?[w(840,1260),[i(420,510),i(840,1260)],w(840,1260),[i(420,510),i(780,1260)],w(840,1260),w(720,1020),[]]:
      [w(840,1230),w(840,1230),w(840,1230),w(780,1230),w(840,1230),w(720,990),[]],
    changes:[
      ["2026-12-31","2026-12-31",w(420,1020),null],["2027-01-01","2027-01-01",[],[]],
      ["2027-01-02","2027-01-03",w(720,1020),w(720,990)],["2027-01-04","2027-01-04",w(840,1260),w(840,1230)],
      ["2027-01-05","2027-01-05",w(420,1020),null],["2027-01-06","2027-01-06",[],[]],
      ["2027-02-07","2027-02-07",w(720,1020),w(720,990)],["2027-03-07","2027-03-07",w(720,1020),w(720,990)],
      ["2027-03-26","2027-03-26",null,null],["2027-03-29","2027-03-29",null,null],["2027-04-04","2027-04-04",w(720,1020),w(720,990)],
    ],
    notes:["Uintiaika peseytymisineen ja pukeutumisineen on 2 tuntia. Terapia-altaassa voi olla yksittäisiä varauksia yleisövuorolla."],
  }
];
function needed(ok,part){if(!ok)throw Error("Current Finnish holiday poster needs review: "+part);}
function programme(spec,source){
  const kinds=["swim","entry"];
  return {
    hours:kinds.map(kind=>({...hoursEntry(sw(kind)?"Yleisöuinti":"Lipunmyynti",kind,spec.week(kind),from,spec.through,source),notes:sw(kind)?spec.notes:[]})),
    exceptions:spec.changes.flatMap(([from,to,pool,tickets])=>kinds.map(kind=>{
      const intervals=sw(kind)?pool:tickets;
      return {from,to,kind,...(intervals===null?{unconfirmed:true}:{intervals})};
    })),
    hoursSupplement:{url:spec.news??spec.images[0][0],checkedAt:source.checkedAt}
  };
}
function linked(spec,html) {
  const $=load(html),scope=$(spec.scope);
  needed(scope.length===1&&!$("[role=alert],meta[http-equiv=refresh i]").length,"document structure");
  const visible="script,style,noscript,template,nav,footer,svg,[hidden],[inert],[aria-hidden=true i],[style*='display:none'],[style*='display: none'],[style*='visibility:hidden']";
  const urls=scope.find("img[src]").toArray().filter(node=>!$(node).closest(visible).length).map(node=>{
    const src=$(node).attr("src"),alt=$(node).attr("alt")??"";
    // These are the existing unrelated payment/logo pictures on Haapavesi's
    // price list. Do not include foreign search URLs or embedded data in tests.
    if(!spec.news && src.startsWith("data:image/") && alt==="mobilepay-logo | Saalem")return undefined;
    const address=new URL(src,spec.news??spec.url);
    if(!spec.news && address.origin===new URL(spec.url).origin && /\/(?:SAUNALIPPU|Edenred_logo_RGB_red)\.png$/u.test(address.pathname))return undefined;
    if(spec.id==="fi-haapaveden-uimahalli" && address.href==="https://haapavesi.fi/sites/default/files/e-passi%20logo_0.jpg" && alt==="")return undefined;
    if(!spec.news && ["www.rovaniemi.fi","encrypted-tbn0.gstatic.com"].includes(address.hostname) &&
        alt==="Kuvahaun tulos haulle TICKET VIRIKE KORTTI")return undefined;
    return address.href;
  }).filter(Boolean);
  const actual=[...new Set(urls)].sort(),expected=spec.images.map(([address])=>address).sort();
  needed(JSON.stringify(actual)===JSON.stringify(expected),"linked operating posters");
}
export async function imageDigest(address,type,fetchImpl) {
  const r=await fetchImpl(new URL(address),{redirect:"manual",headers:{"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"},signal:AbortSignal.timeout(16000)});
  if(r.status!==200||!new RegExp("^image/"+type+"(?:;|$)","iu").test(r.headers.get("content-type")??"")||r.url&&r.url!==address){
    await r.body?.cancel();throw Error("Current Finnish operating poster response changed");
  }
  return createHash("sha256").update(await readSourceResponse(r,"bytes")).digest("hex");
}
export function winterPostersCurrentRoute(original,now) {
  const spec=original&&specs.find(x=>x.id===original.id);
  if(!spec||dateIn({checkedAt:now})<from)return original;
  const {id,url,news,through}=spec,extraUrl=news??spec.images[0][0];
  return {id,url,through,extraUrl,reviewedFrom:from,
    matches(f,s) {
      return f.id===id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode===spec.code&&f.sections.length===1&&
        s.id===id&&s.name===spec.name&&s.website===spec.website&&s.address===spec.address&&s.environment==="indoor"&&
        s.sources?.hours?.url===url&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure;
    },
    async readPages({fetchImpl,canStartSource,priorPage}){
      const read=async address=>{const cached=await priorPage?.(address);if(typeof cached==="string")return cached;if(!canStartSource())throw Error("Finnish image edition article deferred");return fetchNordicSource(address,{fetchImpl});};
      const article=await read(url),other=news?await read(news):article;
      // Do not fetch unreviewed URLs or old detached posters.
      linked(spec,other);
      const hashes=[];
      for(const [address,_hash,type] of spec.images){
        if(!canStartSource())throw Error("Finnish image edition proof deferred");
        hashes.push(await imageDigest(address,type,fetchImpl));
      }
      return [article,{news:news?other:undefined,hashes}];
    },
    parse(html,source,key,proof) {
      const day=dateIn(source);
      needed(key===id&&source.url===url&&day>=from&&day<=through,"venue or date");
      needed([spec.primary,spec.alternate].includes(reviewedArticleFingerprint(html,url).digest)&&
        (!news||reviewedArticleFingerprint(proof?.news,news).digest===spec.supplementary),"operator article");
      linked(spec,news?proof.news:html);
      needed(JSON.stringify(proof?.hashes)===JSON.stringify(spec.images.map(x=>x[1])),"poster bytes");
      return programme(spec,source);
    },
    ownsPrevious(s,result,now) {
      const source=s.sources?.hours,supplement=s.sources?.hoursSupplement;
      if(s.closure||s.holidays?.length||s.sources?.specialHours||source?.url!==url||
         !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+new Date(now)||
         s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==source.checkedAt))return false;
      const prior=finnishPreviousProgramme(s);
      return prior===spec.old&&(news?supplement?.url===news&&supplement.checkedAt===source.checkedAt:!supplement) ||
        prior===finnishPreviousProgramme(result)&&supplement?.url===extraUrl&&supplement.checkedAt===source.checkedAt;
    },
  };
}
