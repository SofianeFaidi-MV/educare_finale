/**
 * Affiche un indicateur visuel de traitement ou de chargement.
 * Utilise une animation de points pour signaler à l’apprenant qu’une réponse
 * ou une action est en cours d’exécution.
 */

function Thinking() {
  return (
    <div className="flex gap-1">
      <div className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" />
      <div className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:0.1s]" />
      <div className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:0.2s]" />
    </div>
  )
}