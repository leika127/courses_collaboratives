-- =====================================================================
-- seed.sql : données de TEST, pour le développement en local uniquement
-- (« Famille Test », Camille, une liste et 2 courses terminées).
-- À charger APRÈS seed_catalogue.sql. Jamais en ligne (base Neon).
-- =====================================================================

-- 1. La famille
INSERT INTO Family (name)
VALUES ('Famille Test');

-- 2. L'utilisateur rattaché à la famille
INSERT INTO User_app (name, email, password_hash, role, family_id)
VALUES ('Camille', 'camille@test.fr', 'hash', 'organizer', 1);

-- 3. La liste de courses principale
INSERT INTO List (name, family_id)
VALUES ('Courses de la semaine', 1);

-- 4. Les articles de la liste (reliés par leur NOM, pas par leur numéro)
INSERT INTO List_item (list_id, item_id, quantity, is_checked)
SELECT 1, i.id, v.quantity, v.is_checked
FROM (VALUES
  ('Pommes', 6, false),
  ('Bananes', 5, false),
  ('Tomates', 4, false),
  ('Salade', 1, false),
  ('Steak haché', 2, false),
  ('Blancs de poulet', 2, false),
  ('Jambon blanc', 1, false),
  ('Filet de saumon', 2, false),
  ('Lait demi-écrémé', 2, false),
  ('Œufs x12', 1, false),
  ('Beurre doux', 1, false),
  ('Comté', 1, true),
  ('Baguette de tradition', 2, false),
  ('Frites surgelées', 1, false),
  ('Pâtes penne', 3, false),
  ('Riz basmati', 2, false),
  ('Huile d''olive', 1, false),
  ('Café moulu', 1, false),
  ('Jus d''orange', 2, false),
  ('Eau plate 1.5L', 4, false),
  ('Chocolat noir', 1, true),
  ('Shampooing doux', 1, false),
  ('Dentifrice', 2, false),
  ('Papier toilette', 1, false),
  ('Liquide vaisselle', 1, true),
  ('Lessive liquide', 1, false),
  ('Nettoyant sols', 1, false),
  ('Croquettes chat', 1, false),
  ('Sacs poubelle 30L', 1, false),
  ('Piles AA', 1, false)
) AS v(name, quantity, is_checked)
JOIN Item i ON i.name = v.name;

-- 5. Historique : deux courses déjà terminées (tous les articles sont pris)
INSERT INTO List (name, family_id, date_created, completed_at) VALUES
  ('Ma liste', 1, '2026-11-08 09:30', '2026-11-08 18:10'),
  ('Ma liste', 1, '2026-11-15 10:00', '2026-11-15 17:45');

INSERT INTO List_item (list_id, item_id, quantity, is_checked)
SELECT l.id, i.id, v.quantity, TRUE
FROM (VALUES
  ('2026-11-08 18:10', 'Pommes', 4),
  ('2026-11-08 18:10', 'Lait demi-écrémé', 2),
  ('2026-11-08 18:10', 'Baguette de tradition', 2),
  ('2026-11-08 18:10', 'Pâtes penne', 2),
  ('2026-11-15 17:45', 'Bananes', 6),
  ('2026-11-15 17:45', 'Steak haché', 2),
  ('2026-11-15 17:45', 'Café moulu', 1),
  ('2026-11-15 17:45', 'Jus d''orange', 2),
  ('2026-11-15 17:45', 'Dentifrice', 1)
) AS v(terminee_le, name, quantity)
JOIN List l ON l.family_id = 1 AND l.completed_at = v.terminee_le::timestamptz
JOIN Item i ON i.name = v.name;