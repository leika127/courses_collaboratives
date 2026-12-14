import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { errorHandler } from './middlewares/errorHandler.js';
import { authRouter } from './routes/auth.routes.js';
import { listesRouter } from './routes/listes.js';
import { itemsRouter } from './routes/items.js';
import { categoriesRouter } from './routes/categories.js';
import { userRouter } from './routes/user.routes.js';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// app.js : CE QUE FAIT l'application (middlewares, routes)
// Il ne démarre PAS le serveur : c'est le rôle de server.js
export const app = express();

// CORS : seules ces adresses (le front) ont le droit d'appeler l'API depuis un navigateur.
// Elles viennent de CORS_ORIGIN (séparées par des virgules), vérifiée au démarrage par server.js.
const originesAutorisees = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origine) => {
    return origine.trim();
  });

app.use(
  cors({
    origin: originesAutorisees,
    credentials: true,
  }),
);
app.use(express.json()); // lit le corps JSON → req.body
app.use(cookieParser()); // lit les cookies → req.cookies

// Vérifie que l'API répond (l'adresse / est réservée au site React en production)
app.get('/api', (req, res) => {
  return res.send('Ok, la connexion est établie !');
});

// Documentation de l'API : /api-docs
const swaggerDocument = JSON.parse(
  readFileSync(new URL('../swagger.json', import.meta.url), 'utf8'),
);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Branchement des routeurs avec leurs préfixes
app.use('/api/auth', authRouter);
app.use('/api/listes', listesRouter);
app.use('/api/users', userRouter);
app.use('/api/items', itemsRouter);
app.use('/api/categories', categoriesRouter);

// En production : Express sert aussi le site React construit (frontend/dist),
// pour que le site et l'API soient à la même adresse
if (process.env.NODE_ENV === 'production') {
  const dossierFront = fileURLToPath(
    new URL('../../frontend/dist', import.meta.url),
  );
  app.use(express.static(dossierFront));

  // Toute autre adresse (ex. /liste, /rayons/3) renvoie index.html :
  // c'est React Router qui affiche ensuite la bonne page
  app.get('/{*chemin}', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next(); // une route d'API inconnue reste une erreur 404, pas une page du site
    }
    return res.sendFile('index.html', { root: dossierFront });
  });
}

// Toujours en DERNIER : reçoit les erreurs de tout ce qui est au-dessus
app.use(errorHandler);
