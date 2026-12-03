import assert from "node:assert/strict";
import test from "node:test";
import { decodeStream, loadBuffer } from "cheerio";

test("the timetable HTML decoder reads Swedish Windows-1252 in buffers and streams", async () => {
  const name = "Bålsta simhall – öppettider";
  const bytes = Buffer.from("<p>Bålsta simhall \x96 öppettider</p>", "latin1");
  assert.equal(loadBuffer(bytes)("p").text(), name);
  const streamed = await new Promise((resolve, reject) => {
    const stream = decodeStream({}, (error, $) => error ? reject(error) : resolve($("p").text()));
    stream.end(bytes);
  });
  assert.equal(streamed, name);
});
