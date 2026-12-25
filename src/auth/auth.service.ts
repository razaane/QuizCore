import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { JwtService } from '@nestjs/jwt'; // Génère et vérifie les tokens.
import * as bcrypt from 'bcrypt'; // Hachage des mots de passe.
import { UsersService } from '../users/users.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { RegisterDto } from './dto/register.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { LoginDto } from './dto/login.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class AuthService {
  constructor(private readonly users: UsersService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    // Validation métier : l'email est unique; bcrypt accepte au maximum 72 octets.
    if (!Object.values(Role).includes(dto.role)) throw new BadRequestException('Rôle invalide');
    if (Buffer.byteLength(dto.password, 'utf8') > 72) throw new BadRequestException('Mot de passe trop long');
    if (await this.users.findByEmail(dto.email)) throw new ConflictException('Email déjà utilisé');
    const password = await bcrypt.hash(dto.password, 12); // Génère un hash, jamais de texte clair.
    try {
      const user = await this.users.create({ ...dto, password }); // Le hash remplace le password.
      return { id: String(user._id), name: user.name, email: user.email, role: user.role }; // Pas de hash.
    } catch (error) {
      // L'index unique protège également deux inscriptions concurrentes (MongoDB 11000).
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new ConflictException('Email déjà utilisé');
      }
      throw error; // Laisse Nest gérer toute autre erreur inattendue.
    }
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithPassword(dto.email); // Sélection du hash.
    if (!user || Buffer.byteLength(dto.password, 'utf8') > 72 ||
        !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect'); // Même message.
    }
    const payload: AuthUser = { sub: String(user._id), role: user.role }; // Données minimales.
    return {
      token: await this.jwt.signAsync(payload), // JWT signé côté serveur.
      user: { id: payload.sub, name: user.name, email: user.email, role: user.role },
    };
  }

  async me(id: string) {
    const user = await this.users.findById(id); // Lecture sans password.
    if (!user) throw new UnauthorizedException('Compte introuvable');
    return { id: String(user._id), name: user.name, email: user.email, role: user.role };
  }
}
