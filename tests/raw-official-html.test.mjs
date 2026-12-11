import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { load } from "cheerio";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { randabergTysvaerSources as sources } from "../scripts/norwegian-randaberg-tysvaer.mjs";
import { assertOfficialReplayIsolation,hideOfficialRoot,insertOfficialMarkup,moveOfficialRoot,replaceOfficialHref } from "./helpers/raw-official-html.mjs";

const raw=[
  '<!DOCTYPE HTML><HTML lang=no><HEAD><SCRIPT>const example="</main>";</SCRIPT></HEAD><BODY>',
  "<!-- nearby 🐋 --> <MAIN id='one' DATA-label='A > B'><article id='proof'>Rune &copy;</article>",
  "<a id='fresh' HREF = '/primary?a=1&amp;b=2' data-case='Keep'>Skolerute &amp; plansje</a></MAIN>",
  "<FOOTER id=site><span>© Utgiver</span></FOOTER></BODY></HTML>",
].join("\r\n");
const remark='<aside role="alert">18. desember: Stengt hele dagen.</aside>';

test("insertion at actual raw tags preserves all other bytes and ignores comments or scripts",()=>{
  for(const [anchor,where,expected] of [
    ["main#one","before","<MAIN id='one'"],
    ["main#one","after","</MAIN>"],
    ["main#one","append","</MAIN>"],
    ["footer#site","prepend","<FOOTER id=site>"],
  ]) {
    const changed=insertOfficialMarkup(raw,{anchor,where,markup:remark});
    assert.equal(changed.replace(remark,""),raw);
    assert.equal(changed.indexOf(remark),where==="after"||where==="prepend"
      ?raw.indexOf(expected)+expected.length:raw.indexOf(expected));
  }
  assert.throws(()=>insertOfficialMarkup(raw,{anchor:"main,footer",where:"after",markup:remark}),/exactly one/u);
  assert.throws(()=>insertOfficialMarkup(raw,{anchor:".missing",where:"before",markup:remark}),/exactly one/u);
  assert.throws(()=>insertOfficialMarkup(raw,{anchor:"main",where:"before",markup:" "}),/nonempty/u);
  assert.throws(()=>insertOfficialMarkup(raw,{anchor:"main",where:"near",markup:remark}),/unknown raw HTML placement/u);
  assert.throws(()=>insertOfficialMarkup("<p>without a body tag</p>",{anchor:"body",where:"prepend",markup:remark}),/explicit/u);
});

test("whole proof can be hidden or relocated without rewriting proof content",()=>{
  const proof="<article id='proof'>Rune &copy;</article>";
  const hidden=hideOfficialRoot(raw,{selector:"#proof"});
  assert.equal(hidden,raw.replace(proof,"<article id='proof' hidden>Rune &copy;</article>"));
  const inaccessible=hideOfficialRoot(raw,{selector:"#proof",mode:"aria-hidden"});
  assert.equal(load(inaccessible)("#proof").attr("aria-hidden"),"true");
  const inert=hideOfficialRoot(raw,{selector:"#proof",mode:"inert"});
  assert.equal(inert,raw.replace(proof,"<article id='proof' inert>Rune &copy;</article>"));
  const hiddenAncestor=hideOfficialRoot(raw,{selector:"#proof",mode:"ancestor"});
  assert.equal(hiddenAncestor,raw.replace(proof,"<div hidden>"+proof+"</div>"));
  const relocated=moveOfficialRoot(raw,{selector:"#proof",anchor:"footer",where:"prepend"});
  assert.equal(relocated,raw.replace(proof,"").replace("<FOOTER id=site>","<FOOTER id=site>"+proof));
  const originalAnchor="<a id='fresh' HREF = '/primary?a=1&amp;b=2' data-case='Keep'>Skolerute &amp; plansje</a>";
  assert.equal(moveOfficialRoot(raw,{selector:"#fresh",anchor:"#proof",where:"before"}),
    raw.replace(originalAnchor,"").replace(proof,originalAnchor+proof));
  assert.throws(()=>moveOfficialRoot(raw,{selector:"main",anchor:"#proof",where:"after"}),/outside/u);
  assert.throws(()=>moveOfficialRoot("<main><article>proof</article><aside>next</aside></main>",{selector:"article",anchor:"aside",where:"before"}),/outside/u);
  assert.throws(()=>hideOfficialRoot(hidden,{selector:"#proof"}),/already hidden/u);
  assert.throws(()=>hideOfficialRoot(hiddenAncestor,{selector:"#proof"}),/already hidden/u);
});

test("href-only change preserves link caption, attribute quoting, non-ASCII and every unrelated byte",()=>{
  const updated=replaceOfficialHref(raw,{selector:"#fresh",previousHref:"/primary?a=1&b=2",nextHref:"/ny?år=2026&velte=2"});
  assert.equal(updated,raw.replace("/primary?a=1&amp;b=2","/ny?år=2026&amp;velte=2"));
  assert.equal(load(updated)("#fresh").text(),"Skolerute & plansje");
  assert.equal(load(updated)("#fresh").attr("href"),"/ny?år=2026&velte=2");
  const simple="<a href=/old>Read</a><a href=/other>Other</a>";
  const unquoted=replaceOfficialHref(simple,{selector:'a[href="/old"]',previousHref:"/old",nextHref:"/new?x=3&y=4"});
  assert.equal(unquoted,"<a href=/new?x&#61;3&amp;y&#61;4>Read</a><a href=/other>Other</a>");
  assert.equal(load(unquoted)("a").first().attr("href"),"/new?x=3&y=4");
  const doubleQuoted='<a href="/old">Read</a>';
  assert.equal(replaceOfficialHref(doubleQuoted,{selector:"a",previousHref:"/old",nextHref:'/new?x="&y=1'}),
    '<a href="/new?x=&quot;&amp;y=1">Read</a>');
  assert.throws(()=>replaceOfficialHref(raw,{selector:"#fresh",previousHref:"/unrelated",nextHref:"/new"}),/unexpected/u);
  assert.throws(()=>replaceOfficialHref(raw,{selector:"#fresh",previousHref:"/primary?a=1&b=2",nextHref:"/primary?a=1&b=2"}),/differ/u);
});

