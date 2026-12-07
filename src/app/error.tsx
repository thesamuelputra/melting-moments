'use client'
 
import { useEffect } from 'react'
import { SITE } from '@/lib/seo'
 
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])
 
  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', backgroundColor: 'var(--clr-bone)', color: 'var(--clr-ink)', padding: '2rem' }}>
      <h1 className="haus-display" style={{ textTransform: 'uppercase', marginBottom: '2rem', fontSize: 'clamp(3rem, 8vw, 6rem)' }}>Something went wrong</h1>
      <p style={{ fontSize: 'var(--text-secondary)', fontFamily: 'var(--font-serif)', maxWidth: '50ch', opacity: 0.8, marginBottom: '4rem' }}>
        This page did not load. Try again, or call us at{' '}
        <a href={SITE.phoneHref} style={{ color: 'var(--clr-ink)' }}>{SITE.phoneDisplay}</a>.
      </p>
      <button onClick={() => reset()} className="btn-solid">
        Try again
      </button>
    </div>
  )
}
