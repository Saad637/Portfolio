# Deploying to GitHub Pages: step by step

You'll do this once. After that, publishing from the dashboard (or pushing code) updates the site automatically.

**You need:** a GitHub account, [Git](https://git-scm.com/downloads), and [Node.js 20 or newer](https://nodejs.org/) (LTS version).

Check that they're installed:

```bash
git --version
node --version   # should print v20.x or higher
```

---

## 1. Create the GitHub repository

Pick **one** of these names:

| Repository name | Your site's address | Notes |
| --- | --- | --- |
| `your-username.github.io` | `https://your-username.github.io/` | Shortest URL. You can only have one of these. |
| anything, e.g. `portfolio` | `https://your-username.github.io/portfolio/` | Fine too. |

1. Go to <https://github.com/new>.
2. Enter the name and choose **Public** (GitHub Pages on free accounts needs a public repository).
3. **Don't** tick "Add a README" (the project already has one).
4. Click **Create repository**.

## 2. Set up the project locally

Unzip the project, open a terminal **inside the project folder** (the one containing `package.json`) and run:

```bash
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
```

Replace `YOUR-USERNAME` and `YOUR-REPO` with your own.

## 3. Install dependencies

```bash
npm install
```

This downloads React, Vite, Tailwind and the other libraries into `node_modules/` (which is ignored by Git).

## 4. Run the development server

```bash
npm run dev
```

Open the address it prints (usually <http://localhost:5173/>). The page reloads automatically when you save a file. The dashboard is at <http://localhost:5173/admin>.

Run the automated tests at any time with:

```bash
npm test
```

## 5. Build the production version

```bash
npm run build
npm run preview
```

`build` creates the optimized site in `dist/`. `preview` serves that folder so you can check it before deploying.

## 6. The GitHub Pages base path (already handled)

A project site lives at `/your-repo/`, not at `/`, so every link and file path needs that prefix. This is configured for you:

- `vite.config.js` reads a `BASE_PATH` environment variable.
- The deploy workflow sets it automatically: `/` for a `username.github.io` repository, `/repo-name/` for anything else.
- React Router uses the same base, so `/admin` becomes `/repo-name/admin`.

To test a project-site build locally:

```bash
BASE_PATH=/portfolio/ npm run build
BASE_PATH=/portfolio/ npm run preview
# open http://localhost:4173/portfolio/
```

(On Windows PowerShell: `$env:BASE_PATH="/portfolio/"; npm run build`)

**Using a custom domain?** In the repository go to **Settings → Secrets and variables → Actions → Variables** and add a variable `BASE_PATH` with value `/`.

## 7. Turn on GitHub Actions deployment

1. In your repository on GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.

That's all. The workflow file `.github/workflows/deploy.yml` is already in the project. On every push to `main` it installs dependencies, runs the tests, builds the site and deploys it.

## 8. Deploy

```bash
git push -u origin main
```

Open the **Actions** tab in your repository and watch "Deploy to GitHub Pages". When it shows a green check (about 1–2 minutes), your site is live at the address from step 1. The address is also shown on the workflow run and under **Settings → Pages**.

If the workflow fails, click on it and open the red step. The most common causes:

| Error | Fix |
| --- | --- |
| "Get Pages site failed" / 404 in `configure-pages` | Step 7 wasn't done: set Pages source to **GitHub Actions** |
| Tests failed | Run `npm test` locally, fix, commit, push again |
| Site loads but is blank / assets 404 | The base path is wrong. Check the repo name, or the `BASE_PATH` variable |

## 9. Updating the website later

**Content (projects, profile, skills…):** use the dashboard.

1. Open `https://your-site/admin` (or `/repo-name/admin`).
2. Make changes. They're saved as a draft in your browser.
3. Optional: **Publish → Preview draft on the site**.
4. **Publish → Publish changes**, with your fine-grained token (the dashboard explains how to create one).
5. Wait 1–2 minutes for the Actions run to finish, then refresh the site.

Because the dashboard commits to GitHub, **pull before editing code locally** so you have the latest content:

```bash
git pull
```

**Code or design changes:**

```bash
git pull                # get the dashboard's latest content commits
npm run dev             # make and check your changes
npm test
git add .
git commit -m "Describe what you changed"
git push                # deploys automatically
```

## Direct links and refreshes

Opening `https://your-site/admin` directly, or refreshing on it, works. GitHub Pages returns `404.html` for paths it doesn't know, and the build copies `index.html` to `404.html`, so React Router loads and shows the right page. Truly unknown paths show the portfolio's own "page not found" screen.
