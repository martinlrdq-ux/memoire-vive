// Prénoms, noms et métiers fictifs pour « Qui est-ce ? », les bilans et « Message reçu ».

export const NAMES_F = `Léa Chloé Manon Inès Jade Zoé Emma Louise Alice Lina Rose Anna Juliette Clara Sarah Élise Margaux Nina Pauline
Mathilde Agathe Charlotte Diane Fanny Hélène Isabelle Karine Mélanie Océane Rachel Tiphaine Yasmine Amandine Cécile Estelle Gaëlle
Irène Laetitia Noémie Patricia Sophie Ursule Aurélie Coralie Eva Gisèle Ingrid Lucie Nadia Pascale Sylvie Valérie Yvonne Albane
Capucine Elsa Garance Iris Lola Ophélie Paloma Salomé Victoire Bérénice Delphine Flavie Héloïse Joséphine Léonie Nora Philippine
Roxane Thaïs Vanessa Zélie Odile Brigitte Colette Mireille Solène Maëlle Romane Anaïs Clémence Justine Marion Noëlle`.split(/\s+/);

export const NAMES_M = `Hugo Louis Nathan Lucas Gabriel Arthur Jules Raphaël Adam Paul Théo Tom Victor Maxime Antoine Bastien Quentin Romain
Julien Simon Baptiste Clément Étienne Guillaume Jacques Laurent Nicolas Pierre Sébastien Valentin Yanis Benoît Damien Florian Henri
Jérôme Marc Olivier Rémi Thierry Vincent Bruno Denis Fabien Hervé Joseph Mehdi Oscar Robin Tristan William Xavier Zacharie Basile
Dorian Félix Hector Joachim Malo Noé Rayan Timothée Aymeric Cyril Edgar Gaspard Igor Kévin Marius Octave Samuel Ulysse Wassim Yohan
Armand Gérard Lucien Marcel Raoul Ludovic Matthieu Grégoire Alexis Thibault Corentin Erwan Gaël Loïc`.split(/\s+/);

// Les prénoms de « Qui est-ce ? », rangés selon l'origine et l'âge du visage : une Monique a les cheveux gris,
// pas vingt ans. Les listes sont [femmes, hommes].
const list = (s) => s.trim().split(/\s+/);
const FACE_NAMES = {
  europe: {
    jeune: [
      list(`Léa Chloé Manon Camille Emma Clara Pauline Mathilde Juliette Lucie Océane Justine Anaïs Clémence Margaux Charlotte Laura Marine Julie Solène
        Romane Agathe Louise Alice Élise Lola Eva Elsa Capucine Garance Salomé Héloïse Maëlle Noémie Morgane Ophélie Victoire Albane Zoé Jade Lisa Marion`),
      list(`Hugo Lucas Thomas Théo Maxime Antoine Quentin Romain Alexandre Valentin Clément Baptiste Florian Corentin Adrien Tristan Bastien Robin Arthur
        Jules Louis Paul Victor Simon Nathan Dylan Kévin Gaspard Pierre Félix Thibault Erwan Loïc Rémi Axel Enzo Tom Marius`)],
    adulte: [
      list(`Sophie Nathalie Isabelle Sandrine Stéphanie Céline Virginie Karine Valérie Delphine Laetitia Aurélie Émilie Caroline Christelle Séverine Hélène
        Cécile Estelle Gaëlle Vanessa Mélanie Amandine Florence Véronique Corinne Fabienne Nadège Laurence Carole Agnès Muriel Béatrice Élodie Audrey Fanny`),
      list(`Nicolas Sébastien Christophe Laurent Stéphane Frédéric David Olivier Julien Guillaume Vincent Fabrice Jérôme Ludovic Cédric Franck Arnaud Benoît
        Matthieu Grégory Fabien Éric Pascal Thierry Philippe Bruno Hervé Didier Yann Emmanuel Damien Cyril Xavier Gilles Marc Régis`)],
    senior: [
      list(`Monique Françoise Jacqueline Colette Odile Yvonne Mireille Brigitte Gisèle Denise Simone Huguette Ginette Nicole Danielle Chantal Martine Geneviève
        Josiane Annie Michèle Catherine Christiane Micheline Paulette Arlette Bernadette Liliane Irène Marcelle Solange Thérèse`),
      list(`Gérard Michel Jacques Bernard Claude Daniel André Roger Marcel René Raymond Lucien Henri Maurice Georges Robert Guy Serge Roland Gilbert Yves Alain
        Christian Raoul Fernand Joseph Émile Albert Armand Edmond Léon Gaston`)],
  },
  maghreb: {
    jeune: [list('Yasmine Inès Sofia Salma Leïla Amina Sarah Myriam Kenza Lina'), list('Mehdi Yanis Adam Rayan Bilal Sofiane Walid Karim Youssef Ilyès')],
    adulte: [list('Nadia Samira Karima Leïla Nora Malika Naïma Soraya Amina Myriam'), list('Karim Rachid Samir Nabil Farid Hakim Mourad Kamel Omar Malik')],
    senior: [list('Fatima Zohra Khadija Farida Houria Aïcha Rachida Malika'), list('Ahmed Hassan Ali Mohamed Abdel Brahim Slimane Omar')],
  },
  afrique: {
    jeune: [list('Aminata Awa Fatou Mariam Aïssatou Binta Grace Fanta Maïmouna Prisca'), list('Moussa Ibrahima Ousmane Cheikh Souleymane Lamine Mamadou Issa Boubacar Seydou')],
    adulte: [list('Aminata Fatou Mariam Rokia Clarisse Awa Djeneba Christelle Astou Estelle'), list('Mamadou Amadou Abdoulaye Ousmane Patrice Moussa Désiré Lamine Bakary Fabrice')],
    senior: [list('Fatoumata Félicité Joséphine Aïssata Clarisse Germaine Oumou Célestine'), list('Amadou Bakary Célestin Félicien Désiré Boubacar Samba Gaston')],
  },
  asie: {
    jeune: [list('Linh Mai Julie Mei Lan Lisa Kim Céline'), list('Minh Kévin Long David Huy Bao Tuan Alexandre')],
    adulte: [list('Mai Lan Linh Sophie Hoa Ling Céline Anh'), list('Minh David Tuan Long Hung Wei Éric Nam')],
    senior: [list('Hoa Lan Kim Ngoc Thanh Ling Marie Anh'), list('Hung Minh Thanh Wei Nam Paul Cuong Duc')],
  },
};

