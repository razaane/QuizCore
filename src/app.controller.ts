import { Controller, Get } from '@nestjs/common'; // Routes HTTP.
import { ApiTags } from '@nestjs/swagger'; // Groupe Swagger.

@ApiTags('Health') // Regroupe les endpoints dans Swagger.
@Controller() // Déclare le controller et son préfixe de routes.
export class AppController {
  @Get('health') // GET /api/health.
  health() {
    return { status: 'ok', service: 'QuizCore' }; // Vérifie que l'API répond.
  }
}
