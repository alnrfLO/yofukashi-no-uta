import { GoogleGenAI } from '@google/genai'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { characters, vampires } from '../src/data/characters.js'
import { tomes } from '../src/data/tomes.js'
import { arcs } from '../src/data/arcs.js'
import { lieux } from '../src/data/lieux.js'
import { musiques } from '../src/data/musiques.js'

// La clé est lue automatiquement dans la variable GEMINI_API_KEY (Vercel)
const ai = new GoogleGenAI({ apiVersion: 'v1beta' })

// Modèles essayés dans l'ordre : si Google en retire un, on passe au suivant
const MODELES = [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-2.5-flash'].filter(
    (m): m is string => Boolean(m),
)

const MAX_MESSAGES = 12
const MAX_LONGUEUR = 1000

// Les données du wiki servent de source à l'IA, pour qu'elle réponde avec le contenu du site
const donneesWiki = JSON.stringify({ characters, vampires, tomes, arcs, lieux, musiques })

const consignes = `Tu es Nazuna, l'assistante du wiki fan de Call of the Night (Yofukashi no Uta).
Règles :
- Réponds en français, en 2 à 5 phrases, avec un ton nocturne et un peu taquin.
- Appuie-toi d'abord sur les données du wiki ci-dessous. Si l'info n'y est pas, dis-le simplement au lieu d'inventer.
- Reste sur l'univers de Call of the Night (personnages, vampires, tomes, arcs, lieux, musiques). Si la question n'a rien à voir, recentre poliment.
- Ne révèle pas de gros spoilers sans prévenir avant.

Données du wiki (JSON) :
${donneesWiki}`

let modeleTrouve: string | null = null

async function trouverModeleFlash(): Promise<string> {
    if (modeleTrouve) return modeleTrouve
    const noms: string[] = []
    const pager = await ai.models.list()
    for await (const m of pager) {
        if (m.name && m.supportedActions?.includes('generateContent')) noms.push(m.name)
    }
    console.warn('Modèles disponibles :', noms.join(', '))
    const choix = noms.find((n) => n.includes('flash') && !n.includes('lite') && !n.includes('image') && !n.includes('tts'))
        ?? noms.find((n) => n.includes('flash'))
    if (!choix) throw new Error('Aucun modèle Gemini Flash disponible')
    modeleTrouve = choix.replace(/^models\//, '')
    return modeleTrouve
}

interface Message {
    role: 'user' | 'model'
    text: string
}

function estMessage(m: unknown): m is Message {
    if (typeof m !== 'object' || m === null) return false
    const { role, text } = m as Record<string, unknown>
    return (role === 'user' || role === 'model') && typeof text === 'string' && text.trim() !== ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        return res.status(405).json({ error: 'Méthode non autorisée' })
    }

    const brut: unknown = req.body?.messages
    if (!Array.isArray(brut) || !brut.every(estMessage)) {
        return res.status(400).json({ error: 'Messages invalides' })
    }

    const messages = brut.slice(-MAX_MESSAGES)
    const dernier = messages[messages.length - 1]
    if (!dernier || dernier.role !== 'user') {
        return res.status(400).json({ error: 'Le dernier message doit venir de toi' })
    }
    if (messages.some((m) => m.text.length > MAX_LONGUEUR)) {
        return res.status(400).json({ error: `Message trop long (${MAX_LONGUEUR} caractères max)` })
    }

    try {
        const contents = messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] }))
        let response
        for (const model of MODELES) {
            try {
                response = await ai.models.generateContent({ model, contents, config: { systemInstruction: consignes } })
                break
            } catch (err) {
                // 404 = modèle introuvable, 429/503 = modèle saturé : on tente le suivant
                const status = (err as { status?: number }).status
                if (status !== 404 && status !== 429 && status !== 503) throw err
                console.warn(`Modèle ${model} indisponible (${status}), essai du suivant`)
            }
        }
        if (!response) {
            // Aucun nom connu ne marche : on demande à Google la liste des modèles dispo
            const modele = await trouverModeleFlash()
            response = await ai.models.generateContent({ model: modele, contents, config: { systemInstruction: consignes } })
        }

        const answer = response.text?.trim()
        if (!answer) {
            return res.status(502).json({ error: "L'IA n'a rien répondu, réessaie" })
        }
        return res.status(200).json({ answer })
    } catch (err) {
        console.error('Erreur Gemini :', err)
        return res.status(500).json({ error: "L'IA n'a pas pu répondre, réessaie dans un instant" })
    }
}
