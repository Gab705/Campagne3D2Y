export interface FaqQuestion {
  text: string;
  // Chaque option s'affiche comme une case à cocher : le visiteur peut en cocher plusieurs
  options: string[];
  // true : au moins une case doit être cochée pour pouvoir envoyer le formulaire
  required: boolean;
  // Si cette option est cochée, un champ texte s'affiche pour que le visiteur précise
  otherOption?: string;
  // Intitulé du champ texte (« Précisez » par défaut)
  otherLabel?: string;
}

// Il suffit de modifier cette liste : le formulaire de la page FAQ se met à jour tout seul.
export const FAQ_QUESTIONS: FaqQuestion[] = [
  {
    text: 'De quel service avez-vous besoin ?',
    options: [
      'Une agence pour gérer toute la communication de mon entreprise',
      'Une agence pour créer mes vidéos et mes photos',
      'Une agence pour gérer mes publicités en ligne',
      'Plusieurs de ces services',
    ],
    required: true,
  },
  {
    text: 'Quel est votre objectif principal ?',
    options: [
      'Faire connaître mon entreprise et gagner en visibilité',
      'Attirer de nouveaux clients',
      'Augmenter mes ventes',
      'Améliorer mon image et développer mon entreprise',
    ],
    required: true,
  },
  {
    text: 'Dans quel domaine travaillez-vous ?',
    options: ['Commerce, boutique et vente', 'Restauration, hôtel et tourisme', 'Mode, beauté et cosmétique', 'Autre domaine'],
    required: true,
    otherOption: 'Autre domaine',
    otherLabel: 'Précisez votre domaine',
  },
  {
    text: 'Quel budget prévoyez-vous pour votre communication ?',
    options: ['Moins de 100.000 FCFA', 'Entre 100.000 et 250.000 FCFA', 'Entre 250.000 et 500.000 FCFA', 'Plus de 500.000 FCFA'],
    required: false,
  },
  {
    text: 'Quand souhaitez-vous commencer ?',
    options: ['Dès maintenant', 'Dans les 7 prochains jours', 'Dans le mois à venir', 'Je réfléchis encore à mon projet'],
    required: false,
  },
];