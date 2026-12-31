import test from "node:test";
import assert from "node:assert/strict";
import {get} from "node:https";
import {load} from "cheerio";
import {hoursFor, plannedSwimWindows} from "../src/availability.ts";
import {danish42Pools, danish42Edition} from "../scripts/danish-42-pool-hours.mjs";

const checkedAt = "2026-12-11T13:00:00.000Z";
const helle = danish42Pools.find(pool => pool.id === "dk-helle-hallen");
const document = body => '<!doctype html><html><head><title>Helle Hallen</title></head><body>'+body+'</body></html>';
const changed = (pool, html, extra) => assert.throws(
  () => pool.parse(html, {url:pool.url, checkedAt}, pool.id, extra), /edition or visible notice changed|holiday programme.+unavailable/u);
const closing = '<article><h3>15. december</h3><div>Ingen offentlig svømning.<p>Ta kontakt ved spørgsmål.</p></div></article>';
const picture = '<aside role="alert"><img src="/blot-en-test.png" alt="Svømmehallen holder lukket 15. december"></aside>';
const redirect = html => {
  const close = new RegExp("</head>","iu");
  assert.match(html,close);
  return html.replace(close,'<meta HTTP-EQUIV="Refresh" content="0;url=/closed/"></head>');
};
const revised = '<article><h3>28. december</h3><div><p>Svømmehallen er åben kl. 12–16.</p></div></article>';
const add = (html, content) => {
  const re = /<\/body>/iu;
  assert.match(html,re);
  return html.replace(re,content+'</body>');
};

test("a plausible but incomplete Helle page is not an authoritative edition", () => {
  changed(helle, document([
    "<h1>Helle Hallen</h1><h2>Åbningstider for offentlig svømning</h2>",
    "<p>Tirsdag kl. 19:00 - 21:00</p><p>Torsdag kl. 19:00 - 21:00</p>",
    "<p>Lørdag kl. 10:00 - 12:00</p><p>Søndag kl. 10:00 - 12:00</p><p>Søndag kl. 14:00 - 16:00</p>",
    "<p>Svømmehallens åbningstider mellem jul og nytår. 24., 26. og 31. dec.: Lukket. 27. 28. 29. &amp; 30. dec.: Åbent alle dage fra 14.00-16.00</p>",
  ].join("")));
});

test("edition evidence ignores only identified non-content volatility and binds head, media, visibility and notices", () => {
  const getDigest = html => danish42Edition(html, helle.url).digest;
  const raw = document('<p>Åbent</p><a href="/cdn-cgi/l/email-protection#abcd">Kontakt</a>'+
    '<input id="aabbccdd_ForgottenEmail" style="margin-bottom:25px;">'+
    '<style>/*wp_block_styles_on_demand_placeholder:aabb*/p{display:block}</style>');
  assert.equal(getDigest(raw),getDigest(raw.replace("aabbccdd_ForgottenEmail","00112233_ForgottenEmail")
    .replace("placeholder:aabb","placeholder:dcba").replace("#abcd","#1234")
    .replace("</body>",'<!-- updated --> <script nonce="rotate">x()</script></body>')));
  for (const change of [closing,picture,revised]) assert.notEqual(getDigest(add(raw,change)),getDigest(raw));
  assert.notEqual(getDigest(raw.replace('<p>', '<p hidden>')),getDigest(raw));
  assert.notEqual(getDigest(raw.replace('<title>Helle Hallen</title>','<title>Replacement Aquatics</title>')),getDigest(raw));
  assert.notEqual(getDigest(raw.replace("</head>",'<link rel="canonical" href="https://example.test/"></head>')),getDigest(raw));
  assert.equal(danish42Edition(redirect(raw),helle.url).redirectsPage,true);
  assert.notEqual(getDigest(raw.replace("/cdn-cgi/l/email-protection#abcd","/other#abcd")),getDigest(raw));
});

