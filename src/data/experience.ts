export interface ExperienceItem {
  id: string;
  company: string;
  location: string;
  role: string;
  period: string;
  isCurrent: boolean;
  badge: string;
  highlights: string[];
  stack: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'xomic-infotech',
    company: 'Xomic Infotech',
    location: 'Ahmedabad',
    role: 'Software Developer — Full Stack Java',
    period: 'Mar 2025 – Present',
    isCurrent: true,
    badge: 'Employee of the Quarter',
    highlights: [
      'Developing and maintaining Spring Boot microservices and Angular micro-frontends for two international e-tendering platforms serving Kenya and Palestine.',
      'Designing and consuming REST APIs backed by Hibernate/JPA relational persistence.',
      'Resolved 400+ bugs and change requests (CRs) over 1 year, strengthening production stability.',
      'Optimized MySQL and Oracle SQL queries, cutting database calls per request from ~50 to 2 (~96% reduction).',
      'Writing JUnit unit tests, refactoring legacy code paths, and shipping in Agile/Scrum sprints.',
    ],
    stack: ['Java', 'Spring Boot', 'Angular', 'REST APIs', 'Hibernate/JPA', 'MySQL', 'Oracle SQL', 'JUnit'],
  },
  {
    id: 'emerging5-infotech',
    company: 'Emerging5 Infotech',
    location: 'Ahmedabad',
    role: 'Intern — Full Stack Developer (Java + React)',
    period: 'Jun 2024 – Jan 2025',
    isCurrent: false,
    badge: 'Full Stack Internship',
    highlights: [
      'Built a Placement Management System for Gujarat Vidyapith using Spring Boot REST APIs and React with Material UI.',
      'Implemented user authentication & authorization, student resume builder, and automated email notifications.',
      'Delivered application status tracking, search, pagination, and downloadable placement reports.',
    ],
    stack: ['Java', 'Spring Boot', 'REST APIs', 'React', 'Material UI', 'MySQL'],
  },
];

export const QUERY_OPTIMIZATION_SNIPPET = `@Service
@Transactional(readOnly = true)
public class TenderQueryService {

  // Eliminated N+1 loop (~50 queries -> 2 targeted queries)
  public Page<TenderListDto> fetchActiveTenders(Pageable pageable) {
    List<TenderEntity> tenders = tenderRepo.findWithStagesAndOrg(pageable);
    Map<Long, Long> bidCounts = bidRepo.countGroupedByTenderIds(extractIds(tenders));
    return mapToProjectedDtoPage(tenders, bidCounts, pageable);
  }
}`;
