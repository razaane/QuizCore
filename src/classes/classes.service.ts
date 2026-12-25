import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { InjectModel } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Model } from 'mongoose'; // Types et outils de Mongoose.
import { Classroom } from './classroom.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { CreateClassDto, UpdateClassDto } from './classroom.dto'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthUser } from '../common/auth-user'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class ClassesService {
  constructor(@InjectModel(Classroom.name) private readonly classes: Model<Classroom>) {}

  async create(teacherId: string, dto: CreateClassDto) {
    try {
      const room = await this.classes.create({ ...dto, teacherId }); // ID extrait du JWT.
      return this.publicClass(room);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new ConflictException('Code de classe déjà utilisé'); // Index unique.
      }
      throw error;
    }
  }

  // Recherche la classe ou renvoie une erreur 404.
  async get(id: string) {
    const room = await this.classes.findById(id).exec();
    if (!room) throw new NotFoundException('Classe introuvable');
    return room;
  }

  // Propriété : seul le formateur de la classe peut la gérer.
  async getOwned(id: string, teacherId: string) {
    const room = await this.get(id);
    if (room.teacherId !== teacherId) throw new ForbiddenException('Classe non possédée');
    return room;
  }

  async assertMember(id: string, learnerId: string) {
    const room = await this.get(id);
    if (!room.memberIds.includes(learnerId)) throw new ForbiddenException('Non membre de la classe');
    return room;
  }

  // Projection explicite : ni invitations ni autres membres dans les réponses ordinaires.
  publicClass(room: Classroom & { _id: unknown }) {
    return { id: String(room._id), name: room.name, description: room.description, code: room.code, teacherId: room.teacherId };
  }

  async list(user: AuthUser) {
    const filter = user.role === Role.FORMATEUR ? { teacherId: user.sub } : { memberIds: user.sub };
    const rooms = await this.classes.find(filter).exec();
    return rooms.map(room => this.publicClass(room));
  }

  async detail(id: string, user: AuthUser) {
    const room = user.role === Role.FORMATEUR
      ? await this.getOwned(id, user.sub)
      : await this.assertMember(id, user.sub);
    return this.publicClass(room);
  }

  async update(id: string, teacherId: string, dto: UpdateClassDto) {
    await this.getOwned(id, teacherId);
    if (!Object.keys(dto).length) throw new BadRequestException('Aucune modification');
    if (Object.values(dto).some(value => value === null)) throw new BadRequestException('Champ null interdit');
    try {
      const room = await this.classes.findOneAndUpdate(
        { _id: id, teacherId }, { $set: dto }, { new: true, runValidators: true },
      ).exec(); // Ne modifie que les champs du DTO.
      if (!room) throw new NotFoundException('Classe introuvable');
      return this.publicClass(room);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
        throw new ConflictException('Code déjà utilisé');
      }
      throw error;
    }
  }

  async members(id: string, teacherId: string) {
    const room = await this.getOwned(id, teacherId);
    return room.memberIds; // IDs des apprenants inscrits.
  }
}
