import { Module } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { GradingService } from './grading.service'; // Réutilise le composant ou type défini dans cet autre fichier.

// Module indépendant : calcul QCM et résultat final.
@Module({ providers: [GradingService], exports: [GradingService] })
export class GradingModule {}
