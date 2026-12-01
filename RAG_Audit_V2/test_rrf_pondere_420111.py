import json
import re
from pathlib import Path

import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

root = Path("backend/DataSet/embeddings")

docs = json.loads(
    (root / "420-111_cours_texts.json").read_text(encoding="utf-8")
)
emb = np.load(
    root / "420-111_cours_embeddings.npy",
    allow_pickle=False
)

assert len(docs) == len(emb) == 145

model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)

def tokenize(text):
    return re.findall(
        r"[a-zA-ZÀ-ÿ_][a-zA-ZÀ-ÿ_0-9]*",
        text.lower()
    )

bm25 = BM25Okapi([
    tokenize(doc.get("text", ""))
    for doc in docs
])

questions = [
    "Qu'est-ce qu'une variable en Java ?",
    "Comment fonctionne une condition if else en Java ?",
    "Comment fonctionne une boucle for en Java ?",
]

for question in questions:
    query = model.encode(question, convert_to_numpy=True)

    dense_scores = (
        emb @ query
        / (
            np.linalg.norm(emb, axis=1)
            * np.linalg.norm(query)
        )
    )
    bm25_scores = bm25.get_scores(tokenize(question))

    dense_order = np.argsort(
        -dense_scores, kind="stable"
    ).tolist()
    bm25_order = np.argsort(
        -bm25_scores, kind="stable"
    ).tolist()

    dense_ranks = {
        doc_id: rank
        for rank, doc_id in enumerate(dense_order, 1)
    }
    bm25_ranks = {
        doc_id: rank
        for rank, doc_id in enumerate(bm25_order, 1)
    }

    print("\n" + "=" * 70)
    print("QUESTION :", question)

    for alpha in (0, 0.25, 0.5, 0.75, 1):
        scores = {}

        for doc_id in range(len(docs)):
            scores[doc_id] = (
                (1 - alpha) / (60 + dense_ranks[doc_id])
                + alpha / (60 + bm25_ranks[doc_id])
            )

        ranking = sorted(
            scores,
            key=lambda doc_id: (-scores[doc_id], doc_id)
        )

        print(f"\nBM25 alpha={alpha:.2f}")

        for rank, doc_id in enumerate(ranking[:5], 1):
            title = (docs[doc_id].get("metadata") or {}).get(
                "title", "Sans titre"
            )
            print(f"  {rank}. doc={doc_id:3d} | {title}")

        if "variable" in question.lower():
            print(
                "  Rang document 20 :",
                ranking.index(20) + 1
            )
