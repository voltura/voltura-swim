import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchSourceResponse, readSourceResponse, retryAfterMilliseconds, sourceDiagnostic,
  sourceDownloadGroup } from "../scripts/source-response.mjs";
import { gnosjoBrowserSource, salaBrowserSource } from "../scripts/sala-browser-source.mjs";
import { karlskronaBrowserSource } from "../scripts/karlskrona-browser-source.mjs";
import { aminneBrowserSource } from "../scripts/aminne-browser-source.mjs";
import { hotelSpaBrowserSource, kallanRelaxUrl } from "../scripts/hotel-spa-browser-source.mjs";

test("booking aliases share a request group while source redirects remain same-host", async () => {
  const hotel = new URL("https://booking.strandbaden.se/se/standalone-extras");
  assert.equal(sourceDownloadGroup(hotel), "online.bookvisit.com");
  assert.equal(sourceDownloadGroup(new URL("https://boka.granso.se/extras")), "online.bookvisit.com");
  assert.equal(sourceDownloadGroup(new URL("https://boka.himmelsbyspa.se/sv/extras")), "online.bookvisit.com");
  assert.equal(sourceDownloadGroup(new URL("https://boka.lokabrunn.se/sv/extras")), "online.bookvisit.com");
  assert.equal(sourceDownloadGroup(new URL("https://booking.marstrands.se/se/extras")), "online.bookvisit.com");
  assert.equal(sourceDownloadGroup(new URL("https://www.strandbaden.se/dagspa")), "strandbaden.se");
  await assert.rejects(() => fetchSourceResponse(hotel, {}, async () => Response.redirect("https://boka.granso.se/extras")),
    /Unapproved official source destination/);
});

test("source retries read seconds and HTTP dates without shortening the operator's wait", () => {
  const now = Date.parse("2026-12-06T12:00:00Z");
  assert.equal(retryAfterMilliseconds(" 2 ", now), 2_000);
  assert.equal(retryAfterMilliseconds("0", now), 0);
  assert.equal(retryAfterMilliseconds("Sun, 06 Dec 2026 12:00:35 GMT", now), 35_000);
  assert.equal(retryAfterMilliseconds("Sun, 06 Dec 2026 11:59:55 GMT", now), 0);
  assert.equal(retryAfterMilliseconds("unknown", now), undefined);
});

test("hotel spa browser fallback is limited to the reviewed empty application shells", async () => {
  const cloud = "https://www.hotellostersund.se/spa";
  const vida = "https://www.sodraberget.se/";
  const shell = '<head><script type="module" src="/assets/index-test.js"></script></head><body><div id="root"></div></body>';
  const reads = [];
  const read = async (url, { title }) => { reads.push([url, title]); return "<main>Rendered spa</main>"; };
  assert.equal(await hotelSpaBrowserSource(cloud, shell, read), "<main>Rendered spa</main>");
  assert.equal(await hotelSpaBrowserSource(vida, shell, read), "<main>Rendered spa</main>");
  const kallanShell = shell.replace("<body>", "<body><noscript>Enable JavaScript</noscript>");
  assert.equal(await hotelSpaBrowserSource(kallanRelaxUrl, kallanShell, read), "<main>Rendered spa</main>");
  assert.equal(hotelSpaBrowserSource(kallanRelaxUrl + "/upplevelser", kallanShell, read), undefined);
  assert.equal(hotelSpaBrowserSource(kallanRelaxUrl, kallanShell.replace("</body>", "<p>Daggäster är välkomna</p></body>"), read), undefined);
  assert.equal(hotelSpaBrowserSource(cloud + "?view=spa", shell, read), undefined);
  assert.equal(hotelSpaBrowserSource(vida + "spa/", shell, read), undefined);
  assert.equal(hotelSpaBrowserSource(cloud, shell.replace("</div>", "<p>Official amenities</p></div>"), read), undefined);
  assert.equal(hotelSpaBrowserSource(vida, shell.replace("</body>", "<p>Maintenance</p></body>"), read), undefined);
  assert.equal(hotelSpaBrowserSource(cloud, '<div id="root"></div>', read), undefined);
  assert.deepEqual(reads, [[cloud, "Cloud Spa"], [vida, "VIDA Spa"], [kallanRelaxUrl, "Daggäster är välkomna"]]);
});

