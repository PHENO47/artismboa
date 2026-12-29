// Complétez quand vous les aurez ; les champs vides ne s'affichent pas
const telephone = ''
const reseaux = [['Facebook', 'f', ''], ['YouTube', '▶', ''], ['Instagram', '◎', ''],
  ['TikTok', '♪', ''], ['LinkedIn', 'in', '']]

export default function Footer() {
  return (
    <div className="bas" role="contentinfo">
      <div className="bas-grille">
        <div className="bas-marque">
          <img src="/logo.jpeg" alt="" />
          <div>
            <b>Artis<span>Mboa</span></b>
            <small>La mémoire de nos créations,<br />l’avenir de notre patrimoine.</small>
          </div>
        </div>
        <div>
          <strong>Liens utiles</strong>
          <a href="#a-propos">À propos</a>
          <a href="mailto:artismboa@gmail.com">Contact</a>
          <a href="#confidentialite">Confidentialité</a>
          <a href="#conditions">Conditions d’utilisation</a>
        </div>
        <div>
          <strong>Suivez-nous</strong>
          <div className="bas-reseaux">
            {reseaux.map(([nom, signe, url]) => url
              ? <a key={nom} href={url} target="_blank" rel="noreferrer" aria-label={nom}>{signe}</a>
              : <span key={nom} title={`${nom} : bientôt`}>{signe}</span>)}
          </div>
        </div>
        <div>
          <strong>Contactez-nous</strong>
          <a href="mailto:artismboa@gmail.com">✉ artismboa@gmail.com</a>
          {telephone && <a href={`tel:${telephone}`}>✆ {telephone}</a>}
          <span>⚲ Yaoundé, Cameroun</span>
        </div>
        <p className="bas-devise">ArtisMboa,<br />une plateforme culturelle<br />au service de notre héritage.</p>
      </div>
    </div>
  )
}