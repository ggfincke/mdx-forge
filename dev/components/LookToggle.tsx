// dev/components/LookToggle.tsx
// switch the showcase between the default styles & the opt-in looks

import '@forge/components/styles/looks/soft-docs.css'
import '@forge/components/styles/looks/editor-native.css'
import '@forge/components/styles/looks/quiet-reader.css'

const LOOKS = [
  { id: undefined, label: 'Default' },
  { id: 'soft-docs', label: 'Soft docs' },
  { id: 'editor-native', label: 'Editor native' },
  { id: 'quiet-reader', label: 'Quiet reader' },
] as const

export type Look = (typeof LOOKS)[number]['id']

export function LookToggle({
  look,
  onChange,
}: {
  look: Look
  onChange: (look: Look) => void
})
{
  return (
    <div className="dev-theme-toggle">
      {LOOKS.map(({ id, label }) => (
        <button
          key={label}
          type="button"
          className={`dev-theme-btn ${look === id ? 'active' : ''}`}
          aria-pressed={look === id}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
