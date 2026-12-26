export interface PersonalityCardItem {
  id: string;
  title: string;
  description: string;
  tag: string;
}

export interface TimelineNode {
  id: string;
  period: string;
  title: string;
  subtitle: string;
  summary: string;
  badge: string;
}

export interface QuickStat {
  label: string;
  value: string;
  detail: string;
}

export const PROFILE = {
  name: 'Parikshitsinh Vaghela',
  shortName: 'Parikshit',
  brand: 'PARIKSHIT.DEV',
  role: 'Java Full Stack Developer',
  location: 'Ahmedabad, Gujarat, India',
  availability: 'Open to Backend / Full Stack Opportunities',
  email: 'vaghelaparikshitsinh257@gmail.com',
  phone: '+91 8469133412',
  githubUrl: 'https://github.com/Parikshitsinh07',
  githubHandle: 'github.com/Parikshitsinh07',
  linkedinUrl: 'https://linkedin.com/in/parikshitsinh257',
  linkedinHandle: 'linkedin.com/in/parikshitsinh257',
  resumePdfUrl: `${
    typeof import.meta.env !== 'undefined' && import.meta.env.BASE_URL
      ? import.meta.env.BASE_URL
      : '/'
  }resume/Parikshitsinh_Vaghela_Resume.pdf`,
  resumeFileName: 'Parikshitsinh_Vaghela_Resume.pdf',
  taglines: {
    core: 'Building cool things. Solving real problems. Shipping better code.',
    alternative: 'Backend brain. Full-stack hands. Creative soul.',
    craft: 'Code is my craft. Ideas are my playground.',
  },
  professionalDescription:
    'I am a Java Full Stack Developer with around 2 years of professional experience, primarily focused on Java and Spring Boot backend development. I work on enterprise e-tendering applications, developing new features, maintaining existing modules, integrating APIs, and resolving complex bugs. I enjoy understanding how systems work, solving practical engineering problems, and building reliable applications.',
  careerObjective:
    'To grow as a strong backend engineer, deepen my expertise in Spring Boot and microservices, take greater ownership of system architecture and features, and build scalable, reliable software that solves real-world problems.',
  education: {
    degree: 'Master of Computer Applications (MCA)',
    institution: 'Gujarat Vidyapith',
    cgpa: '7.1',
  },
  achievements: [
    'Employee of the Quarter — Xomic Infotech',
    'Odoo Combat 2024 Finalist — Top 150 teams out of 3,200+ (top ~5%)',
    'Participant — Inter University West Zone Debate Competition',
  ],
  quickStats: [
    {
      value: '~2 Years',
      label: 'Professional Experience',
      detail: 'Jun 2024 – Present',
    },
    {
      value: '400+',
      label: 'Bugs & CRs Resolved',
      detail: 'Xomic Infotech',
    },
    {
      value: '~96%',
      label: 'DB Call Reduction',
      detail: '~50 → 2 calls/req',
    },
  ] satisfies QuickStat[],
  journeyNodes: [
    {
      id: 'mca',
      period: 'Education',
      title: 'MCA · Gujarat Vidyapith',
      subtitle: 'CGPA: 7.1',
      badge: 'Odoo Combat 2024 Finalist',
      summary:
        'Built academic Java, JSP, Servlets, and Swing desktop apps; finished Top 150 out of 3,200+ teams at Odoo Combat 2024 and competed in Inter University West Zone Debate.',
    },
    {
      id: 'emerging5',
      period: 'Jun 2024 – Jan 2025',
      title: 'Emerging5 Infotech',
      subtitle: 'Intern — Full Stack Developer (Java + React)',
      badge: 'Spring Boot + React',
      summary:
        'Built a Placement Management System for Gujarat Vidyapith featuring auth, resume builder, email notifications, search, pagination, and downloadable reports.',
    },
    {
      id: 'xomic',
      period: 'Mar 2025 – Present',
      title: 'Xomic Infotech, Ahmedabad',
      subtitle: 'Software Developer — Full Stack Java',
      badge: 'Employee of the Quarter',
      summary:
        'Developing Spring Boot microservices and Angular micro-frontends for international e-tendering platforms serving Kenya and Palestine.',
    },
  ] satisfies TimelineNode[],
  personalityCards: [
    {
      id: 'mindset',
      title: 'Developer Mindset',
      tag: 'ARCHITECTURE',
      description: 'Systems thinking, clean API contracts, and methodical root-cause debugging.',
    },
    {
      id: 'curiosity',
      title: 'Creative Curiosity',
      tag: 'CRAFT',
      description: 'Blending backend rigor with expressive, tactile, human-friendly web interfaces.',
    },
    {
      id: 'problem-solving',
      title: 'Problem-Solving',
      tag: 'OPTIMIZATION',
      description: 'Turning bottlenecks like ~50 DB calls/request into 2 targeted queries.',
    },
    {
      id: 'learning',
      title: 'Continuous Learning',
      tag: 'GROWTH',
      description: 'Exploring Java 21/25, Kafka, Redis, and scalable backend patterns every week.',
    },
    {
      id: 'useful-things',
      title: 'Building Useful Things',
      tag: 'DELIVERY',
      description: 'Shipping reliable software that real teams and users depend on daily.',
    },
  ] satisfies PersonalityCardItem[],
} as const;

export const HERO_SPRING_SNIPPET = `@RestController
@RequestMapping("/api/tenders")
public class TenderController {

  private final TenderService tenderService;

  @GetMapping("/{id}/summary")
  public ResponseEntity<TenderSummary> getSummary(@PathVariable Long id) {
    return ResponseEntity.ok(tenderService.findOptimizedSummary(id));
  }
}`;
