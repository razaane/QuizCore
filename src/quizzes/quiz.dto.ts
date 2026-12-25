import { ArrayMaxSize, IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator'; // Decorators de validation des données entrantes.
import { Transform } from 'class-transformer'; // Transformation du JSON en objets typés.
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.
import { ChoiceMode, QuestionType } from './quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.

// Le serveur définit classId via le paramètre d'URL et le statut initial lui-même.
export class CreateQuizDto {
  @ApiProperty({ example: 'Quiz TypeScript' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value) // Normalise la chaîne avant validation.
  @IsString() @IsNotEmpty() @MaxLength(150) // Vérifie le type texte et les autres contraintes déclarées.
  title!: string;

  @ApiPropertyOptional() // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsString() @MaxLength(1000) // Champ facultatif ; validation des autres règles si fourni.
  description?: string;
}
export class UpdateQuizDto extends PartialType(CreateQuizDto) {}

// Un DTO commun aux deux types; les champs conditionnels sont contrôlés dans le service.
export class QuestionDto {
  @ApiProperty({ example: 'Que signifie DTO ?' }) // Champ documenté dans Swagger.
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value) // Normalise la chaîne avant validation.
  @IsString() @IsNotEmpty() @MaxLength(2000) // Vérifie le type texte et les autres contraintes déclarées.
  text!: string;

  @ApiProperty({ example: 2 }) // Champ documenté dans Swagger.
  @IsNumber({ allowNaN: false, allowInfinity: false }) @IsPositive() // Valide une valeur numérique et ses bornes.
  points!: number;

  @ApiProperty({ enum: QuestionType }) // Champ documenté dans Swagger.
  @IsEnum(QuestionType) // Vérifie que la valeur appartient à l’enum.
  type!: QuestionType;

  @ApiPropertyOptional({ enum: ChoiceMode }) // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsEnum(ChoiceMode) // Champ facultatif ; validation des autres règles si fourni.
  choiceMode?: ChoiceMode;

  @ApiPropertyOptional({ type: [String], example: ['Data Transfer Object', 'Data Type Operator'] }) // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsArray() @ArrayMaxSize(50) @IsString({ each: true }) @MaxLength(500, { each: true }) // Champ facultatif ; validation des autres règles si fourni.
  options?: string[];

  @ApiPropertyOptional({ type: [String], example: ['Data Transfer Object'] }) // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsArray() @ArrayMaxSize(50) @IsString({ each: true }) @MaxLength(500, { each: true }) // Champ facultatif ; validation des autres règles si fourni.
  correctAnswers?: string[];

  @ApiPropertyOptional() // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsString() @MaxLength(2000) // Champ facultatif ; validation des autres règles si fourni.
  instructions?: string;
}
