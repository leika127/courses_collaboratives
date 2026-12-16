import { ErreurHttp } from '../errors.js';

// À placer APRÈS le middleware auth : seul l'organisateur de la famille
// (rôle "organizer") peut continuer. Un simple membre reçoit une erreur 403.
export function organisateurSeulement(req, res, next) {
  if (req.utilisateur.role !== 'organizer') {
    throw new ErreurHttp(403, "Action réservée à l'organisateur de la famille");
  }
  return next();
}
