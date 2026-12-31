import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { vordingborgTicketPage,applyVordingborgTicket } from "../scripts/danish-vordingborg-ticket.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id==="dk-dgi-huset-vordingborg");
const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
const before="2026-12-31T22:59:59Z",start="2026-12-31T23:00:00Z";
const page=vordingborgTicketPage("dk",current,start,false);
const pdf="https://dgihusetvordingborg.dk/wp-content/uploads/Prisoversigt-til-receptionen-fra-1.-januar-2027.pdf";
const html=readFileSync(new URL("./fixtures/vordingborg-ticket-2027.html",import.meta.url),"utf8");
const bytes=readFileSync(new URL("./fixtures/vordingborg-ticket-2027.pdf",import.meta.url));
const pages=new Map([[page.url,html],[pdf,bytes]]);
const fetcher=p=>async address=>{
  if(!p.has(address))throw Error("unrelated");
  return Object.defineProperty(new Response(p.get(address),{headers:{"content-type":address===pdf?"application/pdf":"text/html"}}),"url",{value:address});
};
const run=(input,p,now)=>refreshNordicCatalogue(input,{reviewedSeed:snapshot,now:new Date(now),report:()=>{},
  download:async address=>{if(p.has(address))return p.get(address);throw Error("unrelated fixture");},
  fetchImpl:fetcher(p),
});
test("Vordingborg 2027 tariff becomes eligible at Copenhagen midnight, independent of pool hours",async()=>{
  assert.equal(vordingborgTicketPage("dk",current,before,false),undefined);
  assert.equal(vordingborgTicketPage("dk",current, "2027-12-30T23:00:00Z",false),undefined);
  const old=await run(snapshot,pages,before);
  assert.equal(old.facilities[0].sections[0].admission,undefined);
  const result=await run(snapshot,pages,start),f=result.facilities[0],s=f.sections[0],offer=s.admission[0];
  assert.equal(offer.url,pdf);
  assert.equal(offer.checkedAt,new Date(start).toISOString());
  assert.deepEqual(offer.prices,["Voksen 25–66 år 70 kr.","Ung 15–24 år, 67+ år eller førtidspensionist 60 kr.","Barn 4–14 år 40 kr.","Barn 0–3 år gratis"]);
  assert.deepEqual(s.hours,current.sections[0].hours);
  assert.equal(vordingborgTicketPage("dk",f,"2026-12-31T23:01:00Z",false),undefined);
  const next="2027-01-01T11:00:00Z";
  const changed=await run(result,new Map([[page.url,html],[pdf,Buffer.alloc(10)]]),next);
  assert.deepEqual(changed.facilities[0].sections[0].admission,s.admission);
  const refreshed=await run(result,pages,next);
  assert.equal(refreshed.facilities[0].sections[0].admission[0].checkedAt,new Date(next).toISOString());
  const independent=structuredClone(f);independent.sections[0].admission[0].prices=["Voksen 99 kr."];
  assert.equal(vordingborgTicketPage("dk",independent,next,true),undefined);
});
test("Vordingborg ticket rejects a hidden or replaced document and validates the source budget",async()=>{
  await assert.rejects(page.readDocument(page.url,fetcher(new Map([[page.url,html.replace("Printvenlig oversigt","Anden oversigt")],[pdf,bytes]]))));
  const unavailable=vordingborgTicketPage("dk",current,start,false,()=>false);
  await assert.rejects(unavailable.readDocument(page.url,fetcher(pages)));
  assert.throws(()=>applyVordingborgTicket(page,structuredClone(current.sections[0]),"wrong",start));
  const digest=await page.readDocument(page.url,fetcher(pages));
  assert.throws(()=>applyVordingborgTicket(page,structuredClone(current.sections[0]),digest,before));
});
