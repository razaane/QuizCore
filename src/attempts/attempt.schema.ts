import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { QuestionType } from '../quizzes/quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.

export enum AttemptStatus { PENDING = 'en_attente_correction', FINALIZED = 'finalisee' }

// Réponse soumise : texte ou choix et barème figé au moment de la soumission.
@Schema({ _id: false })
export class Answer {
  @Prop({ required: true }) questionId!: string;
  @Prop({ required: true, enum: Object.values(QuestionType) }) type!: QuestionType;
  @Prop({ required: true }) maxPoints!: number;
  @Prop({ type: [String], default: [] }) selectedOptions!: string[];
  @Prop({ default: '' }) text!: string;
  @Prop({ type: Number, default: null }) score!: number | null; // null = pas encore noté, 0 = note réelle.
  @Prop({ default: '' }) comment!: string;
}
export const AnswerSchema = SchemaFactory.createForClass(Answer);

// optimisticConcurrency détecte les corrections concurrentes sur la même tentative.
@Schema({ collection: 'attempts', timestamps: true, optimisticConcurrency: true })
export class Attempt {
  @Prop({ required: true }) quizId!: string;
  @Prop({ required: true, index: true }) classId!: string;
  @Prop({ required: true }) learnerId!: string;
  @Prop({ type: [AnswerSchema], required: true }) answers!: Answer[];
  @Prop({ required: true, enum: Object.values(AttemptStatus) }) status!: AttemptStatus;
  @Prop({ required: true }) maxScore!: number;
  @Prop({ type: Number, default: null }) total!: number | null;
  @Prop({ type: Number, default: null }) percentage!: number | null;
  @Prop({ required: true }) submittedAt!: Date;
}
export const AttemptSchema = SchemaFactory.createForClass(Attempt);
// Index composé : le même apprenant ne peut avoir deux tentatives pour un même quiz.
AttemptSchema.index({ quizId: 1, learnerId: 1 }, { unique: true });
