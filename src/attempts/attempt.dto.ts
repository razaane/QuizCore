import { ArrayMinSize, IsArray, IsMongoId, IsNumber, IsOptional, IsString, MaxLength, Min, ValidateNested } from 'class-validator'; // Decorators de validation des données entrantes.
import { Type } from 'class-transformer'; // Transformation du JSON en objets typés.
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'; // Decorators de documentation OpenAPI.

// Un objet réponse par question; le service vérifie les champs selon le type réel de question.
export class AnswerDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011' }) // Champ documenté dans Swagger.
  @IsMongoId() // Valide le format d’identifiant MongoDB.
  questionId!: string;

  @ApiPropertyOptional({ type: [String] }) // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsArray() @IsString({ each: true }) // Champ facultatif ; validation des autres règles si fourni.
  selectedOptions?: string[];

  @ApiPropertyOptional() // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsString() @MaxLength(10000) // Champ facultatif ; validation des autres règles si fourni.
  text?: string;
}

export class SubmitAttemptDto {
  @ApiProperty({ type: [AnswerDto] }) // Champ documenté dans Swagger.
  @IsArray() @ArrayMinSize(1) // Valide le tableau et ses contraintes.
  @ValidateNested({ each: true }) // Valide chaque objet, pas uniquement le tableau.
  @Type(() => AnswerDto) // Transforme chaque élément en instance de AnswerDto.
  answers!: AnswerDto[];
}

export class GradeExplainDto {
  @ApiProperty({ example: 3 }) // Champ documenté dans Swagger.
  @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(0) // Valide une valeur numérique et ses bornes.
  score!: number; // La borne supérieure dépend du barème de la question.

  @ApiPropertyOptional() // Champ facultatif documenté dans Swagger.
  @IsOptional() @IsString() @MaxLength(2000) // Champ facultatif ; validation des autres règles si fourni.
  comment?: string;
}
