import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { requete } from '../../api/client';
import { iconeArticle } from '../../iconesRayons';
import './Historique.css';

// "2026-11-15T16:45:00.000Z" devient "15 novembre 2026"
const formaterDate = (dateIso) => {
  return new Date(dateIso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const Historique = () => {
  const [courses, setCourses] = useState([]);
  // Les articles de chaque course, chargés seulement quand on ouvre la carte : { idListe: [...] }
  const [articlesParListe, setArticlesParListe] = useState({});
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);

  // Au chargement de la page : on demande à l'API les courses terminées de ma famille
  useEffect(() => {
    const charger = async () => {
      try {
        const donnees = await requete('/api/listes/historique');
        setCourses(donnees);
      } catch (error) {
        setErreur(error.message);
      } finally {
        setChargement(false);
      }
    };
    charger();
  }, []);

  // Quand on ouvre une carte : on va chercher ses articles (une seule fois)
  const ouvrir = async (course) => {
    if (articlesParListe[course.id]) {
      return;
    }
    try {
      const articles = await requete(`/api/listes/${course.id}/articles`);
      setArticlesParListe((avant) => ({ ...avant, [course.id]: articles }));
    } catch (error) {
      setErreur(error.message);
    }
  };

  // Supprime des courses de l'historique (après confirmation, car c'est définitif)
  const supprimer = async (course) => {
    if (!window.confirm('Supprimer ces courses de l’historique ?')) {
      return;
    }
    try {
      await requete(`/api/listes/${course.id}`, { method: 'DELETE' });
      setCourses((avant) => avant.filter((c) => c.id !== course.id));
    } catch (error) {
      setErreur(error.message);
    }
  };

  return (
    <>
      <header className="entete-collant entete-rayon">
        <Link to="/" className="btn-retour" aria-label="Retour à l’accueil">←</Link>
        <div>
          <h1>Historique</h1>
          <span className="texte-gris">Les courses déjà terminées</span>
        </div>
      </header>

      {erreur !== '' && (
        <div className="alerte" role="alert">
          <span>⚠️ {erreur}</span>
        </div>
      )}

      {chargement && <p className="texte-gris">Chargement…</p>}

      {!chargement && courses.length === 0 && (
        <section className="etat-vide">
          <span className="etat-vide-icone" aria-hidden="true">🧾</span>
          <h2>Pas encore de courses terminées</h2>
          <p className="texte-gris">
            Quand tu as pris tous les articles de ta liste, elle arrive ici.
          </p>
          <Link to="/liste" className="bouton">Voir ma liste</Link>
        </section>
      )}

      <div className="historique-liste">
        {courses.map((course) => (
          <details
            key={course.id}
            className="course-terminee"
            onToggle={(evenement) => {
              if (evenement.currentTarget.open) {
                ouvrir(course);
              }
            }}
          >
            <summary>
              <span className="item-icone" aria-hidden="true">🧾</span>
              <span className="course-infos">
                <strong>Courses du {formaterDate(course.termineeLe)}</strong>
                <span className="texte-gris">
                  {course.nbArticles} article{course.nbArticles > 1 ? 's' : ''}
                </span>
              </span>
              <span className="course-fleche" aria-hidden="true">⌄</span>
              <button
                type="button"
                className="btn-supprimer"
                aria-label={`Supprimer les courses du ${formaterDate(course.termineeLe)}`}
                onClick={(evenement) => {
                  // Sans ça, le clic ouvrirait aussi la carte
                  evenement.preventDefault();
                  supprimer(course);
                }}
              >
                ✕
              </button>
            </summary>

            <ul className="course-articles">
              {(articlesParListe[course.id] ?? []).map((article) => (
                <li key={article.id}>
                  <span>{iconeArticle(article.nom)} {article.nom}</span>
                  <span className="badge">x{article.quantity}</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </>
  );
};

export default Historique;