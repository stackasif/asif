export interface SceneData {
  id: string;
  num: string;
  label: string;
  titleLines: [string, string];
  lead: string;
  bullets: { bold?: string; text: string }[];
  meta: string;
}

export interface CalloutPin {
  title: string;
  body: string;
  targetX: number; // % inside figure
  targetY: number; // % inside figure
}

export interface PlateData {
  id: string;
  num: string;
  shortTitle: string;
  title: string;
  year: string;
  meta: string;
  lead: string;
  figCaption: string;
  image?: string;
  isLiveTelemetry?: boolean;
  linkLabel?: string;
  linkHref?: string;
  callouts: CalloutPin[];
  details: {
    role: string;
    scope: string;
    stack: string;
  };
}

export interface MoreWorkRow {
  year: string;
  title: string;
  role: string;
  summary: string;
  detail: string;
}

export interface ExperienceRow {
  period: string;
  company: string;
  role: string;
  summary: string;
}

export const SCENES: SceneData[] = [
  {
    id: 'noise',
    num: '01',
    label: 'Noise',
    titleLines: ['Starting in', 'the noise'],
    lead: 'I am Asif Ansari, a full-stack developer. Every product starts as a hundred loose ideas; I shape them into fast, usable web applications.',
    bullets: [],
    meta: 'MERN STACK · NEXT.JS · FULL-STACK DEVELOPMENT',
  },
  {
    id: 'core',
    num: '02',
    label: 'Core',
    titleLines: ['Finding', 'the core'],
    lead: 'One developer across the stack: UI, interaction, APIs, and databases.',
    bullets: [
      { bold: 'End-to-end delivery.', text: 'Schema, REST APIs, state, and responsive UI.' },
      { bold: 'Built for speed.', text: 'Clean components, predictable data flow, fast loads.' },
      { bold: 'Modern stack.', text: 'MERN Stack and Next.js at the center of every build.' },
    ],
    meta: 'MONGODB · EXPRESS · REACT · NODE.JS · NEXT.JS',
  },
  {
    id: 'whole',
    num: '03',
    label: 'Whole',
    titleLines: ['Making it', 'whole'],
    lead: 'A working whole first, polish second — from database models to interactive front ends.',
    bullets: [
      { bold: 'Structured foundations.', text: 'Authentication, role flows, and clean API contracts.' },
      { bold: 'Cohesive interfaces.', text: 'Typography, layout rhythm, and responsive behavior.' },
      { bold: 'Production mindset.', text: 'Shipping maintainable code as a Web Development Intern.' },
    ],
    meta: 'FRONTEND · BACKEND · REST APIS · RESPONSIVE WEB',
  },
  {
    id: 'live',
    num: '04',
    label: 'Live',
    titleLines: ['Letting it', 'live'],
    lead: 'Shipped full-stack builds across creator marketplaces, education systems, travel, and food.',
    bullets: [
      { bold: 'KREVO', text: 'UGC Creator Marketplace connecting brands and creators.' },
      { bold: 'Learnova', text: 'Student Management System for courses, attendance, and records.' },
      { bold: 'Terrax', text: 'Travel Website with curated destinations and itinerary planning.' },
      { bold: 'Foodzy', text: 'Food discovery and ordering experience.' },
    ],
    meta: 'KREVO · LEARNOVA · TERRAX · FOODZY',
  },
];

export const ABOUT_DATA = {
  statement:
    "I'm Asif Ansari, a full-stack developer specializing in the MERN stack and Next.js. Currently working as a Web Development Intern, building real-world web applications from database architecture to interactive user interfaces.",
  facts: [
    { label: 'ROLE', value: 'Full-Stack Developer' },
    { label: 'NOW', value: 'Web Development Intern' },
    { label: 'SPECIALIZATION', value: 'MERN · Next.js' },
    { label: 'SHIPPED', value: '4 core projects' },
  ],
};

