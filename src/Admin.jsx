import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import ValidationCreations from './ValidationCreations'

const actions = { en_examen: 'En examen', complements_requis: 'Demander des compléments',
  verifie: 'Vérifier', certifie: 'Certifier', refuse: 'Refuser' }

export default function Admin({ onClose }) {
  const [demandes, setDemandes] = useState([])
  const [motifs, setMotifs] = useState({})
  const [message, setMessage] = useState('')

  async function charger() {
    const { data, error } = await supabase.from('artisan_applications')
      .select('*, profiles(first_name, last_name, phone), craft_categories(name)')
      .order('created_at')
    if (error) return setMessage('Impossible de charger les demandes.')
    for (const d of data) {
      if (!d.documents.length) continue
      const { data: liens } = await supabase.storage.from('justificatifs')
        .createSignedUrls(d.documents, 600)
      d.liens = liens ?? []
    }
    setDemandes(data)
  }
  useEffect(() => { charger() }, [])

  async function decider(id, status) {
    const motif = motifs[id]?.trim()
    if (['refuse', 'complements_requis'].includes(status) && !motif)
      return setMessage('Indiquez un motif.')
    const { error } = await supabase.from('artisan_applications')
      .update({ status, admin_note: motif || null }).eq('id', id)
    setMessage(error ? 'La décision n’a pas été enregistrée.' : 'Décision enregistrée.')
    charger()
  }

  return (
    <div className="voile">
      <div className="boite large">
        <h2>Administration</h2>
        {message && <p role="alert">{message}</p>}
        {!demandes.length && <p>Aucune demande.</p>}
        {demandes.map((d) => (
          <article key={d.id} className="demande">
            <strong>{d.workshop_name}</strong>
            <span>{d.profiles?.first_name} {d.profiles?.last_name} {d.profiles?.phone}</span>
            <span>{d.craft_categories?.name}, {d.city} ({d.region}), {d.years} ans</span>
            <p>{d.specialty} : {d.description}</p>
            {d.liens?.map((l, i) => (
              <a key={i} href={l.signedUrl} target="_blank" rel="noreferrer">Justificatif {i + 1}</a>
            ))}
            <span>Statut : {d.status}</span>
            <textarea placeholder="Motif de la décision" value={motifs[d.id] ?? ''}
              onChange={(e) => setMotifs({ ...motifs, [d.id]: e.target.value })} />
            <div>
              {Object.entries(actions).map(([status, libelle]) => (
                <button key={status} className="bouton" onClick={() => decider(d.id, status)}>{libelle}</button>
              ))}
            </div>
          </article>
        ))}
        <ValidationCreations />
        <button className="lien" onClick={onClose}>Fermer</button>
      </div>
    </div>
  )
}