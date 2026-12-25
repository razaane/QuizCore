import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.

// Enums : empêchent les statuts et types arbitraires.
export enum QuizStatus { DRAFT = 'brouillon', PUBLISHED = 'publie', CLOSED = 'cloture' }
export enum QuestionType { QCM = 'qcm', EXPLAIN = 'explain' }
export enum ChoiceMode { SINGLE = 'unique', MULTIPLE = 'multiple' }

// Questions imbriquées dans le quiz : modification et publication atomiques.
@Schema({ _id: false })
export class Question {
  @Prop({ required: true }) id!: string;
  @Prop({ required: true, trim: true }) text!: string;
  @Prop({ required: true, min: 0 }) points!: number; // Le service/DTO exclut aussi zéro.
  @Prop({ required: true, enum: Object.values(QuestionType) }) type!: QuestionType;
  @Prop({ enum: Object.values(ChoiceMode) }) choiceMode?: ChoiceMode;
  @Prop({ type: [String], default: [] }) options!: string[];
  @Prop({ type: [String], default: [] }) correctAnswers!: string[]; // Jamais envoyé à un apprenant.
  @Prop() instructions?: string; // Consignes Explain réservées au formateur.
}
export const QuestionSchema = SchemaFactory.createForClass(Question);

@Schema({ collection: 'quizzes', timestamps: true })
export class Quiz {
  @Prop({ required: true, trim: true }) title!: string;
  @Prop({ default: '' }) description!: string;
  @Prop({ required: true, index: true }) classId!: string; // ID de la classe.
  @Prop({ required: true, enum: Object.values(QuizStatus), default: QuizStatus.DRAFT }) status!: QuizStatus;
  @Prop({ type: [QuestionSchema], default: [] }) questions!: Question[];
}
export const QuizSchema = SchemaFactory.createForClass(Quiz);
