import { IsNotEmpty, IsOptional, IsString, MaxLength, Matches } from 'class-validator'; // Decorators de validation des données entrantes.
import { Transform } from 'class-transformer'; // Transformation du JSON en objets typés.
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.

// DTO de création; teacherId ne vient jamais du client.
export class CreateClassDto {
  @ApiProperty({ example: 'TypeScript' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value) // Normalise la chaîne avant validation.
  @IsString() @IsNotEmpty() @MaxLength(100) // Vérifie le type texte et les autres contraintes déclarées.
  name!: string;

  @ApiPropertyOptional() // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsString() @MaxLength(500) // Champ facultatif ; validation des autres règles si fourni.
  description?: string;

  @ApiProperty({ example: 'TS2026' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value) // Normalise la chaîne avant validation.
  @IsString() @Matches(/^[A-Z0-9_-]{3,30}$/) // Vérifie le type texte et les autres contraintes déclarées.
  code!: string;
}

// PartialType rend chaque champ facultatif et conserve les validations.
export class UpdateClassDto extends PartialType(CreateClassDto) {}
