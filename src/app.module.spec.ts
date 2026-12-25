import { Test } from '@nestjs/testing'; // Réutilise le composant ou type défini dans cet autre fichier.
import { getConnectionToken } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { createConnection } from 'mongoose'; // Types et outils de Mongoose.
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { AppModule } from './app.module'; // Réutilise le composant ou type défini dans cet autre fichier.

// Vérification du graphe de dépendances sans accès à un vrai serveur MongoDB.
describe('AppModule (sans MongoDB)', () => {
  it('assemble les modules et génère les routes Swagger', async () => {
    process.env.JWT_SECRET = 'test-secret-only-not-for-production-123456789';
    process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/test';
    const connection = createConnection(); // Modèles Mongoose, aucune connexion réseau.
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(getConnectionToken()).useValue(connection).compile();
    const app = module.createNestApplication();
    try {
      await app.init(); // Initialise les controllers/guards/providers.
      app.setGlobalPrefix('api');
      const doc = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('QuizCore').build());
      expect(doc.paths['/api/auth/register']).toBeDefined();
      expect(doc.paths['/api/classes/{id}/invitations']).toBeDefined();
      expect(doc.paths['/api/quizzes/{quizId}/attempts']).toBeDefined();
      expect(doc.paths['/api/attempts/{id}/answers/{questionId}/grade']).toBeDefined();
    } finally {
      await app.close();
    }
  });
});
