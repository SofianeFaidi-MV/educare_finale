"""
Définit la cartographie des compétences pédagogiques associées à chaque cours d’EDUCARE.
Fournit la structure de référence utilisée pour organiser les parcours d’apprentissage
et suivre la progression des apprenants par concept.
"""

MODULE_TO_COMP = {
    "420-111 - Introduction à la programmation": [
        "variables",
        "affichage",
        "conditions",
        "comparaison",
        "boucles",
        "fonctions",
        "algorithmes",
    ],
    "420-210 - Programmation orientée-objet": [
        "classes_objets",
        "attributs_methodes",
        "constructeurs",
        "encapsulation",
        "heritage",
        "polymorphisme",
        "abstraction",
        "interfaces",
    ],
    "420-112 - Création de sites web": [
        "html",
        "balises",
        "liens_images",
        "css",
        "mise_en_page",
        "responsive",
    ],
    # "420-211 - Applications Web": [
    #     "http",
    #     "client_serveur",
    #     "api",
    #     "json",
    #     "requete_http",
    #     "authentification",
    # ],
    # "420-311 - Structures de donnée": [
    #     "tableaux",
    #     "listes_chainees",
    #     "piles",
    #     "files",
    #     "arbres",
    #     "recherche_tri",
    # ],
}