export const PLATES: PlateData[] = [
  {
    id: 'p1',
    num: 'PL. 01',
    shortTitle: 'KREVO',
    title: 'KREVO',
    year: '2025',
    meta: 'UGC CREATOR MARKETPLACE · FULL-STACK BUILD',
    lead: 'A two-sided UGC creator marketplace connecting brands with independent creators — built with structured campaign briefs, creator discovery, and streamlined collaboration workflows.',
    figCaption: 'FIG. 1 — KREVO CREATOR MARKETPLACE & CAMPAIGN BRIEF INTERFACE',
    image: '/images/krevo.jpg',
    linkLabel: 'OPEN LIVE SITE ↗',
    linkHref: 'https://krevo-ten.vercel.app/',
    callouts: [
      {
        title: 'CREATOR DISCOVERY',
        body: 'Filterable UGC creator profiles, video showcases, and match metrics.',
        targetX: 28,
        targetY: 36,
      },
      {
        title: 'CAMPAIGN WORKFLOW',
        body: 'End-to-end brand brief submission and deliverable tracking.',
        targetX: 66,
        targetY: 58,
      },
    ],
    details: {
      role: 'Full-Stack Developer — designed and implemented the front-end marketplace UI, backend API routes, and database schemas.',
      scope: 'Creator onboarding, brand campaign briefs, discovery filtering, and responsive dashboard views.',
      stack: 'Next.js, React, Node.js, Express, MongoDB',
    },
  },
  {
    id: 'p2',
    num: 'PL. 02',
    shortTitle: 'Learnova',
    title: 'Learnova',
    year: '2025',
    meta: 'STUDENT MANAGEMENT SYSTEM · FULL-STACK BUILD',
    lead: 'A centralized Student Management System designed to organize student records, course enrollments, attendance tracking, and academic performance in one clean interface.',
    figCaption: 'FIG. 2 — LEARNOVA DASHBOARD, ENROLLMENT & ANALYTICS VIEWS',
    image: '/images/learnova.jpg',
    linkLabel: 'OPEN LIVE SITE ↗',
    linkHref: 'https://lernova-client.vercel.app/',
    callouts: [
      {
        title: 'STUDENT RECORDS',
        body: 'Structured enrollment tables with quick search and status views.',
        targetX: 34,
        targetY: 42,
      },
      {
        title: 'ACADEMIC TRACKING',
        body: 'Attendance and grade distribution summaries per course module.',
        targetX: 70,
        targetY: 34,
      },
    ],
    details: {
      role: 'Full-Stack Developer — built the CRUD architecture, role-oriented views, and data visualization panels.',
      scope: 'Student profiles, course management, attendance logs, and grade tracking.',
      stack: 'MongoDB, Express, React, Node.js (MERN Stack)',
    },
  },
  {
    id: 'p3',
    num: 'PL. 03',
    shortTitle: 'Terrax',
    title: 'Terrax',
    year: '2025',
    meta: 'TRAVEL WEBSITE · FULL-STACK BUILD',
    lead: 'An editorial travel website built around destination discovery, curated itineraries, and clear trip-planning flows across desktop and mobile viewports.',
    figCaption: 'FIG. 3 — TERRAX DESTINATION DISCOVERY & ITINERARY FLOW',
    image: '/images/terrax.jpg',
    linkLabel: 'OPEN LIVE SITE ↗',
    linkHref: 'https://terrax-rust.vercel.app/',
    callouts: [
      {
        title: 'DESTINATION CARDS',
        body: 'Visual-first destination browsing with responsive grid layout.',
        targetX: 32,
        targetY: 45,
      },
      {
        title: 'ITINERARY TIMELINE',
        body: 'Day-by-day trip structure and booking summary UI.',
        targetX: 68,
        targetY: 60,
      },
    ],
    details: {
      role: 'Full-Stack Developer — crafted the responsive travel interface, routing, and interactive itinerary components.',
      scope: 'Destination showcase, multi-day itinerary views, and trip inquiry flow.',
      stack: 'Next.js, React, Node.js, Responsive CSS',
    },
  },
  {
    id: 'p4',
    num: 'PL. 04',
    shortTitle: 'Foodzy',
    title: 'Foodzy',
    year: '2025',
    meta: 'FOOD PLATFORM · FULL-STACK BUILD',
    lead: 'A food-focused web application built for browsing menus, filtering dishes, and managing live cart and order states with a fast, tactile interface.',
    figCaption: 'FIG. 4 — FOODZY MENU DISCOVERY & ORDER INTERFACE',
    image: '/images/foodzy.jpg',
    linkLabel: 'OPEN LIVE SITE ↗',
    linkHref: 'https://foodzy-pi.vercel.app/',
    callouts: [
      {
        title: 'DISH DISCOVERY',
        body: 'Category filtering and curated food cards with instant feedback.',
        targetX: 30,
        targetY: 40,
      },
      {
        title: 'CART & ORDER FLOW',
        body: 'Real-time cart updates and streamlined checkout state.',
        targetX: 72,
        targetY: 56,
      },
    ],
    details: {
      role: 'Full-Stack Developer — implemented menu browsing, cart state management, and backend order endpoints.',
      scope: 'Menu catalog, category filters, cart management, and order summary.',
      stack: 'MERN Stack (MongoDB, Express, React, Node.js)',
    },
  },
  {
    id: 'p5',
    num: 'PL. 05',
    shortTitle: 'This site',
    title: 'This site',
    year: '2026',
    meta: 'ASIF ANSARI · INTERACTIVE WEBGL PORTFOLIO',
    lead: 'A four-act real-time WebGL and GLSL experience — moving from 1,050 glass spheres in the noise, into a cohesive core, a caustic liquid whole, and a living bioluminescent form.',
    figCaption: 'FIG. 5 — REAL-TIME WEBGL & GLSL SIMULATION RUNNING BEHIND THIS PAGE',
    isLiveTelemetry: true,
    callouts: [
      {
        title: 'CUSTOM GLSL SHADERS',
        body: 'Ray-sphere normals, Fresnel refraction, wave caustics, and prismatic spine.',
        targetX: 36,
        targetY: 44,
      },
      {
        title: 'CURSOR LIGHTING',
        body: 'Real-time 3D light falloff paired with iridescent text spotlighting.',
        targetX: 64,
        targetY: 52,
      },
    ],
    details: {
      role: 'Full-Stack & Creative Developer — shader authoring, 3D particle physics, smooth scroll choreography, and responsive UI.',
      scope: '4 distinct WebGL scenes, Lenis smooth scroll, adaptive device quality, and reduced-motion support.',
      stack: 'React, TypeScript, Three.js, Custom GLSL, Lenis',
    },
  },
];

