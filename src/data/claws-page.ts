// Claws & Cue Balls case study. Facts and figures come from the master's
// thesis and its balance study (see src/data/claws-balance.json).

import type { GamePage } from './games';

const img = (path: string) => `${import.meta.env.BASE_URL}projects/claws-cue-balls/${path}`;
// Gameplay clip with its poster frame (clips/<name>.mp4 + clips/<name>.jpg).
const clip = (name: string, caption?: string) => ({ src: img(`clips/${name}.mp4`), poster: img(`clips/${name}.jpg`), video: true, caption });

export const clawsPage: GamePage = {
  slug: 'claws-cue-balls',
  title: 'Claws & Cue Balls',
  pitch: 'A billiards roguelike deckbuilder in a noir casino run by cats. Read the table, play cards that bend the physics, then make the shot.',
  summary: {
    problem: 'Make billiards execution, deckbuilding, and a campaign of handcrafted tables work as one playable loop.',
    contribution: 'C++ gameplay architecture, card effects, trick-based scoring, level design, and content-authoring tools in a team of three.',
    decision: 'Keep table geometry handcrafted and use data assets for cards, hazards, and tuning so designers can iterate in the editor.',
    result: '56 tables designed and charted, a playable PC prototype, and a standalone demo exhibited at game fairs.',
    media: clip('shot-sequence', 'Gameplay: card effects and trick scoring built on the billiards simulation.'),
  },
  status: 'Playable demo · shown at the Guerrilla Game Festival',
  tags: ['PC', 'Roguelike deckbuilder', 'Billiards', 'Physics', 'Unreal Engine 5', 'Team of 3'],
  facts: [
    { label: 'ENGINE', value: 'Unreal Engine 5.8 · C++ / Blueprint' },
    { label: 'CONTEXT', value: '3-person team, Master\'s thesis, Universidad Europea de Madrid, 2025–26' },
    { label: 'PLATFORM', value: 'PC (Windows) · Steam planned' },
    { label: 'MY ROLE', value: 'Game Design · Level Design · Programming · Systems Design' },
  ],
  links: [{ label: 'PLAY DEMO', href: 'https://valelizu.itch.io/claws-and-cue-balls', meta: 'Free on itch.io · Windows · 743 MB' }],
  hero: { src: img('cover.jpg'), caption: 'Key art' },
  backdrop: img('clips/shot-sequence.jpg'),
  heroClip: img('clips/shot-sequence.mp4'),
  numbers: [
    { value: '5', label: 'Runs, each ending in a boss' },
    { value: '56', label: 'Tables designed and charted' },
    { value: '42', label: 'Effect cards (14 families × 3 levels)' },
    { value: '12', label: 'Scoring tricks read from physics' },
    { value: '406', label: 'Data assets driving content' },
    { value: '459', label: 'Commits, March–October 2026' },
  ],
  glance: [
    { title: 'Core idea', body: 'Every table is a closed tactical problem: a few balls, a shot budget and a chip target. Cards change how balls behave; the shot still has to be made.' },
    { title: 'Setting', body: 'The Lucky Paw Casino, an underground 1940s casino run by cats. Doppio, a detective taken off the case, plays his way up to find out what happened to Ristretto.' },
    { title: 'Status', body: 'Playable prototype with a tutorial, four campaign runs, meta progression and a standalone exhibition demo.' },
  ],
  pillars: ['Physics rules', 'Execution is rewarded', 'Everything reads at a glance', 'A run fits in a break'],
  pillarNotes: [
    'Cards and hazards modify the simulation, never replace it. An impossible shot stays impossible.',
    'The game pays for how a ball is pocketed: banks, combos and trick shots raise the multiplier.',
    'One hazard, one silhouette, one colour. If a system needs a paragraph to explain, it is badly designed.',
    'A run is designed to last 8–12 minutes.',
  ],
  about: {
    concept: 'A roguelike where billiards skill and deckbuilding meet. Each table asks for a chip target within a limited number of shots. Between tables the player picks cards, shops for accessories and decides how much risk to take with bets. Each run ends at a boss table that changes the rules.',
    context: 'Built over 30 weeks by a team of three as a master\'s thesis project at Universidad Europea de Madrid, in Unreal Engine 5.8 with C++ for systems and Blueprint for composition. Exhibited at two game fairs with a standalone kiosk demo.',
  },
  myWorkIntro: 'I designed the levels and built the game\'s technical foundation: the architecture, the C++ gameplay systems and the tools the team used to author content.',
  myWork: [
    'Level design: the master table plan, nine-slot hazard grid and eight blockout rules every table is built on',
    'Runs and tables: beat charts and intensity curves for the tutorial, four campaign runs and the exhibition demo',
    'An intensity index for every table, validated against simulated defeat rate (ρ = 0.93 for beginners)',
    'Technical architecture and C++ systems programming across a runtime and an editor module',
    'Card and effects system: 14 card families × 3 levels, plus meta and cursed cards',
    'Scoring and tricks: chips × a multiplier built from 12 tricks read from per-ball physics traces',
    'Data integration and authoring tools: data-driven content, a script importer, in-engine tutorial clip recording',
  ],
  demo: {
    title: 'In the demo',
    items: [
      'A tutorial with Ganache & Panna, the casino\'s gatekeepers',
      'Core billiards with ability cards',
      'Scoring, tricks and combos',
      'Shops and upgrades between tables',
      'Boss encounters and run progression',
    ],
  },
  beats: {
    title: 'One turn, three beats',
    intro: 'Every turn has the same shape. The card decision happens before the cue moves, so the shot is planned against effects that are already locked in.',
    items: [
      { title: 'Act', body: 'Cards are armed, the cue strikes the rack.', media: { src: img('beat-strike.jpg'), caption: 'The strike, with effects armed' } },
      { title: 'Result', body: 'A bank shot pockets a ball and pushes the multiplier to ×2.', media: { src: img('beat-score.jpg'), caption: 'Bank trick: +1.0 to the multiplier' } },
      { title: 'Reward', body: 'Clear the table and pick the next card for the deck.', media: { src: img('beat-reward.jpg'), caption: 'Choosing the next card' } },
    ],
  },
  cards: {
    title: 'Break the rules',
    intro: 'Cards don\'t add points. They change the physics of the shot, so the same table plays differently with a different deck.',
    items: [
      { title: 'Fire', body: 'The cue ball ignites and burns what it touches.', media: clip('fx-fire') },
      { title: 'Freeze', body: 'Ice changes friction across the felt and blocks routes.', media: clip('fx-ice') },
      { title: 'Explode', body: 'A ball bursts on impact and scatters the pack.', media: clip('fx-explosion') },
      { title: 'Bend', body: 'A gust pushes every ball on the table off its line.', media: clip('fx-wind') },
      { title: 'Grow', body: 'Balls swell in size, so pockets get harder and contacts easier.', media: clip('card-giant') },
      { title: 'Stick', body: 'Gum coats the balls and the felt, slowing everything it touches.', media: { src: img('fx-sticky.jpg') } },
    ],
    credit: 'Card effects and VFX by Valentina Liberona; the card and effects system that drives them in C++ by me.',
  },
  quote: {
    text: 'Chips come from pocketing balls. The multiplier comes from how you pocketed them.',
    note: 'Splitting score into two axes tied the deck you build to the shot you actually make.',
  },
  output: 'A playable PC prototype with a tutorial, four campaign runs and bosses, meta progression and an exhibition demo, shown at two game fairs.',
  design: {
    intro: [
      'The game is three loops nested inside each other. A turn takes seconds: read the table and your hand, play a card, aim, set power and shoot. A table takes one to three minutes: reach the chip target before the shots or the balls run out. A run chains tables, with a card pick or a shop between them, and ends at a boss.',
      'The key design decision was splitting score into two axes. Chips come from pocketing balls; the multiplier comes from how they were pocketed. That ties the deck you build to the quality of the shot you actually make.',
    ],
    coreLoop: [
      { title: 'Read', detail: 'The table, the target and the hand' },
      { title: 'Play cards', detail: 'On a ball, the next shot or a zone' },
      { title: 'Shoot', detail: 'Aim, charge power, release' },
      { title: 'Score', detail: 'Chips for balls, multiplier for tricks' },
    ],
    metaLoop: [
      { title: 'Play a run', detail: 'Tables, shop, card picks, boss' },
      { title: 'Keep cards', detail: '1 of 3 up to 5 of 5, by progress' },
      { title: 'Unlock', detail: 'Bosses unlock card families and cues' },
      { title: 'Build a deck', detail: 'Choose the starting deck' },
    ],
    diagrams: [
      {
        kind: 'layers',
        title: 'How the systems connect',
        caption: 'From a single shot to the whole campaign. Score is chips × multiplier; the table target, the run economy and meta progression all build on that one number.',
        groups: [
          { label: 'Shot', items: [
            { title: 'Hand', detail: 'Draw 3, then 1 a turn, +1 per pocketed ball' },
            { title: 'Cards & hazards', detail: 'Modify the ball, the shot or a zone' },
            { title: 'Physics', detail: 'Collisions, cushions, pockets' },
            { title: 'Tricks', detail: 'Read from per-ball traces' },
            { title: 'Score', detail: 'Chips × multiplier' },
          ], flow: true },
          { label: 'Table', items: [
            { title: 'Bet', detail: 'Optional: handicap now, prize later' },
            { title: 'Target', detail: 'Win on reaching it; lose without shots or balls' },
          ], flow: true },
          { label: 'Run', items: [
            { title: 'Cat Dollars', detail: '6 + 1 per spare shot + excess chips' },
            { title: 'Shop', detail: 'Cards, upgrades, accessories, lives' },
            { title: 'Boss table', detail: 'Phases, cursed cards, clock' },
          ], flow: true },
          { label: 'Meta', items: [
            { title: 'Collection', detail: 'Cards kept between runs' },
            { title: 'Unlocks', detail: 'Card families and cues' },
            { title: 'Deck builder', detail: 'Sets the next starting deck' },
          ], flow: true },
        ],
      },
    ],
  },
  levels: {
    title: 'Tables as encounters',
    intro: 'Each run is a level and each table is an encounter. I mapped classic level-design tools onto a billiards table: hazards act as enemy archetypes (a bear trap blocks, a bomb covers an area, a false floor punishes a line from afar), the shop and card picks are the safe rooms, and every table introduces at most one new element.',
    principles: [
      'One new element per table, never two firsts at once',
      'Each run starts below the previous boss, then climbs',
      'One hazard, one silhouette, one colour',
      'No table depends on a specific card to be cleared',
    ],
    charts: ['slots'],
    rules: {
      title: 'Blockout rules, checked by script on every table',
      items: [
        'Keep a 150 cm break corridor free on each side',
        'No hazard centre within 200 cm of a pocket',
        'At least 60 cm between hazard pieces',
        'A blocker never closes the only lane',
        'At most one false floor per lane',
        'Bombs at least 90 cm from balls',
        'One or two hazard combinations per table',
        'Every table passes a top-down readability check',
      ],
    },
    diagrams: [
      {
        kind: 'columns',
        title: 'A table as an encounter',
        caption: 'Every table follows the same three beats, so the player always knows when to plan, when to adapt and when to spend.',
        groups: [
          { label: '1 · Before', sub: 'The player reads and decides', items: [
            { title: 'Briefing', detail: 'Target, shots and modifiers' },
            { title: 'Starting hazards', detail: 'Visible before the first shot' },
            { title: 'Dialogue', detail: 'From the host or the boss' },
            { title: 'Bet', detail: 'Optional; accepting applies the handicap' },
          ] },
          { label: '2 · During', sub: 'The table changes shape', items: [
            { title: 'Threshold groups', detail: 'After N turns or N pocketed balls' },
            { title: 'Falling hazards', detail: 'New hazards every few shots' },
            { title: 'Boss events', detail: 'Clock, pockets, cursed cards, claws' },
            { title: 'Respawn', detail: 'Destroyed pieces return after a threshold' },
          ] },
          { label: '3 · After', sub: 'Payout and reorientation', items: [
            { title: 'Result', detail: 'Win on target; lose without shots or balls' },
            { title: 'Cat Dollars', detail: '6 + spare shots + excess chips' },
            { title: 'Bet prize', detail: 'If its condition was met' },
            { title: 'Between tables', detail: 'Card pick, shop, both or neither' },
          ] },
        ],
        footer: { title: 'Progression rule', detail: 'A table never opens more than one hazard group above the previous opening, nor with more groups than the previous table ended with.' },
      },
      {
        kind: 'layers',
        title: 'What is authored, drawn, placed and calculated',
        caption: 'Geometry is never generated. Tables are handcrafted; variation comes from drawing hazard groups and placing falling hazards under constraints, so a retry plays differently without breaking the design.',
        groups: [
          { label: 'Authored', sub: 'Same on every attempt', items: [
            { title: 'Table', detail: 'Geometry and six pockets' },
            { title: 'Master plan', detail: 'Hazard pieces in groups' },
            { title: 'Sequence', detail: 'Order of tables in the run' },
            { title: 'Config', detail: 'Balls, shots and target' },
          ] },
          { label: 'Drawn', sub: 'Random among authored pieces', items: [
            { title: 'Groups', detail: 'N at random, never sharing a slot' },
            { title: 'Bet', detail: 'Weighted roulette over the pool' },
            { title: 'Deck', detail: 'Shuffled, with cursed cards' },
            { title: 'Offers', detail: 'Card picks and shop stock' },
          ] },
          { label: 'Placed', sub: 'At runtime, after each shot', items: [
            { title: 'Count', detail: 'Pieces per event, capped' },
            { title: 'Point', detail: 'Uniform with rejection, up to 40 tries' },
            { title: 'Six tests', detail: 'Felt, pockets, balls, pieces, cushions' },
            { title: 'Drop', detail: 'From 900 cm over 0.45 s' },
          ], flow: true },
          { label: 'Calculated', sub: 'By formula', items: [
            { title: 'Multiplier cap', detail: '0.75 × target ÷ ball value, 1.5 to 12' },
            { title: 'Payout', detail: '6 + 1 per spare shot + 1 per 120 excess chips' },
          ] },
        ],
      },
    ],
    formula: {
      title: 'Intensity index',
      expr: 'I = 1 + 9 × (0.35 E + 0.30 P + 0.20 D + 0.15 S)',
      detail: 'E is the demand of the target, P the pressure from clocks and bosses, D the hazard density and S how tight the shot budget is. Across the campaign it ranks tables in the same order as the simulated defeat rate (Spearman ρ = 0.93 for beginners, 0.86 for intermediate players), so tables could be tuned before playtesting.',
    },
    items: [
      { name: 'Eclair · Traps', detail: 'Bear traps, bombs and false floors on likely shot paths. Designed so a beginner usually loses the first attempt, around table 8. The boss rains bombs and adds a shot clock.', media: clip('fx-beartrap', 'A bear trap snaps shut on a careless line') },
      { name: 'Mont Blanc · Frost', detail: 'Ice zones change friction across the felt, and ice blocks occupy the table until broken. The boss freezes routes in phases.', media: clip('ice-run-b', 'Ice crystals and frozen felt on a Mont Blanc table') },
      { name: 'Biscotti · Against the clock', detail: 'The shot clock tightens through the run, from off, to 15 seconds every fourth shot, to 8 seconds on every shot. The boss adds a bet on every table and cursed cards.' },
      { name: 'Don Tartufo · Finale', detail: 'Claws that change by phase, a shot clock and cursed cards. The final boss is the only table that reaches the ×12 multiplier cap.' },
    ],
  },
  balance: {
    intro: [
      'Every table was charted before playtesting. The intensity curve sets the pacing of the whole campaign. The win-rate curves, from the team\'s Monte Carlo simulator, check that each run climbs to a real skill check without walls in the middle.',
    ],
    charts: ['intensity', 'winrate'],
    stats: [
      { value: '2,000', label: 'Simulated attempts per table' },
      { value: '3', label: 'Player profiles' },
      { value: '38', label: 'Automated balance checks' },
    ],
  },
  systemsIntro: 'C++ for systems, Blueprint for composition, and data assets for everything a designer might want to change. Systems talk through one shot summary broadcast after every shot, so bets, the HUD, scoring and dialogue never depend on each other directly.',
  systems: [
    {
      title: 'Scoring and tricks',
      body: 'Pocketed balls give chips; how they were pocketed builds the multiplier. Twelve tricks (banks, combos, kicks, air time, ice breaks…) are read from per-ball physics traces. The multiplier persists between shots and is lost on a foul or a wasted shot.',
      steps: ['Physics traces', 'Detect tricks', 'Multiplier', 'Chips × multiplier'],
      focus: 'Per-ball contact, cushion, zone and flight traces; multiplier cap = clamp(0.75 × target ÷ 100, 1.5, 12).',
      media: { src: img('beat-score.jpg'), caption: 'Bank trick read from the cushion trace: multiplier ×2.0' },
    },
    {
      title: 'Card and effects system',
      body: 'Cards target a ball, the next shot or a zone, and change the simulation rather than adding points. Effects stack, have lifetimes and trigger on activation, on the cue hit or on later events.',
      steps: ['Draw', 'Play on target', 'Shoot', 'Resolve effect', 'Clean up'],
      focus: '14 families × 3 levels = 42 effect cards, 9 meta cards and 4 cursed cards; draw 3, then 1 a turn and 1 per pocketed ball, hand cap 7.',
      media: clip('card-giant', 'A card resolving: armed, then every ball grows for the shot'),
    },
    {
      title: 'Shot and trajectory guide',
      body: 'A shot state machine with a power curve and an analytic trajectory guide. Physics sub-stepping and continuous collision detection made the guide match what actually happens on the table.',
      steps: ['Aim', 'Charge', 'Strike', 'Simulate', 'Settle'],
      focus: 'Guide error on the object ball cut from 2.68° to 0.47° on average (6.69° to 1.28° worst case); 4 ms physics sub-steps.',
      media: clip('cut-shot', 'Trajectory guide on a cut shot, pocketed as predicted'),
    },
    {
      title: 'Data-driven content',
      body: 'Tables, cards, bets, accessories, game-feel presets and tutorial windows are all data assets, so the team could author and tune content in the editor while the code stayed stable.',
      steps: ['Data asset', 'Editor tuning', 'Runtime'],
      focus: '406 data assets, including 71 table configurations, 64 cards, 31 bets and 24 accessories.',
      media: { src: img('deck-builder.jpg'), caption: 'Deck builder, fed by the card data assets' },
    },
    {
      title: 'Shot summary contract',
      body: 'After every shot the rules manager broadcasts one summary. Bets, the HUD, scoring, dialogue and the tutorial listen to it instead of calling each other.',
      steps: ['Shot ends', 'Build summary', 'Broadcast', 'Listeners react'],
      focus: 'A 27-field summary struct and 26 delegates on the rules manager.',
      media: { src: img('bet.jpg'), caption: 'Bets read their conditions from the shot summary' },
    },
    {
      title: 'Authoring tools',
      body: 'Editor tooling so content work didn\'t wait on code: a dialogue script importer, in-engine recording of the tutorial clips with Movie Render Queue, and console commands for testing runs, tables and physics.',
      steps: ['Write script', 'Import', 'Record clips', 'Test in editor'],
      focus: 'Custom editor module and commands; tutorial clips rendered in-engine.',
    },
  ],
  history: {
    intro: 'Five iterations from March to October 2026. Each MVP answered one question. Tutor feedback after MVP 2, that every table still played like plain pool, led to the card-based redesign.',
    milestones: [
      { label: 'MVP 1', date: 'Mar–Apr', title: 'Does a build change billiards?', detail: '3 looping tables, 6 numeric cards and a shop every 3 tables. Finding: the build did not change how you play.', media: { src: img('mvp1.jpg'), caption: 'MVP 1, top-down' } },
      { label: 'MVP 2', date: 'Apr–May', title: 'Ball as build', detail: 'Per-ball abilities armed by key, and new table shapes. Finding: every table still played like pool.', media: { src: img('mvp2.jpg'), caption: 'MVP 2, per-ball abilities' } },
      { label: 'MVP 3', date: 'May', title: 'Reactive balls', detail: 'Reactive effects, rarities and alternative win conditions. Cut short in favour of cards.' },
      { label: 'MVP 4', date: 'June demo', title: 'Cards and deckbuilding', detail: 'Cards, ice obstacles and themed runs per boss, shown as a tutorial plus the Mont Blanc run.', media: { src: img('mvp4.jpg'), caption: 'MVP 4, the June demo' } },
      { label: 'Vertical slice', date: 'Jun–Oct', title: 'Chips × multiplier', detail: 'Chip targets, bets, tricks and the multiplier, four campaign runs, meta progression and the exhibition demo.', media: { src: img('topdown-traps.jpg'), caption: 'Current build, an Eclair table' } },
    ],
    stats: [
      { value: '459', label: 'Commits' },
      { value: '106', label: 'Active days in the repo' },
      { value: '30', label: 'Weeks of development' },
    ],
  },
  exhibited: {
    title: 'Shown in public',
    body: [
      'A standalone kiosk build was exhibited at two game fairs, including the Guerrilla Game Festival. Fair notes: there was always someone playing, sessions averaged around 25 minutes, and players of all ages got hooked.',
      'Recorded demo runs showed 2 wins in 10 and most defeats at table 8, a difficulty wall that fed straight back into the balance pass.',
    ],
    media: [
      { src: img('fair-2.jpg'), caption: 'The stand at a game fair' },
      { src: img('fair-3.jpg'), caption: 'Players at the kiosk' },
    ],
  },
  gallery: [
    { src: img('frost-table.jpg'), caption: 'A Mont Blanc table with ice crystals' },
    { src: img('boss-board.jpg'), caption: 'Choosing which boss to challenge' },
    { src: img('table-hud.jpg'), caption: 'Eclair table with the host\'s advice' },
    { src: img('card-pick.jpg'), caption: 'Card pick between tables' },
    { src: img('shop.jpg'), caption: 'Shop between tables' },
    { src: img('active-effects.jpg'), caption: 'Several effects armed at once' },
    { src: img('deck-builder.jpg'), caption: 'Deck builder' },
    { src: img('bet.jpg'), caption: 'A bet offered before a table' },
  ],
  credits: 'Team, as in the game\'s credits. Alejandro Quijada Leyton: game design, level design, programming, systems design. Axel Castorena Rivera: project lead, sound, game design, QA and testing. Valentina Liberona Zúñiga: game design, programming, 2D and 3D art, technical art, UI art, UX design.',
};
