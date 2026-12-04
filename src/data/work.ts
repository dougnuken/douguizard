import { getCv, type ExperienceId } from "@/data/cv";
import { workEs } from "@/data/es/work";
import { formatLocation, formatPeriod } from "@/lib/career";
import type { Locale } from "@/i18n/config";

export interface Kpi {
  /** Headline figure — "40%", "18", "2K+", "Hours". */
  value: string;
  /** What it measures. */
  label: string;
  /** Optional small context chip — "vs. before", "not sprints", "beat goal". */
  delta?: string;
}

/**
 * A still for a long-form case, published as three files: `<src>.webp` at
 * full size, `<src>-<width/2>.webp` for phones, and `<src>.jpg` as the
 * fallback for anything without WebP. `src` has no extension.
 */
export interface StoryFigure {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

/** One encoding of a silent clip — WebM/VP9 offered first, MP4/H.264 as the fallback. */
export interface FilmSource {
  webm: string;
  mp4: string;
  poster: string;
  width: number;
  height: number;
}

/**
 * A clip that brings its own device (it was composed, not screen-captured), so
 * it is shown bare rather than inside the site's phone frame. `mobile` is an
 * art-directed cut for narrow screens — 4:5 instead of 16:9.
 */
export interface StoryFilm {
  source: FilmSource;
  mobile?: FilmSource;
  label: string;
  caption?: string;
}

export interface StorySection {
  title: string;
  /** Paragraphs. `**bold**` supported. */
  body?: string[];
  /** A ruled list under the paragraphs. `**bold**` supported. */
  points?: string[];
  figures?: StoryFigure[];
  film?: StoryFilm;
}

/** One chapter of a long-form case — research, design, development, results. */
export interface StoryChapter {
  id: string;
  title: string;
  intro: string;
  sections: StorySection[];
}

/**
 * Titulares del cuerpo del caso (F7 P1-3): con dato, cada bloque lleva su
 * rótulo como ceja y este titular como `h2`; sin dato, el rótulo solo. El
 * índice lateral sigue con los rótulos cortos.
 */
export interface CaseHeads {
  context?: string;
  contributions?: string;
  decisions?: string;
  product?: string;
  process?: string;
}

export interface CaseStudy {
  slug: string;
  num: string;
  project: string;
  category: string;
  /**
   * Links the case to its employer in `cv.ts`. Client, role and period are
   * derived from it — see `getCaseMeta`. Omitted only for `kind: "personal"`.
   */
  experienceId?: ExperienceId;
  /** Only when the role INSIDE the case differs from the CV role. */
  roleOverride?: string;
  /** Only for a case with no experience behind it. */
  yearOverride?: string;
  /** Renders the case testimonial slot. */
  testimonialId?: string;
  /**
   * The work is client-confidential: no gallery, no screenshots. The index row
   * and the case page show "Case study available on request" instead.
   */
  nda?: boolean;
  /** Describes the case, not the employment. */
  team: string;
  /** Optional; derived from the experience when absent. */
  duration?: string;
  /** One-line hero tagline. */
  tagline: string;
  /** One punchy, results-first sentence — the market hook. */
  impact: string;
  /** Problem + approach, in brief. Keep it to 1–2 sentences. */
  context: string;
  /** 3–4 short bullets of what I actually did. **bold** supported. */
  contributions: string[];
  /** 3–5 metric cards. Draft figures — confirm real numbers per project. */
  /** Verified figures only. Omit entirely when a case has none — the band
   *  then prints the impact sentence alone. */
  kpis?: Kpi[];
  technologies?: string[];
  externalLink?: { label: string; href: string };
  /**
   * Client engagement, self-initiated product, or a side project taken on
   * outside a job — drives framing and which group the index lists it under.
   */
  kind?: "client" | "personal" | "side";
  /** What the meta strip calls the client when there is no experience behind it. */
  clientOverride?: string;
  /**
   * The case's short name, for tight places like the sheet's breadcrumb
   * ("Trabajo / Naowee"). A brand, so it is not translated. Omitted when the
   * part of `project` before " — " is already short — see `getShortName`.
   */
  shortName?: string;
  /**
   * Dónde corre el producto, para la ficha del caso (F7, 07 §1.5). Solo donde
   * se desprende del propio caso; sin dato, la ficha omite la celda. Son
   * nombres de plataforma y no se traducen.
   */
  platforms?: string[];
  /** Titulares de los bloques del cuerpo; ver `CaseHeads`. */
  heads?: CaseHeads;
  /** Numbered narrative of how the work happened, phase by phase. */
  process?: { phase: string; title: string; body: string }[];
  /** The calls worth defending — each one a choice and its reasoning. */
  decisions?: { title: string; body: string }[];
  /** Lead-in paragraph that frames the capability list below it. */
  featuresIntro?: string;
  /** Standout capabilities — `kind` separates AI-powered ones from product depth. */
  features?: { title: string; body: string; kind?: "ai" | "product" }[];
  /** Silent screen recording from /public/work/<slug>/ — `label` is the accessible name, dimensions reserve the box. */
  video?: {
    webm?: string;
    mp4: string;
    poster?: string;
    caption?: string;
    label: string;
    width: number;
    height: number;
  };
  /**
   * Screenshots from /public/work/<slug>/ — alt is required, caption optional.
   * `width`/`height` are the intrinsic pixels of that file; only "plain"
   * galleries need them, because their items each have their own aspect ratio
   * instead of sharing the frame's.
   */
  gallery?: { src: string; alt: string; caption?: string; width?: number; height?: number }[];
  /**
   * Which device frame `gallery` renders in. Mobile products ("phone") get the
   * handset mockup; desktop web platforms ("browser") need a browser chrome
   * instead. "plain" is for captures that already contain their own device or
   * are diagrams — a presentation artboard inside a browser window renders a
   * browser holding a tablet holding the product. Omitted means "phone" — the
   * original behaviour, so olbo is unchanged.
   */
  galleryKind?: "phone" | "browser" | "plain";
  /**
   * Which frame `video` renders in. Omitted, it follows `galleryKind` — a clip
   * of the same product almost always belongs in the same frame as its stills,
   * so naowee's browser gallery gives its walkthrough a browser window for free
   * and olbo, which declares neither field, keeps the handset it always had.
   * Set it only when a case genuinely mixes the two (a mobile clip of a desktop
   * platform, or the reverse).
   */
  videoKind?: "phone" | "browser";
  /** Extra destinations beyond externalLink — live app, source, writeups. */
  links?: { label: string; href: string }[];
  /** Who did what — authorship and collaborators, in one paragraph. */
  credits?: string;
  /**
   * A long-form case: a 16:9 cover under the hero, a composed walkthrough, and
   * the story told chapter by chapter. A case with `story` replaces the
   * gallery, process and decisions bands with its chapters.
   */
  cover?: StoryFigure;
  film?: StoryFilm;
  story?: StoryChapter[];
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "olbo",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "An app that worked, and had grown loud",
      contributions: "I redesigned the brand and the UI, and directed the build",
    },
    platforms: ["PWA"],
    num: "/01",
    project: "olbo",
    category: "Personal Product × Design Engineering",
    roleOverride: "Design Engineer — end to end",
    yearOverride: "2026",
    duration: "Weeks — still shipping",
    team: "Doug, directing specialised AI agents",
    kind: "personal",
    tagline:
      "A personal finance app that reads your spending pace, not your balance. Version 2.0 trades a heavy dark interface for light, calm glass.",
    impact:
      "The 1.0 worked and had become heavy. 2.0 is a new brand and interface, light, with ink and one lilac accent, rebuilt without touching the math: 647 tests green.",
    context:
      "Budgeting apps answer \"how much is left\", the anxious question. olbo is a local-first PWA in Colombian pesos whose traffic light reads spending pace against the calendar. It worked, but the dark, multicolour interface had grown loud. So I redesigned the brand and the UI, and kept the product.",
    contributions: [
      "**Brand 2.0**: light instead of dark, ink plus a single lilac accent, Urbanist and Manrope, and the Split Ring mark evolved into Ring and Centre.",
      "**Interface 2.0**: glass on an aurora with grain, a near-gapless bento, live lines and the FAB as an AI sphere, across all 24 views.",
      "**Directed the build**: specialised agents for branding, UI, execution and QA, in chained sessions handing off through two files.",
    ],
    kpis: [
      { value: "647", label: "Tests passing", delta: "budget math untouched" },
      { value: "0", label: "Dependencies", delta: "no bundler, no framework" },
      { value: "5", label: "Chained sessions", delta: "each phase closed by QA" },
      { value: "1", label: "Accent colour", delta: "lilac, used sparingly" },
    ],
    cover: {
      src: "/work/olbo/00-portada-16x9",
      alt: "olbo 2.0 on an iPhone held in a dark hand against a neutral grey background: the Today screen, with the lilac glass card Tu dinero, the month ruler and the lilac and black Available and Spent tiles.",
      width: 2400,
      height: 1350,
    },
    film: {
      source: {
        webm: "/work/olbo/flow-screen-16x9.webm",
        mp4: "/work/olbo/flow-screen-16x9.mp4",
        poster: "/work/olbo/flow-screen-16x9.jpg",
        width: 1920,
        height: 1080,
      },
      mobile: {
        webm: "/work/olbo/flow-screen-4x5.webm",
        mp4: "/work/olbo/flow-screen-4x5.mp4",
        poster: "/work/olbo/flow-screen-4x5.jpg",
        width: 1080,
        height: 1350,
      },
      label:
        "olbo 2.0 walkthrough: Today with its glass card and tiles, the Analysis tab with the traffic-light gauge, the FAB opening into Expense and Income, an expense of 48,500 pesos typed on the keypad with a category and saved, Movements, and the advisor.",
      caption:
        "About 34 seconds in the real app, served locally with neutral demo data, at iPhone size. The grey circle marks each touch.",
    },
    story: [
      {
        id: "problem",
        title: "The problem",
        intro: "olbo 1.0 did its job. Daily use showed that the interface was getting in its way.",
        sections: [
          {
            title: "A 1.0 that worked",
            body: [
              "Every app I tried counted cents in someone else's currency and answered \"how much is left\". olbo answers whether the month is on pace: spending against the share of the month elapsed, green up to 1, amber to 1.25, red above. Ninety percent spent on the 28th is fine; 80% on the 10th is not.",
              "It ships as an installable, offline PWA: vanilla ES modules, no build step, data in IndexedDB on the phone. Nothing leaves the device except the calls to the AI, and a strict CSP proves it.",
            ],
          },
          {
            title: "It got heavy",
            body: [
              "The 1.0 was dark purple with a multicolour mesh and plenty of glow. Each piece had a reason; together they shouted. The one colour that matters, the traffic light, was competing with the signature gradient on the button, the FAB and the advisor's orb.",
              "The brief I set for 2.0 was brand and interface, not features or flows: keep everything that works, and make it calm.",
            ],
            figures: [
              {
                src: "/work/olbo/13-antes-despues",
                alt: "Two iPhones side by side on grey with the same Today screen and the same demo data: on the left olbo 1.0, dark purple with a multicolour button; on the right olbo 2.0, light, with a lilac glass card and black and lilac tiles.",
                caption: "The same data, before and after: 1.0 on the left, 2.0 on the right.",
                width: 2400,
                height: 1600,
              },
            ],
          },
          {
            title: "References",
            points: [
              "**A near-gapless bento**: contiguous tiles 4–8 px apart, large radii, child radius = parent − gap.",
              "**Radical colour minimalism**: a pale neutral base, near-pure black for contrast and one saturated accent used sparingly.",
              "**Thin, elegant type**: huge display figures at weight 300 with negative tracking.",
              "**Real glass**: translucent white over soft gradients, so the blur has something to read.",
            ],
          },
        ],
      },
      {
        id: "brand",
        title: "Brand 2.0",
        intro: "Pearl paper, black ink and a single lilac point: money in order looks calm.",
        sections: [
          {
            title: "Light, not dark",
            body: [
              "The references are light, and calm reads better on paper than on neon. olbo 2.0 has one theme: a pearl base (#F0EFF2), ink for text and for contrast (#1D1D1F), and black as a second protagonist on the tiles, the main button and the active dock item. Text never sits straight on the gradient; it always has glass, paper or black under it.",
            ],
          },
          {
            title: "Lilac, used sparingly",
            body: [
              "Green, amber and red already mean state. A lime accent reads as \"on track\" and an orange one as \"careful\", so the only families that cannot collide with the traffic light are blue and violet. Blue is every bank's colour; violet was already olbo's.",
              "In Colombia, Nu owns deep purple and Nequi magenta on aubergine. A light lilac (#B49CFF) with ink on top belongs to nobody. It appears once per screen, never as text on light (2.01:1 fails) and always with ink over it (7.33:1).",
            ],
            figures: [
              {
                src: "/work/olbo/04-widget-tu-dinero",
                alt: "The Tu dinero card from olbo on a lilac and mint aurora with grain: 9,680,700 pesos in thin type, today's movements and the month ruler with a black today chip.",
                caption: "Tu dinero: the hero card, the only aurora in the app.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Urbanist and Manrope",
            body: [
              "Two variable OFL families, self-hosted. Urbanist at weight 300 sets the display figures and the wordmark: geometric, with perfectly round o's. Manrope sets the interface and every figure that aligns or changes, always with tabular numerals. Emphasis comes from weight, never from colour, and there are no italics.",
            ],
          },
          {
            title: "Ring and Centre",
            body: [
              "The Split Ring keeps its geometry, two 140° arcs that slide past each other, and loses its violet slabs and halo. The stroke gets thinner to match the type, and a lilac point sits in the middle: the arcs are money coming in and going out, and the point is you, still in the centre. It is the only colour in the brand.",
            ],
            figures: [
              {
                src: "/work/olbo/12-app-icon",
                alt: "The olbo app icon on grey: a black rounded square with two white arcs and a lilac point in the centre, and the olbo wordmark below.",
                caption: "The icon: a black tile, white arcs and the lilac point.",
                width: 1800,
                height: 2400,
              },
            ],
          },
        ],
      },
      {
        id: "interface",
        title: "Interface 2.0",
        intro: "The same 24 views and the same flows, redrawn in the new language from tokens up.",
        sections: [
          {
            title: "Glass on an aurora, with grain",
            body: [
              "The app background is a soft gradient from pearl through lavender to mint, and the tiles are white glass over it. The Tu dinero card is the only place the aurora intensifies, with fine grain so the gradient reads as material rather than a screen effect.",
            ],
            figures: [
              {
                src: "/work/olbo/01-hoy",
                alt: "A dark hand holding an iPhone with olbo's Today screen: Hola, Ana. Así va tu octubre, the Tu dinero card, Mi cartera, the Resumen and Análisis tabs and the Disponible and Gastado tiles over the graphite dock.",
                caption: "Today: one aurora, one lilac tile, one black tile.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Bento and contrast by blocks",
            body: [
              "What is left to spend sits on the screen's one lilac tile, with ink on it; what was spent sits on a black tile with a fine bar for each of the last ten days. They are contiguous, as in the references, and the contrast between them does the work colour used to do.",
            ],
            figures: [
              {
                src: "/work/olbo/07-widget-losas",
                alt: "olbo's two tiles floating on a soft aurora: a lilac Disponible tile with 6,855,700 pesos and 1,142,617 per day, and a black Gastado tile with 1,924,300 and thin bars for the last days.",
                caption: "Disponible in lilac, Gastado in black.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Live lines",
            body: [
              "Charts are fine strokes of 1–2 px: a ruler of ticks for the month with a black chip on today, bars per day in Movements on a square-root scale so the rent does not flatten everything else. They draw themselves in when they appear, using only transform and opacity, and stand still under Reduce Motion.",
            ],
            figures: [
              {
                src: "/work/olbo/05-movimientos",
                alt: "A hand holding an iPhone with olbo's Movements: search, month filters, an October 2026 tile with 3,919,300 pesos and a fine bar per day, and the day's expenses below.",
                caption: "Movements: one fine bar per day of the month.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "The FAB, an AI sphere",
            body: [
              "The signature gradient survives in exactly one place: the FAB, now a small sphere at the end of the graphite dock. It opens into Expense and Income on paper, and it is the one moving colour on a calm screen.",
            ],
            figures: [
              {
                src: "/work/olbo/06-macro-fab",
                alt: "A close-up of the bottom of an iPhone: the graphite dock with Hoy active, and the FAB sphere open into Gasto and Ingreso pills, with a shallow depth of field.",
                caption: "The sphere opens into Expense and Income.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Capture still comes first",
            body: [
              "Capture is where finance apps die: if logging takes effort, nobody does it. The redesign kept every way in and gave the keypad a thin Urbanist figure with a caret, sunken keys and the category as a lilac pill.",
            ],
            points: [
              "**Photograph the receipt**: Claude reads total, merchant and category into a card you confirm.",
              "**Say the expense out loud**: a forced tool call, flagged for review below 0.7 confidence.",
              "**Paste the bank's text message**: deliberately no model, an exact parser that cannot invent an amount.",
              "**Read the card statement**: a PDF becomes dates, the rate and every installment purchase.",
            ],
            figures: [
              {
                src: "/work/olbo/02-registrar",
                alt: "A dark hand holding an iPhone with olbo's New expense sheet: 128,500 pesos in thin type, the keypad, category pills with Supermercado selected in lilac and a black Guardar gasto button.",
                caption: "New expense: the figure, the keypad, one lilac pill.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/olbo/03-macro-registrar",
                alt: "A close-up of the bottom of an iPhone: the Supermercado category pill in lilac and the black Guardar gasto button, with the phone's speaker and USB-C port in focus below.",
                caption: "Save is black, the category lilac; nothing else has colour.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "The traffic light kept its meaning",
            body: [
              "Green, amber and red were re-toned for a light background and appear only on the gauge, the status chip and the pace figure. Income and expenses are told apart by sign and icon, not by colour, so a red is always a warning and never just a purchase.",
            ],
            figures: [
              {
                src: "/work/olbo/09-analisis",
                alt: "A hand holding an iPhone with olbo's Analysis tab: a dotted gauge with a green arc at 14% of salary and the line Vas al ritmo del mes.",
                caption: "Analysis: the gauge is the only place green appears.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/olbo/11-personas",
                alt: "A hand holding an iPhone with olbo's People screen: what each person costs this month against a healthy cap of the net income, each with a green Vas bien chip.",
                caption: "People: every cap read against the same pace.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Advisor and onboarding",
            body: [
              "The advisor's orb became the brand symbol, and its replies sit on ink and glass bubbles. The onboarding lost its orange 3D renders: each step is a thin Urbanist headline, a glass tile with a real piece of the app, and a black tile with the button. Progress dots are ink, the current one lilac.",
            ],
            figures: [
              {
                src: "/work/olbo/08-asesor",
                alt: "A dark hand holding an iPhone with olbo's advisor, Tu conciencia: the Ring and Centre symbol, the line Sin filtro. Te digo la verdad de tus números para que reacciones, three suggested questions and the input.",
                caption: "The advisor: the symbol is the orb.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/olbo/10-onboarding",
                alt: "A hand holding an iPhone with the first onboarding step: Que no se te escape ni un peso, a glass tile with a gauge at 62% of salary and a Vas bien chip, an example coffee expense and a black Continuar button.",
                caption: "Onboarding: a real piece of the app on every step.",
                width: 1800,
                height: 2400,
              },
            ],
          },
        ],
      },
      {
        id: "process",
        title: "How it was built",
        intro: "I designed the direction and approved it; specialised agents carried it out phase by phase.",
        sections: [
          {
            title: "Specialised agents",
            points: [
              "**Branding**: the brand foundations, the palette with every contrast pair calculated, the type and the mark.",
              "**UI lead**: the UI system and a board of every screen and component, approved before any code.",
              "**Executors**: one phase each, tokens first, then the shell, then the views.",
              "**QA**: tests, CSP, AA contrast, 44 pt targets and overflow at 390 px, closing every phase.",
              "**Orchestrator**: audited each session, kept the state and started the next one.",
            ],
          },
          {
            title: "Chained sessions",
            body: [
              "Five sessions, one or two phases each: tokens and shell, Today and capture, the remaining views, icons and cleanup with a final QA, and these mockups. No session reread the history: what mattered lived in a short brief and a living state file, each updated before handing off.",
              "The rules travelled with them: no hex outside the tokens, animation on transform and opacity only, a version bump with every CSS or JS change, and Doug's confirmation before anything reaches main.",
            ],
          },
          {
            title: "What did not change",
            points: [
              "**The traffic light's math**: the budget module was off limits, and its tests stayed green throughout.",
              "**Local-first**: data in IndexedDB on the phone; only the AI calls leave it.",
              "**A strict CSP**: zero inline styles or scripts, even inside SVG.",
              "**Zero dependencies**: vanilla ES modules across 63 files and no build step.",
            ],
          },
        ],
      },
      {
        id: "results",
        title: "Results and learnings",
        intro: "What shipped, and what this way of working taught.",
        sections: [
          {
            title: "Results",
            points: [
              "**A new brand**: palette, type, Ring and Centre, the app icon and the splash, all documented.",
              "**All 24 views redrawn** in light glass, with the old dark backgrounds, glows and 3D renders removed.",
              "**647 tests green**, the budget math untouched, AA contrast on states and on the lilac tile.",
              "**Portfolio-grade captures** at 3x from the real app with demo data, which every image in this case uses.",
            ],
          },
          {
            title: "Learnings",
            points: [
              "**A redesign can subtract.** Most of 2.0 is what left: the dark background, the glows, the multicolour, three typefaces.",
              "**One accent only works with rules.** \"Once per screen, never as text on light\" is something an agent can check.",
              "**Two files beat one long memory.** A brief and a living state let every session start clean without losing a decision.",
              "**Protect the math, change the skin.** Keeping the budget logic off limits is what let the interface change this much.",
            ],
          },
        ],
      },
    ],
    links: [
      { label: "Live app", href: "https://dougnuken.github.io/bolsillo/" },
      { label: "Source", href: "https://github.com/dougnuken/bolsillo" },
    ],
    credits:
      "Brand, interface and product direction by Doug Vargas; engineering of 1.0 end to end. Version 2.0 was carried out by specialised AI agents, directed and reviewed phase by phase. The mockup scenes were generated with Higgsfield; every screen in them is a real capture or recording of the app.",
    technologies: [
      "Vanilla JS (ES modules)",
      "PWA & Service Worker",
      "IndexedDB",
      "node --test",
      "Strict CSP",
      "Claude API",
      "AI agents",
    ],
    externalLink: { label: "Live app", href: "https://dougnuken.github.io/bolsillo/" },
  },
  {
    slug: "naowee-suid",
    // Titulares del cuerpo (P1-3): de `caso.html`, aprobados.
    heads: {
      context: "A sector that ran on files",
      contributions: "I set the direction and built the prototype",
      decisions: "Three rules the platform stands on",
      product: "Clearing an overdue filing, today",
      process: "From files to a signed prototype",
    },
    platforms: ["Web"],
    num: "/02",
    experienceId: "naowee",
    project: "Naowee — Sports Sector Platform",
    category: "GovTech × Sports × AI-native",
    team: "Product, design & engineering",
    kind: "client",
    tagline:
      "Digitizing how Colombia runs its sport: 130+ screens across 8 modules, designed and built with AI.",
    impact:
      "One platform now stands in for a stack of disconnected tools, prototyped in code with AI.",
    context:
      "Colombia's sports sector ran on paper, spreadsheets and siloed systems. As Head of Product I set the direction and built, in code, the prototypes that define the platform: one design system, AI in the loop.",
    contributions: [
      "**One design system** — 38+ shared components and one step-by-step form pattern keep every screen consistent.",
      "**The sector's real hierarchy** — committees → federations → leagues → clubs → athletes, modeled with cascading approval.",
      "**Prototypes, not specs** — built with Claude Code, Cursor and Gemini; analysts sign off on the running product.",
    ],
    kpis: [
      { value: "30", label: "Procedures digitized", delta: "Word and email before" },
      { value: "~1,200", label: "Sports organizations in scope" },
      { value: "130+", label: "Screens shipped", delta: "across 8 of 13 modules" },
      { value: "38+", label: "Shared components", delta: "one design system" },
    ],
    process: [
      {
        phase: "01",
        title: "The sector ran on files",
        body: "All 30 procedures moved through Word, email and a document manager, GESDOC. Before drawing a screen I mapped 45+ states and 15 roles: the states were the product.",
      },
      {
        phase: "02",
        title: "Athletes and events, modeled by building them",
        body: "An approved athlete inherits the club's league and federation. Events, results and rankings enter by .xlsx template across 83 sports: valid rows load, failures come back by row number.",
      },
      {
        phase: "03",
        title: "The prototype is what gets signed",
        body: "Each module starts as a clickable prototype with real roles and states, walked story by story in a guided tour. The design system is the contract; the demo is how we sign it.",
      },
    ],
    decisions: [
      {
        title: "One system, or eight dialects",
        body: "Eight modules, eight deadlines, eight temptations to fork. The rule: no custom component; extend the 38+ shared ones. Anything off on review is a bug, not a preference.",
      },
      {
        title: "The demo is the requirement, not the document",
        body: "Specs get read differently by everyone. A running prototype surfaces disagreement while it's cheap and hands engineering a resolved target. It works because I build it myself.",
      },
      {
        title: "Hierarchy is the product, not a lookup table",
        body: "A flat athlete table would have shipped months earlier. But approvals cascade from the Ministry down to the club, and medals by league only mean something if the links are real.",
      },
    ],
    galleryKind: "browser",
    // `videoKind` is left to follow `galleryKind`: the walkthrough is a capture
    // of the same desktop platform the stills below it show, so it belongs in
    // the same browser window.
    video: {
      webm: "/work/naowee/recorrido-ivc.webm",
      mp4: "/work/naowee/recorrido-ivc.mp4",
      poster: "/work/naowee/recorrido-ivc-poster.jpg",
      label:
        "IVC: a coordinator assigns an overdue filing to a professional",
      caption:
        "A coordinator clears an overdue filing. The picker flags who's overloaded; the counters recompute in place, 6 pending to 5.",
      width: 1920,
      height: 1200,
    },
    // The IVC workspace leads, full width, right under the IVC walkthrough: an
    // odd count gives the browser gallery one leader and then two-up rows, so
    // the venues pair and the investment-calls pair each keep a row of their
    // own. The IVC queue is not repeated here: the walkthrough's poster is it.
    gallery: [
      {
        src: "/work/naowee/ivc-workspace-tramite.webp",
        alt: "The professional's workspace on procedure IVC-2026-005: 18 days left on the deadline beside a checklist of 7 documents, each citing the article of Decreto 1387/1970 it answers, with validate, reject or observe available per document.",
        caption: "Each document checked against the article it answers.",
      },
      {
        src: "/work/naowee/escenarios-mapa.webp",
        alt: "The georeferenced sports-venue registry: a choropleth of Colombia shaded by department, with filters for region, venue type, status and CAR, beside a ranking of departments and an intensity legend.",
        caption: "The country's sports venues, department by department.",
      },
      {
        src: "/work/naowee/escenarios-perfil-escenario.webp",
        alt: "The profile of the venue Centro deportivo Norte, carrying a CAR badge: a photo carousel above tabs for general information, documentation and history, showing department, municipality, cadastral registration and coordinates.",
        caption: "A single venue: photos, documents and coordinates.",
      },
      {
        src: "/work/naowee/project-panel-admin.webp",
        alt: "The convocatorias administrator panel: 1 of 7 calls open, 33 applications, 10 at the documentary stage and 30.5 million COP in active investment, over lists of recent applications and currently active calls.",
        caption: "Investment calls, applications and stages in one panel.",
      },
      {
        src: "/work/naowee/project-revision-area-tecnica.webp",
        alt: "Technical-area review of application RAD-2026-003: an assigned-area notice with its SLA, an architectural checklist where every item cites its article of Resolución 933 and is marked compliant or unverified, progress at 4 of 6, and a panel of the uploaded documents.",
        caption: "One of eight technical areas, reviewed article by article.",
      },
    ],
    // Both are public GitHub Pages, and Doug wants them reachable from the
    // case: the design system is the artefact the contribution list claims
    // ("38+ naowee-* components"), so a reader can go and count them.
    links: [
      {
        label: "Design system",
        href: "https://naowee-tech.github.io/design-naowee-design-system/",
      },
      { label: "Demos hub", href: "https://naowee-tech.github.io/design-naowee-demos-hub/" },
    ],
    credits:
      "Head of Product at Naowee: I set direction across the business modules and built the prototypes that define them, alongside business analysts, a designer I lead, and engineering teams.",
    technologies: [
      "Product Strategy",
      "Design Systems",
      "Claude Code",
      "Cursor",
      "Gemini",
      "Generative UI",
    ],
  },
  {
    slug: "mercadolibre-andes",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "Mercadolibre's source of truth",
      contributions: "Foundations, parity and AI-driven audits",
    },
    platforms: ["iOS", "Android", "Web"],
    num: "/03",
    experienceId: "mercadolibre",
    project: "Andes Design System",
    shortName: "Andes",
    // The kicker names the brand; the h1 under it already names the system.
    clientOverride: "Mercadolibre",
    category: "Design Systems × E-commerce",
    duration: "~2 years",
    team: "400+ designers, 2,000+ engineers",
    kind: "client",
    // No gallery, no video, no screenshots: the screens are Mercadolibre's.
    nda: true,
    tagline:
      "Technical lead on the design system behind Mercadolibre: 18 countries, three platforms, one library.",
    impact:
      "Commerce, fintech and shipping products across Mercadolibre are built from one library.",
    context:
      "Andes is Mercadolibre's source of truth. I owned its foundations and component definitions, and brought AI into how it audits itself.",
    contributions: [
      "**Foundations** — tokens, spacing, type and motion, agreed once and governing the product suite.",
      "**Cross-platform parity** — one component API, shipped identically on iOS, Android and Web, worked out with engineering.",
      "**Maintenance at scale** — additions, deprecations and migrations in a library hundreds of designers open daily.",
      "**AI in the systems practice** — prompt-driven audits that catch drift in Figma before it ships.",
    ],
    // "~40% fewer rework cycles" is REMOVED: no source behind it. Its
    // qualitative replacement is the "Platforms in parity" card. Reinstate a
    // number only against a real measurement.
    // The "Countries shipped to" label is looked up verbatim by Hero and Craft.
    kpis: [
      { value: "400+", label: "Designers on the system" },
      { value: "2,000+", label: "Engineers on the system" },
      { value: "18", label: "Countries shipped to" },
      { value: "3", label: "Platforms in parity", delta: "iOS, Android, Web" },
    ],
    credits:
      "Technical lead on Andes, working across the design and engineering organizations that build on it.",
    technologies: [
      "Figma",
      "Design Tokens",
      "Storybook",
      "Cross-platform parity",
      "AI workflows",
    ],
    externalLink: { label: "Visit ux.mercadolibre.com", href: "https://ux.mercadolibre.com" },
  },
  {
    slug: "banco-de-occidente",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "A dense portal, and squads solving the same problems differently",
      contributions: "I redesigned the portal and built Velocity",
      decisions: "Two rules for the portal",
      process: "From research to prototypes tested with people",
    },
    num: "/04",
    experienceId: "aval",
    testimonialId: "francesca",
    project: "Banco de Occidente",
    category: "Banking × Design Systems",
    duration: "5 years, 2 months",
    team: "The bank's and Aval Digital Labs' teams",
    kind: "client",
    tagline:
      "One of Colombia's largest banks: its portal redesigned, and Velocity, the design system 12+ squads shared.",
    impact:
      "A dense portal rebuilt as one light product, on a design system that made each new screen cheaper than the last.",
    context:
      "The portal was dense and hard to navigate, and every squad solved the same problems differently. I redesigned it and built Velocity to fix both.",
    contributions: [
      "**Redesigned the transactional portal** — login, accounts, cards, transfers, payments and product blocking, identical on desktop, tablet and mobile.",
      "**Built Velocity, the bank's design system** — foundations to organisms, on atomic design so the front end mirrors it.",
      "**Design System Gatekeeper** — approved additions, deprecations and patterns across the bank's squads, and ran the workshops and crits.",
    ],
    kpis: [
      // Doug's own figure, consistent across cv.ts and the published piece.
      { value: "12+", label: "Product squads aligned", delta: "one system" },
      // The "Illustrated Icons" section of the piece: three rows of five. It took
      // back the slot of a tenure card that only repeated the Duration cell.
      { value: "15", label: "Illustrated icons", delta: "drawn for the system" },
      // Counted off the published system grid: 23 named tiles across five
      // columns. "20+" is deliberately conservative so it cannot be over-read.
      { value: "20+", label: "Documented system areas", delta: "foundations → organisms" },
      // The redesign's defining promise, from the first contribution: one portal,
      // identical on all three.
      { value: "3", label: "Devices, one portal", delta: "desktop, tablet, mobile" },
      // ⚠️ CONFIRMAR DOUG — "millions of customers" was a KPI here ("M+") with
      // no source behind it, so it is out. Reinstate only against a real figure.
    ],
    process: [
      {
        phase: "01",
        title: "Research, then flows",
        body: "Discovery, competitive research and user research came first. Then six flows, mapped with their exceptions before any screen: in banking, the exception is the product.",
      },
      {
        phase: "02",
        title: "Prototypes tested on people",
        body: "Every stage became an interactive prototype that users tested before any build; registration went through several rounds.",
      },
    ],
    decisions: [
      {
        title: "Two layers of navigation, and no more",
        body: "The old portal buried people in nested pages. A popup system replaced navigation depth, and two layers cover every banking task.",
      },
      {
        title: "Identical across devices, not merely similar",
        body: "The brief asked for a similar experience; we made it identical. Every desktop capability reaches the phone with the same names, in the same order: nothing to relearn on the bus.",
      },
    ],
    // Every capture is a presentation artboard that already contains its own
    // tablet, phone or isometric board, so they render as flat cards: a browser
    // window around a tablet would be a frame inside a frame.
    galleryKind: "plain",
    // Ordered show-first: the portal home is the cover, the phone and the
    // accounts screen follow it, then the system, then the flow behind it.
    gallery: [
      {
        src: "/work/banco-de-occidente/portal-dashboard.webp",
        width: 2271,
        height: 1715,
        alt: "The Banco de Occidente transactional portal on a tablet: a left sidebar with the customer's name and benefit tier, cards for a Mastercard and a savings account with their balances, a favorite-transactions row, a month calendar and a spending chart.",
        caption: "The portal home: products, favorite transactions, the month at a glance.",
      },
      {
        src: "/work/banco-de-occidente/responsive-mobile.webp",
        width: 1510,
        height: 1461,
        alt: "Two iPhone screens side by side: a Mastercard Black detail with minimum payment, total payment and due date above a Pay button, and the movements tab listing card purchases with dates, installment counts and amounts.",
        caption: "On a phone: every desktop capability, in the same order.",
      },
      {
        src: "/work/banco-de-occidente/products-and-cards.webp",
        width: 1784,
        height: 1218,
        alt: "The accounts section of the portal on a tablet: a savings account card showing available, redeemable and current balances, a filterable movements table listing purchases and transfers with amounts, and a success toast confirming a checkbook has been blocked.",
        caption: "Balances, movements, and proof the block worked.",
      },
      {
        src: "/work/banco-de-occidente/login-registration.webp",
        width: 1784,
        height: 1218,
        alt: "The portal's login screen on a tablet: a cookie notice across the top, a promotional panel on the left, and a sign-in card asking for document type, document number and password, with links to recover a password and to register.",
        caption: "Login: document type, document number and password.",
      },
      {
        src: "/work/banco-de-occidente/design-system-foundations.webp",
        width: 2033,
        height: 2340,
        alt: "Design system foundation boards laid out in perspective: a color scale from light to dark blue with neutral and gold secondaries, a type scale from hero down to caption, a spacing scale, and sheets of button and form-field states.",
        caption: "Foundations: color, type, spacing, every state of every control.",
      },
      {
        src: "/work/banco-de-occidente/design-system-grid.webp",
        width: 1786,
        height: 795,
        alt: "The Velocity design system index, five columns wide: Documentation, Foundations, Atoms, Molecules and Organisms, listing basics, naming rules, writing principles, grids, spacing, colors, typography, buttons, inputs, controls, icons, fields, dropdowns, lists, tables, headers, forms, modals, date picker and tab navigation.",
        caption: "Velocity, indexed the way the front end is built.",
      },
      {
        src: "/work/banco-de-occidente/illustrated-icons.webp",
        width: 1203,
        height: 709,
        alt: "Fifteen illustrated icons in blue and green line art: a statement, a credit score, a certificate, a scheduled document, a location pin, stacked coins, a piggy bank, a phone payment, a phone message, a phone with a plus, a protected phone, a phone with a fingerprint, a failed transaction, a house, and a browser window.",
        caption: "Fifteen icons drawn for the system, not licensed.",
      },
      {
        src: "/work/banco-de-occidente/popups-system.webp",
        width: 1569,
        height: 804,
        alt: "The popup system drawn as four stacked planes in perspective, labeled from the back: the page, a blurred background, the component, and the popup itself.",
        caption: "Depth instead of nesting: two layers, every task.",
      },
      {
        src: "/work/banco-de-occidente/user-flow-login-otp.webp",
        width: 1965,
        height: 1053,
        alt: "The registration and one-time-password flow diagrammed as boxes and arrows: register, enter document type and ID, send a one-time password, enter it or request another by SMS, accept the data-processing agreement, then either a successful login or a validation failure.",
        caption: "Registration, mapped with its exceptions before any screen.",
      },
    ],
    links: [
      // ⚠️ CONFIRMAR DOUG — the URL returns HTTP 200, but a headless load stops
      // at Figma's loading screen, which proves the URL resolves and nothing
      // more. Open it in a private window before shipping; drop the entry if it
      // asks a logged-out visitor to sign in.
      {
        label: "Interactive prototype (Figma)",
        href: "https://www.figma.com/proto/0r3LsQkQBzD8BM6Qr9hRgI/BDO-Web-Page?page-id=239%3A20692&node-id=239%3A20693",
      },
      {
        label: "Case on Behance",
        href: "https://www.behance.net/gallery/143620441/UI-Portal-Bancario-Banco-de-Occidente",
      },
    ],
    // No individual is named. The published piece lists five other people in a
    // Roles table; none of them appear anywhere in this repo.
    credits:
      "Design system, art direction and UI design: mine. Product ownership and UX research sat with the bank's and the lab's teams. Published by **Aval Digital Labs**, Colombia, 2022.",
    technologies: ["Figma", "Sketch", "Atomic design", "Design tokens", "InVision", "Prototyping"],
    // `externalLink` removed: adldigitallab.com is the employer's corporate site
    // and adds nothing to the work. The two `links` above are the destinations.
  },
  {
    slug: "dc-medical",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "A clinic running on WhatsApp, Calendar and Drive",
      contributions: "One panel on top of those tools, not instead of them",
      decisions: "Three rules the panel stands on",
    },
    platforms: ["PWA"],
    num: "/05",
    project: "DC Medical Aesthetics",
    shortName: "DC Medical",
    category: "Clinic Operations × Design Engineering",
    roleOverride: "Product Designer and Design Engineer — end to end",
    yearOverride: "2026",
    clientOverride: "DC Medical Aesthetics",
    duration: "Live since Sep 21, 2026 — still shipping",
    team: "Solo — product, design, code",
    kind: "personal",
    tagline:
      "The panel that runs a clinic from the secretary's phone. No procedure starts until it's paid for.",
    impact:
      "Finding what a patient owed used to take ten minutes of opening files; now every case shows it beside the next step.",
    context:
      "The aesthetic-medicine clinic I co-own in Barranquilla ran on WhatsApp, Google Calendar and a shared Drive: everything written down, nothing connected. I built one panel on top of those tools, not instead of them.",
    contributions: [
      "**Three locked phases** — valuation, payment, procedure; the procedure's green light needs full payment, receipt and signed consent.",
      "**Safe rollout** — a read-only version on day one; editing came later, behind per-person logins, after a security audit.",
      "**Rules as tested functions** — balances, card fees, dates and name matching, covered by 12 test suites.",
    ],
    kpis: [
      // First commit 2026-09-19, agenda by city released 2026-10-02 — both
      // read off the dc-medical-dashboard history on 2026-10-06.
      { value: "14", label: "Days, first commit to today's version", delta: "Sep 19 → Oct 2, 2026" },
      { value: "3", label: "Phases with locks", delta: "valuation, payment, procedure" },
      { value: "0", label: "New databases", delta: "Drive and Calendar stay the source of truth" },
      // 12 `test:*` scripts in the repo's package.json, verified 2026-10-06.
      { value: "12", label: "Test suites", delta: "domain, ledger, worker, browser" },
    ],
    cover: {
      src: "/work/dc-medical/00-portada-ipad",
      alt: "DC Medical's panel on an iPad held in a dark hand against a light grey background: the case list, with the glass sidebar on a pastel canvas, counters per phase and each patient with a three-step progress indicator.",
      width: 2400,
      height: 1350,
    },
    // The walkthrough is the phone, the stills are mostly the desk: the
    // secretary runs the clinic from both, and the phone is where the voice
    // note lives. Same recording as before, set in a flat handset on grey.
    film: {
      source: {
        webm: "/work/dc-medical/flow-nota-16x9.webm",
        mp4: "/work/dc-medical/flow-nota-16x9.mp4",
        poster: "/work/dc-medical/flow-nota-16x9.jpg",
        width: 1920,
        height: 1080,
      },
      mobile: {
        webm: "/work/dc-medical/flow-nota-4x5.webm",
        mp4: "/work/dc-medical/flow-nota-4x5.mp4",
        poster: "/work/dc-medical/flow-nota-4x5.jpg",
        width: 1080,
        height: 1350,
      },
      label:
        "On the phone: a voice note fills the new-patient form, the valuation takes a free hour from the clinic's calendar, and saving opens the case on phase one.",
      caption:
        "About 19 seconds in the real panel, at iPhone size: the note fills the form, the valuation takes a free hour from the clinic's calendar and the case opens on phase one. The note is typed here for the recording; demo data, and fixed rules stand in for the AI. The grey circle marks each touch.",
    },
    story: [
      {
        id: "problem",
        title: "The problem",
        intro: "A clinic in three cities, run from WhatsApp, Google Calendar and a shared Drive: everything written down, nothing connected.",
        sections: [
          {
            title: "Everything written, nothing connected",
            body: [
              "Patients arrive by WhatsApp, appointments live in the clinic's calendar, and payments, consents and controls in Drive sheets kept by hand. To find what a patient owed, the secretary opened file after file: about ten minutes per question.",
              "I co-own the clinic, so I set the brief: one panel on top of those tools, not instead of them, as useful at the front desk as on a phone.",
            ],
            figures: [
              {
                src: "/work/dc-medical/01-imac-seguimiento",
                alt: "A silver iMac seen straight on against light grey, showing DC Medical's follow-up board: the glass sidebar with Seguimiento selected in indigo, pastel counters for valuations and procedures, and the list of controls with WhatsApp and Historia buttons.",
                caption: "Follow-up: the clinic's day on one screen.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Who it is for",
            points: [
              "**The secretary** schedules, advises and sells. She is not technical and often works from a car, so everything she sees is one tap from WhatsApp, the patient record, the consent or the sheet in Drive.",
              "**The doctor** works in Barranquilla, Bogotá and Medellín. He reads the day; he does not edit it.",
              "**The owners** check accounting and inventory, and need figures that match the sheets to the peso.",
            ],
          },
          {
            title: "The plan was attacked first",
            body: [
              "I mapped how the clinic actually worked, then put the plan through an adversarial review on data, security and feasibility. It found the traps the sheets hide, like a file named after one patient holding another's data. Only the third version reached code.",
            ],
          },
        ],
      },
      {
        id: "design",
        title: "Design",
        intro: "One board with the clinic's day on it, on a laptop at the front desk or a phone in a car.",
        sections: [
          {
            title: "Follow-up, counted",
            body: [
              "The first screen answers one question: who is due, who has no date yet, who slipped. Counters on top, a tab per kind of work, a filter per city, and each row with the days left, its status and a WhatsApp button that opens the conversation.",
            ],
            figures: [
              {
                src: "/work/dc-medical/02-macro-whatsapp",
                alt: "A close-up of the bottom edge of an iPhone lying almost flat, shallow depth of field: a patient due for a control, with a mint WhatsApp button and a Historia button sharp in the foreground and the speaker grille below.",
                caption: "Each row ends in the action it needs.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/dc-medical/04-widget-controles",
                alt: "The controls-to-schedule card in white glass over a pastel mint, lilac, pink and cyan aurora: three patients with their procedure, a Reagendar, Mañana or En 2 días chip and a round green WhatsApp button, and three glass counters below.",
                caption: "The list the secretary works through every morning.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Three phases with locks",
            body: [
              "Each patient's work is a case in three phases: valuation, payment and procedure. Each phase lists what is missing and links to the form that clears it, and the procedure only turns green with full payment, its receipt and the signed consent.",
              "The footer always names the next step, so nobody has to remember where a case was left.",
            ],
            figures: [
              {
                src: "/work/dc-medical/04-iphone-caso",
                alt: "A dark hand holding an iPhone with a case open as a sheet: case C-2026-0001, the three steps valuation, payment and procedure, the procedure and valuation date, and an indigo button to register the valuation payment.",
                caption: "A case, open on its first phase.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/dc-medical/06-widget-caso",
                alt: "A glass card on a pastel aurora: case C-2026-0001, the patient's name and procedure, a green tick on Valoración, step 2 Pago highlighted in indigo, the 300,000 peso valuation paid and the first payment due, and a glass slider to register the first payment.",
                caption: "The three steps, and the one action that moves the case on.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "The phone rewrote the interface",
            body: [
              "The secretary runs the clinic from an iPhone, often from the car. So the panel installs as an app, tables become cards, tap targets are at least 44 pixels, and a voice note fills the new-patient form.",
            ],
            figures: [
              {
                src: "/work/dc-medical/06-iphone-seguimiento",
                alt: "A dark hand holding an iPhone with the follow-up board on the phone: pastel counters for valuations and procedures, the Controles tab in indigo and each patient as a card with Agendar control, WhatsApp and Historia.",
                caption: "Follow-up on the phone: the same board, as cards.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/dc-medical/07-ipad-seguimiento",
                alt: "Two dark hands holding an iPad in landscape with the follow-up board: the glass sidebar, six counters and the table of controls with their status and WhatsApp buttons.",
                caption: "On a tablet, the desk layout with the sidebar.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "The brand, carried into the panel",
            body: [
              "The clinic's brand is a graphite monogram and a thin wordmark. The panel keeps both and adds a pastel aurora of mint, lilac, pink and cyan, the same tints as the counters, on a light theme that never switches. Type is Inter with tabular figures; colour is kept for meaning.",
            ],
            figures: [
              {
                src: "/work/dc-medical/10-widget-marca",
                alt: "The DC monogram on a graphite app icon floating above a pastel aurora, and below it a glass card with the DC Medical wordmark, the line El panel de la clínica, en un solo lugar and chips for Agenda, Pacientes, Contabilidad and Inventario.",
                caption: "The graphite monogram, and the panel's aurora.",
                width: 1800,
                height: 2400,
              },
            ],
          },
        ],
      },
      {
        id: "build",
        title: "Building it",
        intro: "A read-only first release, real money rules as tested functions, and AI only where it saves typing.",
        sections: [
          {
            title: "Read first, write later",
            body: [
              "Version one was a read-only Claude artifact, safe to put in front of the clinic on day one. Editing came later, behind a login per person and per role, after a security audit; live since September 21.",
            ],
            figures: [
              {
                src: "/work/dc-medical/09-imac-login",
                alt: "A silver iMac on its stand at a gentle three-quarter angle against light grey, showing the panel's sign-in page: the DC Medical wordmark on a pastel panel with the line El panel de la clínica, en un solo lugar, and the Acceso al panel form with an indigo Entrar button.",
                caption: "Sign-in: one user per person, permissions by area.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Real money, then real requests",
            body: [
              "Real payments set rules no plan had: a credit card lands at 95%, because the clinic passes the fee on to the patient. Income is cash by payment date, and the month shows what came in, what went out and what is still owed.",
              "Then the clinic started asking: slots, an agenda by city, permissions. Most shipped within a day.",
            ],
            figures: [
              {
                src: "/work/dc-medical/10-imac-contabilidad",
                alt: "A silver iMac on light grey, with a person seen from behind out of focus in the foreground, showing the accounting view for September 2026: income, expenses, net, payables and receivables counters, and the month's movements with an Atención column.",
                caption: "The month in accounting: what came in, what is due, who owes.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "One list, one next step",
            body: [
              "The case list puts every patient on one line: the phase, what has been paid against the price, and the next step written out, such as collect the valuation or take the first payment. The same sheets feed every view, so the numbers never disagree.",
            ],
            figures: [
              {
                src: "/work/dc-medical/11-ipad-casos",
                alt: "An iPad held up in one dark hand, seen over a person's shoulder, showing the case list: counters per phase and each patient with her procedure, a three-step progress indicator and the next step written out.",
                caption: "Cases: every patient, her phase and what comes next.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "AI where it saves typing",
            points: [
              "**A voice note that fills the form**: say who came, for what and what she paid. The model fills the form and saves nothing until a person checks it.",
              "**Receipts and invoices read by AI**: photograph a receipt, a supplier invoice or travel expenses, and the values come back filled in for review, then land in inventory or the month's accounting.",
              "**The doctor's slots, ready to send**: the document the secretary already keeps becomes a week of red and green slots, flags days in two cities and copies into WhatsApp.",
            ],
          },
        ],
      },
    ],
    decisions: [
      {
        title: "The spreadsheet stays the source of truth",
        body: "A real database was the obvious build. But the person who keeps the books works in Drive every day, and the clinic shouldn't depend on me. Switch the panel off tomorrow and nothing is lost.",
      },
      {
        title: "Balances are read, not summed",
        body: "Each income row carries the balance left after that payment, so summing counts a debt again with every deposit. An early version reported a phantom thirty-eight million pesos. Now the latest row wins.",
      },
      {
        title: "A color per city, never on its own",
        body: "The doctor works in three cities: orange for Barranquilla, blue for Bogotá, teal for Medellín, checked for color blindness. The name always sits beside its dot, so nobody has to tell teal from blue.",
      },
    ],
    // The live panel, which is a sign-in page by design: it is the clinic's
    // internal tool and holds patient data. The label says so, so nobody
    // clicks through expecting a demo. Went live 2026-09-21.
    externalLink: {
      label: "Live panel — staff sign-in",
      href: "https://panel.dcmedicalaesthetics.com/login",
    },
    technologies: [
      "Product Strategy",
      "HTML & Vanilla JS",
      "Tailwind CSS",
      "Cloudflare Workers",
      "Google Apps Script",
      "Google Drive & Calendar",
      "Claude (API & MCP)",
      "PWA",
      "Playwright",
      "node --test",
    ],
    credits:
      "I co-own the clinic with the doctor and built the panel end to end. He owns the medical protocol; the secretary's daily use shaped the flows. The mockups are the real panel composed onto AI-generated studio scenes; patient names in them are fictional.",
  },
  {
    slug: "makeapet",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "Finding a playmate comes down to luck",
      contributions: "Research, a design system and a team of agents",
    },
    platforms: ["iOS", "Android", "PWA"],
    num: "/06",
    project: "MakeaPet",
    category: "Personal Product × iOS, Android & PWA",
    kind: "personal",
    roleOverride: "UX/UI design and product direction",
    yearOverride: "2026",
    duration: "October 2026",
    team: "Doug, directing a team of 10 AI agents",
    tagline:
      "Tinder for pets: from a five-screen Figma file to a real app on iOS, Android and the web.",
    impact:
      "Five Figma screens became a complete app: one codebase for iOS, Android and PWA, 680+ tests green, AA contrast on every screen.",
    context:
      "Finding a playmate for your dog or cat comes down to which park you go to, and luck. MakeaPet brings the mechanic everyone already knows, swipe right if you like it, to pets: discover dogs and cats nearby, swipe, and when the interest is mutual, chat with the owner to meet up.",
    contributions: [
      "**Research and UX**: the problem, the users, the information architecture and every flow beyond the five original screens.",
      "**Design system**: tokens, physical motion, a glass layer and AA accessibility, written as rules an agent can check.",
      "**Directed the build**: a team of 10 AI agents with separate roles, each phase closed by a design, code and security review.",
    ],
    kpis: [
      { value: "680+", label: "Automated tests", delta: "60 suites, green" },
      { value: "10", label: "AI agents directed", delta: "one role each" },
      { value: "1", label: "Codebase", delta: "iOS, Android and PWA" },
      { value: "AA", label: "Contrast on every screen", delta: "fixed in the tokens" },
    ],
    // Production PWA in demo mode: runs without an account or a backend.
    // Doug sent "www.makeapet.vercel.app"; *.vercel.app has no www host, so
    // the bare subdomain is the one that resolves.
    links: [{ label: "Live demo", href: "https://makeapet.vercel.app" }],
    cover: {
      src: "/work/makeapet/00-portada-16x9",
      alt: "MakeaPet on an iPhone held in a dark hand against a neutral grey background: the swipe screen, with an Akita named Candy on a pink card and the LIKE stamp.",
      width: 2400,
      height: 1350,
    },
    film: {
      source: {
        webm: "/work/makeapet/flow-screen-16x9.webm",
        mp4: "/work/makeapet/flow-screen-16x9.mp4",
        poster: "/work/makeapet/flow-screen-16x9.jpg",
        width: 1920,
        height: 1080,
      },
      mobile: {
        webm: "/work/makeapet/flow-screen-4x5.webm",
        mp4: "/work/makeapet/flow-screen-4x5.mp4",
        poster: "/work/makeapet/flow-screen-4x5.jpg",
        width: 1080,
        height: 1350,
      },
      label:
        "MakeaPet walkthrough: home, a swipe right with the LIKE stamp, It's a Match, Say woof, the first message typed, a paw reaction on a bubble, the Nearby map and a profile with several pets.",
      caption:
        "About 38 seconds in the real app: the production PWA in demo mode, at iPhone size. The grey circle marks each touch.",
    },
    story: [
      {
        id: "research",
        title: "Research",
        intro:
          "Before any screen: what problem, for whom, measured against what, and which bets the product had to make.",
        sections: [
          {
            title: "The problem",
            body: [
              "Owners who want company for their pet depend on chance: the same park, the same hours, whoever happens to be there. There is no simple way to see who is nearby and whether they would get along.",
              "The challenge was more than the idea. It was turning a five-screen Figma design into a complete app, identical on iOS and Android, with motion that feels physical and no loss of fidelity to the original design.",
            ],
            figures: [
              {
                src: "/work/makeapet/01-swipe",
                alt: "A dark hand holding an iPhone with the swipe screen: an Akita named Candy, 2, on a pink card mid-drag with the LIKE stamp, a second card behind it, and the pass and like buttons.",
                caption: "The swipe with the LIKE stamp: the screen the whole product hangs on.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Who it is for",
            points: [
              "**Dog and cat owners** looking for a play or walk companion for their pet, close to home.",
              "**Owners with several pets**, say a dog and a cat. Each pet has its own matches, so they need to choose which one they are swiping as.",
            ],
          },
          {
            title: "References",
            body: [
              "The benchmark was a pattern, not another pet app. Dating apps have already taught millions of people the grammar: swipe right, mutual match, then chat. MakeaPet keeps the grammar and changes the subject.",
              "Apple's Human Interface Guidelines and its Liquid Glass material set the bar for navigation and depth. The bar for fidelity was Doug's own Figma file: five screens, measured value by value.",
            ],
          },
          {
            title: "Hypotheses",
            points: [
              "**A learned gesture needs no tutorial.** If the swipe behaves the way dating apps taught it, people use it from the first card.",
              "**In a swipe app, the photo is the product.** A pet without a photo should not exist.",
              "**Nobody shares where they live for a game.** Owners will only show up on a map if it never gives their location away.",
              "**Matches belong to the pet, the chat to the owners.** Two pets, two identities, one account.",
            ],
          },
        ],
      },
      {
        id: "design",
        title: "Design",
        intro:
          "Figma as the source of truth, everything new drawn in the same language, and every value a token.",
        sections: [
          {
            title: "Information architecture",
            body: [
              "Four tabs: Home, Match, Chats and Profile. The map is not a tab of its own. Figma already had a For you / Nearby control on Match, so Nearby became the map: two views of the same candidates, which is exactly what a segmented control is for.",
              "Home stays as a feed for browsing without deciding; Match is where you decide. The Profile tab's icon is the active pet's photo, so you always know who you are swiping as.",
            ],
            figures: [
              {
                src: "/work/makeapet/02-home",
                alt: "A hand holding an iPhone with the Home screen: location, search, a purple Pet lover? banner with a Donate button, Cats and Dogs categories and cards of nearby pets.",
                caption: "Home: the original Figma screen, rebuilt to the measured values.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/makeapet/04-pet-detail",
                alt: "A hand holding an iPhone with Candy's profile: a full-bleed photo, her name and distance, tiles for age, breed, sex and weight, an About section and a Bark me! button.",
                caption: "The pet profile: what a photo cannot tell you.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Flows",
            points: [
              "**First open**: sign in with Apple, Google or email, then the owner, then the pet in five steps.",
              "**Swipe → match → Say woof!** → the chat opens with a suggested first line.",
              "**Nearby**: the map, a pet's card, its full profile.",
              "**Profile**: my pets, switch the active pet, edit, settings and legal pages.",
            ],
            figures: [
              {
                src: "/work/makeapet/12-onboarding",
                alt: "A hand holding an iPhone with the sign-up screen: a collage of pet photos, the heading Let's get started and buttons to continue with Apple, Google or email.",
                caption: "Sign-up: Apple, Google or email, then a pet in five steps.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "A design system of tokens",
            body: [
              "No loose values. Colors, a 4 pt spacing scale, concentric radii, shadows, type and animation durations all live as tokens. One embedded typeface, Inter, so iOS and Android render the same letters.",
              "A hard-coded color or number in a component counts as a defect, and a design-auditor agent checks for them at the end of every phase.",
            ],
          },
          {
            title: "Physical motion",
            points: [
              "**Swipe**: the card follows the finger with rotation, the LIKE and NOPE stamps fade in, and it leaves with the gesture's velocity. The ✕ and ♥ buttons trigger the same motion.",
              "**Match**: both photos fly in, the heart beats and the emoji float on springs.",
              "**Welcome**: the collage enters in a stagger, then drifts slowly in parallax.",
              "Every animation runs on the UI thread (Reanimated worklets) and respects **Reduce Motion**.",
            ],
            figures: [
              {
                src: "/work/makeapet/03-macro-swipe",
                alt: "A close-up of the bottom of an iPhone: the pass and like buttons over the bottom of a pet card and the tab bar, with a shallow depth of field.",
                caption: "Pass and like: the buttons move the card exactly as the finger does.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/makeapet/05-match",
                alt: "A hand holding an iPhone with the It's a Match screen: Congratulations, two pet photos tilted either side of a heart, floating hearts and emoji, and a Say woof! button.",
                caption: "It's a Match: photos, heart and emoji on springs.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "The glass layer",
            body: [
              "Once the foundation was solid, a glass layer went on top: a GlassSurface component with defined levels, a Liquid Glass–style tab bar with a droplet that stretches between tabs, the pet switcher and the sheets. Glass paw prints became a brand graphic.",
              "The swipe card stays glass-free, as in Figma: the photo has to lead.",
            ],
            figures: [
              {
                src: "/work/makeapet/06-widget-match",
                alt: "A black-and-white close-up of a dog, with a glass match notice over it: It's a Match, Rocky and Candy liked each other, and a purple Say woof! button.",
                caption: "The match notice, in glass.",
                width: 1800,
                height: 2397,
              },
              {
                src: "/work/makeapet/11-widget-switcher",
                alt: "A glass sheet on a purple gradient with glass paw prints: Swipe as…, with Rocky the Akita selected, Kira the British Shorthair and an Add a pet row.",
                caption: "Swipe as…: one pill opens the switcher between pets.",
                width: 1800,
                height: 2397,
              },
            ],
          },
          {
            title: "Accessibility, AA",
            body: [
              "Two colors in the design failed AA. The secondary grey was darkened (#978DAD → #766B8F) and the text on orange buttons went from white to a dark brown (#4A1D06). Figma's orange gradient stayed exactly as it was.",
              "In chat, your own bubble is solid purple because the gradient did not reach AA. Touch targets are 44 pt minimum, every icon button has a label, every gesture has a button or screen-reader alternative, and text scales to 200%.",
            ],
            figures: [
              {
                src: "/work/makeapet/07-chat",
                alt: "A hand holding an iPhone with a conversation between two owners: solid purple bubbles on the right, white ones on the left, and the compose field.",
                caption: "Your own bubbles are solid purple: the gradient did not reach AA.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Key decisions, and why",
            points: [
              "**A photo is required.** A pet cannot be added without one. In a swipe app the photo is the product, and requiring it removes every no-photo state from the switcher, the avatars and the deck.",
              "**A map that protects privacy.** It never shows an exact location: each owner is snapped to a grid of about 400 m, and in the database only the owner can read their exact coordinates. The map is monochrome, so the photos supply the color.",
              "**Several pets, one clear swipe.** A glass pill with the active pet opens Swipe as…, with each pet's new matches. An owner with a single pet never sees the pill.",
              "**iOS / Android parity.** The same embedded font, custom SVG icons, one shadow implementation, and the same map engine and style on both.",
            ],
            figures: [
              {
                src: "/work/makeapet/09-map",
                alt: "A hand holding an iPhone with the Nearby map: a monochrome grid map with a purple radius, pet photo markers, a Within 2 km filter and a card for Bruno, a French Bulldog, with View profile and like buttons.",
                caption: "Nearby: a monochrome map, approximate on purpose.",
                width: 1800,
                height: 2400,
              },
              {
                src: "/work/makeapet/10-profile",
                alt: "A hand holding an iPhone with the owner's profile: Daniel, an approximate area, and My pets with Rocky marked Active and Kira beside it, plus counts of pets, matches and chats.",
                caption: "One owner, several pets, one active at a time.",
                width: 1800,
                height: 2400,
              },
            ],
          },
        ],
      },
      {
        id: "development",
        title: "Development",
        intro:
          "Doug did not write the code: the work was directing the team that did, and writing the rules it had to follow.",
        sections: [
          {
            title: "Directing a team of 10 AI agents",
            body: [
              "Each agent had one role: architect, UX, UI, Figma, planner, executor, QA, design auditor, code reviewer and security. Every phase was planned, built and then reviewed for design, code and security before it closed: 58 small commits, one or more per phase.",
              "A handoff file kept the state, the decisions and the next step between sessions, so no agent started from scratch.",
            ],
          },
          {
            title: "One codebase: iOS, Android and PWA",
            body: [
              "Expo and React Native with file-based routes. Gestures and animation on the UI thread with Reanimated; MapLibre with the same monochrome style on both platforms; the same shadows everywhere. The PWA is the same code, deployed to Vercel from the main branch.",
            ],
            film: {
              source: {
                webm: "/work/makeapet/flow-hand.webm",
                mp4: "/work/makeapet/flow-hand.mp4",
                poster: "/work/makeapet/flow-hand.jpg",
                width: 1080,
                height: 1350,
              },
              label:
                "The same walkthrough on an iPhone held in a dark hand: swipe, match, chat, map and profile.",
              caption: "The same recording, in the hand.",
            },
          },
          {
            title: "Demo mode, no backend",
            body: [
              "The whole app runs on local data, so QA and this portfolio never depend on credentials. Supabase (auth, Postgres with PostGIS, realtime and storage) sits behind the same repository interfaces, and a single contract test suite runs against both.",
            ],
          },
          {
            title: "Quality, automated",
            points: [
              "**680+ tests** in 60 suites, green.",
              "**Visual QA with Playwright** at 390 × 844: every screen in every state, loading, empty, error, offline and large text.",
              "**Review at every phase**: design rules, code and security, each by its own agent.",
            ],
          },
        ],
      },
      {
        id: "results",
        title: "Results and learnings",
        intro: "What shipped, and what this way of working taught.",
        sections: [
          {
            title: "Results",
            points: [
              "**All five Figma screens rebuilt** and extended into a complete app: welcome, sign-up, a five-step pet setup, home, swipe with filters, map, pet profile, match, chats, conversation, profile, my pets, editing, settings and legal pages.",
              "**680+ automated tests** and QA captures of every screen and state.",
              "**A PWA live on Vercel**, deployed automatically from the main branch.",
              "**58 small commits**, each phase closed by a design, code and security review.",
            ],
            figures: [
              {
                src: "/work/makeapet/08-macro-chat",
                alt: "A close-up of an iPhone screen at the start of a chat: the matched pets, suggested replies Woof! and What's Toby's favorite toy?, and a pre-filled first message.",
                caption: "A suggested first line, so the match turns into a conversation.",
                width: 1800,
                height: 2400,
              },
            ],
          },
          {
            title: "Learnings",
            points: [
              "**Directing agents is design work too.** Quality came from written rules (tokens, 44 pt targets, AA contrast, Reduce Motion) and from separate roles reviewing each phase, not from asking for something nice.",
              "**When the design fails AA, fix the token, not the screen.** Changing two tokens fixed every screen at once and left the change documented.",
              "**Demo mode pays twice.** It powers automated QA and the portfolio: every screen in this case study is the real app, with no backend.",
              "**Foundation first, glass second.** The glass worked because it sat on a solid base instead of replacing one.",
            ],
            figures: [
              {
                src: "/work/makeapet/13-app-icon",
                alt: "The MakeaPet app icon, a white paw with a heart on a purple-to-pink gradient, surrounded by floating glass paw prints on a grey background.",
                caption: "The icon, with the glass paw prints.",
                width: 1800,
                height: 2397,
              },
            ],
          },
        ],
      },
    ],
    technologies: [
      "Figma",
      "Expo + React Native",
      "Reanimated",
      "MapLibre",
      "Supabase",
      "Playwright",
      "AI agents",
    ],
    credits:
      "Research, UX/UI design and product direction by Doug Vargas. The code was written by a team of AI agents, directed and reviewed by Doug phase by phase. The mockup scenes were generated with Higgsfield; every screen in them is a real capture or recording of the app.",
  },
  {
    slug: "royal-caribbean",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "A week aboard, on patchy connectivity",
      contributions: "Booking and the onboard experience, for every guest",
    },
    platforms: ["iOS", "Android"],
    num: "/07",
    experienceId: "globant",
    testimonialId: "nicolas",
    project: "Royal Caribbean Cruises",
    shortName: "Royal Caribbean",
    category: "Travel × Mobile",
    duration: "1 year",
    team: "Cross-functional US + LATAM",
    kind: "client",
    tagline:
      "Mobile booking and onboard experiences for cruise guests on Caribbean and Mediterranean routes.",
    impact:
      "One mobile journey that follows guests from booking to disembarkation, built to hold up at sea.",
    context:
      "Cruise guests of every age and every comfort level with technology spend a week aboard with patchy connectivity. I designed booking and the onboard experience to work for all of them.",
    contributions: [
      "**Mobile booking** — flows across destinations and stateroom types.",
      "**Onboard experience** — schedules, dining, excursions and balances that work on intermittent Wi-Fi.",
      "**Remote collaboration** — with US product and engineering at Royal Caribbean HQ.",
    ],
    // No KPIs: "End-to-end" and "Offline" were words in number slots, and one
    // figure alone reads as a gap. No external link either: globant.com is the
    // employer's site and shows none of this work.
    technologies: ["Sketch", "iOS", "Android", "Prototyping", "Cross-cultural collaboration"],
  },
  {
    slug: "qrvey",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "Someone still had to act on the answers",
      contributions: "I designed AutomatiQ, the builder that did",
    },
    num: "/08",
    experienceId: "qrvey",
    testimonialId: "arman",
    project: "Qrvey — AutomatiQ",
    category: "SaaS × Survey & NPS × Automation",
    duration: "11 months",
    team: "Product and engineering",
    kind: "client",
    // The kicker names the company; "Survey & NPS Platform" read as a category.
    clientOverride: "Qrvey",
    tagline:
      "A survey automation builder — trigger, condition, action — for people who had never drawn a flow chart.",
    impact:
      "A negative answer could trigger its own follow-up — a new survey a week later, results emailed to the team — with nobody watching for it.",
    context:
      "Qrvey was a survey and NPS platform; someone still had to act on the answers. As lead UI designer, I designed AutomatiQ, the builder that did.",
    contributions: [
      "**A list that reports on itself** — every process shows status, surveys covered, average cycle time and cycles run.",
      "**Cards, not a canvas** — triggers and conditions open in place, in the product's words; no connectors to draw.",
      "**The follow-up is the next survey** — emails carry the results and a live survey link in the body.",
    ],
    // No KPIs. Nothing here was ever measured in a figure I can source, and
    // three words in number slots ("Charts", "Embedded", "Native") were worse
    // than none.
    // Ordered show-first: the process list is the cover, the condition editor
    // (trigger, condition and action slot in one frame) comes next, then the
    // parts in the order a process is built, then the whole scenario.
    gallery: [
      {
        src: "/work/qrvey/process-list.webp",
        alt: "The Automation tab of Qrvey: a Create Process button over a list of process cards, each with a colored status bar reading Running or Paused, its name and creation date, and three figures — surveys covered, average time and cycles run. A sidebar offers example surveys and tips.",
        caption: "Each process: running or paused, and what it has done.",
        width: 2000,
        height: 1438,
      },
      {
        src: "/work/qrvey/condition-branching.webp",
        alt: "A condition under a New Response trigger: two pills, If Answer Is and # of Responses, above a panel holding a question and its answer rows with buttons to add or remove each one, and a Select Action row waiting underneath.",
        caption: "Conditions in the product's words: \"If Answer Is\", \"# of Responses\".",
        width: 2000,
        height: 1200,
      },
      {
        src: "/work/qrvey/trigger-scheduling.webp",
        alt: "An expanded Scheduling trigger card: repeat frequency, an interval in days and a time of day, a start date, and an end that is either a number of runs or a specific date.",
        caption: "Scheduling, with both ways a schedule can end.",
        width: 2000,
        height: 682,
      },
      {
        src: "/work/qrvey/trigger-new-response.webp",
        alt: "A New Response trigger with its survey picker open: a searchable list of surveys, each row carrying an Active or Draft badge and the date it went active.",
        caption: "Picking the survey whose responses start the process.",
        width: 2000,
        height: 583,
      },
      {
        src: "/work/qrvey/action-send-email.webp",
        alt: "The Send Email action open: recipient chips, a subject with a remaining-character count, a rich-text message with buttons to attach results or insert a survey, a survey link inserted into the body, and an attachment block holding the chosen survey.",
        caption: "Email: results attached, a survey in the body.",
        width: 2000,
        height: 1040,
      },
      {
        src: "/work/qrvey/scenario-end-to-end.webp",
        alt: "A whole process assembled from one scenario written in plain language at the top: a new-response trigger, a condition on the answer given, and two email actions — one to the respondent with a follow-up survey, one to the team with the results — above a Save Changes button warning that saving resets the process.",
        caption: "One scenario: trigger, condition, two actions.",
        width: 2000,
        height: 3543,
      },
    ],
    galleryKind: "plain",
    technologies: ["Sketch", "Design Systems", "Interaction Design", "Data Viz"],
    externalLink: { label: "Visit qrvey.com", href: "https://www.qrvey.com" },
  },
  {
    slug: "ideaware",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "Learning each client's domain fast",
      contributions: "Wireframes, prototypes and reusable patterns",
    },
    num: "/09",
    experienceId: "ideaware",
    project: "Multi-client UX Design",
    category: "Agency × Multi-client",
    duration: "1 year",
    team: "Distributed agency",
    kind: "client",
    tagline:
      "Wireframes, UI kits and prototypes for US and LATAM clients, across web and mobile.",
    impact:
      "Developer-ready design across fintech, marketplaces and B2B — the multi-domain fluency that later made design-systems work feel natural.",
    context:
      "A remote-first agency, where the job was learning a client's domain fast and shipping clean design.",
    contributions: [
      "**Wireframes and UI kits** — for fintech, consumer and B2B products.",
      "**High-fidelity prototypes** — for stakeholder validation and developer handoff.",
      "**Reusable patterns** — applied across clients and tailored to each.",
    ],
    // No KPIs: "Agency" and "US + LATAM" were words in number slots. No
    // external link: the agency's site shows none of this work.
    technologies: ["Sketch", "InVision", "Wireframing", "Prototyping"],
  },
  {
    slug: "chub",
    // Titulares del cuerpo (P1-3): borrador para Doug, reformulado del propio caso.
    heads: {
      context: "Booking a car, not a ride",
      contributions: "From the decision card to the cabin controls",
    },
    platforms: ["iOS"],
    num: "/10",
    project: "Chub",
    category: "iOS × Mobility",
    kind: "side",
    clientOverride: "Freelance side project",
    roleOverride: "Product Designer — end to end",
    yearOverride: "2018",
    duration: "2018",
    team: "Solo designer, handed off to a dev team",
    // ⚠️ CONFIRMAR DOUG — Doug calls it "Chupp"; the splash screen's wordmark
    // reads CHUB. Going with the artwork, since that is what a reader sees.
    tagline:
      "Book a car by the minute, see the cost up front, then control the cabin.",
    impact:
      "A booking flow that answers what rental apps usually hide — what the car is, what the trip costs — before you commit.",
    // ⚠️ CONFIRMAR DOUG — Doug described it as "an app for requesting services,
    // Uber-style", but no screen has a driver: pricing is per minute, the
    // vehicle sheet leads with range and acceleration, and one screen is the
    // car's own dashboard. Written as what the screens show.
    context:
      "Chub books a car, not a ride: pick a vehicle, see its range and per-minute rate, and once the trip starts the app becomes the cabin's controls.",
    contributions: [
      "**The decision on one card** — range, acceleration, seats and the per-minute rate, above the button.",
      "**A priced route** — pickup, destination, estimated time and a fare range, so the last screen holds no surprises.",
      "**One app, from booking to cabin** — mid-trip it runs climate and ventilated seats, and shows temperature and speed.",
    ],
    // Ordered show-first: the vehicle sheet is the cover — the car, its specs
    // and its price in one frame — then the trip in the order it happens.
    gallery: [
      {
        src: "/work/chub/vehicle.webp",
        alt: "A vehicle sheet over the map: the model name with its rating, a spec row for acceleration, range and seats, its pick-up address and distance, the saved card, a per-minute price, and a Book Car button.",
        caption: "Range, rate and distance before the button.",
      },
      {
        src: "/work/chub/route.webp",
        alt: "The route drawn across a dark map with a distance marker, and a panel below carrying the pick-up and destination, the service class, a fare range, the estimated trip time, the saved card and a Need Assistance button.",
        caption: "Priced and timed before it starts.",
      },
      {
        src: "/work/chub/cabin.webp",
        alt: "The in-car panel: chips for air conditioning and ventilated seats, inside and outside temperature, a circular gauge reading 65 km/h with the gear selector around it, and a line saying the air conditioning is on.",
        caption: "Under way, the app is the cabin.",
      },
      {
        src: "/work/chub/onboarding.webp",
        alt: "Chub's first run screen: the wordmark over a car rendered on a glowing ring, the line \"Choose a Vehicle and trip with style\", and Get started above a Skip link.",
        caption: "First run: the product in one screen.",
      },
    ],
    galleryKind: "phone",
    technologies: ["Sketch", "iOS", "Prototyping", "Developer handoff"],
    credits:
      "Product design end to end, handed off to the development team that built it. Never released.",
  },
];

/**
 * What a case SAYS, as opposed to what it IS — the part that changes with the
 * language. Lists that pair with media or figures (KPIs, process, features,
 * gallery, links) are matched to the English list by position; `decisions` and
 * `technologies` are free-standing and replace it whole.
 */
export interface CaseCopy {
  project?: string;
  category: string;
  team: string;
  tagline: string;
  impact: string;
  context: string;
  contributions: string[];
  roleOverride?: string;
  clientOverride?: string;
  duration?: string;
  /** Mismas claves que `heads` en inglés. */
  heads?: CaseHeads;
  /** `value` only where the digits are written differently ("~1.200", "6 años"). */
  kpis?: { value?: string; label: string; delta?: string }[];
  process?: { title: string; body: string }[];
  decisions?: { title: string; body: string }[];
  featuresIntro?: string;
  features?: { title: string; body: string }[];
  video?: { label: string; caption?: string };
  gallery?: { alt: string; caption?: string }[];
  links?: { label: string }[];
  externalLink?: { label: string };
  credits?: string;
  technologies?: string[];
  cover?: { alt: string; caption?: string };
  film?: { label: string; caption?: string };
  /** Paired with the English chapters by position, and so is everything inside them. */
  story?: {
    title: string;
    intro: string;
    sections: {
      title: string;
      body?: string[];
      points?: string[];
      figures?: { alt: string; caption?: string }[];
      film?: { label: string; caption?: string };
    }[];
  }[];
}

function localizeStory(story: StoryChapter[] | undefined, t: CaseCopy["story"]): StoryChapter[] | undefined {
  return story?.map((chapter, i) => {
    const tc = t?.[i];
    if (!tc) return chapter;
    return {
      ...chapter,
      title: tc.title,
      intro: tc.intro,
      sections: chapter.sections.map((section, j) => {
        const ts = tc.sections[j];
        if (!ts) return section;
        return {
          ...section,
          title: ts.title,
          body: ts.body ?? section.body,
          points: ts.points ?? section.points,
          figures: section.figures?.map((f, k) => ({ ...f, ...ts.figures?.[k] })),
          film: section.film && { ...section.film, ...ts.film },
        };
      }),
    };
  });
}

function localize(c: CaseStudy, t: CaseCopy | undefined): CaseStudy {
  if (!t) return c;
  return {
    ...c,
    project: t.project ?? c.project,
    category: t.category,
    team: t.team,
    tagline: t.tagline,
    impact: t.impact,
    context: t.context,
    contributions: t.contributions,
    roleOverride: t.roleOverride ?? c.roleOverride,
    clientOverride: t.clientOverride ?? c.clientOverride,
    duration: t.duration ?? c.duration,
    // Sin fallback al inglés: un titular sin traducir no se pinta.
    heads: t.heads,
    kpis: c.kpis?.map((k, i) => {
      const tk = t.kpis?.[i];
      return tk ? { value: tk.value ?? k.value, label: tk.label, delta: tk.delta } : k;
    }),
    process: c.process?.map((p, i) => ({ ...p, ...t.process?.[i] })),
    decisions: t.decisions ?? c.decisions,
    featuresIntro: t.featuresIntro ?? c.featuresIntro,
    features: c.features?.map((f, i) => ({ ...f, ...t.features?.[i] })),
    video: c.video && { ...c.video, ...t.video },
    gallery: c.gallery?.map((g, i) => ({ ...g, ...t.gallery?.[i] })),
    links: c.links?.map((l, i) => ({ ...l, ...t.links?.[i] })),
    externalLink: c.externalLink && { ...c.externalLink, ...t.externalLink },
    credits: t.credits ?? c.credits,
    technologies: t.technologies ?? c.technologies,
    cover: c.cover && { ...c.cover, ...t.cover },
    film: c.film && { ...c.film, ...t.film },
    story: localizeStory(c.story, t.story),
  };
}

/** Built once: the Spanish cases are the English ones with their words swapped. */
const caseStudiesEs: CaseStudy[] = caseStudies.map((c) => localize(c, workEs[c.slug]));

/**
 * The cases in one language. English returns `caseStudies` itself — the live
 * array, not a copy — so a test that edits it sees its edit.
 */
export function getCaseStudies(locale: Locale = "en"): CaseStudy[] {
  return locale === "es" ? caseStudiesEs : caseStudies;
}

/** The name the sheet's breadcrumb uses: `shortName`, or `project` up to " — ". */
export function getShortName(c: CaseStudy): string {
  return c.shortName ?? c.project.split(" — ")[0];
}

export function getCaseStudy(slug: string, locale: Locale = "en"): CaseStudy | undefined {
  return getCaseStudies(locale).find((c) => c.slug === slug);
}

export function getNextCaseStudy(slug: string, locale: Locale = "en"): CaseStudy {
  const list = getCaseStudies(locale);
  const idx = list.findIndex((c) => c.slug === slug);
  return list[(idx + 1) % list.length];
}

export interface CaseMeta {
  client: string;
  role: string;
  /** Formatted span: "Nov 2018 — 2024". */
  year: string;
  /** The same string, named for a timeline context. */
  period: string;
  team: string;
  duration: string;
  location?: string;
}

/** What the meta strip calls the client of a product Doug made for himself. */
const PERSONAL_PRODUCT: Record<Locale, string> = { en: "Personal product", es: "Producto propio" };

/**
 * Client, role and period for a case, derived from the employer in `cv.ts`.
 * Lives here rather than in `career.ts` so the import direction stays
 * `career.ts → cv.ts` and `work.ts → cv.ts + career.ts` — no cycle.
 *
 * The client is the case's `clientOverride` first, for any case: the CV names
 * the end client of an engagement ("Andes Design System", "Survey & NPS
 * Platform") where a case page wants the brand it was for, and the kicker
 * above an h1 that already says "Andes Design System" must not say it again.
 * Without an override it is the CV's client, then the employer.
 *
 * Throws on an unknown slug, and on a personal case missing its overrides:
 * a typo must fail the build, not render blank.
 */
export function getCaseMeta(slug: string, locale: Locale = "en"): CaseMeta {
  const c = getCaseStudy(slug, locale);
  if (!c) throw new Error(`Unknown case study slug: "${slug}".`);

  if (!c.experienceId) {
    if (!c.roleOverride || !c.yearOverride || !c.duration) {
      throw new Error(
        `Case "${slug}" has no experienceId, so it must declare roleOverride, yearOverride and duration.`,
      );
    }
    return {
      client: c.clientOverride ?? PERSONAL_PRODUCT[locale],
      role: c.roleOverride,
      year: c.yearOverride,
      period: c.yearOverride,
      team: c.team,
      duration: c.duration,
    };
  }

  const exp = getCv(locale).experiences.find((e) => e.id === c.experienceId);
  if (!exp) throw new Error(`Unknown experience id: "${c.experienceId}".`);
  const period = c.yearOverride ?? formatPeriod(exp, locale);

  return {
    client: c.clientOverride ?? exp.client ?? exp.company.name,
    role: c.roleOverride ?? exp.role,
    year: period,
    period,
    team: c.team,
    duration: c.duration ?? period,
    location: formatLocation(exp),
  };
}
