// Kanamura case study (internship at LocNCapture, Aug–Sep 2026). Translated
// and condensed from Portafolio-Kanamura/kanamura-caso-de-estudio.md; figures
// and scope follow its verification notes (verificacion-y-fuentes.md).

import type { GamePage } from './games';

const img = (path: string) => `${import.meta.env.BASE_URL}projects/kanamura/${path}`;

export const kanamuraPage: GamePage = {
  slug: 'kanamura',
  title: 'Kanamura',
  pitch: 'A mobile game for learning hiragana. As a technical design intern I built the systems that connect learning a kana, remembering it and using it in play.',
  summary: {
    problem: 'Connect drawing practice, review scheduling, and dependable progress in an existing mobile learning game.',
    contribution: 'FSRS-6 in C#, Training review sessions, checkpointed saves, a vocabulary selector, and two event prototypes.',
    decision: 'Separate the memory algorithm from session rules and Unity presentation; validate the port against reference review histories.',
    result: '12,580 real reviews replayed with zero divergence, a checkpointed progress model, and a catalog of 651 drawable words.',
    scope: 'Technical validation and content-audit results. Adventure and combat remained design proposals; the two events were prototypes. Learning and retention gains were not measured.',
    media: { src: img('biwa-wireframe.png'), caption: 'My Biwa Hōshi event wireframe: a recognition exercise configured through a validated content brief. Original design document, in Spanish.' },
  },
  status: 'Internship · Aug–Sep 2026',
  tags: ['Mobile', 'Learning game', 'Unity 6', 'C#', 'Spaced repetition', 'Systems design'],
  facts: [
    { label: 'ENGINE', value: 'Unity 6 · C# · Firebase · Python' },
    { label: 'CONTEXT', value: 'Internship at LocNCapture, small team, Aug–Sep 2026' },
    { label: 'PLATFORM', value: 'Mobile' },
    { label: 'MY ROLE', value: 'Technical Design · Systems Design · Programming' },
  ],
  links: [],
  hero: { src: img('card-art.png'), caption: 'Card art from the project (by the art team, not my work)' },
  backdrop: img('card-art.png'),
  numbers: [
    { value: '12,580', label: 'Real reviews replayed against the reference, zero divergence' },
    { value: '4,991', label: 'Simulated reviews: 8 players over 90 days' },
    { value: '69', label: 'Tests passing in the progress suite' },
    { value: '651', label: 'Words the player can actually draw' },
    { value: '83', label: 'Vocabulary test methods' },
    { value: '2', label: 'Minigame prototypes' },
  ],
  glance: [
    { title: 'The game', body: 'Players draw kana in the Dojo, collect illustrated cards, grow a village and use what they learned in a roguelike adventure.' },
    { title: 'My scope', body: 'Spaced repetition, the review mode, the player progress model, analytics events, the gallery, a vocabulary system and two minigame prototypes.' },
    { title: 'Joined', body: 'A small team that already had drawing, stroke recognition and a visual base. I built on top of those systems.' },
  ],
  about: {
    concept: 'Kanamura teaches the hiragana syllabary on mobile. The player draws symbols, consults collectible cards and progresses through a village. The adventure design adds situations to apply what was learned: recognising kana, sorting them and reading words.',
    context: 'Two months at LocNCapture: a university internship from 3 to 27 August, then a further month of work until 29 September. Other team members contributed programming, integration, interface and all of the art.',
  },
  myWorkIntro: 'My job as technical designer was to turn learning and progression rules into behaviour the team could configure, test and integrate: research alternatives, write the code, define the data, draw wireframes, and revise decisions when implementation exposed problems.',
  myWork: [
    'Review: ported FSRS-6 to pure C# and built Training sessions around the cards a player is most likely to forget.',
    'Progress: atomic saves, checkpoints, schema versioning, analytics, and a fix to anonymous-account cleanup.',
    'Content: card and building galleries, a vocabulary audit, and a selector filtered by the kana a player can draw.',
    'Design and prototyping: adventure rules and wireframes, plus data-driven prototypes of Biwa Hōshi and the Calligrapher.',
  ],
  output: 'Systems with explicit rules: a scheduler checked against a reference, review sessions with defined criteria, progress saved by checkpoints, content filtered per player and events built from data.',
  quote: {
    text: 'The scheduler computes the memory state. Design decides how to build a session.',
    note: 'Keeping that line clear meant product decisions, like session size, never hid inside the algorithm.',
  },
  design: {
    kicker: 'Learning design',
    title: 'From a drawn kana to a review',
    intro: [
      'The Dojo already graded how a symbol was drawn. It still needed to decide when to show each card again. I split that into three responsibilities: grading the drawing, updating the memory state, and choosing a session\'s cards. The last two are related but answer different questions.',
      'I compared a C# port, a cloud function around a TypeScript library, a native Rust plugin and Unity\'s JavaScript bridge. The C# port won because sessions had to be built on the device, on mobile targets the other options did not cover well.',
    ],
    coreLoop: [
      { title: 'Learn', detail: 'Draw kana in the Dojo' },
      { title: 'Review', detail: 'FSRS picks what to repeat' },
      { title: 'See progress', detail: 'Gallery of cards and buildings' },
      { title: 'Apply', detail: 'Events and the adventure' },
    ],
    diagrams: [
      {
        kind: 'layers',
        title: 'The learning pipeline',
        caption: 'The scheduler is pure C# with no Unity references, so it could be tested against the reference outside any scene. Game rules (grade conversion, saving, card choice) stay outside it.',
        groups: [
          { label: 'Grade', items: [
            { title: 'Drawing', detail: 'Stroke score from 0 to 1' },
            { title: 'Rating', detail: 'Converted to Again / Hard / Good / Easy' },
          ], flow: true },
          { label: 'Schedule', items: [
            { title: 'FSRS-6', detail: 'Pure C# assembly' },
            { title: 'Memory state', detail: 'Stability, difficulty, due date' },
          ], flow: true },
          { label: 'Select', items: [
            { title: 'Training queue', detail: 'Lowest recall probability first' },
            { title: 'Session', detail: 'Only cards the player has already seen' },
          ], flow: true },
        ],
      },
      {
        kind: 'columns',
        title: 'Saving progress: before and after',
        caption: 'Audited path versus the checkpoint flow. This shows responsibilities, not measured latency or cost.',
        groups: [
          { label: 'Before', sub: 'Every change saved and synced', items: [
            { title: 'Finish a group of 5 cards', detail: 'Triggers saves along the way' },
            { title: '12 full saves', detail: 'Plus 12 uploads to Firestore' },
            { title: 'Non-atomic write', detail: 'Could replace a damaged file with empty progress' },
          ] },
          { label: 'After', sub: 'Mark, checkpoint, sync', items: [
            { title: 'Mark changes', detail: 'Data marked as pending' },
            { title: 'Checkpoint', detail: 'Atomic local file: temp copy and backup' },
            { title: 'Sync', detail: 'Uploads only when there is a new version' },
          ] },
        ],
      },
    ],
  },
  levels: {
    kicker: 'Adventure design',
    title: 'Putting the learning to use',
    intro: 'In late August I designed the roguelike adventure: three zones and nine playable nodes including the final boss, with kana sets tied to their consolidation so demand grows along the run. These were design proposals, documented with rules and wireframes; the adventure was not shipped as a complete mode.',
    principles: [
      'Each event tests a different kind of knowledge',
      'Failing should teach the right answer, not only penalise',
      'Separate pedagogical difficulty from input difficulty',
      'Every difficulty variable has one clear owner',
    ],
    table: {
      headers: ['Event', 'Core action', 'Knowledge in play'],
      rows: [
        ['Bakuto', 'Build a word from pieces', 'Choosing and ordering kana into words'],
        ['Temizuya', 'Trace strokes again', 'Drawing practice with less pressure'],
        ['Biwa Hōshi', 'Spot kana related to a target', 'Shared consonant family or vowel'],
        ['Calligrapher', 'Rebuild a table, leave out what does not belong', 'Structure of the gojūon chart'],
      ],
    },
    items: [
      { name: 'Combat', detail: 'Combat filled five of the nine nodes. Strokes are compared only with the kana on screen; enemies come through gates and lanes, so choosing a target matters and difficulty does not depend only on drawing more precisely.', media: { src: img('combat-wireframe.png'), caption: 'Combat wireframe: gates, lanes and screen layout' } },
      { name: 'Final boss', detail: 'A three-phase trial that removes information instead of introducing a new system at the end, presided over by Kōbō-Daishi and reusing the Onibi.', media: { src: img('boss-phases.png'), caption: 'The three phases of the final trial' } },
      { name: 'Charms and curses', detail: 'Modifiers overlapped or touched variables already owned by input difficulty. Lirio, for example, became a shield for the combo on the first miss instead of loosening the stroke recogniser.' },
      { name: 'Run map', detail: 'Three zones and nine nodes. After the minigames were reviewed, a second version moved most player choices into the events while keeping pacing, learning and rewards connected.', media: { src: img('run-map.png'), caption: 'Run map wireframe: zones, nodes and content sets' } },
    ],
  },
  balance: {
    kicker: 'Content',
    title: 'Can the content support the design?',
    intro: [
      'Combat needed words, but the game teaches a limited set of kana. A beginner word list does not guarantee each word can be drawn, or that there are enough of them per encounter. I built an audit that crossed the content with the kana the game supports, separating supply (what can be shown) from demand (how many each encounter needs).',
      'The results changed the design: single-kana encounters use isolated kana instead of six to eight one-syllable words, and adventure unlocks were checked against how many words exist at each stage.',
    ],
    charts: ['vocab', 'biwa'],
    stats: [
      { value: '71', label: 'Drawable kana considered' },
      { value: '26', label: 'Kana groups encoded per word' },
      { value: '31', label: 'Biwa Hōshi rule tests' },
    ],
  },
  systemsIntro: 'Each system keeps rules apart from presentation, and separates what can be checked automatically from what needs a design decision or a playtest.',
  systems: [
    {
      title: 'FSRS-6 port and validation',
      body: 'A port of the scheduler to C#, validated in layers: unit tests for transitions and edge cases, then replays of real and simulated histories against the reference implementation, with interval fuzzing switched off to compare deterministic behaviour.',
      steps: ['Unit tests', 'Replay real history', 'Replay simulated data', 'Compare with reference'],
      focus: '46 initial tests passing; 12,580 Anki reviews of 1,205 cards and 4,991 simulated reviews with zero recorded divergence. This shows the port matches the reference, not that players learn more.',
    },
    {
      title: 'Training review mode',
      body: 'TrainingQueueBuilder fills a session with the cards the player is most likely to forget, never introducing a symbol that has not been seen in the Dojo. It reuses the Dojo\'s state machine, and saves each review as soon as its card is done.',
      steps: ['Due cards', 'Lowest recall first', 'Fill session', 'Save each review'],
      focus: 'Session of 10–12 cards (August design); proposed unlocking Training at 10 learned cards instead of 5, and building the queue before charging energy.',
    },
    {
      title: 'Progress model and checkpoints',
      body: 'A sparse record per kana, stable group IDs and a schema version, with game content kept out of the save. Deciding when to save moved into a separate checkpoint state with its own tests.',
      steps: ['Mark change', 'Checkpoint', 'Atomic write', 'Sync'],
      focus: '15 storage issues documented; ProgressCheckpointState with 14 tests; 69 tests passing on 20 August; integrated on 28 August.',
    },
    {
      title: 'Analytics and account cleanup',
      body: 'Typed events for the Dojo, kana completion and Training that keep score, accuracy and attempts, so results can be reinterpreted if thresholds change. Following progress to its consumers exposed a server bug: the anonymous-account cleanup read an old path and could have flagged accounts with progress.',
      steps: ['Gameplay event', 'Typed payload', 'Firebase Analytics'],
      focus: 'Fixed the cleanup check to read both schemas; a dry-run setting had kept the bug from deleting accounts.',
    },
    {
      title: 'Gallery',
      body: 'Configurable columns read right to left like the kana chart, horizontal scrolling, and detail views for cards and buildings with rotation and zoom. A tap while the collection is still moving does not open a card by accident.',
      steps: ['Browse', 'Open card', 'Inspect building'],
      focus: 'Reuses the existing card objects; per-building zoom limits; debug controls to preview visual levels without touching saved progress.',
      media: { src: img('card-art.png'), caption: 'Card layout reference (project art by the art team)' },
    },
    {
      title: 'Vocabulary catalog and selector',
      body: 'A kana tokenizer and build step store each word with its tokens and a mask of the groups it needs. In play, the catalog only offers words whose groups are unlocked, and the selector never repeats a word inside an encounter.',
      steps: ['Tokenize', 'Group mask', 'Filter by unlocks', 'Draw without repeats'],
      focus: '651-word catalog; partial Fisher–Yates sampling with a seed; signals when it has to reuse words across nodes; 83 test methods.',
    },
    {
      title: 'Biwa Hōshi generator',
      body: 'A recognition event: find the kana that share a family or vowel with a target. Generating the content moved out of the minigame into a generator that writes a brief, which is validated and then replayed by the board.',
      steps: ['Generator', 'Brief', 'Validate', 'Play'],
      focus: 'Default ramp 3 of 6, 2 of 8, 1 of 10; a distractor can never satisfy the question; 31 rule tests, several across 100 seeds.',
      media: { src: img('biwa-wireframe.png'), caption: 'Biwa Hōshi wireframe from the original design' },
    },
    {
      title: 'The Calligrapher',
      body: 'A sorting event: rebuild part of the gojūon chart and leave out what does not belong. Removing the discard box from the wireframe changed the scoring, so errors became three classes: misplaced, not placed, and wrongly kept.',
      steps: ['Brief', 'Deal pieces', 'Place', 'Evaluate'],
      focus: 'Columns, kana, distractors, submissions and seed set by a brief; leaving a distractor in the reserve counts as correct.',
    },
  ],
  history: {
    title: 'Two months of work',
    intro: 'The university report covers 3 to 27 August; the git history continues to 29 September.',
    milestones: [
      { label: 'Aug 3–11', date: 'Research', title: 'FSRS port and validation', detail: 'Architecture options compared; spaced repetition becomes a component testable outside scene logic.' },
      { label: 'Aug 11–21', date: 'Systems', title: 'Training and progress', detail: 'Training queue, Dojo progression review, progress model, checkpoints, analytics and the account-cleanup fix.' },
      { label: 'Aug 21–27', date: 'Design', title: 'Adventure proposals', detail: 'Minigames, run structure, combat and modifiers documented with rules, flows and wireframes.' },
      { label: 'Aug 28–Sep 9', date: 'Build', title: 'Gallery and vocabulary', detail: 'Progress model integrated; first gallery; vocabulary audit, catalog and selector.' },
      { label: 'Sep 14–29', date: 'Prototypes', title: 'Biwa Hōshi and the Calligrapher', detail: 'Difficulty configuration, briefs, the Biwa generator, gallery groups, inspection and zoom.' },
    ],
  },
  sections: [
    {
      heading: 'Scope',
      body: 'The numbers on this page come from technical validation, historical test runs and content audits. There is no measurement of retention, revenue, device performance or real players\' learning attributable to this work, and the adventure, combat and modifier designs are presented as proposals rather than shipped features.',
    },
  ],
  gallery: [
    { src: img('run-map.png'), caption: 'Run map wireframe (original, in Spanish)' },
    { src: img('combat-wireframe.png'), caption: 'Combat wireframe (original, in Spanish)' },
    { src: img('boss-phases.png'), caption: 'Final boss phases (original, in Spanish)' },
    { src: img('biwa-wireframe.png'), caption: 'Biwa Hōshi wireframe (original, in Spanish)' },
  ],
  credits: 'Internship at LocNCapture. Card illustrations, 3D models and existing visual assets belong to the project\'s art team; my gallery work was its structure, behaviour and integration. Diagrams and charts on this page were redrawn for this case study; wireframes come from the original design documents.',
};
