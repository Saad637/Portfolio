import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { PortfolioProvider } from '../hooks/usePortfolio'
import { STORAGE_KEYS } from '../config/site'
import published from '../../public/data/portfolio.json'

const sample = {
  ...published,
  profile: { ...published.profile, name: 'Test Student', title: 'CS Student', email: 'me@example.com' },
  projects: [
    { id: 'p1', title: 'Alpha', summary: 'First', category: 'Web', tags: [], featured: false },
    { id: 'p2', title: 'Beta', summary: 'Second', category: 'Web', tags: [], featured: false },
  ],
}

function renderAt(path, data = sample) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PortfolioProvider initialData={data}>
        <App />
      </PortfolioProvider>
    </MemoryRouter>,
  )
}

const savedDraft = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.draft))

beforeEach(() => {
  // No real network in tests: every GitHub call fails like an offline network.
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'))
})

describe('projects manager', () => {
  it('validates, adds, edits, features, reorders and deletes projects', async () => {
    const user = userEvent.setup()
    renderAt('/admin?tab=projects')
    expect(await screen.findByText('Projects (2)')).toBeInTheDocument()

    // Add: empty form is rejected with field errors
    await user.click(screen.getByRole('button', { name: /add project/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add project' })
    await user.click(within(dialog).getByRole('button', { name: 'Save project' }))
    expect(within(dialog).getByText('Title is required')).toBeInTheDocument()
    expect(within(dialog).getByText('A one-line summary is required')).toBeInTheDocument()

    // Invalid URLs are rejected
    await user.type(within(dialog).getByLabelText(/^Title/), 'Gamma')
    await user.type(within(dialog).getByLabelText(/One-line summary/), 'Third project')
    await user.type(within(dialog).getByLabelText(/GitHub repository/), 'not a repo')
    await user.type(within(dialog).getByLabelText(/Live demo URL/), 'example.com')
    await user.click(within(dialog).getByRole('button', { name: 'Save project' }))
    expect(within(dialog).getByText(/Use "username\/repository"/)).toBeInTheDocument()
    expect(within(dialog).getByText(/must be a full link/)).toBeInTheDocument()

    // Fix and save, with tags and featured
    await user.clear(within(dialog).getByLabelText(/GitHub repository/))
    await user.type(within(dialog).getByLabelText(/GitHub repository/), 'https://github.com/me/gamma')
    await user.clear(within(dialog).getByLabelText(/Live demo URL/))
    await user.type(within(dialog).getByLabelText(/Live demo URL/), 'https://me.github.io/gamma')
    await user.type(within(dialog).getByLabelText(/Technologies/), 'React{Enter}Node.js{Enter}')
    await user.click(within(dialog).getByRole('switch', { name: /featured project/i }))
    await user.click(within(dialog).getByRole('button', { name: 'Save project' }))

    expect(await screen.findByText('Projects (3)')).toBeInTheDocument()
    let draft = savedDraft()
    expect(draft.projects[2]).toMatchObject({ title: 'Gamma', repo: 'https://github.com/me/gamma', demoUrl: 'https://me.github.io/gamma', tags: ['React', 'Node.js'], featured: true })

    // New category is created on the fly
    await user.click(screen.getByRole('button', { name: 'Edit Gamma' }))
    const edit = await screen.findByRole('dialog', { name: 'Edit project' })
    await user.selectOptions(within(edit).getByLabelText(/^Category/), '__new__')
    await user.type(within(edit).getByLabelText(/New category name/), 'Robotics')
    await user.clear(within(edit).getByLabelText(/^Title/))
    await user.type(within(edit).getByLabelText(/^Title/), 'Gamma v2')
    await user.click(within(edit).getByRole('button', { name: 'Save project' }))
    await screen.findByText(/Updated “Gamma v2”/)
    draft = savedDraft()
    expect(draft.projects[2]).toMatchObject({ title: 'Gamma v2', category: 'Robotics' })
    expect(draft.categories).toContain('Robotics')

    // Feature toggle
    await user.click(screen.getByRole('button', { name: 'Feature Alpha' }))
    expect(savedDraft().projects[0].featured).toBe(true)

    // Reorder: move Beta up
    await user.click(screen.getByRole('button', { name: 'Move Beta up' }))
    expect(savedDraft().projects.map((p) => p.title)).toEqual(['Beta', 'Alpha', 'Gamma v2'])
    expect(screen.getByRole('button', { name: 'Move Beta up' })).toBeDisabled()

    // Delete: cancel keeps it, confirm removes it
    await user.click(screen.getByRole('button', { name: 'Delete Alpha' }))
    let confirm = await screen.findByRole('dialog', { name: 'Delete project?' })
    await user.click(within(confirm).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Delete project?' })).not.toBeInTheDocument())
    expect(savedDraft().projects).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: 'Delete Alpha' }))
    confirm = await screen.findByRole('dialog', { name: 'Delete project?' })
    await user.click(within(confirm).getByRole('button', { name: 'Delete' }))
    await screen.findByText('Projects (2)')
    expect(savedDraft().projects.map((p) => p.title)).toEqual(['Beta', 'Gamma v2'])
  })

  it('reports a full browser storage instead of failing silently', async () => {
    const user = userEvent.setup()
    renderAt('/admin?tab=projects')
    await screen.findByText('Projects (2)')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const e = new Error('full')
      e.name = 'QuotaExceededError'
      throw e
    })
    await user.click(screen.getByRole('button', { name: 'Feature Alpha' }))
    expect(await screen.findByText(/Browser storage is full/)).toBeInTheDocument()
  })
})

