import { useEffect, useState } from 'react'

export default function CopyButton({ text }) {
  const [result, setResult] = useState(null) // { copied: true or false }

  useEffect(() => {
    if (!result?.copied) return
    const timer = setTimeout(() => setResult(null), 2000)
    return () => clearTimeout(timer)
  }, [result])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setResult({ copied: true })
    } catch {
      setResult({ copied: false })
    }
  }

  return (
    <>
      <button type="button" className="button button-primary" onClick={copy} disabled={!text.trim()}>
        Copy
      </button>
      <span className={result?.copied === false ? 'copy-failed' : 'copied'} role="status">
        {result?.copied && 'Copied'}
        {result?.copied === false && 'Couldn’t copy. Select the text and copy it yourself.'}
      </span>
    </>
  )
}
