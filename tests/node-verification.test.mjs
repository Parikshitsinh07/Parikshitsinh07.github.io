import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { describe } from 'node:test';
import { fileURLToPath } from 'node:url';

import { FEATURED_PROJECTS } from '../server/data/projects.ts';
import { createContactRepository, initDatabase } from '../server/db.ts';
import { BYTE_QA_CHIPS, BYTE_SECTION_HINTS } from '../src/data/byteScripts.ts';
import { EXPERIENCES, QUERY_OPTIMIZATION_SNIPPET } from '../src/data/experience.ts';
import { INTERESTS } from '../src/data/interests.ts';
import { LEARNING_FILTERS, LEARNING_TOPICS } from '../src/data/learning.ts';
import { HERO_SPRING_SNIPPET, PROFILE } from '../src/data/profile.ts';
import { ACADEMIC_HIGHLIGHTS, PROJECTS } from '../src/data/projects.ts';
import { SKILL_CATEGORIES, SKILLS } from '../src/data/skills.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function collectFiles(dirRel, extensions) {
  const results = [];
  const startDir = path.join(ROOT_DIR, dirRel);
  if (!fs.existsSync(startDir)) return results;

  const stack = [startDir];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
        results.push(fullPath);
      }
    }
  }
  return results.sort();
}

