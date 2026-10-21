// Long-form game pages (#/game/:slug). Games without an entry here get a
// lighter page built from their portfolio.ts project data.

import type { Project } from './portfolio';

export interface GameStep {
  title: string;
  detail: string;
}

export interface GameSystem {
  title: string;
  body: string;
  focus?: string; // "Implementation focus" line
  image?: string;
  caption?: string;
}

export interface GameLevel {
  name: string;
  detail: string;
}

export interface GamePage {
  slug: string;
  title: string;
  pitch: string;
  status: string;
  facts: { label: string; value: string }[];
  links: { label: string; href: string }[];
  images: string[];
  video?: string;
  brief: string[];
  myWork: string[];
  output?: string;
  coreLoop?: GameStep[];
  levels?: { intro: string; items: GameLevel[] };
  systems?: GameSystem[];
  credits?: string;
}

const img = (path: string) => `${import.meta.env.BASE_URL}projects/${path}`;

export const gamePages: Record<string, GamePage> = {
  'claws-cue-balls': {
    slug: 'claws-cue-balls',
    title: 'Claws & Cue Balls',
    pitch: 'A billiards roguelite set in a noir cat-mafia underworld: read the table, play cards that bend the physics, then take the shot.',
    status: 'In development · playable demo',
    facts: [
      { label: 'ENGINE', value: 'Unreal Engine 5 · C++ / Blueprint' },
      { label: 'CONTEXT', value: 'Team project, playable prototype' },
      { label: 'PLATFORM', value: 'PC' },
      { label: 'MY ROLE', value: 'Game Design · Level Design · Gameplay Programming' },
    ],
    links: [{ label: 'PLAY DEMO', href: 'https://valelizu.itch.io/claws-and-cue-balls' }],
    images: [img('claws-cue-balls/gallery-1.png'), img('claws-cue-balls/gallery-2.png')],
    brief: [
      'Claws & Cue Balls is a billiards game built around short runs. Each table has a score target and a limited number of shots. Cards played before the shot change how the balls behave, and rewards between tables grow the deck.',
      'Runs build up to boss tables that change the rules of the table itself, not just its layout.',
    ],
    myWork: [
      'Game design of the run structure: tables, score targets, limited shots, rewards, and the boss tables that close a run',
      'Level design of the tables: layouts, obstacles and hazards, and how pressure ramps from table to table',
      'Physics-based billiards mechanics and table-state logic in Unreal Engine (C++ and Blueprint)',
      'Table layout rules with obstacles and run-to-run variation',
    ],
    output: 'A playable PC prototype with multiple tables, hazards, boss encounters, scoring and run progression.',
    coreLoop: [
      { title: 'Read', detail: 'Study the table, the target and the hand' },
      { title: 'Play cards', detail: 'Commit effects before the cue moves' },
      { title: 'Shoot', detail: 'Aim and set power' },
      { title: 'Resolve', detail: 'Physics, pockets, fouls and score' },
      { title: 'Reward', detail: 'New cards and currency' },
      { title: 'Next table', detail: 'Harder layouts, then the boss' },
    ],
    levels: {
      intro: 'Tables are designed so the obvious line is rarely the safe one. Obstacles and hazards sit on likely shot paths, and later tables combine them.',
      items: [
        { name: 'Standard tables', detail: 'A score target and a limited number of shots. Obstacles block the easy pots, so the player has to bank or use a card.' },
        { name: 'Hazards', detail: 'Bear traps, bombs and false floors sit on the paths a careless shot would take, turning it into a foul.' },
        { name: 'Boss tables', detail: 'Bosses change the table rules. Mont Blanc freezes zones of the felt, changing friction, and fills the table with breakable ice blocks.' },
      ],
    },
    systems: [
      {
        title: 'Billiards physics',
        body: 'Cue strike, ball-to-ball and cushion collisions tuned so shots are readable and repeatable, which matters once cards start modifying them.',
        focus: 'Collision response, cue power, rebound tuning, Unreal physics in C++ and Blueprint.',
      },
      {
        title: 'Table state',
        body: 'Follows every ball through a shot, decides when the table has settled, and only then resolves pockets, fouls and scoring.',
        focus: 'Shot lifecycle, settle detection, foul rules, per-table targets and shot limits.',
      },
      {
        title: 'Table layouts',
        body: 'Rules for placing obstacles and hazards so every table stays clearable while the run still varies.',
        focus: 'Placement constraints, hazard spawn rules, difficulty ramp across a run.',
      },
    ],
    credits: 'Made with a small team. Card abilities, UI and VFX by Valentina Liberona.',
  },

  'rock-goblin': {
    slug: 'rock-goblin',
    title: 'Goblin TD',
    pitch: 'A tower defense where the economy is the defense: goblins mine, farm and build between waves, and the minerals they dig decide what your towers can stop.',
    status: 'Complete prototype · playable',
    facts: [
      { label: 'ENGINE', value: 'Unity 6 · C# · URP' },
      { label: 'CONTEXT', value: '4-person team, Universidad Europea de Madrid, 2025–26' },
      { label: 'PLATFORM', value: 'Windows · WebGL' },
      { label: 'MY ROLE', value: 'Game Design · Level Design · Gameplay Programming' },
    ],
    links: [{ label: 'PLAY PROTOTYPE', href: 'https://valelizu.itch.io/goblin-td' }],
    images: [img('rock-goblin/gallery-1.png')],
    brief: [
      'Players defend a central crystal across waves. Between waves they gather resources, assign goblins to mines, farms, towers or construction, and research upgrades in a tech tree.',
      'Minerals are the core of the design. Each tier is harder to mine and more effective against certain enemies, so growing the economy and strengthening the defense are the same decision.',
    ],
    myWork: [
      'Game design of the mineral system: resource tiers, mining hardness, and which minerals counter which enemies',
      'Level design of the three levels: wave counts, enemy roster and the techs available in each',
      'Tech tree and difficulty progression across the levels',
      'Gameplay programming of resource extraction, production and tower crafting in C#',
    ],
    output: 'A Windows and WebGL prototype with three playable levels, a complete build-to-defend loop, tech progression and resource management.',
    coreLoop: [
      { title: 'Build', detail: 'Place mines, farms and towers' },
      { title: 'Assign', detail: 'Send goblins to work or defend' },
      { title: 'Produce', detail: 'Gather gold, food and minerals' },
      { title: 'Research', detail: 'Unlock techs and better materials' },
      { title: 'Defend', detail: 'Survive the wave, protect the crystal' },
    ],
    levels: {
      intro: 'Each level adds waves, a new mineral tier and more of the tech tree, so the player has to manage a larger economy under more pressure.',
      items: [
        { name: 'Level 1', detail: '3 waves · stone golems · 9 techs' },
        { name: 'Level 2', detail: '6 waves · copper and iron · 13 techs' },
        { name: 'Level 3', detail: '9 waves · up to diamond · 18 techs' },
      ],
    },
    systems: [
      {
        title: 'Mineral effectiveness',
        body: 'Each mineral deals different damage to each enemy type, a rock-paper-scissors layer that makes "what do we mine next?" a combat decision.',
        focus: 'Effectiveness table, enemy types, tuning against wave composition.',
      },
      {
        title: 'Resources and production',
        body: 'Mines and farms only produce while goblins work them. Harder minerals need better tools from the tech tree.',
        focus: 'Worker slots, production rates, resource tiers, mining hardness.',
      },
      {
        title: 'Tech tree',
        body: 'Resources are invested into techs that unlock better production, materials and defenses.',
        focus: 'Node dependencies, costs, unlock states.',
      },
      {
        title: 'Waves and difficulty',
        body: 'Stronger enemies arrive as levels progress, pushing the player toward the next mineral tier.',
        focus: 'Wave composition, enemy scaling, level configuration.',
      },
    ],
    credits: '4-person team. Grid building, goblin movement and animation, and UI panels by Valentina Liberona.',
  },
};

