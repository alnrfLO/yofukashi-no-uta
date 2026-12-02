import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Moon } from './Icons'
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
        if (ouvert) champRef.current?.focus()
    }, [ouvert])

    async function envoyer(texte: string) {
        const propre = texte.trim()
        if (!propre || loading) return

        const historique: Message[] = [...messages, { role: 'user', text: propre }]
        setMessages(historique)
        setQuestion('')
        setErreur(null)
        setLoading(true)

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // On n'envoie pas le message d'accueil : la conversation commence par l'utilisateur
                body: JSON.stringify({ messages: historique.slice(1) }),
            })
            const data: { answer?: string; error?: string } = await res.json()
            if (!res.ok || !data.answer) throw new Error(data.error ?? 'Réponse vide')
            setMessages([...historique, { role: 'model', text: data.answer }])
        } catch (err) {
            setErreur(err instanceof Error ? err.message : 'Erreur inconnue')
        } finally {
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
                onClick={() => setOuvert(!ouvert)}
                aria-expanded={ouvert}
                aria-controls="chat-panneau"
            >
                <Moon size={18} />
                <span>{ouvert ? 'Fermer' : 'Demander à Nazuna'}</span>
            </button>

            {ouvert && (
                <section id="chat-panneau" className="chat-panneau" aria-label="Assistant du wiki">
                    <header className="chat-entete">
                        <h2>Nazuna</h2>
                        <p>Assistante IA du wiki</p>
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
