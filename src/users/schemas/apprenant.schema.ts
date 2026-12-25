import { Schema } from 'mongoose'; // Schema Mongoose natif.
import { User } from './user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.

// Héritage TypeScript : Apprenant possède les propriétés de User.
export class Apprenant extends User {}
// Seulement les champs supplémentaires : aucun pour l'instant.
export const ApprenantSchema = new Schema({});
