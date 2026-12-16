/**
 * Brand icons. Lucide no longer ships brand logos, so these are small inline
 * SVGs. They use currentColor, so they follow the text color and theme.
 */
import { Globe, Link as LinkIcon } from 'lucide-react'

const base = (size) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true })

export function GitHubIcon({ size = 18, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  )
}

export function LinkedInIcon({ size = 18, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

export function XIcon({ size = 18, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  )
}

export function LeetCodeIcon({ size = 18, ...props }) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M13.48 0a1.37 1.37 0 0 0-.96.44L7.12 6.2l-2.6 2.8a5.6 5.6 0 0 0-.1 7.6l4.3 4.6c2.2 2.4 6.1 2.4 8.4.1l2.6-2.5a1.38 1.38 0 0 0-1.9-2l-2.6 2.5a3 3 0 0 1-4.4-.1l-4.3-4.6a2.8 2.8 0 0 1 .1-3.8l4.3-4.6 4.2-4.5A1.38 1.38 0 0 0 13.48 0ZM10.8 13.6a1.38 1.38 0 1 0 0 2.76h9.6a1.38 1.38 0 1 0 0-2.76h-9.6Z" />
    </svg>
  )
}

export function SocialIcon({ platform, size = 18 }) {
  switch (platform) {
    case 'github':
      return <GitHubIcon size={size} />
    case 'linkedin':
      return <LinkedInIcon size={size} />
    case 'x':
      return <XIcon size={size} />
    case 'leetcode':
      return <LeetCodeIcon size={size} />
    case 'website':
      return <Globe size={size} aria-hidden />
    default:
      return <LinkIcon size={size} aria-hidden />
  }
}
