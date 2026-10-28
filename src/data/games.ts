// Long-form game pages (#/game/:slug), structured like a design case study:
// at a glance → about → my work → game design (loops and flow) → level design
// → systems → extra sections → gallery. Every visual slot is optional, so a
// page fills in as screenshots and clips are added.
//
// Media goes in public/projects/<slug>/ and is referenced with img().

import type { Project } from './portfolio';
import { clawsPage } from './claws-page';
import { kanamuraPage } from './kanamura-page';

export interface GameStep {
  title: string;
  detail: string;
}

export interface Media {
  src: string;
  caption?: string;
  video?: boolean;
  poster?: string;   // still shown before a clip plays, and instead of it with motion off
}

// A labelled card in the "Break the rules" grid or a beat in a turn strip.
export interface MediaItem {
  title: string;
  body: string;
  media: Media;
}

export interface GameSystem {
  title: string;
  body: string;
  steps?: string[];  // small left-to-right flow of how the system runs
  focus?: string;    // "Implementation focus" line
  media?: Media;
}

export interface GameLevel {
  name: string;
  detail: string;
  media?: Media;
}

// Box diagram: 'columns' reads left to right (before / during / after),
// 'layers' stacks labelled rows (shot / table / run), optionally as a flow.
export interface Diagram {
  kind: 'columns' | 'layers';
  title: string;
  caption?: string;
  groups: { label: string; sub?: string; items: GameStep[]; flow?: boolean }[];
  footer?: GameStep;
}

export interface Milestone {
  label: string;
  date: string;
  title: string;
  detail: string;
  media?: Media;
}

// Charts drawn by components in src/components/game (data-specific).
export type ChartId = 'intensity' | 'winrate' | 'slots' | 'vocab' | 'biwa';

export interface GamePage {
  slug: string;
  title: string;
  pitch: string;
  summary?: { problem: string; contribution: string; decision: string; result: string; media?: Media; scope?: string };
  status: string;
  tags: string[];
  facts: { label: string; value: string }[];
  links: { label: string; href: string; meta?: string }[];   // meta: "Windows · 743 MB" under the button
  hero?: Media;                                  // video or key image at the top
  backdrop?: string;                             // hero background when the key art has its own logo
  heroClip?: string;                             // looping gameplay behind the hero (backdrop is its poster)
  embed?: { src: string; label: string; note?: string };   // browser build played in an overlay
  demo?: { title: string; items: string[] };     // what the playable build contains
  beats?: { title: string; intro?: string; items: MediaItem[] };   // one turn in three captioned beats
  cards?: { title: string; intro: string; items: MediaItem[]; credit?: string };
  glance?: { title: string; body: string }[];    // "at a glance" cards
  pillars?: string[];                            // design pillars
  pillarNotes?: string[];                        // one line under each pillar
  numbers?: { value: string; label: string }[];  // "by the numbers" strip
  about: { concept: string; context: string };
  myWorkIntro?: string;
  quote?: { text: string; note?: string };      // pull quote: the key design insight
  myWork: string[];
  output?: string;
  design?: {
    title?: string;                              // section heading, default 'Loops and structure'
    kicker?: string;
    intro: string[];
    coreLoop?: GameStep[];
    flow?: { steps: GameStep[]; ending?: GameStep };
    metaLoop?: GameStep[];
    diagrams?: Diagram[];
  };
  levels?: {
    kicker?: string;
    title?: string;                              // section heading, default 'Levels'
    intro: string;
    principles?: string[];
    items?: GameLevel[];
    table?: { headers: string[]; rows: string[][]; rowPrefix?: string };
    rules?: { title: string; items: string[] };
    formula?: { title: string; expr: string; detail: string };
    diagrams?: Diagram[];
    charts?: ChartId[];
  };
  balance?: { title?: string; kicker?: string; intro: string[]; charts: ChartId[]; stats?: { value: string; label: string }[] };
  systemsIntro?: string;
  systems?: GameSystem[];
  history?: { title?: string; intro?: string; milestones: Milestone[]; stats?: { value: string; label: string }[] };
  exhibited?: { title: string; body: string[]; media: Media[] };
  sections?: { heading: string; body: string }[];
  gallery?: Media[];
  credits?: string;
}

