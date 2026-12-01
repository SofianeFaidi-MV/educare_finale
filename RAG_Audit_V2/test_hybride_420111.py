import json
import re
from pathlib import Path

import numpy as np
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer

ROOT = Path("backend/DataSet/embeddings")
TEXTS = ROOT / "420-111_cours_texts.json"
EMBEDDINGS = ROOT / "420-111_cours_embeddings.npy"

TOP_RETRIEVAL = 20
TOP_DISPLAY = 5
RRF_K = 60

QUESTIONS = [
    "Qu'est-ce qu'une variable en Java ?",
    "Comment fonctionne une condition if else en Java ?",
    "Comment fonctionne une boucle for en Java ?",
]


def tokenize(text):
    return re.findall(
        r"[a-zA-ZÀ-ÿ_][a-zA-ZÀ-ÿ_0-9]*",
        text.lower(),
    )


def rrf_fusion(dense_ranking, bm25_ranking, k=60):
    scores = {}

    for ranking in (dense_ranking, bm25_ranking):
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = (
                scores.get(doc_id, 0.0)
                + 1.0 / (k + rank)
            )

    return sorted(
        scores,
        key=lambda doc_id: (-scores[doc_id], doc_id),
    ), scores


def main():
    documents = json.loads(TEXTS.read_text(encoding="utf-8"))
    embeddings = np.load(EMBEDDINGS, allow_pickle=False)

    assert len(documents) == len(embeddings), (
        "Le nombre de documents et d'embeddings diffère."
    )
    assert len(documents) == 145, (
        f"Corpus inattendu : {len(documents)} documents."
    )
    assert embeddings.ndim == 2
    assert embeddings.shape[1] == 384

    texts = [doc.get("text", "") for doc in documents]
    tokenized_corpus = [tokenize(text) for text in texts]

    bm25 = BM25Okapi(tokenized_corpus)
    model = SentenceTransformer(
        "sentence-transformers/all-MiniLM-L6-v2"
    )

    document_norms = np.linalg.norm(embeddings, axis=1)
    if np.any(document_norms == 0):
        raise ValueError("Un embedding documentaire est nul.")

    print(f"Corpus : {len(documents)} passages")
    print(f"Embeddings : {embeddings.shape}")
    print(f"RRF k={RRF_K}, profondeur={TOP_RETRIEVAL}")

    for question in QUESTIONS:
        query_embedding = model.encode(
            question,
            convert_to_numpy=True,
        )

        query_norm = np.linalg.norm(query_embedding)
        if query_norm == 0:
            raise ValueError("Embedding de question nul.")

        dense_scores = (
            embeddings @ query_embedding
            / (document_norms * query_norm)
        )
        bm25_scores = bm25.get_scores(tokenize(question))

        dense_ranking = np.argsort(
            -dense_scores, kind="stable"
        )[:TOP_RETRIEVAL].tolist()

        bm25_ranking = np.argsort(
            -bm25_scores, kind="stable"
        )[:TOP_RETRIEVAL].tolist()

        hybrid_ranking, rrf_scores = rrf_fusion(
            dense_ranking, bm25_ranking, RRF_K
        )

        print("\n" + "=" * 72)
        print("QUESTION :", question)

        for name, ranking in (
            ("DENSE / MiniLM", dense_ranking),
            ("BM25", bm25_ranking),
            ("HYBRIDE / RRF", hybrid_ranking),
        ):
            print(f"\n--- {name} ---")

            for rank, doc_id in enumerate(
                ranking[:TOP_DISPLAY], start=1
            ):
                metadata = documents[doc_id].get("metadata") or {}
                title = metadata.get("title", "Sans titre")

                if name == "DENSE / MiniLM":
                    score = dense_scores[doc_id]
                elif name == "BM25":
                    score = bm25_scores[doc_id]
                else:
                    score = rrf_scores[doc_id]

                print(
                    f"{rank}. doc={doc_id:3d} "
                    f"score={score:.5f} | {title}"
                )


if __name__ == "__main__":
    main()
