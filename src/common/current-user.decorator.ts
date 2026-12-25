import { createParamDecorator, ExecutionContext } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { AuthUser } from './auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.

// Decorator personnalisé : @CurrentUser() récupère l'utilisateur posé par le guard.
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthUser => {
    return context.switchToHttp().getRequest().user; // Accède à la requête HTTP.
  },
);
