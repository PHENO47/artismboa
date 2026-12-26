import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

export const photo = (chemin) =>
  supabase.storage.from('creations').getPublicUrl(chemin).data.publicUrl

export default function ValidationCreations() {
  const [fiches, setFiches] = useState([])
  const [motifs, setMotifs] = useState({})
  const [message, setMessage] = useState('')

  async function charger() {
    const { data, error } = await supabase.from('craft_items')
      .select('*').eq('status', 'en_attente').order('id')
    if (error) setMessage('Impossible de charger les fiches.')
    else setFiches(data)
  }
  useEffect(() => { charger() }, [])

  async function decider(id, status) {
    const motif = motifs[id]?.trim()
    if (status === 'refuse' && !motif) return setMessage('Indiquez un motif.')
    const { error } = await supabase.from('craft_items')
      .update({ status, admin_note: motif || null }).eq('id', id)
    setMessage(error ? 'La décision n’a pas été enregistrée.' : 'Décision enregistrée.')
    charger()
  }

  return (
    <>
      <h3>Créations à valider ({fiches.length})</h3>
      {message && <p role="alert">{message}</p>}
      {fiches.map((f) => (
        <article key={f.id} className="demande">
          <strong>{f.title} ({f.reference})</strong>
          <span>{f.artisan_name}, {f.locality} ({f.region})</span>
          <div className="vignettes">
            {f.images.map((i) => <img key={i} src={photo(i)} alt="" />)}
          </div>
          <p>{f.description}</p>
          <span>Matériaux : {f.materials}. Techniques : {f.techniques}.</span>
          {f.origin && <span>Origine : {f.origin} (source : {f.source || 'non indiquée'})</span>}
          <textarea placeholder="Motif (obligatoire en cas de refus)" value={motifs[f.id] ?? ''}
            onChange={(e) => setMotifs({ ...motifs, [f.id]: e.target.value })} />
          <div>
            <button className="bouton" onClick={() => decider(f.id, 'publie')}>Publier</button>
            <button className="bouton" onClick={() => decider(f.id, 'refuse')}>Refuser</button>
          </div>
        </article>
      ))}
    </>
  )
}