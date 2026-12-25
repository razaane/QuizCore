import { Schema } from 'mongoose'; // Schema Mongoose natif.
import { User } from './user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.

// Héritage TypeScript : Formateur possède les propriétés de User.
export class Formateur extends User {}
// Mongoose fusionne ce schema avec UserSchema grâce au discriminator.
export const FormateurSchema = new Schema({});
