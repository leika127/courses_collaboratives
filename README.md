# Courses collaboratives

Application web de liste de courses partagée pour les familles.
Projet réalisé à Ada Tech School dans le cadre du projet Lovelace Factory.

🔗 **Application en ligne : [courses-collaboratives.onrender.com](https://courses-collaboratives.onrender.com)**

> Hébergée sur une offre gratuite : le premier chargement peut prendre jusqu'à une minute, le temps que le serveur se réveille. Créez un compte pour tester.

---

## Sommaire

1. [Le projet](#le-projet)
2. [Stack technique](#stack-technique)
3. [Prérequis](#prérequis)
4. [Installation](#installation)
5. [Lancer le projet](#lancer-le-projet)
6. [Scripts disponibles](#scripts-disponibles)
7. [Dépendances du projet](#dépendances-du-projet)
8. [Structure du projet](#structure-du-projet)
9. [Intégration continue (CI)](#intégration-continue-ci)
10. [Gestion des secrets](#gestion-des-secrets)
11. [Mise en ligne (Render + Neon)](#mise-en-ligne-render--neon)
12. [Dépannage](#dépannage)
13. [Contribuer](#contribuer)
14. [Équipe](#équipe)

---

## Le projet

### Problématique

Les familles doivent gérer les courses tout en gérant le budget qui leur est attribué. Très souvent, les courses sont notées sur papier et sont oubliées ou perdues. Les personnes doivent donc se rappeler ce dont elles ont besoin.

### Cible prioritaire

Cette appli ciblera les familles, mais principalement la personne du foyer qui fera les courses (les parents / colocataires).

### Périmètre de la V1

| Dans la V1 | Hors V1 (plus tard) |
|---|---|
| Création de liste de courses par catégories et sous-catégories | Ajout de personnes via l'utilisateur principal |
| Possibilité de fixer un budget et d'en suivre la consommation | Gestion des droits pour chaque utilisateur |
| Ajout de courses en direct par chaque personne du foyer | Alerte en cas d'ajout sur la liste par les utilisateurs |
| Fonction de connexion | Comparaison de courses : suivi de 2 achats (statistiques / historique) |
| Suppression des doublons et vérification de la liste (avec validation) | Alarme pour rappeler la liste (logo de rappel) |
| | Application web compatible smartphone (hors connexion), puis application mobile pure |

## Stack technique

| Partie | Technologie |
|---|---|
| Frontend | React (Vite) + React Router |
| Backend | Node.js + Express |
| Base de données | PostgreSQL 18 (via Docker) |
| Qualité du code | ESLint |
| Intégration continue | GitHub Actions (lint + test à chaque PR) |

Le choix de cette stack est justifié dans les ADR : voir le dossier `docs/adr/`.

---

## Prérequis

Installer ces outils avant de commencer :

| Outil | Version minimale | Version testée | Vérifier l'installation |
|---|---|---|---|
| [Node.js](https://nodejs.org/) | 22.13 ou 24 et plus | 26.10.0 | `node -v` |
| npm (fourni avec Node.js) | 10 | 11.19.1 | `npm -v` |
| [Git](https://git-scm.com/) | 2.40 | 2.56.1 | `git --version` |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | Docker 24 + Compose v2 | Docker 29.9.3, Compose v5.7.0 | `docker --version` et `docker compose version` |
| PostgreSQL | 18 (image Docker `postgres:18`) | 18 | aucune installation : fourni par Docker |

> Le minimum de Node.js vient des dépendances du projet (concurrently 10, ESLint 10 et Vite 8).
> Python n'est pas nécessaire.

Docker Desktop doit être **lancé** (icône active) avant de démarrer la base de données.

---

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/leika127/courses_collaboratives.git
cd courses_collaboratives
```

### 2. Installer les dépendances

Le projet contient **trois** `package.json` (racine, backend, frontend). Il faut installer les dépendances dans chacun :

```bash
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

Toutes les dépendances (dont `swagger-ui-express`) sont déjà déclarées dans les `package.json` : un simple `npm install` dans chaque dossier suffit.

### 3. Configurer les variables d'environnement

Aucune adresse ni aucun port n'est écrit dans le code : tout vient de deux fichiers `.env`, à créer à partir de leurs modèles :

```bash
cp backend/.env.exemple backend/.env
cp frontend/.env.exemple frontend/.env
```

#### `backend/.env`

| Variable | Rôle | Exemple |
|---|---|---|
| `PORT` | Port du serveur Express (**obligatoire**) | `3000` |
| `DB_HOST` | Adresse de PostgreSQL | `localhost` |
| `DB_PORT` | Port de PostgreSQL | `5432` |
| `DB_USER` | Utilisateur PostgreSQL (créé par Docker au premier lancement) | `courses` |
| `DB_PASSWORD` | Mot de passe de cet utilisateur | `un_mot_de_passe_local` |
| `DB_NAME` | Nom de la base | `courses_collaboratives` |
| `JWT_SECRET` | Clé secrète qui signe les jetons de connexion (**obligatoire**, le serveur refuse de démarrer sans elle) | une longue chaîne aléatoire, voir la commande ci-dessous |
| `JWT_EXPIRES_IN` | Durée de validité d'une connexion | `7d` (7 jours) |
| `CORS_ORIGIN` | Adresse(s) du front autorisée(s) à appeler l'API, séparées par des virgules (**obligatoire**) | `http://localhost:5173` |

Si `JWT_SECRET`, `PORT` ou `CORS_ORIGIN` manque, le serveur refuse de démarrer et affiche la variable manquante.

Pour générer `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Les variables `DB_*` servent **à la fois** à l'API et à `docker-compose.yml`, qui crée l'utilisateur et la base avec ces valeurs : remplissez-les **avant** le premier `docker compose up`.

⚠️ Le fichier `backend/.env` contient des mots de passe : il est ignoré par Git et ne doit **jamais** être commité.

#### `frontend/.env` (développement local uniquement)

| Variable | Rôle | Exemple |
|---|---|---|
| `FRONT_PORT` | Port du serveur Vite (le front) | `5173` |
| `BACK_URL` | Adresse du back Express, vers laquelle Vite transmet les appels `/api` | `http://localhost:3000` |

`FRONT_PORT` doit correspondre à `CORS_ORIGIN` du back, et `BACK_URL` à son `PORT`. Ces variables ne servent qu'à `npm run dev` : en ligne, le site est construit (`npm run build`) puis servi par Express, à la même adresse que l'API.

### 4. Démarrer la base de données

```bash
cd backend
docker compose up -d
cd ..
```

### 5. Créer les tables et les données de test

**Rien à faire : c'est automatique.** Au **premier** `docker compose up`, PostgreSQL exécute tout seul, dans cet ordre :

1. `sql/migration_up.sql` : création des tables ;
2. `sql/seed_catalogue.sql` : le catalogue (20 rayons et leurs articles) ;
3. `sql/seed.sql` : données de test (une famille d'exemple, une liste et 2 courses terminées).

⚠️ Ces scripts ne s'exécutent que si la base est **vide** (premier lancement). Si le schéma SQL a changé depuis, ou pour repartir de zéro, il faut supprimer la base et la recréer (**cela efface toutes les données**) :

```bash
cd backend
docker compose down -v
docker compose up -d
cd ..
```

> `sql/migration_down.sql` **supprime toutes les tables**. Il ne fait pas partie de l'installation : ne l'exécutez que si vous voulez volontairement tout effacer.

---

## Lancer le projet

Depuis la **racine** du projet, avec la base de données démarrée :

```bash
npm run dev
```

Cette commande lance le backend et le frontend en même temps (grâce à `concurrently`).

| Service | Adresse |
|---|---|
| Frontend | http://localhost:5173 |
| API (backend) | http://localhost:3000 |
| Documentation de l'API (Swagger) | http://localhost:3000/api-docs |

### Premier lancement : créer un compte

Il n'y a **pas de compte de démonstration utilisable** : l'utilisateur présent dans `seed.sql` (Camille) n'a pas de vrai mot de passe et **ne peut pas se connecter**.

Pour tester l'application, cliquez sur **« Créer un compte »** depuis la page de connexion. L'inscription crée votre famille, votre compte (organisateur) et une liste de courses vide.

### Arrêter le projet

- Frontend et backend : `Ctrl + C` dans le terminal.
- Base de données :

```bash
cd backend
docker compose down
cd ..
```

---

## Scripts disponibles

### Racine

| Commande | Effet |
|---|---|
| `npm run dev` | Lance backend et frontend en même temps |
| `npm run dev:backend` | Lance uniquement le backend |
| `npm run dev:frontend` | Lance uniquement le frontend |
| `npm run lint` | Vérifie tout le code (backend + frontend) avec ESLint |
| `npm run test` | Lance les tests  |

> `npm run lint` et `npm run test` sont aussi exécutés automatiquement par le CI (voir [Intégration continue](#intégration-continue-ci)). Lancez-les en local avant de pousser.

### Backend (`backend/`)

| Commande | Effet |
|---|---|
| `npm run start:dev` | Lance le serveur avec nodemon (redémarrage automatique) |
| `npm start` | Lance le serveur sans redémarrage automatique |
| `npm run db:migrate` | Crée les tables (`sql/migration_up.sql`) ; sans risque si relancé |
| `npm run db:seed` | Charge le catalogue (`sql/seed_catalogue.sql`) s'il est absent |
| `npm run db:create-user` | Crée ou met à jour l'utilisateur `courses_app` à droits minimum (mot de passe : `APP_DB_PASSWORD`) |

> Chaque script `db:...` existe aussi en version `:prod` (ex. `npm run db:migrate:prod`) : il lit alors `backend/.env.production` pour agir sur la base en ligne (voir [Mise en ligne](#mise-en-ligne-render--neon)).

### Frontend (`frontend/`)

| Commande | Effet |
|---|---|
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run build` | Construit la version de production dans `dist/` |
| `npm run lint` | Vérifie le code avec ESLint |
| `npm run preview` | Affiche la version de production en local |

---

## Dépendances du projet

Ces dépendances sont installées automatiquement par `npm install` (étape 2). **Il n'y a aucune commande à lancer ici** : cette section explique seulement leur rôle.

### Racine

| Paquet | Type | Rôle |
|---|---|---|
| `concurrently` | développement | Lancer backend et frontend avec une seule commande |
| `eslint`, `@eslint/js`, `globals`, `@eslint-react/eslint-plugin` | développement | Vérifier la qualité du code (backend et frontend) |

### Backend

| Paquet | Type | Rôle |
|---|---|---|
| `express` | principale | Créer le serveur et les routes de l'API |
| `pg` | principale | Communiquer avec PostgreSQL |
| `dotenv` | principale | Lire les variables du fichier `.env` |
| `cors` | principale | Autoriser le frontend à appeler l'API |
| `bcryptjs` | principale | Hacher les mots de passe |
| `jsonwebtoken` | principale | Créer et vérifier les jetons de connexion (JWT) |
| `cookie-parser` | principale | Lire le cookie de connexion |
| `swagger-ui-express` | principale | Afficher la documentation de l'API sur `/api-docs` |
| `nodemon` | développement | Redémarrer le serveur à chaque modification |

### Frontend

| Paquet | Type | Rôle |
|---|---|---|
| `react`, `react-dom` | principale | Construire l'interface |
| `react-router-dom` | principale | Naviguer entre les pages |
| `vite` | développement | Serveur de développement et compilation |
| `eslint` + plugins | développement | Vérifier la qualité du code |

<details>
<summary>Pour information : commandes utilisées à la création du projet (⚠️ ne pas relancer)</summary>

Ces commandes ont servi **une seule fois**, pour créer le projet. Les relancer écraserait ou dupliquerait des fichiers existants. Pour installer le projet, suivez uniquement la section [Installation](#installation).

```text
npm create vite@latest frontend -- --template react
npm install react-router-dom
npm install express pg dotenv cors bcryptjs jsonwebtoken cookie-parser swagger-ui-express
npm install --save-dev nodemon concurrently
```

</details>

---

## Structure du projet

```
courses_collaboratives/
├── .github/
│   └── workflows/
│       └── ci.yml              # CI : lint + test sur chaque PR et push vers main
├── backend/
│   ├── src/
│   │   ├── routes/             # Aiguillage : URL + méthode → contrôleur
│   │   ├── controllers/        # Lecture de la requête, choix du code HTTP
│   │   ├── services/           # Règles métier
│   │   ├── models/             # Requêtes SQL
│   │   ├── middlewares/        # auth (vérifie le JWT), errorHandler (erreurs)
│   │   ├── utils/              # Petites fonctions partagées (httpError)
│   │   ├── app.js              # Configure Express (CORS, JSON, cookies, routes)
│   │   ├── db.js               # Connexion à PostgreSQL
│   │   └── server.js           # Point d'entrée : démarre le serveur
│   ├── scripts/                # Scripts de base : migrate, seed, create-user
│   ├── docker-compose.yml      # Conteneur PostgreSQL (lance migration + seed)
│   ├── .env.exemple            # Modèle des variables d'environnement
│   ├── swagger.json            # Documentation de l'API (Swagger)
│   └── package.json
├── docs/
│   ├── adr/                    # Décisions d'architecture (ADR 0001 à 0004)
│   └── audit.md                # Audit Git du dépôt
├── frontend/
│   ├── public/                 # Fichiers statiques (favicon, icônes)
│   ├── src/
│   │   ├── api/client.js       # Appels à l'API (avec le cookie de connexion)
│   │   ├── components/         # Composants et pages (Accueil, Liste, Rayons…)
│   │   │   └── compte/         # Pages liées au compte (membres de la famille)
│   │   ├── pages/              # Page de connexion
│   │   ├── AuthContext.jsx     # Utilisateur connecté, partagé dans l'appli
│   │   ├── ListeContext.jsx    # Liste de courses, partagée dans l'appli
│   │   ├── App.jsx             # Routes du front
│   │   ├── main.jsx            # Point d'entrée React
│   │   └── index.css           # Styles
│   ├── index.html
│   ├── vite.config.js
│   ├── eslint.config.js
│   └── package.json
├── sql/
│   ├── migration_up.sql        # Création des tables
│   ├── migration_down.sql      # Suppression des tables (⚠️ efface tout)
│   ├── seed_catalogue.sql      # Catalogue : 20 rayons et leurs articles (local + en ligne)
│   ├── seed.sql                # Données de test (local uniquement)
│   └── tests/                  # Tests des contraintes SQL
├── .gitignore
├── eslint.config.mjs           # Configuration ESLint (racine) : Node pour backend/, navigateur pour frontend/
├── package.json                # Scripts globaux (dev, lint, test)
└── README.md
```

---

## Intégration continue (CI)

Un workflow GitHub Actions (`.github/workflows/ci.yml`) se lance automatiquement sur **chaque pull request** et sur **chaque push vers `main`**. Il exécute, dans l'ordre :

1. récupération du code (`checkout`) ;
2. installation de Node.js 24 avec cache npm ;
3. `npm ci` (installation des dépendances de la racine) ;
4. `npm run lint` ;
5. `npm run test`.

Le résultat apparaît en bas de la pull request et dans l'onglet **Actions** du dépôt. Une croix rouge signifie qu'une étape a échoué : cliquer dessus pour lire le détail.

### Avant de pousser

Lancez les mêmes commandes en local, depuis la racine, pour éviter une PR en échec :

```bash
npm run lint
npm run test
```

### Configuration ESLint

Le lint de la racine (`eslint.config.mjs`) couvre tout le dépôt, avec des variables globales différentes selon le dossier :

| Dossier | Environnement | Variables globales reconnues |
|---|---|---|
| `backend/` | Node.js | `process`, `__dirname`… |
| `frontend/` | Navigateur (React) | `window`, `document`… |

Le middleware d'erreurs Express (`backend/src/middlewares/errors.js`) doit garder ses 4 paramètres `(err, req, res, next)` pour qu'Express le reconnaisse comme gestionnaire d'erreurs. Le paramètre `next` n'étant pas utilisé, la règle `no-unused-vars` est désactivée sur cette ligne avec un commentaire `eslint-disable-next-line`.

### Limites actuelles

- `npm run test` est un script provisoire (il affiche un message et ne teste rien). Les tests SQL du dossier `sql/tests/` ne sont pas encore branchés au CI.
- Le CI n'installe que les dépendances de la racine : il ne lance ni le backend, ni le frontend, ni la base de données.

### Protéger les branches

Dans **Settings → Branches** (ou **Rules → Rulesets**) du dépôt, activer **Require status checks to pass before merging** et sélectionner le job `lint-and-test` : une PR ne peut alors plus être fusionnée si le CI échoue.

---

## Gestion des secrets

Les secrets (mots de passe, clé JWT) ne sont **jamais** écrits dans le code ni commités. Ils vivent dans `backend/.env` (ignoré par Git) et, pour le CI, dans les secrets GitHub (`Settings → Secrets and variables → Actions`). Chaque personne de l'équipe génère ses propres secrets pour sa base locale : on ne les échange pas.

| Secret | Où il est stocké | Comment le générer |
|---|---|---|
| `JWT_SECRET` | `backend/.env` ; secret GitHub `JWT_SECRET_TEST` pour le CI | `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `DB_PASSWORD` | `backend/.env` | `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"` |
| Mot de passe de `courses_app` | `backend/.env` | même commande que `DB_PASSWORD` |

### Utilisateur de base de données à droits minimum

Principe du moindre privilège : l'application n'a besoin que de lire et d'écrire des données, pas de créer ou supprimer des tables. Le script `sql/roles.sql` crée l'utilisateur `courses_app` avec `SELECT`, `INSERT`, `UPDATE` et `DELETE` uniquement (pas de `CREATE`, `DROP`, `ALTER` ni `TRUNCATE`). Le nom de l'utilisateur et ses droits ne sont pas secrets ; seul son mot de passe l'est.

1. Générer un mot de passe (commande du tableau ci-dessus).
2. Lancer le script, base démarrée (le mot de passe est passé en paramètre, il n'est pas dans le fichier) :

```bash
docker exec -i courses_collaboratives_db psql -U <DB_USER> -d courses_collaboratives -v app_password="<MOT_DE_PASSE>" < sql/roles.sql
```

3. Vérifier : se connecter avec `courses_app`, un `SELECT` doit marcher et `DROP TABLE` doit être refusé (`must be owner of table`).

### Rotation

- `JWT_SECRET` : à changer tous les 90 jours en production. Conséquence : tous les jetons existants sont invalidés, chaque personne doit se reconnecter.
- Mots de passe de la base : `ALTER USER courses_app WITH PASSWORD '<nouveau>';`, puis mettre à jour `backend/.env`.

---

## Mise en ligne (Render + Neon)

L'application est hébergée gratuitement, en région **Francfort** :

| Service | Rôle |
|---|---|
| [Render](https://render.com) (Web Service gratuit) | Un seul service Node : Express sert l'API (`/api/...`) **et** le site React construit (`frontend/dist`). Site et API sont à la même adresse, donc le cookie de connexion fonctionne sans réglage CORS. |
| [Neon](https://neon.tech) (PostgreSQL gratuit) | La base de données. Connexion chiffrée (`sslmode=verify-full`). |

> Sur l'offre gratuite, le service Render **s'endort** après une période sans visite : le premier chargement peut prendre une trentaine de secondes.

### 1. Préparer la base Neon (une seule fois)

Les scripts tournent **depuis votre PC** et se connectent directement à Neon.

1. Créer `backend/.env.production` (ignoré par Git, ne jamais le commiter) :

```bash
# Connection string Neon, compte propriétaire (bouton « Connect » dans Neon)
DATABASE_URL=postgresql://neondb_owner:<mot_de_passe>@<hôte>.eu-central-1.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require
# Mot de passe de courses_app : node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
APP_DB_PASSWORD=<48 caractères>
```

2. Depuis `backend/`, dans cet ordre :

```bash
npm run db:migrate:prod      # crée les tables
npm run db:seed:prod         # charge le catalogue (pas les données de test)
npm run db:create-user:prod  # crée courses_app (lecture/écriture des données uniquement)
```

Les trois scripts peuvent être relancés sans risque.

### 2. Créer le service Render

**New → Web Service**, puis :

| Champ | Valeur |
|---|---|
| Source | dépôt GitHub `leika127/courses_collaboratives` |
| Branch | `main` |
| Region | Frankfurt (EU Central) |
| Root Directory | *(vide)* |
| Build Command | `npm run build` |
| Start Command | `npm start` |
| Instance Type | Free |
| Health Check Path (Advanced) | `/api` |

Variables d'environnement :

| Variable | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | la connection string Neon **avec l'utilisateur `courses_app`** et son mot de passe (`APP_DB_PASSWORD`), jamais `neondb_owner` |
| `JWT_SECRET` | une clé **propre à la production** (différente de celle de votre PC) |
| `JWT_EXPIRES_IN` | `7d` |
| `CORS_ORIGIN` | l'adresse du site Render, ex. `https://courses-collaboratives.onrender.com` |

### 3. Mettre à jour l'application en ligne

Render redéploie **automatiquement** à chaque nouveau commit sur `main` : `dev` → PR de release vers `main` → merge. Si une PR modifie `sql/migration_up.sql`, relancer `npm run db:migrate:prod` **avant** le merge vers `main`.

---

## Dépannage

| Problème | Solution |
|---|---|
| `docker: command not found` ou erreur de connexion à Docker | Vérifier que Docker Desktop est installé **et lancé** |
| Le port 5432 est déjà utilisé | Un autre PostgreSQL tourne déjà : l'arrêter, ou changer le port dans `.env` |
| Le backend ne se connecte pas à la base | Vérifier que `backend/.env` existe et que ses valeurs correspondent à `docker-compose.yml` |
| `Cannot find module …` | Relancer `npm install` dans le dossier concerné (racine, backend ou frontend) |
| Erreur 500 avec `relation "…" does not exist` ou `column … does not exist` | La base date d'avant un changement du schéma SQL : la recréer avec `docker compose down -v` puis `docker compose up -d` (dans `backend`, efface les données) |
| « Failed to fetch » dans le navigateur | Le backend n'est pas lancé, ou le frontend tourne sur un autre port que 5173 (bloqué par CORS) : fermer les anciens terminaux et relancer `npm run dev` |
| `npm run lint` : `Missing script: "lint"` | Vérifier que vous êtes bien à la racine du projet (là où se trouve le `package.json` avec `concurrently`) |
| `npm run lint` : `'process' is not defined` | Le fichier est en dehors de `backend/` ou `frontend/` : vérifier les dossiers ciblés dans `eslint.config.mjs` |
| Le CI échoue sur GitHub alors que tout passe en local | Vérifier que `package-lock.json` est bien commité et que `npm ci` passe en local ; lire le log de l'étape en rouge dans l'onglet **Actions** |

---

## Contribuer

Les règles complètes sont dans le dossier `docs/adr/` (ADR 0001 à 0004).

En résumé :

- `main` : version stable, protégée.
- `dev` : branche de travail commune, protégée.
- Chaque tâche se fait sur une sous-branche créée depuis `dev` (`feat/…`, `fix/…`, `docs/…`, `chore/…`, `ci/…`).
- Toute modification passe par une **pull request vers `dev`**, relue et approuvée par un autre membre de l'équipe. Le CI doit être **au vert** avant la fusion.
- Les messages de commit suivent la convention [Conventional Commits](https://www.conventionalcommits.org/fr/) (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`…).

---

## Équipe

| Membre | GitHub |
|---|---|
| Anthony | [@leika127](https://github.com/leika127) |
| Bernardo | [@Bsnardo](https://github.com/Bsrnardo) |
| Aurelie | [@aurelieichelmann](https://github.com/aurelieichelmann) |