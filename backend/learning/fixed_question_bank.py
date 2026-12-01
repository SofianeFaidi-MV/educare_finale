"""Banque d'exercices fixe utilisée pendant le pilote EDUCARE."""

from __future__ import annotations

import random
from copy import deepcopy

from learning.concept_elements import get_concept_elements


def _mcq(identifier, question, choices, answer, hint, explanation):
    return {
        "id": identifier,
        "type": "mcq",
        "question": question,
        "choices": choices,
        "expected_answer": answer,
        "hint": hint,
        "grading_mode": "exact",
        "explanation": explanation,
    }


def _tf(identifier, question, answer, hint, explanation):
    return {
        "id": identifier,
        "type": "true_false",
        "question": question,
        "expected_answer": answer,
        "hint": hint,
        "grading_mode": "exact",
        "explanation": explanation,
    }


def _gap(
    identifier,
    question,
    code,
    answer,
    language,
    hint,
    explanation=None,
):
    # La forme courte omet le langage lorsqu'il est évident d'après le cours.
    if explanation is None:
        explanation = hint
        hint = language
        if identifier.startswith(("420-111-", "420-210-")):
            language = "java"
        elif "-css-" in identifier or "-mise_en_page-" in identifier or "-responsive-" in identifier:
            language = "css"
        else:
            language = "html"

    return {
        "id": identifier,
        "type": "code_gap",
        "question": question,
        "starter_code": code,
        "expected_answer": answer,
        "hint": hint,
        "grading_mode": "exact",
        "language": language,
        "explanation": explanation,
    }


