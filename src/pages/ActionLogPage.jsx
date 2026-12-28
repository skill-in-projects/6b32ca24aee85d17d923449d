import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import RestingPage from '../components/RestingPage.jsx'
import { ACTION_LABELS, formatDate } from '../labels.js'

export default function ActionLogPage() {
  const [actions, setActions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [resting, setResting] = useState(false)

  const loadActions = useCallback(async () => {
    try {
      setActions(await api('/actions'))
      setLoadError(false)
    } catch (error) {
      if (error.code === 'database_resting') setResting(true)
      else setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadActions()
  }, [loadActions])

  if (resting) return <RestingPage />

  return (
    <section>
      <h1>Action log</h1>
      <p className="lead">Each action the agent took, newest first, with the reason for it.</p>

      {loading && <p className="notice">Loading the log...</p>}
      {loadError && <p className="notice notice-error">Could not load the log. Try again later.</p>}
      {!loading && !loadError && actions.length === 0 && <p className="notice">The agent has not acted yet.</p>}

      <div className="list">
        {actions.map((action) => (
          <article className="card" key={action.id}>
            <div className="document-meta">
              <span className="tag">{ACTION_LABELS[action.action]}</span>
              <span className="muted">{formatDate(action.createdAt)}</span>
            </div>
            <h2>{action.subject}</h2>
            <p className="muted">{action.supplier}</p>
            <p>{action.detail}</p>
            <p className="reason">
              <strong>Why:</strong> {action.reason}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
