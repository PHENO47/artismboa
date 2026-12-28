import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Auth from './Auth'
import Artisan from './Artisan'
import Admin from './Admin'
import Pages from './Pages'
import { PhotoEntete } from './Avatar'

const img = (n) => `/maquette/${n}${n.includes('.') ? '' : '.jpg'}`
const photos = {
  'Textiles traditionnels': 'textiles', 'Sculpture sur bois': 'bois',
  'Poterie et céramique': 'poterie', 'Vannerie et raphia': 'vannerie',
  'Perlage et ornementation': 'perlage', 'Travail du cuir': 'cuir',
  'Travail des métaux': 'metaux',
}

function Carte({ id, classe, image, surtitre, titre, texte, action, lien }) {
  return (
    <article id={id} className={`carte ${classe}`}>
      <div>
        <h3>{surtitre}</h3>
        <p className="titre">{titre}</p>
        {texte && <p>{texte}</p>}
        <a className="bouton" href={lien}>{action}</a>
      </div>
      <img src={img(image)} alt="" />
    </article>
  )
}

export default function App() {
  const [categories, setCategories] = useState([])
  const [erreur, setErreur] = useState('')
  const [session, setSession] = useState(null)
  const [ouvert, setOuvert] = useState(false)
  const [espace, setEspace] = useState(false)
  const [role, setRole] = useState(null)
  const [admin, setAdmin] = useState(false)

useEffect(() => {
  setRole(null)
  setAdmin(false)
  if (!session) return
  supabase.from('profiles').select('role').eq('id', session.user.id).single()
    .then(({ data }) => setRole(data?.role))
}, [session?.user.id])

useEffect(() => {
  const { data } = supabase.auth.onAuthStateChange((_evenement, s) => {
    setSession(s)
    if (s) setOuvert(false)
  })
  return () => data.subscription.unsubscribe()
}, [])

  useEffect(() => {
    supabase.from('craft_categories').select('id, name').order('id')
      .then(({ data, error }) => error ? setErreur(error.message) : setCategories(data))
  }, [])

  return (
    <>
      <header>
        <a href="#accueil"><img src="/logo.jpeg" alt="ArtisMboa" /></a>
        <nav>
          <a className="actif" href="#accueil">Accueil</a>
          <a href="#musee-numerique">Musée numérique</a>
          <a href="#univers">Explorer</a>
          <a href="#nos-artisans">Artisans</a>
          <a href="#boutique">Marketplace</a>
          <a href="#a-propos">À propos</a>
        </nav>
        <div className="actions">
          {role === 'admin' &&
            <button className="bouton" onClick={() => setAdmin(true)}>Administration</button>}

          {session && role !== 'admin' &&
            (role === 'artisan' || session.user.user_metadata.account_type === 'artisan') &&
            <button className="bouton" onClick={() => setEspace(true)}>Espace artisan</button>}

          {session
            ? <>
                <button className="bouton" onClick={() => supabase.auth.signOut()}>
                  Déconnexion
                </button>
                <PhotoEntete key={session.user.id} uid={session.user.id}
                  nom={session.user.user_metadata.first_name} />
              </>
            : <button className="bouton" onClick={() => setOuvert(true)}>Se connecter</button>}
        </div>
      </header>
      <Pages categories={categories} />
      {ouvert && <Auth onClose={() => setOuvert(false)} onArtisan={() => setEspace(true)} />}
      {espace && session && <Artisan session={session} categories={categories}
        onClose={() => setEspace(false)} />}
      {admin && role === 'admin' && <Admin onClose={() => setAdmin(false)} />}


      <main>
        <section id="accueil" className="hero">
          <div>
            <span className="badge">Le patrimoine camerounais à l’honneur</span>
            <h1>L’Afrique crée.<br /><em>Le monde découvre.</em></h1>
            <p>Explorez les savoir-faire, les histoires et les créations qui font vivre notre patrimoine.</p>
            <a className="bouton" href="#univers">Explorer le patrimoine</a>
            <a className="bouton contour" href="#nos-artisans">Découvrir les artisans</a>
          </div>
          <img src={img('hero')} alt="Femme en coiffe colorée entourée d’un masque, d’une poterie et de tissus" />
        </section>

        <section id="univers">
          <h2>Explorer les univers</h2>
          <p className="sous">Une richesse culturelle à découvrir sans limite</p>
          {erreur && <p className="sous">Impossible de charger les catégories : {erreur}</p>}
          <div className="univers">
            {categories.map((c) => (
              <figure key={c.id}>
                {photos[c.name] && <img src={img(photos[c.name])} alt="" />}
                <figcaption>{c.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <div className="grille deux">
          <Carte id="musee" classe="verte" image="musee" surtitre="Musée numérique"
            titre="Plongez au cœur de notre patrimoine"
            texte="Découvrez l’histoire, les techniques et les origines de nos créations artisanales."
            action="Visiter le musée" lien="#musee-numerique" />
          <Carte id="artisans" classe="claire" image="artisan" surtitre="Nos artisans"
            titre="Des talents d’exception, une passion partagée"
            texte="Rencontrez les artisans qui perpétuent et réinventent nos savoir-faire."
            action="Découvrir les artisans" lien="#nos-artisans" />
        </div>
        <div className="grille trois">
          <Carte id="marketplace" classe="claire" image="boutique" surtitre="Marketplace"
            titre="Achetez local, soutenez nos artisans" action="Découvrir la boutique" lien="#boutique" />
          <Carte id="assistant" classe="verte" image="robot" surtitre="ArtisMboa Intelligence"
            titre="Posez vos questions à notre assistant culturel" action="Discuter avec l’IA" lien="#assistant-ia" />
          <Carte id="mission" classe="claire" image="afrique" surtitre="Notre mission"
            titre="Préserver, valoriser et transmettre le patrimoine artisanal camerounais"
            action="En savoir plus" lien="#a-propos" />
        </div>
      </main>

      <footer>
        <div>
          <img src="/logo.jpeg" alt="ArtisMboa" />
          <p>La mémoire de nos créations,<br />l’avenir de notre patrimoine.</p>
        </div>
        <div>
          <strong>Découvrir</strong>
          <a href="#musee-numerique">Musée numérique</a>
          <a href="#nos-artisans">Nos artisans</a>
          <a href="#assistant-ia">Assistant culturel</a>
          <a href="#a-propos">À propos</a>
        </div>
        <div>
          <strong>Nous trouver</strong>
          <span>Yaoundé, Cameroun</span>
        </div>
      </footer>
    </>
  )
}
