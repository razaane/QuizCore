import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { ApiBearerAuth, ApiTags, ApiResponse } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { QuizzesService } from './quizzes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CreateQuizDto, UpdateQuizDto, QuestionDto } from './quiz.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CurrentUser } from '../common/current-user.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { MongoIdPipe } from '../common/mongo-id.pipe'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Roles } from '../common/roles.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.
import { JwtGuard } from '../auth/jwt.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RolesGuard } from '../auth/roles.guard'; // Réutilise le composant ou type défini dans cet autre fichier.

@ApiTags('Quizzes') // Regroupe les endpoints dans Swagger.
@ApiBearerAuth() // Documente le JWT dans Swagger.
@ApiResponse({ status: 400, description: 'Données invalides' })
@ApiResponse({ status: 401, description: 'Non authentifié' })
@ApiResponse({ status: 403, description: 'Accès interdit' })
@ApiResponse({ status: 404, description: 'Ressource introuvable' })
@ApiResponse({ status: 409, description: 'Conflit métier' })
@UseGuards(JwtGuard, RolesGuard) // Exécute les contrôles d’accès avant le controller.
@Controller() // Déclare le controller et son préfixe de routes.
export class QuizzesController {
  constructor(private readonly quizzes: QuizzesService) {}

  // Créer un brouillon dans une classe possédée.
  @Post('classes/:classId/quizzes') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  create(@Param('classId', MongoIdPipe) classId: string, @CurrentUser() user: AuthUser, @Body() dto: CreateQuizDto) {
    return this.quizzes.create(classId, user.sub, dto);
  }

  @Get('classes/:classId/quizzes') // Déclare la route HTTP.
  list(@Param('classId', MongoIdPipe) classId: string, @CurrentUser() user: AuthUser) {
    return this.quizzes.list(classId, user);
  }

  @Get('quizzes/:id') // Déclare la route HTTP.
  detail(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.quizzes.detail(id, user);
  }

  @Patch('quizzes/:id') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  update(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser, @Body() dto: UpdateQuizDto) {
    return this.quizzes.update(id, user.sub, dto);
  }

  @Post('quizzes/:id/questions') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  add(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser, @Body() dto: QuestionDto) {
    return this.quizzes.addQuestion(id, user.sub, dto);
  }

  // PUT remplace l'ensemble des champs modifiables de la question.
  @Put('quizzes/:id/questions/:questionId') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  replace(@Param('id', MongoIdPipe) id: string, @Param('questionId', MongoIdPipe) questionId: string,
    @CurrentUser() user: AuthUser, @Body() dto: QuestionDto) {
    return this.quizzes.replaceQuestion(id, questionId, user.sub, dto);
  }

  @Delete('quizzes/:id/questions/:questionId') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  remove(@Param('id', MongoIdPipe) id: string, @Param('questionId', MongoIdPipe) questionId: string, @CurrentUser() user: AuthUser) {
    return this.quizzes.removeQuestion(id, questionId, user.sub);
  }

  @Patch('quizzes/:id/publish') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  publish(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.quizzes.publish(id, user.sub);
  }

  @Patch('quizzes/:id/close') @Roles(Role.FORMATEUR) // Déclare la route HTTP et le rôle autorisé.
  close(@Param('id', MongoIdPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.quizzes.close(id, user.sub);
  }
}
