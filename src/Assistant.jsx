import { useState } from 'react'
import { supabase } from './lib/supabase'
import { photo } from './ValidationCreations'

export default function Assistant() {
  const [resultat, setResultat] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  async function demander(e) {
    e.preventDefault()
    const question = new FormData(e.target).get('question')
    setEnvoi(true)
    const { data, error } = await supabase.functions.invoke('assistant', { body: { question } })
    setResultat(error ? { reponse: 'L’assistant est indisponible. Réessayez plus tard.' } : data)
    setEnvoi(false)
  }

  return (
    <section id="ia">
      <h2>Assistant culturel</h2>
      <form className="filtres" onSubmit={demander}>
        <input name="question" placeholder="Votre question" maxLength={500} required />
        <button className="bouton" disabled={envoi}>{envoi ? 'Recherche…' : 'Demander'}</button>
      </form>
      {resultat && <div className="reponse">
        <p>{resultat.reponse}</p>
        <div className="cites">
          {resultat.articles?.map((a) => (
            <a key={a.id} href={`#article-${a.id}`}>
              <img src={photo(a.image)} alt={a.title} />
              <span>{a.title}</span>
              <small>Voir l’article →</small>
            </a>
          ))}
        </div>
      </div>}
    </section>
  )
}