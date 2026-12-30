import { createHash } from "node:crypto";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const maxBytes = 10_000_000;

export async function fetchSwimProgramme(url, fetchImpl) {
  const response = await fetchSourceResponse(url, {
    headers: { accept: "application/pdf" }, signal: AbortSignal.timeout(15000),
  }, (destination, options) => fetchImpl(destination.href, options));
  if (response.status !== 200 || response.url !== url ||
      !/^application\/pdf(?:\s*;|$)/iu.test(response.headers.get("content-type") ?? "") ||
      Number(response.headers.get("content-length")) > maxBytes) {
    await response.body?.cancel();
    throw new Error(`Unverified swimming programme PDF (HTTP ${response.status})`);
  }
  return readSourceResponse(response, "bytes");
}

// The club publishes one table per pool in a single document. Compare the
// complete reviewed edition before opening it, including date and venue text,
// any images, footnotes, page boundaries and cancellations.
export async function swimProgrammeArticle(bytes, url, expectedDigest) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > maxBytes ||
      new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") {
    throw new Error("Invalid swimming programme PDF");
  }
  const digest = createHash("sha256").update(url).update("\n").update(bytes).digest("hex");
  if (digest !== expectedDigest) throw new Error("Swimming programme changed. Review the venues and dates.");
  const { getDocumentProxy } = await import("unpdf");
  const document = await getDocumentProxy(new Uint8Array(bytes), { verbosity: 0, isEvalSupported: false });
  try {
    if (document.numPages > 24) throw new Error("Too many swimming programme pages");
    const pages = [];
    for (let i = 1; i <= document.numPages; i++) {
      const page = await document.getPage(i);
      const { items } = await page.getTextContent();
      const lines = items.filter(item => item.str?.trim()).map(item => item.str.trim().normalize("NFC"));
      pages.push(lines.map(line => `${i} · ${line}`).join("\n"));
    }
    return { digest, text: pages.join("\n") };
  } finally {
    await document.loadingTask.destroy();
  }
}
