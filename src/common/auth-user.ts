import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

// Interface : forme des données utilisateur contenues dans le JWT vérifié.
export interface AuthUser {
  sub: string; // ID MongoDB de l'utilisateur.
  role: Role; // Rôle enregistré au login.
}
