// Run in a child so loader restrictions, memory use and timeouts are per photo.
import sharp from "sharp";

const maxBytes = 12 * 1024 * 1024;
const maxPixels = 24_000_000;
const maxJpegPixels = 40_000_000;
sharp.cache(false);
sharp.concurrency(1);
sharp.block({ operation: ["VipsForeignLoad"] });
sharp.unblock({ operation: ["Jpeg", "Png", "Webp", "Nsgif", "Heif"].map(format => "VipsForeignLoad" + format + "Buffer") });

async function readPhoto() {
  const buffers = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > maxBytes) throw new Error("Photo exceeds the size limit");
    buffers.push(chunk);
  }
  return Buffer.concat(buffers);
}

async function encode(input) {
  const source = sharp(input, { limitInputPixels: maxJpegPixels, pages: 1, failOn: "error" });
  const { format, compression, width, height } = await source.metadata();
  if (!["jpeg", "png", "webp", "gif"].includes(format) && !(format === "heif" && compression === "av1")) {
    throw new Error("Unsupported photo format");
  }
  // The old publisher allowed larger JPEGs only when the decoder could downsample
  // both dimensions before loading pixels. Preserve that limit with shrink-on-load.
  if (width * height > maxPixels && (format !== "jpeg" || Math.min(width, height) < 1600)) {
    throw new Error("Photo exceeds the pixel limit");
  }
  return source.autoOrient().resize(400, 300, { fit: "cover", position: "centre", fastShrinkOnLoad: true })
    .webp({ quality: 78, effort: 4 }).toBuffer();
}

try {
  process.stdout.write(await encode(await readPhoto()));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
