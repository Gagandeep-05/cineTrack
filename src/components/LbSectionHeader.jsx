// src/components/LbSectionHeader.jsx — Letterboxd-style section header
export default function LbSectionHeader({ label, title, action, onAction }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        {label && <span className="section-label">{label}</span>}
        {title && <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--c-white)', letterSpacing: '-0.02em' }}>{title}</span>}
      </div>
      {action && (
        <button onClick={onAction}
          style={{ fontSize: 11, color: 'var(--c-text-dim)', background: 'none', border: 'none', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--c-green)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--c-text-dim)'}
        >{action}</button>
      )}
    </div>
  )
}
