import { Injectable } from '@nestjs/common'; // Autorise l'injection de ce service.
import { InjectModel } from '@nestjs/mongoose'; // Récupère un modèle enregistré.
import { Model } from 'mongoose'; // Type d'un modèle Mongoose.
import { User } from './schemas/user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from './enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>, // Lecture des deux rôles.
    @InjectModel(Role.APPRENANT) private readonly apprenantModel: Model<User>, // Modèle fille.
    @InjectModel(Role.FORMATEUR) private readonly formateurModel: Model<User>, // Modèle fille.
  ) {}

  // Création : AuthService fournit un mot de passe déjà haché et un rôle validé.
  async create(data: User) {
    const model = data.role === Role.APPRENANT ? this.apprenantModel : this.formateurModel;
    return model.create(data); // Utilisation du discriminator correspondant.
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email: email.trim().toLowerCase() }).exec(); // Query exécutée.
  }

  async findByEmailWithPassword(email: string) {
    return this.userModel.findOne({ email: email.trim().toLowerCase() })
      .select('+password').exec(); // Sélection explicite du hash pour bcrypt.compare.
  }

  async findById(id: string) {
    return this.userModel.findById(id).exec(); // Recherche par identifiant.
  }
}
