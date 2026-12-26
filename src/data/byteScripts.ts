export interface ByteQAChip {
  id: string;
  question: string;
  answer: string;
  actionLabel: string;
  actionType: 'scroll' | 'case-study' | 'playground-java';
  target: string;
}

export const BYTE_SECTION_HINTS: Record<string, string> = {
  top: 'Java is my superpower.',
  about: 'Java is my superpower.',
  skills: 'No fake percentages here—only real tools.',
  experience: '400+ bugs squashed. ~50 queries down to 2!',
  projects: 'Wanna see what I built? Click any card!',
  playground: 'Try typing `java` or firing a live API call!',
  learning: 'Always leveling up—never claiming mastery.',
  beyond: 'Cameras, layouts & weekend prototypes live here.',
  resume: 'Recruiter detected. Resume incoming.',
  contact: "Your next great idea might start with one message.",
};

export const BYTE_QA_CHIPS: ByteQAChip[] = [
  {
    id: 'who',
    question: 'Who is Parikshit?',
    answer:
      'Parikshitsinh Vaghela is a Java Full Stack Developer (~2 years experience) from Ahmedabad, India. He holds an MCA from Gujarat Vidyapith (CGPA 7.1) and builds enterprise systems at Xomic Infotech.',
    actionLabel: 'Jump to About',
    actionType: 'scroll',
    target: 'about',
  },
  {
    id: 'stack',
    question: "What's his core stack?",
    answer:
      'Core production stack: Java, Spring Boot microservices, Spring MVC & Security, REST APIs, Hibernate/JPA, MySQL, Oracle SQL, Angular, TypeScript, React, and JUnit.',
    actionLabel: 'Explore Skills',
    actionType: 'scroll',
    target: 'skills',
  },
  {
    id: 'impact',
    question: 'Best backend impact?',
    answer:
      'At Xomic Infotech (Kenya & Palestine e-tendering platforms), he resolved 400+ bugs/CRs and optimized SQL/JPA queries—cutting DB calls per request from ~50 down to 2 (~96% reduction).',
    actionLabel: 'View Case Study',
    actionType: 'case-study',
    target: 'international-e-tendering-platform',
  },
  {
    id: 'hire',
    question: 'How can I hire/contact him?',
    answer:
      'You can email vaghelaparikshitsinh257@gmail.com, grab his PDF resume, or send a direct message via the Contact form below.',
    actionLabel: 'Go to Contact',
    actionType: 'scroll',
    target: 'contact',
  },
];
