import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { Reflector } from '@nestjs/core'; // Lit les métadonnées de @Roles.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(), context.getClass(), // Route puis classe controller.
    ]);
    if (!roles?.length) return true; // Pas de restriction de rôle sur cette route.
    const user: AuthUser = context.switchToHttp().getRequest().user; // Fourni par JwtGuard.
    if (!user || !roles.includes(user.role)) throw new ForbiddenException('Rôle interdit');
    return true;
  }
}
