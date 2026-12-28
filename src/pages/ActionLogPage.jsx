import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import RestingPage from '../components/RestingPage.jsx'
import { ACTION_LABELS, ACTION_STATUS_LABELS, formatDate } from '../labels.js'

export default function ActionLogPage() {
  const [actions, setActions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState(null)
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

  async function decide(action, verb) {
    setBusyId(action.id)
    setMessage(null)
    try {
      await api(`/actions/${action.id}/${verb}`, { method: 'POST' })
      const done = verb === 'approve' ? 'Approved' : 'Rejected'
      setMessage({ type: 'ok', text: `${done}: ${action.detail}` })
      await loadActions()
    } catch (error) {
      if (error.code === 'database_resting') setResting(true)
      else if (error.status === 409) setMessage({ type: 'error', text: error.message })
      else setMessage({ type: 'error', text: 'Nothing changed. Try again.' })
    } finally {
      setBusyId(null)
    }
  }

  if (resting) return <RestingPage />

  return (
    <section>
      <h1>Action log</h1>
      <p className="lead">
        Each action the agent took, newest first, with the reason for it. Actions waiting for a person have Approve
        and Reject buttons. Nothing changes until you press Approve.
      </p>

      {message && <p className={`notice notice-${message.type}`}>{message.text}</p>}
      {busyId && <p className="notice">Saving your decision...</p>}
      {loading && <p className="notice">Loading the log...</p>}
      {loadError && <p className="notice notice-error">Could not load the log. Try again later.</p>}
      {!loading && !loadError && actions.length === 0 && <p className="notice">The agent has not acted yet.</p>}

      <div className="list">
        {actions.map((action) => (
          <article className="card" key={action.id}>
            <div className="document-meta">
              <span className="tag">{ACTION_LABELS[action.action]}</span>
              <span className={`tag tag-${action.status}`}>{ACTION_STATUS_LABELS[action.status]}</span>
              <span className="muted">{formatDate(action.createdAt)}</span>
            </div>
            <h2>{action.subject}</h2>
            <p className="muted">{action.supplier}</p>
            <p>{action.detail}</p>
            <p className="reason">
              <strong>Why:</strong> {action.reason}
            </p>
            {action.status === 'waiting' && (
              <div className="link-row">
                <button
                  type="button"
                  className="button"
                  onClick={() => decide(action, 'approve')}
                  disabled={busyId !== null}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => decide(action, 'reject')}
                  disabled={busyId !== null}
                >
                  Reject
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
