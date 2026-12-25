import { Module } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { AuthModule } from '../auth/auth.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { UsersModule } from '../users/users.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesModule } from '../classes/classes.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { InvitationsController } from './invitations.controller'; // Réutilise le composant ou type défini dans cet autre fichier.
import { InvitationsService } from './invitations.service'; // Réutilise le composant ou type défini dans cet autre fichier.

@Module({
  imports: [AuthModule, UsersModule, ClassesModule],
  controllers: [InvitationsController], // Controllers enregistrés dans le module.
  providers: [InvitationsService], // Providers instanciés par NestJS.
  exports: [InvitationsService], // Providers accessibles aux modules qui importent celui-ci.
})
export class InvitationsModule {}
