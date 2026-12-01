import Link from "next/link"
import {
  Code2,
  Database,
  Gamepad2,
  Monitor,
  Network,
  Settings,
  Shield,
  Wifi,
} from "lucide-react"

const domains = [
  { name: "Programmation", icon: Code2 },
  { name: "Bases de données", icon: Database },
  { name: "Réseaux", icon: Network },
  { name: "Cybersécurité", icon: Shield },
  { name: "Développement Web", icon: Monitor },
  { name: "Jeux vidéo", icon: Gamepad2 },
  { name: "IoT", icon: Wifi },
  { name: "Systèmes", icon: Settings },
]

const matrixPatterns = [
  "0101101011010010110100101101011010010110010110101101001011010010",
  "1100101010011010011011010010101101001011010010110100101101001011",
  "0011010110100101101010011010010110100101101001011010010110100101",
  "1010011011001010100101101001011010011010010110100101101001011010",
  "0110100101101010011010010110100101101001011010010110100101101001",
  "1001011010010110100101101010011010010110010110101001011010010110",
  "1011010010110100101011010010110100101101010010110100101101001011",
  "0100101101010011010010110100101101001011010010110100101101010010",
]

const matrixColumns = Array.from({ length: 48 }, (_, index) => ({
  left: `${index * 2.12}%`,
  duration: `${10 + (index % 11)}s`,
  delay: `-${(index * 1.37) % 18}s`,
  symbols: matrixPatterns[index % matrixPatterns.length],
}))

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-black text-white">
      {/* Pluie numérique inspirée de Matrix */}
<div
  aria-hidden="true"
  className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
>
  <div
    className="absolute inset-0"
    style={{
      background:
        "radial-gradient(circle at center, rgba(109,40,217,0.16), transparent 65%)",
    }}
  />

  {matrixColumns.map((column, index) => (
  <div
    key={index}
    className="matrix-column absolute top-0 font-mono text-[13px] font-bold leading-[17px]"
    style={{
      left: column.left,
      animationDuration: column.duration,
      animationDelay: column.delay,
      color: "rgba(167, 139, 250, 0.28)",
      textShadow: "0 0 6px rgba(139, 92, 246, 0.55)",
    }}
  >
    {column.symbols.split("").map((symbol, symbolIndex) => (
      <span
        key={symbolIndex}
        className="block"
        style={{
          opacity:
            symbolIndex === 0
              ? 1
              : 0.25 + ((symbolIndex + index) % 6) * 0.12,
        }}
      >
        {symbol}
      </span>
    ))}
  </div>
))}
  {/* Assombrit légèrement le centre pour préserver la lecture */}
  <div className="absolute inset-0 bg-black/35" />
