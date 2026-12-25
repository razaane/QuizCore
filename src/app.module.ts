import { Module } from '@nestjs/common'; // Decorator des modules.
import { ConfigModule, ConfigService } from '@nestjs/config'; // Configuration .env.
import { MongooseModule } from '@nestjs/mongoose'; // Connexion MongoDB.
import { AuthModule } from './auth/auth.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { UsersModule } from './users/users.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesModule } from './classes/classes.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { InvitationsModule } from './invitations/invitations.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuizzesModule } from './quizzes/quizzes.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AttemptsModule } from './attempts/attempts.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AppController } from './app.controller'; // Réutilise le composant ou type défini dans cet autre fichier.

// Le module racine assemble les fonctionnalités; il ne contient pas de logique métier.
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // Rend ConfigService accessible partout.
    MongooseModule.forRootAsync({
      inject: [ConfigService], // Attend la configuration avant la connexion.
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URI'), // Erreur claire si URI manquante.
      }),
    }),
    UsersModule, AuthModule, ClassesModule, InvitationsModule, QuizzesModule, AttemptsModule,
  ],
  controllers: [AppController], // Route de santé.
})
export class AppModule {}
