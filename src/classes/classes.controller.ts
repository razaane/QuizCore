import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { ApiBearerAuth, ApiTags, ApiResponse } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { ClassesService } from './classes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CreateClassDto, UpdateClassDto } from './classroom.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { JwtGuard } from '../auth/jwt.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RolesGuard } from '../auth/roles.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Roles } from '../common/roles.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CurrentUser } from '../common/current-user.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { MongoIdPipe } from '../common/mongo-id.pipe'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@ApiTags('Classes') // Regroupe les endpoints dans Swagger.
@ApiBearerAuth() // Documente le JWT dans Swagger.
@ApiResponse({ status: 400, description: 'Données invalides' })
@ApiResponse({ status: 401, description: 'Non authentifié' })
@ApiResponse({ status: 403, description: 'Accès interdit' })
@ApiResponse({ status: 404, description: 'Ressource introuvable' })
@ApiResponse({ status: 409, description: 'Conflit métier' })
@UseGuards(JwtGuard, RolesGuard) // Toutes les routes nécessitent un compte connecté.
@Controller('classes') // Déclare le controller et son préfixe de routes.
export class ClassesController {
  constructor(private readonly classes: ClassesService) {}

  @Post() // Déclare la route HTTP.
  @Roles(Role.FORMATEUR) // Déclare le rôle exigé par RolesGuard.
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateClassDto) {
    return this.classes.create(user.sub, dto);
  }

  @Get() // Déclare la route HTTP.
  list(@CurrentUser() user: AuthUser) { return this.classes.list(user); }

  @Get(':id') // Déclare la route HTTP.
  detail(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.classes.detail(id, user);
  }

  @Patch(':id') // Déclare la route HTTP.
  @Roles(Role.FORMATEUR) // Déclare le rôle exigé par RolesGuard.
  update(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser, @Body() dto: UpdateClassDto) {
    return this.classes.update(id, user.sub, dto);
  }

  @Get(':id/members') // Déclare la route HTTP.
  @Roles(Role.FORMATEUR) // Déclare le rôle exigé par RolesGuard.
  members(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.classes.members(id, user.sub);
  }
}