describe('profile and sections', () => {
  it('validates and saves the profile', async () => {
    const user = userEvent.setup()
    renderAt('/admin?tab=profile')
    const email = await screen.findByLabelText('Email')
    await user.clear(email)
    await user.type(email, 'bad-email')
    await user.clear(screen.getByLabelText(/Full name/))
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.draft)).toBeNull()

    await user.clear(email)
    await user.type(email, 'ayesha@example.com')
    await user.type(screen.getByLabelText(/Full name/), 'Ayesha Khan')
    const about = screen.getByLabelText('About Me description')
    await user.clear(about)
    await user.type(about, 'First paragraph.{Enter}{Enter}Second paragraph.')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    await screen.findByText('Profile saved to your draft')
    expect(savedDraft().profile).toMatchObject({ name: 'Ayesha Khan', email: 'ayesha@example.com', about: ['First paragraph.', 'Second paragraph.'] })
  })

  it('adds an experience entry with required-field validation', async () => {
    const user = userEvent.setup()
    renderAt('/admin?tab=experience')
    await user.click(await screen.findByRole('button', { name: /add experience/i }))
    const dialog = await screen.findByRole('dialog', { name: 'Add experience' })
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(within(dialog).getByText('Role is required')).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText(/^Role/), 'Frontend Intern')
    await user.type(within(dialog).getByLabelText(/^Organization/), 'Acme')
    await user.type(within(dialog).getByLabelText(/What you did/), 'Built a dashboard{Enter}{Enter}Fixed bugs')
    await user.click(within(dialog).getByRole('button', { name: 'Save' }))
    await screen.findByText('Experience added')
    expect(savedDraft().experience[0]).toMatchObject({ role: 'Frontend Intern', org: 'Acme', points: ['Built a dashboard', 'Fixed bugs'] })
  })
})

