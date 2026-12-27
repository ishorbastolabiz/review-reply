import { Link } from 'react-router-dom'
import Brand from '../components/Brand'
import ExampleReply from '../components/ExampleReply'

const STEPS = [
  {
    title: 'Add your business details',
    text: 'Your business name, type and sign-off name. You only do this once.',
  },
  {
    title: 'Paste a review',
    text: 'Pick the star rating and a tone: Friendly, Professional or Apologetic.',
  },
  {
    title: 'Edit, copy and post',
    text: 'Change anything you like, then post the reply yourself.',
  },
]

const BENEFITS = [
  {
    title: 'Help with the hard ones',
    text: 'For 1 and 2 star reviews, the reply is written to thank, apologize and invite the customer to get in touch, not to argue.',
  },
  {
    title: 'In your customer’s language',
    text: 'The reply is written in the same language as the review.',
  },
  {
    title: 'You have the last word',
    text: 'KindReply never posts anything for you.',
  },
]

// What logged-out visitors see at "/". RequireLogin decides when to show it.
export default function WelcomePage() {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">
            <Brand />
          </span>
        </div>
      </header>
      <main className="page welcome">
        <section className="hero">
          <h1>Polite replies to your customer reviews, even the tough ones</h1>
          <p className="hero-text">
            KindReply helps small local businesses answer reviews: paste one in and get a short
            reply to edit and copy.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="button button-primary">
              Create an account
            </Link>
            <Link to="/login" className="button">
              Log in
            </Link>
          </div>
        </section>

        <ExampleReply />

        <section className="stack" aria-labelledby="steps-title">
          <h2 id="steps-title">How it works</h2>
          <ol className="three-columns">
            {STEPS.map(({ title, text }, index) => (
              <li key={title}>
                <span className="step-number" aria-hidden="true">{index + 1}</span>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="stack" aria-labelledby="benefits-title">
          <h2 id="benefits-title">Why use it</h2>
          <ul className="three-columns">
            {BENEFITS.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Keep this in step with what api/reply.js sends and what supabase/setup.sql saves. */}
        <section className="stack privacy-note" aria-labelledby="privacy-title">
          <h2 id="privacy-title">How reviews are processed</h2>
          <p>
            To write a reply, we send Google’s Gemini AI the review, star rating and tone, plus your
            business name and type. Google may use this text to improve its products, so remove
            names, phone numbers and other private details first.
          </p>
          <p>
            We don’t send Google your sign-off name or contact details. KindReply adds those
            afterwards.
          </p>
          <p>
            KindReply doesn’t save reviews or replies. It saves your login, your 18+ confirmation,
            your business details and how many replies you’ve used each day.
          </p>
        </section>

        <section className="stack welcome-end" aria-label="Get started">
          <Link to="/signup" className="button button-primary">
            Create an account
          </Link>
          <p className="muted">
            For business owners 18 or older. Not available in the EEA, the UK or Switzerland.
          </p>
        </section>
      </main>
    </>
  )
}
