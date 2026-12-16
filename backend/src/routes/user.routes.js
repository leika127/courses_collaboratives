import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import { auth } from '../middlewares/auth.js';
import { organisateurSeulement } from '../middlewares/roles.js';

export const userRouter = Router();

// Toutes les routes des membres sont réservées aux personnes connectées
userRouter.use(auth);

userRouter.get('/', userController.list);
// Ajout d'un membre : réservé à l'organisateur de la famille
userRouter.post('/', organisateurSeulement, userController.ajouter);
// Activer/désactiver un membre : réservé à l'organisateur de la famille
userRouter.patch('/:id', organisateurSeulement, userController.changerStatut);
