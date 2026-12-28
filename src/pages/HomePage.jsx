import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import RestingPage from '../components/RestingPage.jsx'

export default function HomePage() {
  const [counts, setCounts] = useState(null)
  const [error, setError] = useState(null)
  const [resting, setResting] = useState(false)

  const loadCounts = useCallback(async () => {
    try {
      const [documents, actions] = await Promise.all([api('/documents'), api('/actions')])
      setCounts({
        waiting: documents.filter((document) => document.status === 'new').length,
        actions: actions.length,
      })
      setError(null)
    } catch (loadError) {
      if (loadError.code === 'database_resting') setResting(true)
      else setError(loadError)
    }
  }, [])

  useEffect(() => {
    loadCounts()
  }, [loadCounts])

  if (resting) return <RestingPage />

  return (
    <section>
      <h1>Capture Desk</h1>
      <p className="lead">
        A back office for supplier invoices, credit notes and emails. Press Run agent on a document in the Inbox and
        the agent acts on it. The Action log shows each step and why it was taken.
      </p>

      {error && <p className="notice notice-error">Could not load the summary. Try again later.</p>}
      {!counts && !error && <p className="notice">Loading summary...</p>}

      {counts && (
        <div className="stats">
          <div className="stat-card">
            <span className="stat-number">{counts.waiting}</span>
            <span>Waiting in the Inbox</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{counts.actions}</span>
            <span>Actions taken</span>
          </div>
        </div>
      )}

      <div className="link-row">
        <Link className="button" to="/inbox">Open the Inbox</Link>
        <Link className="button button-secondary" to="/log">Open the Action log</Link>
      </div>
    </section>
  )
}