describe('1. Backend SQLite Persistence & Rate-Limit Queries (server/db.ts)', () => {
  test('creates contact_submissions schema and idx_contact_ip_created index in :memory:', () => {
    const db = initDatabase(':memory:');
    try {
      const tableInfo = db
        .prepare("PRAGMA table_info('contact_submissions')")
        .all()
        .map((col) => col.name);

      assert.deepEqual(tableInfo, [
        'id',
        'name',
        'email',
        'subject',
        'message',
        'created_at',
        'email_sent',
        'ip_hash',
      ]);

      const indexes = db
        .prepare("PRAGMA index_list('contact_submissions')")
        .all()
        .map((idx) => idx.name);
      assert.ok(
        indexes.includes('idx_contact_ip_created'),
        'Expected idx_contact_ip_created index to exist'
      );
    } finally {
      db.close();
    }
  });

  test('insertSubmission persists fields, enforces primary key uniqueness, and queries sliding window accurately', () => {
    const db = initDatabase(':memory:');
    const repo = createContactRepository(db);

    try {
      assert.equal(repo.countRecentByIpHash('hash-a', '2026-01-01T00:00:00.000Z'), 0);
      assert.equal(repo.getOldestRecentTimestamp('hash-a', '2026-01-01T00:00:00.000Z'), null);

      repo.insertSubmission({
        id: '11111111-1111-4111-8111-111111111111',
        name: 'Alex Rivera',
        email: 'alex@example.com',
        subject: 'Backend Opportunity',
        message: 'Testing SQLite persistence for portfolio contact submissions.',
        createdAt: '2026-12-26T09:00:00.000Z',
        emailSent: false,
        ipHash: 'hash-a',
      });

      repo.insertSubmission({
        id: '22222222-2222-4222-8222-222222222222',
        name: 'Sam Patel',
        email: 'sam@example.com',
        subject: 'Spring Boot Question',
        message: 'Second submission inside window with emailSent=true.',
        createdAt: '2026-12-26T09:10:00.000Z',
        emailSent: true,
        ipHash: 'hash-a',
      });

      repo.insertSubmission({
        id: '33333333-3333-4333-8333-333333333333',
        name: 'Other Visitor',
        email: 'other@example.com',
        subject: 'Different IP',
        message: 'Submission from another IP hash should not affect hash-a.',
        createdAt: '2026-12-26T09:12:00.000Z',
        emailSent: false,
        ipHash: 'hash-b',
      });

      assert.equal(repo.countRecentByIpHash('hash-a', '2026-12-26T09:00:00.000Z'), 2);
      assert.equal(repo.countRecentByIpHash('hash-a', '2026-12-26T09:05:00.000Z'), 1);
      assert.equal(repo.countRecentByIpHash('hash-b', '2026-12-26T09:00:00.000Z'), 1);

      assert.equal(
        repo.getOldestRecentTimestamp('hash-a', '2026-12-26T09:00:00.000Z'),
        '2026-12-26T09:00:00.000Z'
      );

      const savedRow = db
        .prepare('SELECT email_sent, email FROM contact_submissions WHERE id = ?')
        .get('22222222-2222-4222-8222-222222222222');
      assert.equal(savedRow.email_sent, 1);
      assert.equal(savedRow.email, 'sam@example.com');

      assert.throws(() => {
        repo.insertSubmission({
          id: '11111111-1111-4111-8111-111111111111',
          name: 'Duplicate',
          email: 'dup@example.com',
          subject: 'Duplicate ID',
          message: 'Should fail primary key constraint cleanly.',
          createdAt: '2026-12-26T09:15:00.000Z',
          emailSent: false,
          ipHash: 'hash-a',
        });
      });
    } finally {
      db.close();
    }
  });

  test('auto-creates parent directory and persists submissions across DB close/reopen', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-qa-db-'));
    const dbPath = path.join(tmpDir, 'nested', 'portfolio.db');

    try {
      const db1 = initDatabase(dbPath);
      const repo1 = createContactRepository(db1);
      repo1.insertSubmission({
        id: '44444444-4444-4444-8444-444444444444',
        name: 'Persistent User',
        email: 'persist@example.com',
        subject: 'Reload Persistence',
        message: 'Verifying file-backed SQLite survives process restarts.',
        createdAt: '2026-12-26T09:20:00.000Z',
        emailSent: false,
        ipHash: 'hash-persist',
      });
      db1.close();

      assert.ok(fs.existsSync(dbPath), 'Expected nested SQLite DB file to be created');

      const db2 = initDatabase(dbPath);
      const repo2 = createContactRepository(db2);
      assert.equal(repo2.countRecentByIpHash('hash-persist', '2026-12-26T09:00:00.000Z'), 1);
      db2.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('2. Backend & Frontend Data Parity and Resume Integrity', () => {
  test('server/data/projects.ts and src/data/projects.ts define the exact 4 verified projects', () => {
    assert.equal(FEATURED_PROJECTS.length, 4);
    assert.equal(PROJECTS.length, 4);

    for (let i = 0; i < 4; i++) {
      const serverProj = FEATURED_PROJECTS[i];
      const clientProj = PROJECTS[i];

      assert.equal(clientProj.id, serverProj.id);
      assert.equal(clientProj.number, serverProj.number);
      assert.equal(clientProj.title, serverProj.title);
      assert.equal(clientProj.category, serverProj.category);
      assert.equal(clientProj.categorySlug, serverProj.categorySlug);
      assert.equal(clientProj.status, serverProj.status);
      assert.equal(clientProj.statusLabel, serverProj.statusLabel);
      assert.deepEqual(clientProj.techStack, serverProj.techStack);
      assert.equal(clientProj.liveUrl, serverProj.liveUrl);
      assert.equal(clientProj.repoUrl, serverProj.repoUrl);
      assert.equal(clientProj.confidential, serverProj.confidential);

      // Required case study fields
      assert.ok(clientProj.overview.length > 20);
      assert.ok(clientProj.problemStatement.length > 20);
      assert.ok(clientProj.solution.length > 20);
      assert.ok(clientProj.architecture.length >= 4);
      assert.ok(clientProj.myRole.length >= 2);
      assert.ok(clientProj.challenges.length >= 2);
      assert.ok(clientProj.learnings.length >= 2);
    }

    assert.equal(PROJECTS[0].confidential, true);
    assert.ok(PROJECTS[0].confidentialNote?.includes('confidentiality'));
    assert.equal(PROJECTS[1].id, 'bilaize-creative-website');
    assert.equal(PROJECTS[1].liveUrl, null);
    assert.equal(PROJECTS[2].status, 'wip');
    assert.equal(PROJECTS[3].status, 'prototype');

    assert.equal(ACADEMIC_HIGHLIGHTS.length, 3);
    assert.equal(ACADEMIC_HIGHLIGHTS[0].title, 'Placement Management System');
  });

  test('src/data/profile.ts contains strictly verified personal, education, and achievement facts', () => {
    assert.equal(PROFILE.name, 'Parikshitsinh Vaghela');
    assert.equal(PROFILE.role, 'Java Full Stack Developer');
    assert.equal(PROFILE.location, 'Ahmedabad, Gujarat, India');
    assert.equal(PROFILE.email, 'vaghelaparikshitsinh257@gmail.com');
    assert.equal(PROFILE.phone, '+91 8469133412');
    assert.equal(PROFILE.githubUrl, 'https://github.com/Parikshitsinh07');
    assert.equal(PROFILE.linkedinUrl, 'https://linkedin.com/in/parikshitsinh257');
    assert.equal(PROFILE.resumePdfUrl, '/resume/Parikshitsinh_Vaghela_Resume.pdf');

    assert.equal(PROFILE.education.degree, 'Master of Computer Applications (MCA)');
    assert.equal(PROFILE.education.institution, 'Gujarat Vidyapith');
    assert.equal(PROFILE.education.cgpa, '7.1');

    assert.equal(PROFILE.achievements.length, 3);
    assert.ok(PROFILE.achievements.some((a) => a.includes('Employee of the Quarter')));
    assert.ok(PROFILE.achievements.some((a) => a.includes('Odoo Combat 2024')));
    assert.ok(PROFILE.achievements.some((a) => a.includes('Debate Competition')));

    assert.equal(PROFILE.quickStats.length, 3);
    assert.equal(PROFILE.journeyNodes.length, 3);
    assert.equal(PROFILE.personalityCards.length, 5);
    assert.ok(HERO_SPRING_SNIPPET.includes('@RestController'));
  });

  test('src/data/skills.ts separates Production vs Learning with zero fake proficiency scores', () => {
    assert.deepEqual(SKILL_CATEGORIES, [
      'All',
      'Backend',
      'Database',
      'Frontend',
      'Tools & Engineering',
      'Currently Learning',
    ]);

    const production = SKILLS.filter((s) => s.tier === 'production');
    const learning = SKILLS.filter((s) => s.tier === 'learning');

    assert.ok(production.length >= 20);
    assert.ok(learning.length >= 5);

    for (const skill of SKILLS) {
      assert.equal('percentage' in skill, false, `Unexpected percentage on ${skill.id}`);
      assert.equal('rating' in skill, false, `Unexpected rating on ${skill.id}`);
      assert.equal('score' in skill, false, `Unexpected score on ${skill.id}`);
      assert.ok(skill.context.length > 15, `Missing qualitative context on ${skill.id}`);
      assert.doesNotMatch(skill.name, /\d+%/, `Skill name must not contain percentage: ${skill.name}`);
    }
  });

  test('src/data/experience.ts, learning.ts, interests.ts, and byteScripts.ts match specifications', () => {
    assert.equal(EXPERIENCES.length, 2);
    assert.equal(EXPERIENCES[0].company, 'Xomic Infotech');
    assert.equal(EXPERIENCES[0].period, 'Mar 2025 – Present');
    assert.equal(EXPERIENCES[0].isCurrent, true);
    assert.ok(EXPERIENCES[0].highlights.some((h) => h.includes('Kenya') && h.includes('Palestine')));
    assert.ok(EXPERIENCES[0].highlights.some((h) => h.includes('400+')));
    assert.ok(EXPERIENCES[0].highlights.some((h) => h.includes('~50 to 2')));

    assert.equal(EXPERIENCES[1].company, 'Emerging5 Infotech');
    assert.equal(EXPERIENCES[1].period, 'Jun 2024 – Jan 2025');
    assert.equal(EXPERIENCES[1].isCurrent, false);
    assert.ok(QUERY_OPTIMIZATION_SNIPPET.includes('@Transactional(readOnly = true)'));

    assert.deepEqual(LEARNING_FILTERS, ['All', 'Deepening', 'Practicing', 'Exploring']);
    assert.ok(LEARNING_TOPICS.some((t) => t.status === 'Deepening'));
    assert.ok(LEARNING_TOPICS.some((t) => t.status === 'Practicing'));
    assert.ok(LEARNING_TOPICS.some((t) => t.status === 'Exploring'));

    assert.equal(INTERESTS.length, 5);
    assert.deepEqual(
      INTERESTS.map((i) => i.title),
      [
        'Photography',
        'Creative Website Design',
        'Exploring New Technology',
        'Building Side Projects',
        'Visual Storytelling',
      ]
    );

    const expectedHintKeys = [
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
    for (const key of expectedHintKeys) {
      assert.ok(typeof BYTE_SECTION_HINTS[key] === 'string' && BYTE_SECTION_HINTS[key].length > 0);
    }

    assert.equal(BYTE_QA_CHIPS.length, 4);
    assert.ok(BYTE_QA_CHIPS.some((c) => c.actionType === 'case-study'));
  });
});

describe('3. Resume PDF Asset Verification', () => {
  test('public/resume/Parikshitsinh_Vaghela_Resume.pdf exists and has a valid %PDF- header', () => {
    const pdfPath = path.join(ROOT_DIR, 'public/resume/Parikshitsinh_Vaghela_Resume.pdf');
    assert.ok(fs.existsSync(pdfPath), 'Resume PDF file must exist');

    const buf = fs.readFileSync(pdfPath);
    assert.ok(buf.byteLength > 1024, 'Resume PDF file must not be empty/truncated');
    assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-', 'Invalid PDF magic bytes');
    assert.ok(
      buf.toString('latin1').includes('Parikshitsinh Vaghela'),
      'Expected Resume PDF metadata to reference Parikshitsinh Vaghela'
    );
  });
});

describe('4. Static Contract, Accessibility, Hygiene & Syntax Verification', () => {
  test('accessibility landmarks, reduced motion, skip link, and ARIA attributes are present', () => {
    const appSrc = readProjectFile('src/App.tsx');
    const navbarSrc = readProjectFile('src/components/Navbar/Navbar.tsx');
    const drawerSrc = readProjectFile('src/components/Projects/CaseStudyDrawer.tsx');
    const modalSrc = readProjectFile('src/components/Resume/ResumePdfModal.tsx');
    const contactSrc = readProjectFile('src/components/Contact/ContactSection.tsx');
    const footerSrc = readProjectFile('src/components/Footer/Footer.tsx');
    const byteSrc = readProjectFile('src/components/Mascot/ByteFloatingCompanion.tsx');
    const cssSrc = readProjectFile('src/styles/index.css');

    assert.ok(appSrc.includes('<MotionConfig reducedMotion="user">'));
    assert.ok(appSrc.includes('href="#main-content"'));
    assert.ok(appSrc.includes('<main id="main-content">'));
    assert.ok(cssSrc.includes('@media (prefers-reduced-motion: reduce)'));

    assert.ok(navbarSrc.includes('<header'));
    assert.ok(navbarSrc.includes('aria-label="Primary"'));
    assert.ok(footerSrc.includes('<footer'));

    assert.ok(drawerSrc.includes('aria-modal="true"'));
    assert.ok(modalSrc.includes('aria-modal="true"'));
    assert.ok(byteSrc.includes('aria-modal="true"'));
    assert.ok(byteSrc.includes('aria-live="polite"'));
    assert.ok(contactSrc.includes('aria-invalid='));
    assert.ok(contactSrc.includes('role="alert"'));
    assert.ok(contactSrc.includes('aria-live="polite"'));
  });

  test('API routes, client endpoints, terminal commands, and Easter egg match contract & UX spec', () => {
    const serverApp = readProjectFile('server/app.ts');
    const serverContact = readProjectFile('server/routes/contact.ts');
    const serverPlayground = readProjectFile('server/routes/playground.ts');
    const apiClient = readProjectFile('src/lib/api.ts');
    const playgroundUi = readProjectFile('src/components/Playground/PlaygroundSection.tsx');
    const footerUi = readProjectFile('src/components/Footer/Footer.tsx');

    // Endpoints wired on both server and client
    assert.ok(serverApp.includes('"/api/health"') && apiClient.includes("'/api/health'"));
    assert.ok(serverApp.includes('"/api/projects"') && apiClient.includes('/api/projects'));
    assert.ok(
      serverApp.includes('"/api/playground"') &&
        serverPlayground.includes('"/inspect"') &&
        apiClient.includes("'/api/playground/inspect'")
    );
    assert.ok(serverApp.includes('"/api/contact"') && apiClient.includes("'/api/contact'"));
    assert.ok(serverApp.includes('"/resume"'));

    // Contact validation bounds parity
    assert.ok(serverContact.includes('.min(2,') && serverContact.includes('.max(100,'));
    assert.ok(serverContact.includes('.min(3,') && serverContact.includes('.max(150,'));
    assert.ok(serverContact.includes('.min(10,') && serverContact.includes('.max(2000,'));

    // All 9 terminal commands present
    for (const cmd of [
      "'help'",
      "'about'",
      "'skills'",
      "'projects'",
      "'experience'",
      "'resume'",
      "'contact'",
      "'java'",
      "'clear'",
    ]) {
      assert.ok(playgroundUi.includes(cmd), `Expected terminal command ${cmd}`);
    }

    // 5-click footer Easter egg
    assert.ok(footerUi.includes('if (next >= 5)'));
    assert.ok(footerUi.includes('Achievement Unlocked'));
  });

  test('code hygiene: no dead href="#", all target="_blank" have rel="noopener", and no hardcoded secrets', () => {
    const allFiles = [
      ...collectFiles('src', ['.ts', '.tsx']),
      ...collectFiles('server', ['.ts']),
    ];

    for (const fullPath of allFiles) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const rel = path.relative(ROOT_DIR, fullPath);

      assert.equal(content.includes('href="#"'), false, `Dead href="#" found in ${rel}`);

      const targetMatches = [...content.matchAll(/target="_blank"[\s\S]{0,120}/g)];
      for (const m of targetMatches) {
        assert.ok(
          m[0].includes('noopener'),
          `target="_blank" without rel="noopener" in ${rel}: ${m[0]}`
        );
      }

      assert.doesNotMatch(
        content,
        /(api_key|secret_key|password\s*[:=]\s*['"][^'"]+['"]|AKIA[0-9A-Z]{16})/i,
        `Potential hardcoded secret in ${rel}`
      );
    }
  });

  test('all TypeScript and TSX source files parse with zero syntax errors', () => {
    const tsAndTsxFiles = [
      ...collectFiles('server', ['.ts']),
      ...collectFiles('src', ['.ts', '.tsx']),
    ].map((f) => path.relative(ROOT_DIR, f));

    // Use prettier parser check to guarantee every .ts and .tsx file is syntactically valid
    for (const rel of tsAndTsxFiles) {
      try {
        execFileSync('prettier', ['--parser', rel.endsWith('.tsx') ? 'babel-ts' : 'typescript', rel], {
          cwd: ROOT_DIR,
          stdio: 'pipe',
        });
      } catch (err) {
        const stderr = err && err.stderr ? err.stderr.toString('utf8') : String(err);
        assert.fail(`Syntax error while parsing ${rel}:\n${stderr}`);
      }
    }
  });
});
