export default function Message({ message, errors = [], type = 'error' }) {
  if (!message && !errors.length) return null
  return (
    <div className={`message ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {message && <p>{message}</p>}
      {errors.length > 0 && (
        <ul>{errors.map((error, index) => <li key={`${error}-${index}`}>{error}</li>)}</ul>
      )}
    </div>
  )
}
