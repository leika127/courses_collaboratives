-- =====================================================================
-- roles.sql : utilisateur PostgreSQL de l'application, à droits minimum
-- À lancer UNE fois, avec le compte administrateur de la base (DB_USER).
-- Le mot de passe ne doit JAMAIS être écrit dans ce fichier.
--
-- Git Bash :
--   docker exec -i courses_collaboratives_db psql -U <DB_USER> -d courses_collaboratives -v app_password="<MOT_DE_PASSE>" < sql/roles.sql
-- =====================================================================

CREATE USER courses_app WITH PASSWORD :'app_password';

GRANT CONNECT ON DATABASE courses_collaboratives TO courses_app;
GRANT USAGE ON SCHEMA public TO courses_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO courses_app;

-- Les colonnes SERIAL (id) utilisent des séquences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO courses_app;