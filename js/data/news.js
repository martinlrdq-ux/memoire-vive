// Nouveautés, montrées une fois à la première ouverture qui suit une mise à jour (la plus récente en tête).
// À chaque mise à jour visible, ajouter une entrée en tête avec un nouvel id. Les nouveaux venus ne la voient pas.
// items : [icône, titre, texte] ; tab et cta : l'onglet à ouvrir et le libellé du bouton (facultatifs).
export const NEWS = [
  {
    id: '2026-12-14-credible',
    title: 'Plus vrai, plus exigeant',
    items: [
      ['🧑', 'Des visages qui tiennent debout', 'Peau, cheveux, yeux, âge et prénom vont ensemble, et l’ensemble ressemble aux gens que tu croises en France. Ceux déjà dans ton Coffre gardent leur dessin.'],
      ['🚗', 'De vrais numéros', 'Code secret te donne des portables en 06 ou 07 et des plaques comme AB-123-CD. À partir de 20 chiffres : deux portables, ou trois plaques.'],
      ['💡', 'Un coup de pouce : le premier mot', 'Fil rouge et Croquis, sur le moment comme dans le Coffre : un bouton dévoile le premier mot pour faire revenir les autres. Il ne compte pas dans ton score, et la liste revient plus tôt.'],
      ['🧭', 'Savoir du jour : un cran au-dessus', '87 fiches trop connues s’en vont (Ottawa, Vienne, Clovis, la Loire…) et 68 arrivent : Windhoek, Tbilissi, Brest-Litovsk, Azincourt, la préfecture de la Lozère…'],
    ],
  },
  {
    id: '2026-11-15-visages',
    title: 'Des visages, des messages et des fiches revus',
    items: [
      ['🧑‍🤝‍🧑', 'Des visages tous différents', 'Forme de la tête, yeux, sourcils, nez, oreilles : chaque visage a maintenant sa morphologie. Plus de coiffures (afro, tresses, boucles, crâne rasé…), et beaucoup moins de lunettes. Ceux déjà dans ton Coffre gardent leur dessin.'],
      ['📞', 'Message reçu, plus réaliste', 'Fini le numéro de téléphone à 10 chiffres à retenir d’une seule écoute : il s’affiche sur ton écran dans la vraie vie. On te demande ce qui compte : qui, pourquoi, avant quand. Le Coffre te redemande le message une seule fois, le lendemain.'],
      ['🧭', 'Savoir du jour : fini les évidences', '51 fiches trop faciles disparaissent (1914, Berlin, la Seine…) et 57 fiches plus exigeantes arrivent : Westphalie, Mazarin, Munich, Astana, la fosse des Mariannes… chacune avec son idée du hibou.'],
    ],
  },
  {
    id: '2026-11-05-niveaux',
    title: 'Des niveaux plus clairs',
    items: [
      ['🏛️', 'Tes palais remplis comptent', 'Remplir un palais depuis « Mes palais » ne faisait jamais avancer ton niveau : 10 mots, alors que le niveau en demandait 5. C’est réparé, et tes rappels déjà réussis à 80 % sont rattrapés.'],
      ['📈', 'Le 0/2 s’explique', 'Dans Progrès, chaque technique montre tes dernières parties et le score de leur rappel du lendemain. À 80 % ou plus, tu marques un point.'],
      ['🎲', 'Jeux va à l’essentiel', 'Les cartes indiquent ton niveau et la taille de la partie. Le compteur est sur Progrès.'],
    ],
    tab: 'progres',
    cta: 'Voir mes niveaux',
  },
  {
    id: '2026-11-02-indices',
    title: 'Un indice pour chaque liste',
    items: [
      ['🔤', 'Plus besoin de te souvenir de la date', 'Dans le Coffre, tes fils rouges, croquis, palais d’entraînement et défis du week-end ont un indice : « le premier mot commence par S ». Tu sais de quelle liste on parle.'],
      ['🤏', 'Juste une lettre', 'Une seule initiale, et celle du mot suivant uniquement si deux de tes listes commencent pareil. Le reste, c’est à toi de le retrouver.'],
    ],
  },
  {
    id: '2026-11-02-notation',
    title: 'Une note plus juste',
    items: [
      ['🎯', 'Un oubli ne coûte plus toute la suite', 'Si tu sautes un mot, les suivants comptent quand même : les bons mots, dans le bon ordre, juste décalés d’une case.'],
      ['🔢', 'Pareil pour les chiffres oubliés', 'Oublier les 2 premiers chiffres d’un code de 6, ça fait 67 %, plus 0 %. Ceux qui manquent s’affichent en rouge. Des chiffres mélangés, eux, restent faux.'],
      ['↕️', 'Le désordre compte pour moitié', 'Un mot retrouvé mais hors de l’ordre rapporte la moitié. Quand les lieux d’un palais sont demandés dans le désordre, seul le bon lieu compte.'],
    ],
  },
  {
    id: '2026-10-31-idees-savoir',
    title: 'Le hibou te souffle des idées',
    items: [
      ['🦉', 'Un moyen mnémo pour chaque fiche', 'Les 186 fiches du Savoir du jour ont maintenant leur idée : une rime, un jeu de mots, la forme des chiffres… Touche « Je la garde », ou invente la tienne.'],
      ['🔐', 'Il revient quand ça coince', 'Si une fiche t’échappe, dans la séance ou plus tard dans le Coffre, l’idée du hibou réapparaît avec la réponse.'],
    ],
  },
  {
    id: '2026-10-31-grades',
    title: 'Ton hibou prend du galon',
    items: [
      ['⭐', '12 grades à gagner', 'De l’Oisillon à la Légende. Chaque grade habille ton hibou un peu plus, avec une petite fête à la clé.'],
      ['🦉', 'Ton hibou t’attend dans Progrès', 'Il te fait signe quand tu arrives. Touche-le pour un deuxième coucou, et touche un insigne pour découvrir un grade.'],
      ['🎨', 'Les couleurs changent avec toi', 'Chaque palier donne sa couleur à l’app. Tu préfères le bleu ? Réglages, Couleurs de l’app.'],
    ],
    tab: 'progres',
    cta: 'Voir mon hibou',
  },
];
