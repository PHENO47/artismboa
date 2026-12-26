import { useState } from 'react'
import { supabase } from './lib/supabase'

export default function Assistant() {
  const [reponse, setReponse] = useState('')
  const [envoi, setEnvoi] = useState(false)

  async function demander(e) {
    e.preventDefault()
    const question = new FormData(e.target).get('question')
    setEnvoi(true)
    const { data, error } = await supabase.functions.invoke('assistant', { body: { question } })
    setReponse(error ? 'L’assistant est indisponible. Réessayez plus tard.' : data.reponse)
    setEnvoi(false)
  }

  return (
    <section id="ia">
      <h2>Assistant culturel</h2>
      <form className="filtres" onSubmit={demander}>
        <input name="question" placeholder="Votre question" maxLength={500} required />
        <button className="bouton" disabled={envoi}>{envoi ? 'Recherche…' : 'Demander'}</button>
      </form>
      {reponse && <p className="reponse">{reponse}</p>}
    </section>
  )
}