test("official supplementary transport refuses Refresh headers and any other final URL", async () => {
  for (const pool of danish42Pools.filter(pool=>pool.extra)) {
    const no = headers => pool.extra({ fetchImpl: async () => new Response("<html></html>", { headers }) });
    await assert.rejects(no({ Refresh:"0;url=/closed/" }), /holiday programme redirects/u);
    let requests = 0;
    await assert.rejects(pool.extra({fetchImpl:async () => {
      requests++;
      return new Response(null,{status:302,headers:{Location:"/closed/"}});
    }}), /unapproved holiday programme destination/u);
    assert.equal(requests,1);
    await assert.rejects(pool.extra({fetchImpl:async () => {
      const replacement = new Response("<html></html>");
      Object.defineProperty(replacement,"url",{value:new URL("/closed/",pool.extraUrl).href});
      return replacement;
    }}), /holiday programme redirects/u);
    assert.equal(await no({ "content-type":"text/html" }),"<html></html>");
  }
});

function nativeText(url, hops = 0) {
  return new Promise((resolve,reject) => {
    const req = get(url,{headers:{"user-agent":"Mozilla/5.0","accept":"text/html"}},response => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location && hops < 4) {
        response.resume();
        resolve(nativeText(new URL(response.headers.location,url).href,hops+1));
        return;
      }
      const chunks = [];
      response.on("data",chunk => chunks.push(chunk));
      response.on("error",reject);
      response.on("end",() => {
        if (response.statusCode !== 200 || !response.headers["content-type"]?.includes("text/html")) {
          reject(new Error(url+": unexpected response "+response.statusCode));
        } else resolve(Buffer.concat(chunks).toString("utf8"));
      });
    });
    req.on("error",reject);
    req.setTimeout(10000,() => req.destroy(new Error(url+": timeout")));
  });
}

