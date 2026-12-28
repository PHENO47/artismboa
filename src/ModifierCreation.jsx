import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { regions } from './Auth'
import { reduire } from './Creations'

export default function ModifierCreation({ id, uid, categories, onClose }) {
  const [fiche, setFiche] = useState(null)
  const [message, setMessage] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    supabase.from('craft_items').select('*').eq('id', id).single()
      .then(({ data }) => setFiche(data))
  }, [id])

  async function enregistrer(e) {
    e.preventDefault()
    const form = new FormData(e.target)
    const fichiers = form.getAll('photos').filter((f) => f.size > 0)
    if (fichiers.length > 5) return setMessage('5 photos au maximum.')
    form.delete('photos')
    const changements = Object.fromEntries(form)
    setEnvoi(true)
    setMessage('')
    try {
      if (fichiers.length) {
        changements.images = []
        for (const [i, f] of fichiers.entries()) {
          const chemin = `${uid}/${Date.now()}-${i}.webp`
          const photo = await reduire(f)
          const { error } = await supabase.storage.from('creations')
            .upload(chemin, photo, { contentType: photo.type })
          if (error) throw error
          changements.images.push(chemin)
        }
      }
      const { error } = await supabase.from('craft_items')
        .update(changements).eq('id', id).select('id').single()
      if (error) throw error
      onClose()
    } catch {
      setMessage('La modification a échoué.')
      setEnvoi(false)
    }
  }

  const champ = (nom, titre) => (
    <label>{titre}<input name={nom} defaultValue={fiche[nom] ?? ''} required={nom !== 'source'} /></label>
  )

  return (
    <div className="voile">
      <div className="boite large">
        <h2>Modifier la création</h2>
        {!fiche ? <p>Chargement…</p> : <form className="champs" onSubmit={enregistrer}>
          {champ('title', 'Titre')}
          <label>Catégorie
            <select name="category_id" defaultValue={fiche.category_id}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Région
            <select name="region" defaultValue={fiche.region}>
              {regions.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          {champ('locality', 'Localité')}
          <label>Description<textarea name="description" defaultValue={fiche.description} required /></label>
          {champ('materials', 'Matériaux')}
          {champ('techniques', 'Techniques')}
          <label>Origine culturelle<textarea name="origin" defaultValue={fiche.origin ?? ''} /></label>
          {champ('source', 'Source de cette information')}
          <label>Nouvelles photos (vide pour garder les actuelles)
            <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple />
          </label>
          <p>Après enregistrement, la fiche repassera en validation.</p>
          <button className="bouton" disabled={envoi}>{envoi ? 'Envoi…' : 'Enregistrer'}</button>
        </form>}
        {message && <p role="alert">{message}</p>}
        <button className="lien" onClick={onClose}>Annuler</button>
      </div>
    </div>
  )
}