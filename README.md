# QuizCore — API REST NestJS (version pédagogique)

Projet individuel, Sprint 4, YouCode. API de gestion des évaluations pédagogiques : comptes, classes, invitations internes, quiz, tentatives et corrections.

Ce livrable contient le **MVP obligatoire**, avec des commentaires en français sur les instructions et blocs utiles. L'IA facultative n'est pas incluse. Aucun frontend ni Docker n'est nécessaire.

## Installation

Avec Node.js 22/24 LTS et MongoDB local démarré :

```bash
npm ci
cp .env.example .env
openssl rand -hex 32
```

Copier le résultat de la dernière commande dans JWT_SECRET de .env (jamais dans .env.example). MONGO_URI doit pointer sur votre propre instance MongoDB. Pour Atlas, remplacer l'URI et garder l'identifiant et mot de passe privés.

```bash
npm run build
npm test
npm run start:dev
```

- API : http://localhost:3001/api
- Swagger : http://localhost:3001/docs
- Santé : GET http://localhost:3001/api/health

Le port est modifiable dans .env. Pas besoin de lancer Docker.

Après avoir démarré MongoDB, les données de démonstration se créent avec :

```bash
npm run seed
```

Le seed est prévu uniquement en développement : `formateur@quizcore.test`, `apprenant@quizcore.test`, `attente@quizcore.test`. Mot de passe de démonstration : `DemoQuiz2026!`. Une classe DEMO-TS, une invitation acceptée, une en attente et un quiz mixte publié sont créés. Ne jamais utiliser ces comptes en production. Relancer sans les dupliquer dans une base de démonstration normale.

## Comment intégrer dans ton projet existant

Ce ZIP est un projet autonome. Il est préférable de le lancer séparément pour vérifier que tout fonctionne, puis de fusionner progressivement le code dans ton dépôt QuizCore.

1. Sauvegarder et commiter le travail existant, notamment les schemas.
2. Ne pas écraser ton .env ni ton dossier .git.
3. Comparer les dossiers src. Le nouveau code adopte UsersService **sans repository**, comme convenu. Si l'ancien UsersRepository existe, ne pas l'enregistrer en même temps que UsersService. L'ancien fichier peut être retiré s'il n'est plus importé.
4. Copier les fichiers par module et l'AppModule/main.ts après avoir compris leurs imports.
5. Vérifier les dépendances et versions avec package.json. Le projet autonome contient un package-lock.json.
6. Ton ancienne configuration tsconfig peut contenir des options dépréciées : utiliser la configuration fournie si tu souhaites reproduire la compilation testée. Ici TypeScript est maintenu sur 5.9 et CommonJS.
7. Si tu as gardé les tests AppController générés par la CLI, adapte-les pour GET /health : l'ancienne route Hello World n'est pas utilisée dans cette version.
8. NE PAS démarrer les deux API sur le même port.

## Architecture

```text
src/
├── main.ts                     # bootstrap, validation, Swagger
├── app.module.ts               # connexion MongoDB et modules racine
├── app.controller.ts           # health
├── seed.ts                     # base de démonstration
├── common/                     # décorateurs, type JWT, pipe ObjectId
├── users/                      # schemas, discriminators, service
├── auth/                       # DTO, controller, service, guards
├── classes/                    # schema classe + adhésions + invitations imbriquées
├── invitations/                # routes et opérations atomiques sur invitations
├── quizzes/                    # quiz + questions imbriquées, brouillon/publication
├── attempts/                   # réponses imbriquées, soumission et notation Explain
└── grading/                    # calcul de notes sans accès direct à MongoDB
```

### Choix d'architecture (simples et explicités)

- **Sans Repository** : chaque service utilise directement le modèle Mongoose. Les controllers ne communiquent pas avec MongoDB.
- **User / Apprenant / Formateur** : véritable héritage TypeScript et discriminators Mongoose. Une seule collection users.
- **Classes** : les invitations et les membres sont intégrés au document de classe. Un seul updateOne conditionnel peut accepter une invitation et inscrire le membre atomiquement. Aucun replica set requis.
- **Questions** : imbriquées dans le quiz. Le statut brouillon est vérifié dans les filtres de mise à jour pour empêcher une modification après publication.
- **Tentatives** : collection attempts indépendante, avec index unique (quizId, learnerId). Les réponses sont intégrées et immuables, sauf leurs notes et commentaires de correction.
- Les relations métiers stockent les identifiants MongoDB sous forme de chaînes; pas de populate nécessaire pour ce MVP. Le formateur consulte les IDs des membres.
- **JWT** : guard simple utilisant JwtService (pas de Passport), puis RolesGuard et contrôle de propriété dans les services. Logout : supprimer le token côté client. Pas de révocation serveur anticipée.
- **Correction** : les QCM sont notés à la soumission. Explain conserve score=null jusqu'à correction. Dès que tout est noté, calcul du total et du pourcentage. Une tentative finalisée ne peut plus être corrigée dans ce MVP.
- Une soumission ayant déjà vérifié un quiz publié peut finir pendant une clôture concurrente. Les soumissions démarrées après clôture sont refusées. Une garantie transactionnelle stricte entre ces deux collections demanderait une conception/transaction additionnelle.
- Les documents embarqués conviennent à des classes et quiz de taille scolaire, pas à des collections de très grande taille. Pour un déploiement réel : pagination, limites de charge, surveillance, rate limiting et stratégie de révocation JWT à prévoir.

