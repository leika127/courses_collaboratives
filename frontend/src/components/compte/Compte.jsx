import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { requete } from '../../api/client';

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
      <h1>Mon compte</h1>

      {erreur !== '' && <p role="alert">{erreur}</p>}
      {chargement && <p>Chargement…</p>}

      {profil && (
        <section>
          <p>Prénom : {profil.firstName}</p>
          <p>Email : {profil.email}</p>
          <p>Rôle : {profil.role === 'organizer' ? 'Organisateur' : 'Membre'}</p>
          <p>Famille : {profil.familyName}</p>
        </section>
      )}

      <h2>Mes listes</h2>
      <ul>
        {listes.map((liste) => (
          <li key={liste.id}>{liste.name}</li>
        ))}
      </ul>

      <Link to="/utilisateurs">Voir les membres de ma famille</Link>
    </>
  );
};

export default Compte;