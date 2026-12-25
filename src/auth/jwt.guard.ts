import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { JwtService } from '@nestjs/jwt'; // Service et configuration des JWT.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

// Guard : la route n'est exécutée que si le JWT est authentique et non expiré.
@Injectable() // Enregistre une classe injectable par NestJS.
export class JwtGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest(); // Récupère headers et requête.
    const [scheme, token] = (request.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException('JWT obligatoire');
    try {
      const payload = await this.jwt.verifyAsync<AuthUser>(token); // Signature + expiration.
      if (!/^[a-f0-9]{24}$/.test(payload.sub) || !Object.values(Role).includes(payload.role)) {
        throw new Error('Payload invalide'); // Empêche la propagation d'un payload incorrect.
      }
      request.user = payload; // Disponible ensuite avec @CurrentUser().
      return true;
    } catch {
      throw new UnauthorizedException('JWT invalide ou expiré');
    }
  }
}
