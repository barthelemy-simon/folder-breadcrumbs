import { getLanguage } from 'obsidian';

const en = {
    home: 'Go to the home page',
    up: 'Go to the page above',
    levels: 'Show the pages above',
    homePage: 'Home page',
    homePageInfo: 'Path of the note shown as the first level, for example "Home". Empty: no home page.',
    archive: 'Archive folder',
    archiveInfo: 'An archived folder without its own page leads to the page of the folder it came from. Empty: no archive.',
    icons: 'Icons in the menu',
    iconsInfo: 'One folder a line: its path, a colon, a Lucide icon, and a colour if you like.',
    iconsExample: 'Projects: folder #0082C3',
    language: 'Language',
    languageInfo: 'Of these settings and of the commands. The commands change when Obsidian restarts.',
    automatic: "Obsidian's language",
};

export type Texts = typeof en;

const fr: Texts = {
    home: "Aller à la page d'accueil",
    up: 'Aller à la page au-dessus',
    levels: 'Afficher les pages au-dessus',
    homePage: "Page d'accueil",
    homePageInfo: "Chemin de la note affichée comme premier niveau, par exemple « Accueil ». Vide : pas de page d'accueil.",
    archive: 'Répertoire des archives',
    archiveInfo: "Un répertoire archivé sans page mène à celle du répertoire d'où il vient. Vide : pas d'archives.",
    icons: 'Icônes du menu',
    iconsInfo: 'Un répertoire par ligne : son chemin, deux-points, une icône Lucide, et une couleur si tu veux.',
    iconsExample: 'Projets: folder #0082C3',
    language: 'Langue',
    languageInfo: "Celle de ces réglages et des commandes. Les commandes changent au redémarrage d'Obsidian.",
    automatic: "Langue d'Obsidian",
};

/** `auto`: Obsidian's language if it's French, English for any other. */
export type Language = 'auto' | 'en' | 'fr';

export const texts = (language: Language): Texts =>
    (language === 'auto' ? getLanguage() : language).startsWith('fr') ? fr : en;
