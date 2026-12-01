# EDUCARE — ajout du cours Programmation Python

Cette archive est un correctif à copier **par-dessus** le projet
`EDUCARE_version_enseignants`. Elle ajoute un quatrième cours intitulé
`Programmation Python` sans modifier les trois cours existants.

## Contenu

- parcours informatique de 17 concepts Python ;
- corpus pédagogique validé : 22 concepts, 22 exemples, 27 exercices et
  22 conceptions erronées ;
- recherche RAG ChromaDB dans la collection `educare_python_v1` ;
- règles de génération imposant exclusivement du code Python ;
- exemples Python dans l'éditeur et prise en charge du parcours dans le
  contexte, la navigation et le tableau de bord ;
- aucune évaluation prétest/post-test pour ce cours dans la version enseignants.

## Installation

Depuis le dossier qui contient le projet et l'archive décompressée :

```bash
cd ~/Downloads
cp -R EDUCARE_Enseignants_Ajout_Python_V1/. EDUCARE_version_enseignants/
```

## Construction de l'index ChromaDB

Activez l'environnement Python utilisé par le backend, puis exécutez :

```bash
cd ~/Downloads/EDUCARE_version_enseignants/backend
python DataSet/python/ingest_chromadb.py
```

Le script crée ou met à jour :

```text
backend/DataSet/python/chroma_db
collection : educare_python_v1
```

## Démarrage

Terminal 1 — backend :

```bash
cd ~/Downloads/EDUCARE_version_enseignants/backend
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Terminal 2 — frontend :

```bash
cd ~/Downloads/EDUCARE_version_enseignants
rm -rf .next
npm run dev -- --hostname 127.0.0.1
```

Ouvrez ensuite l'adresse affichée par Next.js et sélectionnez
`Programmation Python`.

## Vérification rapide

Dans le volet Conversation, essayez par exemple :

```text
Quelle est la différence entre une liste et un tuple en Python ?
```

Dans le parcours, ouvrez `Variables et affectation` puis vérifiez que les
exemples et l'éditeur emploient Python, sans syntaxe Java.

