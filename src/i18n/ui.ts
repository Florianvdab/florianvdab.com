import type { Localized, Locale } from './locales';

/** Returns the text for `locale`. Plain strings are the same in every language. */
export function tr<T>(value: T | Localized<T>, locale: Locale): T {
  if (value !== null && typeof value === 'object' && !Array.isArray(value) && 'en' in value) {
    return (value as Localized<T>)[locale];
  }
  return value as T;
}

/**
 * All interface text. Every key must exist in every locale (enforced by the `satisfies` below),
 * so a missing translation is a type error, not a blank on the page.
 */
const en = {
  meta: {
    title: 'Florian Vandenabeele: full-stack developer',
    description:
      'Full-stack developer (Java/Spring, Vue/Nuxt, Flutter) in West Flanders, Belgium, working with AI coding agents. Also builds fast, affordable static websites.',
    jobTitle: 'Full-stack developer',
  },
  location: 'West Flanders, Belgium',
  tagline: 'Full-stack developer (Java/Spring, Vue/Nuxt, Flutter) with an AI-first workflow.',
  skipLink: 'Skip to content',
  nav: {
    label: 'Main',
    menu: 'Menu',
    about: 'About',
    experience: 'Experience',
    ai: 'AI',
    projects: 'Projects',
    freelance: 'Freelance',
    contact: 'Contact',
  },
  view: { game: 'Game mode', classic: 'Classic site' },
  switchTo: { label: 'NL', title: 'Nederlandse versie' },
  darkMode: 'Dark mode',
  hero: {
    greeting: "Hi, I'm Florian.",
    seeWork: 'See my work',
    hire: 'Hire me for a website',
    downloadCv: 'Download CV',
    portraitAlt: 'Portrait of Florian Vandenabeele',
  },
  about: {
    title: 'About',
    paragraphs: [
      "I'm a full-stack developer from West Flanders. Since 2021 I've worked on a cloud-based ERP, payment terminals and an EV-charging backend, and today I help modernise Belgian federal government applications.",
      "Most of my work is Java and Spring on the backend with Vue/Nuxt on the front, plus Flutter and Android when there's a mobile side to it.",
    ],
    outside: 'Outside of work',
    hobbies: {
      reading: 'Reading',
      gaming: 'Gaming',
      server: 'Tinkering with my home server (it serves this site)',
    },
  },
  experience: {
    title: 'Experience',
    present: 'Present',
    for: 'for',
    skills: 'Skills',
    type: {
      'Full-time': 'Full-time',
      'Part-time': 'Part-time',
      Freelance: 'Freelance',
      Internship: 'Internship',
    },
    workMode: { 'On-site': 'On-site', Hybrid: 'Hybrid', Remote: 'Remote' },
  },
  skills: { title: 'Skills' },
  ai: {
    title: 'AI-assisted development',
    intro:
      "My AI work focuses on the development environment: running coding agents safely, making them productive with workflows and choosing the right model for each task. Claude Code is my tool of choice; I've also set up a workspace with oh-my-pi.",
    points: {
      sandbox: {
        title: 'Coding agents in Docker',
        text: 'Agents run in containers that only see the project they work on. That limits what they can expose or break, and gives every task a clean, reproducible environment.',
      },
      workflows: {
        title: 'Productive workflows',
        text: 'Project instructions, reusable skills, AI-driven analysis workflows, and complete testing suites and pipelines around them, so agents follow the conventions and take over repetitive work.',
      },
      docs: {
        title: 'Documentation with AI agents',
        text: 'At BOSA I built an in-depth Obsidian knowledge base of the whole software ecosystem, kept up to date by an agentic AI workflow. Both I and my AI tools draw on it; I set the structure and refine the result.',
      },
      models: {
        title: 'The right model for the job',
        text: 'I built my own AI-powered IDE with an OpenRouter integration, so I can compare models on quality, speed and cost and pick the best one for each task.',
      },
      local: {
        title: 'Self-hosted AI',
        text: 'Local models with Ollama, or a complete self-hosted AI workspace with Odysseus.',
      },
    },
  },
  projects: {
    title: 'Projects',
    sourceCode: 'Source code',
    liveDemo: 'Live demo',
    privateRepo: 'Private repo',
    demoOnRequest: 'Demo on request',
    demoSubject: 'Demo request',
    techUsed: 'Tech used in',
    for: 'for',
    of: 'of',
  },
  freelance: {
    title: 'Need a website?',
    intro:
      'In my free time I build fast, affordable static websites for small businesses, portfolios and event or landing pages.',
    points: {
      fast: {
        title: 'Fast & SEO-friendly',
        text: 'Static pages load almost instantly and are easy for search engines to read.',
      },
      cheap: {
        title: 'Cheap to host',
        text: 'No server-side code or database to run, so hosting costs little or nothing.',
      },
      yours: {
        title: 'You own everything',
        text: 'The code, the content and the domain are yours. No lock-in to a site builder.',
      },
    },
    cta: 'Tell me about your project',
    mailSubject: 'Website project',
  },
  contact: {
    title: 'Get in touch',
    intro: "The quickest way to reach me is email. I'm also on GitHub and LinkedIn.",
    downloadCv: 'Download my CV',
  },
  footer: { builtWith: 'Built with', servedFrom: 'served from a home server' },
  rpg: {
    class: 'Full-stack Developer',
    menu: 'Menu',
    close: 'Close',
    previous: 'Previous',
    following: 'Next',
    talk: 'Talk to Florian',
    petNala: 'Pet Nala',
    next: 'Next',
    siteInfo: 'About this site',
    getInTouch: 'Get in touch',
    sceneAlt:
      'Pixel art: Florian in his room with his dog Nala, a desk, a server rack and a bookshelf. Click Florian to talk, or Nala to play.',
    tabs: {
      stats: 'Stats',
      quests: 'Quest log',
      trophies: 'Trophies',
      inventory: 'Inventory',
      companion: 'Companion',
      sideQuests: 'Side quests',
      recruit: 'Recruit me',
    },
    stats: { selfTaught: 'self-taught', scale: 'Bars show months of work experience' },
    // Window subtitles, computed from the data ({n} = a count, {t} = a duration).
    sub: {
      skills: '{n} skills',
      experience: '{t} of work experience',
      quests: '{n} quests',
      active: '{n} active',
      projects: '{n} projects',
      equipped: '{n} equipped',
      backpack: '{n} in the backpack',
      sideQuests: '{n} side quests',
    },
    rarity: {
      common: 'Common',
      magic: 'Magic',
      rare: 'Rare',
      legendary: 'Legendary',
      legend: 'Rarity = months of work experience',
      ranges: { common: '< 1 yr', magic: '1–2 yrs', rare: '2–4 yrs', legendary: '4+ yrs' },
    },
    quests: {
      active: 'Active quest',
      completed: 'Completed quests',
      objectives: 'Objectives',
      pick: 'Choose a quest',
      rewards: 'Rewards',
      activeBadge: 'Active',
      doneBadge: 'Completed',
      now: 'now',
    },
    sheet: {
      experience: 'Work experience',
      quests: 'Quests',
      trophies: 'Trophies',
      skills: 'Skills',
      selfTaught: '{n} self-taught',
    },
    inventory: { tools: 'Backpack' },
    companion: {
      name: 'Nala',
      species: 'Species',
      speciesValue: 'Keeshond (female)',
      age: 'Age',
      ageValue: '2 years',
      loves: 'Loves',
      lovesValue: 'defending the house, barking, playing and being cuddled',
      stats: {
        guard: 'Guard duty',
        bark: 'Bark volume',
        play: 'Playfulness',
        cuddle: 'Cuddle need',
      },
      max: 'MAX',
    },
    sideQuests: {
      games:
        'Counter-Strike, space games, Diablo-likes such as Path of Exile, shooters, and story games such as Dispatch.',
      sports: 'Get into sports',
      sportsStatus: 'Status: not started',
    },
    // Title screen on the first visit (rpg/TitleScreen.astro).
    boot: { start: 'Start', hint: 'or press Enter', skip: 'Skip tutorial' },
    // Speech-bubble conversations (rpg/Chat.astro). Answers reuse the about/tagline/freelance copy.
    chat: {
      welcome: 'This is my CV, as a little game.',
      // The first-visit tutorial (a spotlight on each part of the screen).
      tutorial: {
        hotbar: 'Everything about me is in this bar. The number keys 1–7 work too.',
        room: 'Or click things in the room: my quest log hangs on the wall, my trophies stand on the shelf.',
        tray: 'In a hurry? My CV and contact details are always up here.',
        fun: 'Have fun!',
      },
      play: "Let's play",
      ask: 'What would you like to know?',
      topics: {
        who: 'Who are you?',
        work: 'What do you work with?',
        jobs: 'Where have you worked?',
        website: 'Can you build my website?',
      },
      jobs: "Every job I've had is a quest in my quest log.",
      more: 'Ask something else',
      open: { stats: 'Show my stats', quests: 'Open the quest log', recruit: 'Recruit me' },
      next: 'Next',
    },
    quest: {
      name: 'Recruit the developer',
      objectives: {
        stats: 'Check my stats',
        quests: 'Read the quest log',
        companion: 'Meet my companion',
        recruit: 'Find out how to recruit me',
      },
      collapse: 'Hide objectives',
      expand: 'Show objectives',
      complete: 'Quest complete!',
      reward: 'Reward: a developer who builds your next project',
    },
  },
};

