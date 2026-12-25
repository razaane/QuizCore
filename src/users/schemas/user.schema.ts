import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'; // Decorators et factory.
import { Role } from '../enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

// Schema parent : les deux modèles filles utilisent la même collection.
@Schema({ collection: 'users', timestamps: true, discriminatorKey: 'role' })
export class User {
  @Prop({ required: true, trim: true }) // Nom obligatoire, espaces externes retirés.
  name!: string; // ! : Mongoose initialisera cette propriété.

  @Prop({ required: true, unique: true, lowercase: true, trim: true }) // Index unique.
  email!: string;

  @Prop({ required: true, select: false }) // Hash absent des requêtes par défaut.
  password!: string;

  @Prop({ type: String, enum: Object.values(Role), required: true }) // Valeurs autorisées.
  role!: Role;
}
export const UserSchema = SchemaFactory.createForClass(User); // Transforme la classe en schema.
