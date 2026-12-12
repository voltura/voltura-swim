# Document leads and independent link checks

These tools produce **review leads only**. They do not update opening times, filter values, photographs, evidence timestamps or publication. Confirm the venue, year, dates, admission category and exceptions on the original operator page before adding a rule. OCR can confuse neighbouring cells, dates and prices. A source may be for a gym, private hire or swimming club even if the filename names the right facility.

## Review a single source

Use Node 26 and `npm ci`. Text PDFs use the project's `unpdf` package. There is no remote document converter or AI service. For example, the [Fontanella holiday notice](https://fontanella.fi/wp-content/uploads/2026/11/kylpyla-joulukuu-vuodenvaihde-aukioloajat.pdf) has a readable text layer.

```sh
node scripts/document-review.mjs --url=https://fontanella.fi/wp-content/uploads/2026/11/kylpyla-joulukuu-vuodenvaihde-aukioloajat.pdf --out=reports/fi
```

For a local file, replace `--url` with `--file=PATH --source=PUBLIC_URL`. The latter should be a durable operator page or permanent post. This records the source you supply without downloading it. The CLI distinguishes local files from downloads. Keep photos and reports private. Never pass signed social media URLs or credentials.

The CLI writes JSON to stdout and the latest successful review to `OUT/document-review.json`. Check the command status first. On failure, a prior report may still exist. Review the original if `truncated` is true or a candidate line is ambiguous. Only the first four pages and up to 60 lines per extraction method per page are retained. The `processedAt` field identifies the review attempt, never verification of a fact.

## Local OCR

PNG, JPEG and PDFs without candidate text on a page require Tesseract. Scanned PDFs also require Poppler's `pdftoppm`. Use `--ocr` to check a mixed document whose text layer may omit a timetable image. For Ubuntu, the relevant packages are `tesseract-ocr`, `tesseract-ocr-eng` and `poppler-utils`. Linux native commands run through `/usr/bin/prlimit` from `util-linux`. A user-local installation can set `PATH` and `TESSDATA_PREFIX` for the process. The latter is the directory containing the trained language files. Verify installed languages before selecting them.

```sh
export PATH="$HOME/.local/bin:$PATH"
export TESSDATA_PREFIX="$HOME/.local/share/tessdata"
tesseract --list-langs
node scripts/document-review.mjs --file=media/Voltura-Swim-Poster-A4.pdf --source=https://swim.voltura.se/ --out=reports/ocr-test --ocr --lang=swe+eng
```

Language defaults to `eng`. Other useful language codes include `dan`, `nor`, `swe`, `fin` and `isl`. Use an unprivileged user, keep native libraries patched, and limit input to trusted public operators. Each native process has a 15 second deadline and, on Linux, a 1 GiB address-space cap. The PDF text reader runs separately with a 192 MiB V8 heap setting. The input limit is 12 MiB.

## Process discovery leads

Supply a local JSON file of the following form. Use a persistent private output directory per feed.

```json
{
  "leads": [
    {
      "kind": "documents",
      "url": "https://fontanella.fi/wp-content/uploads/2026/11/kylpyla-joulukuu-vuodenvaihde-aukioloajat.pdf"
    }
  ]
}
```

```sh
node scripts/document-review.mjs --queue=reports/fi/leads.json --out=reports/fi
```

The queue accepts `documents` and `photos` with PDF, PNG or JPEG extensions. It deduplicates by URL after stripping fragments, attempts two sources at most, and favours new documents and timetable-like names. It retries failures after one day and rechecks successes after seven days. The queue is a snapshot of the current feed, so supply the full set of tracked links on each run. A byte change signals a new document to inspect, even if its extracted text appears unchanged.

Inspect `OUT/document-queue.json` for attempts, errors, digest changes, and the first four matching lines per page. The `errors` count includes individual failures even when the queue command succeeds. A failure preserves prior extraction data for reference. Duplicate invocations using the same output directory are blocked by `document-queue.json.lock`. If interrupted, check that the command has stopped before removing a stale lock. The private cache in `OUT/documents/` is keyed by SHA-256, language, forced OCR and extractor version. No original documents are stored. Remove stale cache entries during maintenance or after upgrading OCR models to force extraction on the next download.

## Cross-check public links

The [independent workflow](../.github/workflows/source-link-check.yml) runs daily at 02:23 UTC or on manual dispatch. Reproduce locally with `node scripts/source-link-check.mjs`. It reads only section websites in the six checked-in catalogues, selects up to three per market each UTC day, and contacts each hostname at most once. It records GET response status without reading full bodies. It emits warnings for non-200 responses and network errors without opening issues or altering releases. Compare the exact facility and URL with Lenovo before deciding whether a warning represents a broken source. HTTP 200 alone does not establish correct extraction.

Both network tools use public IPv4 HTTPS on port 443, no query strings or credentials, checked DNS addresses and a 12 second deadline per request. Link checks flag redirects without following them. Document downloads revalidate every redirect up to three hops. Sources requiring IPv6, a session or query parameters need separate investigation.
