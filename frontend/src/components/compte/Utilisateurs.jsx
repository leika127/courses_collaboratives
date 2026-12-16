import { useEffect, useState } from 'react';
import { requete } from '../../api/client';
import { useAuth } from '../../AuthContext';

const Utilisateurs = () => {
  const { utilisateur } = useAuth();
  const estOrganisateur = utilisateur?.role === 'organizer';

  // Les champs du formulaire d'ajout d'un membre
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [messageAjout, setMessageAjout] = useState('');
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  const [membres, setMembres] = useState([]);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);

  // Au chargement de la page : on demande à l'API les membres de ma famille
  useEffect(() => {
    const charger = async () => {
      try {
        const donnees = await requete('/api/users');
        setMembres(donnees);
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

  // Envoie le nouveau membre à l'API, puis l'ajoute à la liste affichée
  const ajouterMembre = async (evenement) => {
    evenement.preventDefault(); // empêche le rechargement de la page par le navigateur
    setMessageAjout('');
    try {
      const membreCree = await requete('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          firstName: prenom,
          email: email,
          password: motDePasse,
        }),
      });
      setMembres((liste) => {
        return [...liste, membreCree];
      });
      setPrenom('');
      setEmail('');
      setMotDePasse('');
      setMessageAjout(`${membreCree.firstName} a bien été ajouté.`);
    } catch (error) {
      setMessageAjout(error.message);
    }
    return;
  };

  // Active ou désactive un membre, puis met à jour la liste affichée
  const basculerStatut = async (membre) => {
    try {
      const membreMaj = await requete(`/api/users/${membre.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !membre.isActive }),
      });
      setMembres((liste) => {
        return liste.map((m) => {
          return m.id === membreMaj.id ? membreMaj : m;
        });
      });
    } catch (error) {
      setErreur(error.message);
    }
    return;
  };

  return (
    <>
      <header className="entete-liste">
        <h1>Ma famille</h1>
        <p className="sous-titre">
          {membres.length} membre{membres.length > 1 ? 's' : ''}
        </p>
      </header>

      {erreur !== '' && (
        <p className="alerte" role="alert">
          {erreur}
        </p>
      )}
      {chargement && <p className="texte-gris">Chargement…</p>}
      {estOrganisateur && (
        <form className="carte formulaire" onSubmit={ajouterMembre}>
          <h2>Ajouter un membre</h2>

          <label htmlFor="prenom">Prénom</label>
          <input
            id="prenom"
            type="text"
            value={prenom}
            onChange={(evenement) => {
              return setPrenom(evenement.target.value);
            }}
            required
          />

          <label htmlFor="email">Adresse email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(evenement) => {
              return setEmail(evenement.target.value);
            }}
            required
          />

          <label htmlFor="mot-de-passe">Mot de passe provisoire</label>
          <div className="champ-mot-de-passe">
            <input
              id="mot-de-passe"
              type={motDePasseVisible ? 'text' : 'password'}
              value={motDePasse}
              onChange={(evenement) => {
                return setMotDePasse(evenement.target.value);
              }}
              minLength={8}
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

          {messageAjout !== '' && (
            <p className="texte-gris" role="status">
              {messageAjout}
            </p>
          )}

          <button type="submit" className="bouton">
            Ajouter le membre
          </button>
        </form>
      )}

      <section className="liste-articles">
        {membres.map((membre) => (
          <div key={membre.id} className="ligne-article ligne-membre">
            <span className="avatar" aria-hidden="true">
              {membre.firstName.charAt(0).toUpperCase()}
            </span>
            <div className="membre-corps">
              <div className="membre-entete">
                <div className="nom-article">
                  <strong>{membre.firstName}</strong>
                  <br />
                  <span className="texte-gris">{membre.email}</span>
                </div>
                <span className="badge">
                  {membre.role === 'organizer' ? 'Organisateur' : 'Membre'}
                </span>
                {membre.isActive === false && (
                  <span className="badge badge-inactif">Inactif</span>
                )}
              </div>
              {estOrganisateur && membre.role === 'member' && (
                <div className="membre-actions">
                  <button
                    type="button"
                    className="bouton-petit"
                    onClick={() => {
                      return basculerStatut(membre);
                    }}
                  >
                    {membre.isActive ? 'Désactiver' : 'Réactiver'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </section>
    </>
  );
};

export default Utilisateurs;
