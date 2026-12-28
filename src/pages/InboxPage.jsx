import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import RestingPage from '../components/RestingPage.jsx'
import { ACTION_LABELS, DOC_TYPE_LABELS, STATUS_LABELS, formatAmount, formatDate } from '../labels.js'

export default function InboxPage() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [runningId, setRunningId] = useState(null)
  const [message, setMessage] = useState(null)
  const [resting, setResting] = useState(false)

  const loadDocuments = useCallback(async () => {
    try {
      setDocuments(await api('/documents'))
      setLoadError(false)
    } catch (error) {
      if (error.code === 'database_resting') setResting(true)
      else setLoadError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDocuments()
  }, [loadDocuments])

  async function runAgent(document) {
    setRunningId(document.id)
    setMessage(null)
    try {
      const action = await api(`/documents/${document.id}/run-agent`, { method: 'POST' })
      const text =
        action.status === 'waiting'
          ? `${document.supplier}: this needs a person. It is waiting in the Action log.`
          : `${document.supplier}: ${ACTION_LABELS[action.action]}. ${action.reason}`
      setMessage({ type: 'ok', text })
      await loadDocuments()
    } catch (error) {
      if (error.code === 'database_resting') setResting(true)
      else if (error.status === 409) setMessage({ type: 'error', text: error.message })
      else setMessage({ type: 'error', text: 'The agent could not run. Try again.' })
    } finally {
      setRunningId(null)
    }
  }

  if (resting) return <RestingPage />

  return (
    <section>
      <h1>Inbox</h1>
      <p className="lead">Pick a document and press Run agent. Each action appears in the Action log.</p>

      {message && <p className={`notice notice-${message.type}`}>{message.text}</p>}
      {runningId && <p className="notice">The agent is working on the document...</p>}
      {loading && <p className="notice">Loading documents...</p>}
      {loadError && <p className="notice notice-error">Could not load the documents. Try again later.</p>}

      {!loading && !loadError && documents.length === 0 && <p className="notice">No documents yet.</p>}

      <div className="list">
        {documents.map((document) => (
          <article className="card document-card" key={document.id}>
            <div className="document-main">
              <div className="document-meta">
                <span className="tag">{DOC_TYPE_LABELS[document.docType]}</span>
                <span className="muted">{formatDate(document.receivedAt)}</span>
              </div>
              <h2>{document.subject}</h2>
              <p className="muted">{document.supplier}</p>
              <p>{document.body}</p>
            </div>
            <div className="document-side">
              <span className="amount">{formatAmount(document.amount)}</span>
              <span className="status">{STATUS_LABELS[document.status]}</span>
              <button
                type="button"
                className="button"
                onClick={() => runAgent(document)}
                disabled={document.status !== 'new' || runningId !== null}
              >
                Run agent
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