FIXED_QUESTION_BANK = {
    "420-111": {
        "variables": [
            _mcq("420-111-variables-1", "Que vaut `age` après l'exécution de `int age = 18; age = 20;` ?", ["18", "20", "Une erreur"], "20", "Observe la deuxième affectation.", "La seconde affectation remplace 18 par 20."),
            _tf("420-111-variables-2", "L'instruction `String ville = \"Montréal\";` déclare une variable texte valide en Java.", "vrai", "Vérifie le type et les guillemets.", "`String` représente du texte et la chaîne utilise des guillemets doubles."),
            _gap("420-111-variables-3", "Complète le type permettant de stocker le nombre entier 28 dans `nombreEtudiants`.", "___ nombreEtudiants = 28;", "int", "java", "Cherche le type Java des nombres entiers.", "Le type `int` stocke un entier."),
        ],
        "affichage": [
            _mcq("420-111-affichage-1", "Quelle sortie produit `System.out.println(\"Bonjour\");` ?", ["Bonjour", "\"Bonjour\"", "Aucune sortie"], "Bonjour", "Les guillemets délimitent la chaîne; ils ne sont pas affichés.", "`println` affiche Bonjour puis passe à la ligne."),
            _tf("420-111-affichage-2", "`System.out.print(\"A\"); System.out.print(\"B\");` affiche A et B sur la même ligne.", "vrai", "Compare `print` et `println`.", "`print` n'ajoute pas de saut de ligne."),
            _gap("420-111-affichage-3", "Complète la méthode Java qui affiche le texte `Bienvenue` suivi d'un saut de ligne.", "System.out.___(\"Bienvenue\");", "println", "Il faut la variante qui passe ensuite à la ligne.", "La méthode `println` affiche puis ajoute un saut de ligne."),
        ],
        "conditions": [
            _mcq("420-111-conditions-1", "Avec `int note = 75;`, quel bloc s'exécute dans `if (note >= 60) { ... } else { ... }` ?", ["Le bloc `if`", "Le bloc `else`", "Les deux blocs"], "Le bloc `if`", "Compare 75 au seuil 60.", "75 est supérieur ou égal à 60; la condition est vraie."),
            _tf("420-111-conditions-2", "Dans `if (temperature < 0)`, le bloc s'exécute lorsque `temperature` vaut 5.", "faux", "Teste mentalement `5 < 0`.", "5 n'est pas inférieur à 0."),
            _gap("420-111-conditions-3", "Complète le mot-clé exécuté lorsque la condition `age >= 18` est fausse.", "if (age >= 18) { System.out.println(\"Adulte\"); } ___ { System.out.println(\"Mineur\"); }", "else", "Cherche l'alternative d'un `if`.", "Le mot-clé `else` introduit le bloc alternatif."),
        ],
        "comparaison": [
            _mcq("420-111-comparaison-1", "Avec `int a = 4; int b = 7;`, quelle expression est vraie ?", ["a > b", "a == b", "a < b"], "a < b", "Compare les deux valeurs.", "4 est inférieur à 7."),
            _tf("420-111-comparaison-2", "En Java, l'expression `5 == 5` vérifie l'égalité de deux valeurs.", "vrai", "Ne confonds pas comparaison et affectation.", "L'opérateur `==` compare deux valeurs."),
            _gap("420-111-comparaison-3", "Complète l'opérateur qui vérifie que `score` est différent de 0.", "boolean actif = score ___ 0;", "!=", "Cherche l'opérateur de différence.", "L'opérateur `!=` signifie « différent de »."),
        ],
        "boucles": [
            _mcq("420-111-boucles-1", "Combien de fois le corps de `for (int i = 0; i < 3; i++)` s'exécute-t-il ?", ["2 fois", "3 fois", "4 fois"], "3 fois", "Liste les valeurs prises par `i`.", "Le corps s'exécute pour i = 0, 1 et 2."),
            _tf("420-111-boucles-2", "Une boucle `while (compteur < 5)` peut ne jamais s'exécuter si `compteur` vaut déjà 5.", "vrai", "La condition est vérifiée avant le premier tour.", "Avec compteur = 5, la condition est fausse dès le départ."),
            _gap("420-111-boucles-3", "Complète l'incrément pour faire avancer `i` d'une unité à chaque tour.", "for (int i = 1; i <= 4; ___) { System.out.println(i); }", "i++", "Utilise l'opérateur d'incrémentation.", "`i++` ajoute 1 à `i`."),
        ],
        "fonctions": [
            _mcq("420-111-fonctions-1", "Que retourne `static int doubler(int n) { return n * 2; }` pour l'appel `doubler(4)` ?", ["4", "6", "8"], "8", "Remplace `n` par 4.", "La méthode calcule 4 × 2."),
            _tf("420-111-fonctions-2", "Dans `saluer(\"Lina\")`, la valeur `\"Lina\"` est un argument transmis à la méthode.", "vrai", "Distingue paramètre et valeur fournie à l'appel.", "La valeur fournie lors de l'appel est un argument."),
            _gap("420-111-fonctions-3", "Complète le mot-clé qui renvoie la somme calculée par cette méthode.", "static int additionner(int a, int b) { ___ a + b; }", "return", "La méthode doit remettre son résultat à l'appelant.", "Le mot-clé `return` renvoie la valeur calculée."),
        ],
        "algorithmes": [
            _mcq("420-111-algorithmes-1", "Pour trouver le plus grand de deux nombres, quelle séquence est correcte ?", ["Comparer les nombres, puis conserver le plus grand", "Additionner les nombres, puis diviser par deux", "Afficher les nombres sans les comparer"], "Comparer les nombres, puis conserver le plus grand", "L'objectif exige une décision fondée sur une comparaison.", "Un algorithme de maximum compare les valeurs et retient la plus grande."),
            _tf("420-111-algorithmes-2", "Dans un algorithme, changer l'ordre de deux étapes dépendantes peut modifier le résultat.", "vrai", "Pense à utiliser une valeur avant de la calculer.", "L'ordre des instructions est important lorsque leurs résultats dépendent les uns des autres."),
            _gap("420-111-algorithmes-3", "Complète l'opérateur pour conserver `b` lorsque `b` est plus grand que `a`.", "int maximum = a; if (b ___ a) { maximum = b; }", ">", "Le bloc doit s'exécuter seulement si `b` dépasse `a`.", "L'opérateur `>` vérifie que b est supérieur à a."),
        ],
    },
    "420-210": {
        "classes_objets": [
            _mcq("420-210-classes_objets-1", "Dans `Etudiant e = new Etudiant();`, que représente `e` ?", ["Une classe", "Un objet de type `Etudiant`", "Une méthode"], "Un objet de type `Etudiant`", "Observe l'utilisation de `new`.", "`new Etudiant()` crée un objet référencé par `e`."),
            _tf("420-210-classes_objets-2", "Une classe décrit les données et comportements que ses objets peuvent posséder.", "vrai", "Pense à la classe comme à un modèle.", "La classe sert de modèle aux objets."),
            _gap("420-210-classes_objets-3", "Complète le mot-clé qui crée une nouvelle instance de `Livre`.", "Livre livre = ___ Livre();", "new", "Cherche le mot-clé d'instanciation.", "Le mot-clé `new` crée l'objet."),
        ],
        "attributs_methodes": [
            _mcq("420-210-attributs_methodes-1", "Dans une classe `Compte`, quel membre représente le mieux une donnée persistante du compte ?", ["L'attribut `solde`", "La méthode `deposer()`", "Le mot-clé `class`"], "L'attribut `solde`", "Une donnée décrivant l'objet est stockée dans un champ.", "Le solde est un état de l'objet, donc un attribut."),
            _tf("420-210-attributs_methodes-2", "Une méthode peut lire ou modifier les attributs de l'objet auquel elle appartient.", "vrai", "Une méthode définit un comportement de l'objet.", "Les méthodes manipulent couramment l'état de l'objet."),
            _gap("420-210-attributs_methodes-3", "Complète l'accès à l'attribut `nom` de l'objet `client`.", "System.out.println(client.___);", "nom", "L'opérateur point est déjà présent.", "`client.nom` accède à l'attribut nom."),
        ],
        "constructeurs": [
            _mcq("420-210-constructeurs-1", "Quel est le rôle principal d'un constructeur ?", ["Initialiser un nouvel objet", "Détruire automatiquement une classe", "Afficher tous les attributs"], "Initialiser un nouvel objet", "Il est appelé lors de `new`.", "Le constructeur initialise l'état de l'objet créé."),
            _tf("420-210-constructeurs-2", "En Java, un constructeur porte le même nom que sa classe et n'indique aucun type de retour.", "vrai", "Compare la déclaration d'un constructeur à celle d'une méthode.", "Un constructeur a le nom de la classe et aucun type de retour."),
            _gap("420-210-constructeurs-3", "Dans le constructeur de `Produit`, complète la référence à l'attribut de l'objet.", "Produit(String nom) { ___.nom = nom; }", "this", "Il faut distinguer l'attribut du paramètre du même nom.", "`this.nom` désigne l'attribut de l'objet courant."),
        ],
        "encapsulation": [
            _mcq("420-210-encapsulation-1", "Quelle déclaration protège le mieux l'attribut `solde` contre un accès direct extérieur ?", ["private double solde;", "public double solde;", "static double solde;"], "private double solde;", "Cherche le modificateur d'accès le plus restrictif.", "`private` limite l'accès à la classe."),
            _tf("420-210-encapsulation-2", "Un setter peut valider une valeur avant de modifier un attribut privé.", "vrai", "L'encapsulation permet de contrôler les modifications.", "Le setter peut refuser ou transformer une valeur invalide."),
            _gap("420-210-encapsulation-3", "Complète le modificateur qui rend `age` accessible uniquement dans sa classe.", "___ int age;", "private", "Utilise le niveau d'accès le plus restrictif.", "`private` cache l'attribut à l'extérieur de la classe."),
        ],
        "heritage": [
            _mcq("420-210-heritage-1", "Quelle déclaration indique que `Chien` hérite de `Animal` ?", ["class Chien extends Animal", "class Chien implements Animal", "class Animal extends Chien"], "class Chien extends Animal", "En Java, l'héritage de classe utilise un mot-clé précis.", "`extends` établit l'héritage entre classes."),
            _tf("420-210-heritage-2", "Une sous-classe peut réutiliser les méthodes accessibles de sa classe parent.", "vrai", "L'héritage favorise la réutilisation.", "Les membres accessibles du parent sont hérités."),
            _gap("420-210-heritage-3", "Complète le mot-clé d'héritage entre `Voiture` et `Vehicule`.", "class Voiture ___ Vehicule { }", "extends", "Il relie une sous-classe à sa classe parent.", "Le mot-clé `extends` déclare l'héritage."),
        ],
        "polymorphisme": [
            _mcq("420-210-polymorphisme-1", "Avec `Animal a = new Chien();`, quelle version de `parler()` est appelée si `Chien` redéfinit cette méthode ?", ["Celle de `Chien`", "Toujours celle de `Animal`", "Aucune méthode"], "Celle de `Chien`", "Le type réel de l'objet détermine la méthode redéfinie.", "Le dispatch dynamique appelle la version de Chien."),
            _tf("420-210-polymorphisme-2", "Le polymorphisme permet d'utiliser une référence du type parent pour désigner un objet enfant.", "vrai", "Relis l'exemple `Animal a = new Chien()`.", "Une référence parent peut désigner une instance d'une sous-classe."),
            _gap("420-210-polymorphisme-3", "Complète l'annotation signalant qu'une méthode redéfinit celle du parent.", "___\npublic void parler() { System.out.println(\"Miaou\"); }", "@Override", "C'est une annotation Java placée avant la méthode.", "`@Override` indique une redéfinition."),
        ],
        "abstraction": [
            _mcq("420-210-abstraction-1", "Pourquoi déclarer une méthode abstraite dans `Forme` ?", ["Imposer aux sous-classes de fournir son comportement", "Créer automatiquement tous les objets", "Rendre tous les attributs publics"], "Imposer aux sous-classes de fournir son comportement", "Une méthode abstraite définit une obligation sans implémentation.", "Les sous-classes concrètes doivent implémenter la méthode."),
            _tf("420-210-abstraction-2", "On peut instancier directement une classe déclarée `abstract` avec `new`.", "faux", "Une classe abstraite est incomplète.", "Une classe abstraite ne peut pas être instanciée directement."),
            _gap("420-210-abstraction-3", "Complète le mot-clé qui rend la classe `Forme` abstraite.", "public ___ class Forme { }", "abstract", "Le même mot-clé s'applique aux classes et aux méthodes abstraites.", "`abstract` déclare une classe abstraite."),
        ],
        "interfaces": [
            _mcq("420-210-interfaces-1", "Quelle déclaration indique que `Imprimante` respecte le contrat `Imprimable` ?", ["class Imprimante implements Imprimable", "class Imprimante extends Imprimable", "interface Imprimante new Imprimable"], "class Imprimante implements Imprimable", "Une classe réalise une interface avec un mot-clé spécifique.", "`implements` relie une classe à une interface."),
            _tf("420-210-interfaces-2", "Une classe Java peut implémenter plusieurs interfaces.", "vrai", "Distingue interfaces et héritage de classes.", "Java permet à une classe d'implémenter plusieurs interfaces."),
            _gap("420-210-interfaces-3", "Complète le mot-clé qui déclare le contrat `Payable`.", "public ___ Payable { void payer(); }", "interface", "Il faut déclarer un type de contrat, pas une classe.", "Le mot-clé `interface` déclare une interface."),
        ],
    },
    "420-112": {
        "html": [
            _mcq("420-112-html-1", "Quel élément contient le contenu visible principal d'une page HTML ?", ["<body>", "<head>", "<title>"], "<body>", "Pense à la partie rendue dans la fenêtre du navigateur.", "Le contenu visible se place dans `<body>`."),
            _tf("420-112-html-2", "La déclaration `<!DOCTYPE html>` indique au navigateur qu'il s'agit d'un document HTML5.", "vrai", "Cette déclaration se trouve au début du document.", "Le doctype active l'interprétation HTML5."),
            _gap("420-112-html-3", "Complète le nom de la balise racine ouvrante d'une page Web.", "<___ lang=\"fr\">", "html", "Elle englobe toute la page.", "La balise racine est `<html>`."),
        ],
        "balises": [
            _mcq("420-112-balises-1", "Quelle balise convient à un titre principal de page ?", ["<h1>", "<p>", "<span>"], "<h1>", "Les niveaux de titres commencent par 1.", "`<h1>` représente le titre principal."),
            _tf("420-112-balises-2", "La balise `<p>` sert à structurer un paragraphe de texte.", "vrai", "La lettre p rappelle le mot paragraphe.", "`<p>` définit un paragraphe."),
            _gap("420-112-balises-3", "Complète le nom de la balise ouvrante qui crée une liste non ordonnée.", "<___>\n  <li>HTML</li>\n  <li>CSS</li>", "ul", "Il faut une liste à puces, non numérotée.", "La balise `<ul>` crée une liste non ordonnée."),
        ],
        "liens_images": [
            _mcq("420-112-liens_images-1", "Quel attribut indique l'adresse de destination d'un lien `<a>` ?", ["href", "src", "alt"], "href", "Cherche l'attribut propre aux hyperliens.", "L'attribut `href` contient la destination du lien."),
            _tf("420-112-liens_images-2", "Dans `<img src=\"logo.png\">`, l'attribut `src` indique le fichier image que le navigateur doit charger.", "vrai", "Observe le rôle de la valeur `logo.png`.", "L'attribut `src` fournit l'adresse du fichier image à charger."),
            _gap("420-112-liens_images-3", "Complète le nom de l'attribut qui fournit une description textuelle de l'image.", "<img src=\"logo.png\" ___=\"Logo EDUCARE\">", "alt", "Cet attribut est notamment utilisé par les lecteurs d'écran.", "L'attribut `alt` fournit le texte alternatif de l'image."),
        ],
        "css": [
            _mcq("420-112-css-1", "Quelle règle rend le texte des paragraphes bleu ?", ["p { color: blue; }", "p { background: blue; }", "p { font-size: blue; }"], "p { color: blue; }", "Cherche la propriété de couleur du texte.", "La propriété `color` contrôle la couleur du texte."),
            _tf("420-112-css-2", "Dans `.carte { padding: 16px; }`, le sélecteur `.carte` cible les éléments ayant la classe `carte`.", "vrai", "Le point introduit un sélecteur de classe.", "En CSS, `.nom` cible une classe."),
            _gap("420-112-css-3", "Complète la propriété qui met le titre en caractères gras.", "h1 { ___: bold; }", "font-weight", "Elle contrôle l'épaisseur des caractères.", "La propriété `font-weight` contrôle la graisse du texte."),
        ],
        "mise_en_page": [
            _mcq("420-112-mise_en_page-1", "Quelle déclaration active Flexbox sur `.conteneur` ?", ["display: flex;", "position: flex;", "layout: flex;"], "display: flex;", "Flexbox est une valeur de la propriété d'affichage.", "`display: flex` transforme l'élément en conteneur flex."),
            _tf("420-112-mise_en_page-2", "Avec `display: flex`, `gap: 20px` ajoute un espace de 20 pixels entre les éléments enfants.", "vrai", "La propriété `gap` agit entre les éléments.", "`gap` définit l'espacement entre les éléments flex."),
            _gap("420-112-mise_en_page-3", "Complète la valeur qui centre horizontalement les éléments d'un conteneur flex.", ".menu { display: flex; justify-content: ___; }", "center", "La propriété agit sur l'axe principal.", "`justify-content: center` centre les éléments sur l'axe principal."),
        ],
        "responsive": [
            _mcq("420-112-responsive-1", "Quelle règle applique des styles lorsque la largeur de l'écran est au plus 600 px ?", ["@media (max-width: 600px)", "@media (min-width: 600px)", "@screen (width: 600px)"], "@media (max-width: 600px)", "Le mot `max` fixe une largeur maximale.", "`max-width: 600px` cible les écrans de 600 px ou moins."),
            _tf("420-112-responsive-2", "La balise viewport aide une page à s'adapter correctement à la largeur d'un appareil mobile.", "vrai", "Elle influence l'échelle et la largeur d'affichage.", "Le viewport configure l'affichage de la page sur les appareils mobiles."),
            _gap("420-112-responsive-3", "Complète la valeur qui permet à une image de ne pas dépasser la largeur de son conteneur.", "img { max-width: ___; height: auto; }", "100%", "La valeur doit représenter toute la largeur disponible.", "`max-width: 100%` limite l'image à la largeur du conteneur."),
        ],
    },
}


