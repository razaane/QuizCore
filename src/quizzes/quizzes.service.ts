import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { InjectModel } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Model, Types } from 'mongoose'; // Types et outils de Mongoose.
import { ClassesService } from '../classes/classes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Quiz, QuizStatus, Question, QuestionType, ChoiceMode } from './quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CreateQuizDto, UpdateQuizDto, QuestionDto } from './quiz.dto'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class QuizzesService {
  constructor(@InjectModel(Quiz.name) private readonly quizzes: Model<Quiz>, private readonly classes: ClassesService) {}

  async create(classId: string, teacherId: string, dto: CreateQuizDto) {
    await this.classes.getOwned(classId, teacherId);
    return this.quizzes.create({ ...dto, classId, status: QuizStatus.DRAFT, questions: [] });
  }

  async get(id: string) {
    const quiz = await this.quizzes.findById(id).exec();
    if (!quiz) throw new NotFoundException('Quiz introuvable');
    return quiz;
  }

  async getOwned(id: string, teacherId: string) {
    const quiz = await this.get(id);
    await this.classes.getOwned(quiz.classId, teacherId);
    return quiz;
  }

  async getPublishedForMember(id: string, learnerId: string) {
    const quiz = await this.get(id);
    await this.classes.assertMember(quiz.classId, learnerId);
    if (quiz.status !== QuizStatus.PUBLISHED) throw new ConflictException('Quiz non publié ou clôturé');
    return quiz;
  }

  // Projection explicite: aucun champ de correction ne quitte le serveur vers l'apprenant.
  private forLearner(quiz: Quiz & { _id: unknown }) {
    return {
      id: String(quiz._id), title: quiz.title, description: quiz.description,
      classId: quiz.classId, status: quiz.status,
      questions: quiz.questions.map(q => ({
        id: q.id, text: q.text, points: q.points, type: q.type,
        choiceMode: q.choiceMode, options: q.options,
      })),
    };
  }

  async list(classId: string, user: AuthUser) {
    if (user.role === Role.FORMATEUR) {
      await this.classes.getOwned(classId, user.sub);
      return this.quizzes.find({ classId }).exec();
    }
    await this.classes.assertMember(classId, user.sub);
    const quizzes = await this.quizzes.find({ classId, status: QuizStatus.PUBLISHED }).exec();
    return quizzes.map(q => this.forLearner(q));
  }

  async detail(id: string, user: AuthUser) {
    if (user.role === Role.FORMATEUR) return this.getOwned(id, user.sub);
    return this.forLearner(await this.getPublishedForMember(id, user.sub));
  }

  // Vérification conditionnelle: les questions QCM et Explain n'ont pas les mêmes règles.
  private makeQuestion(dto: QuestionDto, id = new Types.ObjectId().toString()): Question {
    if (!dto.text?.trim() || !Number.isFinite(dto.points) || dto.points <= 0) {
      throw new BadRequestException('Énoncé et points positifs obligatoires');
    }
    if (dto.type === QuestionType.EXPLAIN) {
      if (dto.options?.length || dto.correctAnswers?.length || dto.choiceMode) {
        throw new BadRequestException('Explain ne contient pas de choix');
      }
      return { id, text: dto.text, points: dto.points, type: dto.type,
        options: [], correctAnswers: [], instructions: dto.instructions };
    }
    if (dto.type !== QuestionType.QCM || !dto.choiceMode) throw new BadRequestException('Type ou choix QCM invalide');
    const options = (dto.options ?? []).map(o => o.trim()); // Normalise les propositions.
    const correctAnswers = (dto.correctAnswers ?? []).map(o => o.trim());
    if (options.length < 2 || options.some(o => !o) ||
        new Set(options).size !== options.length || correctAnswers.length === 0 ||
        new Set(correctAnswers).size !== correctAnswers.length || correctAnswers.some(a => !options.includes(a))) {
      throw new BadRequestException('Propositions ou bonnes réponses invalides');
    }
    if (dto.choiceMode === ChoiceMode.SINGLE && correctAnswers.length !== 1) {
      throw new BadRequestException('Choix unique : une seule bonne réponse');
    }
    return { id, text: dto.text, points: dto.points, type: dto.type, choiceMode: dto.choiceMode, options, correctAnswers };
  }

  async update(id: string, teacherId: string, dto: UpdateQuizDto) {
    await this.getOwned(id, teacherId);
    if (!Object.keys(dto).length || Object.values(dto).some(value => value === null)) throw new BadRequestException('Modification invalide');
    const quiz = await this.quizzes.findOneAndUpdate({ _id: id, status: QuizStatus.DRAFT },
      { $set: dto }, { new: true, runValidators: true }).exec();
    if (!quiz) throw new ConflictException('Quiz figé après publication');
    return quiz;
  }

  async addQuestion(id: string, teacherId: string, dto: QuestionDto) {
    await this.getOwned(id, teacherId);
    const question = this.makeQuestion(dto);
    // Le statut est contrôlé dans la même opération que la modification.
    const quiz = await this.quizzes.findOneAndUpdate({ _id: id, status: QuizStatus.DRAFT },
      { $push: { questions: question } }, { new: true, runValidators: true }).exec();
    if (!quiz) throw new ConflictException('Quiz figé après publication');
    return quiz;
  }

  async replaceQuestion(id: string, questionId: string, teacherId: string, dto: QuestionDto) {
    const current = await this.getOwned(id, teacherId);
    if (!current.questions.some(q => q.id === questionId)) throw new NotFoundException('Question introuvable');
    const question = this.makeQuestion(dto, questionId);
    const quiz = await this.quizzes.findOneAndUpdate({ _id: id, status: QuizStatus.DRAFT, 'questions.id': questionId },
      { $set: { 'questions.$': question } }, { new: true, runValidators: true }).exec();
    if (!quiz) throw new ConflictException('Quiz figé ou question retirée');
    return quiz;
  }

  async removeQuestion(id: string, questionId: string, teacherId: string) {
    const current = await this.getOwned(id, teacherId);
    if (!current.questions.some(q => q.id === questionId)) throw new NotFoundException('Question introuvable');
    const quiz = await this.quizzes.findOneAndUpdate({ _id: id, status: QuizStatus.DRAFT, 'questions.id': questionId },
      { $pull: { questions: { id: questionId } } }, { new: true }).exec();
    if (!quiz) throw new ConflictException('Quiz figé ou question retirée');
    return quiz;
  }

  async publish(id: string, teacherId: string) {
    const current = await this.getOwned(id, teacherId);
    if (!current.questions.length) throw new BadRequestException('Au moins une question');
    // Chaque question est validée à l'ajout/modification. Le filtre interdit les quiz vides.
    const quiz = await this.quizzes.findOneAndUpdate({ _id: id, status: QuizStatus.DRAFT, 'questions.0': { $exists: true } },
      { $set: { status: QuizStatus.PUBLISHED } }, { new: true }).exec();
    if (!quiz) throw new ConflictException('Publication impossible');
    return quiz;
  }

  async close(id: string, teacherId: string) {
    await this.getOwned(id, teacherId);
    const quiz = await this.quizzes.findOneAndUpdate({ _id: id, status: QuizStatus.PUBLISHED },
      { $set: { status: QuizStatus.CLOSED } }, { new: true }).exec();
    if (!quiz) throw new ConflictException('Seul un quiz publié peut être clôturé');
    return quiz;
  }
}
