import { Module } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { MongooseModule } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Attempt, AttemptSchema } from './attempt.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthModule } from '../auth/auth.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesModule } from '../classes/classes.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuizzesModule } from '../quizzes/quizzes.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { GradingModule } from '../grading/grading.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AttemptsController } from './attempts.controller'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AttemptsService } from './attempts.service'; // Réutilise le composant ou type défini dans cet autre fichier.

@Module({
  imports: [AuthModule, ClassesModule, QuizzesModule, GradingModule,
    MongooseModule.forFeature([{ name: Attempt.name, schema: AttemptSchema }])],
  controllers: [AttemptsController], // Controllers enregistrés dans le module.
  providers: [AttemptsService], // Providers instanciés par NestJS.
})
export class AttemptsModule {}
