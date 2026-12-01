"""
Décrit la structure pédagogique des parcours d’apprentissage d’EDUCARE.
Définit l’ordre des concepts, leurs objectifs et leur progression
au sein de chaque cours de la plateforme.
"""

COURSE_SEQUENCES = {
    "420-111": [
        {
            "key": "variables",
            "title": "Variables et types",
            "description": "Déclarer, typer et utiliser des variables.",
        },
        {
            "key": "affichage",
            "title": "Affichage",
            "description": "Afficher des résultats avec System.out.println().",
        },
        {
            "key": "conditions",
            "title": "Conditions",
            "description": "Utiliser if, else if et else.",
        },
        {
            "key": "comparaison",
            "title": "Comparaison",
            "description": "Comparer des valeurs avec >, <, == et autres opérateurs.",
        },
        {
            "key": "boucles",
            "title": "Boucles",
            "description": "Utiliser for et while.",
        },
        {
            "key": "fonctions",
            "title": "Fonctions / méthodes",
            "description": "Créer et appeler des méthodes.",
        },
        {
            "key": "algorithmes",
            "title": "Algorithmes simples",
            "description": "Résoudre un problème étape par étape.",
        },
    ],

    "420-210": [
        {
            "key": "classes_objets",
            "title": "Classes et objets",
            "description": "Comprendre la différence entre une classe et un objet.",
        },
        {
            "key": "attributs_methodes",
            "title": "Attributs et méthodes",
            "description": "Définir l’état et les comportements d’un objet.",
        },
        {
            "key": "constructeurs",
            "title": "Constructeurs",
            "description": "Initialiser correctement un objet.",
        },
        {
            "key": "encapsulation",
            "title": "Encapsulation",
            "description": "Protéger les données avec private, getters et setters.",
        },
        {
            "key": "heritage",
            "title": "Héritage",
            "description": "Créer une relation parent-enfant entre classes.",
        },
        {
            "key": "polymorphisme",
            "title": "Polymorphisme",
            "description": "Utiliser une même référence pour plusieurs comportements.",
        },
        {
            "key": "abstraction",
            "title": "Abstraction",
            "description": "Modéliser seulement l’essentiel.",
        },
        {
            "key": "interfaces",
            "title": "Interfaces",
            "description": "Définir des contrats entre classes.",
        },
    ],

    "420-112": [
        {
            "key": "html",
            "title": "HTML",
            "description": "Comprendre la structure de base d'une page web.",
        },
        {
            "key": "balises",
            "title": "Les balises HTML",
            "description": "Utiliser les balises pour organiser le contenu.",
        },
        {
            "key": "liens_images",
            "title": "Liens et images",
            "description": "Insérer des hyperliens et afficher des images.",
        },
        {
            "key": "css",
            "title": "CSS",
            "description": "Appliquer la mise en forme et le style.",
        },
        {
            "key": "mise_en_page",
            "title": "Mise en page",
            "description": "Organiser la disposition des éléments sur la page.",
        },
        {
            "key": "responsive",
            "title": "Responsive",
            "description": "Adapter la page à différentes tailles d'écran.",
        },
    ],
    "python": [
        {"key": "variables", "title": "Variables et affectation", "description": "Associer des noms à des valeurs."},
        {"key": "types", "title": "Types de base", "description": "Utiliser int, float, str et bool."},
        {"key": "operateurs", "title": "Opérations et comparaisons", "description": "Calculer et comparer des valeurs."},
        {"key": "entrees_sorties", "title": "Entrées et sorties", "description": "Lire et afficher des données."},
        {"key": "conditions", "title": "Conditions", "description": "Choisir avec if, elif et else."},
        {"key": "boucle_for", "title": "Boucle for", "description": "Parcourir un itérable."},
        {"key": "boucle_while", "title": "Boucle while", "description": "Répéter selon une condition."},
        {"key": "fonctions", "title": "Fonctions", "description": "Définir des traitements réutilisables."},
        {"key": "listes", "title": "Listes", "description": "Manipuler une séquence modifiable."},
        {"key": "tuples", "title": "Tuples", "description": "Manipuler une séquence immuable."},
        {"key": "ensembles", "title": "Ensembles", "description": "Manipuler des valeurs uniques."},
        {"key": "dictionnaires", "title": "Dictionnaires", "description": "Associer des clés à des valeurs."},
        {"key": "fichiers", "title": "Fichiers texte", "description": "Lire et écrire des fichiers."},
        {"key": "exceptions", "title": "Exceptions", "description": "Traiter les erreurs attendues."},
        {"key": "poo", "title": "Programmation orientée objet", "description": "Créer des classes et des objets."},
        {"key": "recursivite", "title": "Récursivité", "description": "Définir une fonction qui s’appelle elle-même."},
        {"key": "tests", "title": "Tests et débogage", "description": "Vérifier et corriger un programme."},
    ],
}