## Endpoints (préfixe /api)

| Méthode | Route | Accès |
|---|---|---|
| GET | /health | Public |
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /auth/me | Connecté |
| POST | /classes | Formateur |
| GET | /classes | Connecté, ses classes |
| GET | /classes/:id | Propriétaire/membre |
| PATCH | /classes/:id | Formateur propriétaire |
| GET | /classes/:id/members | Formateur propriétaire |
| POST | /classes/:id/invitations | Formateur propriétaire |
| GET | /classes/:id/invitations | Formateur propriétaire |
| GET | /invitations | Apprenant, ses invitations |
| PATCH | /invitations/:id/accept | Destinataire |
| PATCH | /invitations/:id/refuse | Destinataire |
| POST | /classes/:classId/quizzes | Formateur propriétaire |
| GET | /classes/:classId/quizzes | Propriétaire/membre |
| GET | /quizzes/:id | Propriétaire/membre, quiz publié pour apprenant |
| PATCH | /quizzes/:id | Propriétaire, brouillon |
| POST | /quizzes/:id/questions | Propriétaire, brouillon |
| PUT | /quizzes/:id/questions/:questionId | Propriétaire, brouillon, remplacement complet |
| DELETE | /quizzes/:id/questions/:questionId | Propriétaire, brouillon |
| PATCH | /quizzes/:id/publish | Propriétaire |
| PATCH | /quizzes/:id/close | Propriétaire |
| POST | /quizzes/:quizId/attempts | Apprenant membre |
| GET | /quizzes/:quizId/attempts | Formateur propriétaire |
| GET | /attempts/me/results | Apprenant |
| GET | /attempts/:id/result | Propriétaire de la classe ou apprenant concerné, finalisé |
| PATCH | /attempts/:id/answers/:questionId/grade | Formateur propriétaire, Explain uniquement |

HTTP 400 : validation ou données incohérentes. 401 : authentification manquante ou JWT invalide. 403 : rôle/propriété/adhésion interdits. 404 : ressource inaccessible ou inconnue. 409 : conflit métier (doublon, état, quiz figé).

## Démonstration Swagger (5–10 minutes)

1. POST /auth/register : formateur.
```json
{"name":"Sara","email":"sara@example.com","password":"Example123!","role":"formateur"}
```
2. POST /auth/register : apprenant.
```json
{"name":"Ali","email":"ali@example.com","password":"Example123!","role":"apprenant"}
```
3. POST /auth/login avec email/password du formateur. Copier token et utiliser Authorize sur Swagger (saisir token seul).
4. POST /classes.
```json
{"name":"NestJS","code":"NEST01","description":"Classe de formation"}
```
5. POST /classes/<id>/invitations avec {"email":"ali@example.com"}.
6. Login apprenant, GET /invitations, PATCH /invitations/<id>/accept.
7. Login formateur. POST /classes/<id>/quizzes avec {"title":"Quiz NestJS"}.
8. POST /quizzes/<id>/questions deux fois :
```json
{"text":"Que signifie DTO ?","points":4,"type":"qcm","choiceMode":"unique","options":["Data Transfer Object","Data Type Option"],"correctAnswers":["Data Transfer Object"]}
```
```json
{"text":"Explique le rôle d'un module.","points":6,"type":"explain","instructions":"Mentionner les imports et providers."}
```
9. PATCH /quizzes/<id>/publish.
10. Login apprenant, GET /quizzes/<id> : aucune bonne réponse ni consigne de correction. Copier les IDs des questions.
11. POST /quizzes/<id>/attempts :
```json
{"answers":[{"questionId":"REMPLACER_PAR_ID_QCM","selectedOptions":["Data Transfer Object"]},{"questionId":"REMPLACER_PAR_ID_EXPLAIN","text":"Un module regroupe des composants et leurs dépendances."}]}
```
Le retour indique en_attente_correction. Une deuxième soumission donne 409.
12. Login formateur, GET /quizzes/<id>/attempts. Copier l'ID de tentative.
13. PATCH /attempts/<attemptId>/answers/<questionId>/grade :
```json
{"score":5,"comment":"Bonne explication"}
```
14. Login apprenant, GET /attempts/me/results : 9/10, 90 %, finalisee.

## Vérifications

- `npm run build` : vérification TypeScript.
- `npm test` : tests unitaires de correction et discriminators.
- `node scripts/smoke-test.js` : scénario HTTP automatisé avec API en cours sur port 3001. Il crée des données distinctes, ne nettoie pas la base. À exécuter dans une base de test dédiée. Variable BASE_URL configurable.

## Références pédagogiques

- NestJS : https://docs.nestjs.com/
- Mongoose : https://mongoosejs.com/docs/discriminators.html
- TypeScript : https://www.typescriptlang.org/docs/

### Vérification effectuée sur ce livrable

La compilation NestJS/TypeScript et neuf tests (discriminators, correction, graphe des modules et génération OpenAPI sans base) ont réussi. Le test HTTP complet est fourni mais n'a pas pu être exécuté sur une base réelle dans l'environnement de préparation : MongoDB 7/8 ne démarrait pas à cause de restrictions système. À lancer localement avant la démonstration.
