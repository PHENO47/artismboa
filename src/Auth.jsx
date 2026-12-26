import { useState } from 'react'
import { supabase } from './lib/supabase'

export const regions = ['Adamaoua', 'Centre', 'Est', 'Extrême-Nord', 'Littoral',
  'Nord', 'Nord-Ouest', 'Ouest', 'Sud', 'Sud-Ouest']

export default function Auth({ onClose }) {
  const [inscription, setInscription] = useState(false)
  const [message, setMessage] = useState('')
  const [envoi, setEnvoi] = useState(false)

  async function valider(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    if (inscription && f.password !== f.confirmation)
      return setMessage('Les deux mots de passe sont différents.')
    setEnvoi(true)
    setMessage('')
    const identifiants = { email: f.email, password: f.password }
    const { data, error } = inscription
      ? await supabase.auth.signUp({
          ...identifiants,
          options: { data: {
            first_name: f.first_name, last_name: f.last_name,
            phone: f.phone, region: f.region,
          } },
        })
      : await supabase.auth.signInWithPassword(identifiants)
    setEnvoi(false)
const traductions = {
  invalid_credentials: 'E-mail ou mot de passe incorrect.',
  user_already_exists: 'Un compte existe déjà avec cet e-mail.',
  email_not_confirmed: 'Confirmez d’abord votre adresse e-mail.',
  weak_password: 'Mot de passe trop faible.',
}
if (error) setMessage(traductions[error.code] ?? 'Une erreur est survenue. Réessayez.')
    else if (!data.session) setMessage('Vérifiez votre boîte e-mail pour confirmer le compte.')
  }

  return (
    <div className="voile">
      <form className="boite" onSubmit={valider}>
        <h2>{inscription ? 'Créer un compte' : 'Se connecter'}</h2>
        {inscription && <>
          <input name="first_name" placeholder="Prénom" required />
          <input name="last_name" placeholder="Nom" required />
          <input name="phone" type="tel" placeholder="Téléphone (facultatif)" />
          <select name="region" required defaultValue="">
            <option value="" disabled>Région de résidence</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </select>
        </>}
        <input name="email" type="email" placeholder="Adresse e-mail" required />
        <input name="password" type="password" placeholder="Mot de passe" minLength={8} required />
        {inscription && <>
          <input name="confirmation" type="password" placeholder="Confirmer le mot de passe" required />
          <label><input type="checkbox" required /> J’accepte les conditions d’utilisation et la politique de confidentialité</label>
        </>}
        {message && <p role="alert">{message}</p>}
        <button className="bouton" disabled={envoi}>
          {envoi ? 'Patientez…' : inscription ? 'Créer mon compte' : 'Se connecter'}
        </button>
        <button type="button" className="lien" onClick={() => { setInscription(!inscription); setMessage('') }}>
          {inscription ? 'J’ai déjà un compte' : 'Créer un compte'}
        </button>
        <button type="button" className="lien" onClick={onClose}>Fermer</button>
      </form>
    </div>
  )
}