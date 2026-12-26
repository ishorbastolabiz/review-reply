const STARS = [1, 2, 3, 4, 5]

export default function StarPicker({ value, onChange, error }) {
  return (
    <fieldset className="field">
      <legend className="field-label">Star rating</legend>
      <div className="stars">
        {STARS.map((star) => (
          <label key={star} className={star <= value ? 'star star-on' : 'star'}>
            <input
              type="radio"
              name="stars"
              className="visually-hidden"
              value={star}
              checked={value === star}
              onChange={() => onChange(star)}
            />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z" />
            </svg>
            <span className="visually-hidden">{star === 1 ? '1 star' : `${star} stars`}</span>
          </label>
        ))}
        {value > 0 && <span className="stars-label" aria-hidden="true">{value} out of 5</span>}
      </div>
      {error && <span className="field-error" role="alert">{error}</span>}
    </fieldset>
  )
}
