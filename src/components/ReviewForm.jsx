import { DAILY_REPLIES, MAX_REVIEW_LENGTH } from '../utils/limits'
import StarPicker from './StarPicker'
import TonePicker from './TonePicker'

const format = (number) => number.toLocaleString('en-CA')

export default function ReviewForm({ form, errors, onChange, onSubmit, writing, blocked, left }) {
  const length = form.review.length
  const tooLong = length > MAX_REVIEW_LENGTH

  function submit(event) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="panel stack" onSubmit={submit} noValidate>
      <h2>The review</h2>
      <p className="reminder" id="privacy-reminder">
        <strong>Remove names, phone numbers and other private details.</strong> Google may use this
        text to improve its products.
      </p>
      <div className="field">
        <label className="field-label" htmlFor="review">
          Customer review
        </label>
        <textarea
          id="review"
          rows="8"
          placeholder="Paste the review here"
          aria-describedby="privacy-reminder review-counter"
          aria-invalid={tooLong || Boolean(errors.review)}
          value={form.review}
          onChange={(e) => onChange({ review: e.target.value })}
        />
        <span id="review-counter" className={tooLong ? 'counter counter-over' : 'counter'}>
          {format(length)} / {format(MAX_REVIEW_LENGTH)}
        </span>
        {tooLong && (
          <span className="field-error" role="alert">
            This review is too long. Shorten it to {format(MAX_REVIEW_LENGTH)} characters or fewer.
          </span>
        )}
        {errors.review && <span className="field-error" role="alert">{errors.review}</span>}
      </div>
      <StarPicker value={form.stars} onChange={(stars) => onChange({ stars })} error={errors.stars} />
      <TonePicker value={form.tone} onChange={(tone) => onChange({ tone })} />
      <div className="submit-row">
        <button className="button button-primary" disabled={writing || blocked || tooLong}>
          {writing ? 'Writing…' : 'Write reply'}
        </button>
        {left !== null && (
          <span className="muted number">
            {left} of {DAILY_REPLIES} replies left today
          </span>
        )}
      </div>
    </form>
  )
}
