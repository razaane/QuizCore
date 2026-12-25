import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { ApiBearerAuth, ApiTags, ApiResponse } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { AttemptsService } from './attempts.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { SubmitAttemptDto, GradeExplainDto } from './attempt.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { JwtGuard } from '../auth/jwt.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RolesGuard } from '../auth/roles.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Roles } from '../common/roles.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CurrentUser } from '../common/current-user.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { MongoIdPipe } from '../common/mongo-id.pipe'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@ApiTags('Attempts & grading') // Regroupe les endpoints dans Swagger.
@ApiBearerAuth() // Documente le JWT dans Swagger.
@ApiResponse({ status: 400, description: 'Données invalides' })
@ApiResponse({ status: 401, description: 'Non authentifié' })
@ApiResponse({ status: 403, description: 'Accès interdit' })
@ApiResponse({ status: 404, description: 'Ressource introuvable' })
@ApiResponse({ status: 409, description: 'Conflit métier' })
@UseGuards(JwtGuard, RolesGuard) // Exécute les contrôles d’accès avant le controller.
@Controller() // Déclare le controller et son préfixe de routes.
export class AttemptsController {
  constructor(private readonly attempts: AttemptsService) {}

  // Une seule soumission; aucun endpoint de modification des réponses.
  @Post('quizzes/:quizId/attempts') @Roles(Role.APPRENANT) // Déclare la route HTTP et le rôle autorisé.
  submit(@Param('quizId', MongoIdPipe) quizId: string, @CurrentUser() user: AuthUser, @Body() dto: SubmitAttemptDto) {
    return this.attempts.submit(quizId, user.sub, dto);
  }

  @Get('quizzes/:quizId/attempts') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  list(@Param('quizId', MongoIdPipe) quizId: string, @CurrentUser() user: AuthUser) {
    return this.attempts.listForTeacher(quizId, user.sub);
  }

  @Get('attempts/me/results') @Roles(Role.APPRENANT) // Déclare la route HTTP et le rôle autorisé.
  results(@CurrentUser() user: AuthUser) { return this.attempts.myResults(user.sub); }

  @Get('attempts/:id/result') // Déclare la route HTTP.
  detail(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.attempts.detail(id, user);
  }

  @Patch('attempts/:id/answers/:questionId/grade') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  grade(@Param('id', MongoIdPipe) id: string, @Param('questionId', MongoIdPipe) questionId: string,
    @CurrentUser() user: AuthUser, @Body() dto: GradeExplainDto) {
    return this.attempts.grade(id, questionId, user.sub, dto);
  }
}