test("all exact Danish editions: two real HTTP reads, operational corrections and dates/entry kept in scope", {
  skip: process.env.DK_42_NATIVE !== "1", timeout: 60000,
}, async t => {
  const collected = new Map();
  // Limit requests per authority; some operators rate-limit parallel readings.
  for (const pool of danish42Pools) {
    const pages = [pool.url,...(pool.extraUrl?[pool.extraUrl]:[])];
    const captures = [];
    for (const url of pages) captures.push([await nativeText(url),await nativeText(url)]);
    for (const [index,pair] of captures.entries()) {
      assert.equal(danish42Edition(pair[0],pages[index]).digest,danish42Edition(pair[1],pages[index]).digest,pool.id);
    }
    const [html,extra] = captures.map(pair => pair[0]);
    const source = {url:pool.url,checkedAt};
    const out = pool.parse(html,source,pool.id,extra);
    const gate = out.hours.find(group => group.kind === "entry");
    assert.deepEqual(gate.week,Array(7).fill(null),pool.id);
    for (const group of out.hours) assert.ok(Array.isArray(group.notes),pool.id+":"+group.label);
    assert.ok(out.hours.filter(group => group.kind !== "entry").every(group => group.source === source),pool.id);
    for (const notice of [closing,picture,revised]) changed(pool,add(html,notice),extra);
    changed(pool,redirect(html),extra);
    if (extra) {
      for (const notice of [closing,picture,revised]) changed(pool,html,add(extra,notice));
      changed(pool,html,redirect(extra));
      changed(pool,html,undefined);
      const $ = load(html);
      const link = $('a[href]').filter((_,node) => new URL($(node).attr("href"),pool.url).href===pool.extraUrl);
      assert.ok(link.length,pool.id);
      link.removeAttr("href");
      changed(pool,$.html(),extra);
    }
    t.diagnostic(pool.id);
    collected.set(pool.id,out);
  }
  const exceptions = id => collected.get("dk-"+id).exceptions;
  const group = "Offentlig svømning";
  const publicDec28 = exceptions("helle-hallen").find(row=>row.from==="2026-12-27"&&row.to==="2026-12-30"&&row.label===group);
  assert.deepEqual(publicDec28.intervals,[{start:840,end:960}]);
  assert.ok(exceptions("helle-hallen").some(row=>row.from==="2026-12-27"&&row.label.startsWith("Stilleaften")&&row.unconfirmed));
  assert.ok(exceptions("helle-hallen").some(row=>row.from==="2026-12-24"&&!row.label&&row.intervals.length===0));
  assert.ok(exceptions("helle-hallen").some(row=>row.from==="2026-12-25"&&!row.label&&row.unconfirmed));
  assert.ok(exceptions("braedstrup-svoemmehal").some(row=>row.from==="2026-12-23"&&row.to==="2026-12-26"&&!row.label&&row.intervals.length===0));

  assert.ok(exceptions("struer-svoemmehal").some(row=>row.from==="2026-12-29"&&row.intervals?.some(i=>i.start===1200&&i.restricted)));
  assert.ok(exceptions("sydthy-svoemmebad").some(row=>row.from==="2026-12-18"&&row.intervals?.some(i=>i.end===990)));
  assert.ok(exceptions("sportscenter-danmark").some(row=>row.from==="2026-12-24"&&row.label===group&&row.intervals[0].end===900));
  for (const [id,label,days,intervals] of [
    ["braedstrup-svoemmehal",group,["2026-12-20","2026-12-22","2026-12-28","2026-12-30","2027-01-03","2027-01-04"],[{start:630,end:855}]],
    ["ikast-svoemmecenter",group,["2026-12-22","2026-12-23"],[{start:360,end:465},{start:600,end:1140}]],
    ["ikast-svoemmecenter",group,["2026-12-29","2026-12-30"],[{start:600,end:1140}]],
    ["ikast-svoemmecenter",group,["2027-01-03"],[{start:600,end:1020}]],
    ["grindsted-svoemmehal",group,["2026-12-29","2026-12-30"],[{start:345,end:480},{start:600,end:900}]],
    ["sydthy-svoemmebad","Offentlig svømning i ferieprogrammet",["2026-12-28"],[{start:600,end:990}]],
    ["struer-svoemmehal","Offentlig svømning i ferieprogrammet",["2026-12-29"],[{start:360,end:480}]],
  ]) {
    const section = {...collected.get("dk-"+id),holidays:[]};
    const swim = section.hours.find(row=>row.label===label);
    for (const date of days) {
      const matches = section.exceptions.filter(row=>row.kind==="swim"&&row.label===label&&
        row.intervals?.length&&row.from<=date&&row.to>=date);
      assert.equal(matches.length,1,id+":"+date);
      assert.deepEqual(hoursFor(section,swim,date),intervals,id+":"+date);
      assert.deepEqual(plannedSwimWindows(section,swim,new Date(checkedAt),
        {date,minute:intervals[0].start+5,duration:30}),[],id+":"+date);
    }
  }
});

test("Ikast cache-busting revisions do not lose a reviewed swimming timetable", async () => {
  const { readFile } = await import("node:fs/promises");
  const pool = danish42Pools.find(p => p.id === "dk-ikast-svoemmecenter");
  const html = await readFile(new URL("./fixtures/danish-2026-12-31/ikast.html", import.meta.url), "utf8");
  const extra = await readFile(new URL("./fixtures/danish-2026-12-31/ikast-extra.html", import.meta.url), "utf8");
  const at = { url: pool.url, checkedAt: "2026-12-31T09:00:00.000Z" };
  const expected = pool.parse(html, at, pool.id, extra);
  const rotate = (text, ids) => text.replace(new RegExp("(post-(?:" + ids + ")\\.css\\?ver=)\\d{10}", "gu"), (_match, prefix) => prefix + "1800000000");
  const a = rotate(html, "1492|1324|5561"), b = rotate(extra, "1492|226|5561");
  assert.notEqual(a, html);
  assert.notEqual(b, extra);
  assert.deepEqual(pool.parse(a, at, pool.id, b), expected);
  assert.throws(() => pool.parse(a.replace("post-1324.css", "post-9999.css"), at, pool.id, b), /edition or visible notice changed/u);
  assert.throws(() => pool.parse(add(a, "<p>Svømmehallen holder lukket 31. december</p>"), at, pool.id, b), /edition or visible notice changed/u);
  assert.throws(() => pool.parse(a, at, pool.id, b.replace("post-226.css", "post-9999.css")), /edition or visible notice changed/u);
});
