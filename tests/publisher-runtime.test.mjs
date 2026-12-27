import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import test from "node:test";
import { load, stringStream } from "cheerio";
import sharp from "sharp";
import { Client } from "ssh2";

const run = promisify(execFile);
const encoder = fileURLToPath(new URL("../deploy/lenovo-refresh/encode-thumbnail.mjs", import.meta.url));

async function thumbnail(bytes) {
  const request = run(process.execPath, [encoder], { encoding: "buffer", timeout: 14_000, maxBuffer: 512_000 });
  request.child.stdin.on("error", () => {});
  request.child.stdin.end(bytes);
  const { stdout } = await request;
  return sharp(stdout);
}

const source = (width = 740, height = 640) => sharp({ create: { width, height, channels: 4, background: { r: 0, g: 128, b: 0, alpha: 0.6 } } });

test("thumbnail encoder accepts the five publisher photo formats, keeps alpha and emits 400 by 300 WebP", async () => {
  for (const format of ["jpeg", "png", "gif", "webp", "avif"]) {
    const result = await thumbnail(await source().toFormat(format).toBuffer());
    const meta = await result.metadata();
    assert.deepEqual([meta.format, meta.width, meta.height], ["webp", 400, 300], format);
    if (format === "png" || format === "webp") {
      assert.equal(meta.hasAlpha, true);
      assert.ok(Math.abs((await result.raw().toBuffer())[3] - 153) <= 1);
    }
  }
});

test("thumbnail encoder rotates before a centred crop and drops private EXIF", async () => {
  const left = await sharp({ create: { width: 300, height: 800, channels: 3, background: "red" } }).png().toBuffer();
  const image = await sharp({ create: { width: 600, height: 800, channels: 3, background: "blue" } })
    .composite([{ input: left, left: 0, top: 0 }]).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const result = await thumbnail(image);
  assert.equal((await result.metadata()).exif, undefined);
  const pixels = await result.removeAlpha().raw().toBuffer();
  assert.ok(pixels[3 * (400 * 30 + 200)] > 220);
  assert.ok(pixels[3 * (400 * 270 + 200) + 2] > 220);
});

test("thumbnail encoder rejects unsupported loaders, corrupt data and downloads over 12 MiB", async () => {
  for (const data of [Buffer.from("not a photo"), Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="5" height="5"/>'),
    await source().tiff().toBuffer(), Buffer.alloc(12 * 1024 * 1024 + 1)]) {
    await assert.rejects(thumbnail(data), error => error.code === 1 && error.stdout?.length === 0);
  }
});

test("large JPEGs can shrink on load but a PNG over the decoded pixel budget is refused", async () => {
  const oversized = source(5000, 4810);
  const jpeg = await thumbnail(await oversized.clone().jpeg().toBuffer());
  assert.equal((await jpeg.metadata()).width, 400);
  const png = await oversized.png().toBuffer();
  await assert.rejects(thumbnail(png), error => error.code === 1 && error.stderr.toString().includes("pixel limit"));
});

test("publisher DOM compatibility handles scoped selectors, siblings, streams and node moves", async () => {
  const markup = '<section><h2>Today</h2><table><tr><td>Lap</td><td>08:00</td></tr></table></section>';
  const streamed = await new Promise((resolve, reject) => {
    const parser = stringStream({}, (error, $) => error ? reject(error) : resolve($));
    parser.write(markup.slice(0, 31));
    parser.end(markup.slice(31));
  });
  for (const $ of [load(markup), streamed]) {
    const row = $("section").find("h2 + table tr:has(td)");
    assert.equal(row.find("td").last().text(), "08:00");
    const cells = row.find("td");
    cells.first().after(cells.last().clone());
    assert.equal(row.children().length, 3);
    assert.equal($("section").find("h2").next().text(), "Lap08:0008:00");
  }
});

test("SFTP publisher client can initialize without optional native builds", () => {
  const client = new Client();
  assert.equal(typeof client.sftp, "function");
  client.end();
});
