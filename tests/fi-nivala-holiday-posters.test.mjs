import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {nivalaHolidayPool} from "../scripts/fi-winter-posters-current.mjs";
import {winterDocument} from "../scripts/nordic-winter-document.mjs";
import {parseNivalaPool} from "../scripts/finnish-pool-hours-r2.mjs";
import {finnishPreviousProgramme} from "../scripts/finnish-year-end-hours.mjs";
const url="https://liikunta.nivala.fi/aukioloajat/",hallUrl="https://liikunta.nivala.fi/liikuntakeskus-uikko/uimala/",infoUrl="https://liikunta.nivala.fi/info/",newsUrl="https://liikunta.nivala.fi/aukioloajat-viikoille-52-1/";
const doc=text=>"<title>Uikko</title><main>"+text+"</main>";
const main=doc(`<a href="${infoUrl}">Info</a>
<p>Uimalan aukioloajat</p>
<p>Ma-ti 14.00-21.00</p><p>Ke 8.00-21.00</p><p>To 14.00-21.00</p>
<p>Pe 6.00-20.00</p><p>La 11.00-18.00</p><p>Su 12.00-17.00</p>
<p>Uintiaika loppuu 30min ennen sulkemista!</p>
<p>Kahvion ja kuntosalin aukioloajat</p><p>Ma-Ti 10.00-21.00</p>`);
const hall=doc("<p>Uintiaika päättyy puolituntia ennen varsinaista sulkemisaikaa. Lipunmyynti lopetetaan tunti ennen sulkemisaikaa.</p>");
const info=doc('<a href="'+newsUrl+'">Aukioloajat viikoille 52 – 1</a>');
const imageBase="https://liikunta.nivala.fi/wp-content/uploads/2026/12/",widths=[["300","768","1024","1536","1920"],["300","1024","768","1536","1920"]];
const names=["Uusivuosi-vko53-kuntosali-avattu","Loppiaisviikko-vko1-kuntosali-avattu"];
const variant=(name,width)=>imageBase+name+({"300":"-300x169","768":"-768x432","1024":"-1024x576","1536":"-1536x864","1920":""}[width])+".jpg";
const pictures=names.map((name,i)=>'<img src="'+variant(name,"300")+'" srcset="'+widths[i].map(width=>variant(name,width)+" "+width+"w").join(", ")+'">').join("");
const news=doc('<img src="past.jpg">'+pictures);
const pages={main,hall,info,news},proofs=Object.fromEntries(Object.entries(pages).map(([k,v])=>[k,winterDocument(v).digest]));
const images=names.flatMap((name,i)=>widths[i].map(width=>variant(name,width)));
const hashes=images.map(address=>createHash("sha256").update(address).digest("hex"));
const r=nivalaHolidayPool(proofs,hashes),src={url,checkedAt:"2026-12-31T12:00:00Z"};
test("Nivala confirms only Uimala row, exact closures and special early opening",()=>{
  const result=r.parse(main,src,r.id,{hall,info,news,hashes});
  const day=(date,kind)=>result.exceptions.find(e=>e.from===date&&e.kind===kind);
  for(const date of ["2026-12-31","2027-01-01","2027-01-06"])for(const kind of ["swim","entry"])assert.deepEqual(day(date,kind).intervals,[]);
  assert.deepEqual(day("2027-01-04","swim").intervals,[{start:720,end:1230}]);
  assert.deepEqual(day("2027-01-05","entry").intervals,[{start:720,end:1200}]);
  assert.deepEqual(day("2027-01-08","swim").intervals,[{start:360,end:1170}]);
  assert.equal(day("2027-01-06","swim").source.url,newsUrl);
  const old={...parseNivalaPool(main,src,r.id,hall),sources:{hours:src}};
  assert.equal(finnishPreviousProgramme(old),"d6edfcfb690a73b851d27ebfa87cda804032cefebb1dd67c37f8999b13f4ee6f");
  assert.ok(r.ownsPrevious(old,result,new Date(src.checkedAt)));
  const steady={...result,sources:{hours:src,hoursSupplement:result.hoursSupplement}};
  const later={...src,checkedAt:"2026-12-31T12:30:00Z"};
  assert.ok(r.ownsPrevious(steady,r.parse(main,later,r.id,{hall,info,news,hashes}),new Date(later.checkedAt)));
  old.exceptions.push({from:"2027-01-03",to:"2027-01-03",kind:"swim",intervals:[]});
  assert.equal(r.ownsPrevious(old,result,new Date(src.checkedAt)),false);
});
test("Nivala reader pins all ten responsive variants, rejects changed images and hidden posters",async()=>{
  const fetched=[];
  const fetchImpl=async address=>{const key=address.toString();fetched.push(key);return images.includes(key)?new Response(key,{headers:{"content-type":"image/jpeg"}}):new Response("missing",{status:404});};
  const priorPage=address=>({[url]:main,[hallUrl]:hall,[infoUrl]:info,[newsUrl]:news}[address]);
  const [html,extra]=await r.readPages({fetchImpl,priorPage,canStartSource:()=>true});
  assert.deepEqual(fetched,images);
  assert.ok(r.parse(html,src,r.id,extra));
  const changed=[...hashes];changed[4]="modified";
  assert.throws(()=>r.parse(main,src,r.id,{hall,info,news,hashes:changed}));
  assert.throws(()=>r.parse(main,src,r.id,{hall,info,news:news.replace('srcset=','hidden srcset='),hashes}));
  await assert.rejects(r.readPages({fetchImpl,priorPage,canStartSource:()=>false}));
});
