# """
# Implémente le mécanisme de récupération de connaissances (RAG) d’EDUCARE.
# Assure la recherche des contenus pédagogiques pertinents à partir des corpus de cours
# en utilisant des représentations vectorielles et une recherche sémantique.
# """

# from __future__ import annotations

# import json
# import time
# from dataclasses import dataclass
# from pathlib import Path
# from typing import Any, Dict, List, Optional

# import chromadb
# import numpy as np
# from chromadb.config import Settings
# from sentence_transformers import SentenceTransformer


# BASE_DIR = Path(__file__).resolve().parent.parent
# DATASET_DIR = BASE_DIR / "DataSet"

# _EMBEDDER: Optional[SentenceTransformer] = None


# def get_embedder(
#     model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
# ) -> SentenceTransformer:
#     global _EMBEDDER

#     if _EMBEDDER is None:
#         _EMBEDDER = SentenceTransformer(model_name)

#     return _EMBEDDER


# @dataclass
# class RagConfig:
#     module_code: str
#     top_k: int = 4

#     @property
#     def embeddings_path(self) -> Path:
#         return DATASET_DIR / "embeddings" / f"{self.module_code}_embeddings.npy"

#     @property
#     def texts_path(self) -> Path:
#         return DATASET_DIR / "embeddings" / f"{self.module_code}_texts.json"

#     @property
#     def chroma_dir(self) -> Path:
#         return DATASET_DIR / "embeddings" / "chroma" / f"{self.module_code}_exercices"

#     @property
#     def chroma_collection(self) -> str:
#         return f"{self.module_code}_exercices"


# class RagRetriever:
#     """
#     Retriever hybride :
#     - priorité à Chroma si disponible
#     - sinon fallback sur embeddings .npy + texts .json
#     """

#     def __init__(
#         self,
#         config: RagConfig,
#         model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
#     ):
#         self.config = config
#         self.model_name = model_name

#         self.use_chroma = self.config.chroma_dir.exists()

#         self._chroma_client = None
#         self._chroma_col = None

#         self.embeddings: Optional[np.ndarray] = None
#         self.docs: List[Dict[str, Any]] = []
#         self.last_timing: Dict[str, Any] = {}

#         self.model = get_embedder(self.model_name)

#         if self.use_chroma:
#             self._init_chroma()
#         else:
#             self._init_legacy()

#     def _init_chroma(self) -> None:
#         self._chroma_client = chromadb.PersistentClient(
#             path=str(self.config.chroma_dir),
#             settings=Settings(anonymized_telemetry=False),
#         )

#         self._chroma_col = self._chroma_client.get_collection(
#             self.config.chroma_collection
#         )

#     def _init_legacy(self) -> None:
#         if not self.config.embeddings_path.exists():
#             raise FileNotFoundError(
#                 f"Embeddings introuvables : {self.config.embeddings_path}"
#             )

#         if not self.config.texts_path.exists():
#             raise FileNotFoundError(
#                 f"Texts introuvables : {self.config.texts_path}"
#             )

#         self.embeddings = np.load(self.config.embeddings_path).astype("float32")

#         with open(self.config.texts_path, "r", encoding="utf-8") as file:
#             self.docs = json.load(file)

#         if len(self.docs) != self.embeddings.shape[0]:
#             raise ValueError(
#                 f"Incohérence : docs={len(self.docs)} "
#                 f"vs embeddings={self.embeddings.shape[0]}"
#             )

#         norms = np.linalg.norm(self.embeddings, axis=1, keepdims=True) + 1e-12
#         self.embeddings = self.embeddings / norms

#     def retrieve(
#         self,
#         query: str,
#         k: Optional[int] = None,
#     ) -> List[Dict[str, Any]]:
#         query = (query or "").strip()

#         if not query:
#             return []

#         k = int(k or self.config.top_k)

#         start_time = time.perf_counter()

#         if self.use_chroma:
#             results = self._retrieve_chroma(query, k)
#         else:
#             results = self._retrieve_legacy(query, k)

#         retrieval_ms = (time.perf_counter() - start_time) * 1000

#         self.last_timing = {
#             "retrieval_ms": round(retrieval_ms, 1),
#             "k": k,
#             "retriever": "chroma" if self.use_chroma else "legacy",
#         }

#         return results

#     def _retrieve_chroma(
#         self,
#         query: str,
#         k: int,
#     ) -> List[Dict[str, Any]]:
#         assert self._chroma_col is not None

#         query_embedding = self.model.encode([query]).tolist()[0]

#         response = self._chroma_col.query(
#             query_embeddings=[query_embedding],
#             n_results=k,
#         )

