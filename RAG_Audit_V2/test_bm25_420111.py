import json
import re
from pathlib import Path

from rank_bm25 import BM25Okapi

ROOT = Path(__file__).resolve().parent.parent

CORPUS = (
    ROOT
    / "backend"
    / "DataSet"
    / "embeddings"
    / "420-111_cours_texts.json"
)

docs = json.loads(CORPUS.read_text(encoding="utf-8"))


def tokenize(text):
    return re.findall(
        r"[a-zA-ZÀ-ÿ_][a-zA-ZÀ-ÿ_0-9]*",
        text.lower()
    )


texts = [doc.get("text", "") for doc in docs]
tokens = [tokenize(text) for text in texts]

bm25 = BM25Okapi(tokens)

questions = [
    "Qu'est-ce qu'une variable en Java ?",
    "Comment fonctionne une condition if else en Java ?",
    "Comment fonctionne une boucle for en Java ?",
]

for question in questions:
    scores = bm25.get_scores(tokenize(question))

    ranking = sorted(
        range(len(scores)),
        key=lambda i: scores[i],
        reverse=True
    )[:5]

    print("\n" + "=" * 70)
    print("QUESTION :", question)

    for rank, index in enumerate(ranking, 1):
        doc = docs[index]
        metadata = doc.get("metadata") or {}

        print(f"\nRang {rank} | Document {index}")
        print("Titre :", metadata.get("title"))
        print("Score BM25 :", round(float(scores[index]), 4))
        print(
            "Extrait :",
            " ".join(doc.get("text", "").split())[:240]
        )
