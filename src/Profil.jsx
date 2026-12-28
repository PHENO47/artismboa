import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { regions } from './Auth'
import Avatar from './Avatar'

export default function Profil() {
  const [user, setUser] = useState(null)
  const [profil, setProfil] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    setProfil(null)
    if (!user) return
    supabase.from('profiles').select('first_name, last_name, phone, region, role')
      .eq('id', user.id).single().then(({ data }) => setProfil(data))
  }, [user?.id])

  async function enregistrer(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const { error } = await supabase.from('profiles').update(f).eq('id', user.id)
    if (!error) await supabase.auth.updateUser({ data: f })
    setMessage(error ? 'Modification impossible.' : 'Informations mises à jour.')
  }

  async function modifierConnexion(e) {
    e.preventDefault()
    const formulaire = e.target
    const f = Object.fromEntries(new FormData(formulaire))
    const changements = {}
    if (f.email !== user.email) changements.email = f.email
    if (f.password) changements.password = f.password
    if (!Object.keys(changements).length) return setMessage('Aucun changement.')

    const verification = await supabase.auth.signInWithPassword(
      { email: user.email, password: f.actuel })
    if (verification.error) return setMessage('Mot de passe actuel incorrect.')

    if (changements.password) changements.current_password = f.actuel
    const { data, error } = await supabase.auth.updateUser(changements)
    if (error) return setMessage('Modification impossible. Vérifiez vos saisies.')
    formulaire.actuel.value = ''
    formulaire.password.value = ''
    setMessage(changements.email && data.user.email !== changements.email
      ? 'Une confirmation par e-mail est nécessaire pour changer l’adresse.'
      : 'Identifiants mis à jour.')
  }

  const artisan = profil?.role === 'artisan' || user?.user_metadata.account_type === 'artisan'

  return (
    <div className="page">
      <div className="contenu profil-page">
        <a href="#accueil">← Accueil</a>
        <h2>Mon profil</h2>
        {!profil ? <p>Connectez-vous pour voir votre profil.</p> : <>
          <Avatar uid={user.id} />
          <p>{user.email} · {profil.role === 'admin' ? 'Administrateur' : artisan ? 'Artisan' : 'Visiteur'}</p>
          <form key={user.id} className="champs bloc" onSubmit={enregistrer}>
            <label>Prénom<input name="first_name" defaultValue={profil.first_name} required /></label>
            <label>Nom<input name="last_name" defaultValue={profil.last_name} required /></label>
            <label>Téléphone<input name="phone" type="tel" defaultValue={profil.phone ?? ''} /></label>
            <label>Région
              <select name="region" defaultValue={profil.region ?? ''} required>
                <option value="" disabled>Choisir</option>
                {regions.map((r) => <option key={r}>{r}</option>)}
              </select>
            </label>
            <button className="bouton">Enregistrer</button>
          </form>
          <form key={user.email} className="champs bloc" onSubmit={modifierConnexion}>
            <label>Adresse e-mail
              <input name="email" type="email" defaultValue={user.email} required />
            </label>
            <label>Mot de passe actuel
              <input name="actuel" type="password" autoComplete="current-password" required />
            </label>
            <label>Nouveau mot de passe
              <input name="password" type="password" minLength={8} autoComplete="new-password"
                placeholder="Laisser vide pour ne pas changer" />
            </label>
            <button className="bouton">Modifier mes identifiants</button>
          </form>
          {!artisan && profil.role !== 'admin' &&
            <button className="bouton" onClick={() =>
              supabase.auth.updateUser({ data: { account_type: 'artisan' } })}>
              Je suis artisan : activer mon espace
            </button>}
          {message && <p role="alert">{message}</p>}
        </>}
      </div>
    </div>
  )
}