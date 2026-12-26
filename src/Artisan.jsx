import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { regions } from './Auth'
import Creations from './Creations'

const statuts = {
  en_attente: 'En attente', en_examen: 'En cours d’examen',
  complements_requis: 'Informations complémentaires requises',
  verifie: 'Vérifié', certifie: 'Certifié', refuse: 'Refusé',
}

export default function Artisan({ session, categories, onClose }) {
  const [demande, setDemande] = useState(undefined)
  const [message, setMessage] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const uid = session.user.id

  async function charger() {
    const { data, error } = await supabase.from('artisan_applications')
      .select('status, admin_note').eq('user_id', uid).maybeSingle()
    if (error) setMessage('Impossible de charger votre demande.')
    else setDemande(data)
  }
  useEffect(() => { charger() }, [uid])

  async function envoyer(e) {
    e.preventDefault()
    const form = new FormData(e.target)
    const fichiers = form.getAll('fichiers')
    if (fichiers.some((f) => f.size > 5 * 1024 * 1024))
      return setMessage('Chaque fichier doit faire 5 Mo au maximum.')
    setEnvoi(true)
    setMessage('')

    const documents = []
    for (const [i, f] of fichiers.entries()) {
      const chemin = `${uid}/${Date.now()}-${i}.${f.name.split('.').pop()}`
      const { error } = await supabase.storage.from('justificatifs').upload(chemin, f)
      if (error) {
        setEnvoi(false)
        return setMessage('Échec de l’envoi d’un fichier (PDF, JPG ou PNG).')
      }
      documents.push(chemin)
    }

    form.delete('fichiers')
    const { error } = await supabase.from('artisan_applications')
      .insert({ ...Object.fromEntries(form), documents })
    setEnvoi(false)
    if (error) setMessage('La demande n’a pas pu être enregistrée.')
    else charger()
  }
  if (['verifie', 'certifie'].includes(demande?.status))
    return <Creations uid={uid} categories={categories} onClose={onClose} />

  return (
    <div className="voile">
      <form className="boite" onSubmit={envoyer}>
        <h2>Espace artisan</h2>
        {demande && <>
          <p>Statut de votre demande : <strong>{statuts[demande.status]}</strong></p>
          {demande.admin_note && <p>Message : {demande.admin_note}</p>}
        </>}
        {demande === null && <>
          <input name="workshop_name" placeholder="Nom de l’atelier" required />
          <select name="category_id" required defaultValue="">
            <option value="" disabled>Catégorie principale</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select name="region" required defaultValue="">
            <option value="" disabled>Région</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input name="city" placeholder="Ville ou localité" required />
          <input name="specialty" placeholder="Spécialité" required />
          <input name="years" type="number" min="0" max="80" placeholder="Années de pratique" required />
          <textarea name="description" placeholder="Votre savoir-faire" required />
          <textarea name="approach" placeholder="Votre démarche artisanale" />
          <textarea name="transmission" placeholder="Comment transmettez-vous ce savoir-faire ?" />
          <label>Justificatifs et photos (PDF, JPG, PNG)
            <input name="fichiers" type="file" multiple required accept=".pdf,.jpg,.jpeg,.png" />
          </label>
          <button className="bouton" disabled={envoi}>{envoi ? 'Envoi…' : 'Envoyer ma demande'}</button>
        </>}
        {message && <p role="alert">{message}</p>}
        <button type="button" className="lien" onClick={onClose}>Fermer</button>
      </form>
    </div>
  )
}