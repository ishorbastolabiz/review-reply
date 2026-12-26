import CopyButton from './CopyButton'
import Notice from './Notice'

export default function ReplyPanel({ ref, reply, onEdit, writing, problem, canTryAgain, onTryAgain }) {
  const tryAgain = (
    <button type="button" className="button" onClick={onTryAgain} disabled={!canTryAgain}>
      Try again
    </button>
  )

  return (
    <section className="panel stack reply-panel" ref={ref} aria-busy={writing}>
      <h2>Your reply</h2>
      {writing && (
        <div className="reply-empty" role="status">
          <span className="spinner" aria-hidden="true" />
          Writing your reply…
        </div>
      )}
      {!writing && problem && <Notice code={problem} />}
      {!writing && reply === null && !problem && (
        <p className="reply-empty">Your reply will appear here, ready to edit and copy.</p>
      )}
      {!writing && reply === null && ['ai_busy', 'offline', 'unknown'].includes(problem) && (
        <div className="reply-actions">{tryAgain}</div>
      )}
      {!writing && reply !== null && (
        <>
          <div className="field">
            <textarea
              rows="13"
              aria-label="Your reply"
              value={reply}
              onChange={(e) => onEdit(e.target.value)}
            />
            <span className="field-hint">
              Read it before you post it. You can change anything. “Try again” replaces your edits.
            </span>
          </div>
          <div className="reply-actions">
            <CopyButton text={reply} />
            {tryAgain}
          </div>
        </>
      )}
    </section>
  )
}
