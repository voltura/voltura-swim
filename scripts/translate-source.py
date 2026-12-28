"""Publish exact-source translations without changing the imported catalogue."""

import hashlib
import json
import os
import re
import shutil
import subprocess
import unicodedata
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.environ.get("SWIM_DATA_DIR", ROOT / "public" / "data"))
OUTPUT = DATA / "source-text"
CACHE = Path(os.environ.get("SWIM_TRANSLATOR_CACHE", Path.home() / ".cache" / "voltura-swim-translation"))
PREVIOUS = os.environ.get("SWIM_PREVIOUS_TRANSLATIONS", "").rstrip("/")
LANGUAGES = {
    "en": "en", "da": "da", "de": "de", "es": "es", "fi": "fi", "fr": "fr", "is": "is", "it": "it",
    "ja": "ja", "nb": "no", "nl": "nl", "pl": "pl", "pt-BR": "pt", "pt-PT": "pt", "zh-TW": "zh",
}
SMALL = "https://huggingface.co/solavr/small100-ctranslate2-int8/resolve/3c5af8e17d5c4f35bda849b7ffceaa1dfc62eb84"
SMALL_FILES = {
    "config.json": "72901fbd8abd89fb5cf4a388f26fc681f5c4c58a1e1a88b30b879f107270e7ee",
    "model.bin": "24e8b51720b7267cfd8faacedce50128bf11c4327f039632a494deb5e1c421f6",
    "sentencepiece.bpe.model": "d8f7c76ed2a5e0822be39f0a4f95a55eb19c78f4593ce609e2edbc2aea4d380a",
    "shared_vocabulary.json": "18916ac68f9ac8fbd5250ca603dcb3861aac8672924d93a8dadc82eb3147f941",
}
ICELANDIC = "https://huggingface.co/skaldrim/opus-mt-is-en-ct2-int8/resolve/37d8c689bfe10ee1e95ea6b43086e8889da9f921/opus-mt-en-is"
ICELANDIC_FILES = {
    "config.json": ("sha1", "5875dd832fcb028f0f3b82c552832c5187d45d2a"),
    "model.bin": ("sha256", "64e71f478f3a1a452432b61bffd2d377f4b291336f98262e44bfb28c5b7408cb"),
    "shared_vocabulary.json": ("sha1", "aef1fada1b71552b801f73a94d29dbfb7f781fa1"),
    "source.spm": ("sha256", "cf04fafafad3d4083e96c1fd9754935024655815036c80894d7c399fdf961a5a"),
    "target.spm": ("sha256", "3ef9559dfe62e807d53f9c8505d9b4d530a32c15f28959bc11518d8930b70366"),
}
ENGINE = "small100-3c5af8e+opus-is-37d8c68.3"
TIME = re.compile(r"(?<!\d)([01]?\d|2[0-3]|24(?=[:.]00))([:.])([0-5]\d)(?!\d)")
# A pool depth expressed as 12.50 m is a decimal, not an opening time.
METRIC = re.compile(r"(?<!\d)(\d+)\.(\d+)(?=[ \t-]*(?:m(?:eter|etre|etro)?s?\b|米|公尺|メートル))", re.IGNORECASE)
DECIMAL = re.compile(r"(?<!\d)(\d+)[.,](\d+)")
WEB_LINK = re.compile(r"https?://[^\s<>\"]+", re.IGNORECASE)
EMAIL = re.compile(r"(?<![\w.%+'-])[\w.%+'-]+@[\w-]+(?:\.[\w-]+)+")
PHONE = re.compile(r"(?<![\d:.])0\d{1,3}[ \u00a0\u202f]*[-–][ \u00a0\u202f]*\d(?:[ \u00a0\u202f]?\d){4,7}(?!\d)")
# Some untranslated tokens and dictionary annotations survive model decoding.
# Do not promote them to the next immutable release via the reuse cache.
MODEL_ARTIFACT = re.compile(
    r"⁇|�|(?i:zxq(?:place|\b))|\.\s*kgm\b|\w(?:Name|Comment|star name|City (?:name|in))\b"
)


def verify(path, algorithm, expected):
    with path.open("rb") as file:
        if algorithm == "sha1":  # The pinned Git blob ID includes the object header.
            digest = hashlib.sha1(f"blob {path.stat().st_size}\0".encode() + file.read())
        else:
            digest = hashlib.file_digest(file, "sha256")
    return digest.hexdigest() == expected


def model_files(name, origin, files):
    directory = CACHE / name
    directory.mkdir(parents=True, exist_ok=True)
    for filename, (algorithm, expected) in files.items():
        path = directory / filename
        if path.exists() and verify(path, algorithm, expected):
            continue
        temporary = directory / (filename + ".part")
        try:
            with urlopen(f"{origin}/{filename}", timeout=45) as response, temporary.open("wb") as file:
                shutil.copyfileobj(response, file)
            if not verify(temporary, algorithm, expected):
                raise ValueError(f"Unexpected digest for {name}/{filename}")
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)
    return directory