#         documents = (response.get("documents") or [[]])[0]
#         metadatas = (response.get("metadatas") or [[]])[0]
#         distances = (response.get("distances") or [[]])[0]

#         results: List[Dict[str, Any]] = []

#         for index in range(min(len(documents), len(metadatas))):
#             results.append(
#                 {
#                     "text": documents[index] or "",
#                     "metadata": metadatas[index] or {},
#                     "score": (
#                         float(-distances[index])
#                         if index < len(distances)
#                         else 0.0
#                     ),
#                 }
#             )

#         return results

#     def _retrieve_legacy(
#         self,
#         query: str,
#         k: int,
#     ) -> List[Dict[str, Any]]:
#         assert self.embeddings is not None

#         query_embedding = self.model.encode(
#             [query],
#             convert_to_numpy=True,
#             normalize_embeddings=True,
#         )[0].astype("float32")

#         similarities = self.embeddings @ query_embedding
#         top_indices = np.argsort(-similarities)[:k]

#         results: List[Dict[str, Any]] = []

#         for index in top_indices:
#             doc = self.docs[int(index)]

#             results.append(
#                 {
#                     "text": doc.get("text", ""),
#                     "metadata": doc.get("metadata", {}),
#                     "score": float(similarities[int(index)]),
#                 }
#             )

#         return results

"""
Implémente le mécanisme de récupération de connaissances (RAG) d’EDUCARE.

Assure la recherche des contenus pédagogiques pertinents à partir des corpus
de cours en utilisant des représentations vectorielles et une recherche
sémantique.
"""

from __future__ import annotations

import json
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional

import chromadb
import numpy as np
from chromadb.config import Settings
from chromadb.utils.embedding_functions import DefaultEmbeddingFunction


BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "DataSet"

_EMBEDDER: Optional[Any] = None


def get_embedder(
    model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
) -> Any:
    """
    Retourne une instance unique du moteur d'embeddings ONNX de ChromaDB.

    Le paramètre model_name est conservé pour rester compatible avec les
    appels existants, mais DefaultEmbeddingFunction utilise son modèle
    MiniLM ONNX par défaut sans charger SentenceTransformer ni PyTorch.
    """
    global _EMBEDDER

    _ = model_name

    if _EMBEDDER is None:
        _EMBEDDER = DefaultEmbeddingFunction()

    return _EMBEDDER


@dataclass
class RagConfig:
    module_code: str
    top_k: int = 4
    corpus_type: str = "auto"

    @property
    def embeddings_path(self) -> Path:
        return (
            DATASET_DIR
            / "embeddings"
            / f"{self.module_code}_embeddings.npy"
        )

    @property
    def texts_path(self) -> Path:
        return (
            DATASET_DIR
            / "embeddings"
            / f"{self.module_code}_texts.json"
        )

    @property
    def chroma_dir(self) -> Path:
        if self.module_code == "python":
            return DATASET_DIR / "python" / "chroma_db"
        return (
            DATASET_DIR
            / "embeddings"
            / "chroma"
            / f"{self.module_code}_exercices"
        )

    @property
    def chroma_collection(self) -> str:
        if self.module_code == "python":
            return "educare_python_v1"
        return f"{self.module_code}_exercices"


