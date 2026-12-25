import { Module } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { MongooseModule } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Quiz, QuizSchema } from './quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthModule } from '../auth/auth.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesModule } from '../classes/classes.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuizzesController } from './quizzes.controller'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuizzesService } from './quizzes.service'; // Réutilise le composant ou type défini dans cet autre fichier.

@Module({
  imports: [AuthModule, ClassesModule, MongooseModule.forFeature([{ name: Quiz.name, schema: QuizSchema }])],
  controllers: [QuizzesController], // Controllers enregistrés dans le module.
  providers: [QuizzesService], // Providers instanciés par NestJS.
  exports: [QuizzesService], // Providers accessibles aux modules qui importent celui-ci.
})
export class QuizzesModule {}
