import { Link } from 'react-router'

export default function NotAllowedPage() {
  return (
    <main className="page-shell narrow">
      <section className="panel">
        <p className="eyebrow">ACCESS</p>
        <h1>Not allowed</h1>
        <p>Your account does not have permission to open this page.</p>
        <p><Link to="/dashboard">Return to dashboard</Link></p>
      </section>
    </main>
  )
}