class RagRetriever:
    """
    Retriever hybride :

    - priorité à ChromaDB si une collection est disponible;
    - sinon, utilisation des embeddings .npy et des textes .json.
    """

    def __init__(
        self,
        config: RagConfig,
        model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
    ):
        self.config = config
        self.model_name = model_name
        if self.config.corpus_type not in ("auto", "cours", "exercices"):
            raise ValueError(
                f"Type de corpus inconnu : {self.config.corpus_type}"
            )

        if self.config.corpus_type == "exercices":
            if not self.config.chroma_dir.is_dir():
                raise FileNotFoundError(
                    f"Collection d'exercices absente : {self.config.chroma_dir}"
                )
            self.use_chroma = True
        elif self.config.corpus_type == "cours":
            self.use_chroma = False
        else:
            self.use_chroma = self.config.chroma_dir.exists()

        self._chroma_client = None
        self._chroma_col = None

        self.embeddings: Optional[np.ndarray] = None
        self.docs: List[Dict[str, Any]] = []
        self.last_timing: Dict[str, Any] = {}

        self.model = get_embedder(self.model_name)

        if self.use_chroma:
            self._init_chroma()
        else:
            self._init_legacy()

    def _init_chroma(self) -> None:
        """Initialise la connexion à la collection ChromaDB locale."""
        self._chroma_client = chromadb.PersistentClient(
            path=str(self.config.chroma_dir),
            settings=Settings(anonymized_telemetry=False),
        )

        self._chroma_col = self._chroma_client.get_collection(
            self.config.chroma_collection
        )

    def _init_legacy(self) -> None:
        """Charge les embeddings NumPy et les textes JSON historiques."""
        embeddings_path = self.config.embeddings_path
        texts_path = self.config.texts_path

        if self.config.corpus_type == "cours" and self.config.module_code == "420-111":
            embeddings_path = DATASET_DIR / "embeddings" / "420-111_cours_embeddings.npy"
            texts_path = DATASET_DIR / "embeddings" / "420-111_cours_texts.json"

        if not embeddings_path.exists():
            raise FileNotFoundError(
                "Embeddings introuvables : "
                f"{self.config.embeddings_path}"
            )

        if not texts_path.exists():
            raise FileNotFoundError(
                f"Textes introuvables : {self.config.texts_path}"
            )

        self.embeddings = np.load(
            embeddings_path
        ).astype("float32")

        with open(
            texts_path,
            "r",
            encoding="utf-8",
        ) as file:
            self.docs = json.load(file)

        if len(self.docs) != self.embeddings.shape[0]:
            raise ValueError(
                f"Incohérence : docs={len(self.docs)} "
                f"vs embeddings={self.embeddings.shape[0]}"
            )

        norms = (
            np.linalg.norm(
                self.embeddings,
                axis=1,
                keepdims=True,
            )
            + 1e-12
        )
        self.embeddings = self.embeddings / norms

    def retrieve(
        self,
        query: str,
        k: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        """Recherche les passages pédagogiques les plus pertinents."""
        query = (query or "").strip()

        if not query:
            return []

        k = int(k or self.config.top_k)
        start_time = time.perf_counter()

        if self.use_chroma:
            results = self._retrieve_chroma(query, k)
        else:
            results = self._retrieve_legacy(query, k)

        retrieval_ms = (
            time.perf_counter() - start_time
        ) * 1000

        self.last_timing = {
            "retrieval_ms": round(retrieval_ms, 1),
            "k": k,
            "retriever": (
                "chroma" if self.use_chroma else "legacy"
            ),
        }

        return results

    def _create_query_embedding(
        self,
        query: str,
    ) -> np.ndarray:
        """Crée et normalise l'embedding ONNX d'une question."""
        generated_embeddings = self.model([query])

        if generated_embeddings is None:
            raise RuntimeError(
                "Le modèle n'a produit aucun embedding."
            )

        if len(generated_embeddings) == 0:
            raise RuntimeError(
                "Le modèle a retourné une liste vide."
            )

        query_embedding = np.asarray(
            generated_embeddings[0],
            dtype="float32",
        )

        if query_embedding.ndim != 1:
            query_embedding = query_embedding.reshape(-1)

        query_norm = np.linalg.norm(query_embedding) + 1e-12
        return query_embedding / query_norm

    def _retrieve_chroma(
        self,
        query: str,
        k: int,
    ) -> List[Dict[str, Any]]:
        """Effectue une recherche dans la collection ChromaDB."""
        assert self._chroma_col is not None

        query_embedding = self._create_query_embedding(query)

        response = self._chroma_col.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=k,
        )

        documents = (response.get("documents") or [[]])[0]
        metadatas = (response.get("metadatas") or [[]])[0]
        distances = (response.get("distances") or [[]])[0]

        results: List[Dict[str, Any]] = []

        for index, document in enumerate(documents):
            metadata = (
                metadatas[index]
                if index < len(metadatas)
                else {}
            )
            distance = (
                distances[index]
                if index < len(distances)
                else None
            )

            results.append(
                {
                    "text": document or "",
                    "metadata": metadata or {},
                    "score": (
                        float(-distance)
                        if distance is not None
                        else 0.0
                    ),
                }
            )

        return results

    def _retrieve_legacy(
        self,
        query: str,
        k: int,
    ) -> List[Dict[str, Any]]:
        """Effectue une recherche dans les fichiers NumPy historiques."""
        assert self.embeddings is not None

        query_embedding = self._create_query_embedding(query)

        stored_dimension = self.embeddings.shape[1]
        query_dimension = query_embedding.shape[0]

        if stored_dimension != query_dimension:
            raise ValueError(
                "Dimensions d'embeddings incompatibles : "
                f"corpus={stored_dimension}, "
                f"question={query_dimension}. "
                "Il faut reconstruire les embeddings du corpus "
                "avec le même modèle."
            )

        similarities = self.embeddings @ query_embedding
        top_indices = np.argsort(-similarities)[:k]

        results: List[Dict[str, Any]] = []

        for index in top_indices:
            doc = self.docs[int(index)]
            results.append(
                {
                    "text": doc.get("text", ""),
                    "metadata": doc.get("metadata", {}),
                    "score": float(similarities[int(index)]),
                }
            )

        return results
