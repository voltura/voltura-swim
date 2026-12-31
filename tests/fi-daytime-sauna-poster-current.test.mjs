import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {saunaHours,saunaDocument,saunaTimetableKey} from "../scripts/fi-sauna-hours.mjs";
import {saunaReviews} from "../scripts/fi-reviewed-sauna-hours.mjs";
import {maskuSaunaHours,maskuSaunaWithProof} from "../scripts/fi-masku-sauna-hours.mjs";
import {hoursFor} from "../src/availability.ts";
const stamp="2026-12-31T12:00:00Z";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const window=(start,end)=>({start,end});

test("Masku authenticates both visible poster image variants before confirming New Year's Eve",async()=>{
  const url=maskuSaunaHours.url,articleUrl=maskuSaunaHours.extraUrl,ordinaryUrl=url+"seura/aukioloajat-ja-osoite/";
  const full=url+"wp-content/uploads/2026/11/Joulukuun-tiedoteV3.png",thumb=url+"wp-content/uploads/2026/11/Joulukuun-tiedoteV3-215x300.png";
  const home='<title>Club</title><main><a href="'+articleUrl+'">Joulukuun aukioloajat</a></main>';
  const article='<title>December</title><main><article><h1>December</h1><img src="'+thumb+'" srcset="'+thumb+' 215w, '+full+' 601w"></article></main>';
  const ordinary="<title>Season</title><main>October to April</main>";
  const bytes=[Buffer.from("synthetic thumb"),Buffer.from("synthetic full poster")];
  const facility=structuredClone(seed.facilities.find(f=>f.id===maskuSaunaHours.id)),s=facility.sections[0];
  const review={id:facility.id,code:facility.municipalityCode,name:facility.name,environment:s.environment,url,
    proof:saunaDocument(home).digest,prior:saunaTimetableKey(s),through:"2027-04-30",
    supplement:{url:articleUrl,proof:saunaDocument(article).digest},
    sessions:[{label:"Sauna ja avantouinti",times:"- 14.30-20 - 14.30-20 - - 14.30-20",notes:[]}],
    changes:{"2026-12-31":"14.30-20","2027-01-01":"?","2027-01-06":"?"}};
  const pool=maskuSaunaWithProof(review,bytes.map(hash),saunaDocument(ordinary).digest),source={url,checkedAt:stamp};
  const pages=new Map([[url,home],[articleUrl,article],[ordinaryUrl,ordinary]]);
  const fetchImpl=async address=>{
    if(pages.has(String(address)))return new Response(pages.get(String(address)),{headers:{"content-type":"text/html"}});
    if(String(address)===thumb||String(address)===full)return new Response(String(address)===thumb?bytes[0]:bytes[1],
      {headers:{"content-type":"image/png"}});
    return new Response("",{status:404});
  };
  const [html,proof]=await pool.readPages({fetchImpl,canStartSource:()=>true});
  assert.equal(maskuSaunaHours.matches(facility,s),true);
  const result=pool.parse(html,source,facility.id,proof);
  assert.deepEqual(result.exceptions.find(e=>e.from==="2026-12-31").intervals,[window(870,1200)]);
  assert.ok(result.exceptions.find(e=>e.from==="2027-01-01").unconfirmed);
  assert.equal(pool.ownsPrevious(s,result,new Date(stamp)),true);
  assert.throws(()=>pool.parse(html,source,facility.id,{...proof,hashes:[proof.hashes[0],"changed"]}));
  assert.throws(()=>pool.parse(html,source,facility.id,{...proof,article:article.replace("<img","<img hidden")}));
  assert.throws(()=>pool.parse(html,source,facility.id,{...proof,article:article.replace(full,full+"?changed")}));
  const altered=await pool.readPages({canStartSource:()=>true,fetchImpl:async address=>String(address)===thumb
    ?new Response("changed",{headers:{"content-type":"image/png"}}):fetchImpl(address)});
  assert.throws(()=>pool.parse(altered[0],source,facility.id,altered[1]));
  await assert.rejects(pool.readPages({fetchImpl,canStartSource:()=>false}),/deferred/);
});

test("Kaarna uses the sauna footer and explicitly reserved holiday shifts, not restaurant hours",()=>{
  const review=saunaReviews.find(x=>x.id==="fi-saunaravintola-kaarna-kaarina");
  const html='<title>Kaarna</title><link rel="canonical" href="'+review.url+'"><main>Public sauna</main><footer><span class="elementor-icon-list-text">SAUNA<b>Aukioloajat:</b>Sauna hours</span><span class="elementor-icon-list-text">RAVINTOLA Aukioloajat:restaurant</span></footer>';
  const extra="<title>Holiday</title><main>UiKaan sessions</main>";
  const pool=saunaHours({...review,proof:saunaDocument(html,review).digest,supplement:{...review.supplement,proof:saunaDocument(extra).digest}});
  const source={url:review.url,checkedAt:stamp},result=pool.parse(html,source,review.id,extra);
  const rows=(label,date)=>hoursFor(result,result.hours.find(h=>h.label===label),date,"fi");
  assert.equal(rows("Kaarnan yleinen sauna","2026-12-31"),null);
  assert.equal(rows("Kaarnan yleinen sauna","2027-01-03"),null);
  assert.deepEqual(rows("UiKaan valvottu saunavuoro","2027-01-03"),[{start:540,end:780,restricted:true,note:"Varaus vaaditaan"}]);
  assert.deepEqual(rows("UiKaan valvottu saunavuoro","2027-01-04"),[{start:960,end:1200,restricted:true,note:"Varaus vaaditaan"}]);
  assert.equal(rows("Kaarnan yleinen sauna","2027-01-06"),null);
  assert.deepEqual(rows("Kaarnan yleinen sauna","2027-01-08"),[window(660,1380)]);
  assert.throws(()=>pool.parse(html.replace("<footer>","<footer hidden>"),source,review.id,extra));
  assert.throws(()=>pool.parse(html.replace("Sauna hours","Sauna closed"),source,review.id,extra));
  assert.throws(()=>pool.parse(html,source,review.id,extra.replace("sessions","cancelled")));
});
