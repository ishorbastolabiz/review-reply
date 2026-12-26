import { TONES } from '../utils/tones'

export default function TonePicker({ value, onChange }) {
  return (
    <fieldset className="field">
      <legend className="field-label">Tone</legend>
      <div className="tones">
        {TONES.map((tone) => (
          <label key={tone} className={tone === value ? 'tone tone-on' : 'tone'}>
            <input
              type="radio"
              name="tone"
              className="visually-hidden"
              value={tone}
              checked={tone === value}
              onChange={() => onChange(tone)}
            />
            {tone}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
