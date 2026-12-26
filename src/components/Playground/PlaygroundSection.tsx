import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Play, RotateCcw, Send, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { PROJECTS, type ProjectCaseStudy } from '../../data/projects';
import { SKILLS } from '../../data/skills';
import { EXPERIENCES } from '../../data/experience';
import { useByteMascot } from '../../hooks/useByteMascot';
import { ApiClientError, apiClient, type PlaygroundAction } from '../../lib/api';

interface PlaygroundSectionProps {
  onOpenProject: (project: ProjectCaseStudy) => void;
  onNavigate: (sectionId: string) => void;
  externalJavaRunKey: number;
}

interface TerminalEntry {
  id: string;
  command?: string;
  lines: Array<{
    text: string;
    tone?: 'normal' | 'lime' | 'purple' | 'muted' | 'error';
    action?: {
      label: string;
      onClick: () => void;
    };
    href?: {
      label: string;
      url: string;
      download?: string;
    };
  }>;
}

const TERMINAL_COMMANDS = [
  'help',
  'about',
  'skills',
  'projects',
  'experience',
  'resume',
  'contact',
  'java',
  'clear',
] as const;

type EndpointId = 'health' | 'projects' | 'inspect';

const INSPECT_PRESETS: Record<
  PlaygroundAction,
  { label: string; body: string }
> = {
  'optimize-query-demo': {
    label: 'optimize-query-demo',
    body: JSON.stringify(
      {
        action: 'optimize-query-demo',
        payload: { module: 'tender-listing' },
      },
      null,
      2
    ),
  },
  'ping-architecture': {
    label: 'ping-architecture',
    body: JSON.stringify(
      {
        action: 'ping-architecture',
        payload: { platform: 'international-e-tendering' },
      },
      null,
      2
    ),
  },
  'java-stack-check': {
    label: 'java-stack-check',
    body: JSON.stringify(
      {
        action: 'java-stack-check',
        payload: { runtime: 'Java + Spring Boot' },
      },
      null,
      2
    ),
  },
};

