import{r as e}from"./index-BN1OpX7T.js";const t=`// The maze is generated from the walking route, so the camera path and the\r
// carved corridors can never disagree. Scroll progress is measured in "units":\r
// every move or turn costs one unit, every stop costs its dwell.\r
\r
export type Dir = 0 | 1 | 2 | 3; // 0 = north (-z), 1 = east (+x), 2 = south (+z), 3 = west (-x)\r
\r
export type StopKind = 'entrance' | 'about' | 'encounter' | 'exit';\r
\r
export type Token =\r
  | 'F'\r
  | 'L'\r
  | 'R'\r
  | { stop: string; kind: StopKind; dwell: number; slug?: string }\r
  | { branch: 'L' | 'R'; len: number };\r
\r
export interface Stop {\r
  id: string;\r
  kind: StopKind;\r
  slug?: string;\r
  start: number; // unit where the stop begins\r
  end: number;   // unit where the stop ends\r
  cell: [number, number];\r
  dir: Dir;\r
}\r
\r
export interface Segment {\r
  type: 'move' | 'turn' | 'wait';\r
  start: number;\r
  from: [number, number];\r
  to: [number, number];\r
  dirFrom: Dir;\r
  dirTo: Dir;\r
}\r
\r
export interface Decoration {\r
  kind: 'relief' | 'gate' | 'frame';\r
  cell: [number, number];\r
  face: Dir; // which wall of the cell the decoration sits on\r
  slug?: string;\r
}\r
\r
export interface Maze {\r
  floor: Set<string>;\r
  stops: Stop[];\r
  segments: Segment[];\r
  decorations: Decoration[];\r
  creatures: { slug: string; cell: [number, number]; stop: Stop }[];\r
  total: number;\r
}\r
\r
export const DX = [0, 1, 0, -1];\r
export const DZ = [-1, 0, 1, 0];\r
export const key = (x: number, z: number) => \`\${x},\${z}\`;\r
\r
const left = (d: Dir) => ((d + 3) % 4) as Dir;\r
const right = (d: Dir) => ((d + 1) % 4) as Dir;\r
\r
export const ROUTE: Token[] = [\r
  { stop: 'entrance', kind: 'entrance', dwell: 2.5 },\r
  'F', 'F',\r
  { branch: 'R', len: 2 },\r
  'F',\r
  { stop: 'about', kind: 'about', dwell: 3 },\r
  'F', 'F', 'R', 'F', 'F',\r
  { branch: 'L', len: 2 },\r
  'F',\r
  { stop: 'enc-claws', kind: 'encounter', slug: 'claws-cue-balls', dwell: 5.5 },\r
  'F', 'F', 'L', 'F', 'F', 'F',\r
  { branch: 'L', len: 2 },\r
  'F',\r
  { stop: 'enc-goblin', kind: 'encounter', slug: 'rock-goblin', dwell: 5.5 },\r
  'F', 'F', 'R', 'F', 'F', 'F',\r
  { stop: 'enc-bit', kind: 'encounter', slug: 'bit-heroes-quest', dwell: 5.5 },\r
  'F', 'F', 'L', 'F',\r
  { branch: 'R', len: 2 },\r
  'F', 'F',\r
  { stop: 'enc-eye', kind: 'encounter', slug: 'eye-search', dwell: 5.5 },\r
  'F', 'F', 'R', 'F', 'F',\r
  { stop: 'enc-kana', kind: 'encounter', slug: 'kanamura', dwell: 5.5 },\r
  'F', 'F', 'L', 'F', 'F',\r
  { stop: 'exit', kind: 'exit', dwell: 3 },\r
];\r
\r
export function buildMaze(route: Token[] = ROUTE): Maze {\r
  const floor = new Set<string>();\r
  const stops: Stop[] = [];\r
  const segments: Segment[] = [];\r
  const decorations: Decoration[] = [];\r
  const creatures: Maze['creatures'] = [];\r
\r
  let x = 0, z = 0;\r
  let dir: Dir = 0;\r
  let t = 0;\r
  floor.add(key(x, z));\r
  // Entrance: a gate behind the starting position.\r
  decorations.push({ kind: 'gate', cell: [0, 0], face: 2 });\r
\r
  for (const tok of route) {\r
    if (tok === 'F') {\r
      const nx = x + DX[dir], nz = z + DZ[dir];\r
      floor.add(key(nx, nz));\r
      segments.push({ type: 'move', start: t, from: [x, z], to: [nx, nz], dirFrom: dir, dirTo: dir });\r
      x = nx; z = nz; t += 1;\r
    } else if (tok === 'L' || tok === 'R') {\r
      const nd: Dir = tok === 'L' ? left(dir) : right(dir);\r
      segments.push({ type: 'turn', start: t, from: [x, z], to: [x, z], dirFrom: dir, dirTo: nd });\r
      dir = nd; t += 1;\r
    } else if ('branch' in tok) {\r
      // Dead-end side passage: carved, never walked. Makes it read as a maze.\r
      const bd = tok.branch === 'L' ? left(dir) : right(dir);\r
      for (let i = 1; i <= tok.len; i++) floor.add(key(x + DX[bd] * i, z + DZ[bd] * i));\r
    } else {\r
      const stop: Stop = { id: tok.stop, kind: tok.kind, slug: tok.slug, start: t, end: t + tok.dwell, cell: [x, z], dir };\r
      stops.push(stop);\r
      segments.push({ type: 'wait', start: t, from: [x, z], to: [x, z], dirFrom: dir, dirTo: dir });\r
      if (tok.kind === 'encounter' && tok.slug) {\r
        // The creature waits one tile ahead; carved spiral reliefs flank the stop.\r
        creatures.push({ slug: tok.slug, cell: [x + DX[dir], z + DZ[dir]], stop });\r
        decorations.push({ kind: 'frame', cell: [x, z], face: left(dir), slug: tok.slug });\r
        decorations.push({ kind: 'relief', cell: [x, z], face: right(dir) });\r
      } else if (tok.kind === 'about') {\r
        decorations.push({ kind: 'relief', cell: [x, z], face: left(dir) });\r
        decorations.push({ kind: 'relief', cell: [x, z], face: right(dir) });\r
      } else if (tok.kind === 'exit') {\r
        decorations.push({ kind: 'gate', cell: [x, z], face: dir });\r
      }\r
      t += tok.dwell;\r
    }\r
  }\r
\r
  return { floor, stops, segments, decorations, creatures, total: t };\r
}\r
\r
export interface Pose {\r
  x: number;\r
  z: number;\r
  yaw: number; // radians, 0 = looking north (-z)\r
  bob: number; // 0..1 walking phase, for head bob\r
}\r
\r
// Steps feel discrete like a dungeon crawler: short holds at each end of a unit.\r
function stepEase(t: number) {\r
  const u = Math.min(1, Math.max(0, (t - 0.12) / 0.76));\r
  return u * u * (3 - 2 * u);\r
}\r
\r
const yawOf = (d: Dir) => -d * (Math.PI / 2);\r
\r
export function poseAt(maze: Maze, s: number): Pose {\r
  const segs = maze.segments;\r
  let i = segs.length - 1;\r
  for (let k = 0; k < segs.length; k++) {\r
    const next = segs[k + 1];\r
    if (!next || s < next.start) { i = k; break; }\r
  }\r
  const seg = segs[i];\r
  const len = (segs[i + 1]?.start ?? maze.total) - seg.start;\r
  const raw = Math.min(1, Math.max(0, (s - seg.start) / (len || 1)));\r
\r
  if (seg.type === 'move') {\r
    const e = stepEase(raw);\r
    return {\r
      x: seg.from[0] + (seg.to[0] - seg.from[0]) * e,\r
      z: seg.from[1] + (seg.to[1] - seg.from[1]) * e,\r
      yaw: yawOf(seg.dirFrom),\r
      bob: e,\r
    };\r
  }\r
  if (seg.type === 'turn') {\r
    const e = stepEase(raw);\r
    let a = yawOf(seg.dirFrom), b = yawOf(seg.dirTo);\r
    if (b - a > Math.PI) b -= Math.PI * 2;\r
    if (a - b > Math.PI) b += Math.PI * 2;\r
    return { x: seg.from[0], z: seg.from[1], yaw: a + (b - a) * e, bob: 0 };\r
  }\r
  return { x: seg.from[0], z: seg.from[1], yaw: yawOf(seg.dirFrom), bob: 0 };\r
}\r
\r
// 0 outside the stop, ramps to 1 inside it. Used to fade overlays.\r
export function stopWeight(stop: Stop, s: number, fade = 0.45) {\r
  if (s < stop.start - 0.05 || s > stop.end) return 0;\r
  // The first stop is already on screen when the page loads: no fade-in.\r
  const a = stop.start === 0 ? 1 : Math.min(1, (s - stop.start + 0.05) / fade);\r
  const b = Math.min(1, (stop.end - s) / fade);\r
  return Math.max(0, Math.min(a, b));\r
}\r
\r
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));\r
\r
// Remaps t so that [a, b] becomes [0, 1]: used to stagger transition stages.\r
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));\r
\r
export const easeOut = (t: number) => 1 - (1 - t) ** 3;\r
\r
// Encounter timeline, in scroll units from the stop start (dwell 5.5):\r
//   0 – 1      open: swirl, then banner, game and panels arrive\r
//   1.15 – 3.6 fight: the project's HP drains as the visitor scrolls\r
//   3.6 – 4.5  victory: the project perishes, loot is shown\r
//   4.5 – 5.5  close\r
export const ENCOUNTER_EDGE = 1;\r
export const FIGHT_START = 1.15;\r
export const FIGHT_END = 3.6;\r
\r
export function encounterT(stop: Stop, s: number) {\r
  if (s <= stop.start || s >= stop.end) return 0;\r
  return Math.min(clamp01((s - stop.start) / ENCOUNTER_EDGE), clamp01((stop.end - s) / ENCOUNTER_EDGE));\r
}\r
\r
// Warning shown while walking up to an encounter, before the screen changes.\r
export function approachT(stop: Stop, s: number) {\r
  return Math.min(seg(s, stop.start - 1.2, stop.start - 0.6), 1 - seg(s, stop.start + 0.05, stop.start + 0.3));\r
}\r
\r
// Scroll position where a stop is fully on screen (used by jumps and deep links).\r
export function restingPoint(stop: Stop) {\r
  return stop.kind === 'encounter' ? stop.start + FIGHT_START : stop.start + 0.6;\r
}\r
`,a=`// Kanamura charts, redrawn in English from the case study's verified figures
// (vocabulary audit report and BiwaHoshiRamp.Default). Plain SVG in the site
// palette, like BalanceCharts.

const VOCAB = [
  { label: 'Source entries', value: 864 },
  { label: 'Unique readings', value: 821 },
  { label: 'Representable', value: 651, note: '≈79.3% with 71 drawable kana', key: true },
  { label: '2–3 kana long', value: 434, sub: true },
  { label: '4–6 kana long', value: 184, sub: true },
];

export function VocabChart() {
  const W = 900;
  const L = 170;
  const R = 70;
  const row = 46;
  const H = VOCAB.length * row + 20;
  const x = (v: number) => (v / 864) * (W - L - R);
  return (
    <figure className="bc">
      <svg viewBox={\`0 0 \${W} \${H}\`} role="img" aria-labelledby="kv-title kv-desc">
        <title id="kv-title">From source vocabulary to representable words</title>
        <desc id="kv-desc">864 source entries, 821 unique readings, 651 representable with the 71 drawable kana; of those, 434 are 2–3 kana long and 184 are 4–6 kana long.</desc>
        {VOCAB.map((d, i) => {
          const y = 10 + i * row;
          const fill = d.key ? '#c8a96e' : d.sub ? '#8fd19e' : '#aaa6cc';
          return (
            <g key={d.label}>
              <text x={L - 12} y={y + 17} textAnchor="end" className={d.sub ? 'bc-tick' : 'bc-run'}>{d.sub ? \`↳ \${d.label}\` : d.label}</text>
              <rect x={L} y={y + 4} width={x(d.value)} height={24} rx={4} fill={fill} opacity={d.sub ? 0.85 : 1} />
              <text x={L + x(d.value) + 8} y={y + 21} className="bc-note">{d.value}</text>
              {d.note && <text x={L + x(d.value) + 48} y={y + 21} className="bc-tick">{d.note}</text>}
            </g>
          );
        })}
      </svg>
      <figcaption>
        The audit crossed a beginner (N5) word list with the kana the game can recognise. 651 words can be drawn with the
        current inventory; the length groups are subsets of those 651, not extra words.
      </figcaption>
    </figure>
  );
}

// Three rounds: answers among visible pieces (3 of 6, 2 of 8, 1 of 10).
const RAMP = [
  { round: 1, answers: 3, pieces: 6 },
  { round: 2, answers: 2, pieces: 8 },
  { round: 3, answers: 1, pieces: 10 },
];

export function BiwaRamp() {
  const W = 900;
  const H = 190;
  const col = W / 3;
  const cell = 34;
  const gap = 8;
  return (
    <figure className="bc">
      <svg viewBox={\`0 0 \${W} \${H}\`} role="img" aria-labelledby="kb-title kb-desc">
        <title id="kb-title">Biwa Hōshi default difficulty ramp</title>
        <desc id="kb-desc">Round 1: 3 correct answers among 6 pieces. Round 2: 2 among 8. Round 3: 1 among 10. Two rounds must be cleared to complete the event.</desc>
        {RAMP.map((r, i) => {
          const perRow = 5;
          const rows = Math.ceil(r.pieces / perRow);
          const gw = Math.min(r.pieces, perRow) * (cell + gap) - gap;
          const x0 = i * col + (col - gw) / 2;
          const y0 = 60 + (2 - rows) * (cell + gap) / 2;
          return (
            <g key={r.round}>
              <text x={i * col + col / 2} y={26} textAnchor="middle" className="bc-run">Round {r.round}</text>
              <text x={i * col + col / 2} y={46} textAnchor="middle" className="bc-tick">{r.answers} correct among {r.pieces}</text>
              {Array.from({ length: r.pieces }, (_, k) => (
                <rect
                  key={k}
                  x={x0 + (k % perRow) * (cell + gap)}
                  y={y0 + Math.floor(k / perRow) * (cell + gap)}
                  width={cell}
                  height={cell}
                  rx={6}
                  fill={k < r.answers ? '#8fd19e' : 'rgba(239,233,223,0.08)'}
                  stroke={k < r.answers ? '#8fd19e' : 'rgba(239,233,223,0.3)'}
                />
              ))}
              {i < 2 && <text x={(i + 1) * col} y={100} textAnchor="middle" className="bc-run" fill="#c8a96e">→</text>}
            </g>
          );
        })}
        <text x={W / 2} y={H - 12} textAnchor="middle" className="bc-tick">Pass 2 of 3 rounds to complete the event</text>
      </svg>
      <figcaption>
        Fewer right answers hide among more pieces each round. Green marks the answers to show the ratio; players see no
        such hint. The ramp is data, so it can be retuned without touching the board.
      </figcaption>
    </figure>
  );
}
`,i={name:"Alejandro Quijada Leyton",email:"alejandroquijadaleyton@gmail.com",linkedin:"https://www.linkedin.com/in/alejandro-quijada-b364b5235/",github:"https://github.com/aleql"},r="Building progression, combat, and player-facing systems in Unity and Unreal.",o="I build gameplay systems from design rules to playable features. My work spans a live MMO, learning and rehabilitation games, and an Unreal billiards roguelike. A background in backend engineering and HCI research shapes how I build, test, and evaluate those systems.",s=["claws-cue-balls","kanamura","bit-heroes-quest"],l={"claws-cue-balls":{focus:"C++ gameplay architecture and level design",result:"56 tables designed and charted · playable exhibition demo"},kanamura:{focus:"Technical design and dependable player progression",result:"12,580 reviews replayed against the reference with zero divergence"},"bit-heroes-quest":{focus:"Commercial Unity production and live services",result:"Gameplay, backend integration, and build delivery across five platforms"}},c=[{label:"Eye-Search research thesis (PDF)",href:"https://repositorio.uchile.cl/bitstream/handle/2250/188024/Gamification-mechanisms-to-improve-patient-adherence-in-web-based-hemianopia-theraphy.pdf?sequence=1&isAllowed=y",description:"Gamification mechanisms to improve patient adherence in web-based hemianopia therapy · University of Chile, 2022, with UCL. MDA design, Unity WebGL architecture and a mixed-methods study with patients."},{label:"UCL research profile",href:"https://www.ucl.ac.uk/brain-sciences/icn/research/research-groups/neurotherapeutics",description:"Independent context for my contribution to the Eye-Search redesign and research."}],d=[{title:"Route-driven 3D maze",description:"TypeScript route generation keeps the camera path and carved corridors in sync. Source from this portfolio.",filename:"maze-route.ts",source:t},{title:"Kanamura audit charts",description:"Accessible SVG charts presenting the vocabulary audit and minigame difficulty ramp. Case-study presentation code.",filename:"KanamuraCharts.tsx",source:a}],p=[{value:"6+",label:"Game Projects"},{value:"5+",label:"Platforms"},{value:"3+",label:"Unity Roles"},{value:"2026",label:"Game MSc Grad"}],u=["Unity/C# gameplay systems for shipped and live projects","Progression loops, rewards, retention mechanics, and player-facing UX","Cross-platform delivery for WebGL, Steam, iOS, Android, Windows, and VR","Backend integration for live features, analytics, and player progress","Research-informed playtesting, usability evaluation, and serious-game design"],g=[{category:"Game Engines & Tools",items:["Unity","Unity WebGL","Unity VR","Unreal Engine 5","Blueprint","Godot","Git","Profiling & Debugging"]},{category:"Gameplay Programming",items:["C#","C++","Gameplay Systems","Progression Systems","UI Systems","Physics-Based Mechanics","AI Behavior","Procedural Systems"]},{category:"Game Design & UX",items:["Player-Centric Design","Game Feel","Playtesting","Gamification","Retention Loops","Economy Balancing","Accessibility"]},{category:"Live Services & Backend",items:["Node.js","Python","AWS Lambda","DynamoDB","S3","MySQL","PostgreSQL","Player Analytics","CI/CD"]},{category:"Platforms",items:["Steam","iOS","Android","Windows","WebGL","VR","Browser-Based Games"]}],m=[{company:"LocNCapture",role:"Technical Game Design Intern",period:"Aug 2026 - Sep 2026",description:["Technical and systems design on Kanamura, a Unity mobile game for learning hiragana","Ported the FSRS-6 spaced-repetition scheduler to C# and validated it against the reference with 12,580 real and 4,991 simulated reviews","Built the Training review mode and a new progress model with atomic saves, checkpoints and analytics events","Designed the roguelike adventure, combat and modifiers; built the gallery, a vocabulary catalog and two minigame prototypes"],technologies:["Unity 6","C#","Firebase","Python"]},{company:"Rvere",role:"Senior Backend Engineer",period:"Apr 2025 - Present",location:"Toronto, Canada",description:["Built performance-sensitive backend systems and automation pipelines for AI-powered web applications","Designed optimization workflows using FAISS semantic search and Gemini-based LLM tooling","Created testing infrastructure for automated code and asset transformation pipelines","Developed Python and React services deployed through CI/CD pipelines on Google Cloud Platform"],technologies:["Python","Node.js","MySQL","AWS (EC2, DynamoDB, Lambda, S3)","LLM integration libraries (Aider, claude-code, gemini-cli)","GCP (Gemini, Vertex AI)","BigQuery","React"]},{company:"University of Oxford, Medical Sciences Division",role:"Full-Stack Developer",period:"Jul 2024 - Apr 2025",location:"Oxford, United Kingdom",description:["Developed and maintained the Multi-Dimensional Viewer (MDV), a platform for analyzing, annotating, and sharing multi-dimensional biological data","Designed and implemented full-stack architecture using React, TypeScript, Node.js, Python, Flask, Apache Kafka, and PostgreSQL","Collaborated with researchers across the Medical Sciences Division to implement computational methods for biological data analysis","Improved application performance and user experience through optimized data ingestion and visualization pipelines"],technologies:["React","TypeScript","Node.js","Python","Flask","Apache Kafka","PostgreSQL","Polars","Dask","Celery"]},{company:"23People - Equifax",role:"Software Engineer",period:"Dec 2023 - Jul 2024",location:"Latam",description:["Built and optimized Big Data ETL pipelines using Google Cloud Platform services including BigQuery and Dataflow","Implemented scalable data processing systems using Apache Beam, Python, and Flask","Collaborated with distributed teams handling large-scale financial and credit datasets"],technologies:["Python","Flask","Apache Spark","Apache Beam","GCP (BigQuery, Dataflow)"]},{company:"UCL Institute of Cognitive Neuroscience",role:"Full-Stack & Game Developer",period:"Jan 2020 - Aug 2023",location:"London, United Kingdom",description:["Rebuilt Eye-Search, UCL's free web therapy for hemianopia, from Adobe Flash to Unity WebGL, and redesigned it around daily goals, an NPC companion and three themed versions of the training game","Evaluated the relaunch with patients: over three months, reaction time on the blind side improved 44% across assessments, against 24% reported for the original version (small-sample study)","Ported the four clinical assessments to UCL's specification, with unit and runtime tests and an acceptance test by Prof. Alex Leff","Built the client systems (goal scheduler, rewards, companion dialogue and animation, event-driven feedback, WebGL request queue) and the Node.js, MySQL and Google Sign-In backend","Ran interviews, a think-aloud usability test and a mixed-methods evaluation with log statistics and thematic analysis; the work became my MSc thesis","On Alex Leff's team, also worked on ReadRight and iTalk, migrating legacy Flash applications to Unity WebGL with cloud-backed services"],technologies:["Unity WebGL","C#","Node.js","MySQL","Python","AWS (EC2, DynamoDB, Lambda, S3)","SAS","R"],link:"https://eye-search.co.uk/"},{company:"Gamaga - Kongregate",role:"Software Engineer - Gameplay",period:"Apr 2023 - Aug 2023",location:"Latam-USA",description:["Developed gameplay systems for the MMO RPG Bit Heroes Quest using Unity and C#","Integrated backend systems for live content, player progression, and service communication using Java, PHP, and AWS","Collaborated closely with designers, artists, and QA to deliver stable, production-ready features","Participated in code reviews and CI/CD workflow improvements","Created builds for Steam, iOS, Android, Windows, and WebGL platforms","Responsible for deployment processes and server maintenance"],technologies:["Unity 3D","C#","Java","PHP","AWS (Lambda, DynamoDB, S3)"]},{company:"Incremental SPA",role:"Full-Stack Developer",period:"Jan 2019 - Jan 2019",location:"Chile",description:["Platform for big data analysis and synchronization of education data for school management","Full-Stack development and implementation of Big Data ETL pipelines"],technologies:["Ruby on Rails","Python","Node.js","MongoDB","Vue","GCP (App Engine, Compute Engine, Cloud Storage, BigQuery)"]},{company:"Project ALeRCE (NLHPC)",role:"Backend Developer",period:"Jun 2018 - Dec 2018",location:"Chile",description:["Developed backend systems for ALeRCE, a real-time astronomical alert broker processing data from the Zwicky Transient Facility (ZTF)","Worked on high-throughput data pipelines using distributed systems and streaming architectures"],technologies:["Python","Node.js","MongoDB","Apache Kafka","Apache Spark"],link:"https://alerce.science"},{company:"GERO Institute",role:"Game Developer",period:"Jul 2017 - Dec 2017",location:"Chile",description:["Developed serious video games focused on Alzheimer's disease prevention","Worked on Sinapp, an educational game promoting healthy cognitive habits through gameplay systems"],technologies:["Unity 3D"]},{company:"Newtenberg",role:"Software Engineer Intern",period:"Jan 2016 - Mar 2016",location:"Chile",description:["Developed data visualization software for public infrastructure and state digitalization projects in Chile","Worked on systems for managing large collections of data and improving communication with citizens"],technologies:["Three.js","JavaScript","Python"]}],h=[{title:"Bit Heroes Quest",slug:"bit-heroes-quest",subtitle:"MMO RPG Gameplay and Live Systems",description:"Production Unity/C# work on a shipped MMO RPG with live content, cross-platform builds, backend integration, and collaboration across design, art, QA, and engineering.",fullDescription:"Bit Heroes Quest is a live MMO RPG available across mobile, desktop, and browser platforms. My work focused on gameplay implementation, backend integration, build delivery, and production support in a multidisciplinary game team.",details:["Implemented gameplay and live content features in Unity and C#","Integrated backend services for player progression, content delivery, and service communication","Created and validated builds for Steam, iOS, Android, Windows, and WebGL","Worked with designers, artists, QA, and engineers to deliver production-ready features","Participated in code reviews, deployment workflows, and server maintenance"],role:["Gameplay Engineer","Unity Developer"],technologies:["Unity","C#","Java","PHP","AWS","Steam","iOS","Android","WebGL"],liveUrl:"https://store.steampowered.com/app/666860/Bit_Heroes_Quest/",featured:!0,images:["/portafolio-aql/projects/bit-heroes-quest/gallery-1.jpg"],highlights:["Shipped/live MMO RPG production experience","Cross-platform build delivery for five target platforms","Gameplay and backend integration in a live game environment"],duration:"Apr 2023 - Aug 2023"},{title:"Eye-Search",slug:"eye-search",subtitle:"Gamified Web Therapy for Hemianopia · UCL",description:"UCL's free web therapy for hemianopia, rebuilt from Flash in Unity WebGL and redesigned around daily goals, a companion character and three themed training games, then evaluated with patients.",fullDescription:"Eye-Search trains patients with hemianopia to scan into their blind side. As my MSc thesis in a UCL and University of Chile collaboration, I rebuilt it from Flash in Unity WebGL, redesigned it around daily goals and an NPC companion, built the backend, and evaluated the relaunch with patients over three months.",details:["Ported four clinical assessments and the training game from Flash to Unity WebGL, accepted by UCL's clinical lead","Designed daily and weekly goals, an NPC companion, cosmetic rewards and three themed games with a 16-stage ramp","Built a WebGL request queue, server-side saves, session logging and a Node.js and MySQL backend","Ran a think-aloud usability test and a three-month mixed-methods evaluation with patients","Blind-side reaction time improved 44% across assessments, against 24% for the original version"],role:["Game & UX Designer","Gameplay & Backend Developer","UX Researcher"],technologies:["Unity WebGL","C#","Node.js","MySQL","Google Sign-In"],liveUrl:"https://eye-search.co.uk/",featured:!0,images:["/portafolio-aql/projects/eye-search/goals-board.jpg","/portafolio-aql/projects/eye-search/vs-ufo.jpg","/portafolio-aql/projects/eye-search/vs-billiard.jpg"],highlights:["Rebuilt from Flash to Unity WebGL and relaunched","Blind-side reaction time 44% faster across assessments","MSc thesis with design guidelines for gamified therapy"],duration:"2020 - 2023"},{title:"Claws & Cue Balls",slug:"claws-cue-balls",subtitle:"Unreal Billiards Roguelike Deckbuilder",description:"Billiards roguelike deckbuilder in a noir cat casino. I designed the levels and built the C++ architecture, card system and trick-based scoring. Shown at the Guerrilla Game Festival.",fullDescription:"A roguelike where billiards skill and deckbuilding meet: each table asks for a chip target within a shot budget, cards bend the physics, and each run ends at a boss table. Built by a team of three in Unreal Engine 5.8 as a master's thesis project.",details:["Level design: master table plan, nine-slot hazard grid, blockout rules and intensity curves for five runs","Technical architecture and C++ systems programming","Card and effects system and trick-based scoring (chips × multiplier)","Data integration and authoring tools"],role:["Game Designer","Level Designer","Programmer","Systems Designer"],technologies:["Unreal Engine 5","C++","Blueprint","Physics Systems"],liveUrl:"https://valelizu.itch.io/claws-and-cue-balls",videoUrl:"/portafolio-aql/projects/claws-cue-balls/clips/shot-sequence.mp4",featured:!0,images:["/portafolio-aql/projects/claws-cue-balls/cover.jpg","/portafolio-aql/projects/claws-cue-balls/table-hud.jpg"],highlights:["5 runs and 56 tables designed and charted","Card system and trick-based scoring in C++","Shown at the Guerrilla Game Festival"],duration:"2025 - 2026"},{title:"Kanamura",slug:"kanamura",subtitle:"Mobile Hiragana Learning Game · Internship",description:"Unity mobile game for learning hiragana. As a technical design intern I built spaced repetition, the review mode, the progress model, a vocabulary system and two minigame prototypes.",fullDescription:"Two months at LocNCapture connecting learning a kana, remembering it and using it in play: an FSRS-6 port validated against the reference, a checkpointed progress model, a content audit and data-driven event prototypes.",details:["FSRS-6 spaced-repetition scheduler ported to C# and validated against the reference","Training review mode and a checkpointed progress model","Vocabulary audit, catalog and selector; gallery of cards and buildings","Adventure design and prototypes of Biwa Hōshi and the Calligrapher"],role:["Technical Designer","Systems Designer","Programmer"],technologies:["Unity 6","C#","Firebase","Python"],featured:!0,images:["/portafolio-aql/projects/kanamura/card-art.png"],highlights:["12,580 reviews replayed with zero divergence","Progress model with atomic saves and checkpoints","651-word catalog filtered by what the player can draw"],duration:"Aug - Sep 2026"},{title:"COANIQUEM Rehabilitation Games",slug:"coaniquem",subtitle:"Unity VR and Motion-Based Serious Games",description:"Two Unity rehabilitation applications for pediatric burn recovery: a VR social reintegration tool and a motion-based joint mobility game with measurable therapy feedback.",fullDescription:"This work explored serious games for pediatric rehabilitation with COANIQUEM and University of Chile researchers. One application used VR scenarios for social reintegration sessions. The other converted physical therapy exercises into motion-based gameplay while collecting range-of-motion indicators for therapists.",details:["Designed VR scenarios for therapist-guided social reintegration sessions","Built motion-based gameplay around rehabilitation exercises and range-of-motion tracking","Provided measurable progress indicators for clinical review","Iterated with rehabilitation specialists to validate interaction design decisions","Connected gameplay mechanics with therapeutic goals instead of using rewards as decoration"],role:["Game Designer","Gameplay Developer","UX Researcher"],technologies:["Unity 3D","Unity VR","C#","R","Python"],featured:!0,images:["/portafolio-aql/projects/coaniquem/gallery-1.png","/portafolio-aql/projects/coaniquem/gallery-2.png"],highlights:["VR-based social reintegration therapy","Motion-based gameplay with range-of-motion metrics","Designed with rehabilitation specialists"],duration:"2019 - Present"},{title:"ReadRight",slug:"readright",subtitle:"Therapeutic Reading Application",description:"Therapeutic reading application with structured exercises, progress tracking, clinician dashboards, and backend integration for real-time patient performance data.",fullDescription:"ReadRight is a practice-based therapy application for Hemianopic Alexia. My work focused on backend architecture, system integration, and progress tracking so clinicians could review patient performance and adjust therapy workflows.",details:["Built backend architecture for real-time performance data collection","Supported clinician-facing progress visualization and therapy monitoring","Integrated web and Unity/WebGL components into a clinical workflow","Helped maintain a reliable therapeutic application used by real patients"],role:["Backend Developer","Full-Stack Contributor"],technologies:["Unity","React","Node.js","WebGL"],liveUrl:"https://readright.ucl.ac.uk/",featured:!0,images:["/portafolio-aql/projects/readright/gallery-1.png"],highlights:["Live therapeutic application","Real-time progress tracking for clinicians","Evidence-based reading rehabilitation workflow"],duration:"2020 - 2023"},{title:"Sinapp / Sinapp2D",slug:"sinapp",subtitle:"Mobile Serious Game for Alzheimer's Prevention",description:"Unity mobile serious game that teaches cognitive-health habits through activity balancing, neuronal-network growth, and mechanics-first educational design.",fullDescription:"Sinapp is an educational serious game developed at the GERO Institute. The player maintains and expands a neuronal network by balancing activities such as physical exercise, reading, sports, and diet, reinforcing health concepts through gameplay systems.",details:["Implemented Unity gameplay loops for a mobile educational serious game","Used activity balancing mechanics to teach cognitive-health habits","Translated research and educational goals into interactive systems","Contributed to a public university-affiliated serious game project"],liveUrl:"https://uchile.cl/noticias/140508/sinapp-el-juego-virtual-de-gero-que-ensena-a-envejecer-de-forma-salud",role:["Gameplay Programmer"],technologies:["Unity 3D","C#"],featured:!0,images:["/portafolio-aql/projects/sinapp/gallery-1.png","/portafolio-aql/projects/sinapp/gallery-2.png"],highlights:["Mechanics-first educational design","Unity mobile serious game development","Public University of Chile project"],duration:"2017"},{title:"Goblin TD",slug:"rock-goblin",subtitle:"Unity Resource-Driven Tower Defense",description:"Tower defense where goblins mine, farm and build between waves, and the minerals they dig decide what the towers can stop. Three playable levels.",fullDescription:"Goblin TD (working title Rock & Goblin) is a tower defense built by a 4-person team at Universidad Europea de Madrid. Minerals interact differently with enemy types, so the economy and the defense are the same decision.",details:["Game design of the mineral effectiveness system and resource tiers","Level design of three levels: waves, enemy roster and available techs","Tech tree and difficulty progression","Resource extraction, production and tower crafting in C#"],role:["Game Designer","Level Designer","Gameplay Programmer"],technologies:["Unity 6","C#","URP","WebGL"],liveUrl:"https://valelizu.itch.io/goblin-td",videoUrl:"/portafolio-aql/projects/rock-goblin/gameplay.mp4",featured:!0,images:["/portafolio-aql/projects/rock-goblin/build-phase.jpg","/portafolio-aql/projects/rock-goblin/wave.jpg"],highlights:["Playable Windows and WebGL prototype","Mineral-based combat effectiveness system","Three-level difficulty progression"],duration:"2025 - 2026"},{title:"Multi-Dimensional Viewer (MDV)",slug:"mdv",subtitle:"Interactive Scientific Visualization Tool",description:"Interactive visualization platform for multi-dimensional biological data, with 3D views, linked charts and large-data workflows.",fullDescription:"MDV is a comprehensive tool developed at the University of Oxford for analyzing, annotating and sharing multi-dimensional biological data. Work focused on interactive UI, 3D visualization and data pipeline performance.",details:["Built complex interactive UI systems with React and TypeScript","Supported 3D visualizations, linked views, and multi-screen workflows","Worked with researchers to design workflows around real user needs","Optimized data ingestion and visualization pipelines"],role:["Full-Stack Developer"],technologies:["React","TypeScript","Node.js","Python","Flask","Apache Kafka","PostgreSQL"],liveUrl:"https://mdv.molbiol.ox.ac.uk",statsUrl:"https://myteam.exceeds.ai/profile/aleql",featured:!1,images:["/portafolio-aql/projects/mdv/gallery-1.png","/portafolio-aql/projects/mdv/gallery-2.png"],highlights:["Interactive 3D visualization","Performance-sensitive UI workflows","Large-data pipeline optimization"],duration:"2024 - 2025"},{title:"ALeRCE",slug:"alerce",subtitle:"High-Throughput Real-Time Data Platform",description:"Real-time astronomical alert broker processing the Zwicky Transient Facility stream with distributed, high-throughput pipelines.",fullDescription:"ALeRCE processes astronomical events from the Zwicky Transient Facility and distributes classifications to the scientific community.",role:["Backend Developer"],technologies:["Python","Node.js","MongoDB","Apache Kafka","Apache Spark"],liveUrl:"https://alerce.science",featured:!1,images:["/portafolio-aql/projects/alerce/gallery-1.png","/portafolio-aql/projects/alerce/gallery-2.png"],highlights:["Real-time high-throughput processing","Distributed architecture","Streaming architecture"],duration:"2018"},{title:"Education Data Platform",slug:"education-platform",subtitle:"Large-Scale Education Data Synchronization and Analytics",description:"Platform designed for analysis and synchronization of large-scale education data used in school management systems.",fullDescription:"This education data platform handled real-time data synchronization, analytics, and reporting across multiple institutions.",details:["Scalable microservices architecture","Supports thousands of concurrent users","Continuous data updates across multiple institutions"],role:["Backend and Full-Stack Developer"],technologies:["Vue","Ruby on Rails","Python","Node.js","MongoDB","GCP"],featured:!1,hidden:!0,images:["/portafolio-aql/projects/education-platform/gallery-1.png"],highlights:["Microservices architecture","Real-time data synchronization","Multi-institution support"],duration:"2019"}],y=[{degree:"Master in Game Design and Development",institution:"European University of Madrid, Creative Campus",period:"2025 - Expected graduation 2026 Q4",description:"Technology-driven master's program specializing in game engine development and gameplay systems architecture. Extensive hands-on development combining theoretical design principles with practical implementation.",focus:["Game Engines: Unreal Engine 5 (C++/Blueprint) & Unity (C#)","Systems Design: Gameplay loops, progression mechanics, combat systems, AI behavior","Level Design: Spatial design theory, player flow, environmental storytelling","Motivation, engagement, and adherence in interactive applications","UX for Games: Player-centric design, UI systems, playtesting methodologies","Multiplayer Architecture: Network programming, client-server patterns, live service design","F2P & Monetization: Ethical monetization, retention strategies, economy balancing"]},{degree:"Master of Science in Computer Science",institution:"University of Chile",period:"2022",honors:"Graduated with highest honors",description:"Program focused on Human-Computer Interaction (HCI), user experience (UX), and gamification, with emphasis on the design and evaluation of interactive systems in applied contexts. Thesis, with UCL: Gamification mechanisms to improve patient adherence in web-based hemianopia therapy.",focus:["Human-Computer Interaction theory, usability, and user-centered design","UX evaluation methods, including user studies, quantitative metrics, and qualitative analysis","Gamification theory and game design elements applied to non-game systems","Motivation, engagement, and adherence in interactive applications","Design of interactive systems informed by cognitive science and behavioral psychology","Research methods for interactive computing, including experimental design and mixed-method evaluation","Ethical and effectiveness considerations in technology-assisted interventions"]},{degree:"Bachelor of Engineering in Civil Computer Science",institution:"University of Chile",period:"2018",honors:"Graduated with highest honors"}],f=[{title:"Honorary Researcher",institution:"UCL Institute of Cognitive Neuroscience, University College London",period:"Jul 2020 - Present"},{title:"Human-Computer Interaction Researcher",institution:"Department of Computer Science, University of Chile",period:"Mar 2020 - Present"},{title:"Game UX Researcher and Game Developer",institution:"University of Chile Department of Computer Science",period:"Oct 2023 - Present"}],b={title:"Head Teacher, Algorithms and Data Structures",institution:"University of Chile",period:"2024",responsibilities:["Designed and delivered undergraduate-level coursework on algorithms, data structures, and problem solving","Mentored students on algorithmic thinking, complexity analysis, and code quality"]};function v(){e.useEffect(()=>(document.body.classList.add("mz-body"),window.scrollTo({top:0}),()=>document.body.classList.remove("mz-body")),[])}export{s as F,i as a,o as b,u as c,r as d,d as e,m as f,g,y as h,f as i,l as j,h as p,c as r,p as s,b as t,v as u};
