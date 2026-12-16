import { useState } from 'react'

export default function ConfirmInline({
  label,
  prompt,
  onConfirm,
  disabled = false,
  running = false,
  className = '',
}) {
  const [confirming, setConfirming] = useState(false)

  if (!confirming) {
    return (
      <button type="button" className={className} disabled={disabled} onClick={() => setConfirming(true)}>
        {label}
      </button>
    )
  }

  return (
    <span className="inline-confirm">
      <span>{prompt}</span>
      <button
        type="button"
        className={className}
        disabled={disabled || running}
        onClick={async () => {
          await onConfirm()
          setConfirming(false)
        }}
      >
        {running ? 'Please wait...' : 'Yes'}
      </button>
      <button type="button" className="button-muted" disabled={running} onClick={() => setConfirming(false)}>
        No
      </button>
    </span>
  )
}
