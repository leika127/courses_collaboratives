import { readFileSync } from 'node:fs';
import { pool } from '../src/db.js';

// Charge le catalogue (20 rayons + articles) depuis sql/seed_catalogue.sql.
// Les données de test (sql/seed.sql) ne sont JAMAIS chargées par ce script.
//   en local  : npm run db:seed        (lit backend/.env)
//   en ligne  : npm run db:seed:prod   (lit backend/.env.production)
const remplir = async () => {
  const fichier = new URL('../../sql/seed_catalogue.sql', import.meta.url);
  const sql = readFileSync(fichier, 'utf8');

  try {
    // Sécurité : si des rayons existent déjà, on ne recharge pas (sinon doublons refusés)
    const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM category');
    if (rows[0].total > 0) {
      console.log(`Catalogue déjà présent (${rows[0].total} rayons) : rien à faire.`);
      return;
    }

    await pool.query(sql);
    const resultat = await pool.query(
      'SELECT (SELECT COUNT(*) FROM category)::int AS rayons, (SELECT COUNT(*) FROM item)::int AS articles',
    );
    const { rayons, articles } = resultat.rows[0];
    console.log(`Catalogue chargé : ${rayons} rayons, ${articles} articles.`);
  } catch (erreur) {
    console.error(`Échec du chargement du catalogue : ${erreur.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end(); // ferme la connexion pour que le script s'arrête
  }
  return;
};

remplir();
