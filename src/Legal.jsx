import { useEffect } from 'react'

const contact = 'artismboa@gmail.com'

const textes = {
  confidentialite: ['Politique de confidentialité', [
    ['Responsable', 'L’équipe du projet ArtisMboa, Yaoundé, Cameroun.'],
    ['Données du compte', 'Prénom, nom, e-mail, mot de passe (géré par le service d’authentification), région, téléphone facultatif, type de compte et photo de profil.'],
    ['Données des artisans', 'Atelier, ville, spécialité, expérience, description du savoir-faire, fiches et photos des créations. Les justificatifs envoyés pour la vérification sont privés et réservés à l’artisan et à l’administration.'],
    ['Ce qui est public', 'Les fiches validées, le profil professionnel et la photo des artisans vérifiés, les commentaires avec le prénom de leur auteur, ainsi que le prix et le numéro WhatsApp des annonces publiées avec accord.'],
    ['Pourquoi ces données', 'Gérer les comptes, vérifier les artisans, documenter le patrimoine, faciliter le contact entre artisans et acheteurs, modérer et sécuriser le site.'],
    ['Intelligence artificielle', 'Les questions posées à l’assistant et les photos soumises à l’analyse sont transmises à Google Gemini. Avec l’offre gratuite utilisée, Google peut s’en servir pour améliorer ses produits : n’y mettez aucune information personnelle. Les questions, réponses et résultats d’analyse sont enregistrés. Les suggestions de l’IA ne prouvent ni l’authenticité ni l’origine d’un objet.'],
    ['Prestataires', 'Supabase (comptes, base et fichiers), Google Gemini (IA) et Vercel (hébergement). Les données peuvent être traitées hors du Cameroun. Elles ne sont pas vendues.'],
    ['Conservation', 'Les données sont conservées tant qu’elles sont utiles au compte ou à la documentation du patrimoine, et supprimées ou anonymisées sur demande recevable.'],
    ['Vos droits', `Conformément à la loi n° 2024/017, vous pouvez demander l’accès, la rectification ou la suppression de vos données, vous opposer à un traitement ou retirer un consentement, à l’adresse ${contact}.`],
    ['Stockage sur votre appareil', 'Le site garde votre session de connexion dans votre navigateur. Il n’utilise pas de cookies publicitaires.'],
    ['Mineurs', 'Un mineur doit avoir l’autorisation de son représentant légal pour communiquer des données personnelles.'],
    ['Modifications', 'Cette politique peut évoluer. La date de mise à jour est indiquée en haut.'],
  ]],
  conditions: ['Conditions d’utilisation', [
    ['Objet', 'ArtisMboa documente et valorise le patrimoine artisanal camerounais. Utiliser le site vaut acceptation de ces conditions.'],
    ['Compte', 'Vous fournissez des informations exactes et gardez votre mot de passe secret.'],
    ['Artisans', 'La vérification par l’administration ne garantit pas la qualité d’un produit. Vous ne publiez que des contenus dont vous détenez les droits, avec l’accord des personnes visibles.'],
    ['Contenus interdits', 'Insultes, discrimination, fausses informations, contenus illégaux et usurpation d’identité. L’administration peut retirer un contenu ou suspendre un compte.'],
    ['Vos créations', 'Vos droits restent les vôtres. Vous autorisez ArtisMboa à afficher vos fiches et photos sur la plateforme.'],
    ['Ventes', 'ArtisMboa met en relation mais n’encaisse aucun paiement et n’est pas partie à la vente. Le prix, la livraison et les litiges se règlent entre acheteur et artisan.'],
    ['Assistant IA', 'Ses réponses peuvent contenir des erreurs et doivent être vérifiées.'],
    ['Contact', contact],
  ]],
}

export default function Legal({ page }) {
  const [titre, sections] = textes[page]
  useEffect(() => { window.scrollTo(0, 0) }, [page])

  return (
    <div className="page">
      <div className="contenu article">
        <a href="#accueil">← Accueil</a>
        <h2>{titre}</h2>
        <p>Dernière mise à jour : 29 décembre 2026</p>
        {sections.map(([t, texte]) => <div key={t}><h3>{t}</h3><p>{texte}</p></div>)}
      </div>
    </div>
  )
}