# How the portfolio stores and publishes your content

This document explains **where your data lives**, **how an edit reaches the public website**, and **why it was built this way**. Read it once before using the dashboard.

## The core problem

GitHub Pages only serves **static files**. It has no server and no database, so it cannot run code like "save this new project". Anything you change has to end up as a **file in your repository**, and the site has to be **rebuilt** after the change.

That rules out the usual "admin panel + database" setup. Below are the three realistic options for a GitHub Pages site.

## Option 1: LocalStorage with JSON export/import

The dashboard saves your edits in your browser (`localStorage`). To publish, you export a JSON file and commit it yourself.

| Good | Bad |
| --- | --- |
| No accounts, no tokens, nothing to configure | Changes exist **only in that one browser**. Other visitors never see them. |
| Works offline | Clearing browser data deletes unpublished work |
| Very simple to understand | Publishing is manual (export, replace file, commit, push) |
| | Browsers limit storage to about 5 MB, so large images are a problem |

**Important:** LocalStorage is private to one browser on one device. A site that only saves to LocalStorage is *not* updating your public portfolio, however it looks on your own screen.

## Option 2: GitHub-backed editing (chosen)

The dashboard writes your changes **directly into your repository** through the GitHub API, using a personal access token that **you paste in at publish time**. The commit triggers GitHub Actions, which rebuilds and redeploys the site.

| Good | Bad |
| --- | --- |
| Real, permanent publishing: every visitor sees the update | You need to create a token once (2 minutes, instructions in the dashboard) |
| Every change is a Git commit, so there's full history and you can undo anything | Updates take 1–2 minutes to go live (the rebuild) |
| Images and your resume become real files in the repo | |
| No third-party service and no extra hosting | |
| Authentication is GitHub's own: only someone with write access can publish | |

## Option 3: A GitHub-connected CMS (Decap CMS)

Decap CMS is a ready-made admin interface that also commits to your repository.

| Good | Bad |
| --- | --- |
| Polished editor, used by many sites | Its GitHub login needs an **OAuth server**. GitHub Pages cannot run one, so you must host it on Netlify, Cloudflare Workers or similar |
| Proper "Log in with GitHub" button | Extra service to set up, configure and keep working |
| | Generic forms. Features like "verify this repository" or "import from GitHub" need custom widgets |
| | More moving parts to understand as a student |

## Recommendation and what was built

**This project uses Option 2, GitHub-backed editing, with Option 1 kept as a draft layer and a backup.**

1. While you edit, everything is saved as a **draft in your browser** (Option 1). You can close the tab and come back later.
2. **Preview draft** shows the draft on your site, **in your browser only**, with a purple banner that says so.
3. **Publish** commits the draft to GitHub as **one commit** (Option 2). That is the only way content reaches visitors.
4. **Export / Import JSON** gives you a backup and a way to publish manually without a token.

This gives real publishing without any extra hosting, keeps everything inside the repository you already have, and is small enough to read and understand.

## How a change reaches the public website

```
 You edit in /admin
        │
        ▼
 Draft saved in this browser (localStorage)      ← only you can see this
        │  click "Publish changes"
        ▼
 GitHub API (with your token):
   1. upload new images / PDF as files in public/uploads/
   2. upload the new public/data/portfolio.json
   3. create ONE commit and move the main branch to it
        │
        ▼
 GitHub Actions workflow (.github/workflows/deploy.yml)
   npm ci → npm test → npm run build → deploy to Pages
        │  about 1–2 minutes
        ▼
 Every visitor loads the new portfolio.json  ✔
```

The public site loads `data/portfolio.json` when a page opens, so the content and the code stay separate.

## Security

**No token or secret is ever in the code or the built website.**

- The token is typed into the dashboard **at publish time**. It is kept in memory, or in `sessionStorage` (cleared when the tab closes) if you tick "Remember until I close this tab". It is never written to `localStorage`, to the repository, or to the built files. An automated test checks this.
- Use a **fine-grained token** limited to **one repository** with **Contents: Read and write** only. Even if it leaked, it could only change files in your portfolio repository, nothing else in your account.
- The public site calls GitHub's API **without** any token (public data only). An automated test checks that the token is never sent on those calls.

**Who can edit?** Anyone can *open* `/admin`, because it's just a page. But without a token that has write access to your repository, they can only change a draft in **their own** browser, which affects nobody. Publishing requires write access to your repository, and GitHub checks that. The dashboard is also marked `noindex` so search engines skip it, and there's no link to it on the public site.

## GitHub API limits and errors

Visitors' browsers call `api.github.com` directly, which allows **60 requests per hour per visitor** without a token. To stay well under that:

- responses are cached in `sessionStorage` for 30 minutes,
- each repository is looked up at most once per visit,
- only one request lists your repositories.

Every failure is handled and explained in plain words instead of breaking the page:

| Situation | What the visitor sees |
| --- | --- |
| Rate limit reached | "GitHub's hourly request limit was reached. Try again after HH:MM." |
| Repository deleted / private / renamed | "Repository unavailable". The project card still shows, and nothing is claimed as verified. |
| Offline / network error | "GitHub could not be reached." |

A repository is only marked **verified** after GitHub actually returned it.

## Folder structure

```
src/
  components/
    ui/          reusable pieces: Button, Badge, Modal, Field, TagInput, ImagePicker…
    layout/      Navbar, Footer, ThemeToggle, PreviewBanner
    sections/    one file per public section (Hero, About, Projects…)
    admin/       dashboard screens (ProjectsManager, ProfileEditor, PublishPanel…)
  pages/         HomePage, AdminPage, NotFoundPage (one per route)
  hooks/         usePortfolio (data store), useGitHub, useTheme, …
  data/          schema.js: the shape of your content and the form field definitions
  utils/         validation, GitHub API, publishing, files, storage helpers
  config/        site.js: every setting in one place
  styles/        index.css: Tailwind setup and the color theme
  test/          automated tests
public/
  data/portfolio.json   ← ALL your content lives here
  uploads/              ← images and resume committed by the dashboard
```
