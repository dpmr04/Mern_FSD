import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <main className="page-shell narrow">
      <section className="panel">
        <h1>Page not found</h1>
        <Link to="/">Return home</Link>
      </section>
    </main>
  )
}