test("isolation assertion demands whole prior target and a distinct healthy sibling advance",()=>{
  const past="2026-12-11T12:15:00Z",next="2026-12-11T12:45:00Z";
  const facility=(id,checkedAt)=>({id,sections:[{sources:{hours:{checkedAt}}}]});
  const prior={facilities:[facility("affected",past),facility("sibling",past)]};
  const result={facilities:[facility("affected",past),facility("sibling",next)]};
  const fixed={prior,result,targetId:"affected",siblingId:"sibling",siblingCheckedAt:next};
  assert.doesNotThrow(()=>assertOfficialReplayIsolation(fixed));
  assert.throws(()=>assertOfficialReplayIsolation({...fixed,result:prior}),/healthy sibling/u);
  const damaged=structuredClone(result);
  damaged.facilities[0].sections[0].photos=[];
  assert.throws(()=>assertOfficialReplayIsolation({...fixed,result:damaged}),/entire target/u);
  assert.throws(()=>assertOfficialReplayIsolation({...fixed,result:{facilities:[result.facilities[1]]}}),/expected one venue/u);
  assert.throws(()=>assertOfficialReplayIsolation({...fixed,siblingId:"affected"}),/must differ/u);
});

test("offline native-shaped operator demonstration: lost proof, notices and href-only do not restamp",async()=>{
  const target="no-tysvaertunet-badeanlegg",sibling="no-randaberghallen";
  const at=new Date("2026-12-11T12:20:00Z"),next=new Date("2026-12-11T12:35:00Z");
  const docs=Object.fromEntries(await Promise.all(Object.entries(sources).map(async([key,url])=>
    [url,await readFile(new URL("./fixtures/randaberg-tysvaer-"+key+".html",import.meta.url),"utf8")])));
  const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
  seed.facilities=seed.facilities.filter(f=>f.id===target||f.id===sibling);
  delete seed.cardThumbnails;
  const replay=(snapshot,now,updates={})=>refreshNordicCatalogue(snapshot,{
    now,report(){},
    download:async()=>assert.fail("this replay must use the official in-memory witnesses only"),
    norwegianBrowser:async()=>assert.fail("offline mutation demonstration must not open a browser"),
    fetchImpl:async input=>{
      const url=String(input),body=updates[url]??docs[url];
      assert.ok(body,"unauthorized test fetch: "+url);
      return new Response(body,{headers:{"content-type":"text/html"}});
    },
  });
  const healthy=await replay(seed,at);
  const record=(catalogue,id)=>catalogue.facilities.find(f=>f.id===id);
  for(const id of [target,sibling]) assert.equal(record(healthy,id).sections[0].sources.hours.checkedAt,at.toISOString());

  const official=docs[sources.t], notice="<aside role=alert><h3>27. desember – Tysværtunet badeanlegg</h3>"+
    "<div>Stengt hele dagen.<p>Ta kontakt ved spørsmål.</p></div></aside>";
  const cases=[
    ["whole authorised proof hidden",hideOfficialRoot(official,{selector:"main",mode:"ancestor"})],
    ["whole authorised proof moved to footer",moveOfficialRoot(official,{selector:"main",anchor:"footer",where:"prepend"})],
    ["visible notice immediately before main",insertOfficialMarkup(official,{anchor:"main",where:"before",markup:notice})],
    ["visible notice immediately after main",insertOfficialMarkup(official,{anchor:"main",where:"after",markup:notice})],
    ["visible role=alert at top of footer",insertOfficialMarkup(official,{anchor:"footer",where:"prepend",markup:notice})],
    ["authoritative booking href changed without changing label",replaceOfficialHref(official,{
      selector:'main a[href="https://tysvertunet.kulturhus.no/bad"]',
      previousHref:"https://tysvertunet.kulturhus.no/bad",
      nextHref:"https://tysvertunet.kulturhus.no/replacement",
    })],
  ];
  for(const [description,body] of cases){
    const changed=await replay(healthy,next,{[sources.t]:body});
    try {
      assertOfficialReplayIsolation({prior:healthy,result:changed,targetId:target,siblingId:sibling,siblingCheckedAt:next.toISOString()});
    } catch(error) {
      throw Error(description,{cause:error});
    }
  }
  const hiddenControl=insertOfficialMarkup(official,{anchor:"main",where:"after",markup:"<div hidden>"+notice+"</div>"});
  const allowed=await replay(healthy,next,{[sources.t]:hiddenControl});
  for(const id of [target,sibling]) assert.equal(record(allowed,id).sections[0].sources.hours.checkedAt,next.toISOString());
});
