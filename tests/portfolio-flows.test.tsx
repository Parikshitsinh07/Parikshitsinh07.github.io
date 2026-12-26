// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { ContactSection } from '../src/components/Contact/ContactSection';
import { Footer } from '../src/components/Footer/Footer';
import { ByteFloatingCompanion } from '../src/components/Mascot/ByteFloatingCompanion';
import { PlaygroundSection } from '../src/components/Playground/PlaygroundSection';
import { CaseStudyDrawer } from '../src/components/Projects/CaseStudyDrawer';
import { PROJECTS } from '../src/data/projects';
import { ByteProvider, useByteController } from '../src/hooks/useByteMascot';
import { isEmailJsConfigured, sendViaEmailJs } from '../src/lib/emailjs';

function installDomMocks() {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  class MockIntersectionObserver implements IntersectionObserver {
    readonly root: Element | Document | null = null;
    readonly rootMargin = '';
    readonly thresholds: ReadonlyArray<number> = [];
    disconnect = vi.fn();
    observe = vi.fn();
    takeRecords = vi.fn(() => []);
    unobserve = vi.fn();
  }

  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: MockIntersectionObserver,
  });

  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn();
}

function ByteWrapper({ children }: { children: React.ReactNode }) {
  const controller = useByteController('playground');
  return <ByteProvider value={controller}>{children}</ByteProvider>;
}