export const namesFor = ({ origin, age, female }) => FACE_NAMES[origin][age][female ? 0 : 1];

export const SURNAMES = `Martin Bernard Dubois Moreau Laurent Lefèvre Roux Fournier Girard Bonnet Dupont Lambert Fontaine Rousseau Vincent
Muller Chevalier Robin Gauthier Perrin Morel Mercier Blanc Guérin Boyer Garnier Faure André Clément Lemoine Marchand Picard Leroy
Barbier Renard Collin Caron Masson Noël Brun`.split(/\s+/);

// [masculin, féminin]
export const JOBS = [
  ['architecte', 'architecte'], ['pharmacien', 'pharmacienne'], ['vétérinaire', 'vétérinaire'], ['pilote de ligne', 'pilote de ligne'],
  ['journaliste', 'journaliste'], ['dentiste', 'dentiste'], ['photographe', 'photographe'], ['boulanger', 'boulangère'],
  ['infirmier', 'infirmière'], ['avocat', 'avocate'], ['plombier', 'plombière'], ['libraire', 'libraire'], ['fleuriste', 'fleuriste'],
  ['cuisinier', 'cuisinière'], ['professeur de piano', 'professeure de piano'], ['ingénieur', 'ingénieure'], ['comptable', 'comptable'],
  ['notaire', 'notaire'], ['chauffeur de taxi', 'chauffeuse de taxi'], ['jardinier', 'jardinière'], ['horloger', 'horlogère'],
  ['menuisier', 'menuisière'], ['coiffeur', 'coiffeuse'], ['astronome', 'astronome'], ['pâtissier', 'pâtissière'],
  ['banquier', 'banquière'], ['facteur', 'factrice'], ['chimiste', 'chimiste'], ['sommelier', 'sommelière'],
  ['kinésithérapeute', 'kinésithérapeute'], ['bibliothécaire', 'bibliothécaire'], ['apiculteur', 'apicultrice'],
  ['moniteur de ski', 'monitrice de ski'], ['pompier', 'pompière'], ['luthier', 'luthière'], ['traducteur', 'traductrice'],
  ['vigneron', 'vigneronne'], ['potier', 'potière'], ['opticien', 'opticienne'], ['guide de montagne', 'guide de montagne'],
  ['danseur', 'danseuse'], ['météorologue', 'météorologue'], ['agriculteur', 'agricultrice'], ['bijoutier', 'bijoutière'],
];

export const CITIES = ['Lyon', 'Nantes', 'Bordeaux', 'Lille', 'Toulouse', 'Strasbourg', 'Rennes', 'Grenoble', 'Montpellier', 'Dijon', 'Marseille', 'Annecy', 'Brest', 'Tours', 'Reims', 'Nancy', 'Angers', 'Limoges', 'Biarritz', 'Colmar', 'Avignon', 'Caen'];

export const STREETS = ['rue des Lilas', 'avenue Victor-Hugo', 'boulevard Voltaire', 'rue de la Paix', 'rue du Moulin', 'place de la République', 'rue Pasteur', 'allée des Tilleuls', 'rue Saint-Antoine', 'rue des Écoles', 'avenue Jean-Jaurès', 'rue des Roses', 'quai des Brumes', 'rue de la Gare', 'impasse des Peupliers', 'rue Molière', 'rue du Château', 'avenue des Pins'];

export const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
