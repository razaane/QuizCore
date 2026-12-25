import { Module } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { JwtModule } from '@nestjs/jwt'; // Service et configuration des JWT.
import { ConfigService } from '@nestjs/config'; // Lit la configuration depuis les variables d’environnement.
import { UsersModule } from '../users/users.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthController } from './auth.controller'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthService } from './auth.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { JwtGuard } from './jwt.guard'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RolesGuard } from './roles.guard'; // Réutilise le composant ou type défini dans cet autre fichier.

@Module({
  imports: [
    UsersModule, // Récupère le UsersService exporté.
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.getOrThrow<string>('JWT_SECRET'); // Pas de secret en dur.
        if (secret.length < 32) throw new Error('JWT_SECRET doit contenir au moins 32 caractères');
        return { secret, signOptions: { expiresIn: '1d' as const, algorithm: 'HS256' as const }, verifyOptions: { algorithms: ['HS256' as const] } }; // JWT 24 h.
      },
    }),
  ],
  controllers: [AuthController], // Controllers enregistrés dans le module.
  providers: [AuthService, JwtGuard, RolesGuard], // Providers instanciés par NestJS.
  exports: [AuthService, JwtGuard, RolesGuard, JwtModule], // Réutilisés dans les modules métier.
})
export class AuthModule {}
