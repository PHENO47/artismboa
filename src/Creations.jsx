import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { regions } from './Auth'
import ModifierCreation from './ModifierCreation'
import Vente from './Vente'

const statuts = { en_attente: 'En attente de validation', publie: 'Publiée',
  refuse: 'Refusée', retire: 'Retirée' }

export async function reduire(fichier) {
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
  const [edition, setEdition] = useState(null)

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

  async function analyser(e) {
  const champs = e.target.form.elements
  const fichier = champs.photos.files[0]
  if (!fichier) return setMessage('Choisissez d’abord une photo.')
  setEnvoi(true)
  setMessage('Analyse en cours…')
  try {
    const blob = await reduire(fichier)
    const url = await new Promise((ok) => {
      const lecteur = new FileReader()
      lecteur.onload = () => ok(lecteur.result)
      lecteur.readAsDataURL(blob)
    })
    const { data, error } = await supabase.functions.invoke('analyse-photo',
      { body: { image: url.split(',')[1] } })
    if (error) throw error
    const p = data.proposition
    for (const nom of ['title', 'description', 'materials', 'techniques'])
      champs[nom].value = p[nom] ?? ''
    champs.category_id.value = categories.find((c) => c.name === p.category)?.id ?? ''
    setMessage('Suggestions de l’IA : vérifiez et corrigez avant de publier.')
  } catch {
    setMessage('L’analyse est indisponible. Remplissez la fiche à la main.')
  }
  setEnvoi(false)
  }

  async function retirer(id) {
    const { error } = await supabase.from('craft_items')
      .update({ status: 'retire' }).eq('id', id)
    if (error) setMessage('Impossible de retirer la création.')
    else charger()
  }

  if (edition) return <ModifierCreation id={edition} uid={uid} categories={categories}
    onClose={() => { setEdition(null); charger() }} />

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
              <button className="lien" onClick={() => setEdition(c.id)}>Modifier</button>}
            {c.status !== 'retire' &&
              <button className="lien" onClick={() => retirer(c.id)}>Retirer</button>}
            {c.status === 'publie' && <Vente itemId={c.id} />}
          </article>
        ))}
        <form className="champs" onSubmit={publier}>
          <h3>Publier une création</h3>
          <label>Photos (1 à 5)
            <input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
          </label>
          <button type="button" className="bouton" disabled={envoi} onClick={analyser}>
            Pré-remplir avec l’IA
          </button>  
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

          <button className="bouton" disabled={envoi}>{envoi ? 'Envoi…' : 'Publier'}</button>
        </form>
        {message && <p role="alert">{message}</p>}
        <button className="lien" onClick={onClose}>Fermer</button>
      </div>
    </div>
  )
}