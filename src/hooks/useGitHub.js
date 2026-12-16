import { useEffect, useState } from 'react'
import { getRepo, getUser, getUserRepos } from '../utils/github'
import { isValidGithubUsername, parseRepo } from '../utils/validation'

/** Runs an async GitHub call and tracks { data, error, loading }. */
function useAsync(fn, key) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(key) })

  useEffect(() => {
    if (!key) {
      setState({ data: null, error: null, loading: false })
      return undefined
    }
    let cancelled = false
    setState({ data: null, error: null, loading: true })
    fn()
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((error) => !cancelled && setState({ data: null, error, loading: false }))
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state
}

export function useGitHubUser(username) {
  const valid = username && isValidGithubUsername(username) ? username.trim() : null
  return useAsync(() => getUser(valid), valid)
}

export function useGitHubRepos(username) {
  const valid = username && isValidGithubUsername(username) ? username.trim() : null
  return useAsync(() => getUserRepos(valid), valid)
}

/** Verifies a project's repository and returns its live details. */
export function useGitHubRepo(repoValue) {
  const parsed = parseRepo(repoValue || '')
  const key = parsed ? `${parsed.owner}/${parsed.repo}` : null
  return useAsync(() => getRepo(parsed.owner, parsed.repo), key)
}