describe('draft vs published', () => {
  it('shows visitors the published data, and the draft only in preview mode', async () => {
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify({ ...sample, profile: { ...sample.profile, name: 'Draft Name' } }))
    const { unmount } = renderAt('/')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Test Student')
    expect(screen.queryByText(/previewing your unpublished draft/i)).not.toBeInTheDocument()
    unmount()

    sessionStorage.setItem(STORAGE_KEYS.preview, 'true')
    renderAt('/')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Draft Name')
    expect(screen.getByText(/previewing your unpublished draft/i)).toBeInTheDocument()
  })

  it('hides empty sections from the page and navigation', async () => {
    renderAt('/')
    await screen.findByRole('heading', { level: 1 })
    expect(document.getElementById('experience')).toBeNull()
    expect(document.getElementById('resume')).toBeNull()
    expect(document.getElementById('projects')).not.toBeNull()
    expect(screen.queryByRole('link', { name: 'Experience' })).toBeNull()
  })

  it('publish requires changes, repository and token', async () => {
    const user = userEvent.setup()
    renderAt('/admin?tab=publish')
    expect(await screen.findByRole('button', { name: /publish changes/i })).toBeDisabled()
    expect(screen.getByText('Everything is published.')).toBeInTheDocument()
  })

  it('discards a draft after confirmation', async () => {
    const user = userEvent.setup()
    localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify({ ...sample, profile: { ...sample.profile, name: 'Changed' } }))
    renderAt('/admin?tab=publish')
    expect(await screen.findByText('You have unpublished changes.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /publish changes/i }))
    expect(await screen.findByText(/Fill in the repository owner/)).toBeInTheDocument()
    await user.type(screen.getByLabelText('Repository owner'), 'me')
    await user.type(screen.getByLabelText('Repository name'), 'portfolio')
    await user.click(screen.getByRole('button', { name: /publish changes/i }))
    expect(await screen.findByText(/Paste your GitHub access token/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /discard draft/i }))
    const confirm = await screen.findByRole('dialog', { name: /discard all/i })
    await user.click(within(confirm).getByRole('button', { name: 'Discard draft' }))
    expect(await screen.findByText('Everything is published.')).toBeInTheDocument()
    expect(localStorage.getItem(STORAGE_KEYS.draft)).toBeNull()
  })
})

describe('public site', () => {
  it('opens project details and handles GitHub being unreachable', async () => {
    const user = userEvent.setup()
    renderAt('/', { ...sample, projects: [{ ...sample.projects[0], repo: 'me/alpha', description: 'Long description here' }] })
    await user.click(await screen.findByRole('button', { name: 'Open details for Alpha' }))
    const dialog = await screen.findByRole('dialog', { name: 'Alpha' })
    expect(within(dialog).getByText('Long description here')).toBeInTheDocument()
    expect(await within(dialog).findByText('Repo details unavailable')).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: /view code/i })).toHaveAttribute('href', 'https://github.com/me/alpha')
  })

  it('shows every screenshot of a project in a gallery', async () => {
    const user = userEvent.setup()
    const shots = ['data:image/png;base64,AAA1', 'data:image/png;base64,AAA2', 'data:image/png;base64,AAA3']
    renderAt('/', { ...sample, projects: [{ ...sample.projects[0], images: shots }] })
    // the card shows the cover and how many screenshots there are
    const card = (await screen.findByRole('button', { name: 'Open details for Alpha' })).closest('article')
    expect(within(card).getByText('3')).toBeInTheDocument()
    expect(within(card).getByAltText('Screenshot of Alpha')).toHaveAttribute('src', shots[0])

    await user.click(within(card).getByRole('button', { name: 'Open details for Alpha' }))
    const dialog = await screen.findByRole('dialog', { name: 'Alpha' })
    expect(within(dialog).getByText('1 / 3')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Next screenshot' }))
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Show screenshot 3' }))
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Next screenshot' }))
    expect(within(dialog).getByText('1 / 3')).toBeInTheDocument() // wraps around
    await user.click(within(dialog).getByRole('button', { name: 'Previous screenshot' }))
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()
  })

  it('validates the contact form', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(await screen.findByRole('button', { name: /send message/i }))
    expect(screen.getByText('Please enter your name')).toBeInTheDocument()
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
  })

  it('shows a 404 page for unknown routes', async () => {
    renderAt('/nope')
    expect(await screen.findByText('This page does not exist.')).toBeInTheDocument()
  })
})
