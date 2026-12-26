export type LearningStatus = 'Deepening' | 'Practicing' | 'Exploring';

export interface LearningTopic {
  id: string;
  title: string;
  status: LearningStatus;
  why: string;
  currentFocus: string;
}

export const LEARNING_FILTERS: Array<'All' | LearningStatus> = [
  'All',
  'Deepening',
  'Practicing',
  'Exploring',
];

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: 'advanced-java',
    title: 'Advanced Java (17 / 21 / 25 features)',
    status: 'Deepening',
    why: 'Writing cleaner, more expressive, and higher-throughput backend services with modern Java.',
    currentFocus: 'Records, pattern matching, sealed types & Virtual Threads',
  },
  {
    id: 'spring-boot-best-practices',
    title: 'Spring Boot Best Practices',
    status: 'Deepening',
    why: 'Moving beyond "it works" toward maintainable service boundaries, observability, and resilient error handling.',
    currentFocus: 'DTO projections, transactional boundaries & clean testing',
  },
  {
    id: 'spring-security',
    title: 'Spring Security',
    status: 'Deepening',
    why: 'Understanding filter chains, JWT/stateless auth, and fine-grained authorization deeply.',
    currentFocus: 'SecurityFilterChain internals & role/permission modeling',
  },
  {
    id: 'system-design',
    title: 'System Design',
    status: 'Deepening',
    why: 'Building the intuition needed to take greater ownership of backend architecture.',
    currentFocus: 'Caching tradeoffs, database indexing & API rate limiting',
  },
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    status: 'Practicing',
    why: 'Sharpening algorithmic thinking and time/space complexity instincts for problem solving.',
    currentFocus: 'Trees, graphs, sliding window & clean Java implementations',
  },
  {
    id: 'scalable-backend',
    title: 'Scalable Backend Systems',
    status: 'Practicing',
    why: 'Preparing to design services that stay fast and predictable under real load.',
    currentFocus: 'Connection pooling, query plans & async decoupling',
  },
  {
    id: 'microservices-patterns',
    title: 'Microservices Architecture Patterns',
    status: 'Exploring',
    why: 'Understanding how distributed services handle failures, retries, and eventual consistency.',
    currentFocus: 'Circuit breakers, outbox pattern & service contracts',
  },
  {
    id: 'redis',
    title: 'Redis',
    status: 'Exploring',
    why: 'Seeing how in-memory caching and TTL patterns complement relational SQL databases.',
    currentFocus: 'Cache-aside patterns & rate-limiter primitives',
  },
  {
    id: 'kafka',
    title: 'Apache Kafka',
    status: 'Exploring',
    why: 'Learning event-driven architectures where services react asynchronously without tight coupling.',
    currentFocus: 'Topics, partitions, consumer groups & Spring Kafka basics',
  },
];
