import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { PROJECTS, type ProjectCaseStudy } from './data/projects';
import { useActiveSection } from './hooks/useActiveSection';
import { ByteProvider, useByteController } from './hooks/useByteMascot';
import { useReducedMotionPref } from './hooks/useReducedMotionPref';
import { Navbar } from './components/Navbar/Navbar';
import { Hero } from './components/Hero/Hero';
import { AboutSection } from './components/About/AboutSection';
import { SkillsSection } from './components/Skills/SkillsSection';
import { ExperienceSection } from './components/Experience/ExperienceSection';
import { ProjectsSection } from './components/Projects/ProjectsSection';
import { CaseStudyDrawer } from './components/Projects/CaseStudyDrawer';
import { PlaygroundSection } from './components/Playground/PlaygroundSection';
import { LearningSection } from './components/Learning/LearningSection';
import { InterestsSection } from './components/Interests/InterestsSection';
import { ResumeSection } from './components/Resume/ResumeSection';
import { ResumePdfModal } from './components/Resume/ResumePdfModal';
import { ContactSection } from './components/Contact/ContactSection';
import { Footer } from './components/Footer/Footer';
import { ByteFloatingCompanion } from './components/Mascot/ByteFloatingCompanion';

const SECTION_IDS = [
  'top',
  'about',
  'skills',
  'experience',
  'projects',
  'playground',
  'learning',
  'beyond',
  'resume',
  'contact',
];

export function App() {
  const prefersReduced = useReducedMotionPref();
  const activeSection = useActiveSection(SECTION_IDS);
  const byteController = useByteController(activeSection);

  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(null);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [prefilledInquiry, setPrefilledInquiry] = useState<{ subject: string; key: number } | null>(
    null
  );
  const [externalJavaRunKey, setExternalJavaRunKey] = useState(0);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
      }
      if (window.location.hash !== `#${sectionId}`) {
        window.history.replaceState(null, '', sectionId === 'top' ? '#top' : `#${sectionId}`);
      }
    },
    [prefersReduced]
  );

  const handleOpenCaseStudyById = useCallback((projectId: string) => {
    const match = PROJECTS.find((p) => p.id === projectId) ?? PROJECTS[0];
    setActiveProject(match);
  }, []);

  const handlePrevProject = useCallback(() => {
    if (!activeProject) return;
    const idx = PROJECTS.findIndex((p) => p.id === activeProject.id);
    const prevIdx = (idx - 1 + PROJECTS.length) % PROJECTS.length;
    setActiveProject(PROJECTS[prevIdx]);
  }, [activeProject]);

  const handleNextProject = useCallback(() => {
    if (!activeProject) return;
    const idx = PROJECTS.findIndex((p) => p.id === activeProject.id);
    const nextIdx = (idx + 1) % PROJECTS.length;
    setActiveProject(PROJECTS[nextIdx]);
  }, [activeProject]);

  const handleDiscussSystem = useCallback(
    (projectTitle: string) => {
      setPrefilledInquiry((prev) => ({
        subject: `Inquiry regarding ${projectTitle}`,
        key: (prev?.key ?? 0) + 1,
      }));
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  const handleRunPlaygroundJava = useCallback(() => {
    handleNavigate('playground');
    setExternalJavaRunKey((prev) => prev + 1);
  }, [handleNavigate]);

  return (
    <MotionConfig reducedMotion="user">
      <ByteProvider value={byteController}>
        <div className="relative min-h-screen bg-[#0B0B0F] text-[#F8FAFC]">
          {/* Skip Link for Keyboard Accessibility */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#C6FF00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:text-[#0B0B0F]"
          >
            Skip to main content
          </a>

          {/* Soft Film Grain Overlay */}
          <div
            aria-hidden="true"
            className="grain-overlay pointer-events-none fixed inset-0 z-50 opacity-[0.035] mix-blend-overlay"
          />

          <Navbar
            activeSection={activeSection}
            onNavigate={handleNavigate}
            onOpenResumeModal={() => setIsResumeModalOpen(true)}
          />

          <main id="main-content">
            <Hero onNavigate={handleNavigate} onOpenProject={setActiveProject} />
            <AboutSection />
            <SkillsSection />
            <ExperienceSection />
            <ProjectsSection onOpenProject={setActiveProject} />
            <PlaygroundSection
              onOpenProject={setActiveProject}
              onNavigate={handleNavigate}
              externalJavaRunKey={externalJavaRunKey}
            />
            <LearningSection />
            <InterestsSection />
            <ResumeSection onOpenPdfModal={() => setIsResumeModalOpen(true)} />
            <ContactSection prefilledInquiry={prefilledInquiry} />
          </main>

          <Footer onRunPlaygroundJava={handleRunPlaygroundJava} />

          {/* Floating Interactive BYTE Companion */}
          <ByteFloatingCompanion
            onNavigate={handleNavigate}
            onOpenCaseStudy={handleOpenCaseStudyById}
            onRunPlaygroundJava={handleRunPlaygroundJava}
          />

          {/* Focus-Trapped Overlays */}
          <CaseStudyDrawer
            project={activeProject}
            onClose={() => setActiveProject(null)}
            onPrev={handlePrevProject}
            onNext={handleNextProject}
            onDiscussSystem={handleDiscussSystem}
          />

          <ResumePdfModal
            isOpen={isResumeModalOpen}
            onClose={() => setIsResumeModalOpen(false)}
          />
        </div>
      </ByteProvider>
    </MotionConfig>
  );
}

export default App;
