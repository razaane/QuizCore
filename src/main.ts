import { NestFactory } from '@nestjs/core'; // Crée l'application NestJS.
import { ValidationPipe } from '@nestjs/common'; // Valide les objets DTO.
import { ConfigService } from '@nestjs/config'; // Lit les variables d'environnement.
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'; // Génère OpenAPI.
import { getModelToken } from '@nestjs/mongoose'; // Accès aux modèles enregistrés.
import { Model } from 'mongoose'; // Types et outils de Mongoose.
import { User } from './users/schemas/user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Classroom } from './classes/classroom.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Attempt } from './attempts/attempt.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AppModule } from './app.module'; // Point de départ des modules.

// Bootstrap : configure et lance le serveur.
async function bootstrap() {
  const app = await NestFactory.create(AppModule); // Construit le graphe des modules.
  const config = app.get(ConfigService); // Récupère le provider de configuration.
  // Attend les index uniques avant de servir des inscriptions, classes et tentatives.
  await Promise.all([User.name, Classroom.name, Attempt.name].map(name =>
    app.get<Model<unknown>>(getModelToken(name)).init(),
  ));
  app.setGlobalPrefix('api'); // Toutes les routes commencent par /api.
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Seuls les champs du DTO sont autorisés.
    forbidNonWhitelisted: true, // Un champ inconnu donne 400.
    transform: true, // Transforme le JSON en instance du DTO (utile pour les DTO imbriqués).
  }));
  // En développement, Swagger sert à tester et documenter l'API.
  if (config.get('NODE_ENV') !== 'production') {
    const options = new DocumentBuilder()
      .setTitle('QuizCore API') // Titre Swagger.
      .setDescription('Gestion des évaluations pédagogiques')
      .setVersion('1.0')
      .addBearerAuth() // Bouton Authorize pour le JWT.
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, options));
  }
  await app.listen(Number(config.get('PORT') ?? 3001)); // Port local configurable.
}
void bootstrap(); // Démarre l'application.
