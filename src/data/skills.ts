export type SkillCategory =
  | 'All'
  | 'Backend'
  | 'Database'
  | 'Frontend'
  | 'Tools & Engineering'
  | 'Currently Learning';

export type SkillTier = 'production' | 'learning';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'All' | 'Currently Learning'> | 'Currently Learning';
  tier: SkillTier;
  context: string;
  ecosystemLayer: 'client' | 'service' | 'data' | 'tooling';
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'All',
  'Backend',
  'Database',
  'Frontend',
  'Tools & Engineering',
  'Currently Learning',
];

export const SKILLS: SkillItem[] = [
  // Production Experience — Backend
  {
    id: 'java',
    name: 'Java (Core Java, OOP)',
    category: 'Backend',
    tier: 'production',
    context: 'Primary language across enterprise e-tendering services, academic apps, and clean OOP design.',
    ecosystemLayer: 'service',
  },
  {
    id: 'spring-boot',
    name: 'Spring Boot',
    category: 'Backend',
    tier: 'production',
    context: 'Used daily at Xomic Infotech for microservices and previously at Emerging5 Infotech for REST APIs.',
    ecosystemLayer: 'service',
  },
  {
    id: 'spring-mvc',
    name: 'Spring MVC',
    category: 'Backend',
    tier: 'production',
    context: 'Controller routing, request validation, DTO mapping, and structured exception handling.',
    ecosystemLayer: 'service',
  },
  {
    id: 'spring-security',
    name: 'Spring Security',
    category: 'Backend',
    tier: 'production',
    context: 'Implemented authentication, role-based authorization, and protected API endpoints.',
    ecosystemLayer: 'service',
  },
  {
    id: 'rest-apis',
    name: 'REST APIs',
    category: 'Backend',
    tier: 'production',
    context: 'Designed, documented, and integrated RESTful endpoints between Spring Boot and Angular/React.',
    ecosystemLayer: 'service',
  },
  {
    id: 'microservices',
    name: 'Microservices',
    category: 'Backend',
    tier: 'production',
    context: 'Developing and maintaining modular Spring Boot services for international e-tendering workflows.',
    ecosystemLayer: 'service',
  },
  {
    id: 'hibernate-jpa',
    name: 'Hibernate / JPA',
    category: 'Backend',
    tier: 'production',
    context: 'Used across Xomic Infotech e-tendering microservices for relational persistence and query tuning.',
    ecosystemLayer: 'data',
  },

  // Production Experience — Database
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'Database',
    tier: 'production',
    context: 'Relational schema design, indexing, and query optimization in production and full-stack apps.',
    ecosystemLayer: 'data',
  },
  {
    id: 'oracle',
    name: 'Oracle SQL',
    category: 'Database',
    tier: 'production',
    context: 'Enterprise SQL troubleshooting and query tuning for international e-tendering modules.',
    ecosystemLayer: 'data',
  },
  {
    id: 'sql',
    name: 'SQL & Query Optimization',
    category: 'Database',
    tier: 'production',
    context: 'Cut database roundtrips per request from ~50 to 2 (~96% reduction) by fixing N+1 queries.',
    ecosystemLayer: 'data',
  },
  {
    id: 'db-integration',
    name: 'Database Integration',
    category: 'Database',
    tier: 'production',
    context: 'Connecting Java service layers reliably to transactional relational databases.',
    ecosystemLayer: 'data',
  },

  // Production Experience — Frontend
  {
    id: 'angular',
    name: 'Angular',
    category: 'Frontend',
    tier: 'production',
    context: 'Building and maintaining enterprise micro-frontends integrated with Spring Boot APIs.',
    ecosystemLayer: 'client',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Frontend',
    tier: 'production',
    context: 'Strongly-typed frontend models, services, and UI state across Angular and React projects.',
    ecosystemLayer: 'client',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    tier: 'production',
    context: 'Interactive DOM logic, async API integration, and creative web development.',
    ecosystemLayer: 'client',
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    tier: 'production',
    context: 'Built the Placement Management System UI during internship and Bilaize Creative Website.',
    ecosystemLayer: 'client',
  },
  {
    id: 'material-ui',
    name: 'Material UI',
    category: 'Frontend',
    tier: 'production',
    context: 'Used with React to craft structured dashboards, tables, search, and pagination flows.',
    ecosystemLayer: 'client',
  },
  {
    id: 'html-css',
    name: 'HTML / CSS',
    category: 'Frontend',
    tier: 'production',
    context: 'Semantic markup, responsive layouts, custom styling, and motion-driven web experiences.',
    ecosystemLayer: 'client',
  },

  // Production Experience — Tools & Engineering
  {
    id: 'git',
    name: 'Git / GitHub / GitLab',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'Branching workflows, merge reviews, and daily team collaboration across repositories.',
    ecosystemLayer: 'tooling',
  },
  {
    id: 'docker',
    name: 'Docker (Basic)',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'Foundational containerization concepts for consistent local & service environments.',
    ecosystemLayer: 'tooling',
  },
  {
    id: 'junit',
    name: 'JUnit',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'Writing unit tests to verify service business logic and prevent regressions across CRs.',
    ecosystemLayer: 'tooling',
  },
  {
    id: 'debugging',
    name: 'Debugging & Root-Cause Analysis',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'Resolved 400+ production bugs and change requests across complex multi-module workflows.',
    ecosystemLayer: 'tooling',
  },
  {
    id: 'api-integration',
    name: 'API Integration',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'End-to-end contract wiring between frontend consumers and Spring Boot backend services.',
    ecosystemLayer: 'tooling',
  },
  {
    id: 'agile',
    name: 'Agile / Scrum',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'Iterative sprint delivery, ticket triage, change-request execution, and team standups.',
    ecosystemLayer: 'tooling',
  },
  {
    id: 'ai-assisted',
    name: 'AI-Assisted Dev (Claude, ChatGPT)',
    category: 'Tools & Engineering',
    tier: 'production',
    context: 'Thoughtfully accelerating exploration, test scaffolding, and debugging without skipping review.',
    ecosystemLayer: 'tooling',
  },

  // Currently Learning & Exploring
  {
    id: 'adv-microservices',
    name: 'Advanced Microservices Architecture',
    category: 'Currently Learning',
    tier: 'learning',
    context: 'Exploring resilient service boundaries, inter-service contracts, and fault isolation.',
    ecosystemLayer: 'service',
  },
  {
    id: 'kafka',
    name: 'Apache Kafka',
    category: 'Currently Learning',
    tier: 'learning',
    context: 'Learning event-driven messaging, async pipelines, and decoupled producer/consumer patterns.',
    ecosystemLayer: 'service',
  },
  {
    id: 'redis',
    name: 'Redis',
    category: 'Currently Learning',
    tier: 'learning',
    context: 'Exploring distributed caching strategies to reduce repetitive read pressure on databases.',
    ecosystemLayer: 'data',
  },
  {
    id: 'virtual-threads',
    name: 'Java Virtual Threads (21+)',
    category: 'Currently Learning',
    tier: 'learning',
    context: 'Studying Project Loom lightweight concurrency and modern Java 17 / 21 / 25 features.',
    ecosystemLayer: 'service',
  },
  {
    id: 'scalable-systems',
    name: 'Scalable Backend Systems',
    category: 'Currently Learning',
    tier: 'learning',
    context: 'Practicing system design tradeoffs, bottleneck profiling, and high-throughput API design.',
    ecosystemLayer: 'service',
  },
  {
    id: 'cloud-native',
    name: 'Cloud-Native Development',
    category: 'Currently Learning',
    tier: 'learning',
    context: 'Deepening understanding of containerized deployments, observability, and stateless services.',
    ecosystemLayer: 'tooling',
  },
];
