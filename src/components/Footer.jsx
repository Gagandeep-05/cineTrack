// src/components/Footer.jsx
// ─────────────────────────────────────────────────────────────────────────────
// Simple footer — add social links or attribution here.
// ─────────────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-secondary)] py-4 text-center text-sm text-[var(--color-text-muted)]">
      © {new Date().getFullYear()} CineTrack — Built with ❤️ using MERN Stack
    </footer>
  )
}

export default Footer
