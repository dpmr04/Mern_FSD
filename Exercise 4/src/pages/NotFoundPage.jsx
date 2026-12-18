import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <main className="card">
      <h1>D.P - Page Not Found</h1>
      <Link to="/">Go home</Link>
    </main>
  )
}