export const MORE_WORK: MoreWorkRow[] = [
  {
    year: '2025',
    title: 'KREVO — Marketplace API',
    role: 'MERN / NEXT.JS',
    summary: 'Creator-brand matching & brief management',
    detail: 'Structured REST endpoints, creator profile indexing, and campaign status workflows.',
  },
  {
    year: '2025',
    title: 'Learnova — Core Engine',
    role: 'MERN STACK',
    summary: 'Student records, courses & attendance',
    detail: 'Normalized MongoDB schemas for students, cohorts, attendance logs, and grade reports.',
  },
  {
    year: '2025',
    title: 'Terrax — Trip Planner',
    role: 'NEXT.JS / UI',
    summary: 'Destination catalog & itinerary builder',
    detail: 'Responsive destination pages with interactive day-by-day itinerary state.',
  },
  {
    year: '2025',
    title: 'Foodzy — Order Flow',
    role: 'MERN STACK',
    summary: 'Menu filtering & live cart state',
    detail: 'Fast category filtering, persistent cart updates, and clean order checkout API.',
  },
];

export const EXPERIENCE: ExperienceRow[] = [
  {
    period: 'CURRENT',
    company: 'Web Development Intern',
    role: 'FULL-STACK / WEB',
    summary: 'Building and shipping production web features with the MERN stack and Next.js.',
  },
  {
    period: 'PROJECTS',
    company: 'Independent Builds',
    role: 'MERN & NEXT.JS',
    summary: 'Designed and developed KREVO, Learnova, Terrax, and Foodzy end to end.',
  },
];
