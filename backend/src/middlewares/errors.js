import { ErreurHttp } from '../errors.js';

// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  if (err instanceof ErreurHttp) {
    return res.status(err.status).json({ message: err.message, erreurs: err.details });
  }
  // JSON mal formé envoyé par le client
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Le corps de la requête doit être du JSON valide' });
  }
  console.error(err);
  res.status(500).json({ message: 'Erreur interne du serveur' });
}