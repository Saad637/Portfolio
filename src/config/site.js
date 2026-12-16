/**
 * Central configuration. Change values here instead of searching through components.
 */

// Where the published portfolio content lives (inside /public, served as a static file).
export const DATA_FILE = 'data/portfolio.json'

// The same file's path inside the GitHub repository (used when the dashboard publishes).
export const REPO_DATA_PATH = 'public/data/portfolio.json'

// Folder in the repository where uploaded images and the resume are committed.
export const REPO_UPLOADS_DIR = 'public/uploads'

// localStorage / sessionStorage keys
export const STORAGE_KEYS = {
  draft: 'portfolio-draft-v1',
  preview: 'portfolio-preview-draft',
  theme: 'portfolio-theme',
  publishConfig: 'portfolio-publish-config',
  token: 'portfolio-gh-token', // sessionStorage only, and only if the owner ticks "remember for this tab"
  ghCache: 'portfolio-gh-cache:',
}

// GitHub API responses are cached in sessionStorage to stay under the
// unauthenticated limit of 60 requests per hour per visitor IP.
export const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000

// Images are resized and converted before they are stored in the draft.
export const IMAGE_MAX_WIDTH = 1280
export const IMAGE_QUALITY = 0.82
// Screenshots per project. Each is compressed to roughly 100-200 KB.
export const MAX_PROJECT_IMAGES = 8
export const RESUME_MAX_BYTES = 2 * 1024 * 1024

export const SOCIAL_PLATFORMS = [
  { id: 'github', label: 'GitHub' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'x', label: 'X / Twitter' },
  { id: 'leetcode', label: 'LeetCode' },
  { id: 'website', label: 'Website' },
  { id: 'other', label: 'Other' },
]

export const NAV_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'resume', label: 'Resume' },
  { id: 'contact', label: 'Contact' },
]
