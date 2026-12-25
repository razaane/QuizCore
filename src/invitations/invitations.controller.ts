import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { ApiBearerAuth, ApiTags, ApiResponse } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { JwtGuard } from '../auth/jwt.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RolesGuard } from '../auth/roles.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Roles } from '../common/roles.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { MongoIdPipe } from '../common/mongo-id.pipe'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CurrentUser } from '../common/current-user.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.
import { InvitationsService } from './invitations.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { InviteDto } from './invitations.dto'; // Réutilise le composant ou type défini dans cet autre fichier.

@ApiTags('Invitations') // Regroupe les endpoints dans Swagger.
@ApiBearerAuth() // Documente le JWT dans Swagger.
@ApiResponse({ status: 400, description: 'Données invalides' })
@ApiResponse({ status: 401, description: 'Non authentifié' })
@ApiResponse({ status: 403, description: 'Accès interdit' })
@ApiResponse({ status: 404, description: 'Ressource introuvable' })
@ApiResponse({ status: 409, description: 'Conflit métier' })
@UseGuards(JwtGuard, RolesGuard) // Exécute les contrôles d’accès avant le controller.
@Controller() // Déclare le controller et son préfixe de routes.
export class InvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @Post('classes/:id/invitations') // Déclare la route HTTP.
  @Roles(Role.FORMATEUR) // Déclare le rôle exigé par RolesGuard.
  send(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser, @Body() dto: InviteDto) {
    return this.invitations.send(id, user.sub, dto.email);
  }

  @Get('classes/:id/invitations') // Déclare la route HTTP.
  @Roles(Role.FORMATEUR) // Déclare le rôle exigé par RolesGuard.
  sent(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.invitations.sent(id, user.sub);
  }

  @Get('invitations') // Déclare la route HTTP.
  @Roles(Role.APPRENANT) // Déclare le rôle exigé par RolesGuard.
  received(@CurrentUser() user: AuthUser) { return this.invitations.received(user.sub); }

  @Patch('invitations/:id/accept') // Déclare la route HTTP.
  @Roles(Role.APPRENANT) // Déclare le rôle exigé par RolesGuard.
  accept(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.invitations.respond(id, user.sub, true);
  }

  @Patch('invitations/:id/refuse') // Déclare la route HTTP.
  @Roles(Role.APPRENANT) // Déclare le rôle exigé par RolesGuard.
  refuse(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.invitations.respond(id, user.sub, false);
  }
}
