import StarIcon from './StarIcon'

const STARS = [1, 2, 3, 4, 5]
const RATING = 2

// Fixed text for the welcome page. It never calls the reply service.
// The reply follows the same rules as real ones: see "Rules for replies" in docs/PRD.md.
export default function ExampleReply() {
  return (
    <section className="stack" aria-labelledby="example-title">
      <div className="example-heading">
        <h2 id="example-title" className="example-label">Example</h2>
        <p className="muted">Made-up review and business</p>
      </div>
      <div className="columns example">
        <figure className="panel stack">
          <figcaption><h3>The review</h3></figcaption>
          <div className="example-stars" role="img" aria-label={`${RATING} out of 5 stars`}>
            {STARS.map((star) => (
              <span key={star} className={star <= RATING ? 'star star-on' : 'star'}>
                <StarIcon />
              </span>
            ))}
          </div>
          <blockquote>
            The coffee was lovely, but we waited 25 minutes for two sandwiches and nobody told us
            why. Disappointing for a Saturday lunch.
          </blockquote>
        </figure>
        <figure className="panel stack example-reply">
          <figcaption><h3>Suggested reply</h3></figcaption>
          <p className="muted">Friendly tone</p>
          <blockquote className="stack">
            <p>
              Thank you for telling us about your visit. I’m glad you enjoyed the coffee, but I’m
              sorry you waited 25 minutes for two sandwiches, and that nobody told you why. That’s a
              frustrating way to spend a Saturday lunch. I’d like to hear more about what happened.
              Please contact us directly at 555-0142.
            </p>
            <p>Maria, The Corner Cafe</p>
          </blockquote>
        </figure>
      </div>
    </section>
  )
}
