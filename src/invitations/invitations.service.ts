import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'; // Composants principaux et exceptions HTTP NestJS.
import { InjectModel } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Model, Types } from 'mongoose'; // Types et outils de Mongoose.
import { Classroom, InvitationStatus } from '../classes/classroom.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesService } from '../classes/classes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { UsersService } from '../users/users.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from '../users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.

@Injectable() // Enregistre une classe injectable par NestJS.
export class InvitationsService {
  constructor(
    @InjectModel(Classroom.name) private readonly classes: Model<Classroom>,
    private readonly classService: ClassesService,
    private readonly users: UsersService,
  ) {}

  async send(classId: string, teacherId: string, email: string) {
    await this.classService.getOwned(classId, teacherId); // Vérification propriétaire.
    const learner = await this.users.findByEmail(email);
    if (!learner || learner.role !== Role.APPRENANT) throw new NotFoundException('Apprenant introuvable');
    const learnerId = String(learner._id);
    const invitation = {
      id: new Types.ObjectId().toString(), learnerId,
      status: InvitationStatus.PENDING, createdAt: new Date(),
    };
    // Une seule mise à jour conditionnelle : pas de doublon même en cas de concurrence.
    const result = await this.classes.updateOne({
      _id: classId, teacherId, memberIds: { $ne: learnerId },
      invitations: { $not: { $elemMatch: { learnerId, status: InvitationStatus.PENDING } } },
    }, { $push: { invitations: invitation } }).exec();
    if (!result.modifiedCount) throw new ConflictException('Membre déjà inscrit ou invitation en attente');
    return invitation;
  }

  async received(learnerId: string) {
    const rooms = await this.classes.find({ 'invitations.learnerId': learnerId }).exec();
    // Ne retourne que les demandes du destinataire, jamais celles des autres.
    return rooms.flatMap(room => room.invitations
      .filter(invite => invite.learnerId === learnerId)
      .map(invite => ({ id: invite.id, classId: String(room._id), className: room.name,
        status: invite.status, createdAt: invite.createdAt })));
  }

  async sent(classId: string, teacherId: string) {
    const room = await this.classService.getOwned(classId, teacherId);
    return room.invitations;
  }

  async respond(inviteId: string, learnerId: string, accept: boolean) {
    const status = accept ? InvitationStatus.ACCEPTED : InvitationStatus.REFUSED;
    // Le filtre associe ID, destinataire et statut dans LA MÊME invitation.
    const filter = { invitations: { $elemMatch: {
      id: inviteId, learnerId, status: InvitationStatus.PENDING,
    } } };
    // $addToSet empêche une adhésion en double. Les deux modifications sont atomiques.
    const update = accept
      ? { $set: { 'invitations.$.status': status }, $addToSet: { memberIds: learnerId } }
      : { $set: { 'invitations.$.status': status } };
    const result = await this.classes.updateOne(filter, update).exec();
    if (!result.modifiedCount) {
      const exists = await this.classes.exists({ invitations: { $elemMatch: { id: inviteId, learnerId } } });
      if (!exists) throw new NotFoundException('Invitation introuvable');
      throw new ConflictException('Invitation déjà traitée');
    }
    return { id: inviteId, status };
  }
}