const img = (path: string) => `${import.meta.env.BASE_URL}projects/${path}`;

export const gamePages: Record<string, GamePage> = {
  'claws-cue-balls': clawsPage,

  kanamura: kanamuraPage,

  'rock-goblin': {
    slug: 'rock-goblin',
    title: 'Goblin TD',
    pitch: 'A tower defense where the economy is the defense: goblins mine, farm and build between waves, and the minerals they dig decide what your towers can stop.',
    status: 'Complete prototype · playable',
    tags: ['PC', 'WebGL', 'Tower defense', 'Worker management', 'Resource management', 'Base building'],
    facts: [
      { label: 'ENGINE', value: 'Unity 6 · C# · URP' },
      { label: 'CONTEXT', value: 'Team project, Universidad Europea de Madrid, 2025–26' },
      { label: 'PLATFORM', value: 'Windows · WebGL' },
      { label: 'MY ROLE', value: 'Game Design · Level Design · Gameplay Programming' },
    ],
    links: [{ label: 'PLAY ON ITCH.IO', href: 'https://valelizu.itch.io/goblin-td', meta: 'Free · runs in the browser' }],
    hero: { src: img('rock-goblin/key-art.jpg'), caption: 'Key art' },
    backdrop: img('rock-goblin/gameplay.jpg'),
    heroClip: img('rock-goblin/gameplay.mp4'),
    embed: { src: 'https://itch.io/embed-upload/18872262?color=15141f', label: 'Play in the browser', note: 'The WebGL build loads from itch.io. Best on desktop with a mouse.' },
    beats: {
      title: 'One wave, three beats',
      intro: 'Every wave has the same rhythm: spend the calm, survive the attack, invest the reward.',
      items: [
        { title: 'Build', body: 'Mines, farms and towers go down; goblins are assigned to run them.', media: { src: img('rock-goblin/build-phase.jpg'), caption: 'Build phase, before the wave' } },
        { title: 'Defend', body: 'The golems march on the crystal; towers fire with whatever minerals were mined.', media: { src: img('rock-goblin/wave.jpg'), caption: 'A wave reaching the defenses' } },
        { title: 'Upgrade', body: 'Wave rewards go into the tech tree: better tools, materials and towers.', media: { src: img('rock-goblin/tech-tree.jpg'), caption: 'The tech tree between waves' } },
      ],
    },
    glance: [
      { title: 'Core idea', body: 'Manage goblin workers, grow the economy and prepare the defenses between waves. What you mine decides what you can stop.' },
      { title: 'Setting', body: 'A low-poly fantasy village built around a crystal that has to survive every wave.' },
      { title: 'Status', body: 'Complete prototype with three playable levels, playable in the browser.' },
    ],
    pillars: [
      'The economy is the defense',
      'Every goblin is a decision',
      'Dig deeper to fight harder',
    ],
    about: {
      concept: 'A tower defense built around goblin workers who gather resources, construct buildings and take defensive roles during enemy waves. Minerals are the core of the design: each tier is harder to mine and more effective against certain enemies.',
      context: 'Developed in Unity 6 (C#, URP) by a four-person team at Universidad Europea de Madrid in 2025–26, as a complete playable game project.',
    },
    myWorkIntro: 'My work was the design spine of the game and the code behind its economy: what the minerals do, how the levels escalate, and how resources turn into towers.',
    quote: { text: 'A goblin in the mine is not on a tower.', note: 'Workers are both the economy and the defense, so every assignment is a trade-off.' },
    myWork: [
      'Game design of the mineral system: resource tiers, mining hardness, and which minerals counter which enemies',
      'Level design of the three levels: wave counts, enemy roster and the techs available in each',
      'Tech tree and difficulty progression across the levels',
      'Gameplay programming of resource extraction, production and tower crafting in C#',
    ],
    output: 'A Windows and WebGL prototype with three playable levels, a complete build-to-defend loop, tech progression and resource management.',
    design: {
      intro: [
        'Goblin TD alternates two phases. In the build phase the player gathers resources, places production and defensive structures, assigns goblins and researches upgrades. In the defense phase those decisions are tested against a wave aimed at the central crystal.',
        'Goblins are both the workforce and the defenders, so every assignment is a trade-off: a goblin in the mine is not on a tower. Mineral tiers tie the two phases together. Harder minerals need better tools, and the enemies of later waves need harder minerals.',
      ],
      coreLoop: [
        { title: 'Build', detail: 'Place mines, farms and towers' },
        { title: 'Assign', detail: 'Send goblins to work or defend' },
        { title: 'Defend', detail: 'Survive the wave, protect the crystal' },
        { title: 'Reward', detail: 'Gold, food and wave progress' },
        { title: 'Upgrade', detail: 'Research techs, unlock materials' },
      ],
      flow: {
        steps: [
          { title: 'Start', detail: 'Enter the construction phase' },
          { title: 'Build', detail: 'Place structures on the grid' },
          { title: 'Assign', detail: 'Mines, farms, towers or construction' },
          { title: 'Prepare', detail: 'Manage resources, research upgrades' },
          { title: 'Defend', detail: 'Survive the enemy wave' },
          { title: 'Reward', detail: 'Gain resources and progress' },
          { title: 'Upgrade', detail: 'Improve the village and defenses' },
        ],
        ending: { title: 'Final wave', detail: 'Clear the level with the crystal intact' },
      },
    },
    levels: {
      title: 'Levels and waves',
      intro: 'Each level adds waves, a new mineral tier and more of the tech tree, so the player has to run a bigger economy under more pressure.',
      principles: [
        'Each level introduces one new mineral tier',
        'Wave count grows so the economy has to scale, not just the towers',
        'The tech tree opens up level by level',
      ],
      table: {
        headers: ['Level', 'Waves', 'Enemies and minerals', 'Techs'],
        rowPrefix: 'Level ',
        rows: [
          ['1', '3', 'Stone golems', '9'],
          ['2', '6', 'Copper and iron', '13'],
          ['3', '9', 'Up to diamond', '18'],
        ],
      },
      items: [
        { name: 'Level 3', detail: 'Nine waves and every mineral tier up to diamond: the economy has to run at full scale while the defenses hold.', media: { src: img('rock-goblin/level-3.jpg'), caption: 'Level 3' } },
      ],
    },
    systems: [
      {
        title: 'Mineral effectiveness',
        body: 'Each mineral deals different damage to each enemy type, a rock-paper-scissors layer that turns "what do we mine next?" into a combat decision.',
        steps: ['Enemy type', 'Mineral used', 'Damage multiplier'],
        focus: 'Effectiveness table, enemy types, tuning against wave composition.',
        media: { src: img('rock-goblin/golem-info.jpg'), caption: 'Enemy info: each golem is weak to a different mineral' },
      },
      {
        title: 'Resources and production',
        body: 'Mines and farms only produce while goblins work them. Harder minerals need better tools from the tech tree.',
        steps: ['Assign goblin', 'Work mine or farm', 'Produce', 'Store'],
        focus: 'Worker slots, production rates, resource tiers, mining hardness.',
        media: { src: img('rock-goblin/production.jpg'), caption: 'Mines and farms only produce while goblins work them' },
      },
      {
        title: 'Tech tree',
        body: 'Resources are invested into techs that unlock better production, materials and defenses.',
        steps: ['Spend resources', 'Unlock node', 'Enable upgrade'],
        focus: 'Node dependencies, costs, unlock states.',
        media: { src: img('rock-goblin/tech-tree-detail.jpg'), caption: 'Tech nodes unlocking copper mining' },
      },
      {
        title: 'Waves and difficulty',
        body: 'Stronger enemies arrive as the levels progress, pushing the player toward the next mineral tier.',
        steps: ['Build phase ends', 'Spawn wave', 'Defend crystal', 'Wave cleared'],
        focus: 'Wave composition, enemy scaling, level configuration.',
        media: { src: img('rock-goblin/waves.jpg'), caption: 'A wave in progress' },
      },
    ],
    gallery: [
      { src: img('rock-goblin/build-phase.jpg'), caption: 'Build phase with mines and towers' },
      { src: img('rock-goblin/wave.jpg'), caption: 'Defending the crystal' },
      { src: img('rock-goblin/tech-tree.jpg'), caption: 'Tech tree' },
      { src: img('rock-goblin/title.jpg'), caption: 'Title screen' },
      { src: img('rock-goblin/assign.jpg'), caption: 'Assigning goblins to a structure' },
      { src: img('rock-goblin/placement.jpg'), caption: 'Placing a structure on the grid' },
    ],
    credits: 'Team, as credited on itch.io: Alejandro Quijada L., Valentina Liberona Z., Axel Castorena R.',
  },

  'eye-search': {
    slug: 'eye-search',
    title: 'Eye-Search',
    pitch: 'A free, self-guided web therapy for hemianopia that uses game design to keep patients practising for weeks.',
    status: 'Live · free and open-source',
    tags: ['Web', 'Unity WebGL', 'Serious game', 'Therapy', 'HCI research'],
    facts: [
      { label: 'ENGINE', value: 'Unity WebGL · Node.js · AWS' },
      { label: 'CONTEXT', value: 'UCL × University of Chile research collaboration' },
      { label: 'PLATFORM', value: 'Web browser' },
      { label: 'MY ROLE', value: 'Gameplay Systems · Full-Stack · UX Research' },
    ],
    links: [
      { label: 'PLAY', href: 'https://eye-search.co.uk/' },
      { label: 'RESEARCH THESIS', href: 'https://repositorio.uchile.cl/bitstream/handle/2250/188024/Gamification-mechanisms-to-improve-patient-adherence-in-web-based-hemianopia-theraphy.pdf?sequence=1&isAllowed=y' },
    ],
    hero: { src: img('eye-search/gallery-2.png') },
    glance: [
      { title: 'Core idea', body: 'Visual search training that patients want to come back to: daily tasks, rewards and a companion turn therapy into a habit.' },
      { title: 'Players', body: 'People with hemianopia after a stroke, brain injury or tumour, practising at home without a clinician present.' },
      { title: 'Status', body: 'Live at eye-search.co.uk, free and open-source worldwide.' },
    ],
    about: {
      concept: 'Eye-Search supports patients with hemianopia, a loss of part of the visual field caused by damage to the brain\'s visual processing areas. It trains compensatory search strategies to improve speed and accuracy in everyday tasks. The therapy does not restore lost vision; it helps patients make better use of the vision they have through structured practice.',
      context: 'Developed with Alex Leff\'s team at the UCL Institute of Cognitive Neuroscience in collaboration with the University of Chile. I led the HCI research and the complete redesign of the gamified experience.',
    },
    myWorkIntro: 'I led the redesign of the gamified experience and its technical rebuild, and ran the studies that evaluated it.',
    quote: { text: 'The hardest problem in web therapy is coming back tomorrow.', note: 'The redesign treated motivation as a design problem, not decoration.' },
    myWork: [
      'Progression systems, daily task rewards, unlockables and engagement loops',
      'An NPC companion mechanic to support social relatedness and motivation',
      'Migration of the legacy Flash therapy to Unity WebGL with cloud-backed services',
      'User studies and quantitative analysis of engagement and therapeutic metrics',
      'Close work with clinical researchers to keep mechanics aligned with rehabilitation goals',
    ],
    output: 'A live, open-source web therapy, and published HCI research on gamification for hemianopia therapy.',
    design: {
      intro: [
        'The hardest problem in web-based therapy is adherence: patients practise alone, and the exercises are repetitive by nature. The redesign treated motivation as a design problem rather than decoration.',
        'Daily tasks give each session a clear goal and an in-game reward. An NPC companion adds social relatedness. Spaced practice supports motor-skill learning and long-term retention.',
      ],
      coreLoop: [
        { title: 'Daily task', detail: 'A clear goal for today\'s session' },
        { title: 'Practise', detail: 'Visual search exercises' },
        { title: 'Reward', detail: 'In-game items and progress' },
        { title: 'Return', detail: 'Come back tomorrow' },
      ],
    },
    systems: [
      {
        title: 'Daily tasks and rewards',
        body: 'Each day sets a small number of tasks with in-game rewards, combining intrinsic and extrinsic motivation.',
        steps: ['New day', 'Daily tasks', 'Practise', 'Reward', 'Unlock'],
        focus: 'Progression state, reward unlocks, persistence across sessions.',
      },
      {
        title: 'NPC companion',
        body: 'A companion character that accompanies the patient through therapy, adding social relatedness to solo practice.',
        steps: ['Session starts', 'Companion greets', 'Reacts to progress'],
        focus: 'Motivation design grounded in self-determination theory.',
      },
      {
        title: 'Spaced practice',
        body: 'Sessions are paced over days to support motor-skill learning and long-term retention.',
        steps: ['Practise', 'Rest', 'Practise again'],
        focus: 'Session pacing, scheduling, retention.',
      },
      {
        title: 'Unity WebGL rebuild',
        body: 'The legacy Flash therapy was rebuilt in Unity WebGL with cloud-backed services for performance and scalability.',
        steps: ['Flash therapy', 'Unity WebGL client', 'Cloud backend'],
        focus: 'WebGL builds, Node.js and AWS services, data collection for research.',
      },
    ],
    sections: [
      { heading: 'Research', body: 'The project produced a study on gamification mechanisms for improving adherence in web-based hemianopia therapy. User studies and quantitative analysis evaluated engagement and therapeutic outcomes over extended therapy periods.' },
    ],
    gallery: [
      { src: img('eye-search/gallery-1.png') },
      { src: img('eye-search/gallery-2.png') },
      { src: img('eye-search/gallery-3.png') },
    ],
  },

  coaniquem: {
    slug: 'coaniquem',
    title: 'COANIQUEM Rehabilitation Games',
    pitch: 'Two serious games for children recovering from burns: a VR tool for social reintegration and a motion-based game that turns painful exercises into play.',
    status: '2019 – present',
    tags: ['VR', 'Motion-based', 'Serious game', 'Pediatric rehabilitation', 'Unity'],
    facts: [
      { label: 'ENGINE', value: 'Unity 3D · Unity VR · C#' },
      { label: 'CONTEXT', value: 'COANIQUEM × University of Chile' },
      { label: 'PLATFORM', value: 'VR · motion-tracked play' },
      { label: 'MY ROLE', value: 'Game Design · Gameplay Development · UX Research' },
    ],
    links: [],
    hero: { src: img('coaniquem/gallery-1.png') },
    glance: [
      { title: 'Problem', body: 'Range-of-motion exercises after a burn are painful and repetitive, so children often stop doing them.' },
      { title: 'Approach', body: 'Turn the exercises into gameplay, and give therapists measurable data from every session.' },
      { title: 'Players', body: 'Children and adolescents in rehabilitation at COANIQUEM, a non-profit burn rehabilitation institution in Chile.' },
    ],
    about: {
      concept: 'Children recovering from severe burns must repeat range-of-motion exercises that are both painful and tedious, which leads to poor adherence. Two rehabilitation applications were built on gamification principles to make that practice something children want to do.',
      context: 'Developed with COANIQUEM and University of Chile researchers. Rehabilitation specialists validated design decisions and took part in iterative testing throughout.',
    },
    myWork: [
      'VR scenarios for therapist-guided social reintegration sessions',
      'Motion-based gameplay built around rehabilitation exercises and range-of-motion tracking',
      'Measurable progress indicators for clinical review',
      'Iteration with rehabilitation specialists to validate interaction design',
      'Game mechanics tied to therapeutic goals instead of rewards as decoration',
    ],
    design: {
      intro: [
        'Both games start from the therapy, not from a genre. The exercise defines the input, the game gives it a purpose, and the session produces data a therapist can act on.',
      ],
      coreLoop: [
        { title: 'Exercise', detail: 'The movement the therapy needs' },
        { title: 'Play', detail: 'The movement drives the game' },
        { title: 'Measure', detail: 'Range of motion is recorded' },
        { title: 'Adjust', detail: 'Therapists tune the next session' },
      ],
    },
    systems: [
      {
        title: 'VR social reintegration',
        body: 'Simulated environments where therapists can observe reactions, emotional responses and behaviour in a safe, controlled setting before children face the same situations in real life.',
        steps: ['Choose scenario', 'Child explores', 'Therapist observes', 'Discuss'],
      },
      {
        title: 'Motion-based rehabilitation game',
        body: 'A game for children with joint mobility limitations. Play captures range-of-motion data, giving therapists measurable indicators while keeping the child engaged.',
        steps: ['Move joint', 'Game responds', 'Record range', 'Progress report'],
      },
      {
        title: 'Clinician-facing editor',
        body: 'Exercise sets are parametrised per patient, so therapists can match the game to each child\'s treatment.',
        steps: ['Set exercises', 'Assign to patient', 'Review results'],
      },
    ],
    gallery: [
      { src: img('coaniquem/gallery-1.png') },
      { src: img('coaniquem/gallery-2.png') },
    ],
  },

  sinapp: {
    slug: 'sinapp',
    title: 'Sinapp / Sinapp2D',
    pitch: 'A mobile serious game about Alzheimer\'s prevention: keep a neuronal network growing across a lifetime by balancing exercise, reading, sports and diet.',
    status: 'Shipped · 2017',
    tags: ['Mobile', 'Serious game', 'Education', 'Unity'],
    facts: [
      { label: 'ENGINE', value: 'Unity 3D · C#' },
      { label: 'CONTEXT', value: 'GERO Institute, University of Chile' },
      { label: 'PLATFORM', value: 'Android · iOS' },
      { label: 'MY ROLE', value: 'Gameplay Programming' },
    ],
    links: [{ label: 'VISIT', href: 'https://uchile.cl/noticias/140508/sinapp-el-juego-virtual-de-gero-que-ensena-a-envejecer-de-forma-salud' }],
    hero: { src: img('sinapp/gallery-2.png') },
    glance: [
      { title: 'Core idea', body: 'Teach the habits behind cognitive health through mechanics, not exposition.' },
      { title: 'Players', body: 'Children and general audiences.' },
      { title: 'Status', body: 'Released by the GERO Institute in 2017.' },
    ],
    about: {
      concept: 'The player maintains and grows a neuronal network over a character\'s lifetime by balancing four activities: physical exercise, reading, sports and a healthy diet. Each activity affects the game differently, so the health message comes through the mechanics.',
      context: 'Developed for the GERO Institute in Chile, a University of Chile research centre focused on ageing and Alzheimer\'s disease prevention.',
    },
    myWork: [
      'Unity gameplay loops for a mobile educational serious game',
      'Activity balancing mechanics that teach cognitive-health habits',
      'Translating research and educational goals into interactive systems',
    ],
    design: {
      intro: [
        'The neuronal network is the game\'s central metaphor: a visible picture of brain health that grows or weakens with the player\'s choices across a simulated lifespan.',
      ],
      coreLoop: [
        { title: 'Choose', detail: 'Pick an activity' },
        { title: 'Balance', detail: 'Exercise, reading, sports, diet' },
        { title: 'Grow', detail: 'The network expands' },
        { title: 'Age', detail: 'Life moves on, needs change' },
      ],
    },
    gallery: [
      { src: img('sinapp/gallery-1.png') },
      { src: img('sinapp/gallery-2.png') },
    ],
  },

  'bit-heroes-quest': {
    slug: 'bit-heroes-quest',
    title: 'Bit Heroes Quest',
    pitch: 'A live, cross-platform MMO RPG. I worked on gameplay features, backend integration and builds for five platforms.',
    summary: {
      problem: 'Deliver live gameplay features in an existing MMO codebase across desktop, mobile, and browser targets.',
      contribution: 'Unity/C# gameplay implementation, Java/PHP service integration, builds, deployment, and production support at Gamaga.',
      decision: 'Work across the client, service APIs, and platform build pipeline, coordinating implementation with design and QA.',
      result: 'Production work on a shipped MMO and build delivery for Steam, iOS, Android, Windows, and WebGL.',
      scope: 'Team production work, Apr–Aug 2023. The game’s overall commercial results are not attributed to my contribution.',
      media: { src: img('bit-heroes-quest/gallery-1.jpg'), caption: 'Bit Heroes Quest gameplay. Project art and game content by the production team.' },
    },
    status: 'Live · shipped',
    tags: ['MMO RPG', 'Live game', 'Steam', 'iOS', 'Android', 'Web'],
    facts: [
      { label: 'ENGINE', value: 'Unity · C#' },
      { label: 'CONTEXT', value: 'Gamaga for Kongregate, Apr – Aug 2023' },
      { label: 'PLATFORM', value: 'Steam · iOS · Android · Windows · WebGL' },
      { label: 'MY ROLE', value: 'Gameplay Engineer · Unity Developer' },
    ],
    links: [{ label: 'STEAM PAGE', href: 'https://store.steampowered.com/app/666860/Bit_Heroes_Quest/' }],
    hero: { src: img('bit-heroes-quest/gallery-1.jpg') },
    glance: [
      { title: 'Game', body: 'A pixel-art MMO RPG available on mobile, desktop and browser.' },
      { title: 'Team', body: 'Production team with design, art, QA and engineering.' },
      { title: 'My focus', body: 'Gameplay and live content features, backend integration, builds and deployment.' },
    ],
    about: {
      concept: 'Bit Heroes Quest is a live MMO RPG available across mobile, desktop and browser platforms, with ongoing live content.',
      context: 'I worked at Gamaga on the game for Kongregate, in a multidisciplinary team, on a production codebase serving live players.',
    },
    myWork: [
      'Gameplay and live content features in Unity and C#',
      'Backend integration for player progression, content delivery and service communication (Java, PHP, AWS)',
      'Builds for Steam, iOS, Android, Windows and WebGL',
      'Collaboration with designers, artists and QA on production-ready features',
      'Code reviews, CI/CD workflow improvements, deployment and server maintenance',
    ],
    systems: [
      {
        title: 'Live content features',
        body: 'Gameplay features delivered into a live game, coordinated with design, art and QA.',
        steps: ['Design brief', 'Implement in Unity', 'QA', 'Ship to live'],
      },
      {
        title: 'Backend integration',
        body: 'Client features connected to backend services for progression, content delivery and service communication.',
        steps: ['Client feature', 'Service API', 'Player data'],
        focus: 'Java and PHP services on AWS (Lambda, DynamoDB, S3).',
      },
      {
        title: 'Cross-platform builds',
        body: 'Builds produced and validated for five target platforms, plus deployment and server maintenance.',
        steps: ['Build', 'Validate per platform', 'Deploy'],
      },
    ],
    gallery: [
      { src: img('bit-heroes-quest/gallery-1.jpg') },
    ],
  },
};

