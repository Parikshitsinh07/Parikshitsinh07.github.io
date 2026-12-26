export interface InterestItem {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  colSpan: string;
  visualType: 'photography' | 'design' | 'tech' | 'sideprojects' | 'storytelling';
}

export const INTERESTS: InterestItem[] = [
  {
    id: 'photography',
    title: 'Photography',
    eyebrow: 'VISUAL FRAME',
    description:
      'Chasing geometry, natural light, and candid street perspectives—framing details the way good UI frames attention.',
    colSpan: 'md:col-span-3',
    visualType: 'photography',
  },
  {
    id: 'creative-design',
    title: 'Creative Website Design',
    eyebrow: 'UI EXPERIMENTATION',
    description:
      'Playing with editorial typography, dark-mode contrast, and subtle Framer Motion choreography that feels tactile.',
    colSpan: 'md:col-span-3',
    visualType: 'design',
  },
  {
    id: 'exploring-tech',
    title: 'Exploring New Technology',
    eyebrow: 'CURIOSITY RADAR',
    description:
      'Testing new backend patterns, Java releases, and AI-assisted developer workflows to stay sharp.',
    colSpan: 'md:col-span-2',
    visualType: 'tech',
  },
  {
    id: 'side-projects',
    title: 'Building Side Projects',
    eyebrow: 'WEEKEND LAB',
    description:
      'Turning practical ideas like SalesPilot and UniquePicture into interactive prototypes from scratch.',
    colSpan: 'md:col-span-2',
    visualType: 'sideprojects',
  },
  {
    id: 'visual-storytelling',
    title: 'Visual Storytelling',
    eyebrow: 'CLARITY BY DESIGN',
    description:
      'Translating complex backend architecture and multi-layer flows into clean visuals anyone can follow.',
    colSpan: 'md:col-span-2',
    visualType: 'storytelling',
  },
];