def number_facts(text):
    text = unicodedata.normalize("NFKC", text)
    # Avoid converting an unbounded digit run from a source to a Python int.
    return Counter("".join(str(unicodedata.decimal(c)) for c in number).lstrip("0") or "0"
                   for number in re.findall(r"\d+", text))


def measurements(text):
    text = unicodedata.normalize("NFKC", text)
    text = METRIC.sub(r"\1,\2", text)
    # Reordering a start and end can change admission even when every digit
    # survives. Fractions also need their original leading zeroes.
    times = [(int(hr), int(minute)) for hr, _, minute in TIME.findall(text)]
    decimals = Counter(DECIMAL.findall(TIME.sub(" ", text)))
    return times, decimals


def digits(phone):
    return "".join(char for char in phone if char.isdecimal())


def contacts(text):
    links = [url.rstrip(".,;:!?。！？") for url in WEB_LINK.findall(text)]
    emails = EMAIL.findall(text) if "@" in text else []
    phones = PHONE.findall(text)
    return links, emails, phones


def validates(item, copy):
    original = item["text"]
    if not copy.strip() or len(copy) > max(160, len(original) * 4) or MODEL_ARTIFACT.search(copy):
        return False
    if number_facts(copy) != number_facts(original):
        return False
    if measurements(original) != measurements(copy):
        return False
    if any(name.casefold() not in copy.casefold() for name in item["names"]):
        return False
    links, emails, phones = contacts(original)
    new_links, new_emails, new_phones = contacts(copy)
    return (Counter(links) == Counter(new_links) and Counter(emails) == Counter(new_emails)
            and Counter(digits(phone) for phone in phones) == Counter(digits(phone) for phone in new_phones))


def protect_facts(item, text):
    links, emails, phones = contacts(text)
    terms = sorted({*item["names"], *links, *emails, *phones, *(match[0] for match in TIME.finditer(text))},
                   key=len, reverse=True)
    if not terms:
        return text, {}
    pattern = re.compile("|".join(re.escape(term) for term in terms), re.IGNORECASE)
    values = {}

    def replace(match):
        # Restoration is case-insensitive, so the token after Z must be
        # AA. Incrementing a code point eventually reuses A as lowercase a.
        index, suffix = len(values) + 1, ""
        while index:
            index, letter = divmod(index - 1, 26)
            suffix = chr(ord("A") + letter) + suffix
        token = f"ZXQPLACE{suffix}ZXQ"
        values[token] = match[0]
        return token

    return pattern.sub(replace, text), values


def restore_facts(text, values):
    for token, value in values.items():
        if len(re.findall(re.escape(token), text, flags=re.IGNORECASE)) != 1:
            return ""
        text = re.sub(re.escape(token), lambda _: value, text, flags=re.IGNORECASE)
    return text


def write_catalogue(locale, texts, rejected):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    filename = OUTPUT / f"{locale}.v1.json"
    temporary = filename.with_suffix(".tmp")
    temporary.write_text(json.dumps({
        "version": 1, "locale": locale, "engine": ENGINE, "texts": texts, "rejected": sorted(rejected)
    }, ensure_ascii=False, separators=(",", ":"), sort_keys=True), encoding="utf-8")
    temporary.replace(filename)


def read_prior(locale):
    filename = f"{locale}.v1.json"
    candidates = []
    if PREVIOUS:
        try:
            with urlopen(f"{PREVIOUS}/data/source-text/{filename}", timeout=8) as response:
                candidates.append(json.load(response))
        except (OSError, ValueError):
            pass
    try:
        candidates.append(json.loads((OUTPUT / filename).read_text(encoding="utf-8")))
    except (OSError, ValueError):
        pass
    for data in candidates:
        if (isinstance(data, dict) and data.get("version") == 1 and data.get("engine") == ENGINE
                and data.get("locale") == locale and isinstance(data.get("texts"), dict)
                and isinstance(data.get("rejected", []), list)
                and all(isinstance(item, str) for item in data.get("rejected", []))):
            return data["texts"], set(data.get("rejected", []))
    return {}, set()


def postprocess(copy, locale, traditional):
    # Apply regional vocabulary using whole words so that names remain untouched.
    changes = {
        "pt-BR": {"bilheteira": "bilheteria", "fato de banho": "traje de banho"},
        "pt-PT": {"bilheteria": "bilheteira", "maiô": "fato de banho", "vestiário": "balneário", "vestiários": "balneários",
                  "em uma": "numa", "em um": "num", "você pode": "pode", "horário de funcionamento": "horário de abertura"},
    }.get(locale)
    if changes:
        copy = re.sub(r"\b(?:" + "|".join(changes) + r")\b", lambda match: changes[match[0]], copy)
    return traditional.convert(copy) if locale == "zh-TW" else copy


