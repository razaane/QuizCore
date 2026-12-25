import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.

// Les invitations sont intégrées à la classe pour modifier invitation et adhésion atomiquement.
export enum InvitationStatus {
  PENDING = 'en_attente', ACCEPTED = 'acceptee', REFUSED = 'refusee',
}
@Schema({ _id: false })
export class Invitation {
  @Prop({ required: true }) id!: string; // ID de l'invitation.
  @Prop({ required: true }) learnerId!: string; // ID de l'apprenant.
  @Prop({ required: true, enum: Object.values(InvitationStatus) }) status!: InvitationStatus;
  @Prop({ required: true }) createdAt!: Date; // Date de création.
}
export const InvitationSchema = SchemaFactory.createForClass(Invitation);

@Schema({ collection: 'classes', timestamps: true })
export class Classroom {
  @Prop({ required: true, trim: true }) name!: string;
  @Prop({ default: '' }) description!: string;
  @Prop({ required: true, unique: true, uppercase: true, trim: true }) code!: string;
  @Prop({ required: true, index: true }) teacherId!: string; // Propriétaire.
  @Prop({ type: [String], default: [] }) memberIds!: string[]; // IDs des membres.
  @Prop({ type: [InvitationSchema], default: [] }) invitations!: Invitation[]; // Historique.
}
export const ClassroomSchema = SchemaFactory.createForClass(Classroom);