type Dictionary = typeof en;

/** Same shape as `Dictionary`, but with any string values (TS would otherwise demand the English literals). */
type Shape<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends readonly string[]
      ? readonly string[]
      : Shape<T[K]>;
};

const nl = {
  meta: {
    title: 'Florian Vandenabeele: full-stack developer',
    description:
      'Full-stack developer (Java/Spring, Vue/Nuxt, Flutter) uit West-Vlaanderen die werkt met AI-coding agents. Bouwt ook snelle, betaalbare statische websites.',
    jobTitle: 'Full-stack developer',
  },
  location: 'West-Vlaanderen, België',
  tagline: 'Full-stack developer (Java/Spring, Vue/Nuxt, Flutter) met een AI-first workflow.',
  skipLink: 'Naar de inhoud',
  nav: {
    label: 'Hoofdmenu',
    menu: 'Menu',
    about: 'Over mij',
    experience: 'Ervaring',
    ai: 'AI',
    projects: 'Projecten',
    freelance: 'Freelance',
    contact: 'Contact',
  },
  view: { game: 'Gamemodus', classic: 'Klassieke site' },
  switchTo: { label: 'EN', title: 'English version' },
  darkMode: 'Donkere modus',
  hero: {
    greeting: 'Hoi, ik ben Florian.',
    seeWork: 'Bekijk mijn werk',
    hire: 'Laat een website maken',
    downloadCv: 'Download cv',
    portraitAlt: 'Portret van Florian Vandenabeele',
  },
  about: {
    title: 'Over mij',
    paragraphs: [
      'Ik ben een full-stack developer uit West-Vlaanderen. Sinds 2021 werkte ik aan een cloudgebaseerd ERP, betaalterminals en een backend voor het laden van elektrische voertuigen. Vandaag help ik om applicaties van de Belgische overheid te moderniseren.',
      'Meestal werk ik met Java en Spring in de backend en Vue/Nuxt in de frontend, aangevuld met Flutter en Android als er een mobiele kant aan zit.',
    ],
    outside: 'Naast het werk',
    hobbies: {
      reading: 'Lezen',
      gaming: 'Gamen',
      server: 'Prutsen aan mijn homelab (die deze site host)',
    },
  },
  experience: {
    title: 'Ervaring',
    present: 'Heden',
    for: 'voor',
    skills: 'Vaardigheden',
    type: {
      'Full-time': 'Voltijds',
      'Part-time': 'Deeltijds',
      Freelance: 'Freelance',
      Internship: 'Stage',
    },
    workMode: { 'On-site': 'Op locatie', Hybrid: 'Hybride', Remote: 'Op afstand' },
  },
  skills: { title: 'Vaardigheden' },
  ai: {
    title: 'Ontwikkelen met AI',
    intro:
      'Mijn AI-ervaring zit vooral in de ontwikkelomgeving: coding agents veilig laten draaien, ze productief maken met workflows en per taak het juiste model kiezen. Claude Code is mijn favoriete tool; daarnaast heb ik een werkomgeving met oh-my-pi opgezet.',
    points: {
      sandbox: {
        title: 'Coding agents in Docker',
        text: 'Agents draaien in containers die alleen het project zien waaraan ze werken. Zo beperk je wat ze kunnen lekken of stukmaken, en krijgt elke taak een propere, reproduceerbare omgeving.',
      },
      workflows: {
        title: 'Productieve workflows',
        text: 'Projectinstructies, herbruikbare skills, AI-gedreven analyseworkflows en volledige testsuites en pipelines daarrond, zodat agents de afspraken volgen en repetitief werk overnemen.',
      },
      docs: {
        title: 'Documentatie met AI-agents',
        text: 'Bij BOSA bouwde ik een diepgaande Obsidian-kennisbank van het volledige software-ecosysteem, up-to-date gehouden door een agentic AI-workflow. Zowel ik als mijn AI-tools putten eruit; ik bepaal de structuur en werk het resultaat af.',
      },
      models: {
        title: 'Het juiste model voor de taak',
        text: 'Ik bouwde mijn eigen AI-gedreven IDE met een OpenRouter-integratie, zodat ik modellen kan vergelijken op kwaliteit, snelheid en kost en per taak het beste kies.',
      },
      local: {
        title: 'Self-hosted AI',
        text: 'Lokale modellen met Ollama, of een volledige self-hosted AI-werkomgeving met Odysseus.',
      },
    },
  },
  projects: {
    title: 'Projecten',
    sourceCode: 'Broncode',
    liveDemo: 'Live demo',
    privateRepo: 'Private repo',
    demoOnRequest: 'Demo op aanvraag',
    demoSubject: 'Demo-aanvraag',
    techUsed: 'Gebruikte technologie in',
    for: 'voor',
    of: 'van',
  },
  freelance: {
    title: 'Een website nodig?',
    intro:
      "In mijn vrije tijd bouw ik snelle, betaalbare statische websites voor kleine ondernemingen, portfolio's en event- of landingspagina's.",
    points: {
      fast: {
        title: 'Snel & SEO-vriendelijk',
        text: "Statische pagina's laden bijna meteen en zijn makkelijk te lezen voor zoekmachines.",
      },
      cheap: {
        title: 'Goedkoop te hosten',
        text: 'Geen servercode of database die moet draaien, dus hosting kost weinig of niets.',
      },
      yours: {
        title: 'Alles is van jou',
        text: 'De code, de inhoud en het domein zijn van jou. Je zit niet vast aan een websitebouwer.',
      },
    },
    cta: 'Vertel me over je project',
    mailSubject: 'Websiteproject',
  },
  contact: {
    title: 'Contact',
    intro: 'Mailen is de snelste manier om me te bereiken. Je vindt me ook op GitHub en LinkedIn.',
    downloadCv: 'Download mijn cv',
  },
  footer: { builtWith: 'Gemaakt met', servedFrom: 'gehost op een homelab' },
  rpg: {
    class: 'Full-stack Developer',
    menu: 'Menu',
    close: 'Sluiten',
    previous: 'Vorige',
    following: 'Volgende',
    talk: 'Praat met Florian',
    petNala: 'Aai Nala',
    next: 'Verder',
    siteInfo: 'Over deze site',
    getInTouch: 'Neem contact op',
    sceneAlt:
      'Pixelart: Florian in zijn kamer met zijn hond Nala, een bureau, een serverrack en een boekenkast. Klik op Florian om te praten, of op Nala om te spelen.',
    tabs: {
      stats: 'Stats',
      quests: 'Questlog',
      trophies: 'Trofeeën',
      inventory: 'Inventaris',
      companion: 'Gezel',
      sideQuests: 'Zijmissies',
      recruit: 'Werf me aan',
    },
    stats: { selfTaught: 'zelf geleerd', scale: 'De balken tonen maanden werkervaring' },
    sub: {
      skills: '{n} vaardigheden',
      experience: '{t} werkervaring',
      quests: '{n} quests',
      active: '{n} actief',
      projects: '{n} projecten',
      equipped: '{n} uitgerust',
      backpack: '{n} in de rugzak',
      sideQuests: '{n} zijmissies',
    },
    rarity: {
      common: 'Gewoon',
      magic: 'Magisch',
      rare: 'Zeldzaam',
      legendary: 'Legendarisch',
      legend: 'Zeldzaamheid = maanden werkervaring',
      ranges: { common: '< 1 jaar', magic: '1–2 jaar', rare: '2–4 jaar', legendary: '4+ jaar' },
    },
    quests: {
      active: 'Actieve quest',
      completed: 'Voltooide quests',
      objectives: 'Doelen',
      pick: 'Kies een quest',
      rewards: 'Beloningen',
      activeBadge: 'Actief',
      doneBadge: 'Voltooid',
      now: 'nu',
    },
    sheet: {
      experience: 'Werkervaring',
      quests: 'Quests',
      trophies: 'Trofeeën',
      skills: 'Vaardigheden',
      selfTaught: '{n} zelf geleerd',
    },
    inventory: { tools: 'Rugzak' },
    companion: {
      name: 'Nala',
      species: 'Ras',
      speciesValue: 'Keeshond (teefje)',
      age: 'Leeftijd',
      ageValue: '2 jaar',
      loves: 'Houdt van',
      lovesValue: 'het huis verdedigen, blaffen, spelen en geknuffeld worden',
      stats: {
        guard: 'Wachtdienst',
        bark: 'Blafvolume',
        play: 'Speelsheid',
        cuddle: 'Knuffelnood',
      },
      max: 'MAX',
    },
    sideQuests: {
      games:
        'Counter-Strike, ruimtegames, Diablo-likes zoals Path of Exile, shooters, en verhaalgames zoals Dispatch.',
      sports: 'Begin met sporten',
      sportsStatus: 'Status: nog niet gestart',
    },
    boot: { start: 'Start', hint: 'of druk op Enter', skip: 'Tutorial overslaan' },
    chat: {
      welcome: 'Dit is mijn cv, als een klein spel.',
      tutorial: {
        hotbar: 'Alles over mij zit in deze balk. De cijfertoetsen 1–7 werken ook.',
        room: 'Of klik op dingen in de kamer: mijn questlog hangt aan de muur, mijn trofeeën staan op de plank.',
        tray: 'Haast? Mijn cv en contactgegevens staan altijd hierboven.',
        fun: 'Veel plezier!',
      },
      play: 'Spelen',
      ask: 'Wat wil je weten?',
      topics: {
        who: 'Wie ben je?',
        work: 'Waarmee werk je?',
        jobs: 'Waar heb je gewerkt?',
        website: 'Kun je mijn website bouwen?',
      },
      jobs: 'Elke job die ik had, staat als quest in mijn questlog.',
      more: 'Vraag iets anders',
      open: { stats: 'Toon mijn stats', quests: 'Open het questlog', recruit: 'Werf me aan' },
      next: 'Verder',
    },
    quest: {
      name: 'Rekruteer de developer',
      objectives: {
        stats: 'Bekijk mijn stats',
        quests: 'Lees het questlog',
        companion: 'Ontmoet mijn gezel',
        recruit: 'Ontdek hoe je me aanwerft',
      },
      collapse: 'Doelen verbergen',
      expand: 'Doelen tonen',
      complete: 'Quest voltooid!',
      reward: 'Beloning: een developer die je volgende project bouwt',
    },
  },
} satisfies Shape<Dictionary>;