test("Åminne uses its pinned Chromium reader only for the public activities page after certificate expiry", async () => {
  const url = "https://www.aminnefritid.se/aktiviteter.html";
  const expired = new Error("fetch failed", { cause: { code: "CERT_HAS_EXPIRED" } });
  const wrongName = new Error("fetch failed", { cause: { code: "ERR_TLS_CERT_ALTNAME_INVALID" } });
  const read = async url => url;
  assert.equal(await aminneBrowserSource(url, "text", undefined, expired, read), url);
  assert.equal(aminneBrowserSource(url, "text", "POST", expired, read), undefined);
  assert.equal(aminneBrowserSource(url, "bytes", "GET", expired, read), undefined);
  assert.equal(aminneBrowserSource(url + "?pool=1", "text", "GET", expired, read), undefined);
  assert.equal(aminneBrowserSource(url, "text", "GET", wrongName, read), undefined);
  assert.equal(aminneBrowserSource(new URL("/kontakt.html", url).href, "text", "GET", expired, read), undefined);
});

test("Sala browser fallback only reads reviewed HTML pages after an issuer failure", async () => {
  const url = "https://www.sala.se/info/14135";
  const certificate = new Error("fetch failed", { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } });
  const reads = [];
  const read = async url => { reads.push(url); return "<h2>Öppettider</h2>"; };
  assert.equal(await salaBrowserSource(url, "text", undefined, certificate, read), "<h2>Öppettider</h2>");
  assert.equal(salaBrowserSource(url, "text", "POST", certificate, read), undefined);
  assert.equal(salaBrowserSource(url, "json", "GET", certificate, read), undefined);
  assert.equal(salaBrowserSource(url + "?redirect=1", "text", "GET", certificate, read), undefined);
  assert.equal(salaBrowserSource(url, "text", "GET", new Error("HTTP 403"), read), undefined);
  assert.deepEqual(reads, [url]);
});

test("Karlskrona uses a browser only for exact reviewed public HTML URLs after HTTP 403", async () => {
  const directory = "https://www.karlskrona.se/kultur-fritid-och-turism/idrott-och-motion/simhallar-och-utebad/";
  const hours = directory + "oppettider/";
  const companion = "https://www.karlskrona.se/omsorg-och-stod/funktionsnedsattning/aktiviteter/kompiskortet/";
  const calls = [];
  const read = async (url, heading) => { calls.push([url, heading]); return "<main></main>"; };
  assert.equal(await karlskronaBrowserSource(directory, "text", undefined, 403, read), "<main></main>");
  await karlskronaBrowserSource(hours, "text", "GET", 403, read);
  await karlskronaBrowserSource(companion, "text", "GET", 403, read);
  assert.equal(karlskronaBrowserSource(hours, "text", "POST", 403, read), undefined);
  assert.equal(karlskronaBrowserSource(hours, "json", "GET", 403, read), undefined);
  assert.equal(karlskronaBrowserSource(hours, "text", "GET", 429, read), undefined);
  assert.equal(karlskronaBrowserSource(hours + "?query=1", "text", "GET", 403, read), undefined);
  assert.equal(karlskronaBrowserSource(new URL("/kontakt/", hours).href, "text", "GET", 403, read), undefined);
  assert.deepEqual(calls, [
    [directory, "Simhallar och utebad"],
    [hours, "Öppettider"],
    [companion, "Kompiskortet Karlskrona"],
  ]);
});

test("reads legacy Swedish HTML from the declared encoding", async () => {
  const html = '<meta http-equiv="Content-Type" content="text/html; charset=iso-8859-1"><p>Öppet för bad</p>';
  const bytes = Buffer.from(html, "latin1");
  assert.equal(await readSourceResponse(new Response(bytes, { headers: { "content-type": "text/html" } }), "text"), html);
  const headerOnly = new Response(Buffer.from("Öppet för bad", "latin1"), { headers: { "content-type": "text/html; charset=windows-1252" } });
  assert.equal(await readSourceResponse(headerOnly, "text"), "Öppet för bad");
  const latin9 = new Response(Uint8Array.of(0xd6, 0x20, 0xa4), { headers: { "content-type": "text/html; charset=ISO-8859-15" } });
  assert.equal(await readSourceResponse(latin9, "text"), "Ö €");
  assert.equal(await readSourceResponse(new Response(html), "text"), html);
});

test("official HTTPS redirects can use relative paths and a www alias", async () => {
  const requested = [];
  const response = await fetchSourceResponse("https://example.com/old", {}, async (destination, options) => {
    assert.equal(options.redirect, "manual");
    requested.push(destination.href);
    if (requested.length === 1) return Response.redirect("https://www.example.com/old", 301);
    if (requested.length === 2) return new Response(null, { status: 302, headers: { location: "/hours" } });
    return Response.json({ open: true });
  });
  assert.deepEqual(requested, ["https://example.com/old", "https://www.example.com/old", "https://www.example.com/hours"]);
  assert.deepEqual(await readSourceResponse(response, "json"), { open: true });
});

