import { IsEmail } from 'class-validator'; // Decorators de validation des données entrantes.
import { Transform } from 'class-transformer'; // Transformation du JSON en objets typés.
import { ApiProperty } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.

// Le destinataire est recherché par email, pas par lien externe.
export class InviteDto {
  @ApiProperty({ example: 'learner@example.com' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value) // Normalise la chaîne avant validation.
  @IsEmail() // Vérifie le format de l’email.
  email!: string;
}
