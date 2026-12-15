import { pool } from '../db.js';
import { listeModel } from '../models/listeModel.js';

// Petite fonction utilitaire pour gérer les erreurs métiers proprement
function erreurMetier(status, message) {
  return Object.assign(new Error(message), { status });
}

// Règle métier : la liste doit exister ET appartenir à la famille de la personne connectée
const trouverListeDeLaFamille = async (listId, familyId) => {
  const liste = await listeModel.trouverParId(listId);
  if (!liste) {
    throw erreurMetier(404, 'Liste de courses introuvable');
  }
  if (liste.familyId !== familyId) {
    throw erreurMetier(403, "Cette liste n'appartient pas à votre famille");
  }
  return liste;
};

// Comme au-dessus, mais refuse aussi les listes terminées (elles sont en lecture seule)
const trouverListeEnCours = async (listId, familyId) => {
  const liste = await trouverListeDeLaFamille(listId, familyId);
  if (liste.termineeLe) {
    throw erreurMetier(
      409,
      'Ces courses sont terminées : elles sont dans l’historique et ne se modifient plus',
    );
  }
  return liste;
};

// Si tous les articles sont pris : la liste passe dans l'historique
// ET la famille repart avec une nouvelle liste vide (le tout dans une transaction)
const terminerSiComplete = async (listId, familyId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const terminee = await listeModel.terminerSiComplete(listId, client);
    if (terminee) {
      await listeModel.creer('Ma liste', familyId, client);
    }
    await client.query('COMMIT');
    return terminee;
  } catch (erreur) {
    await client.query('ROLLBACK');
    throw erreur;
  } finally {
    client.release();
  }
};

export const listeService = {
  async recupererListesDeLaFamille(familyId) {
    return await listeModel.trouverParFamille(familyId);
  },

  async recupererHistorique(familyId) {
    return await listeModel.trouverHistorique(familyId);
  },

  async recupererArticlesDeLaListe(listId, familyId) {
    // Règle métier : la liste existe et appartient à la famille
    await trouverListeDeLaFamille(listId, familyId);

    const articles = await listeModel.trouverArticlesParListeId(listId);
    return articles;
  },

  // On ne supprime que des courses TERMINÉES (jamais la liste en cours)
  async supprimerCourseTerminee(listId, familyId) {
    const liste = await trouverListeDeLaFamille(listId, familyId);
    if (!liste.termineeLe) {
      throw erreurMetier(
        409,
        'Seules les courses terminées peuvent être supprimées de l’historique',
      );
    }
    await listeModel.supprimerListe(listId);
  },

  async modifierArticle(listId, familyId, articleId, { achete, quantity }) {
    if (achete === undefined && quantity === undefined) {
      throw erreurMetier(422, 'Aucun champ à modifier');
    }
    if (achete !== undefined && typeof achete !== 'boolean') {
      throw erreurMetier(422, '"achete" doit être un booléen');
    }
    if (
      quantity !== undefined &&
      (!Number.isInteger(quantity) || quantity < 1)
    ) {
      throw erreurMetier(
        422,
        '"quantity" doit être un entier supérieur ou égal à 1',
      );
    }

    await trouverListeEnCours(listId, familyId);

    const article = await listeModel.modifierArticle(listId, articleId, {
      achete,
      quantity,
    });
    if (!article) throw erreurMetier(404, 'Article introuvable');

    // On vient de cocher un article : c'était peut-être le dernier
    let listeTerminee = false;
    if (article.achete === true) {
      listeTerminee = await terminerSiComplete(listId, familyId);
    }
    return { ...article, listeTerminee };
  },

  async supprimerArticle(listId, familyId, articleId) {
    await trouverListeEnCours(listId, familyId);

    const supprime = await listeModel.supprimerArticle(listId, articleId);
    if (!supprime) throw erreurMetier(404, 'Article introuvable');
  },

  async ajouterArticle(listId, familyId, { itemId, quantity = 1 }) {
    if (!Number.isInteger(itemId)) {
      throw erreurMetier(422, '"itemId" doit être un entier');
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw erreurMetier(
        422,
        '"quantity" doit être un entier supérieur ou égal à 1',
      );
    }

    await trouverListeEnCours(listId, familyId);

    const item = await listeModel.trouverItemParId(itemId);
    if (!item) throw erreurMetier(404, 'Article du catalogue introuvable');

    return await listeModel.ajouterArticle(listId, itemId, quantity);
  },
};