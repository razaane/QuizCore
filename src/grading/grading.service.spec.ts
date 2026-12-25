import { GradingService } from './grading.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Answer, AttemptStatus } from '../attempts/attempt.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuestionType } from '../quizzes/quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.

// Tests unitaires : aucun serveur MongoDB nécessaire.
describe('GradingService', () => {
  const service = new GradingService();
  const answer = (score: number | null, maxPoints = 5): Answer => ({
    score, maxPoints, questionId: 'q', type: QuestionType.EXPLAIN, selectedOptions: [], text: 'Test', comment: '',
  });
  it('donne la totalité pour un ensemble exact malgré ordre différent', () => {
    expect(service.scoreQcm(['B', 'A'], ['A', 'B'], 4)).toBe(4);
  });
  it('ne donne aucun point pour une bonne réponse manquante', () => {
    expect(service.scoreQcm(['A'], ['A', 'B'], 4)).toBe(0);
  });
  it('ne donne aucun point pour un choix supplémentaire ou incorrect', () => {
    expect(service.scoreQcm(['A', 'B', 'C'], ['A', 'B'], 4)).toBe(0);
    expect(service.scoreQcm(['A', 'C'], ['A', 'B'], 4)).toBe(0);
  });
  it('ne donne aucun point pour des choix dupliqués', () => {
    expect(service.scoreQcm(['A', 'A'], ['A'], 4)).toBe(0);
  });
  it('laisse la tentative en attente si une note manque', () => {
    expect(service.calculate([answer(5), answer(null)]))
      .toEqual({ status: AttemptStatus.PENDING, maxScore: 10, total: null, percentage: null });
  });
  it('finalise si toutes les notes existent, y compris zéro', () => {
    expect(service.calculate([answer(5), answer(0)]))
      .toEqual({ status: AttemptStatus.FINALIZED, maxScore: 10, total: 5, percentage: 50 });
  });
});
