# EDUCARE — version enseignants

Cette variante permet d'évaluer librement EDUCARE sans participer au protocole de recherche.

## Inclus

- conversation pédagogique RAG;
- parcours d'apprentissage et exercices;
- explications courtes et approfondies;
- éditeur et exécution de code;
- progression locale distincte pour les trois cours;
- changement de cours libre;
- tableau de bord.

## Retiré

- identification par code participant;
- consentement de recherche;
- prétest et post-test;
- questionnaires SUS, satisfaction et socioaffectif;
- verrouillage d'un cours unique;
- traces Google Sheets.

## Configuration

Frontend `.env.local` :

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Backend `backend/.env` :

```env
OPENAI_API_KEY=votre_cle_openai
```

## Exécution

Backend :

```bash
cd backend
python3 -m venv env
source env/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Frontend, dans un second terminal :

```bash
npm install
npm run dev -- --hostname 127.0.0.1
```

Ouvrir `http://127.0.0.1:3000`.
