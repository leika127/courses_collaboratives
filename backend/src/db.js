import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

// En ligne (Neon) : une seule variable DATABASE_URL, qui contient tout
// (adresse, utilisateur, mot de passe, base) et impose une connexion chiffrée (sslmode=require).
// En local (Docker) : les variables DB_* habituelles.
const configuration = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    };

export const pool = new Pool(configuration);

// Si PostgreSQL coupe une connexion inactive (redémarrage de Docker…),
// on l'affiche au lieu de laisser le serveur Node s'arrêter
pool.on('error', (error) => {
  console.error(`Connexion PostgreSQL perdue : ${error.message}`);
  return;
});