// Projects that get a game page and a card in the CV view, in display order.
export const GAME_SLUGS = ['claws-cue-balls', 'rock-goblin', 'bit-heroes-quest', 'eye-search', 'coaniquem', 'sinapp'];

// Lighter page for projects without a hand-written entry.
export function getGamePage(project: Project): GamePage {
  const hand = gamePages[project.slug];
  if (hand) return hand;
  const isGame = GAME_SLUGS.includes(project.slug);
  const playable = /itch\.io|steampowered|play\.google|apps\.apple|eye-search/.test(project.liveUrl ?? '');
  return {
    slug: project.slug,
    title: project.title,
    pitch: project.description,
    status: project.duration ?? '',
    facts: [
      { label: isGame ? 'ENGINE' : 'STACK', value: project.technologies.slice(0, 3).join(' · ') },
      { label: 'YEAR', value: project.duration ?? '' },
      { label: 'MY ROLE', value: project.role.join(' · ') },
    ],
    links: project.liveUrl ? [{ label: playable ? 'PLAY' : 'VISIT', href: project.liveUrl }] : [],
    images: project.images,
    video: project.videoUrl,
    brief: project.fullDescription ? [project.fullDescription] : [project.description],
    myWork: project.details ?? project.highlights ?? [],
  };
}