const dictionaries: Record<Locale, Shape<Dictionary>> = { en, nl };

export function useTranslations(locale: Locale): Dictionary {
  return dictionaries[locale] as Dictionary;
}

/**
 * A skill. A plain string is the same in every language. `match` lists the names this skill has in
 * the experience collection's `skills` when they differ (used to compute the Stats panel's bars).
 */
export type Skill = string | Localized | { name: string | Localized; match: string[] };

/** Skill groups. */
export const skillGroups: { name: Localized; skills: Skill[] }[] = [
  {
    name: { en: 'Backend', nl: 'Backend' },
    skills: [
      'Java',
      'Kotlin',
      'Spring Boot',
      'Spring Security',
      'JPA/Hibernate',
      'REST',
      'SOAP',
      'Microservices',
    ],
  },
  {
    name: { en: 'Frontend', nl: 'Frontend' },
    skills: ['Vue', 'Nuxt', 'React', 'TypeScript', 'GWT'],
  },
  {
    name: { en: 'Mobile', nl: 'Mobiel' },
    skills: [
      { name: 'Flutter (Dart)', match: ['Flutter', 'Dart'] },
      { name: 'Android (Java & Kotlin)', match: ['Android'] },
    ],
  },
  {
    name: { en: 'Data & Ops', nl: 'Data & Ops' },
    skills: [
      'PostgreSQL',
      'MariaDB',
      'MySQL',
      'OracleDB',
      'Flyway',
      'Docker',
      'Kubernetes',
      'OpenShift',
      'AWS',
      'Firebase',
      'Jenkins',
      'GitHub Actions',
      { name: 'Elastic (ELK, APM)', match: ['ELK'] },
      { en: 'Linux/home server', nl: 'Linux/homelab' },
    ],
  },
  {
    name: { en: 'AI', nl: 'AI' },
    skills: [
      'Claude Code',
      'Gemini CLI',
      'oh-my-pi',
      'OpenRouter',
      'Ollama',
      'Odysseus',
      { en: 'Multi-agent workflows', nl: 'Multi-agentworkflows' },
    ],
  },
  {
    name: { en: 'Other', nl: 'Overig' },
    skills: ['Agile (Scrum)', 'Kanban', 'Jira', 'Confluence', 'Figma', '.NET/C#', 'OCPI'],
  },
];
