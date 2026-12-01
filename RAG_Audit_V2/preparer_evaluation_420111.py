import json
from pathlib import Path

root = Path("RAG_Audit_V2")
source = Path("backend/DataSet/embeddings/420-111_cours_texts.json")
destination = root / "evaluation_420111.json"

docs = json.loads(source.read_text(encoding="utf-8"))

cases = [
    ("dev", "Qu'est-ce qu'une variable en Java ?", [20, 21]),
    ("dev", "Comment fonctionne une condition if else en Java ?", [86, 87, 88, 89]),
    ("test", "À quoi sert une constante en Java ?", [22, 23, 24]),
    ("test", "Quelle différence entre int et double en Java ?", list(range(33, 41))),
    ("test", "Comment comparer deux valeurs en Java ?", [59, 60, 61]),
    ("test", "À quoi sert l'opérateur modulo en Java ?", [54, 55, 56, 57, 58]),
    ("test", "Comment convertir un type en un autre en Java ?", list(range(70, 78))),
    ("test", "Comment déclarer un tableau en Java ?", [78, 79, 80, 81]),
    ("test", "Comment fonctionne switch en Java ?", [94, 95, 96, 97]),
    ("test", "Comment fonctionne une boucle do while en Java ?", [98, 99, 100]),
    ("test", "Comment parcourir un tableau avec for-each en Java ?", [101, 102, 103, 104, 105]),
    ("test", "À quoi sert return dans une méthode Java ?", [129, 130, 131, 132]),
]

evaluation = {
    "course": "420-111",
    "corpus_size": len(docs),
    "annotation_status": "a_valider",
    "cases": [],
}

for i, (split, question, candidates) in enumerate(cases, start=1):
    evaluation["cases"].append({
        "id": f"Q{i:02d}",
        "split": split,
        "question": question,
        "candidate_document_ids": candidates,
        "relevant_document_ids": [],
        "annotation_status": "non_annote",
    })

root.mkdir(parents=True, exist_ok=True)
destination.write_text(
    json.dumps(evaluation, ensure_ascii=False, indent=2),
    encoding="utf-8",
)

print("Fichier créé :", destination)
print("Questions :", len(evaluation["cases"]))
print("Développement :", sum(c["split"] == "dev" for c in evaluation["cases"]))
print("Évaluation :", sum(c["split"] == "test" for c in evaluation["cases"]))
print("Annotations validées : 0")
