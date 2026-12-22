import { Link } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'

export function DefaultNotFound() {
  return (
    <div className="p-6">
      <h1>404 - Page Not Found</h1>
      <Link to="/">Back to Home</Link>
    </div>
  )
}

export function DefaultError({ error, reset }: ErrorComponentProps) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'An unexpected error occurred'

  return (
    <div className="p-6">
      <h1>Something went wrong</h1>
      <p>{message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  )
}
