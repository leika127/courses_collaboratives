import { userService } from '../services/userService.js';
import { httpError } from '../utils/httpError.js';

const PASSWORD_MIN_LENGTH = 8;

// Vrai si la valeur est du texte qui contient autre chose que des espaces
const isFilled = (value) => {
  return typeof value === 'string' && value.trim() !== '';
};

// GET /api/users : la liste des membres de la famille
const list = async (req, res) => {
  const users = await userService.listFamilyUsers(req.utilisateur.familyId);
  return res.status(200).json(users);
};

// POST /api/users : l'organisateur ajoute un membre à sa famille
const ajouter = async (req, res) => {
  const { firstName, email, password } = req.body ?? {};

  if (!isFilled(firstName) || !isFilled(email) || !isFilled(password)) {
    throw httpError(400, 'Prénom, email et mot de passe sont obligatoires');
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw httpError(
      400,
      `Le mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères`,
    );
  }

  const membre = await userService.ajouterMembre(req.utilisateur.familyId, {
    firstName: firstName,
    email: email,
    password: password,
  });
  return res.status(201).json(membre);
};

// PATCH /api/users/:id : l'organisateur active ou désactive un membre
const changerStatut = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, 'Identifiant de membre invalide');
  }

  const { isActive } = req.body ?? {};
  if (typeof isActive !== 'boolean') {
    throw httpError(400, 'Le champ isActive (true/false) est obligatoire');
  }

  const membre = await userService.changerStatutMembre(
    req.utilisateur.familyId,
    id,
    isActive,
  );
  return res.status(200).json(membre);
};

export const userController = { list, ajouter, changerStatut };
