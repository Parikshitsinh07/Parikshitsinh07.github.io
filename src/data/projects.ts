export type ProjectStatus = 'production' | 'showcase' | 'wip' | 'prototype';

export type ProjectCategory =
  | 'Enterprise Application'
  | 'Creative Web Development'
  | 'SaaS Product Concept'
  | 'Creative Technology';

export interface ProjectCaseStudy {
  id: string;
  number: '01' | '02' | '03' | '04';
  title: string;
  category: ProjectCategory;
  categorySlug: 'enterprise' | 'creative-web' | 'saas-concept' | 'creative-tech';
  status: ProjectStatus;
  statusLabel: string;
  summary: string;
  overview: string;
  confidentialNote: string | null;
  problemStatement: string;
  solution: string;
  architecture: string[];
  techStack: string[];
  myRole: string[];
  challenges: string[];
  learnings: string[];
  mockupType: 'etendering' | 'bilaize' | 'salespilot' | 'uniquepicture';
  liveUrl: string | null;
  repoUrl: string | null;
  confidential: boolean;
}

export interface AcademicHighlight {
  id: string;
  title: string;
  context: string;
  stack: string[];
  description: string;
}

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'international-e-tendering-platform',
    number: '01',
    title: 'International E-Tendering Platform',
    category: 'Enterprise Application',
    categorySlug: 'enterprise',
    status: 'production',
    statusLabel: 'Production · Xomic Infotech',
    summary:
      'Enterprise e-tendering microservices and Angular micro-frontends powering public procurement workflows for Kenya and Palestine.',
    overview:
      'Large-scale international e-tendering platforms supporting multi-stage procurement, vendor submissions, bid evaluation workflows, and role-governed approvals across multiple enterprise modules.',
    confidentialNote:
      'Due to enterprise confidentiality, no client screenshots or proprietary data are shown; architecture and engineering patterns are generalized.',
    problemStatement:
      'High-traffic tender listing and evaluation endpoints accumulated N+1 Hibernate/JPA queries (~50 database calls per request) alongside complex legacy edge cases across international procurement rules.',
    solution:
      'Refactored data access with targeted JOIN FETCH and DTO projections in Spring Boot services, streamlined REST API contracts with Angular micro-frontends, and systematically resolved 400+ production bugs and change requests.',
    architecture: [
      'Client',
      'Angular',
      'REST API',
      'Spring Boot',
      'Service Layer',
      'Repository',
      'Database',
    ],
    techStack: [
      'Java',
      'Spring Boot',
      'Angular',
      'REST APIs',
      'Hibernate/JPA',
      'MySQL',
      'Oracle SQL',
      'JUnit',
    ],
    myRole: [
      'Develop and maintain Spring Boot microservices and Angular micro-frontends.',
      'Design and integrate REST APIs with Hibernate/JPA persistence.',
      'Diagnose and resolve 400+ bugs and change requests (CRs) across 1 year.',
      'Optimize MySQL & Oracle SQL queries (~50 to 2 DB calls per request, ~96% reduction).',
    ],
    challenges: [
      'Tracing subtle N+1 query cascades across deeply nested JPA entity relationships.',
      'Safely delivering change requests in an active enterprise codebase without breaking existing tender stages.',
    ],
    learnings: [
      'Always profile SQL roundtrips early—entity convenience graphs hide serious latency.',
      'JUnit coverage and clear service-layer boundaries make complex CRs predictable.',
    ],
    mockupType: 'etendering',
    liveUrl: null,
    repoUrl: null,
    confidential: true,
  },
  {
    id: 'bilaize-creative-website',
    number: '02',
    title: 'Bilaize Creative Website',
    category: 'Creative Web Development',
    categorySlug: 'creative-web',
    status: 'showcase',
    statusLabel: 'Live URL Configurable',
    summary:
      'Expressive, motion-driven creative web experience crafted with React, Vite, CSS, and Framer Motion to blend editorial typography with smooth interactivity.',
    overview:
      'A creative web development showcase exploring fluid scroll choreography, bold visual pacing, and responsive component craft using modern React tooling.',
    confidentialNote: null,
    problemStatement:
      'Standard brochure websites often feel static and forgettable; the goal was to build a snappy, visually memorable web experience that stays lightweight and responsive across mobile and desktop.',
    solution:
      'Engineered modular React + Vite components enhanced with Framer Motion transitions, crisp typographic hierarchy, and careful layout responsiveness.',
    architecture: [
      'Client',
      'React + Vite UI',
      'Framer Motion',
      'Static / CDN Hosting',
    ],
    techStack: ['React', 'Vite', 'JavaScript', 'CSS', 'Framer Motion'],
    myRole: [
      'Designed and built the responsive frontend layout and component architecture.',
      'Implemented smooth Framer Motion micro-interactions and visual pacing.',
      'Tuned Vite bundling and CSS layout behavior for mobile and desktop viewports.',
    ],
    challenges: [
      'Balancing expressive motion with crisp responsiveness on smaller mobile viewports.',
      'Keeping bundle complexity low without sacrificing visual polish.',
    ],
    learnings: [
      'Motion feels premium only when paired with disciplined spacing and typography.',
      'Component modularity speeds up visual iteration dramatically.',
    ],
    mockupType: 'bilaize',
    // Configurable verified URL: set to valid https:// URL when provided
    liveUrl: null,
    repoUrl: null,
    confidential: false,
  },
  {
    id: 'salespilot',
    number: '03',
    title: 'SalesPilot',
    category: 'SaaS Product Concept',
    categorySlug: 'saas-concept',
    status: 'wip',
    statusLabel: 'Concept / Work in Progress',
    summary:
      'A full-stack SaaS product concept for streamlined sales pipeline visibility, structured lead workflows, and modular Angular + Spring Boot microservices.',
    overview:
      'SalesPilot is an ongoing SaaS product concept combining a clean Angular workspace with a Spring Boot microservice backend built for clarity and extensibility.',
    confidentialNote: null,
    problemStatement:
      'Small and growing teams often struggle with bloated CRM interfaces that slow down daily pipeline updates instead of keeping deal stages clear and actionable.',
    solution:
      'Designing a focused Angular client backed by decoupled Spring Boot microservices for pipeline stages, activity logs, and clean RESTful domain boundaries.',
    architecture: [
      'Client',
      'Angular',
      'REST API',
      'Spring Boot',
      'Service Layer',
      'Repository',
      'Database',
    ],
    techStack: ['Angular', 'Spring Boot', 'Microservices'],
    myRole: [
      'Defining domain boundaries and REST API contracts between Angular and Spring Boot.',
      'Prototyping modular service structures for pipeline and activity management.',
      'Designing an uncluttered workflow-first UI.',
    ],
    challenges: [
      'Keeping microservice boundaries practical without over-engineering early product iteration.',
      'Designing extensible pipeline state models that stay intuitive in the UI.',
    ],
    learnings: [
      'Start with crystal-clear domain ownership before splitting services.',
      'Developer ergonomics in API contracts directly accelerates frontend velocity.',
    ],
    mockupType: 'salespilot',
    liveUrl: null,
    repoUrl: null,
    confidential: false,
  },
  {
    id: 'uniquepicture-event-photo-sharing',
    number: '04',
    title: 'UniquePicture / Event Photo Sharing',
    category: 'Creative Technology',
    categorySlug: 'creative-tech',
    status: 'prototype',
    statusLabel: 'Idea / Prototype',
    summary:
      'Real-time event photo sharing prototype combining Angular, Spring Boot, WebSockets, Cloud Storage, and MySQL for instant collaborative event galleries.',
    overview:
      'An exploratory creative-tech prototype reimagining how event guests capture and browse shared moments live without losing high-resolution organization.',
    confidentialNote: null,
    problemStatement:
      'Sharing event photos across chat groups fragments quality and buries moments; attendees need one real-time shared gallery organized per event.',
    solution:
      'Architected a Spring Boot + WebSockets event stream paired with an Angular gallery UI, storing binary media in Cloud Storage while indexing event metadata and permissions in MySQL.',
    architecture: [
      'Client',
      'Angular',
      'REST API / WebSockets',
      'Spring Boot',
      'Service Layer',
      'Cloud Storage + MySQL',
    ],
    techStack: [
      'Java',
      'Spring Boot',
      'Angular',
      'WebSockets',
      'Cloud Storage',
      'MySQL',
    ],
    myRole: [
      'Designed the real-time event gallery flow and WebSocket notification concept.',
      'Planned separation between binary media storage and relational MySQL metadata.',
      'Prototyped the interactive frontend + Spring Boot backend flow.',
    ],
    challenges: [
      'Keeping live gallery updates smooth when multiple attendees upload concurrently.',
      'Separating fast metadata queries from heavy media object delivery.',
    ],
    learnings: [
      'WebSockets paired with pre-signed or decoupled cloud storage keeps API servers lean.',
      'Real-time user experiences rely on optimistic UI feedback and clean error recovery.',
    ],
    mockupType: 'uniquepicture',
    liveUrl: null,
    repoUrl: null,
    confidential: false,
  },
];

export const ACADEMIC_HIGHLIGHTS: AcademicHighlight[] = [
  {
    id: 'placement-system',
    title: 'Placement Management System',
    context: 'Emerging5 Infotech · Gujarat Vidyapith',
    stack: ['Spring Boot', 'REST APIs', 'React', 'Material UI'],
    description:
      'Full-stack placement portal with auth, resume builder, email notifications, status tracking, search, pagination, and downloadable reports.',
  },
  {
    id: 'ebook-store',
    title: 'E-Commerce E-Book Store',
    context: 'Academic Project · MCA',
    stack: ['Java', 'JSP', 'Servlets', 'MySQL'],
    description:
      'Server-rendered Java web storefront supporting catalog browsing, cart state, and order persistence.',
  },
  {
    id: 'notepad-desktop',
    title: 'Notepad Desktop Application',
    context: 'Academic Project · Core Java',
    stack: ['Core Java', 'Swing', 'Applet'],
    description:
      'Classic desktop text editor built with Java Swing components, file I/O dialogs, and keyboard shortcuts.',
  },
];
