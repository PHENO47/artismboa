import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { regions } from './Auth'

const statuts = { en_attente: 'En attente de validation', publie: 'Publiée',
  refuse: 'Refusée', retire: 'Retirée' }

async function reduire(fichier) {
  const image = await createImageBitmap(fichier)
  const echelle = Math.min(1, 1200 / Math.max(image.width, image.height))
  const toile = document.createElement('canvas')
  toile.width = image.width * echelle
  toile.height = image.height * echelle
  toile.getContext('2d').drawImage(image, 0, 0, toile.width, toile.height)
  return new Promise((ok) => toile.toBlob(ok, 'image/webp', 0.8))
}

export default function Creations({ uid, categories, onClose }) {
  const [creations, setCreations] = useState([])
  const [message, setMessage] = useState('')
  const [envoi, setEnvoi] = useState(false)

  async function charger() {
    const { data, error } = await supabase.from('craft_items')
      .select('id, reference, title, status, admin_note')
      .eq('artisan_id', uid).order('id', { ascending: false })
    if (error) setMessage('Impossible de charger vos créations.')
    else setCreations(data)
  }
  useEffect(() => { charger() }, [uid])

  async function publier(e) {
    e.preventDefault()
    const formulaire = e.target
    const form = new FormData(formulaire)
    const fichiers = form.getAll('photos')
    if (fichiers.length > 5) return setMessage('5 photos au maximum.')
    setEnvoi(true)
    setMessage('')
    try {
      const images = []
      for (const [i, f] of fichiers.entries()) {
        const photo = await reduire(f)
        const chemin = `${uid}/${Date.now()}-${i}.webp`
        const { error } = await supabase.storage.from('creations')
          .upload(chemin, photo, { contentType: photo.type })
        if (error) throw error
        images.push(chemin)
      }
      form.delete('photos')
      const { error } = await supabase.from('craft_items')
        .insert({ ...Object.fromEntries(form), images })
      if (error) throw error
      formulaire.reset()
      setMessage('Création envoyée pour validation.')
      charger()
    } catch {
      setMessage('La publication a échoué. Vérifiez vos photos et réessayez.')
    }
    setEnvoi(false)
  }

  async function retirer(id) {
    const { error } = await supabase.from('craft_items')
      .update({ status: 'retire' }).eq('id', id)
    if (error) setMessage('Impossible de retirer la création.')
    else charger()
  }

  return (
    <div className="voile">
      <div className="boite large">
        <h2>Mes créations</h2>
        {creations.map((c) => (
          <article key={c.id} className="demande">
            <strong>{c.title} ({c.reference})</strong>
            <span>{statuts[c.status]}</span>
            {c.admin_note && <span>Message : {c.admin_note}</span>}
            {c.status !== 'retire' &&
              <button className="lien" onClick={() => retirer(c.id)}>Retirer</button>}
          </article>
        ))}
        <form className="champs" onSubmit={publier}>
          <h3>Publier une création</h3>
          <input name="title" placeholder="Titre de l’œuvre" required />
          <select name="category_id" required defaultValue="">
            <option value="" disabled>Catégorie</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select name="region" required defaultValue="">
            <option value="" disabled>Région</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input name="locality" placeholder="Localité" required />
          <textarea name="description" placeholder="Description" required />
          <input name="materials" placeholder="Matériaux" required />
          <input name="techniques" placeholder="Techniques de fabrication" required />
          <textarea name="origin" placeholder="Origine culturelle (seulement si vous la connaissez)" />
          <input name="source" placeholder="Source de cette information" />
          <label>Photos (1 à 5)
            <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
          </label>
          <button className="bouton" disabled={envoi}>{envoi ? 'Envoi…' : 'Publier'}</button>
        </form>
        {message && <p role="alert">{message}</p>}
        <button className="lien" onClick={onClose}>Fermer</button>
      </div>
    </div>
  )
}