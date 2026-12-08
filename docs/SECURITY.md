# Politique de sécurité

Merci de nous aider à garder **Courses collaboratives** sûr pour les familles qui l'utilisent.

> Ce projet est un projet de formation (Ada Tech School, Titre Pro CDA), développé par une équipe de 3 personnes. Il n'est pas encore déployé en production.

## Versions suivies

| Branche | Correctifs de sécurité |
|---|---|
| `dev` (branche de travail) | ✅ oui |
| `main` | ✅ oui, au moment de chaque mise en production |
| autres branches | ❌ non |

## Signaler une faille

⚠️ **N'ouvrez pas d'issue publique** pour une faille de sécurité : tout le monde pourrait la lire avant qu'elle soit corrigée.

Utilisez le **signalement privé** de GitHub :

1. onglet **Security** du dépôt ;
2. bouton **Report a vulnerability** ;
3. décrivez la faille.

Merci d'indiquer :

- la partie concernée (API, front, base de données, dépendance…) ;
- les étapes pour reproduire le problème ;
- l'impact possible (accès aux données d'une autre famille, vol de session…) ;
- si possible, une piste de correction.

## Ce qui se passe ensuite

| Étape | Délai visé |
|---|---|
| Accusé de réception | 7 jours |
| Analyse et premier retour | 14 jours |
| Correctif (selon la gravité) | dès que possible, via une pull request relue par l'équipe |

Nous vous tiendrons informé·e de l'avancement et pouvons vous citer dans la correction si vous le souhaitez.

## Mesures de sécurité en place

- **Mots de passe** hachés avec bcrypt, jamais stockés en clair.
- **Connexion** par JWT dans un cookie `httpOnly` et `SameSite=lax` (option `secure` en production).
- **Accès aux données** : `401` si la personne n'est pas connectée, `403` si une liste appartient à une autre famille.
- **Requêtes SQL paramétrées** (`$1`, `$2`…) : pas d'injection SQL.
- **Secrets** (`JWT_SECRET`, mot de passe de la base) dans un fichier `.env`, ignoré par Git ; seul `.env.exemple`, sans valeurs, est versionné.
- **CORS** limité à l'adresse du front.
- **Erreurs 500** sans détail technique côté client.
- **Dépendances** vérifiées avec `npm audit`.
- **Intégration continue** : ESLint à chaque pull request.

## Rotation des secrets

`JWT_SECRET` est renouvelé **tous les 90 jours** en production, et immédiatement en cas de fuite suspectée.

Procédure :
1. Générer : `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
2. Remplacer dans `backend/.env` et dans les secrets GitHub Actions.
3. Redémarrer le backend.
    **Toute rotation invalide immédiatement tous les jetons existants : les utilisateurs connectés doivent se reconnecter**


## État des dépendances

Relevé du 07/12/2026 (`npm audit` et `npm outdated` dans chaque dossier).

### Failles connues

| Dossier | Dépendances de production | Outils de développement | Détail |
|---|---|---|---|
| racine | ✅ 0 faille | ✅ 0 faille | — |
| `backend/` | ✅ 0 faille | ⚠️ 2 moyennes | `minimatch`, utilisé par `nodemon` (déni de service). Outil de développement uniquement : aucun risque pour l'application. On attend un correctif de `nodemon` ; pas de `npm audit fix --force`, qui ferait redescendre `nodemon` de version |
| `frontend/` | ✅ 0 faille | ⚠️ 1 faible | `minimatch`, utilisé par les outils de développement (ESLint). Aucun risque pour le site construit |

➡️ **Aucune faille dans le code qui tourne pour les utilisateurs** (`npm audit --omit=dev` : 0 vulnérabilité dans les 3 dossiers).

### Dépendances principales

| Dossier | Dépendances de production | Outils de développement |
|---|---|---|
| racine | — | `concurrently` 10 |
| `backend/` | `express` 5, `pg` 8, `bcryptjs` 3, `jsonwebtoken` 9, `cookie-parser`, `cors`, `dotenv` 17, `swagger-ui-express` 5 | `nodemon` 3, `eslint` 10 |
| `frontend/` | `react` 19, `react-dom` 19, `react-router-dom` 7 | `vite` 8, `eslint` 10, plugins ESLint React, `@types/react` |

### Mises à jour disponibles

| Paquet | Dossier | Installée | Disponible | Type |
|---|---|---|---|---|
| `vite` | `frontend/` | 8.4.0 | 8.4.1 | correctif (sans risque, `npm update`) |
| `@vitejs/plugin-react` | `frontend/` | 6.3.0 | 6.3.1 | correctif (sans risque, `npm update`) |
| `globals` | `frontend/` | 17.14.0 | 17.15.0 | mineure (sans risque, `npm update`) |
| `dotenv` | `backend/` | 17.4.2 | 18.0.10 | **majeure** : à tester sur une branche avant de l'adopter |

### Vérifier soi-même

Dans chaque dossier (racine, `backend/`, `frontend/`) :

```bash
npm audit --omit=dev   # failles dans le code livré aux utilisateurs
npm audit              # toutes les failles, outils de développement compris
npm outdated           # mises à jour disponibles
```

## Limites connues

Ces points sont identifiés et seront traités dans de prochaines pull requests :

- pas encore de limite du nombre d'essais de connexion (`express-rate-limit`) ;
- pas encore d'en-têtes de sécurité HTTP (`helmet`) ;
- un jeton de connexion reste valable jusqu'à son expiration (7 jours), même après déconnexion ;
- pas encore de tests automatisés.

## Bonnes pratiques pour l'équipe

- Ne jamais commiter de fichier `.env`, de mot de passe ou de jeton.
- Toute modification passe par une pull request relue (voir la partie « Contribuer » du README).
- Lancer `npm audit` dans `backend/` et `frontend/` avant d'ajouter ou de mettre à jour une dépendance.