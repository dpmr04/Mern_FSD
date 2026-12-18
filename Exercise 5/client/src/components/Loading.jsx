export default function Loading({ children = 'Loading...' }) {
  return <p className="loading" role="status">{children}</p>
}
