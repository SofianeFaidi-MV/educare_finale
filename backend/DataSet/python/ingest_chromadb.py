"""Indexe uniquement les leçons et exemples; ne révèle pas les solutions."""
import json
from pathlib import Path
import chromadb

ROOT = Path(__file__).parent
client = chromadb.PersistentClient(path=str(ROOT / "chroma_db"))
collection = client.get_or_create_collection("educare_python_v1")
for filename in ("concepts.jsonl", "examples.jsonl"):
    with (ROOT / filename).open(encoding="utf-8") as handle:
        for line in handle:
            record = json.loads(line)
            content = record.get("explanation", "") + "\n" + record.get("code", "")
            collection.upsert(ids=[record["id"]], documents=[content], metadatas=[{"kind": filename.removesuffix(".jsonl"), "concept_id": record.get("concept_id", record["id"]), "course": "python"}])
print(f"Documents indexés : {collection.count()}")
