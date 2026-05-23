// src/components/SectionHeader.jsx
// Reusable section title row used above every movie grid
function SectionHeader({ title, subtitle, action, onAction }) {
  return (
    <div className="flex items-end justify-between mb-5">
      <div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        {subtitle && (
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>
        )}
      </div>
      {action && (
        <button className="btn-ghost text-xs" onClick={onAction}
          style={{ padding: '6px 14px', fontSize: '0.75rem' }}
        >
          {action}
        </button>
      )}
    </div>
  )
}

export default SectionHeader
