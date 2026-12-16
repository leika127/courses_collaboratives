import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const Connexion = () => {
  const { utilisateur, connecter } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);

  // Déjà connecté : pas besoin de cette page
  if (utilisateur) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErreur('');
    setEnvoiEnCours(true);
    try {
      await connecter(email, motDePasse);
      navigate('/');
    } catch (error) {
      setErreur(error.message);
    } finally {
      setEnvoiEnCours(false);
    }
    return;
  };

  return (
    <form className="carte formulaire" onSubmit={handleSubmit}>
      <h1>Connexion</h1>
      {erreur !== '' && (
        <p className="alerte" role="alert">
          {erreur}
        </p>
      )}

      <div className="champ">
        <label htmlFor="email">Adresse email</label>
        <input
          id="email"
          type="email"
          value={email}
          autoComplete="email"
          onChange={(event) => {
            return setEmail(event.target.value);
          }}
          required
        />
      </div>

      <div className="champ">
        <label htmlFor="mot-de-passe">Mot de passe</label>
        <div className="champ-mot-de-passe">
          <input
            id="mot-de-passe"
            type={motDePasseVisible ? 'text' : 'password'}
            value={motDePasse}
            autoComplete="current-password"
            onChange={(event) => {
              return setMotDePasse(event.target.value);
            }}
            required
          />
          <button
            type="button"
            className="bouton-oeil"
            onClick={() => {
              return setMotDePasseVisible(!motDePasseVisible);
            }}
            aria-label={
              motDePasseVisible
                ? 'Masquer le mot de passe'
                : 'Afficher le mot de passe'
            }
          >
            {motDePasseVisible ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <button type="submit" className="bouton" disabled={envoiEnCours}>
        {envoiEnCours ? 'Connexion…' : 'Se connecter'}
      </button>
      <p className="texte-gris">
        Pas encore de compte ?{' '}
        <Link to="/inscription">Créer le compte de ma famille</Link>
      </p>
    </form>
  );
};

export default Connexion;
