import bcrypt from 'bcryptjs';
import { userModel } from '../models/user.model.js';
import { httpError } from '../utils/httpError.js';

const listFamilyUsers = async (familyId) => {
  return await userModel.findAllByFamilyId(familyId);
};

// Ajoute un membre à la famille (créé par l'organisateur).
// Le nouveau membre a le rôle "member" et le mot de passe fourni (haché).
const ajouterMembre = async (familyId, { firstName, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // Règle métier : un email = un seul compte (vérification avant le hachage)
  const existant = await userModel.findByEmail(normalizedEmail);
  if (existant) {
    throw httpError(409, 'Cet email est déjà utilisé');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const membre = await userModel.create({
      firstName: firstName.trim(),
      email: normalizedEmail,
      passwordHash: passwordHash,
      role: 'member',
      familyId: familyId,
    });
    return membre;
  } catch (error) {
    // 23505 = deux ajouts du même email au même instant (sécurité de la base)
    if (error.code === '23505') {
      throw httpError(409, 'Cet email est déjà utilisé');
    }
    throw error;
  }
};

// Active ou désactive un membre de la famille (réservé à l'organisateur).
// Règles : le membre doit appartenir à la famille, et seuls les comptes
// "member" peuvent être désactivés (jamais un organisateur).
const changerStatutMembre = async (familyId, membreId, actif) => {
  const membre = await userModel.findById(membreId);

  if (!membre || membre.familyId !== familyId) {
    throw httpError(404, 'Membre introuvable dans votre famille');
  }
  if (membre.role !== 'member') {
    throw httpError(403, 'Seuls les comptes « membre » peuvent être désactivés');
  }

  return await userModel.setActive(membreId, actif);
};

export const userService = { listFamilyUsers, ajouterMembre, changerStatutMembre };
