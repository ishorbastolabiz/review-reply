import StarIcon from './StarIcon'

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
            <StarIcon />
            <span className="visually-hidden">{star === 1 ? '1 star' : `${star} stars`}</span>
          </label>
        ))}
        {value > 0 && <span className="stars-label" aria-hidden="true">{value} out of 5</span>}
      </div>
      {error && <span className="field-error" role="alert">{error}</span>}
    </fieldset>
  )
}
