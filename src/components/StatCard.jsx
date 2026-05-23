// src/components/StatCard.jsx
// Small stats card used in the dashboard header row
function StatCard({ icon, label, value, accent, sub }) {
  return (
    <div
      className="glass-card p-5 fade-up flex items-start gap-4"
      style={{ '--delay': '0ms' }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: accent ? `${accent}22` : 'var(--bg-elevated)' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold leading-none mb-0.5" style={{ color: accent || 'var(--text-primary)' }}>
          {value}
        </p>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
    </div>
  )
}

export default StatCard