# Questions déterministes du parcours Python. Elles conservent le protocole
# pédagogique commun : compréhension, vérification, puis application.
PYTHON_QUESTION_SPECS = {
    "variables": ("Une variable associe un nom à une valeur.", "age = ___", "18", "Affecte l'entier 18 à age."),
    "types": ("type() permet d'inspecter le type d'une valeur.", "type(3.5).__name__ == \"___\"", "float", "Indique le type Python de 3.5."),
    "operateurs": ("// effectue une division entière.", "reste = 7 ___ 2", "%", "Complète avec l'opérateur donnant le reste."),
    "entrees_sorties": ("input() retourne une chaîne de caractères.", "age = ___(input(\"Âge : \"))", "int", "Convertis la saisie en entier."),
    "conditions": ("L'indentation délimite les blocs d'une condition Python.", "___ note >= 60:\n    print(\"Réussi\")", "if", "Introduis la condition."),
    "boucle_for": ("for parcourt les éléments d'un itérable.", "for i in ___(3):\n    print(i)", "range", "Produis les valeurs 0, 1 et 2."),
    "boucle_while": ("while répète un bloc tant que sa condition reste vraie.", "n = 3\nwhile n > 0:\n    n ___ 1", "-=", "Fais diminuer n à chaque tour."),
    "fonctions": ("return renvoie une valeur au code appelant.", "def carre(x):\n    ___ x * x", "return", "Renvoie le résultat calculé."),
    "listes": ("Une liste Python est ordonnée et modifiable.", "notes = [70, 80]\nnotes.___(90)", "append", "Ajoute 90 à la fin de la liste."),
    "tuples": ("Un tuple est une séquence non modifiable.", "point = (3, 4)\ny = point[___]", "1", "Sélectionne la deuxième valeur."),
    "ensembles": ("Un ensemble conserve des éléments uniques.", "communs = {1, 2, 3} ___ {2, 3, 4}", "&", "Effectue l'intersection."),
    "dictionnaires": ("Un dictionnaire associe des clés à des valeurs.", "note = etudiant.___(\"note\", 0)", "get", "Lis la clé avec une valeur par défaut."),
    "fichiers": ("with ferme automatiquement le fichier à la fin du bloc.", "with open(\"notes.txt\", \"r\", ___=\"utf-8\") as fichier:", "encoding", "Précise l'encodage du texte."),
    "exceptions": ("except permet de traiter une erreur attendue.", "try:\n    nombre = int(texte)\n___ ValueError:\n    print(\"Entrée invalide\")", "except", "Intercepte l'erreur de conversion."),
    "poo": ("__init__ initialise une nouvelle instance.", "class Compteur:\n    def ___(self):\n        self.valeur = 0", "__init__", "Complète le nom de l'initialiseur."),
    "recursivite": ("Une fonction récursive doit comporter un cas de base.", "def factorielle(n):\n    if n <= 1:\n        return ___", "1", "Complète la valeur du cas de base."),
    "tests": ("Un test compare un résultat obtenu à un résultat attendu.", "___ addition(2, 3) == 5", "assert", "Ajoute une assertion Python."),
}


