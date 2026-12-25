# Cahier — Comprendre QuizCore

Ce guide accompagne les commentaires directement dans les fichiers .ts.

## 1. Avant tout, comprendre les couches

- **Schema** : précise les champs et règles de persistance MongoDB. `@Schema` active les métadonnées et `@Prop` marque une propriété.
- **Model** : objet Mongoose construit à partir du schema. Il fournit find, findOne, create, updateOne et save.
- **DTO** : classe TypeScript validée avec class-validator; définit les champs autorisés par une requête. Un DTO ne constitue pas une autorisation métier.
- **Controller** : déclare les URL, méthodes HTTP, DTO et transmet la requête au service.
- **Service** : contient la logique métier et, dans cette version simple, l'accès MongoDB.
- **Module** : assemble imports, controllers, providers et exports. `forRootAsync` connecte MongoDB; `forFeature` enregistre les modèles.
- **Guard** : intervient avant le controller. JwtGuard authentifie, RolesGuard vérifie les rôles déclarés.
- **Pipe** : valide/transforme une donnée d'entrée. ValidationPipe contrôle les DTO; MongoIdPipe contrôle un ObjectId.
- **Decorator** : fonction @ appliquée à une classe, méthode ou propriété pour lui associer des métadonnées exploitables par NestJS, Mongoose ou class-validator.

## 2. Ordre de lecture des fichiers

| Ordre | Fichiers | Ce qu'il faut comprendre |
|---|---|---|
| 1 | main.ts, app.module.ts | Bootstrap, DI globale, connexion, validation et Swagger |
| 2 | users/enums, users/schemas | Enum, types, héritage, collection, index, select |
| 3 | users/users.module.ts, users/users.service.ts | forFeature, discriminators, @InjectModel, exports |
| 4 | auth/dto, auth/auth.service.ts | DTO, validation, bcrypt, JWT, erreurs HTTP |
| 5 | auth/jwt.guard.ts, auth/roles.guard.ts, common/ | Authentification, autorisation, décorateurs |
| 6 | classes/ | Classe, membre, propriété, requêtes CRUD |
| 7 | invitations/ | Conditions atomiques, statut et adhésion |
| 8 | quizzes/ | Question, enum, DTO conditionnel, publication |
| 9 | attempts/ | Tentative unique, DTO imbriqué, réponses, finalisation |
| 10 | grading/ | Fonction pure, Set, reduce, tests |
| 11 | seed.ts | Application context sans serveur HTTP |

## 3. TypeScript à connaître

```typescript
name!: string;
```
Le `!` (definite assignment assertion) indique au compilateur que Mongoose ou class-transformer initialisera la propriété plus tard.

```typescript
constructor(private readonly users: UsersService) {}
```
TypeScript crée la propriété users; NestJS fournit l'instance. private = usage interne; readonly = ne pas réassigner.

```typescript
Model<User>
```
Générique : modèle Mongoose typé avec les propriétés de User.

```typescript
score: number | null
```
Union : la note peut être un nombre ou null (pas encore corrigée). Ne jamais confondre 0 et null.

```typescript
comment?: string
```
Propriété facultative. `value ?? ''` fournit une valeur par défaut seulement si value est null/undefined. `?.` évite d'accéder à une propriété inexistante.

```typescript
...dto
```
Spread operator : copie les champs dans un nouvel objet. Le rôle et les champs autorisés doivent être validés d'abord; ne pas copier aveuglément un JSON brut.

```typescript
await this.model.findOne({ email }).exec()
```
async/await : attend une opération asynchrone. exec exécute la Query et renvoie une Promise. L'objet en argument est le filtre MongoDB.

## 4. Decorators importants

| Decorator | Rôle |
|---|---|
| @Module | Déclare les composants d'un module |
| @Injectable | NestJS peut instancier/injecter le provider |
| @InjectModel | Injecte le modèle Mongoose identifié par son nom |
| @Controller | Définit un controller et son préfixe |
| @Get / @Post / @Patch / @Put / @Delete | Définit une méthode et URL HTTP |
| @Body | Récupère le corps JSON, validé via le DTO |
| @Param | Récupère un paramètre d'URL |
| @UseGuards | Exécute les guards avant la route |
| @Roles | Decorator personnalisé qui stocke les rôles autorisés |
| @CurrentUser | Decorator personnalisé qui récupère le payload vérifié |
| @Schema / @Prop | Décrit le schema Mongoose |
| @IsEmail / @IsString / @IsEnum | Contrôlent le format et les valeurs |
| @ValidateNested / @Type | Valident/transforment les objets imbriqués |
| @ApiProperty / @ApiTags / @ApiBearerAuth | Documentation OpenAPI, pas de sécurité réelle |

## 5. Mongoose à connaître

- `unique: true` : demande la création d'un index unique en base, ce n'est pas un simple validateur.
- `select: false` : exclut le champ des lectures par défaut; n'empêche pas qu'il existe sur un document créé, ni de le sélectionner explicitement. Le service Auth retourne donc une projection sans password.
- `discriminatorKey: 'role'` : champ qui indique le type du document. Les discriminators apprenant/formateur partagent la collection users.
- `$set` : modifie les champs indiqués.
- `$push` : ajoute un élément à un tableau.
- `$addToSet` : ajoute seulement si la valeur n'est pas déjà présente.
- `$pull` : retire les éléments correspondant à la condition.
- `$elemMatch` : vérifie que toutes les conditions sont vraies dans le même élément du tableau.
- `$not` : inverse une condition ; utile pour empêcher deux invitations en attente.
- `$exists` : vérifie l'existence d'un champ, par exemple questions.0 pour un quiz non vide.
- `questions.$` ou `invitations.$` : opérateur positionnel pour l'élément correspondant au filtre.
- `new: true` : retourne la version modifiée du document.
- `runValidators: true` : active les validateurs Mongoose lors de la mise à jour.
- `optimisticConcurrency` : détecte une sauvegarde concurrente grâce à la version du document.
- `Schema.index({ quizId: 1, learnerId: 1 }, { unique: true })` : index composé qui garantit une seule soumission par couple.

## 6. Questions de débriefing (à maîtriser)

1. Pourquoi UsersService est exporté et importé dans AuthModule ?
2. Pourquoi DTO ne remplace pas les Guards ?
3. Pourquoi bcrypt.hash et non chiffrement réversible ?
4. Différence entre 401 et 403 ?
5. Comment empêcher une invitation en double ?
6. Pourquoi la projection de Quiz est différente selon le rôle ?
7. Pourquoi une tentative unique doit être garantie par un index MongoDB ?
8. Pourquoi utiliser Set pour la correction des QCM ?
9. Pourquoi null dans les notes Explain et non zéro ?
10. Comment éviter les modifications d'un quiz après publication ?

## 7. Flux d'une requête

Client -> middleware HTTP -> JwtGuard -> RolesGuard -> ValidationPipe -> Controller -> Service -> Model -> MongoDB -> réponse.

L'ordre précis des pipes dépend des paramètres et de la route; les guards sont exécutés avant les pipes. Les controllers restent courts et la logique d'autorisation par propriété est dans les services.
