import { Module } from '@nestjs/common'; // Decorator qui déclare un module.
import { MongooseModule } from '@nestjs/mongoose'; // Enregistre les modèles.
import { User, UserSchema } from './schemas/user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ApprenantSchema } from './schemas/apprenant.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { FormateurSchema } from './schemas/formateur.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from './enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.
import { UsersService } from './users.service'; // Réutilise le composant ou type défini dans cet autre fichier.

@Module({
  imports: [MongooseModule.forFeature([{
    name: User.name, // Nom du modèle parent.
    schema: UserSchema, // Structure commune.
    discriminators: [
      { name: Role.APPRENANT, schema: ApprenantSchema }, // role = apprenant.
      { name: Role.FORMATEUR, schema: FormateurSchema }, // role = formateur.
    ],
  }])],
  providers: [UsersService], // NestJS instancie le service.
  exports: [UsersService], // AuthModule peut utiliser ce service.
})
export class UsersModule {}
