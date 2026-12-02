import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import NavBar from "../components/Navbar"
import StarBackground from "../components/StarBackground"
import Reveal from "../components/Reveal"
import Logo from "../components/Logo"
import { Users, BookOpen, Clock, MapPin, Music } from "../components/Icons"
import { useTilt } from "../hooks/useTilt"
import './Home.css'
import { tomes } from '../data/tomes'
import { characters, vampires } from '../data/characters'
import { arcs } from '../data/arcs'
import { lieux } from '../data/lieux'
import { musiques } from '../data/musiques'

const sections = [
    { to: "/personnages", titre: "Personnages", desc: "Humains et vampires de l'histoire", Icon: Users, total: characters.length + vampires.length },
    { to: "/tomes", titre: "Tomes", desc: "Les volumes du manga", Icon: BookOpen, total: tomes.length },
    { to: "/chronologie", titre: "Chronologie", desc: "Les grands arcs narratifs", Icon: Clock, total: arcs.length },
    { to: "/lieux", titre: "Lieux", desc: "Les décors clés de l'histoire", Icon: MapPin, total: lieux.length },
    { to: "/musiques", titre: "Musiques", desc: "Openings & endings de l'anime", Icon: Music, total: musiques.length },
]

const toutLesPersonnages = [...characters, ...vampires]
const idsPhares = ['nazuna-nanakusa', 'kou-yamori', 'kiku-hoshimi', 'anko-uguisu', 'mahiru-seki', 'akira-asai', 'midori-kohakobe']
const personnagesPhares = idsPhares
  .map((id) => toutLesPersonnages.find((p) => p.id === id))
  .filter((p): p is (typeof toutLesPersonnages)[number] => Boolean(p))

function SectionCard({ s }: { s: (typeof sections)[number] }) {
  const tilt = useTilt<HTMLAnchorElement>(6)
  return (
    <Link
      to={s.to}
      className="section-card"
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
    >
      <div className="section-card-top">
        <span className="icon-badge"><s.Icon size={20} /></span>
        <span className="section-card-total">{s.total}</span>
      </div>
      <h3>{s.titre}</h3>
      <p>{s.desc}</p>
    </Link>
  )
}

function PhareItem({ p }: { p: (typeof toutLesPersonnages)[number] }) {
  const tilt = useTilt<HTMLSpanElement>(14)
  return (
    <Link to={`/personnage/${p.id}`} className="phare-item">
      <span className="phare-ring" ref={tilt.ref} onMouseMove={tilt.onMouseMove} onMouseLeave={tilt.onMouseLeave}>
        <img src={p.image} alt={p.nom} loading="lazy" />
      </span>
      <span className="phare-name">{p.nom}</span>
    </Link>
  )
}

export default function Home() {
  const [tomeAffiche, setTomeAffiche] = useState(tomes[0])
  const spotlightRef = useRef<HTMLDivElement>(null)

  const choisirTome = (numero: number) => {
    const tome = tomes.find((t) => t.numero === numero)
    if (!tome) return
    setTomeAffiche(tome)
    spotlightRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div style={{ position: "relative" }}>
      <NavBar />
      <StarBackground />

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <p className="hero-kicker">Wiki fan de Call of the Night</p>
            <h1>Yofukashi<br />no Uta</h1>
            <p className="subtitle">
              Les nuits de Kô et Nazuna, racontées en détail : personnages, vampires,
              tomes, arcs et lieux de l'œuvre de Kotoyama.
            </p>
            <div className="hero-cta">
              <Link to="/personnages" className="btn btn-primary">Voir les personnages</Link>
              <Link to="/tomes" className="btn btn-ghost">Parcourir les tomes</Link>
            </div>
            <dl className="hero-stats">
              <div><dt>Personnages</dt><dd>{characters.length + vampires.length}</dd></div>
              <div><dt>Tomes</dt><dd>{tomes.length}</dd></div>
              <div><dt>Arcs</dt><dd>{arcs.length}</dd></div>
            </dl>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <Logo size={420} className="hero-moon" />
            <div className="hero-covers">
              {tomes.slice(0, 3).map((t, i) => (
                <img key={t.numero} src={t.image} alt="" className={`hero-cover c${i}`} />
              ))}
            </div>
            <span className="hero-tategaki">夜更かしの唄</span>
          </div>
        </div>
        <a href="#phares" className="scroll-cue" aria-label="Défiler vers le contenu">
          <span />
        </a>
      </section>

      <div className="page-hero">
        <section className="phares-section" id="phares">
          <Reveal>
            <div className="gallery-label">
              <h3>Personnages phares</h3>
              <Link to="/personnages">Tous les personnages →</Link>
            </div>
          </Reveal>
          <div className="phares-row">
            {personnagesPhares.map((p, i) => (
              <Reveal key={p.id} delay={i * 60}>
                <PhareItem p={p} />
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal className="spotlight-wrap">
          <div className="spotlight" ref={spotlightRef}>
            <img src={tomeAffiche.image} alt={`Couverture ${tomeAffiche.titre}`} />
            <div className="spotlight-text">
              <span className="eyebrow">{tomeAffiche.arc}</span>
              <h2>{tomeAffiche.titre}</h2>
              <p>{tomeAffiche.description}</p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="gallery-label">
            <h3>Les tomes de la série</h3>
            <Link to="/tomes">Voir tous les tomes →</Link>
          </div>
        </Reveal>
        <Reveal className="tome-strip-wrap">
          <div className="tome-strip">
            {tomes.map((tome) => (
              <button
                type="button"
                key={tome.numero}
                className={tome.numero === tomeAffiche.numero ? "tome-thumb actif" : "tome-thumb"}
                onClick={() => choisirTome(tome.numero)}
              >
                <img src={tome.image} alt={tome.titre} title={tome.titre} />
              </button>
            ))}
          </div>
        </Reveal>

        <div className="sections-nav">
          {sections.map((s, i) => (
            <Reveal key={s.to} delay={i * 70}>
              <SectionCard s={s} />
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  )
}
