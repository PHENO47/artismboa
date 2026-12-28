import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { photo } from './ValidationCreations'

export default function Article({ id }) {
  const [fiche, setFiche] = useState(null)
  const [uid, setUid] = useState(null)
  const [aime, setAime] = useState(false)
  const [total, setTotal] = useState(0)
  const [commentaires, setCommentaires] = useState([])
  const [message, setMessage] = useState('')
  const [admin, setAdmin] = useState(false)

  async function charger() {
    const { data: auth } = await supabase.auth.getSession()
    const moi = auth.session?.user.id ?? null
    setUid(moi)
    if (moi) {
      const { data: profil } = await supabase.from('profiles')
        .select('role').eq('id', moi).single()
      setAdmin(profil?.role === 'admin')
    }
    const { data } = await supabase.from('craft_items').select('*')
      .eq('id', id).eq('status', 'publie').maybeSingle()
    setFiche(data)
    const { data: n } = await supabase.rpc('like_count', { item: id })
    setTotal(n ?? 0)
    if (moi) {
      const { data: j } = await supabase.from('item_likes').select('item_id')
        .eq('item_id', id).eq('user_id', moi)
      setAime(!!j?.length)
    }
    const { data: c } = await supabase.from('item_comments').select('*')
      .eq('item_id', id).order('id')
    setCommentaires(c ?? [])
  }
  useEffect(() => { charger() }, [id])

  async function aimer() {
    if (!uid) return setMessage('Connectez-vous pour aimer cet article.')
    const table = supabase.from('item_likes')
    const { error } = aime
      ? await table.delete().eq('item_id', id).eq('user_id', uid)
      : await table.insert({ item_id: id })
    if (error) setMessage('Action impossible.')
    charger()
  }

  async function commenter(e) {
    e.preventDefault()
    const formulaire = e.target
    const body = new FormData(formulaire).get('body')
    const { error } = await supabase.from('item_comments').insert({ item_id: id, body })
    if (error) return setMessage('Le commentaire n’a pas été publié.')
    formulaire.reset()
    charger()
  }

  async function supprimer(commentaire) {
    if (!window.confirm('Supprimer ce commentaire ?')) return
    const { error } = await supabase.from('item_comments')
      .delete().eq('id', commentaire)
    if (error) setMessage('Suppression impossible.')
    charger()
  }

  return (
    <div className="page">
      <div className="contenu article">
        <a href="#musee-numerique">← Retour au musée</a>
        {!fiche ? <p>Article introuvable ou en cours de chargement.</p> : <>
          <h2>{fiche.title}</h2>
          <div className="galerie">
            {fiche.images.map((i) => <img key={i} src={photo(i)} alt={fiche.title} />)}
          </div>
          <p>{fiche.artisan_name}, {fiche.locality} ({fiche.region})</p>
          <p>{fiche.description}</p>
          <p>Matériaux : {fiche.materials}. Techniques : {fiche.techniques}.</p>
          {fiche.origin && <p>Origine : {fiche.origin} (source : {fiche.source || 'non indiquée'})</p>}
          <button className="bouton" onClick={aimer}>{aime ? '♥ Aimé' : '♡ J’aime'} ({total})</button>
          <h3>Commentaires ({commentaires.length})</h3>
          {commentaires.map((c) => (
            <p key={c.id} className="bloc">
              <strong>{c.author_name}</strong> : {c.body}{' '}
              {(c.user_id === uid || admin) &&
                <button className="lien" onClick={() => supprimer(c.id)}>Supprimer</button>}
            </p>
          ))}
          {uid ? <form className="filtres" onSubmit={commenter}>
            <input name="body" placeholder="Votre commentaire" maxLength={500} required />
            <button className="bouton">Publier</button>
          </form> : <p>Connectez-vous pour commenter.</p>}
          {message && <p role="alert">{message}</p>}
        </>}
      </div>
    </div>
  )
}