</div>
      {/* Fond décoratif en filigrane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Halo violet */}
        <div
          className="absolute left-1/2 top-1/2 h-[750px] w-[750px]
                     -translate-x-1/2 -translate-y-1/2 rounded-full
                     blur-[140px]"
          style={{
            backgroundColor: "rgba(109, 40, 217, 0.20)",
          }}
        />

        {/* Nom EDUCARE en filigrane */}
        {/* <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2
                     -translate-y-1/2 whitespace-nowrap text-[17vw]
                     font-black tracking-[0.12em]"
          style={{
            color: "rgba(167, 139, 250, 0.10)",
          }}
        >
          EDUCARE
        </div> */}

        {/* Quadrillage discret */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(
                rgba(139, 92, 246, 0.06) 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                rgba(139, 92, 246, 0.06) 1px,
                transparent 1px
              )
            `,
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      {/* En-tête */}
      <header className="relative z-10 border-b border-violet-500/20 bg-black/20 backdrop-blur-sm">
  <div className="w-full px-5 py-5 sm:px-8 lg:flex lg:items-center lg:justify-between lg:px-16">
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-4">
        <span className="whitespace-nowrap text-2xl font-bold sm:text-3xl">
          △ EDUCARE
        </span>

        <Link
          href="/faq"
          className="font-semibold text-zinc-200 transition hover:text-violet-300 lg:hidden"
        >
          FAQ
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {/* <span className="rounded-full border border-violet-400/40 bg-violet-500/10 px-4 py-1.5 text-sm font-semibold text-violet-300 lg:hidden">
          Enseignants
        </span> */}

        <p className="text-sm leading-5 text-zinc-500 sm:text-base">
          Accompagnement pédagogique adaptatif et empathique
        </p>
      </div>
    </div>

    <nav
      className="hidden items-center gap-8 lg:flex"
      aria-label="Informations"
    >
      {/* <span className="font-semibold text-violet-300">
        Version enseignants
      </span> */}

      <Link
        href="/faq"
        className="font-semibold text-zinc-200 transition hover:text-violet-300"
      >
        FAQ
      </Link>
    </nav>
  </div>
</header>

      {/* Présentation */}
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
        <div className="mb-10 flex flex-wrap justify-center gap-4 rounded-2xl border border-white/10 bg-black/20 px-8 py-4 text-sm font-semibold backdrop-blur-sm sm:gap-8">
          <span>RAG pédagogique</span>
          <span>Empathie adaptative</span>
          <span>Suivi personnalisé</span>
        </div>

        <h1 className="max-w-5xl text-4xl font-light leading-tight sm:text-6xl">
          Découvrir EDUCARE
        </h1>

        <p className="mt-8 max-w-4xl text-xl leading-relaxed text-zinc-300">
          Examinez les réponses contextualisées, les explications
          progressives, les activités d’apprentissage et le soutien
          empathique proposés aux étudiants en techniques de
          l’informatique.
        </p>

        <Link
          href="/learning"
          className="mt-12 rounded-2xl bg-white px-12 py-5
                     font-semibold text-black transition
                     hover:bg-zinc-200"
        >
          Explorer EDUCARE
        </Link>
      </section>

      {/* Domaines informatiques */}
      <section className="relative z-10 grid grid-cols-2 border-t border-violet-500/30 md:grid-cols-4 lg:grid-cols-8">
  {domains.map(({ name, icon: Icon }) => (
    <div
      key={name}
      className="
        group relative flex min-h-36 flex-col items-center justify-center
        gap-4 overflow-hidden border-b border-r border-violet-500/20
        bg-gradient-to-b from-violet-950/20 to-black/40
        p-8 text-center text-zinc-400 backdrop-blur-sm
        transition-all duration-300
        hover:border-violet-400/70
        hover:bg-violet-950/40
        hover:text-violet-100
        hover:shadow-[inset_0_0_30px_rgba(139,92,246,0.16),0_0_22px_rgba(139,92,246,0.18)]
      "
    >
      {/* Reflet violet supérieur */}
      <div
        aria-hidden="true"
        className="
          absolute inset-x-0 top-0 h-px
          bg-gradient-to-r from-transparent via-violet-400/70 to-transparent
          opacity-40 transition-opacity duration-300
          group-hover:opacity-100
        "
      />

      {/* Halo derrière l’icône */}
      <div
        aria-hidden="true"
        className="
          absolute left-1/2 top-1/2 h-20 w-20
          -translate-x-1/2 -translate-y-1/2
          rounded-full bg-violet-500/0 blur-2xl
          transition-all duration-300
          group-hover:bg-violet-500/20
        "
      />

      <Icon
        size={34}
        strokeWidth={2}
        aria-hidden="true"
        className="
          relative z-10 transition-all duration-300
          group-hover:scale-110
          group-hover:text-violet-300
          group-hover:drop-shadow-[0_0_8px_rgba(167,139,250,0.8)]
        "
      />

      <span className="relative z-10 text-sm font-medium">
        {name}
      </span>
    </div>
  ))}
</section>
      <style>{`
  @keyframes matrix-fall {
    from {
      transform: translateY(-120%);
    }

    to {
      transform: translateY(120vh);
    }
  }

  .matrix-column {
    animation-name: matrix-fall;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
    will-change: transform;
  }

  @media (prefers-reduced-motion: reduce) {
    .matrix-column {
      animation: none;
      transform: translateY(0);
      opacity: 0.35;
    }
  }
`}</style>
    </main>
    
  )
}