def _get_python_questions(concept_key: str) -> list[dict]:
    try:
        statement, starter_code, answer, application_hint = (
            PYTHON_QUESTION_SPECS[concept_key]
        )
    except KeyError as error:
        raise KeyError(f"Aucune question Python pour {concept_key}.") from error

    title = concept_key.replace("_", " ")
    return [
        _mcq(
            f"python-{concept_key}-1",
            f"Quelle affirmation décrit correctement le concept « {title} » ?",
            [
                statement,
                "Ce concept ne s'applique qu'aux commentaires du programme.",
                "Ce concept exige toujours une bibliothèque externe.",
            ],
            statement,
            "Appuie-toi sur la définition présentée dans le cours.",
            statement,
        ),
        _tf(
            f"python-{concept_key}-2",
            statement,
            "vrai",
            "Vérifie cette affirmation dans l'explication et l'exemple.",
            statement,
        ),
        _gap(
            f"python-{concept_key}-3",
            application_hint,
            starter_code,
            answer,
            "python",
            application_hint,
            f"La réponse attendue est `{answer}`.",
        ),
    ]


def get_fixed_questions(module_code: str, concept_key: str) -> list[dict]:
    """Retourne une copie indépendante des trois questions du pilote."""
    questions = (
        _get_python_questions(concept_key)
        if module_code == "python"
        else FIXED_QUESTION_BANK.get(module_code, {}).get(concept_key)
    )

    if questions is None:
        raise KeyError(
            f"Aucune question fixe pour {module_code}/{concept_key}."
        )

    result = deepcopy(questions)
    elements = get_concept_elements(module_code, concept_key)

    for question, element in zip(result, elements, strict=True):
        question["element_key"] = element["key"]
        question["element_title"] = element["title"]

        # Mélanger uniquement les choix des QCM.
        # expected_answer contient le texte de la bonne réponse,
        # donc la correction reste valide après le mélange.
        if question.get("type") == "mcq":
            choices = question.get("choices")

            if isinstance(choices, list) and len(choices) > 1:
                random.shuffle(choices)

    return result
