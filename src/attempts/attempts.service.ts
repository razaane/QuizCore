import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { InjectModel } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Model } from 'mongoose'; // Types et outils de Mongoose.
import { Attempt, Answer, AttemptStatus } from './attempt.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { GradeExplainDto, SubmitAttemptDto } from './attempt.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuizzesService } from '../quizzes/quizzes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesService } from '../classes/classes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ChoiceMode, QuestionType } from '../quizzes/quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { GradingService } from '../grading/grading.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class AttemptsService {
  constructor(
    @InjectModel(Attempt.name) private readonly attempts: Model<Attempt>,
    private readonly quizzes: QuizzesService,
    private readonly classes: ClassesService,
    private readonly grading: GradingService,
  ) {}

  async submit(quizId: string, learnerId: string, dto: SubmitAttemptDto) {
    const quiz = await this.quizzes.getPublishedForMember(quizId, learnerId); // Contrôle membre et statut.
    if (await this.attempts.exists({ quizId, learnerId })) throw new ConflictException('Tentative déjà soumise');
    // Le tableau doit correspondre exactement aux questions du quiz.
    const byQuestion = new Map(dto.answers.map(a => [a.questionId.toLowerCase(), a]));
    if (dto.answers.length !== quiz.questions.length || byQuestion.size !== quiz.questions.length) {
      throw new BadRequestException('Une réponse par question est obligatoire');
    }
    const answers: Answer[] = quiz.questions.map(q => {
      const input = byQuestion.get(q.id);
      if (!input) throw new BadRequestException('Question manquante ou inconnue');
      if (q.type === QuestionType.QCM) {
        const selected = input.selectedOptions ?? [];
        if (input.text || !selected.length || new Set(selected).size !== selected.length ||
          selected.some(choice => !q.options.includes(choice)) ||
          (q.choiceMode === ChoiceMode.SINGLE && selected.length !== 1)) {
          throw new BadRequestException('Sélection QCM invalide');
        }
        return { questionId: q.id, type: q.type, maxPoints: q.points, selectedOptions: selected,
          text: '', score: this.grading.scoreQcm(selected, q.correctAnswers, q.points), comment: '' };
      }
      if (input.selectedOptions?.length || !input.text?.trim()) {
        throw new BadRequestException('Réponse Explain obligatoire');
      }
      return { questionId: q.id, type: q.type, maxPoints: q.points, selectedOptions: [],
        text: input.text.trim(), score: null, comment: '' };
    });
    const result = this.grading.calculate(answers); // QCM seul = finalisé; Explain = en attente.
    try {
      const attempt = await this.attempts.create({
        quizId, classId: quiz.classId, learnerId, answers, ...result, submittedAt: new Date(),
      });
      // Tant que non finalisé, on envoie uniquement un reçu de soumission.
      if (attempt.status !== AttemptStatus.FINALIZED) {
        return { id: String(attempt._id), status: attempt.status, submittedAt: attempt.submittedAt };
      }
      return this.finalResult(attempt);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new ConflictException('Tentative déjà soumise');
      }
      throw error;
    }
  }

  async get(id: string) {
    const attempt = await this.attempts.findById(id).exec();
    if (!attempt) throw new NotFoundException('Tentative introuvable');
    return attempt;
  }

  // Retourne les résultats calculés, pas les bonnes propositions du quiz.
  private finalResult(attempt: Attempt & { _id: unknown }) {
    return { id: String(attempt._id), quizId: attempt.quizId, status: attempt.status,
      total: attempt.total, maxScore: attempt.maxScore, percentage: attempt.percentage,
      submittedAt: attempt.submittedAt, answers: attempt.answers.map(a => ({
        questionId: a.questionId, type: a.type, maxPoints: a.maxPoints, score: a.score, comment: a.comment,
      })),
    };
  }

  async listForTeacher(quizId: string, teacherId: string) {
    await this.quizzes.getOwned(quizId, teacherId);
    return this.attempts.find({ quizId }).sort({ submittedAt: -1 }).exec();
  }

  async myResults(learnerId: string) {
    const attempts = await this.attempts.find({ learnerId, status: AttemptStatus.FINALIZED }).exec();
    return attempts.map(a => this.finalResult(a));
  }

  async detail(id: string, user: AuthUser) {
    const attempt = await this.get(id);
    if (user.role === Role.FORMATEUR) {
      await this.classes.getOwned(attempt.classId, user.sub);
      return attempt;
    }
    if (attempt.learnerId !== user.sub) throw new ForbiddenException('Résultat non autorisé');
    if (attempt.status !== AttemptStatus.FINALIZED) throw new ConflictException('Résultat non finalisé');
    return this.finalResult(attempt);
  }

  async grade(id: string, questionId: string, teacherId: string, dto: GradeExplainDto) {
    const attempt = await this.get(id);
    await this.classes.getOwned(attempt.classId, teacherId);
    if (attempt.status === AttemptStatus.FINALIZED) throw new ConflictException('Correction déjà finalisée');
    const answer = attempt.answers.find(a => a.questionId === questionId);
    if (!answer) throw new NotFoundException('Réponse introuvable');
    if (answer.type !== QuestionType.EXPLAIN) throw new BadRequestException('Seules les Explain sont notées manuellement');
    if (!Number.isFinite(dto.score) || dto.score < 0 || dto.score > answer.maxPoints) {
      throw new BadRequestException('Note hors barème');
    }
    answer.score = dto.score; // Le texte soumis reste intact.
    answer.comment = dto.comment ?? '';
    const result = this.grading.calculate(attempt.answers);
    Object.assign(attempt, result); // Met à jour statut, total et pourcentage ensemble.
    try {
      return await attempt.save(); // optimisticConcurrency protège la correction.
    } catch (error) {
      if (error instanceof Error && error.name === 'VersionError') {
        throw new ConflictException('Correction concurrente : recharger et réessayer');
      }
      throw error;
    }
  }
}
