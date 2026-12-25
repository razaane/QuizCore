import { Module } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { MongooseModule } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Classroom, ClassroomSchema } from './classroom.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesService } from './classes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesController } from './classes.controller'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthModule } from '../auth/auth.module'; // Réutilise le composant ou type défini dans cet autre fichier.

@Module({
  imports: [AuthModule, MongooseModule.forFeature([{ name: Classroom.name, schema: ClassroomSchema }])],
  providers: [ClassesService], // Providers instanciés par NestJS.
  controllers: [ClassesController], // Controllers enregistrés dans le module.
  exports: [ClassesService, MongooseModule], // Invitations peut utiliser le même modèle.
})
export class ClassesModule {}