test("an unreviewed host cannot become the destination of a source request", async () => {
  let requests = 0;
  await assert.rejects(fetchSourceResponse("https://example.com/hours", {}, async () => {
    requests++;
    return Response.redirect("https://other.example/hours");
  }), /Unapproved official source destination/u);
  assert.equal(requests, 1);
});

test("a repeated redirect stops at the loop and omits the query string from diagnostics", async () => {
  const requested = [];
  await assert.rejects(fetchSourceResponse("https://example.com/hours", {}, async destination => {
    requested.push(destination.pathname);
    return new Response(null, { status: 302, headers: {
      location: destination.pathname === "/hours" ? "/check?temporary=value" : "/hours",
    } });
  }), { message: "Official source redirect loop at https://example.com/hours" });
  assert.deepEqual(requested, ["/hours", "/check"]);
});

test("PDF download stops once the decoded size budget is reached", async () => {
  const chunk = new Uint8Array(2_000_001);
  let canceled = false;
  const response = new Response(new ReadableStream({
    pull(controller) { controller.enqueue(chunk); },
    cancel() { canceled = true; },
  }));
  await assert.rejects(readSourceResponse(response, "bytes"), /size limit/u);
  assert.equal(canceled, true);
  assert.deepEqual(await readSourceResponse(new Response(Uint8Array.of(1, 2, 3)), "bytes"), Uint8Array.of(1, 2, 3));
});

test("operator diagnostics stay on one bounded plain text line", () => {
  assert.equal(sourceDiagnostic("Heading\r\nBody\u2028Next"), "Heading  Body Next");
  assert.equal(sourceDiagnostic("x".repeat(900)).length, 400);
});

test("Sollefteå browser fallback is limited to the exact shared municipal GET and observed redirect loop", async () => {
  const { sollefteaBrowserSource: fallback, matchesPoolPage } = await import("../scripts/solleftea-browser-source.mjs");
  const url = "https://www.solleftea.se/uppleva--gora/fritid/bad";
  const error = Error("Official source redirect loop at " + url);
  const read = async () => "Bad";
  assert.equal(await fallback(url,"text",undefined,error,read), "Bad");
  assert.equal(fallback(url,"text","POST",error,read), undefined);
  assert.equal(fallback(url,"json","GET",error,read), undefined);
  assert.equal(fallback(url + "/other","text","GET",error,read), undefined);
  assert.equal(fallback(url,"text","GET",Error("HTTP 403"),read), undefined);
  for (const path of ["bad","oppettider","priser"]) {
    const target = "https://www.solleftea.se/solleftea-aquarena/" + path;
    assert.equal(fallback(target,"text","GET",error,read), undefined);
    assert.equal(await fallback(target,"text","GET",Error("Official source redirect loop at " + target),
      async value => value),target);
    assert.ok(!matchesPoolPage(url,target));
    assert.ok(!matchesPoolPage(target,url));
  }
  assert.ok(matchesPoolPage(url));
  const destination = url + "?TSPD_101_R0=" + "a".repeat(64);
  assert.ok(matchesPoolPage(destination));
  for (const other of [destination + "&other=x", url + "?other=x", url + "/", url.replace("https:", "http:")]) {
    assert.equal(matchesPoolPage(other), false);
  }
});

test("Gnosjö browser fallback is limited to exact reviewed public GETs with missing issuer evidence", async () => {
  const page = "https://www.gnosjo.se/uppleva-och-gora/tollstorpshallen/simhall";
  const issue = new Error("Cannot verify issuer", { cause: { code: "UNABLE_TO_VERIFY_LEAF_SIGNATURE" } });
  const calls = [];
  const read = async url => { calls.push(url); return "<main>Simhall</main>"; };
  for (const url of [page,page+"/simkurser"]) assert.equal(await gnosjoBrowserSource(url,"text","GET",issue,read),"<main>Simhall</main>");
  for (const [url,format,method,error] of [
    [page+"?redirect=1","text","GET",issue], [page+"/not-reviewed","text","GET",issue],
    [page,"json","GET",issue], [page,"text","POST",issue],
    [page,"text","GET",new Error("Expired", {cause:{code:"CERT_HAS_EXPIRED"}})],
    [page,"text","GET",new Error("HTTP 429")],
  ]) assert.equal(gnosjoBrowserSource(url,format,method,error,read),undefined);
  assert.deepEqual(calls,[page,page+"/simkurser"]);
  await assert.rejects(gnosjoBrowserSource(page,"text","GET",issue,async()=>{throw new Error("Unverified browser response");}),/Unverified/u);
});
