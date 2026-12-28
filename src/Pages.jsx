import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Catalogue from './Catalogue'
import Assistant from './Assistant'
import { avatarUrl } from './Avatar'
import Article from './Article'
import Profil from './Profil'

const pages = {
  'musee-numerique': ['Musée numérique', 'Les objets, les techniques et les lieux de notre patrimoine.', 'musee'],
  'nos-artisans': ['Nos artisans', 'Les femmes et les hommes qui perpétuent nos savoir-faire.', 'artisan'],
  'assistant-ia': ['ArtisMboa Intelligence', 'Un guide qui répond à partir de nos fiches validées.', 'robot'],
  boutique: ['Marketplace', 'Soutenir les artisans d’ici.', 'boutique'],
  'a-propos': ['Notre mission', 'La mémoire de nos créations, l’avenir de notre patrimoine.', 'hero'],
}

const blocs = [
  ['Le constat', 'Beaucoup de savoir-faire transmis de génération en génération restent peu documentés, et leurs artisans peu visibles au-delà de leur entourage.'],
  ['Notre vision', 'Devenir une référence numérique pour documenter et transmettre le patrimoine artisanal camerounais, puis s’ouvrir à d’autres patrimoines africains.'],
  ['1. L’artisan s’inscrit', 'L’administration examine son dossier avant de le déclarer vérifié.'],
  ['2. Il documente ses créations', 'L’IA propose une description à partir d’une photo, et l’artisan la corrige.'],
  ['3. La fiche est validée', 'Elle rejoint le musée numérique et nourrit les réponses du guide culturel.'],
  ['Nos engagements', 'Citer l’origine des informations, ne rien inventer, protéger les données et garder les décisions entre des mains humaines.'],
]

export default function Pages({ categories }) {
  const [page, setPage] = useState(window.location.hash.slice(1))
  const [artisans, setArtisans] = useState([])

  useEffect(() => {
    const changer = () => {
      const cible = window.location.hash.slice(1)
      setPage(cible)
      setTimeout(() => {
        if (pages[cible] || cible.startsWith('article-')) window.scrollTo(0, 0)
        else document.getElementById(cible)?.scrollIntoView()
      })
    }
    window.addEventListener('hashchange', changer)
    return () => window.removeEventListener('hashchange', changer)
  }, [])

  useEffect(() => {
    if (page === 'nos-artisans')
      supabase.rpc('list_artisans').then(({ data }) => setArtisans(data ?? []))
  }, [page])
  
  if (page.startsWith('article-'))
  return <Article id={Number(page.slice(8))} />
  if (page === 'mon-profil') return <Profil />
  if (!pages[page]) return null
  const [titre, sousTitre, image] = pages[page]

  return (
    <div className="page">
      <div className="bandeau" style={{ backgroundImage:
        `linear-gradient(90deg, rgba(13,59,39,.96) 40%, rgba(13,59,39,.3)), url(/maquette/${image}.jpg)` }}>
        <a href="#accueil">← Accueil</a>
        <h1>{titre}</h1>
        <p>{sousTitre}</p>
      </div>

      {page === 'musee-numerique' && <Catalogue categories={categories} />}
      {page === 'assistant-ia' && <Assistant />}

      {page === 'nos-artisans' && <div className="contenu fiches">
        {!artisans.length && <p>Aucun artisan à afficher.</p>}
        {artisans.map((a, i) => (
          <article key={i} className="bloc">
            {a.avatar_path
              ? <img className="pastille" src={avatarUrl(a.avatar_path)} alt="" />
              : <span className="pastille">{a.workshop_name[0]}</span>}
            <h3>{a.workshop_name}</h3>
            <p><strong>{a.status === 'certifie' ? 'Certifié' : 'Vérifié'}</strong> · {a.category}</p>
            <p>{a.city} ({a.region})</p>
            <p>{a.specialty} : {a.description}</p>
          </article>
        ))}
      </div>}

      {page === 'boutique' && <div className="contenu fiches">
        <article className="bloc"><h3>En préparation</h3>
          <p>La vente en ligne n’est pas encore ouverte.</p></article>
        <article className="bloc"><h3>Découvrir dès maintenant</h3>
          <p>Parcourez les créations dans le <a href="#musee-numerique">musée numérique</a>.</p></article>
      </div>}

      {page === 'a-propos' && <div className="contenu fiches">
        {blocs.map(([t, texte]) => (
          <article key={t} className="bloc"><h3>{t}</h3><p>{texte}</p></article>
        ))}
      </div>}
    </div>
  )
}