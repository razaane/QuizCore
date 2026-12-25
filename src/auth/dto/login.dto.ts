import { IsEmail, IsNotEmpty, IsString } from 'class-validator'; // Decorators de validation des données entrantes.
import { Transform } from 'class-transformer'; // Transformation du JSON en objets typés.
import { ApiProperty } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.

// DTO login : le client ne choisit pas son rôle lors de la connexion.
export class LoginDto {
  @ApiProperty({ example: 'user@example.com' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value) // Normalise la chaîne avant validation.
  @IsEmail() // Vérifie le format de l’email.
  email!: string;

  @ApiProperty({ example: 'Example123!' }) // Champ documenté dans Swagger.
  @IsString() // Vérifie le type texte et les autres contraintes déclarées.
  @IsNotEmpty()
  password!: string;
}
