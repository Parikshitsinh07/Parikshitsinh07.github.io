# Parikshitsinh Vaghela — Interactive Developer Portfolio

A dark-first, interactive developer portfolio for **Parikshitsinh Vaghela** (Java Full Stack Developer, Ahmedabad, Gujarat, India), built with **React, TypeScript, Vite, Tailwind CSS, Framer Motion**, and an **Express + Node 22 `node:sqlite`** backend.

## Highlights

- **BYTE Interactive Mascot**: Lightweight custom SVG + Framer Motion robot companion with pointer eye-tracking, mobile touch/scroll tilt, scroll-section hints, a scripted guide panel (`No fake AI`), and a 5-click footer Easter egg.
- **Interactive Developer Playground**: Command-parser terminal (`help`, `about`, `skills`, `projects`, `experience`, `resume`, `contact`, `java`, `clear`) and an API Request Simulator (`GET /api/health`, `GET /api/projects`, `POST /api/playground/inspect`).
- **Featured Projects & 9-Part Case Study Drawer**: International E-Tendering Platform (Xomic Infotech — Kenya & Palestine), Bilaize Creative Website, SalesPilot (Concept/WIP), and UniquePicture (Idea/Prototype).
- **Real Resume PDF**: Inline PDF preview modal and direct download (`public/resume/Parikshitsinh_Vaghela_Resume.pdf`).
- **Functional Contact Form**: Client + Zod server validation, SQLite persistence (`server/data/portfolio.db`), sliding-window `429` rate limiting, optional SMTP delivery, and an honest prefilled `mailto:` fallback when hosted purely statically on GitHub Pages without a backend URL.

## GitHub Pages Deployment

Pushes to `main` automatically run `typecheck`, `npm test`, `npm run build:client`, and deploy `dist/` to **GitHub Pages** via [deploy.yml](.github/workflows/deploy.yml).

If you deploy the Express backend separately (e.g., Cloud Run / Render / Railway), set repository variable `VITE_API_BASE_URL` or pass it during the build so the Contact Form and API Simulator connect to your live Express API.

## Local Full-Stack Setup (Optional)

```bash
npm install
npm run typecheck
npm test
npm run dev        # Express API (:3001) + Vite dev server (:5173)
```

Production server mode:

```bash
npm run build
npm run start
```
