from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import requests
from bs4 import BeautifulSoup, Tag
from sentence_transformers import SentenceTransformer

BASE_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = BASE_DIR / "embeddings"
OUT_DIR.mkdir(exist_ok=True)

MODEL_NAME = "all-MiniLM-L6-v2"
MODULE_CODE = "420-112"

OUT_JSON = OUT_DIR / f"{MODULE_CODE}_texts.json"
OUT_NPY = OUT_DIR / f"{MODULE_CODE}_embeddings.npy"

URLS_420112 = [
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#plan-cours",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#revision-finale",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#structure-html",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#texte-html",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#liens-html",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#tableaux-html",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#css-intro",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#styles-polices",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#couleurs-fonds",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#audio-video",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#formulaires",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#reactivite",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#js-intro",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#variables-constantes",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#chaines-math-dates",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#conditions-js",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#boucles-js",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#dom-fonctions-objets",
    "https://sofianefaidi-mv.github.io/420-112-creation-sites-web/#javascript-dom",
]


def fetch_html(url: str) -> str:
    r = requests.get(url, timeout=25, headers={"User-Agent": "EduCareIndexer/1.0"})
    r.raise_for_status()
    return r.text


def extract_main_text_from_anchor(html: str, anchor_id: str) -> str:
    soup = BeautifulSoup(html, "html.parser")

    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()

    target = soup.find(id=anchor_id)
    if target is None or not isinstance(target, Tag):
        return ""

    # Normalement les sections sont des <section id="...">
    if target.name.lower() == "section":
        root = target
    else:
        root = target.find_parent("section") or target

    text_parts: List[str] = []

    for node in root.descendants:
        if not isinstance(node, Tag):
            continue

        name = node.name.lower()

        if name in {"h1", "h2", "h3", "h4", "p", "li"}:
            txt = node.get_text(" ", strip=True)
            if txt:
                text_parts.append(txt)

        elif name == "pre":
            txt = node.get_text("\n", strip=True)
            if txt:
                text_parts.append(f"EXEMPLE DE CODE:\n{txt}")

        elif name == "code":
            txt = node.get_text("\n", strip=True)
            if txt:
                text_parts.append(f"CODE:\n{txt}")

    text = "\n\n".join(text_parts)
    text = text.replace("\r", "")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)

    lines = []
    for ln in text.splitlines():
        ln = ln.strip()
        if not ln:
            continue
        if len(ln) <= 2:
            continue
        lines.append(ln)

    return "\n".join(lines)


def chunk_text(text: str, max_chars: int = 900, overlap_chars: int = 180) -> List[str]:
    text = text.strip()
    if not text:
        return []

    paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    if len(paras) <= 1:
        paras = [p.strip() for p in text.splitlines() if p.strip()]

    chunks: List[str] = []
    cur: List[str] = []
    cur_len = 0

    def flush():
        nonlocal cur, cur_len
        if cur:
            chunks.append("\n\n".join(cur).strip())
            cur = []
            cur_len = 0

    for p in paras:
        if len(p) > max_chars:
            sentences = re.split(r"(?<=[.!?])\s+", p)
            for s in sentences:
                s = s.strip()
                if not s:
                    continue
                if cur_len + len(s) + 2 > max_chars:
                    flush()
                cur.append(s)
                cur_len += len(s) + 2
            continue

        if cur_len + len(p) + 2 > max_chars:
            flush()
        cur.append(p)
        cur_len += len(p) + 2

    flush()

    if overlap_chars > 0 and len(chunks) >= 2:
        overlapped = [chunks[0]]
        for i in range(1, len(chunks)):
            tail = overlapped[-1][-overlap_chars:].strip()
            overlapped.append((tail + "\n\n" + chunks[i]).strip())
        chunks = overlapped

    return chunks


def title_from_anchor(anchor_id: str) -> str:
    return anchor_id.replace("-", " ").strip().title()


def main() -> None:
    BATCH_SIZE = 16

    if OUT_JSON.exists():
        OUT_JSON.unlink()
    if OUT_NPY.exists():
        OUT_NPY.unlink()

    model = SentenceTransformer(MODEL_NAME)

    all_docs: List[Dict[str, Any]] = []
    all_emb_parts: List[np.ndarray] = []

    page_cache: Dict[str, str] = {}

    for url in URLS_420112:
        print(f"📥 {url}")

        base_url, anchor_id = url.split("#", 1)

        if base_url not in page_cache:
            page_cache[base_url] = fetch_html(base_url)

        html = page_cache[base_url]
        text = extract_main_text_from_anchor(html, anchor_id)
        chunks = chunk_text(text)

        page_title = title_from_anchor(anchor_id)

        page_docs = [
            {
                "text": c,
                "metadata": {
                    "module": MODULE_CODE,
                    "source": url,
                    "title": page_title,
                    "type": "web",
                },
            }
            for c in chunks
            if c.strip()
        ]

        texts = [d["text"] for d in page_docs]
        for i in range(0, len(texts), BATCH_SIZE):
            batch = texts[i : i + BATCH_SIZE]
            emb = model.encode(
                batch,
                convert_to_numpy=True,
                normalize_embeddings=True,
                show_progress_bar=False,
            ).astype("float32")
            all_emb_parts.append(emb)

        all_docs.extend(page_docs)
        print(f"   ✅ chunks page: {len(page_docs)} | total chunks: {len(all_docs)}")

    if not all_docs:
        raise RuntimeError("Corpus vide.")

    embeddings = np.vstack(all_emb_parts)

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(all_docs, f, ensure_ascii=False, indent=2)

    np.save(OUT_NPY, embeddings)

    print("\n✅ Terminé !")
    print(f" - total chunks: {len(all_docs)}")
    print(f" - texts : {OUT_JSON}")
    print(f" - emb   : {OUT_NPY}")


if __name__ == "__main__":
    main()