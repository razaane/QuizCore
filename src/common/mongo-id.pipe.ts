import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.

// Pipe personnalisé : évite les CastError Mongoose pour les IDs incorrects.
@Injectable() // Enregistre une classe injectable par NestJS.
export class MongoIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!/^[a-fA-F0-9]{24}$/.test(value)) { // Un ObjectId hexadécimal a 24 caractères.
      throw new BadRequestException('Identifiant MongoDB invalide');
    }
    return value.toLowerCase(); // Normalise la valeur pour les comparaisons.
  }
}
