import type { CourseId } from "@/lib/learning-paths"

export type PretestQuestion = {
  id: string
  prompt: string
  options: string[]
}

export const PRETEST_QUESTIONS: Record<CourseId, PretestQuestion[]> = {
  "420-111": [
    { id: "111-q1", prompt: "Quel type Java convient à un nombre entier?", options: ["String", "int", "boolean", "double[]"] },
    { id: "111-q2", prompt: "Quelle instruction affiche un texte dans la console Java?", options: ["print.console()", "Console.write()", "System.out.println()", "echo"] },
    { id: "111-q3", prompt: "Que vaut 7 / 2 lorsque les deux opérandes sont des int en Java?", options: ["3", "3.5", "4", "Erreur"] },
    { id: "111-q4", prompt: "Quel opérateur teste l’égalité de deux valeurs primitives?", options: ["=", "==", "!=", ":="] },
    { id: "111-q5", prompt: "Quelle structure permet de choisir entre deux traitements?", options: ["if / else", "for", "class", "import"] },
    { id: "111-q6", prompt: "Quelle boucle est adaptée lorsque le nombre de répétitions est connu?", options: ["if", "switch", "for", "try"] },
    { id: "111-q7", prompt: "Quel est le premier indice d’un tableau Java?", options: ["-1", "0", "1", "Cela dépend du tableau"] },
    { id: "111-q8", prompt: "Quel mot-clé permet de créer une méthode qui ne retourne aucune valeur?", options: ["null", "empty", "void", "return"] },
    { id: "111-q9", prompt: "Que signifie une variable locale?", options: ["Elle est accessible partout", "Elle est déclarée dans une méthode ou un bloc", "Elle est toujours constante", "Elle contient uniquement du texte"] },
    { id: "111-q10", prompt: "Quel symbole termine normalement une instruction Java?", options: [":", ".", ";", ","] },
  ],
  "420-210": [
    { id: "210-q1", prompt: "Une classe représente principalement…", options: ["une instance unique", "un modèle pour créer des objets", "une boucle", "un fichier texte"] },
    { id: "210-q2", prompt: "Quel mot-clé Java crée un objet?", options: ["class", "new", "this", "extends"] },
    { id: "210-q3", prompt: "L’encapsulation consiste notamment à…", options: ["rendre tous les attributs publics", "masquer l’état interne derrière une interface", "supprimer les méthodes", "dupliquer les classes"] },
    { id: "210-q4", prompt: "Quel mot-clé exprime l’héritage entre deux classes Java?", options: ["implements", "inherits", "extends", "superclass"] },
    { id: "210-q5", prompt: "Le polymorphisme permet…", options: ["d’utiliser une référence générale pour plusieurs types concrets", "de supprimer les constructeurs", "d’interdire l’héritage", "de rendre une variable constante"] },
    { id: "210-q6", prompt: "Quel est le rôle principal d’un constructeur?", options: ["Détruire l’objet", "Initialiser l’objet", "Importer une bibliothèque", "Afficher automatiquement l’objet"] },
    { id: "210-q7", prompt: "Dans une méthode d’instance, this désigne…", options: ["la classe mère", "l’objet courant", "une variable globale", "le prochain objet"] },
    { id: "210-q8", prompt: "Une interface Java contient principalement…", options: ["un contrat de comportements", "une base de données", "uniquement des objets", "une boucle principale"] },
    { id: "210-q9", prompt: "La redéfinition d’une méthode héritée est signalée couramment par…", options: ["@Override", "@Replace", "@Inherited", "@Method"] },
    { id: "210-q10", prompt: "Quel niveau d’accès limite un membre à sa propre classe?", options: ["public", "protected", "private", "static"] },
  ],
  "420-112": [
    { id: "112-q1", prompt: "Quel langage structure le contenu d’une page Web?", options: ["CSS", "HTML", "SQL", "Java"] },
    { id: "112-q2", prompt: "Quel langage gère principalement la présentation visuelle d’une page?", options: ["CSS", "HTML", "Python", "JSON"] },
    { id: "112-q3", prompt: "Quel élément HTML crée un lien?", options: ["<p>", "<img>", "<a>", "<link-text>"] },
    { id: "112-q4", prompt: "Quel sélecteur CSS cible un identifiant nommé menu?", options: [".menu", "#menu", "menu()", "@menu"] },
    { id: "112-q5", prompt: "Quel attribut fournit une description textuelle à une image?", options: ["src", "href", "alt", "title-only"] },
    { id: "112-q6", prompt: "JavaScript s’exécute principalement pour…", options: ["ajouter des comportements interactifs", "remplacer toutes les balises HTML", "créer uniquement des styles", "compiler le navigateur"] },
    { id: "112-q7", prompt: "Quelle méthode sélectionne un élément par son identifiant?", options: ["document.getElementById()", "document.findClass()", "window.getId()", "html.select()"] },
    { id: "112-q8", prompt: "Quelle propriété CSS active couramment une mise en page Flexbox?", options: ["position: flex", "display: flex", "layout: flex", "flex: display"] },
    { id: "112-q9", prompt: "Une requête HTTP GET sert normalement à…", options: ["récupérer une ressource", "supprimer automatiquement un serveur", "compiler du CSS", "créer une classe Java"] },
    { id: "112-q10", prompt: "Quelle balise contient le contenu visible principal d’une page?", options: ["<head>", "<meta>", "<body>", "<style>"] },
  ],
  // La version enseignants contourne les évaluations. Cette entrée vide
  // conserve néanmoins l'exhaustivité du type CourseId.
  python: [],
}