def translate_items(items, previous, reviewed):
    import ctranslate2
    import sentencepiece
    from opencc import OpenCC

    workers = min(4, os.cpu_count() or 2)
    small = model_files("small100-3c5af8e", SMALL, {name: ("sha256", digest) for name, digest in SMALL_FILES.items()})
    engine = ctranslate2.Translator(str(small), device="cpu", compute_type="int8_float32", intra_threads=workers)
    tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(small / "sentencepiece.bpe.model"))
    traditional = OpenCC("s2twp")
    pivot = {item["text"]: item["english"] for item in items if item.get("english")}

    for locale, model_language in LANGUAGES.items():
        cache, ignored = previous[locale]
        # main() has already validated reused copies and applied every review.
        texts, rejected = dict(cache), set(ignored)
        pending = [item for item in items if item["text"] not in texts and item["text"] not in rejected]
        if locale == "is":
            rejected.update(item["text"] for item in pending if item["text"] not in pivot)
            pending = [item for item in pending if item["text"] in pivot]
        if locale == "is" and pending:
            folder = model_files("opus-is-37d8c68", ICELANDIC, ICELANDIC_FILES)
            active = ctranslate2.Translator(str(folder), device="cpu", compute_type="int8_float32", intra_threads=workers)
            encode = sentencepiece.SentencePieceProcessor(model_file=str(folder / "source.spm"))
            decode = sentencepiece.SentencePieceProcessor(model_file=str(folder / "target.spm"))
            prefix = []
        else:
            active, encode, decode = engine, tokenizer, tokenizer
            prefix = [f"__{model_language}__"]
        for offset in range(0, len(pending), 24):
            batch = pending[offset:offset + 24]
            originals = [item["text"] if locale == "en" else pivot.get(item["text"], item["text"]) for item in batch]
            protected = [protect_facts(item, value) for item, value in zip(batch, originals, strict=True)]
            inputs = [prefix + encode.encode(value, out_type=str) + ["</s>"] for value, _ in protected]
            predictions = active.translate_batch(inputs, beam_size=2, max_input_length=640, max_decoding_length=420)
            fallback = []
            for item, (_, facts), prediction, plain in zip(batch, protected, predictions, originals, strict=True):
                key = item["text"]
                copy = restore_facts(postprocess(decode.decode(prediction.hypotheses[0]).strip(), locale, traditional), facts)
                if validates(item, copy):
                    texts[key] = copy
                elif facts:
                    fallback.append((item, plain))
                else:
                    rejected.add(key)
            if fallback:
                plain_inputs = [prefix + encode.encode(plain, out_type=str) + ["</s>"] for _, plain in fallback]
                retries = active.translate_batch(plain_inputs, beam_size=2, max_input_length=640, max_decoding_length=420)
                for (item, _), prediction in zip(fallback, retries, strict=True):
                    copy = postprocess(decode.decode(prediction.hypotheses[0]).strip(), locale, traditional)
                    if validates(item, copy):
                        texts[item["text"]] = copy
                    else:
                        rejected.add(item["text"])
        if locale == "en":
            pivot.update({text: copy for text, copy in texts.items() if text not in pivot})
        write_catalogue(locale, texts, rejected)
        print(f"{locale}: {len(texts)} translations including {len(reviewed[locale])} reviewed, "
              f"{len(pending)} newly processed", flush=True)


def main():
    rows = json.loads(subprocess.check_output(
        ["node", str(ROOT / "scripts" / "source-text.mjs"), str(DATA / "catalog.v1.json")], encoding="utf-8"
    ))
    # Structured opening/access facts and reviewed translations stay authoritative.
    # Keep any other operational prose in the source language rather than using unreviewed output.
    automatic = [item for item in rows if not item["operational"]]
    reviewed = {locale: {} for locale in LANGUAGES}
    for item in rows:
        labels = item.get("reviewed", {})
        for locale, copies in reviewed.items():
            translation = item.get("english") if locale == "en" else labels.get(locale)
            if translation or "*" in labels:
                copies[item["text"]] = translation or labels["*"]
    with ThreadPoolExecutor(max_workers=8) as executor:
        previous = dict(zip(LANGUAGES, executor.map(read_prior, LANGUAGES), strict=True))
    # Write reusable copies first so a model or network outage never strips existing translations.
    for locale, (cached, rejected) in previous.items():
        translated = {item["text"]: cached[item["text"]] for item in automatic
                      if isinstance(cached.get(item["text"]), str) and validates(item, cached[item["text"]])}
        # Apply exact matches even when the previous model rejected a phrase.
        # A later edit to the source cannot inherit a review for different wording.
        translated.update(reviewed[locale])
        rejected = {item["text"] for item in automatic if item["text"] in rejected and item["text"] not in translated}
        previous[locale] = translated, rejected
        write_catalogue(locale, translated, rejected)
    if os.environ.get("SWIM_TRANSLATIONS_REUSE_ONLY") == "1":
        return
    if any(item["text"] not in copies and item["text"] not in rejected for copies, rejected in previous.values() for item in automatic):
        translate_items(automatic, previous, reviewed)
    else:
        print(f"Reused translations for {len(rows)} unchanged source excerpts")


if __name__ == "__main__":
    main()
