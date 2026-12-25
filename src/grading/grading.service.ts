import { Injectable } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { Answer, AttemptStatus } from '../attempts/attempt.schema'; // Réutilise le composant ou type défini dans cet autre fichier.

// Service métier pur : ne dépend pas de MongoDB, facile à tester.
@Injectable() // Enregistre une classe injectable par NestJS.
export class GradingService {
  scoreQcm(selected: string[], correct: string[], points: number): number {
    const selectedSet = new Set(selected); // Set ignore l'ordre.
    const correctSet = new Set(correct);
    // Tous les bons choix ET aucun choix en trop. Les doublons sont refusés.
    const exact = selected.length === selectedSet.size &&
      selectedSet.size === correctSet.size && [...selectedSet].every(choice => correctSet.has(choice));
    return exact ? points : 0; // Pas de point partiel.
  }

  calculate(answers: Answer[]) {
    const maxScore = answers.reduce((sum, answer) => sum + answer.maxPoints, 0);
    if (answers.some(answer => answer.score === null)) {
      return { status: AttemptStatus.PENDING, maxScore, total: null, percentage: null };
    }
    const total = answers.reduce((sum, answer) => sum + (answer.score ?? 0), 0);
    // Le quiz possède au moins une question avec un barème positif.
    const percentage = Number((total / maxScore * 100).toFixed(2));
    return { status: AttemptStatus.FINALIZED, maxScore, total, percentage };
  }
}
