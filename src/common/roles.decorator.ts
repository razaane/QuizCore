import { SetMetadata } from '@nestjs/common'; // Attache une information à une route.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

// @Roles(Role.FORMATEUR) définit les rôles admis par RolesGuard.
export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
