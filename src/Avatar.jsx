import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { reduire } from './Creations'

export const avatarUrl = (chemin) =>
  supabase.storage.from('avatars').getPublicUrl(chemin).data.publicUrl

export default function Avatar({ uid }) {
  const [chemin, setChemin] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.from('profiles').select('avatar_path').eq('id', uid).single()
      .then(({ data }) => setChemin(data?.avatar_path))
  }, [uid])

  async function changer(e) {
    const fichier = e.target.files[0]
    if (!fichier) return
    setMessage('Envoi…')
    try {
      const nouveau = `${uid}/${Date.now()}.webp`
      const photo = await reduire(fichier)
      const envoi = await supabase.storage.from('avatars')
        .upload(nouveau, photo, { contentType: photo.type })
      if (envoi.error) throw envoi.error
      const { error } = await supabase.from('profiles')
        .update({ avatar_path: nouveau }).eq('id', uid)
      if (error) throw error
      setChemin(nouveau)
      setMessage('Photo mise à jour.')
      window.dispatchEvent(new Event('photo-changee'))
    } catch {
      setMessage('La photo n’a pas pu être enregistrée.')
    }
  }

  return (
    <label className="profil">
      {chemin && <img src={avatarUrl(chemin)} alt="Ma photo de profil" />}
      <span>Changer ma photo de profil</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={changer} />
      {message && <small>{message}</small>}
    </label>
  )
}
export function PhotoEntete({ uid, nom }) {
  const [chemin, setChemin] = useState(null)

  useEffect(() => {
    const charger = () => supabase.from('profiles').select('avatar_path')
      .eq('id', uid).single()
      .then(({ data }) => setChemin(data?.avatar_path))
    charger()
    window.addEventListener('photo-changee', charger)
    return () => window.removeEventListener('photo-changee', charger)
  }, [uid])

  return (
    <a className="photo-entete" href="#mon-profil" title="Mon profil">
      {chemin ? <img src={avatarUrl(chemin)} alt="Mon profil" />
        : <span>{nom?.[0]?.toUpperCase() ?? '?'}</span>}
    </a>
  )
}