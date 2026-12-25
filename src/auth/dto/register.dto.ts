import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator'; // Decorators de validation des données entrantes.
import { Transform } from 'class-transformer'; // Nettoie les champs texte avant validation.
import { ApiProperty } from '@nestjs/swagger'; // Documente les champs.
import { Role } from '../../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

// DTO : décrit et valide le JSON reçu par /auth/register.
export class RegisterDto {
  @ApiProperty({ example: 'Razane' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value) // Normalise la chaîne avant validation.
  @IsString() // Vérifie le type texte et les autres contraintes déclarées.
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'user@example.com' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value) // Normalise la chaîne avant validation.
  @IsEmail() // Vérifie le format de l’email.
  email!: string;

  @ApiProperty({ example: 'Example123!', minLength: 8 }) // Champ documenté dans Swagger.
  @IsString() // Vérifie le type texte et les autres contraintes déclarées.
  @MinLength(8)
  password!: string; // Ne pas transformer ni trim un password.

  @ApiProperty({ enum: Role }) // Champ documenté dans Swagger.
  @IsEnum(Role) // Vérifie que la valeur appartient à l’enum.
  role!: Role;
}
