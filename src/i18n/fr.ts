/** Source dictionary. `ar.ts` must have exactly the same shape (enforced by the type). */
export const fr = {
  app: {
    name: 'Trouve ton médicament',
    tagline: 'Trouvez vos médicaments dans les pharmacies proches',
  },
  nav: {
    home: 'Accueil',
    login: 'Se connecter',
    register: "S'inscrire",
    language: 'Langue',
    menu: 'Menu',
    closeMenu: 'Fermer le menu',
  },
  home: {
    title: 'Trouvez votre médicament près de chez vous',
    subtitle: 'Cherchez un médicament et voyez les pharmacies qui l’ont en stock, de la plus proche à la plus éloignée.',
    searchLabel: 'Rechercher un médicament',
    searchPlaceholder: 'Ex. : Paracétamol, Doliprane, باراسيتامول…',
    howTitle: 'Comment ça marche',
    step1Title: 'Cherchez',
    step1Text: 'Tapez le nom du médicament en arabe ou en français.',
    step2Title: 'Comparez',
    step2Text: 'Voyez la distance, le prix et la quantité disponible.',
    step3Title: 'Soyez averti',
    step3Text: 'Introuvable ? Recevez une notification dès qu’il arrive près de vous.',
  },
  location: {
    notSet: 'Position non définie',
  },
  common: {
    loading: 'Chargement…',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    close: 'Fermer',
    retry: 'Réessayer',
    save: 'Enregistrer',
    errorGeneric: 'Une erreur est survenue. Veuillez réessayer.',
  },
  disclaimer: {
    confirmWithPharmacy:
      'Les disponibilités sont indicatives. Appelez la pharmacie pour confirmer avant de vous déplacer.',
  },
  notFound: {
    title: 'Page introuvable',
    text: 'La page demandée n’existe pas.',
    back: 'Retour à l’accueil',
  },
  config: {
    title: 'Configuration manquante',
    text: 'Les variables d’environnement suivantes sont absentes ou invalides :',
    hint: 'Copiez .env.example vers .env.local et renseignez les valeurs de votre projet Supabase.',
  },
  comingSoon: 'Cette page sera disponible prochainement.',
}

export type Messages = typeof fr
