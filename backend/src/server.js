import 'dotenv/config';
import { app } from './app.js';

// server.js : DÉMARRE l'application définie dans app.js

// Aucune adresse ni aucun port n'est écrit dans le code : tout vient du .env (ou de Render).
// S'il manque une variable indispensable, on refuse de démarrer avec un message clair.
const variablesObligatoires = ['JWT_SECRET', 'PORT', 'CORS_ORIGIN'];
const manquantes = variablesObligatoires.filter((nom) => {
  return !process.env[nom];
});
if (manquantes.length > 0) {
  console.error(
    `Variable(s) manquante(s) : ${manquantes.join(', ')}. Copie backend/.env.exemple en backend/.env et remplis-le.`,
  );
  process.exit(1);
}

const PORT = process.env.PORT;

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Impossible de démarrer le serveur : ${error.message}`);
    return;
  }
  console.log(`Fonctionne sur le port ${PORT}`);
  return;
});
