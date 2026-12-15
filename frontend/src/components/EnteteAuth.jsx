// Bandeau d'accueil affiché au-dessus des pages Connexion et Inscription
function EnteteAuth() {
  return (
    <header className="auth-hero">
      <span className="auth-logo" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="62" height="62" fill="none">
          {/* anse du panier */}
          <path d="M21 27c0-13 22-13 22 0" stroke="#1f4d3a" strokeWidth="4.5" strokeLinecap="round" />
          {/* panier */}
          <rect x="11" y="26" width="42" height="28" rx="10" fill="#1f4d3a" />
          {/* coche : « c'est dans le panier » */}
          <path d="M22 40l7 7 13-14" stroke="#cfe3a8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          {/* petite feuille */}
          <path d="M44 14c6-1 10 2 10 8-6 1-10-2-10-8z" fill="#7fae4f" />
        </svg>
      </span>
      <p className="auth-marque">Course &amp; Co</p>
      <p className="auth-accroche">Une seule liste pour toute la famille.</p>
      <div className="auth-fruits" aria-hidden="true">
        <span>🥕</span>
        <span>🍋</span>
        <span>🥖</span>
        <span>🧀</span>
      </div>
    </header>
  )
}

export default EnteteAuth