describe('Portfolio End-to-End Frontend Flows', () => {
  beforeEach(() => {
    installDomMocks();
    window.sessionStorage.setItem('byte_welcomed', '1');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe('1. Interactive Terminal & Live API Request Simulator (PlaygroundSection)', () => {
    it('parses all 9 commands, handles unknown commands, supports history/Tab autocomplete, and fires inline actions', () => {
      const onOpenProject = vi.fn();
      const onNavigate = vi.fn();

      render(
        <ByteWrapper>
          <PlaygroundSection
            onOpenProject={onOpenProject}
            onNavigate={onNavigate}
            externalJavaRunKey={0}
          />
        </ByteWrapper>
      );

      const input = screen.getByLabelText(/visitor@parikshit\.dev:~\$/i) as HTMLInputElement;
      const runButton = screen.getByRole('button', { name: /run terminal command/i });

      // Boot banner visible
      expect(screen.getByText(/PARIKSHIT\.DEV Interactive Shell v2026\.1/i)).toBeInTheDocument();

      // Test Tab autocomplete: "ab" -> "about"
      fireEvent.change(input, { target: { value: 'ab' } });
      fireEvent.keyDown(input, { key: 'Tab' });
      expect(input.value).toBe('about');

      // Execute about
      fireEvent.click(runButton);
      expect(screen.getByText(/Parikshitsinh Vaghela — Java Full Stack Developer/i)).toBeInTheDocument();

      // Execute help, skills, projects, experience, resume, contact, java
      const commands = ['help', 'skills', 'projects', 'experience', 'resume', 'contact', 'java'];
      for (const cmd of commands) {
        fireEvent.change(input, { target: { value: cmd } });
        fireEvent.keyDown(input, { key: 'Enter' });
      }

      expect(screen.getByText(/Available commands:/i)).toBeInTheDocument();
      expect(screen.getByText(/\[PRODUCTION EXPERIENCE\]/i)).toBeInTheDocument();
      expect(screen.getByText(/Xomic Infotech — Software Developer/i)).toBeInTheDocument();
      expect(screen.getByText(/Verified Resume PDF Ready:/i)).toBeInTheDocument();
      expect(screen.getByText(/vaghelaparikshitsinh257@gmail\.com/i)).toBeInTheDocument();
      expect(screen.getByText(/ParikshitPortfolioApplication v2026\.1/i)).toBeInTheDocument();

      // Inline actions from projects / resume / contact
      const caseStudyButtons = screen.getAllByRole('button', { name: /\[Open Case Study\]/i });
      expect(caseStudyButtons).toHaveLength(4);
      fireEvent.click(caseStudyButtons[0]);
      expect(onOpenProject).toHaveBeenCalledWith(PROJECTS[0]);

      fireEvent.click(screen.getByRole('button', { name: /\[Jump to #resume\]/i }));
      expect(onNavigate).toHaveBeenCalledWith('resume');

      fireEvent.click(screen.getByRole('button', { name: /\[Open Contact Form\]/i }));
      expect(onNavigate).toHaveBeenCalledWith('contact');

      // Unknown command error state
      fireEvent.change(input, { target: { value: 'sudo rm -rf' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(screen.getByText(/Command not found: "sudo rm -rf"/i)).toBeInTheDocument();

      // ArrowUp / ArrowDown history navigation
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(input.value).toBe('sudo rm -rf');
      fireEvent.keyDown(input, { key: 'ArrowUp' });
      expect(input.value).toBe('java');
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      expect(input.value).toBe('sudo rm -rf');

      // Clear command resets terminal log
      fireEvent.change(input, { target: { value: 'clear' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      expect(screen.getByText(/Terminal cleared\./i)).toBeInTheDocument();
      expect(screen.queryByText(/Command not found/i)).not.toBeInTheDocument();
    });

    it('executes live API simulator calls, validates JSON body, and recovers via Retry on failure', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              status: 'ok',
              service: 'parikshit-portfolio-api',
              uptimeSeconds: 15,
              timestamp: '2026-12-26T09:50:00.000Z',
              environment: 'test',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              error: { code: 'INTERNAL_ERROR', message: 'Simulated temporary error' },
            }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              status: 'ok',
              action: 'optimize-query-demo',
              simulatedController: 'QueryOptimizationController#inspectBatchFetch',
              latencyMs: 2,
              architectureTrace: ['1. Client -> Angular'],
              result: { beforeQueriesPerRequest: 50, afterQueriesPerRequest: 2 },
              timestamp: '2026-12-26T09:51:00.000Z',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        );

      vi.stubGlobal('fetch', fetchMock);

      render(
        <ByteWrapper>
          <PlaygroundSection
            onOpenProject={vi.fn()}
            onNavigate={vi.fn()}
            externalJavaRunKey={0}
          />
        </ByteWrapper>
      );

      // Initial empty state
      expect(screen.getByText(/No request fired yet/i)).toBeInTheDocument();

      // 1. GET /api/health -> 200 OK
      fireEvent.click(screen.getByRole('button', { name: /Send Request/i }));
      await waitFor(() => {
        expect(screen.getByText('200 OK')).toBeInTheDocument();
      });
      expect(screen.getByText(/parikshit-portfolio-api/i)).toBeInTheDocument();

      // 2. Switch to POST /api/playground/inspect & test invalid JSON validation
      fireEvent.click(screen.getByRole('tab', { name: /POST \/api\/playground\/inspect/i }));
      const jsonTextarea = screen.getByLabelText(/Request JSON Body/i);
      fireEvent.change(jsonTextarea, { target: { value: '{broken-json' } });

      expect(screen.getByRole('alert')).toHaveTextContent(/Invalid JSON syntax/i);
      expect(screen.getByRole('button', { name: /Send Request/i })).toBeDisabled();

      // Restore valid preset & trigger 500 -> Retry -> 200 OK
      fireEvent.click(screen.getByRole('button', { name: 'optimize-query-demo' }));
      expect(screen.getByRole('button', { name: /Send Request/i })).toBeEnabled();

      fireEvent.click(screen.getByRole('button', { name: /Send Request/i }));
      await waitFor(() => {
        expect(screen.getByText('500 ERROR')).toBeInTheDocument();
      });

      const retryBtn = screen.getByRole('button', { name: /Retry/i });
      fireEvent.click(retryBtn);
      await waitFor(() => {
        expect(screen.getByText('200 OK')).toBeInTheDocument();
      });
      expect(screen.getByText(/QueryOptimizationController#inspectBatchFetch/i)).toBeInTheDocument();
    });
  });

  describe('2. Contact Form Validation, Loading, Error/Retry & Success Flows', () => {
    it('validates fields client-side, focuses first invalid input, and updates character counter', () => {
      render(
        <ByteWrapper>
          <ContactSection />
        </ByteWrapper>
      );

      const nameInput = screen.getByLabelText(/^Name/i);
      const emailInput = screen.getByRole('textbox', { name: /^Email/i });
      const subjectInput = screen.getByLabelText(/^Subject/i);
      const messageInput = screen.getByLabelText(/^Message/i);

      expect(screen.getByText('0 / 2000')).toBeInTheDocument();

      fireEvent.change(nameInput, { target: { value: 'A' } });
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
      fireEvent.change(subjectInput, { target: { value: 'Hi' } });
      fireEvent.change(messageInput, { target: { value: 'Short' } });
      expect(screen.getByText('5 / 2000')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

      expect(screen.getByText(/Name must be at least 2 characters\./i)).toBeInTheDocument();
      expect(screen.getByText(/Please enter a valid email address\./i)).toBeInTheDocument();
      expect(screen.getByText(/Subject must be at least 3 characters\./i)).toBeInTheDocument();
      expect(screen.getByText(/Message must be at least 10 characters\./i)).toBeInTheDocument();
      expect(nameInput).toHaveAttribute('aria-invalid', 'true');
      expect(document.activeElement).toBe(nameInput);
    });

    it('shows loading state, handles 429/network error while preserving input, and succeeds on Retry', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              error: {
                code: 'RATE_LIMITED',
                message: 'Too many messages sent recently.',
              },
            }),
            { status: 429, headers: { 'Content-Type': 'application/json' } }
          )
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              status: 'received',
              referenceId: '550e8400-e29b-41d4-a716-446655440000',
              receivedAt: '2026-12-26T09:55:00.000Z',
              emailSent: false,
              message:
                'Your message has been saved to the portfolio inbox. Reference ID: 550e8400-e29b-41d4-a716-446655440000.',
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } }
          )
        );

      vi.stubGlobal('fetch', fetchMock);

      render(
        <ByteWrapper>
          <ContactSection />
        </ByteWrapper>
      );

      fireEvent.change(screen.getByLabelText(/^Name/i), { target: { value: 'Alex Rivera' } });
      fireEvent.change(screen.getByRole('textbox', { name: /^Email/i }), {
        target: { value: 'alex@company.com' },
      });
      fireEvent.change(screen.getByLabelText(/^Subject/i), { target: { value: 'Java Backend Role' } });
      fireEvent.change(screen.getByLabelText(/^Message/i), {
        target: { value: 'Interested in discussing your Spring Boot & SQL optimization work.' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/vaghelaparikshitsinh257@gmail\.com/i);
      });

      // Draft preserved after error
      expect((screen.getByLabelText(/Name/i) as HTMLInputElement).value).toBe('Alex Rivera');

      // Retry succeeds with 201 Created
      fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
      await waitFor(() => {
        expect(screen.getByText(/Message delivered!/i)).toBeInTheDocument();
      });
      expect(screen.getByText('550e8400-e29b-41d4-a716-446655440000')).toBeInTheDocument();
      expect(screen.getByText(/Saved to portfolio inbox/i)).toBeInTheDocument();

      // Reset for another message
      fireEvent.click(screen.getByRole('button', { name: /Send another message/i }));
      expect((screen.getByLabelText(/Name/i) as HTMLInputElement).value).toBe('');
    });
  });

  describe('3. Case Study Drawer Navigation & End-to-End Integration', () => {
    it('opens Project 01, displays confidentiality note & 9 sections, loops Prev/Next, and closes on Escape', () => {
      const onClose = vi.fn();
      const onPrev = vi.fn();
      const onNext = vi.fn();
      const onDiscussSystem = vi.fn();

      render(
        <CaseStudyDrawer
          project={PROJECTS[0]}
          onClose={onClose}
          onPrev={onPrev}
          onNext={onNext}
          onDiscussSystem={onDiscussSystem}
        />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(within(dialog).getByText('International E-Tendering Platform')).toBeInTheDocument();
      expect(within(dialog).getByText(/Due to enterprise confidentiality/i)).toBeInTheDocument();
      expect(within(dialog).getByText('Private Enterprise Repo')).toBeInTheDocument();
      expect(within(dialog).getByText('Service Layer')).toBeInTheDocument();

      fireEvent.click(within(dialog).getByRole('button', { name: /Next project/i }));
      expect(onNext).toHaveBeenCalledTimes(1);

      fireEvent.click(within(dialog).getByRole('button', { name: /Previous project/i }));
      expect(onPrev).toHaveBeenCalledTimes(1);

      fireEvent.click(within(dialog).getByRole('button', { name: /Discuss Similar System/i }));
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onDiscussSystem).toHaveBeenCalledWith('International E-Tendering Platform');

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(2);
    });

    it('navigates between projects and prefills contact subject in full App', () => {
      render(<App />);

      const inspectButtons = screen.getAllByRole('button', { name: /Inspect Case Study/i });
      expect(inspectButtons).toHaveLength(4);
      fireEvent.click(inspectButtons[0]);

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByText('PROJECT 01')).toBeInTheDocument();

      fireEvent.click(within(dialog).getByRole('button', { name: /Next project/i }));
      expect(within(screen.getByRole('dialog')).getByText('PROJECT 02')).toBeInTheDocument();
      expect(within(screen.getByRole('dialog')).getByText('Bilaize Creative Website')).toBeInTheDocument();

      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Previous project/i }));
      expect(within(screen.getByRole('dialog')).getByText('PROJECT 01')).toBeInTheDocument();

      fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Discuss Similar System/i }));
      const subjectInput = screen.getByLabelText(/Subject/i) as HTMLInputElement;
      expect(subjectInput.value).toBe('Inquiry regarding International E-Tendering Platform');
    });
  });

  describe('4. Footer 5-Click BYTE Easter Egg & BYTE Assistant Panel', () => {
    it('shows click counter 1-4, unlocks Easter egg on click 5, and triggers Playground java command', async () => {
      const onRunPlaygroundJava = vi.fn();
      vi.useFakeTimers();

      render(<Footer onRunPlaygroundJava={onRunPlaygroundJava} />);

      const trigger = screen.getByRole('button', { name: /Mini BYTE mascot easter egg trigger/i });

      for (let i = 1; i <= 4; i++) {
        vi.advanceTimersByTime(250);
        fireEvent.click(trigger);
        expect(screen.getByText(`Wait... why are you poking me? (${i}/5)`)).toBeInTheDocument();
      }

      vi.advanceTimersByTime(250);
      fireEvent.click(trigger);
      expect(
        screen.getByText(/Achievement Unlocked: Curious Recruiter \/ Dev!/i)
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Run 'java' in Playground/i }));
      expect(onRunPlaygroundJava).toHaveBeenCalledTimes(1);

      vi.useRealTimers();
      fireEvent.click(screen.getByRole('button', { name: /Dismiss easter egg message/i }));
      await waitFor(() => {
        expect(screen.queryByText(/Achievement Unlocked/i)).not.toBeInTheDocument();
      });
    });

    it('opens BYTE scripted assistant panel and retains focus inside dialog when selecting Q&A chips', () => {
      vi.useFakeTimers();
      render(
        <ByteWrapper>
          <ByteFloatingCompanion
            onNavigate={vi.fn()}
            onOpenCaseStudy={vi.fn()}
            onRunPlaygroundJava={vi.fn()}
          />
        </ByteWrapper>
      );

      const fab = screen.getByRole('button', { name: /Open BYTE Portfolio Guide/i });
      fireEvent.click(fab);

      const dialog = screen.getByRole('dialog', { name: /BYTE Portfolio Guide/i });
      expect(dialog).toBeInTheDocument();

      // Let the initial open-dialog focus trap timer (20ms) settle first
      vi.advanceTimersByTime(30);

      const chip = within(dialog).getByRole('button', { name: 'Who is Parikshit?' });
      chip.focus();
      fireEvent.click(chip);
      expect(document.activeElement).toBe(chip);

      vi.advanceTimersByTime(50);
      expect(document.activeElement).toBe(chip);
      vi.useRealTimers();
    });
  });

  describe('5. EmailJS Serverless Contact Client', () => {
    it('detects missing config and sends directly via EmailJS REST API when configured', async () => {
      expect(isEmailJsConfigured({ serviceId: '', templateId: 't1', publicKey: 'p1' })).toBe(false);
      expect(isEmailJsConfigured({ serviceId: 'svc_1', templateId: 'tpl_1', publicKey: 'pub_1' })).toBe(
        true
      );

      const fetchMock = vi.fn().mockResolvedValueOnce(new Response('OK', { status: 200 }));
      vi.stubGlobal('fetch', fetchMock);

      const res = await sendViaEmailJs(
        {
          name: 'Alex Rivera',
          email: 'alex@company.com',
          subject: 'Backend Role',
          message: 'Loved your Spring Boot SQL query optimization writeup.',
        },
        { serviceId: 'svc_1', templateId: 'tpl_1', publicKey: 'pub_1' }
      );

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.emailjs.com/api/v1.0/email/send');
      expect(res.data.emailSent).toBe(true);
      expect(res.data.referenceId).toMatch(/^EJS-/);
    });

    it('surfaces EmailJS API error cleanly without faking success', async () => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response('Invalid template ID', { status: 400 }));
      vi.stubGlobal('fetch', fetchMock);

      await expect(
        sendViaEmailJs(
          {
            name: 'Alex Rivera',
            email: 'alex@company.com',
            subject: 'Backend Role',
            message: 'Loved your Spring Boot SQL query optimization writeup.',
          },
          { serviceId: 'svc_1', templateId: 'bad_tpl', publicKey: 'pub_1' }
        )
      ).rejects.toMatchObject({
        status: 400,
        code: 'EMAILJS_ERROR',
      });
    });
  });
});
