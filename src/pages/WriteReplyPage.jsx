import { useEffect, useRef, useState } from 'react'
import ReplyPanel from '../components/ReplyPanel'
import ReviewForm from '../components/ReviewForm'
import { createReply, getAvailability, getToday } from '../data/api'
import { errorCode } from '../data/errors'
import { getStartingState } from '../data/preview'
import { MAX_REVIEW_LENGTH } from '../utils/limits'

export default function WriteReplyPage() {
  const [form, setForm] = useState({ review: '', stars: 0, tone: 'Friendly' })
  const [errors, setErrors] = useState({})
  const [reply, setReply] = useState(null)
  const [{ writing, problem }, setStatus] = useState(getStartingState)
  const [allowed, setAllowed] = useState(true)
  const [today, setToday] = useState(null)
  const panelRef = useRef(null)

  // What stops any new reply: the country, or a daily limit.
  const blockedBy = allowed ? (today?.limitReached ?? null) : 'country'

  useEffect(() => {
    Promise.all([getAvailability(), getToday()]).then(
      ([availability, count]) => {
        setAllowed(availability.allowed)
        setToday(count)
      },
      (error) => setStatus({ writing: false, problem: errorCode(error) }),
    )
  }, [])

  function change(update) {
    setForm({ ...form, ...update })
    setErrors({})
  }

  async function write() {
    const found = {}
    if (!form.review.trim()) found.review = 'Paste the review first.'
    if (!form.stars) found.stars = 'Pick the star rating.'
    setErrors(found)
    if (Object.keys(found).length > 0) {
      if (found.review) document.getElementById('review').focus()
      return
    }

    setStatus({ writing: true, problem: null })
    // On a phone the reply is below the form, so bring it into view.
    if (window.matchMedia('(max-width: 760px)').matches) panelRef.current.scrollIntoView()
    let failed = null
    try {
      setReply(await createReply(form))
    } catch (error) {
      failed = errorCode(error) // the previous reply, if any, stays on screen
    }
    setStatus({ writing: false, problem: failed })
    getToday().then(setToday, () => {})
  }

  return (
    <>
      <h1>Write a reply</h1>
      <div className="columns">
        <ReviewForm
          form={form}
          errors={errors}
          onChange={change}
          onSubmit={write}
          writing={writing}
          blocked={Boolean(blockedBy)}
          left={today?.left ?? null}
        />
        <ReplyPanel
          ref={panelRef}
          reply={reply}
          onEdit={setReply}
          writing={writing}
          problem={problem ?? blockedBy}
          canTryAgain={!blockedBy && form.review.length <= MAX_REVIEW_LENGTH}
          onTryAgain={write}
        />
      </div>
    </>
  )
}
