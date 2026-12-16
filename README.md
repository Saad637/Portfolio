# Developer Portfolio

A personal portfolio website for a Computer Science student, built with **React, Vite, Tailwind CSS, Framer Motion and Lucide icons**, with a built-in **dashboard** for managing projects and profile content, and **automatic deployment to GitHub Pages**.

> All personal details are placeholders like `[Your Name]`. Replace them from the dashboard at `/admin`. Nothing about you has been made up.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173  (dashboard: /admin)
npm test           # 29 automated tests
npm run build      # production build in dist/
```

Full deployment guide: **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**
How data, publishing and security work: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**

## Features

**Public site**
- Sections: Home, About, Education, Skills, Projects, Experience, Certifications & Achievements, Resume, Contact
- Empty sections hide themselves (and their nav link) until you add content
- Dark and light themes (remembers the visitor's choice, follows the system theme by default)
- Project filtering by category, featured projects as large cards, details window per project
- Live GitHub data: profile card, repository language/stars, a **verified** badge only for repositories GitHub actually returned, and a "More on GitHub" list
- Graceful handling of GitHub rate limits, missing repositories and network errors
- Scroll-reveal animations that respect the "reduce motion" accessibility setting
- Accessible: skip link, keyboard-friendly dialogs, labelled forms, visible focus, good contrast
- SEO metadata, custom favicon, page titles, 404 page

**Dashboard (`/admin`)**
- Projects: add, edit, delete (with confirmation), screenshot upload (auto-compressed), category (or create a new one), technology tags, GitHub repo with **Verify** and **Fill from GitHub**, live demo URL, featured toggle, reorder
- **Import from GitHub**: turn any public repository into a project
- Profile: name, title, photo, introduction, About Me, contact details, social links
- Education, Skills, Experience, Achievements: add / edit / delete / reorder
- Resume: upload a PDF or link to one
- Validation for required fields, URLs, emails and repository names
- Draft saved in your browser → **Preview** → **Publish** to GitHub in one commit
- JSON export / import for backups

## Make it yours

| What | Where |
| --- | --- |
| All content | Dashboard at `/admin` (stored in `public/data/portfolio.json`) |
| Colors (dark + light) | `src/styles/index.css`, the `:root` and `.dark` variables |
| Fonts | `src/styles/index.css` (`@fontsource` imports and `--font-sans`) |
| Section order / nav labels | `src/config/site.js` → `NAV_SECTIONS`, and the order in `src/pages/HomePage.jsx` |
| Form fields for education / experience / achievements | `src/data/schema.js` → `SECTION_FIELDS` |
| Search-engine title and description | `index.html` |
| Favicon | `public/favicon.svg` |

### Design choices

- **Palette:** deep navy background (`#0b1020`), cyan as the single main accent, soft violet for small secondary details. The light theme uses darker versions of the same accents so text stays readable.
- **Type:** Manrope for text, JetBrains Mono for small "code" details such as the numbered section labels (`03 / skills`). This gives it a developer's-notebook feel without gimmicks.
- **Restraint:** one faint grid and one soft glow in the hero, and nothing floating around. Animations are short and only play once.

### Contact form

GitHub Pages has no server, so the form checks the message and then opens the visitor's email app with everything filled in. To receive messages directly instead, create a free form at a service like Formspree and change `submit()` in `src/components/sections/Contact.jsx` to `fetch()` your form endpoint.

## Project structure

```
src/
  components/ui/        reusable building blocks (Button, Modal, Field, Badge…)
  components/layout/    Navbar, Footer, ThemeToggle, PreviewBanner
  components/sections/  one component per public section
  components/admin/     dashboard screens
  pages/                HomePage, AdminPage, NotFoundPage
  hooks/                usePortfolio (data store), useGitHub, useTheme…
  data/schema.js        content shape + form definitions
  utils/                validation, GitHub API, publish, files, storage
  config/site.js        settings in one place
  styles/index.css      Tailwind + theme colors
  test/                 automated tests (Vitest + Testing Library)
public/data/portfolio.json   your content
public/uploads/              images/resume committed by the dashboard
.github/workflows/deploy.yml build + deploy on every push
```

## How it fits together (short version)

1. `main.jsx` starts React with a router and the `PortfolioProvider`.
2. `usePortfolio` loads `public/data/portfolio.json` and also keeps your **draft** (unpublished edits) in localStorage.
3. `HomePage` renders the sections from the **published** data. Visitors never see your draft.
4. `AdminPage` edits the draft. **Publish** uses `utils/publish.js` to commit to GitHub, and the workflow redeploys.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the details and the reasoning.
