import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { requete } from '../../api/client';
import './compte.css';

const Compte = () => {
  const [profil, setProfil] = useState(null);
  const [listes, setListes] = useState([]);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);

  // Au chargement de la page : on demande à l'API mon profil et les listes de ma famille
  useEffect(() => {
    const charger = async () => {
      try {
        const donneesProfil = await requete('/api/auth/me');
        const donneesListes = await requete('/api/listes');
        setProfil(donneesProfil.user);
        setListes(donneesListes);
      } catch (error) {
        setErreur(error.message);
      } finally {
        setChargement(false);
      }
      return;
    };
    charger();
    return;
  }, []);

  return (
    <>
      <header className="compte-entete">
        {profil && (
          <span className="compte-avatar" aria-hidden="true">
            {profil.firstName.charAt(0).toUpperCase()}
          </span>
        )}
        <h1>Mon compte</h1>
      </header>

      {erreur !== '' && <p className="compte-alerte" role="alert">{erreur}</p>}
      {chargement && <p className="compte-texte-doux">Chargement…</p>}

      {profil && (
        <section className="compte-carte">
          <div className="compte-ligne">
            <span className="compte-etiquette">Prénom</span>
            <span className="compte-valeur">{profil.firstName}</span>
          </div>
          <div className="compte-ligne">
            <span className="compte-etiquette">Email</span>
            <span className="compte-valeur">{profil.email}</span>
          </div>
          <div className="compte-ligne">
            <span className="compte-etiquette">Rôle</span>
            <span className="compte-valeur">
              {profil.role === 'organizer' ? 'Organisateur' : 'Membre'}
            </span>
          </div>
          <div className="compte-ligne">
            <span className="compte-etiquette">Famille</span>
            <span className="compte-valeur">{profil.familyName}</span>
          </div>
        </section>
      )}

      <h2>Mes listes</h2>
      <ul className="compte-liste">
        {/* Seulement les listes en cours : les listes terminées sont dans l'historique */}
        {listes.filter((liste) => !liste.termineeLe).map((liste) => (
          <li key={liste.id} className="compte-liste-item">
            {liste.name}
          </li>
        ))}
      </ul>

      <Link to="/historique" className="compte-lien">
        Voir l’historique de mes courses
      </Link>

      <Link to="/utilisateurs" className="compte-lien">
        Voir les membres de ma famille
      </Link>
    </>
  );
};

export default Compte;