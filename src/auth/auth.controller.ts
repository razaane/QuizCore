import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { ApiBearerAuth, ApiTags, ApiResponse } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { AuthService } from './auth.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RegisterDto } from './dto/register.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { LoginDto } from './dto/login.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { JwtGuard } from './jwt.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CurrentUser } from '../common/current-user.decorator'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.

@ApiTags('Auth') // Regroupe les endpoints dans Swagger.
@ApiResponse({ status: 400, description: 'Données invalides' })
@ApiResponse({ status: 401, description: 'Identifiants ou JWT invalides' })
@ApiResponse({ status: 409, description: 'Email déjà utilisé' })
@Controller('auth') // Préfixe /api/auth.
export class AuthController {
  constructor(private readonly auth: AuthService) {} // Injection de dépendance.

  @Post('register') // 201 par défaut.
  register(@Body() dto: RegisterDto) { return this.auth.register(dto); }

  @Post('login') // Déclare la route HTTP.
  @HttpCode(200) // Login n'est pas une création de ressource.
  login(@Body() dto: LoginDto) { return this.auth.login(dto); }

  @Get('me') // Déclare la route HTTP.
  @ApiBearerAuth() // Indique à Swagger l’utilisation du JWT.
  @UseGuards(JwtGuard) // Exécute les contrôles d’accès avant le controller.
  me(@CurrentUser() user: AuthUser) { return this.auth.me(user.sub); }
}
