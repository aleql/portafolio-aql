// Eye-Search case study. Condensed from my MSc thesis, "Gamification mechanisms
// to improve patient adherence in web-based hemianopia therapy" (University of
// Chile, 2022, with UCL), source in EyeSearchInfo/Eye_Search_Thesis_Correction.
// Chapter 3 covers the port, 4 the game design, 5 the implementation and
// usability test, 6 the evaluation and 7 the conclusions. Where chapters
// disagree (outcome sample of 9 vs 10 patients) the page says "about ten".

import type { GamePage } from './games';

const img = (path: string) => `${import.meta.env.BASE_URL}projects/eye-search/${path}`;

const THESIS_URL = 'https://repositorio.uchile.cl/bitstream/handle/2250/188024/Gamification-mechanisms-to-improve-patient-adherence-in-web-based-hemianopia-theraphy.pdf?sequence=1&isAllowed=y';

export const eyeSearchPage: GamePage = {
  slug: 'eye-search',
  title: 'Eye-Search',
  pitch: 'UCL\'s free web therapy for hemianopia. I rebuilt it from Flash in Unity WebGL, redesigned it around daily goals and a companion character, and tested the result with patients.',
  summary: {
    problem: 'Patients train alone at home for a month on a task that is repetitive by design, and they described the original app as tiring. It also ran on Adobe Flash, which browsers were about to drop.',
    contribution: 'The Unity WebGL rebuild of all five clinical activities, the gamification design, the client and server code, and the studies with patients before and after launch.',
    decision: 'Leave the clinical rules alone and design around them. The tests and the training task keep their parameters and dose; goals, rewards, a companion and three visual themes sit on top.',
    result: 'Relaunched to the public. Over three months, reaction time on patients\' blind side fell 44% across three assessments, against 24% reported for the original. Daily goals were the feature patients valued most.',
    scope: 'MSc thesis inside a UCL × University of Chile collaboration. The therapy\'s clinical design belongs to Alex Leff\'s team at UCL. The outcome sample was small (about ten patients), so the results show the game layer did not weaken the therapy, not that the new version is better.',
    media: { src: img('goals-board.jpg'), caption: 'The goal board: today\'s tasks, the patient profile, therapy info and the companion. Each daily goal is one day\'s dose of therapy.' },
  },
  status: 'Live · free web therapy',
  tags: ['Web', 'Unity WebGL', 'Serious game', 'Rehabilitation', 'Gamification', 'HCI research'],
  facts: [
    { label: 'ENGINE', value: 'Unity 2019.4 WebGL · C# · Node.js · MySQL' },
    { label: 'CONTEXT', value: 'UCL × University of Chile · MSc thesis' },
    { label: 'PLATFORM', value: 'Desktop web browser' },
    { label: 'MY ROLE', value: 'Game & UX design · Gameplay and backend programming · User research' },
  ],
  links: [
    { label: 'PLAY', href: 'https://eye-search.co.uk/', meta: 'Free · runs in the browser · Google sign-in' },
    { label: 'READ THE THESIS', href: THESIS_URL },
  ],
  hero: { src: img('vs-ufo.jpg'), caption: 'UFO theme of the visual search training game' },
  pillars: [
    'The therapy is the game',
    'Every day has a clear goal',
    'Someone is with you',
    'Readable with low vision',
  ],
  pillarNotes: [
    'Clinical rules, dose and measurements stay as UCL specified them. Design works around them.',
    'Daily goals turn the recommended 20–40 minutes into a checklist a patient can finish.',
    'A companion gives the tutorials, the feedback and the encouragement, for patients who are often isolated.',
    'An audio cue for every event, generous targets and a calm screen, following game accessibility guidelines.',
  ],
  about: {
    concept: 'Eye-Search treats hemianopia, the loss of one half of the visual field after a stroke, brain injury or tumour. It trains compensatory eye movements: patients repeatedly search for a moving target so they learn to scan into their blind side. It does not restore vision; it helps patients use the vision they have.',
    context: 'Developed with Alex Leff\'s team at UCL in collaboration with the Department of Computer Science at the University of Chile, as my MSc thesis.',
  },
  myWorkIntro: 'I worked on every layer: the port of the clinical activities, the game design, the client and server code, and the studies with patients. Prof. Alex Leff owned the clinical side and acted as product owner; my thesis advisor at the University of Chile supervised the research.',
  myWork: [
    'Rebuilt the Flash app in Unity WebGL: four assessment tests and the visual search training game, ported to the clinical specification and accepted by Prof. Leff in an acceptance test.',
    'Designed the gamified version with the MDA framework: daily and weekly goals, an NPC companion, cosmetic rewards, three themed versions of the training game and a 16-stage difficulty ramp.',
    'Programmed the client systems: a request queue for WebGL networking, server-side saves, the goal scheduler, the companion\'s dialogue and animation, and event-driven feedback.',
    'Built the backend: a Node.js REST API, a MySQL schema keyed by Google account, Google Sign-In, and an Apache reverse proxy on a Linux server.',
    'Ran the research: interviews with experienced patients on a wireframe prototype, a think-aloud usability test before launch, and a three-month mixed-methods evaluation after it.',
  ],
  output: 'A relaunched free web therapy, and an MSc thesis with design guidelines for gamifying web-based hemianopia therapy.',
  quote: {
    text: 'I wanted to get my vision back, and therefore I wanted to do as many searches as possible, as I would like to be allowed to drive again.',
    note: 'Patient C, 70, after finishing the therapy. Every patient interviewed hoped to drive again. The motivation was already there; the design had to give it a daily structure.',
  },
  beats: {
    nav: 'A session',
    title: 'One session, three beats',
    intro: 'Every therapy day has the same shape: read the board, do the work, collect the reward.',
    items: [
      { title: 'Check the board', body: 'The cork board lists today\'s tasks. Finished ones are scratched out, so progress shows at a glance.', media: { src: img('goals-progress.jpg'), caption: 'Two of four daily goals done' } },
      { title: 'Train', body: 'Rounds of visual search in one of three themes. The companion stays in the corner and reacts to each answer.', media: { src: img('vs-billiard.jpg'), caption: 'Billiards theme, stage 1' } },
      { title: 'Collect', body: 'Finishing the goal unlocks a cosmetic for the companion, kept in a collection that grows with the therapy.', media: { src: img('collection.jpg'), caption: 'The collection: unlocked hat, locked slots' } },
    ],
  },
  design: {
    kicker: 'Game design',
    title: 'Designing around the therapy',
    intro: [
      'The therapy works: UCL\'s earlier study reported a 24% improvement. But patients described the original app as long, tiring and repetitive, with little guidance about the therapy and little feedback on their progress. In a self-guided web therapy nobody checks that a patient comes back tomorrow, so adherence was the design problem.',
      'I designed the gamified version with the MDA framework: choose mechanics, predict the dynamics they create, and check them against the experience the therapy needs. The targets were social relatedness, challenge, self-expression and a short daily pastime that fits into a patient\'s routine.',
      'One rule held throughout. Test timings, stimulus angles calibrated for a 57 cm viewing distance and the 1,200-search dose were clinical decisions, not mine to change, so every mechanic sits around them. A cork-board theme ties the screens together: a treatment centre posts the day\'s goals and sends packages when they are done.',
    ],
    coreLoop: [
      { title: 'Trigger', detail: 'Log in to a new daily goal' },
      { title: 'Action', detail: 'Assessments or visual searches' },
      { title: 'Reward', detail: 'A cosmetic, praise and visible progress' },
      { title: 'Investment', detail: 'The collection grows, the therapy advances' },
    ],
    metaLoop: [
      { title: 'Daily goal', detail: 'About 20 minutes of therapy' },
      { title: 'Weekly goal', detail: 'Every 7th day: progress report and a medal' },
      { title: 'Assessment', detail: 'The four tests again after each 400 searches' },
      { title: 'Therapy goal', detail: 'Four weekly paper pieces complete the month' },
    ],
    diagrams: [
      {
        kind: 'columns',
        title: 'MDA map of the redesign',
        caption: 'Read left to right: what I built, how patients interact with it, and the experience it aims for.',
        groups: [
          { label: 'Mechanics', sub: 'What I built', items: [
            { title: 'NPC companion', detail: 'Guide, tutor and source of feedback' },
            { title: 'Goals and rewards', detail: 'Daily, weekly and therapy goals (Hook framework)' },
            { title: 'Themes and stages', detail: 'Three themes, 16 stages each' },
            { title: 'Feedback', detail: 'Praise in each activity, weekly reports, profile charts' },
            { title: 'Sound design', detail: 'Audio-game guidelines for low vision' },
            { title: 'Spaced breaks', detail: 'Info cards between activities, one goal a day' },
          ] },
          { label: 'Dynamics', sub: 'What patients do', items: [
            { title: 'Cooperation', detail: 'The companion shares the goal' },
            { title: 'Habit', detail: 'Return daily for the next goal' },
            { title: 'Flow', detail: 'Clear goals, direct feedback, no clutter' },
            { title: 'Visible progress', detail: 'Stages, collection, assessment history' },
            { title: 'Accessibility', detail: 'Navigate by sound as well as sight' },
          ] },
          { label: 'Aesthetics', sub: 'What it should feel like', items: [
            { title: 'Social relatedness', detail: 'Someone is there during practice' },
            { title: 'Challenge', detail: 'Hard enough to engage, adjustable' },
            { title: 'Expression', detail: 'Dressing the companion, building a collection' },
            { title: 'Pastime', detail: 'A short daily session that fits a routine' },
          ] },
        ],
      },
      {
        kind: 'columns',
        title: 'The 28-day plan',
        caption: 'A new daily goal unlocks only 8 hours after the last activity of the previous one. Until then, patients can keep training in free play.',
        groups: [
          { label: 'Block 1', sub: 'Days 1–14', items: [
            { title: 'Day 1', detail: 'Baseline: the four assessment tests' },
            { title: 'Training days', detail: 'Daily search goals, easiest stages first' },
            { title: 'Day 14', detail: 'Second assessment after 400 searches' },
          ] },
          { label: 'Block 2', sub: 'Days 15–21', items: [
            { title: 'Training days', detail: '400 searches in fewer days' },
            { title: 'Day 21', detail: 'Third assessment after 800 searches' },
          ] },
          { label: 'Block 3', sub: 'Days 22–28', items: [
            { title: 'Training days', detail: 'The last 400 searches' },
            { title: 'Day 28', detail: 'Final assessment, therapy complete' },
          ] },
        ],
        footer: { title: 'Pacing', detail: 'Search counts per day come from reaction times in UCL\'s 2020 data, interpolated per day, so each goal takes about 20 minutes even as patients get faster.' },
      },
    ],
  },
  levels: {
    kicker: 'Level design',
    title: 'Three themes, sixteen stages',
    intro: 'The training game is one task repeated 1,200 times: find a disc on one side of the screen, follow it as it travels to the centre and jumps, then report which way it ends up facing. I kept the task and its clinical variables, split it into three themed games, and gave each the same 16-stage ramp so patients could change scenery between rounds.',
    principles: [
      'Logical: each stage is a small, readable step up from the last',
      'Flexible: designed with a level select so patients can step back down',
      'Varied without new rules: themes change art and sound, not the task',
      'Retuned per theme: speed and contrast curves adjusted so each ramp stays gradual',
    ],
    formula: {
      title: 'Stage pacing',
      expr: '16 stages × 25 searches = 400 per theme · 3 themes = 1,200 searches',
      detail: 'The same 1,200-search dose as the original therapy, now split into stages that mark progress, with an assessment after every 400.',
    },
    table: {
      headers: ['Difficulty modifier', 'What gets harder'],
      rows: [
        ['Speed', 'The target crosses the screen faster'],
        ['Trajectory', 'Paths switch between linear and triangular'],
        ['Distractors', 'Up to three look-alike discs without the gap'],
        ['Target contrast', 'The disc fades toward the background'],
        ['Background contrast', 'The scene itself gets harder to read'],
      ],
    },
    items: [
      { name: 'UFO', detail: 'A flying saucer over the clouds. The companion prompts the answer at the end of each round.', media: { src: img('vs-ufo-wide.jpg'), caption: 'UFO theme, first stage' } },
      { name: 'Lily pond', detail: 'A lily pad drifting across a pond, framed by leaves.', media: { src: img('vs-lily-wide.jpg'), caption: 'Lily pond theme, before the first trial' } },
      { name: 'Billiards', detail: 'An eight ball rolling across a pool table.', media: { src: img('vs-billiard-wide.jpg'), caption: 'Billiards theme' } },
      { name: 'Free play', detail: 'After the daily goal, any theme stays open for extra practice. In the first week, patients played well beyond the rounds their goals asked for, then settled at the daily target.' },
    ],
  },
  balance: {
    nav: 'Results',
    kicker: 'Evaluation',
    title: 'Did the therapy survive the game?',
    intro: [
      'The redesign had two things to prove: patients keep using it, and the therapy still works. After launch I analysed three months of logs and compared them with UCL\'s published results for the original, selecting patients by the same procedure.',
      'Of the patients who reached the third assessment, about ten had a clear one-sided hemianopia without neglect. Their reaction time in the Crowded Desk test fell on the blind side at every assessment, with a significant effect of time (two-way repeated-measures ANOVA, F(2, 18) = 4.41, p = 0.028). The side × time interaction did not reach significance (p = 0.167); the sample was too small to settle it. Reaction time in the training game itself also improved across therapy days.',
      'Patients who stayed used the app longer than prescribed, and many kept playing in free play after the daily goal. Most of the drop-off happened in the first week.',
    ],
    charts: ['es-reaction', 'es-days'],
    stats: [
      { value: '44%', label: 'Faster on the blind side, first to third assessment' },
      { value: '24%', label: 'Improvement reported for the original version' },
      { value: '36%', label: 'Less self-rated difficulty with collisions (no significance test)' },
      { value: '365', label: 'Accounts created in the first three months' },
    ],
  },
  systemsIntro: 'WebGL ruled out threads, sockets and a persistent data folder, so much of the architecture works within those limits. The client is split into Unity assemblies, one per activity plus Networking, Login, NPC, Gamification and Save System modules, and everything talks to a Node.js API.',
  systems: [
    {
      title: 'The companion',
      body: 'An older doctor, so patients would see someone close to their own age and someone they could trust. He gives the tutorials, reacts during activities and wears the rewards. His expressions are layered sprites driven by an Animator built around idle: a trigger plays an expression for one to three seconds, then returns.',
      steps: ['Trigger', 'Expression for 1–3 s', 'Back to idle'],
      focus: 'Layered SpriteRenderers on sorting layers; nine animator states (idle, seven expressions, hidden). Dialogue, screen positions and sounds per scene live in JSON, so text changes without a rebuild.',
      media: { src: img('npc-expressions.jpg'), caption: 'The seven expressions. Character art by Pablo Polaco.' },
    },
    {
      title: 'Porting the clinical tests',
      body: 'Before any game design, the four assessments and the training task were rebuilt from UCL\'s specification: a 192-ring cancellation test for neglect, a 36-trial visual field test with points from 1° to 10°, a 17-trial Crowded Desk search, and a six-item daily living questionnaire. Each became its own scene and assembly.',
      steps: ['Clinical spec', 'Requirements', 'Unit and runtime tests', 'Acceptance by Prof. Leff'],
      focus: 'Unity Test Framework: unit tests for the clinical rules, simulated input in test scenes for interaction, and checks on the logged data after simulated sessions.',
      media: { src: img('assessments.jpg'), caption: 'The four assessments the rebuild had to reproduce: neglect, daily living, visual field and Crowded Desk' },
    },
    {
      title: 'Fixes from the think-aloud test',
      body: 'Three experienced patients played a full first day while thinking aloud. The companion\'s tutorial disabled everything except a Next button some could not find, and a few closed the tab. Loading screens moved on before people finished reading, and pointers often stopped just short of a target. Before launch I raised the contrast of interactive elements, made info screens wait for a click, and enlarged every hit area.',
      steps: ['Observe', 'Log errors and times', 'Fix', 'Launch'],
      focus: 'Hit areas now extend past the sprite on circular targets, and Crowded Desk objects got solid colliders that fill their holes.',
      media: { src: img('hitboxes.jpg'), caption: 'Crowded Desk colliders before (top) and after (bottom)' },
    },
    {
      title: 'Event-driven feedback',
      body: 'Each activity publishes its state through C# events, and small observer objects pair a condition with a reaction. That is how the companion cheers after five hits, encourages after three misses or warns when half the time is gone, without the activities knowing he exists.',
      steps: ['State changes', 'Event fires', 'Condition check', 'Companion reacts'],
      focus: 'A GameEventObserver holds a condition function and an action. Observers unsubscribe when the scene unloads, because Unity does not do it automatically.',
    },
    {
      title: 'Goals and rewards',
      body: 'The 28 daily goals are hand-made and stored as JSON. On login the scheduler loads the save, checks whether the last goal is finished, and opens the next one only 8 hours after its last activity, so each goal is a real day. Every seventh goal triggers a weekly report comparing the latest assessments with the previous ones.',
      steps: ['Login', 'Load save', 'Done and 8 h passed?', 'Next goal or free play'],
      focus: '32 cosmetics in five slots, shown by toggling sprites layered over the companion; no two similar cosmetics on consecutive days; weekly medals from bronze to platinum.',
    },
    {
      title: 'Networking under WebGL',
      body: 'Browsers give WebGL no sockets and no threads, so all traffic is HTTP. A singleton NetworkManager queues requests and drains the queue in a coroutine that pauses while the queue is empty. GETs resolve through callbacks, POSTs continue without waiting, and a timed-out request is retried once.',
      steps: ['Enqueue', 'Coroutine sends', 'Retry once on 408', 'Callback with data'],
      focus: 'UnityWebRequest with upload and download handlers; a dictionary maps each data type to its API route.',
    },
    {
      title: 'Saves and session logging',
      body: 'WebGL has no persistent data folder, and browser storage is small and blocks the main thread, so progress lives on the server as one JSON file per patient. That also let the team inspect and repair a patient\'s progress. Browsers do not report a closing tab, so a session writes its end time at login and a coroutine keeps updating it while the game runs.',
      steps: ['Login', 'Start and end records', 'Heartbeat updates end', 'Session length'],
      focus: 'This session data is what the adherence analysis is built on.',
    },
    {
      title: 'Backend',
      body: 'A Node.js REST API with a model and controller per resource: each assessment, search rounds and sessions, activity logs, users and saves. MySQL tables hang off a user table keyed by Google ID, and the database user can only select, insert and update, so nothing can be deleted through the API. Apache serves the WebGL build and reverse-proxies /api to Node.',
      steps: ['Unity client', 'Apache /api', 'Node.js controller', 'MySQL or JSON save'],
      focus: 'Google Sign-In runs on the page and hands its token to Unity through SendMessage, so Eye-Search never handles passwords.',
      media: { src: img('architecture.png'), caption: 'Three-layer architecture: Unity WebGL client, Node.js API behind Apache, MySQL and save files' },
    },
  ],
  history: {
    title: 'Three iterations and a study',
    intro: 'User-centred design in three iterations, each ending in a validation, then a public launch and a three-month evaluation.',
    milestones: [
      { label: '01', date: 'Iteration I', title: 'Rebuild the clinical core', detail: 'The four assessments and the training game ported from Flash to Unity WebGL, unit-tested against the requirements and accepted by Prof. Leff as clinically correct.', media: { src: img('crowded-desk-prototype.jpg'), caption: 'Crowded Desk in the first Unity prototype' } },
      { label: '02', date: 'Iteration II', title: 'MDA design and a wireframe', detail: 'Experienced patients were walked through a Unity wireframe of the design over Zoom. They found the rewards fun but named self-improvement as their real motive, saw the growing collection as a picture of their progress, and asked for more information about the therapy.', media: { src: img('npc-design.jpg'), caption: 'Companion design. Art by Pablo Polaco.' } },
      { label: '03', date: 'Iteration III', title: 'Build it, then test usability', detail: 'Full implementation on the three-layer architecture, deployed to a UCL server, then a think-aloud test with three experienced patients. Their errors and timings drove the contrast, info-screen and hit-area fixes.', media: { src: img('app-flow.png'), caption: 'Scene flow of the released app' } },
      { label: '04', date: 'Launch', title: 'Three months in public', detail: 'Released to the public. I analysed three months of logs against UCL\'s published results and ran a thematic analysis of interviews with seven patients who had finished the 28 days.', media: { src: img('goals-progress.jpg'), caption: 'The released goal board' } },
    ],
  },
  sections: [
    {
      heading: 'What patients said',
      body: 'Daily goals were the best-received addition: patients used them as a guide to how much therapy to do, added them to their rehab routines and often kept playing past them. The cosmetic rewards mostly met indifference. Patients enjoyed the moment of receiving them but said they would rather be rewarded with feedback on their performance. Opinions on the companion split between likeable and encouraging, and too chatty and noisy. Many used the app to monitor their condition between check-ups, and most did not realise the therapy was structured around four assessments.',
    },
    {
      heading: 'Lessons and next steps',
      body: 'The thesis turned these findings into three guidelines for gamified hemianopia therapy: a daily loop whose tasks are the prescribed dose, rewarded both with something visual that accumulates and with feedback on the day\'s performance; a companion with some authority for patients at risk of isolation, quiet during the task; and, when the therapy is one repeated activity, variants that differ in look and in difficulty modifiers. For Eye-Search itself I would make rewards about performance, with a score after each session, give each theme its own modifiers and more varied target paths, let patients mute or hide the companion, and explain the four-assessment structure up front with practice rounds after each tutorial.',
    },
    {
      heading: 'Scope',
      body: 'The clinical design of Eye-Search, its assessments and the original study belong to Alex Leff\'s team at UCL. My work was the rebuild, the gamification, the software and the evaluation. The outcome comparison rests on about ten patients over three months, set against a larger published study, so it shows the therapy was not weakened by the game layer, not that the new version is more effective. Daily-living improvements were self-rated and could not be tested statistically, and the seven interviews cannot represent every patient.',
    },
  ],
  gallery: [
    { src: img('goals-board.jpg'), caption: 'Goal board with the companion' },
    { src: img('vs-ufo.jpg'), caption: 'UFO theme' },
    { src: img('vs-lily.jpg'), caption: 'Lily pond theme' },
    { src: img('vs-billiard.jpg'), caption: 'Billiards theme' },
    { src: img('collection.jpg'), caption: 'Cosmetic collection' },
    { src: img('goals-progress.jpg'), caption: 'Daily goals in progress' },
    { src: img('assessments.jpg'), caption: 'The four assessment tests' },
    { src: img('npc-expressions.jpg'), caption: 'Companion expressions' },
  ],
  credits: 'MSc thesis, University of Chile, in collaboration with Prof. Alex Leff\'s team at UCL, who designed the therapy and its assessments. Companion art by Pablo Polaco. Screenshots come from the thesis; charts were redrawn from its figures.',
};
