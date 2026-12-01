/**
 * Définit les parcours d’apprentissage disponibles dans EDUCARE.
 * Associe chaque cours à la liste de ses concepts pédagogiques.
 */

export type LearningConcept = {
  key: string
  label: string
}

export const learningPaths = {
  "420-111": [
    {
      key: "variables",
      label: "Variables",
    },
    {
      key: "affichage",
      label: "Affichage",
    },
    {
      key: "conditions",
      label: "Conditions",
    },
    {
      key: "comparaison",
      label: "Comparaison",
    },
    {
      key: "boucles",
      label: "Boucles",
    },
    {
      key: "fonctions",
      label: "Fonctions",
    },
    {
      key: "algorithmes",
      label: "Algorithmes",
    },
  ],

  "420-210": [
    {
      key: "classes_objets",
      label: "Classes et objets",
    },
    {
      key: "attributs_methodes",
      label: "Attributs et méthodes",
    },
    {
      key: "constructeurs",
      label: "Constructeurs",
    },
    {
      key: "encapsulation",
      label: "Encapsulation",
    },
    {
      key: "heritage",
      label: "Héritage",
    },
    {
      key: "polymorphisme",
      label: "Polymorphisme",
    },
    {
      key: "abstraction",
      label: "Abstraction",
    },
    {
      key: "interfaces",
      label: "Interfaces",
    },
  ],

  "420-112": [
    {
      key: "html",
      label: "HTML",
    },
    {
      key: "balises",
      label: "Balises HTML",
    },
    {
      key: "liens_images",
      label: "Liens et images",
    },
    {
      key: "css",
      label: "CSS",
    },
    {
      key: "mise_en_page",
      label: "Mise en page",
    },
    {
      key: "responsive",
      label: "Responsive Design",
    },
  ],

  python: [
    { key: "variables", label: "Variables et affectation" },
    { key: "types", label: "Types de base" },
    { key: "operateurs", label: "Opérations et comparaisons" },
    { key: "entrees_sorties", label: "Entrées et sorties" },
    { key: "conditions", label: "Conditions" },
    { key: "boucle_for", label: "Boucle for" },
    { key: "boucle_while", label: "Boucle while" },
    { key: "fonctions", label: "Fonctions" },
    { key: "listes", label: "Listes" },
    { key: "tuples", label: "Tuples" },
    { key: "ensembles", label: "Ensembles" },
    { key: "dictionnaires", label: "Dictionnaires" },
    { key: "fichiers", label: "Fichiers texte" },
    { key: "exceptions", label: "Exceptions" },
    { key: "poo", label: "Programmation orientée objet" },
    { key: "recursivite", label: "Récursivité" },
    { key: "tests", label: "Tests et débogage" },
  ],
} as const

export type CourseId = keyof typeof learningPaths
