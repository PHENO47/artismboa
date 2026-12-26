import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { regions } from './Auth'
import { photo } from './ValidationCreations'

export default function Catalogue({ categories }) {
  const [fiches, setFiches] = useState([])
  const [texte, setTexte] = useState('')
  const [categorie, setCategorie] = useState('')
  const [region, setRegion] = useState('')

  useEffect(() => {
    supabase.from('craft_items').select('*').eq('status', 'publie')
      .order('id', { ascending: false })
      .then(({ data }) => setFiches(data ?? []))
  }, [])

  const visibles = fiches.filter((f) =>
    (!categorie || f.category_id === Number(categorie)) &&
    (!region || f.region === region) &&
    `${f.title} ${f.locality} ${f.techniques} ${f.artisan_name}`
      .toLowerCase().includes(texte.toLowerCase()))

  return (
    <section id="catalogue">
      <h2>Catalogue du patrimoine</h2>
      <div className="filtres">
        <input placeholder="Objet, localité, technique, artisan" value={texte}
          onChange={(e) => setTexte(e.target.value)} />
        <select value={categorie} onChange={(e) => setCategorie(e.target.value)}>
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Toutes les régions</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>
      {!visibles.length && <p className="sous">Aucune création à afficher.</p>}
      <div className="fiches">
        {visibles.map((f) => (
          <article key={f.id} className="fiche">
            <img src={photo(f.images[0])} alt={f.title} loading="lazy" />
            <div>
              <strong>{f.title}</strong>
              <p>{f.artisan_name}, {f.locality} ({f.region})</p>
              <details>
                <summary>Voir la fiche</summary>
                <p>{f.description}</p>
                <p>Matériaux : {f.materials}</p>
                <p>Techniques : {f.techniques}</p>
                {f.origin && <p>Origine : {f.origin} (source : {f.source || 'non indiquée'})</p>}
                <small>Réf. {f.reference}, fiche validée par ArtisMboa</small>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}