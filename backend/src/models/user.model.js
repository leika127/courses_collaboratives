import { pool } from '../db.js';

// Cherche un utilisateur par son email (sans tenir compte des majuscules)
const findByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT id,
            name          AS "firstName",
            email,
            password_hash AS "passwordHash",
            role,
            is_active AS "isActive",
            family_id AS "familyId"
     FROM User_app
     WHERE lower(email) = lower($1)`,
    [email],
  );
  return rows[0] ?? null;
};

// Cherche un utilisateur par son id (SANS le hash : sert à renvoyer le profil)
const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT u.id,
            u.name AS "firstName",
            u.email,
            u.role,
            u.is_active AS "isActive",
            u.family_id AS "familyId",
            f.name AS "familyName"
     FROM User_app u
     JOIN Family f ON f.id = u.family_id
     WHERE u.id = $1`,
    [id],
  );
  return rows[0] ?? null;
};

const findAllByFamilyId = async (familyId) => {
  const { rows } = await pool.query(
    `SELECT id,
            name AS "firstName",
            email,
            role,
            is_active AS "isActive",
            date_created AS "dateCreated"
     FROM User_app
     WHERE family_id = $1
     ORDER BY id`,
    [familyId],
  );
  return rows;
};
// Crée un utilisateur et le renvoie (SANS le hash du mot de passe)
// db : la connexion à utiliser (pool par défaut, ou le client d'une transaction)
const create = async (
  { firstName, email, passwordHash, role, familyId },
  db = pool,
) => {
  const { rows } = await db.query(
    `INSERT INTO User_app (name, email, password_hash, role, family_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id,
               name AS "firstName",
               email,
               role,
               family_id  AS "familyId"`,
    [firstName, email, passwordHash, role, familyId],
  );
  return rows[0];
};

// Active ou désactive un compte, et renvoie la ligne mise à jour (SANS le hash)
const setActive = async (id, isActive) => {
  const { rows } = await pool.query(
    `UPDATE User_app
        SET is_active = $2
      WHERE id = $1
  RETURNING id,
            name AS "firstName",
            email,
            role,
            is_active AS "isActive",
            family_id AS "familyId"`,
    [id, isActive],
  );
  return rows[0] ?? null;
};

export const userModel = { findByEmail, findById, create, findAllByFamilyId, setActive };
