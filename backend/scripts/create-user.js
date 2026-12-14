import { pool } from '../src/db.js';

// Crée (ou met à jour) l'utilisateur PostgreSQL de l'application, à droits minimum :
// il peut lire et écrire les données, mais pas créer, modifier ou supprimer des tables.
// C'est lui que l'appli utilise en ligne, à la place du compte administrateur.
// Le mot de passe vient de la variable APP_DB_PASSWORD (jamais écrit dans le code).
//   en local  : npm run db:create-user        (lit backend/.env)
//   en ligne  : npm run db:create-user:prod   (lit backend/.env.production)
const NOM_UTILISATEUR = 'courses_app';

const creerUtilisateur = async () => {
  const motDePasse = process.env.APP_DB_PASSWORD;
  if (!motDePasse || motDePasse.length < 32) {
    console.error('APP_DB_PASSWORD manquant ou trop court (32 caractères minimum).');
    process.exitCode = 1;
    await pool.end();
    return;
  }

  const client = await pool.connect();
  try {
    // Les noms et le mot de passe ne peuvent pas passer par $1 dans ces commandes :
    // on les protège avec escapeIdentifier / escapeLiteral (contre l'injection SQL)
    const utilisateur = client.escapeIdentifier(NOM_UTILISATEUR);
    const secret = client.escapeLiteral(motDePasse);
    const { rows } = await client.query('SELECT current_database() AS base');
    const base = client.escapeIdentifier(rows[0].base);

    await client.query('BEGIN');

    const existe = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [
      NOM_UTILISATEUR,
    ]);
    if (existe.rowCount === 0) {
      await client.query(`CREATE ROLE ${utilisateur} WITH LOGIN PASSWORD ${secret}`);
    } else {
      await client.query(`ALTER ROLE ${utilisateur} WITH LOGIN PASSWORD ${secret}`);
    }

    // Droits minimum : se connecter, lire et écrire les données (pas de CREATE, DROP, ALTER)
    await client.query(`GRANT CONNECT ON DATABASE ${base} TO ${utilisateur}`);
    await client.query(`GRANT USAGE ON SCHEMA public TO ${utilisateur}`);
    await client.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${utilisateur}`,
    );
    // Les colonnes SERIAL (id) utilisent des séquences
    await client.query(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${utilisateur}`);
    // Mêmes droits sur les tables créées plus tard par une future migration
    await client.query(
      `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${utilisateur}`,
    );
    await client.query(
      `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO ${utilisateur}`,
    );

    await client.query('COMMIT');
    console.log(`Utilisateur ${NOM_UTILISATEUR} prêt (lecture et écriture des données uniquement).`);
  } catch (erreur) {
    await client.query('ROLLBACK');
    console.error(`Échec de la création de l'utilisateur : ${erreur.message}`);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end(); // ferme la connexion pour que le script s'arrête
  }
  return;
};

creerUtilisateur();
