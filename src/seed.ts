import { NestFactory } from '@nestjs/core'; // Réutilise le composant ou type défini dans cet autre fichier.
import { getModelToken } from '@nestjs/mongoose'; // Intégration de Mongoose et injection du modèle.
import { Model } from 'mongoose'; // Types et outils de Mongoose.
import { AppModule } from './app.module'; // Réutilise le composant ou type défini dans cet autre fichier.
import { AuthService } from './auth/auth.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { UsersService } from './users/users.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Role } from './users/enums/role.enum'; // Réutilise le composant ou type défini dans cet autre fichier.
import { User } from './users/schemas/user.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ClassesService } from './classes/classes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Classroom } from './classes/classroom.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { InvitationsService } from './invitations/invitations.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { QuizzesService } from './quizzes/quizzes.service'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Quiz, QuestionType, ChoiceMode } from './quizzes/quiz.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { Attempt } from './attempts/attempt.schema'; // Réutilise le composant ou type défini dans cet autre fichier.
import { ConfigService } from '@nestjs/config'; // Lit la configuration depuis les variables d’environnement.

// Seed : crée des données de démonstration sans les dupliquer au 2e lancement.
async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const config = app.get(ConfigService);
    if (config.get('NODE_ENV') === 'production') throw new Error('Seed interdit en production');
    // Attend les index uniques des collections.
    await Promise.all([User.name, Classroom.name, Attempt.name].map(name =>
      app.get<Model<unknown>>(getModelToken(name)).init(),
    ));
    const auth = app.get(AuthService); // Réutilise le vrai hachage d'inscription.
    const users = app.get(UsersService);
    const classes = app.get(ClassesService);
    const invitations = app.get(InvitationsService);
    const quizzes = app.get(QuizzesService);
    const classModel = app.get<Model<Classroom>>(getModelToken(Classroom.name));
    const quizModel = app.get<Model<Quiz>>(getModelToken(Quiz.name));
    const password = 'DemoQuiz2026!'; // Mot de passe public de démonstration, développement uniquement.
    async function ensureUser(name: string, email: string, role: Role) {
      if (!(await users.findByEmail(email))) await auth.register({ name, email, role, password });
      const user = await users.findByEmail(email);
      if (!user || user.role !== role) throw new Error('Compte de démo incompatible');
      return String(user._id);
    }
    const teacherId = await ensureUser('Formateur Démo', 'formateur@quizcore.test', Role.FORMATEUR);
    const learnerId = await ensureUser('Apprenant Démo', 'apprenant@quizcore.test', Role.APPRENANT);
    await ensureUser('Apprenant en attente', 'attente@quizcore.test', Role.APPRENANT);

    let room = await classModel.findOne({ code: 'DEMO-TS' }).exec();
    if (!room) {
      const created = await classes.create(teacherId, { name: 'TypeScript Démo', code: 'DEMO-TS' });
      room = await classes.get(created.id);
    }
    const classId = String(room._id);
    await classes.getOwned(classId, teacherId); // Ne touche pas une classe d'un autre propriétaire.
    if (!room.memberIds.includes(learnerId)) {
      const pending = room.invitations.find(i => i.learnerId === learnerId && i.status === 'en_attente');
      const invitation = pending ?? await invitations.send(classId, teacherId, 'apprenant@quizcore.test');
      await invitations.respond(invitation.id, learnerId, true);
    }
    const waitingUser = await users.findByEmail('attente@quizcore.test');
    room = await classes.get(classId);
    if (waitingUser && !room.memberIds.includes(String(waitingUser._id)) &&
        !room.invitations.some(i => i.learnerId === String(waitingUser._id) && i.status === 'en_attente')) {
      await invitations.send(classId, teacherId, 'attente@quizcore.test');
    }
    const existingQuiz = await quizModel.findOne({ title: 'Quiz Mixte Démo', classId }).exec();
    if (!existingQuiz) {
      const quiz = await quizzes.create(classId, teacherId, { title: 'Quiz Mixte Démo' });
      const id = String(quiz._id);
      await quizzes.addQuestion(id, teacherId, { text: 'Que signifie DTO ?', type: QuestionType.QCM,
        points: 3, choiceMode: ChoiceMode.SINGLE, options: ['Data Transfer Object', 'Data Type Option'],
        correctAnswers: ['Data Transfer Object'] });
      await quizzes.addQuestion(id, teacherId, { text: 'Explique un module NestJS.', type: QuestionType.EXPLAIN,
        points: 7, instructions: 'Mentionner les providers et imports.' });
      await quizzes.publish(id, teacherId);
    }
    console.log('Seed terminé. formateur@quizcore.test, apprenant@quizcore.test, attente@quizcore.test');
    console.log('Mot de passe de démonstration :', password);
  } finally {
    await app.close(); // Ferme proprement la connexion MongoDB.
  }
}
void seed().catch(error => { console.error(error); process.exitCode = 1; });
