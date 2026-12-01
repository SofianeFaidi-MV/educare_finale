import type { CourseId } from "@/lib/learning-paths"
import type { PretestQuestion } from "@/lib/pretest-questions"

export const POSTTEST_QUESTIONS: Record<CourseId, PretestQuestion[]> = {
  "420-111": [
    { id: "111-post-q1", prompt: "Quelle déclaration crée correctement une variable entière Java?", options: ["integer age = 18", "int age = 18;", "age int = 18;", "number age := 18"] },
    { id: "111-post-q2", prompt: "Que produit System.out.println(\"Bonjour\");?", options: ["Une variable", "Une erreur", "Le texte Bonjour dans la console", "Un fichier"] },
    { id: "111-post-q3", prompt: "Que vaut 9 % 4 en Java?", options: ["1", "2", "2.25", "4"] },
    { id: "111-post-q4", prompt: "Quelle condition vérifie que score est différent de 10?", options: ["score =! 10", "score <> 10", "score != 10", "score = 10"] },
    { id: "111-post-q5", prompt: "Quelle structure convient pour exécuter un bloc seulement si age >= 18?", options: ["if", "class", "import", "return type"] },
    { id: "111-post-q6", prompt: "Quelle boucle répète un traitement tant qu’une condition reste vraie?", options: ["while", "if", "switch", "method"] },
    { id: "111-post-q7", prompt: "Pour un tableau int[] valeurs = new int[5], quel est le dernier indice valide?", options: ["3", "4", "5", "6"] },
    { id: "111-post-q8", prompt: "Quelle instruction quitte une méthode en retournant une valeur?", options: ["break", "return", "continue", "void"] },
    { id: "111-post-q9", prompt: "Une variable déclarée dans un bloc if est normalement accessible…", options: ["uniquement dans ce bloc", "dans toutes les classes", "dans tout le projet", "uniquement dans main"] },
    { id: "111-post-q10", prompt: "Quelle signature déclare une méthode retournant un int?", options: ["void calcul()", "int calcul()", "return calcul()", "method<int> calcul"] },
  ],
  "420-210": [
    { id: "210-post-q1", prompt: "Un objet est…", options: ["une instance d’une classe", "une boucle spéciale", "un fichier source", "un mot-clé"] },
    { id: "210-post-q2", prompt: "Quelle expression instancie correctement la classe Etudiant?", options: ["Etudiant()", "new Etudiant()", "class Etudiant()", "create Etudiant"] },
    { id: "210-post-q3", prompt: "Pourquoi place-t-on souvent les attributs en private?", options: ["Pour empêcher toute utilisation", "Pour contrôler l’accès à l’état", "Pour les rendre globaux", "Pour accélérer les boucles"] },
    { id: "210-post-q4", prompt: "Si Chat hérite de Animal, quelle déclaration est correcte?", options: ["class Chat extends Animal", "class Chat inherits Animal", "class Animal extends Chat", "class Chat uses Animal"] },
    { id: "210-post-q5", prompt: "Appeler parler() sur une référence Animal contenant un Chat illustre…", options: ["l’encapsulation", "le polymorphisme", "une constante", "une exception"] },
    { id: "210-post-q6", prompt: "Un constructeur Java porte normalement…", options: ["le même nom que la classe", "le nom main", "le nom build", "n’importe quel nom"] },
    { id: "210-post-q7", prompt: "super() sert principalement à…", options: ["appeler un constructeur de la classe mère", "créer une interface", "rendre une méthode privée", "supprimer l’objet"] },
    { id: "210-post-q8", prompt: "Une classe qui respecte une interface utilise le mot-clé…", options: ["extends toujours", "implements", "interfaceOf", "override"] },
    { id: "210-post-q9", prompt: "Deux méthodes de même nom avec des paramètres différents illustrent…", options: ["la surcharge", "la suppression", "la compilation conditionnelle", "l’encapsulation"] },
    { id: "210-post-q10", prompt: "Quel modificateur rend un membre accessible partout?", options: ["private", "protected", "public", "final"] },
  ],
  "420-112": [
    { id: "112-post-q1", prompt: "Quelle balise définit le titre principal visible d’une page?", options: ["<h1>", "<title>", "<head>", "<meta>"] },
    { id: "112-post-q2", prompt: "Quelle règle CSS colore le texte en rouge?", options: ["font-color: red", "text: red", "color: red", "foreground: red"] },
    { id: "112-post-q3", prompt: "Quel attribut de <a> contient l’adresse de destination?", options: ["src", "href", "alt", "target-url"] },
    { id: "112-post-q4", prompt: "Quel sélecteur cible tous les éléments de classe carte?", options: ["#carte", ".carte", "@carte", "carte#"] },
    { id: "112-post-q5", prompt: "Pourquoi l’attribut alt est-il important?", options: ["Il remplace le CSS", "Il soutient l’accessibilité et décrit l’image", "Il charge JavaScript", "Il change la taille de l’image"] },
    { id: "112-post-q6", prompt: "Quel événement JavaScript correspond à un clic?", options: ["submit-only", "click", "hover-css", "load-file"] },
    { id: "112-post-q7", prompt: "Que retourne document.querySelector(\".menu\")?", options: ["Le premier élément correspondant", "Tous les fichiers CSS", "Une nouvelle page", "Le serveur Web"] },
    { id: "112-post-q8", prompt: "Dans Flexbox, quelle propriété aligne les éléments sur l’axe principal?", options: ["justify-content", "font-align", "main-axis", "position-content"] },
    { id: "112-post-q9", prompt: "Quelle méthode HTTP est couramment utilisée pour envoyer de nouvelles données?", options: ["GET", "POST", "READ", "FETCHONLY"] },
    { id: "112-post-q10", prompt: "Où place-t-on habituellement les métadonnées d’une page HTML?", options: ["Dans <body>", "Dans <footer>", "Dans <head>", "Dans <main>"] },
  ],
  // La version enseignants contourne les évaluations. Cette entrée vide
  // conserve néanmoins l'exhaustivité du type CourseId.
  python: [],
}
