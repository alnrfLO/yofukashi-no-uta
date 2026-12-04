import { useEffect, useRef, useState, type FormEvent } from 'react'
import './Chat.css'

interface Message {
    role: 'user' | 'model'
    text: string
}

const accueil: Message = {
    role: 'model',
    text: "Bonsoir, oiseau de nuit. Pose-moi une question sur Call of the Night : un personnage, un tome, un lieu...",
}

const suggestions = ['Qui est Nazuna ?', 'Comment devient-on vampire ?', 'De quoi parle le tome 1 ?']

function Chat() {
    const [ouvert, setOuvert] = useState(false)
    const [messages, setMessages] = useState<Message[]>([accueil])
    const [question, setQuestion] = useState('')
    const [loading, setLoading] = useState(false)
    const [erreur, setErreur] = useState<string | null>(null)
    const finRef = useRef<HTMLDivElement>(null)
    const champRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        finRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, loading])

    useEffect(() => {
        if (!ouvert) return
        // Pas de focus auto sur mobile : sinon le clavier s'ouvre direct
        if (window.matchMedia('(min-width: 601px)').matches) champRef.current?.focus()
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [ouvert])

    async function envoyer(texte: string) {
        const propre = texte.trim()
        if (!propre || loading) return

        const historique: Message[] = [...messages, { role: 'user', text: propre }]
        setMessages(historique)
        setQuestion('')
        setErreur(null)
        setLoading(true)

        // Si le serveur ne répond pas en 30 s, on arrête d'attendre
        const controle = new AbortController()
        const minuteur = setTimeout(() => controle.abort(), 30000)

        try {
            const res = await fetch('/api/chat', {
                signal: controle.signal,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // On n'envoie pas le message d'accueil : la conversation commence par l'utilisateur
                body: JSON.stringify({ messages: historique.slice(1) }),
            })
            const data: { answer?: string; error?: string } = await res.json()
            if (!res.ok || !data.answer) throw new Error(data.error ?? 'Réponse vide')
            setMessages([...historique, { role: 'model', text: data.answer }])
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                setErreur('Nazuna met trop de temps à répondre, réessaie')
            } else {
                setErreur(err instanceof Error ? err.message : 'Erreur inconnue')
            }
        } finally {
            clearTimeout(minuteur)
            setLoading(false)
        }
    }

    function onSubmit(e: FormEvent) {
        e.preventDefault()
        envoyer(question)
    }

    return (
        <>
            <button
                type="button"
                className={`chat-bouton ${ouvert ? 'actif' : ''}`}
                aria-label={ouvert ? "Fermer l'assistante" : 'Demander à Nazuna'}
                onClick={() => setOuvert(!ouvert)}
                aria-expanded={ouvert}
                aria-controls="chat-panneau"
            >
                <img src="/images/nazuna-avatar.webp" alt="" width={24} height={24} className="chat-avatar" />
                <span>{ouvert ? 'Fermer' : 'Demander à Nazuna'}</span>
            </button>

            {ouvert && (
                <section id="chat-panneau" className="chat-panneau" aria-label="Assistant du wiki">
                    <header className="chat-entete">
                        <img src="/images/nazuna-avatar.webp" alt="" width={40} height={40} className="chat-avatar grand" />
                        <div className="chat-titre">
                            <h2>Nazuna</h2>
                            <p>Assistante IA du wiki</p>
                        </div>
                        <button
                            type="button"
                            className="chat-fermer"
                            onClick={() => setOuvert(false)}
                            aria-label="Fermer l'assistante"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </header>

                    <div className="chat-messages" aria-live="polite">
                        {messages.map((m, i) => (
                            <p key={i} className={`chat-bulle ${m.role === 'user' ? 'moi' : 'ia'}`}>
                                {m.text}
                            </p>
                        ))}
                        {messages.length === 1 && (
                            <div className="chat-suggestions">
                                {suggestions.map((s) => (
                                    <button key={s} type="button" onClick={() => envoyer(s)}>
                                        {s}
                                    </button>
                                ))}
                            </div>
                        )}
                        {loading && <p className="chat-bulle ia chat-attente">Nazuna réfléchit...</p>}
                        {erreur && <p className="chat-erreur">{erreur}</p>}
                        <div ref={finRef} />
                    </div>

                    <form className="chat-form" onSubmit={onSubmit}>
                        <input
                            ref={champRef}
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder="Ta question"
                            maxLength={1000}
                            aria-label="Ta question"
                        />
                        <button type="submit" disabled={loading || !question.trim()}>
                            Envoyer
                        </button>
                    </form>
                </section>
            )}
        </>
    )
}

export default Chat
