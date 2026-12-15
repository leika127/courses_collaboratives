import { readFileSync } from 'node:fs';
import { pool } from '../src/db.js';

// Crée les tables à partir de sql/migration_up.sql.
// Sans risque si on le relance : chaque table utilise « CREATE TABLE IF NOT EXISTS ».
//   en local  : npm run db:migrate        (lit backend/.env)
//   en ligne  : npm run db:migrate:prod   (lit backend/.env.production)
const migrer = async () => {
  const fichier = new URL('../../sql/migration_up.sql', import.meta.url);
  const sql = readFileSync(fichier, 'utf8');

  try {
    await pool.query(sql);
    console.log('Migration terminée : les tables sont créées.');
  } catch (erreur) {
    console.error(`Échec de la migration : ${erreur.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end(); // ferme la connexion pour que le script s'arrête
  }
  return;
};

migrer();
