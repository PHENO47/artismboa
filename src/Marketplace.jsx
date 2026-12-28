import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { photo } from './ValidationCreations'

export default function Marketplace({ categories }) {
  const [annonces, setAnnonces] = useState([])
  const [texte, setTexte] = useState('')
  const [categorie, setCategorie] = useState('')

  useEffect(() => {
    supabase.from('listings')
      .select('price, whatsapp, craft_items!inner(id, title, locality, images, category_id, status)')
      .eq('craft_items.status', 'publie').order('created_at', { ascending: false })
      .then(({ data }) => setAnnonces(data ?? []))
  }, [])

  const visibles = annonces.filter(({ craft_items: i }) =>
    (!categorie || i.category_id === Number(categorie)) &&
    `${i.title} ${i.locality}`.toLowerCase().includes(texte.toLowerCase()))

  return (
    <div className="contenu">
      <div className="filtres">
        <input placeholder="Rechercher sur la Marketplace" value={texte}
          onChange={(e) => setTexte(e.target.value)} />
        <select value={categorie} onChange={(e) => setCategorie(e.target.value)}>
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {!visibles.length && <p className="sous">Aucune annonce pour le moment.</p>}
      <div className="annonces">
        {visibles.map(({ price, whatsapp, craft_items: i }) => (
          <article key={i.id}>
            <a href={`#article-${i.id}`}><img src={photo(i.images[0])} alt={i.title} loading="lazy" /></a>
            <strong>{price ? `${price.toLocaleString('fr-FR')} FCFA` : 'Prix à discuter'}</strong>
            <span>{i.title}</span>
            <small>{i.locality}</small>
            <a className="bouton" target="_blank" rel="noreferrer"
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Bonjour, je suis intéressé par « ${i.title} » vu sur ArtisMboa.`)}`}>
              Contacter sur WhatsApp
            </a>
          </article>
        ))}
      </div>
    </div>
  )
}