// Projects that get a game page and a card in the CV view, in display order.
export const GAME_SLUGS = ['claws-cue-balls', 'rock-goblin', 'kanamura', 'bit-heroes-quest', 'eye-search', 'coaniquem', 'sinapp'];

// Lighter page for projects without a hand-written entry (non-game work).
export function getGamePage(project: Project): GamePage {
  const hand = gamePages[project.slug];
  if (hand) return hand;
  const playable = /itch\.io|steampowered|play\.google|apps\.apple|eye-search/.test(project.liveUrl ?? '');
  return {
    slug: project.slug,
    title: project.title,
    pitch: project.description,
    status: project.duration ?? '',
    tags: project.technologies.slice(0, 4),
    facts: [
      { label: 'STACK', value: project.technologies.slice(0, 3).join(' · ') },
      { label: 'YEAR', value: project.duration ?? '' },
      { label: 'MY ROLE', value: project.role.join(' · ') },
    ],
    links: project.liveUrl ? [{ label: playable ? 'PLAY' : 'VISIT', href: project.liveUrl }] : [],
    hero: project.videoUrl ? { src: project.videoUrl, video: true } : project.images[0] ? { src: project.images[0] } : undefined,
    about: { concept: project.fullDescription ?? project.description, context: '' },
    myWork: project.details ?? project.highlights ?? [],
    gallery: project.images.map(src => ({ src })),
  };
}
