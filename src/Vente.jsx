import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

export default function Vente({ itemId }) {
  const [annonce, setAnnonce] = useState(undefined)
  const [message, setMessage] = useState('')

  async function charger() {
    const { data } = await supabase.from('listings').select('price, whatsapp')
      .eq('item_id', itemId).maybeSingle()
    setAnnonce(data)
  }
  useEffect(() => { charger() }, [itemId])

  async function enregistrer(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    let numero = f.get('whatsapp').replace(/\D/g, '')
    if (numero.length === 9) numero = `237${numero}`
    const { error } = await supabase.from('listings').upsert(
      { item_id: itemId, price: f.get('price') || null, whatsapp: numero })
    setMessage(error ? 'Vérifiez le numéro et le prix.' : 'Annonce enregistrée.')
    charger()
  }

  async function retirer() {
    await supabase.from('listings').delete().eq('item_id', itemId)
    setMessage('Annonce retirée.')
    charger()
  }

  if (annonce === undefined) return null

  return (
    <details>
      <summary>{annonce ? 'En vente : modifier' : 'Mettre en vente'}</summary>
      <form key={annonce?.whatsapp ?? 'nouvelle'} className="champs" onSubmit={enregistrer}>
        <input name="price" type="number" min="1" placeholder="Prix en FCFA (facultatif)"
          defaultValue={annonce?.price ?? ''} />
        <input name="whatsapp" type="tel" placeholder="Numéro WhatsApp" required
          defaultValue={annonce?.whatsapp ?? ''} />
        <label><input type="checkbox" required /> J’accepte que mon numéro soit public</label>
        <button className="bouton">Enregistrer l’annonce</button>
        {annonce && <button type="button" className="lien" onClick={retirer}>Retirer de la vente</button>}
        {message && <small>{message}</small>}
      </form>
    </details>
  )
}