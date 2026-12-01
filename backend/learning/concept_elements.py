"""Éléments pédagogiques ordonnés couverts par chaque concept du pilote."""

from __future__ import annotations

from copy import deepcopy


CONCEPT_ELEMENTS = {
    "420-111": {
        "variables": [
            {"key": "affectation", "title": "Affectation et modification d’une valeur"},
            {"key": "types", "title": "Types de données (`int`, `String`, `double`, `boolean`)"},
            {"key": "declaration", "title": "Déclaration et initialisation d’une variable"},
        ],
        "affichage": [
            {"key": "println", "title": "Affichage avec `System.out.println()`"},
            {"key": "print", "title": "Différence entre `print()` et `println()`"},
            {"key": "sortie", "title": "Construction et lecture de la sortie affichée"},
        ],
        "conditions": [
            {"key": "if", "title": "Décision avec `if`"},
            {"key": "condition", "title": "Évaluation d’une condition vraie ou fausse"},
            {"key": "else", "title": "Alternatives avec `else if` et `else`"},
        ],
        "comparaison": [
            {"key": "ordre", "title": "Comparaisons d’ordre (`<`, `>`, `<=`, `>=`)"},
            {"key": "egalite", "title": "Comparaison d’égalité avec `==`"},
            {"key": "difference", "title": "Comparaison de différence avec `!=`"},
        ],
        "boucles": [
            {"key": "for", "title": "Boucle `for` et nombre d’itérations"},
            {"key": "while", "title": "Boucle `while` et condition d’entrée"},
            {"key": "controle", "title": "Initialisation, condition et mise à jour du compteur"},
        ],
        "fonctions": [
            {"key": "retour", "title": "Valeur de retour d’une méthode"},
            {"key": "parametres", "title": "Paramètres et arguments"},
            {"key": "appel", "title": "Déclaration, appel et mot-clé `return`"},
        ],
        "algorithmes": [
            {"key": "decomposition", "title": "Décomposition d’un problème en étapes"},
            {"key": "ordre", "title": "Ordre et dépendance des instructions"},
            {"key": "decision", "title": "Décision et conservation d’un résultat"},
        ],
    },
    "420-210": {
        "classes_objets": [
            {"key": "objet", "title": "Objet et instance d’une classe"},
            {"key": "classe", "title": "Classe comme modèle"},
            {"key": "instanciation", "title": "Instanciation avec `new`"},
        ],
        "attributs_methodes": [
            {"key": "attribut", "title": "Attribut et état d’un objet"},
            {"key": "methode", "title": "Méthode et comportement d’un objet"},
            {"key": "acces", "title": "Accès aux membres avec l’opérateur point"},
        ],
        "constructeurs": [
            {"key": "role", "title": "Rôle d’initialisation du constructeur"},
            {"key": "syntaxe", "title": "Nom et syntaxe d’un constructeur"},
            {"key": "this", "title": "Référence `this` et paramètres"},
        ],
        "encapsulation": [
            {"key": "private", "title": "Protection des attributs avec `private`"},
            {"key": "setters", "title": "Modification contrôlée avec les setters"},
            {"key": "getters", "title": "Lecture contrôlée avec les getters"},
        ],
        "heritage": [
            {"key": "extends", "title": "Relation d’héritage avec `extends`"},
            {"key": "reutilisation", "title": "Réutilisation des membres du parent"},
            {"key": "specialisation", "title": "Spécialisation d’une sous-classe"},
        ],
        "polymorphisme": [
            {"key": "dispatch", "title": "Choix dynamique de la méthode exécutée"},
            {"key": "reference", "title": "Référence parent et objet enfant"},
            {"key": "override", "title": "Redéfinition avec `@Override`"},
        ],
        "abstraction": [
            {"key": "methode", "title": "Méthode abstraite et obligation d’implémentation"},
            {"key": "classe", "title": "Classe abstraite non instanciable"},
            {"key": "essentiel", "title": "Modélisation des caractéristiques essentielles"},
        ],
        "interfaces": [
            {"key": "implements", "title": "Implémentation d’un contrat avec `implements`"},
            {"key": "multiple", "title": "Implémentation de plusieurs interfaces"},
            {"key": "contrat", "title": "Déclaration d’un contrat avec `interface`"},
        ],
    },
    "420-112": {
        "html": [
            {"key": "body", "title": "Contenu visible dans `<body>`"},
            {"key": "doctype", "title": "Déclaration `<!DOCTYPE html>`"},
            {"key": "structure", "title": "Structure et élément racine `<html>`"},
        ],
        "balises": [
            {"key": "titres", "title": "Titres avec `<h1>` à `<h6>`"},
            {"key": "paragraphes", "title": "Paragraphes avec `<p>`"},
            {"key": "listes", "title": "Listes avec `<ul>`, `<ol>` et `<li>`"},
        ],
        "liens_images": [
            {"key": "href", "title": "Destination d’un lien avec `href`"},
            {"key": "images", "title": "Source d’une image avec `src`"},
            {"key": "accessibilite", "title": "Texte alternatif avec `alt`"},
        ],
        "css": [
            {"key": "proprietes", "title": "Propriétés et valeurs CSS"},
            {"key": "selecteurs", "title": "Sélecteurs d’élément, de classe et d’identifiant"},
            {"key": "cascade", "title": "Application des règles et mise en forme"},
        ],
        "mise_en_page": [
            {"key": "flex", "title": "Activation d’une mise en page Flexbox"},
            {"key": "espacement", "title": "Espacement avec `gap`, `margin` et `padding`"},
            {"key": "alignement", "title": "Alignement avec `justify-content` et `align-items`"},
        ],
        "responsive": [
            {"key": "media", "title": "Points de rupture avec `@media`"},
            {"key": "viewport", "title": "Configuration du viewport mobile"},
            {"key": "fluide", "title": "Dimensions fluides et images adaptatives"},
        ],
    },
    "python": {
        "variables": [
            {"key": "nom", "title": "Nom et rôle d’une variable"},
            {"key": "affectation", "title": "Affectation avec `=`"},
            {"key": "modification", "title": "Modification d’une valeur"},
        ],
        "types": [
            {"key": "principaux", "title": "Types `int`, `float`, `str` et `bool`"},
            {"key": "inspection", "title": "Inspection avec `type()`"},
            {"key": "conversion", "title": "Conversions de types"},
        ],
        "operateurs": [
            {"key": "arithmetique", "title": "Opérateurs arithmétiques"},
            {"key": "comparaison", "title": "Opérateurs de comparaison"},
            {"key": "logique", "title": "Expressions logiques"},
        ],
        "entrees_sorties": [
            {"key": "input", "title": "Lecture avec `input()`"},
            {"key": "print", "title": "Affichage avec `print()`"},
            {"key": "formatage", "title": "Formatage avec les f-strings"},
        ],
        "conditions": [
            {"key": "if", "title": "Décision avec `if`"},
            {"key": "elif", "title": "Alternatives avec `elif`"},
            {"key": "else", "title": "Cas par défaut avec `else`"},
        ],
        "boucle_for": [
            {"key": "iterable", "title": "Parcours d’un itérable"},
            {"key": "range", "title": "Génération de valeurs avec `range()`"},
            {"key": "iteration", "title": "Variable d’itération"},
        ],
        "boucle_while": [
            {"key": "condition", "title": "Condition de répétition"},
            {"key": "mise_a_jour", "title": "Mise à jour de l’état"},
            {"key": "arret", "title": "Prévention des boucles infinies"},
        ],
        "fonctions": [
            {"key": "def", "title": "Définition avec `def`"},
            {"key": "parametres", "title": "Paramètres et arguments"},
            {"key": "return", "title": "Valeur renvoyée avec `return`"},
        ],
        "listes": [
            {"key": "creation", "title": "Création et indices"},
            {"key": "modification", "title": "Ajout et modification"},
            {"key": "parcours", "title": "Parcours d’une liste"},
        ],
        "tuples": [
            {"key": "creation", "title": "Création d’un tuple"},
            {"key": "immutabilite", "title": "Immutabilité"},
            {"key": "acces", "title": "Accès aux éléments"},
        ],
        "ensembles": [
            {"key": "unicite", "title": "Unicité des éléments"},
            {"key": "operations", "title": "Union et intersection"},
            {"key": "usage", "title": "Cas d’utilisation d’un `set`"},
        ],
        "dictionnaires": [
            {"key": "paires", "title": "Paires clé-valeur"},
            {"key": "acces", "title": "Lecture et modification"},
            {"key": "get", "title": "Lecture sécurisée avec `get()`"},
        ],
        "fichiers": [
            {"key": "ouverture", "title": "Ouverture avec `with open()`"},
            {"key": "lecture", "title": "Lecture du contenu"},
            {"key": "ecriture", "title": "Écriture et encodage UTF-8"},
        ],
        "exceptions": [
            {"key": "try", "title": "Bloc `try`"},
            {"key": "except", "title": "Traitement avec `except`"},
            {"key": "ciblage", "title": "Ciblage du type d’exception"},
        ],
        "poo": [
            {"key": "classe", "title": "Définition d’une classe"},
            {"key": "init", "title": "Initialisation avec `__init__`"},
            {"key": "instance", "title": "Création et utilisation d’une instance"},
        ],
        "recursivite": [
            {"key": "appel", "title": "Auto-appel d’une fonction"},
            {"key": "base", "title": "Cas de base"},
            {"key": "progression", "title": "Progression vers l’arrêt"},
        ],
        "tests": [
            {"key": "attendu", "title": "Résultat attendu"},
            {"key": "assert", "title": "Vérification avec `assert`"},
            {"key": "debogage", "title": "Localisation et correction d’une erreur"},
        ],
    },
}


def get_concept_elements(module_code: str, concept_key: str) -> list[dict]:
    elements = CONCEPT_ELEMENTS.get(module_code, {}).get(concept_key)
    if not elements:
        raise KeyError(f"Éléments absents pour {module_code}/{concept_key}.")
    return deepcopy(elements)