export function PlaygroundSection({
  onOpenProject,
  onNavigate,
  externalJavaRunKey,
}: PlaygroundSectionProps) {
  const { say } = useByteMascot();

  // Terminal state
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 'boot-1',
      lines: [
        { text: 'PARIKSHIT.DEV Interactive Shell v2026.1', tone: 'lime' },
        { text: "Type 'help' or tap a quick command chip below to inspect Parikshit's stack.", tone: 'muted' },
      ],
    },
  ]);
  const terminalInputRef = useRef<HTMLInputElement>(null);
  const terminalScrollRef = useRef<HTMLDivElement>(null);

  // API Simulator state
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointId>('health');
  const [requestBody, setRequestBody] = useState<string>(INSPECT_PRESETS['optimize-query-demo'].body);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState<{
    status: number;
    ok: boolean;
    clientLatencyMs: number;
    serverLatencyMs?: number;
    body: unknown;
    errorMessage?: string;
    staticPreview?: boolean;
  } | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    const el = terminalScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  const executeCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    const cmd = trimmed.toLowerCase();

    setHistory((prev) => [trimmed, ...prev].slice(0, 30));
    setHistoryIdx(-1);

    if (cmd === 'clear') {
      setEntries([
        {
          id: `cleared-${Date.now()}`,
          lines: [{ text: "Terminal cleared. Type 'help' to see available commands.", tone: 'muted' }],
        },
      ]);
      setInput('');
      return;
    }

    const id = `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let lines: TerminalEntry['lines'] = [];

    switch (cmd) {
      case 'help':
        lines = [
          { text: 'Available commands:', tone: 'lime' },
          { text: '  about       -> Bio, location, MCA & core tagline' },
          { text: '  skills      -> Production stack vs Currently Exploring' },
          { text: '  projects    -> 4 featured projects with Case Study shortcuts' },
          { text: '  experience  -> Xomic Infotech & Emerging5 Infotech highlights' },
          { text: '  resume      -> Resume summary & PDF download shortcut' },
          { text: '  contact     -> Verified email, GitHub & LinkedIn' },
          { text: '  java        -> Spring Boot console banner & engineering stats' },
          { text: '  clear       -> Clear terminal output' },
        ];
        break;

      case 'about':
        lines = [
          { text: `${PROFILE.name} — ${PROFILE.role}`, tone: 'lime' },
          { text: `Location: ${PROFILE.location}` },
          { text: `Education: ${PROFILE.education.degree} · ${PROFILE.education.institution} (CGPA: ${PROFILE.education.cgpa})` },
          { text: `Tagline: "${PROFILE.taglines.core}"`, tone: 'purple' },
        ];
        break;

      case 'skills': {
        const prod = SKILLS.filter((s) => s.tier === 'production').map((s) => s.name);
        const learn = SKILLS.filter((s) => s.tier === 'learning').map((s) => s.name);
        lines = [
          { text: '[PRODUCTION EXPERIENCE]', tone: 'lime' },
          { text: `  ${prod.join(' · ')}` },
          { text: '[CURRENTLY LEARNING & EXPLORING]', tone: 'purple' },
          { text: `  ${learn.join(' · ')}` },
        ];
        break;
      }

      case 'projects':
        lines = [
          { text: 'Featured Projects (click to inspect):', tone: 'lime' },
          ...PROJECTS.map((proj) => ({
            text: `  [${proj.number}] ${proj.title} (${proj.statusLabel})`,
            action: {
              label: 'Open Case Study',
              onClick: () => onOpenProject(proj),
            },
          })),
        ];
        break;

      case 'experience':
        lines = [
          { text: 'Professional Experience:', tone: 'lime' },
          ...EXPERIENCES.flatMap((exp) => [
            { text: `  • ${exp.company} — ${exp.role} (${exp.period})`, tone: 'purple' as const },
            { text: `    ${exp.highlights[0]}` },
          ]),
        ];
        break;

      case 'resume':
        lines = [
          { text: 'Verified Resume PDF Ready:', tone: 'lime' },
          {
            text: `  File: ${PROFILE.resumeFileName}`,
            href: {
              label: 'Download PDF',
              url: PROFILE.resumePdfUrl,
              download: PROFILE.resumeFileName,
            },
          },
          {
            text: '  Sections: Summary, Experience, Skills, Academic Projects, MCA (7.1), Achievements',
            action: {
              label: 'Jump to #resume',
              onClick: () => onNavigate('resume'),
            },
          },
        ];
        break;

      case 'contact':
        lines = [
          { text: 'Verified Contact Channels:', tone: 'lime' },
          { text: `  Email:    ${PROFILE.email}` },
          { text: `  GitHub:   ${PROFILE.githubHandle}` },
          {
            text: `  LinkedIn: ${PROFILE.linkedinHandle}`,
            action: {
              label: 'Open Contact Form',
              onClick: () => onNavigate('contact'),
            },
          },
        ];
        break;

      case 'java':
        lines = [
          { text: "  .   ____          _            __ _ _", tone: 'lime' },
          { text: " /\\\\ / ___'_ __ _ _(_)_ __  __ _ \\ \\ \\ \\", tone: 'lime' },
          { text: "( ( )\\___ | '_ | '_| | '_ \\/ _` | \\ \\ \\ \\", tone: 'lime' },
          { text: " \\\\/  ___)| |_)| | | | | | (_| |  ) ) ) )", tone: 'lime' },
          { text: "  '  |____| .__|_|_|_| |_|\\__, | / / / /", tone: 'lime' },
          { text: " =========|_|==============|___/=/_/_/_/", tone: 'lime' },
          { text: ' :: Spring Boot :: Running ParikshitPortfolioApplication v2026.1', tone: 'purple' },
          { text: ' -> Impact: 400+ Bugs/CRs Resolved · ~50 -> 2 SQL Queries/Req (~96% reduction)' },
        ];
        say('Spring Boot console booted cleanly!', 'happy', 3500);
        break;

      default:
        lines = [
          {
            text: `Command not found: "${trimmed}". Type 'help' to see available commands.`,
            tone: 'error',
          },
        ];
    }

    setEntries((prev) => [...prev, { id, command: trimmed, lines }]);
    setInput('');
  };

  // Triggered when Footer BYTE 5-click Easter Egg runs 'java'
  useEffect(() => {
    if (externalJavaRunKey > 0) {
      executeCommand('java');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalJavaRunKey]);

  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const prefix = input.trim().toLowerCase();
      if (!prefix) return;
      const match = TERMINAL_COMMANDS.find((c) => c.startsWith(prefix));
      if (match) setInput(match);
    }
  };

  // Validate JSON live when POST inspect selected
  const handleBodyChange = (val: string) => {
    setRequestBody(val);
    try {
      JSON.parse(val);
      setJsonError(null);
    } catch {
      setJsonError('Invalid JSON syntax. Please fix braces or quotes before sending.');
    }
  };

  const handleSendRequest = async () => {
    if (selectedEndpoint === 'inspect') {
      try {
        JSON.parse(requestBody);
        setJsonError(null);
      } catch {
        setJsonError('Invalid JSON syntax. Please fix braces or quotes before sending.');
        return;
      }
    }

    setIsLoading(true);
    const startedAt = performance.now();
    try {
      if (selectedEndpoint === 'health') {
        const res = await apiClient.getHealth();
        setApiResponse({
          status: res.status,
          ok: true,
          clientLatencyMs: res.clientLatencyMs,
          body: res.data,
        });
        say('200 OK! Clean payload.', 'happy', 3500);
      } else if (selectedEndpoint === 'projects') {
        const res = await apiClient.getProjects();
        setApiResponse({
          status: res.status,
          ok: true,
          clientLatencyMs: res.clientLatencyMs,
          body: res.data,
        });
        say('200 OK! Clean payload.', 'happy', 3500);
      } else {
        const parsed = JSON.parse(requestBody);
        const res = await apiClient.inspectPlayground(parsed);
        setApiResponse({
          status: res.status,
          ok: true,
          clientLatencyMs: res.clientLatencyMs,
          serverLatencyMs: res.data.latencyMs,
          body: res.data,
        });
        say('200 OK! Clean payload.', 'happy', 3500);
      }
    } catch (err) {
      const elapsedMs = Math.max(1, Math.round(performance.now() - startedAt));
      if (err instanceof ApiClientError && err.code === 'STATIC_HOST_NO_API') {
        const previewBody =
          selectedEndpoint === 'health'
            ? {
                mode: 'static-github-pages-preview',
                note: 'No live Express backend attached. Run locally or set VITE_API_BASE_URL for live server metrics.',
                service: 'parikshit-portfolio-static',
                status: 'ok',
                timestamp: new Date().toISOString(),
              }
            : selectedEndpoint === 'projects'
              ? {
                  mode: 'static-github-pages-preview',
                  count: PROJECTS.length,
                  projects: PROJECTS.map((p) => ({
                    id: p.id,
                    number: p.number,
                    title: p.title,
                    category: p.category,
                    status: p.status,
                    statusLabel: p.statusLabel,
                    techStack: p.techStack,
                  })),
                }
              : (() => {
                  let parsed: { action?: string; payload?: unknown } = {};
                  try {
                    parsed = JSON.parse(requestBody) as { action?: string; payload?: unknown };
                  } catch {
                    // already validated above
                  }
                  const action = parsed.action ?? 'optimize-query-demo';
                  return {
                    mode: 'static-github-pages-preview',
                    note: 'Simulated trace on static GitHub Pages. Connect Express backend via VITE_API_BASE_URL for live API execution.',
                    action,
                    architectureTrace: [
                      '1. Client -> Static GitHub Pages UI',
                      '2. Expected Pipeline -> Angular/React -> REST API -> Spring Boot -> Service Layer -> Repository -> MySQL/Oracle',
                    ],
                    echoPayload: parsed.payload ?? null,
                  };
                })();
        setApiResponse({
          status: 200,
          ok: true,
          staticPreview: true,
          clientLatencyMs: elapsedMs,
          body: previewBody,
        });
        say('Static GitHub Pages preview loaded!', 'curious', 3200);
      } else if (err instanceof ApiClientError) {
        setApiResponse({
          status: err.status,
          ok: false,
          clientLatencyMs: elapsedMs,
          body: err.rawBody ?? { error: { code: err.code, message: err.message, details: err.details } },
          errorMessage: err.message,
        });
        say('Whoa, 4xx/5xx detected!', 'alert', 3800);
      } else {
        setApiResponse({
          status: 0,
          ok: false,
          clientLatencyMs: elapsedMs,
          body: { error: { code: 'NETWORK_ERROR', message: 'Failed to connect to API.' } },
          errorMessage: 'Failed to connect to API.',
        });
        say('Whoa, 4xx/5xx detected!', 'alert', 3800);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyJson = async () => {
    if (!apiResponse) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(apiResponse.body, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setCopiedJson(false);
    }
  };

  const endpointMeta = {
    health: { method: 'GET', path: '/api/health' },
    projects: { method: 'GET', path: '/api/projects' },
    inspect: { method: 'POST', path: '/api/playground/inspect' },
  }[selectedEndpoint];

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[#101014] py-20 md:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-12 h-80 w-80 rounded-full bg-[#8B5CF6]/12 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
          05 // INTERACTIVE LAB
        </p>
        <h2
          id="playground-heading"
          className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl"
        >
          Welcome to my dev playground.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          Type terminal commands or fire real HTTP requests against the Express backend powering
          this site.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* A. Interactive Command-Parser Terminal */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0B0B0F] shadow-2xl lg:col-span-6">
            {/* Mac-style Window Chrome */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#16161D] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#EF4444]/85" aria-hidden="true" />
                <span className="h-3 w-3 rounded-full bg-[#F59E0B]/85" aria-hidden="true" />
                <span className="h-3 w-3 rounded-full bg-[#22C55E]/85" aria-hidden="true" />
                <span className="ml-2 font-mono text-xs text-[#94A3B8]">
                  parikshit@dev: ~/portfolio
                </span>
              </div>
              <button
                type="button"
                onClick={() => executeCommand('clear')}
                aria-label="Clear terminal output"
                className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#94A3B8] hover:border-[#C6FF00]/40 hover:text-[#F8FAFC]"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>

            {/* Quick Command Chips */}
            <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] bg-[#101014] px-4 py-2.5">
              {TERMINAL_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => executeCommand(cmd)}
                  className="rounded-full border border-white/10 bg-[#16161D] px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Terminal Output Area */}
            <div
              ref={terminalScrollRef}
              onClick={() => terminalInputRef.current?.focus()}
              aria-live="polite"
              className="h-[310px] cursor-text space-y-3 overflow-y-auto p-4 font-mono text-xs leading-relaxed"
            >
              {entries.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  {entry.command && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[#C6FF00]">visitor@parikshit.dev:~$</span>
                      <span className="text-[#F8FAFC]">{entry.command}</span>
                    </div>
                  )}
                  {entry.lines.map((line, i) => {
                    const toneClass =
                      line.tone === 'lime'
                        ? 'text-[#C6FF00] font-semibold'
                        : line.tone === 'purple'
                          ? 'text-[#A78BFA]'
                          : line.tone === 'muted'
                            ? 'text-[#94A3B8]'
                            : line.tone === 'error'
                              ? 'text-[#F87171]'
                              : 'text-[#CBD5E1]';
                    return (
                      <div key={i} className={`flex flex-wrap items-center gap-2 whitespace-pre-wrap ${toneClass}`}>
                        <span>{line.text}</span>
                        {line.href && (
                          <a
                            href={line.href.url}
                            download={line.href.download}
                            onClick={(e) => e.stopPropagation()}
                            className="rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/10 px-2 py-0.5 text-[10px] font-semibold text-[#C6FF00] hover:bg-[#C6FF00] hover:text-[#0B0B0F]"
                          >
                            [{line.href.label}]
                          </a>
                        )}
                        {line.action && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              line.action?.onClick();
                            }}
                            className="rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/10 px-2 py-0.5 text-[10px] font-semibold text-[#C6FF00] hover:bg-[#C6FF00] hover:text-[#0B0B0F]"
                          >
                            [{line.action.label}]
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Input Prompt */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(input);
              }}
              className="flex items-center gap-2 border-t border-white/[0.08] bg-[#16161D]/70 px-4 py-3 font-mono text-xs"
            >
              <TerminalIcon className="h-3.5 w-3.5 shrink-0 text-[#C6FF00]" aria-hidden="true" />
              <label htmlFor="playground-terminal-input" className="shrink-0 text-[#C6FF00]">
                visitor@parikshit.dev:~$
              </label>
              <input
                id="playground-terminal-input"
                ref={terminalInputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTerminalKeyDown}
                placeholder="Type a command (Tab to autocomplete)..."
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Run terminal command"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C6FF00] text-[#0B0B0F]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* B. Live API Request Simulator */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#16161D] p-5 shadow-2xl sm:p-6 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Live API Request Simulator
                </h3>
                <span className="rounded-full border border-[#22C55E]/35 bg-[#22C55E]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#4ADE80]">
                  Express /api/*
                </span>
              </div>

              {/* Endpoint Selector Pills */}
              <div
                role="tablist"
                aria-label="Select API endpoint"
                className="mt-4 flex flex-wrap gap-2"
              >
                {[
                  { id: 'health' as const, label: 'GET /api/health' },
                  { id: 'projects' as const, label: 'GET /api/projects' },
                  { id: 'inspect' as const, label: 'POST /api/playground/inspect' },
                ].map((ep) => {
                  const active = selectedEndpoint === ep.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedEndpoint(ep.id);
                        setJsonError(null);
                      }}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-[#C6FF00] text-[#0B0B0F]'
                          : 'border border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45'
                      }`}
                    >
                      {ep.label}
                    </button>
                  );
                })}
              </div>

              {/* Method + URL Bar + Send Button */}
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#0B0B0F] px-3.5 py-2.5 font-mono text-xs">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                      endpointMeta.method === 'POST'
                        ? 'bg-[#8B5CF6]/25 text-[#A78BFA]'
                        : 'bg-[#22C55E]/20 text-[#4ADE80]'
                    }`}
                  >
                    {endpointMeta.method}
                  </span>
                  <span className="truncate text-[#F8FAFC]">{endpointMeta.path}</span>
                </div>

                <button
                  type="button"
                  onClick={handleSendRequest}
                  disabled={isLoading || (selectedEndpoint === 'inspect' && Boolean(jsonError))}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#C6FF00] px-5 py-2 text-xs font-semibold text-[#0B0B0F] transition-all hover:scale-[1.02] hover:shadow-lime-sm disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isLoading ? 'Executing...' : 'Send Request'}</span>
                </button>
              </div>

              {/* Optional Editable JSON Request Body for POST /api/playground/inspect */}
              {selectedEndpoint === 'inspect' && (
                <div className="mt-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="inspect-json-body"
                      className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]"
                    >
                      Request JSON Body (Presets):
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(INSPECT_PRESETS) as PlaygroundAction[]).map((presetKey) => (
                        <button
                          key={presetKey}
                          type="button"
                          onClick={() => {
                            setRequestBody(INSPECT_PRESETS[presetKey].body);
                            setJsonError(null);
                          }}
                          className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#A78BFA] hover:bg-[#8B5CF6]/25"
                        >
                          {INSPECT_PRESETS[presetKey].label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    id="inspect-json-body"
                    rows={4}
                    value={requestBody}
                    onChange={(e) => handleBodyChange(e.target.value)}
                    spellCheck={false}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0B0F] p-3 font-mono text-xs text-[#F8FAFC] focus:border-[#C6FF00]/60 focus:outline-none"
                  />
                  {jsonError && (
                    <p role="alert" className="font-mono text-xs text-[#F87171]">
                      {jsonError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Response Panel */}
            <div
              aria-live="polite"
              className="mt-5 flex-1 rounded-2xl border border-white/10 bg-[#0B0B0F] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  {isLoading ? (
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-[#CBD5E1]">
                      Executing...
                    </span>
                  ) : apiResponse ? (
                    <>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                          apiResponse.staticPreview
                            ? 'bg-[#8B5CF6]/20 text-[#A78BFA]'
                            : apiResponse.ok
                              ? 'bg-[#22C55E]/20 text-[#4ADE80]'
                              : 'bg-[#EF4444]/20 text-[#F87171]'
                        }`}
                      >
                        {apiResponse.staticPreview
                          ? 'STATIC PREVIEW'
                          : apiResponse.status > 0
                            ? `${apiResponse.status} ${apiResponse.ok ? 'OK' : 'ERROR'}`
                            : 'NETWORK ERR'}
                      </span>
                      {apiResponse.clientLatencyMs > 0 && (
                        <span className="font-mono text-[11px] text-[#94A3B8]">
                          {apiResponse.clientLatencyMs} ms roundtrip
                        </span>
                      )}
                      {typeof apiResponse.serverLatencyMs === 'number' && (
                        <span className="font-mono text-[11px] text-[#A78BFA]">
                          ({apiResponse.serverLatencyMs} ms server)
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="font-mono text-xs text-[#94A3B8]">No request fired yet</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {apiResponse && !apiResponse.ok && (
                    <button
                      type="button"
                      onClick={handleSendRequest}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F87171]/40 bg-[#EF4444]/10 px-2.5 py-1 font-mono text-[11px] text-[#F87171] hover:bg-[#EF4444]/20"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  )}
                  {apiResponse && (
                    <button
                      type="button"
                      onClick={handleCopyJson}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#16161D] px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1] hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
                    >
                      {copiedJson ? (
                        <>
                          <Check className="h-3 w-3 text-[#4ADE80]" aria-hidden="true" />
                          <span className="text-[#4ADE80]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy JSON</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isLoading ? (
                <div className="mt-4 space-y-2" aria-label="Loading response">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-white/10" />
                  <div className="h-4 w-5/6 animate-pulse rounded bg-white/10" />
                </div>
              ) : apiResponse ? (
                <pre className="mt-3 max-h-[220px] overflow-auto font-mono text-[11.5px] leading-relaxed text-[#CBD5E1]">
                  <code>{JSON.stringify(apiResponse.body, null, 2)}</code>
                </pre>
              ) : (
                <p className="mt-6 text-center font-mono text-xs text-[#94A3B8]">
                  Click <span className="text-[#C6FF00]">Send Request</span> to execute a live call
                  against the Express backend.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
